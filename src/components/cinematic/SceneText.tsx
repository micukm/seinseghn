import { forwardRef } from "react";
import type { CinematicScene, TextPosition } from "@/config/cinematic";

const mobilePos: Record<TextPosition, string> = {
  bottom: "items-end justify-start pb-28",
  "bottom-left": "items-end justify-start pb-28",
  "bottom-right": "items-end justify-start pb-28",
  left: "items-end justify-start pb-28",
  right: "items-end justify-start pb-28",
  "top-left": "items-start justify-start pt-28",
  center: "items-center justify-center text-center",
};

const desktopPos: Record<TextPosition, string> = {
  left: "md:items-center md:justify-start md:pb-0 md:pt-0 md:text-left",
  right: "md:items-center md:justify-end md:pb-0 md:pt-0 md:text-left",
  "bottom-left": "md:items-end md:justify-start md:pb-24 md:pt-0 md:text-left",
  "bottom-right": "md:items-end md:justify-end md:pb-24 md:pt-0 md:text-left",
  bottom: "md:items-end md:justify-start md:pb-24 md:pt-0 md:text-left",
  "top-left": "md:items-start md:justify-start md:pt-36 md:pb-0 md:text-left",
  center: "md:items-center md:justify-center md:pb-0 md:pt-0 md:text-center",
};

/** Texto superpuesto de una escena. Las partes con data-reveal se animan en secuencia. */
export const SceneText = forwardRef<HTMLDivElement, { scene: CinematicScene }>(function SceneText({ scene }, ref) {
  const pos = `${mobilePos[scene.text.positionMobile ?? "bottom"]} ${desktopPos[scene.text.position]}`;
  const centered = scene.text.position === "center";
  return (
    <div ref={ref} className={`invisible absolute inset-0 flex ${pos}`}>
      <div className={`container-x flex ${centered ? "justify-center" : scene.text.position.includes("right") ? "md:justify-end" : ""}`}>
        <div className={`max-w-[44rem] ${centered ? "mx-auto" : ""} ${scene.overlay === "brand-finale" ? "md:-translate-y-16" : ""}`}>
          <p data-reveal className={`mb-5 flex items-center gap-3 font-mono text-[11px] tracking-[0.3em] text-white/70 ${centered ? "justify-center" : ""}`}>
            <span className="text-sun">{scene.number}</span>
            <span className="h-px w-8 bg-white/40" />
            {scene.label ? <span className="uppercase">{scene.label}</span> : <span className="uppercase">SEINSEG</span>}
          </p>
          <h2 data-reveal className="text-balance text-display-lg font-semibold text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.35)]">
            {scene.headline}
          </h2>
          <p data-reveal className={`mt-5 max-w-xl text-pretty text-base leading-relaxed text-white/80 md:text-lg ${centered ? "mx-auto" : ""}`}>
            {scene.body}
          </p>
        </div>
      </div>
    </div>
  );
});
