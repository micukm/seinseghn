import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import { getService, services } from "@/config/services";
import { whatsappLink } from "@/config/site";
import { Contact } from "@/components/sections/Contact";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { serviceJsonLd } from "@/lib/structured-data";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: `${s.label} en Honduras`,
    description: s.summary,
    alternates: { canonical: `/servicios/${s.slug}` },
    openGraph: {
      title: `${s.label} | SEINSEG`,
      description: s.summary,
      url: `/servicios/${s.slug}`,
      images: [{ url: s.image.src, alt: s.image.alt }],
    },
  };
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const i = services.findIndex((x) => x.slug === s.slug);
  const prev = services[(i - 1 + services.length) % services.length];
  const next = services[(i + 1) % services.length];

  return (
    <>
      <JsonLd data={serviceJsonLd(s.slug)} />
      <section className="relative flex min-h-[88svh] items-end overflow-hidden">
        <Image src={s.image.src} alt={s.image.alt} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-black/30" />
        <div className="absolute inset-0 overflow-hidden" aria-hidden>
          <div className="film-grain" />
        </div>
        <div className="container-x relative pb-16 pt-40 md:pb-24">
          <nav aria-label="Migas de pan" className="mb-10 text-sm text-white/60">
            <Link href="/" className="hover:text-white">Inicio</Link>
            <span className="mx-2">/</span>
            <Link href="/#servicios" className="hover:text-white">Servicios</Link>
            <span className="mx-2">/</span>
            <span aria-current="page" className="text-white/90">{s.label}</span>
          </nav>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/70">
            <span className="text-sun">{String(i + 1).padStart(2, "0")}</span> · {s.kicker}
          </p>
          <h1 className="mt-5 max-w-4xl text-display-xl font-semibold">{s.label}</h1>
          <p className="mt-6 max-w-2xl font-serif text-2xl italic text-white/85 md:text-3xl">{s.title}</p>
        </div>
      </section>

      <section className="bg-navy-950 py-24 md:py-32">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p data-reveal className="text-2xl leading-relaxed text-white/90 md:text-[1.7rem] md:leading-[1.5]">{s.summary}</p>
            {s.body.map((p) => (
              <p data-reveal key={p} className="mt-6 text-lg leading-relaxed text-white/65">{p}</p>
            ))}
            <a data-reveal href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-12">
              <MessageCircle className="h-4 w-4" aria-hidden /> Consultar por WhatsApp
            </a>
          </Reveal>
          <Reveal className="space-y-12 lg:col-span-5">
            <div data-reveal>
              <h2 className="eyebrow mb-6">Qué incluye</h2>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {s.capabilities.map((c) => (
                  <li key={c} className="flex items-start gap-4 py-4 text-white/80">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-sun" aria-hidden /> {c}
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal>
              <h2 className="eyebrow mb-6">Ideal para</h2>
              <ul className="flex flex-wrap gap-2">
                {s.idealFor.map((x) => (
                  <li key={x} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/75">{x}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <nav aria-label="Otros servicios" className="container-x mt-28 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2">
          <Link href={`/servicios/${prev.slug}`} className="group flex items-center gap-4 bg-navy-950 p-8 transition hover:bg-navy-900">
            <ArrowLeft className="h-5 w-5 text-white/50 transition group-hover:-translate-x-1 group-hover:text-white" aria-hidden />
            <span>
              <span className="eyebrow block">Anterior</span>
              <span className="mt-2 block text-xl font-semibold">{prev.label}</span>
            </span>
          </Link>
          <Link href={`/servicios/${next.slug}`} className="group flex items-center justify-end gap-4 bg-navy-950 p-8 text-right transition hover:bg-navy-900">
            <span>
              <span className="eyebrow block">Siguiente</span>
              <span className="mt-2 block text-xl font-semibold">{next.label}</span>
            </span>
            <ArrowRight className="h-5 w-5 text-white/50 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden />
          </Link>
        </nav>
      </section>

      <Contact defaultService={s.label} />
    </>
  );
}
