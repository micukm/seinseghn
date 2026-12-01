"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MessageCircle, QrCode, UserCheck, Users, Truck, ListChecks, Wallet, type LucideIcon } from "lucide-react";
import { confirmedAppFeatures, seinsegHome } from "@/config/app";
import { site, whatsappLink } from "@/config/site";
import { PhoneMockup } from "@/components/ui/PhoneMockup";

gsap.registerPlugin(ScrollTrigger);

const icons: Record<string, LucideIcon> = {
  qr: QrCode,
  visitas: UserCheck,
  frecuentes: Users,
  servicios: Truck,
  activas: ListChecks,
  cuenta: Wallet,
};

export function SeinsegHomeShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const phonesRef = useRef<HTMLDivElement>(null);
  const featureRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const { screens, stores } = seinsegHome;
  const activeScreen = confirmedAppFeatures[active]?.screen ?? "home";

  // Característica activa = la que cruza el centro de la pantalla.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    featureRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Entrada de los teléfonos al estilo presentación de producto.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-phone='back']",
        { y: 120, rotate: -14, autoAlpha: 0 },
        { y: 0, rotate: -7, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: phonesRef.current, start: "top 95%", end: "top 35%", scrub: true } },
      );
      gsap.fromTo(
        "[data-phone='front']",
        { y: 200, rotate: 8, autoAlpha: 0 },
        { y: 0, rotate: 3, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: phonesRef.current, start: "top 95%", end: "top 30%", scrub: true } },
      );
      gsap.from("[data-home-intro] > *", {
        autoAlpha: 0,
        y: 40,
        stagger: 0.1,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-home-intro]", start: "top 80%", once: true },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const hasStores = Boolean(stores.googlePlay || stores.appStore);

  return (
    <section
      id="seinseg-home"
      ref={sectionRef}
      aria-labelledby="home-title"
      className="relative scroll-mt-[var(--nav-h)] overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 py-28 md:py-40"
    >
      {/* Halo de luz sutil */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-signal/10 blur-[120px]" />

      <div className="container-x relative">
        <div data-home-intro className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-[1.4rem] bg-white shadow-[0_20px_50px_-20px_rgba(91,108,255,0.6)]">
            <Image src={site.logo.colorWebp} alt="" width={60} height={55} className="h-14 w-auto" />
          </div>
          <p className="eyebrow">{seinsegHome.name}</p>
          <h2 id="home-title" className="mt-5 text-display-lg font-semibold">
            {seinsegHome.headline}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">{seinsegHome.intro}</p>
        </div>

        <div className="mt-20 grid gap-16 lg:mt-28 lg:grid-cols-2 lg:gap-24">
          {/* Teléfonos (fijos mientras se recorren las funciones en escritorio) */}
          <div className="lg:order-2">
            <div ref={phonesRef} className="relative mx-auto flex h-[560px] max-w-[460px] items-center justify-center lg:sticky lg:top-[calc(var(--nav-h)+4vh)] lg:h-[82vh]">
              <div data-phone="back" className="absolute left-0 top-[6%] w-[52%] opacity-90 blur-[0.3px] lg:w-[48%]">
                <PhoneMockup {...screens.home} />
              </div>
              <div data-phone="front" className="absolute right-0 top-[14%] w-[56%] lg:w-[52%]">
                <div className="relative">
                  <PhoneMockup {...screens.pass} className={`transition-opacity duration-700 ${activeScreen === "pass" ? "opacity-100" : "opacity-0"}`} />
                  <div className={`absolute inset-0 transition-opacity duration-700 ${activeScreen === "home" ? "opacity-100" : "opacity-0"}`}>
                    <PhoneMockup {...screens.home} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Funciones confirmadas */}
          <ol className="lg:order-1 lg:py-[18vh]">
            {confirmedAppFeatures.map((f, i) => {
              const Icon = icons[f.id] ?? QrCode;
              const on = i === active;
              return (
                <li
                  key={f.id}
                  data-index={i}
                  ref={(el) => {
                    featureRefs.current[i] = el;
                  }}
                  className={`border-t border-white/10 py-8 transition-opacity duration-500 lg:flex lg:min-h-[32vh] lg:flex-col lg:justify-center ${on ? "opacity-100" : "lg:opacity-40"}`}
                >
                  <div className="flex items-center gap-4">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${on ? "border-sun/60 bg-sun/10 text-sun" : "border-white/15 text-white/70"}`}>
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="font-mono text-xs text-white/50">0{i + 1}</span>
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold md:text-3xl">{f.title}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-white/65">{f.description}</p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-20 flex flex-col items-center gap-6 text-center">
          {hasStores ? (
            <div className="flex flex-wrap items-center justify-center gap-4">
              {stores.googlePlay && (
                <a href={stores.googlePlay} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  Descargar en Google Play
                </a>
              )}
              {stores.appStore && (
                <a href={stores.appStore} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  Descargar en App Store
                </a>
              )}
            </div>
          ) : null}
          <a
            href={whatsappLink("Hola SEINSEG, quiero información sobre la app SEINSEG HOME para mi comunidad.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Quiero SEINSEG HOME en mi comunidad
          </a>
          <p className="max-w-md text-sm text-white/50">
            SEINSEG HOME está disponible para residentes de las comunidades protegidas por SEINSEG.
          </p>
        </div>
      </div>
    </section>
  );
}
