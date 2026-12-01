"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2, MapPin, MessageCircle, Phone } from "lucide-react";
import { site, telLink, whatsappLink } from "@/config/site";
import { serviceOptions } from "@/config/services";
import { contactToText, validateContact, type ContactErrors, type ContactPayload } from "@/lib/contact";
import { Reveal } from "@/components/ui/Reveal";

const empty: ContactPayload = { name: "", organization: "", phone: "", email: "", service: "", message: "", website: "" };

type Status = "idle" | "sending" | "sent" | "fallback" | "error";

export function Contact({ defaultService = "" }: { defaultService?: string }) {
  const [data, setData] = useState<ContactPayload>({ ...empty, service: defaultService });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const uid = useId();

  const set = (k: keyof ContactPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setData((d) => ({ ...d, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = validateContact(data);
    setErrors(v);
    if (Object.keys(v).length) {
      const first = Object.keys(v)[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(site.contactEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus("sent");
        setData({ ...empty });
        return;
      }
      if (res.status === 422) {
        const j = await res.json().catch(() => ({}));
        setErrors(j.errors ?? {});
        setStatus("idle");
        return;
      }
      setStatus(res.status === 501 ? "fallback" : "error");
    } catch {
      setStatus("error");
    }
  }

  const field = "mt-2 w-full rounded-2xl border bg-white/[0.04] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 transition focus:border-white/60 focus:bg-white/[0.07] focus:outline-none";
  const border = (k: keyof ContactPayload) => (errors[k] ? "border-red-400/80" : "border-white/15");
  const label = "text-sm font-medium text-white/80";
  const err = (k: keyof ContactPayload) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-2 text-sm text-red-300" role="alert">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof ContactPayload) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="relative scroll-mt-[var(--nav-h)] bg-navy-950 py-28 md:py-40">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p data-reveal className="eyebrow">Contacto</p>
          <h2 id="contacto-title" data-reveal className="mt-6 text-display-md font-semibold">
            Hablemos de tu <span className="font-serif font-normal italic text-sun-soft">tranquilidad.</span>
          </h2>
          <p data-reveal className="mt-6 max-w-md text-lg leading-relaxed text-white/70">
            Cuéntanos qué necesitas proteger y te prepararemos una propuesta a la medida de tu hogar, comunidad o empresa.
          </p>

          <ul data-reveal className="mt-12 space-y-3">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-2xl border border-white/10 p-5 transition hover:border-[#25D366]/60 hover:bg-[#25D366]/5">
                <span className="flex items-center gap-4">
                  <MessageCircle className="h-5 w-5 text-[#25D366]" aria-hidden />
                  <span>
                    <span className="block text-sm text-white/55">WhatsApp</span>
                    <span className="font-semibold">{site.contact.phoneDisplay}</span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-white/40 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden />
              </a>
            </li>
            <li>
              <a href={telLink()} className="group flex items-center justify-between rounded-2xl border border-white/10 p-5 transition hover:border-white/40">
                <span className="flex items-center gap-4">
                  <Phone className="h-5 w-5 text-white/70" aria-hidden />
                  <span>
                    <span className="block text-sm text-white/55">Llámanos</span>
                    <span className="font-semibold">{site.contact.phoneDisplay}</span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-white/40 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden />
              </a>
            </li>
            <li>
              <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-2xl border border-white/10 p-5 transition hover:border-white/40">
                <span className="flex items-center gap-4">
                  <MapPin className="h-5 w-5 text-white/70" aria-hidden />
                  <span>
                    <span className="block text-sm text-white/55">Oficina</span>
                    <span className="font-semibold">
                      {site.contact.address.street}, {site.contact.address.city}
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-white/40 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden />
              </a>
            </li>
          </ul>
        </Reveal>

        <div className="lg:col-span-7">
          {status === "sent" ? (
            <div role="status" className="flex h-full min-h-[420px] flex-col items-start justify-center rounded-[2rem] border border-white/10 bg-white/[0.03] p-10">
              <CheckCircle2 className="h-10 w-10 text-sun" aria-hidden />
              <h3 className="mt-6 text-3xl font-semibold">Gracias, recibimos tu solicitud.</h3>
              <p className="mt-4 max-w-md text-white/70">Un asesor de SEINSEG se comunicará contigo pronto.</p>
              <button type="button" onClick={() => setStatus("idle")} className="btn-ghost mt-8">
                Enviar otra solicitud
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 sm:p-10" aria-describedby={`${uid}-note`}>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${uid}-name`} className={label}>Nombre *</label>
                  <input {...aria("name")} name="name" autoComplete="name" value={data.name} onChange={set("name")} className={`${field} ${border("name")}`} placeholder="Tu nombre completo" />
                  {err("name")}
                </div>
                <div>
                  <label htmlFor={`${uid}-organization`} className={label}>Empresa o residencial</label>
                  <input {...aria("organization")} name="organization" autoComplete="organization" value={data.organization} onChange={set("organization")} className={`${field} ${border("organization")}`} placeholder="Opcional" />
                  {err("organization")}
                </div>
                <div>
                  <label htmlFor={`${uid}-phone`} className={label}>Teléfono *</label>
                  <input {...aria("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" value={data.phone} onChange={set("phone")} className={`${field} ${border("phone")}`} placeholder="9999-9999" />
                  {err("phone")}
                </div>
                <div>
                  <label htmlFor={`${uid}-email`} className={label}>Correo electrónico *</label>
                  <input {...aria("email")} name="email" type="email" inputMode="email" autoComplete="email" value={data.email} onChange={set("email")} className={`${field} ${border("email")}`} placeholder="nombre@correo.com" />
                  {err("email")}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-service`} className={label}>Servicio de interés *</label>
                  <select {...aria("service")} name="service" value={data.service} onChange={set("service")} className={`${field} ${border("service")} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22 fill=%22none%22><path d=%22M1 1.5 6 6.5l5-5%22 stroke=%22white%22 stroke-opacity=%22.6%22 stroke-width=%221.5%22/></svg>')] bg-[length:12px] bg-[right_1.1rem_center] bg-no-repeat pr-10`}>
                    <option value="" className="bg-navy-900">Selecciona una opción</option>
                    {serviceOptions.map((o) => (
                      <option key={o} value={o} className="bg-navy-900">{o}</option>
                    ))}
                  </select>
                  {err("service")}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-message`} className={label}>Mensaje</label>
                  <textarea {...aria("message")} name="message" rows={5} value={data.message} onChange={set("message")} className={`${field} ${border("message")} resize-y`} placeholder="Cuéntanos sobre tu hogar, comunidad o empresa." />
                  {err("message")}
                </div>
                {/* Campo trampa anti-spam */}
                <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor={`${uid}-website`}>No completar</label>
                  <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={set("website")} />
                </div>
              </div>

              {(status === "fallback" || status === "error") && (
                <div role="alert" className="mt-8 rounded-2xl border border-sun/30 bg-sun/5 p-5 text-sm text-white/85">
                  {status === "fallback"
                    ? "En este momento el formulario no puede enviarse directamente. Envía tu solicitud por WhatsApp con un clic:"
                    : "No pudimos enviar tu solicitud. Inténtalo de nuevo o envíala por WhatsApp:"}
                  <a href={whatsappLink(contactToText(data))} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 font-semibold text-[#25D366] underline-offset-4 hover:underline">
                    <MessageCircle className="h-4 w-4" aria-hidden /> Enviar por WhatsApp
                  </a>
                </div>
              )}

              <div className="mt-10 flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-center">
                <p id={`${uid}-note`} className="text-xs text-white/45">* Campos obligatorios. Usaremos tus datos solo para responder tu solicitud.</p>
                <button type="submit" disabled={status === "sending"} className="btn-primary min-w-[220px] disabled:opacity-70">
                  {status === "sending" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Enviando…
                    </>
                  ) : (
                    <>
                      Solicitar cotización <ArrowRight className="h-4 w-4" aria-hidden />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
