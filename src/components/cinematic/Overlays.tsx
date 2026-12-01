import { forwardRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { seinsegHome } from "@/config/app";
import { site } from "@/config/site";
import { PhoneMockup } from "@/components/ui/PhoneMockup";

/** Indicador de scroll animado (escena 01). */
export const ScrollHint = forwardRef<HTMLDivElement>(function ScrollHint(_, ref) {
  return (
    <div ref={ref} className="pointer-events-none absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden>
      <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/60">Desliza</span>
      <span className="relative block h-14 w-px overflow-hidden bg-white/15">
        <span className="scroll-cue-line absolute inset-x-0 top-0 h-1/2 bg-white" />
      </span>
    </div>
  );
});

/**
 * Escena 03: credencial real de SEINSEG HOME compuesta sobre el plano.
 * Se usa la captura entregada por la empresa (no se genera interfaz falsa).
 */
export const AppCredentialOverlay = forwardRef<HTMLDivElement>(function AppCredentialOverlay(_, ref) {
  const pass = seinsegHome.screens.pass;
  return (
    <div
      ref={ref}
      className="invisible absolute left-[33%] top-[calc(var(--nav-h)+1.5rem)] z-10 hidden lg:block xl:left-[36%]"
    >
      <div className="flex flex-col items-center gap-5">
        <PhoneMockup src={pass.src} alt={pass.alt} width={pass.width} height={pass.height} className="w-[160px] xl:w-[180px] 2xl:w-[200px]" priority={false} />
        <div className="flex items-center gap-3 rounded-full border border-white/15 bg-black/40 py-1.5 pl-1.5 pr-5 backdrop-blur-md">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <Image src={site.logo.colorWebp} alt="" width={28} height={26} className="h-6 w-auto" />
          </span>
          <a href="#seinseg-home" className="inline-flex items-center gap-2 text-sm font-semibold text-white">
            Conoce SEINSEG HOME <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
});

/** Escena 08: identidad corporativa y llamados a la acción. */
export const BrandFinaleOverlay = forwardRef<HTMLDivElement>(function BrandFinaleOverlay(_, ref) {
  return (
    <div ref={ref} className="invisible pointer-events-none absolute inset-x-0 bottom-0 z-10 pb-24 md:pb-20">
      <div className="container-x flex flex-col items-center gap-7 text-center">
        <div data-reveal className="pointer-events-auto flex flex-col items-center gap-4 sm:flex-row">
          <a href="#contacto" className="btn-primary min-w-[220px]">
            Solicita una cotización <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <a href="#servicios" className="btn-ghost min-w-[220px] backdrop-blur-sm">
            Conoce nuestras soluciones
          </a>
        </div>
        <div data-reveal className="flex items-center gap-3 opacity-90">
          <Image src={site.logo.white} alt="SEINSEG" width={48} height={44} className="h-10 w-auto" />
          <span className="font-mono text-[11px] uppercase tracking-[0.4em] text-white/70">Seguridad Integral</span>
        </div>
      </div>
    </div>
  );
});
