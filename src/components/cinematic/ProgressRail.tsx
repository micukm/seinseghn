import type { CinematicScene } from "@/config/cinematic";

type Props = {
  scenes: CinematicScene[];
  progress: number;
  active: number;
  onJump: (i: number) => void;
};

/** Indicador vertical discreto del avance en la historia. */
export function ProgressRail({ scenes, progress, active, onJump }: Props) {
  return (
    <nav
      aria-label="Progreso de la historia"
      className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 md:right-8 md:block"
    >
      <div className="relative flex flex-col items-end gap-5">
        <div className="absolute right-[3px] top-1 h-[calc(100%-8px)] w-px bg-white/15" aria-hidden>
          <div className="w-full origin-top bg-white/80" style={{ height: "100%", transform: `scaleY(${progress})` }} />
        </div>
        {scenes.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onJump(i)}
            aria-label={`Ir a la escena ${s.number}: ${s.label ?? s.headline}`}
            aria-current={i === active ? "step" : undefined}
            className="group relative flex items-center gap-3"
          >
            <span
              className={`whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] transition duration-500 ${
                i === active ? "text-white opacity-100" : "translate-x-2 text-white/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              }`}
            >
              {s.number} {s.label ? `· ${s.label}` : ""}
            </span>
            <span
              className={`relative block h-[7px] w-[7px] rounded-full border transition duration-500 ${
                i <= active ? "border-white bg-white" : "border-white/40 bg-navy-950"
              } ${i === active ? "scale-125" : ""}`}
            />
          </button>
        ))}
      </div>
    </nav>
  );
}
