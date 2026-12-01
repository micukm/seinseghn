import { NextResponse } from "next/server";
import { validateContact, type ContactPayload } from "@/lib/contact";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Límite simple por IP (memoria del proceso): 5 envíos cada 10 minutos.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  let body: Partial<ContactPayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // Bots: responder OK sin procesar.
  if (body.website) return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const errors = validateContact(body);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, error: "validation", errors }, { status: 422 });

  const forward = process.env.CONTACT_FORWARD_URL;
  if (!forward) {
    // Sin destino configurado: el cliente ofrece WhatsApp como alternativa.
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 501 });
  }

  const payload = {
    name: body.name!.trim(),
    organization: (body.organization ?? "").trim(),
    phone: body.phone!.trim(),
    email: body.email!.trim(),
    service: body.service!.trim(),
    message: (body.message ?? "").trim(),
    source: "seinseg-web",
    submittedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(forward, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.CONTACT_FORWARD_AUTH ? { Authorization: process.env.CONTACT_FORWARD_AUTH } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return NextResponse.json({ ok: false, error: "upstream" }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}
