import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
};

/**
 * Teléfono realista construido con CSS (sin imágenes de marcos de terceros).
 * Muestra capturas reales de SEINSEG HOME.
 */
export function PhoneMockup({ src, alt, width, height, className = "", priority }: Props) {
  return (
    <div className={`relative ${className}`}>
      <div className="relative rounded-[2.6rem] bg-gradient-to-b from-[#3a3d45] via-[#1b1d22] to-[#2c2f36] p-[3px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.06)]">
        <div className="relative overflow-hidden rounded-[2.45rem] bg-black p-[9px]">
          <div className="relative overflow-hidden rounded-[2rem] bg-white">
            {/* Barra de estado neutra */}
            <div className="flex h-7 items-center justify-between bg-[#f1f3fb] px-6 text-[10px] font-semibold text-black/80" aria-hidden>
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-3 rounded-[2px] border border-black/70" />
              </span>
            </div>
            <div className="absolute left-1/2 top-1.5 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-black" aria-hidden />
            <Image src={src} alt={alt} width={width} height={height} priority={priority} sizes="(max-width: 768px) 70vw, 320px" className="block h-auto w-full" />
          </div>
        </div>
        {/* Botones laterales */}
        <span className="absolute -right-[2px] top-28 h-16 w-[3px] rounded-r bg-[#2c2f36]" aria-hidden />
        <span className="absolute -left-[2px] top-24 h-10 w-[3px] rounded-l bg-[#2c2f36]" aria-hidden />
        <span className="absolute -left-[2px] top-40 h-10 w-[3px] rounded-l bg-[#2c2f36]" aria-hidden />
      </div>
      {/* Reflejo sutil */}
      <div className="pointer-events-none absolute inset-0 rounded-[2.6rem] bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.1]" aria-hidden />
    </div>
  );
}
