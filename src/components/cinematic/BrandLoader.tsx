import Image from "next/image";
import { site } from "@/config/site";

/** Pantalla de carga de marca. Solo aparece si la primera escena tarda en estar lista. */
export function BrandLoader({ visible }: { visible: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      className={`absolute inset-0 z-30 flex items-center justify-center bg-navy-950 transition-opacity duration-700 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        <Image src={site.logo.white} alt="" width={84} height={77} className="h-20 w-auto animate-pulse" priority />
        <div className="h-px w-40 overflow-hidden bg-white/10">
          <div className="scroll-cue-line h-full w-1/2 bg-white/70" style={{ transform: "translateX(-100%)" }} />
        </div>
        <span className="sr-only">{visible ? "Cargando experiencia" : ""}</span>
      </div>
    </div>
  );
}
