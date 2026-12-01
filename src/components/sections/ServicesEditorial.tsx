"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check } from "lucide-react";
import { services } from "@/config/services";

gsap.registerPlugin(ScrollTrigger);

export function ServicesEditorial() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-service]").forEach((row) => {
        const media = row.querySelector("[data-media]");
        const img = row.querySelector("[data-media] img");
        const copy = row.querySelectorAll("[data-copy] > *");
        gsap.fromTo(
          media,
          { clipPath: "inset(14% 10% 14% 10% round 2rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 2rem)", ease: "none", scrollTrigger: { trigger: row, start: "top 90%", end: "top 30%", scrub: true } },
        );
        gsap.fromTo(img, { scale: 1.18, yPercent: -4 }, { scale: 1.02, yPercent: 4, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(copy, { autoAlpha: 0, y: 30, stagger: 0.07, duration: 1, ease: "power3.out", scrollTrigger: { trigger: row, start: "top 70%", once: true } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="servicios" ref={ref} aria-labelledby="servicios-title" className="scroll-mt-[var(--nav-h)] bg-charcoal-950 py-28 md:py-40">
      <div className="container-x">
        <div className="grid gap-8 border-b border-white/10 pb-16 md:grid-cols-12">
          <p className="eyebrow md:col-span-3">Servicios</p>
          <div className="md:col-span-9">
            <h2 id="servicios-title" className="text-display-lg font-semibold">
              Soluciones completas de seguridad,{" "}
              <span className="font-serif font-normal italic text-white/70">de la garita a la pantalla.</span>
            </h2>
            {/* Índice rápido */}
            <ul className="mt-10 flex flex-wrap gap-2">
              {services.map((s) => (
                <li key={s.slug}>
                  <a href={`#servicio-${s.slug}`} className="inline-block rounded-full border border-white/15 px-4 py-2 text-sm text-white/70 transition hover:border-white/50 hover:text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="divide-y divide-white/10">
          {services.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <article
                key={s.slug}
                id={`servicio-${s.slug}`}
                data-service
                aria-labelledby={`t-${s.slug}`}
                className="grid scroll-mt-[calc(var(--nav-h)+2rem)] items-center gap-10 py-16 md:grid-cols-12 md:gap-14 md:py-24"
              >
                <Link
                  href={`/servicios/${s.slug}`}
                  data-media
                  className={`group relative block aspect-[4/3] overflow-hidden rounded-[2rem] md:col-span-7 ${flip ? "md:order-2" : ""}`}
                  aria-label={`Ver detalle: ${s.label}`}
                  tabIndex={-1}
                >
                  <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover transition duration-[1.2s] ease-cine group-hover:scale-[1.04]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </Link>

                <div data-copy className={`md:col-span-5 ${flip ? "md:order-1" : ""}`}>
                  <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                    <span className="text-sun">{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-px w-6 bg-white/30" />
                    {s.kicker}
                  </p>
                  <h3 id={`t-${s.slug}`} className="mt-5 text-3xl font-semibold tracking-tight md:text-[2.6rem] md:leading-[1.05]">
                    {s.label}
                  </h3>
                  <p className="mt-5 text-lg leading-relaxed text-white/70">{s.summary}</p>
                  <ul className="mt-7 space-y-3">
                    {s.capabilities.slice(0, 3).map((c) => (
                      <li key={c} className="flex items-start gap-3 text-[15px] text-white/75">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-sun" aria-hidden />
                        {c}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/servicios/${s.slug}`} className="group mt-9 inline-flex items-center gap-2 border-b border-white/30 pb-1 text-sm font-semibold transition hover:border-white">
                    Ver detalle del servicio
                    <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
