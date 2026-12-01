import { ArrowRight } from "lucide-react";
import { scenes } from "@/config/cinematic";
import type { CinematicManifest } from "@/lib/cinematic/manifest";

/**
 * Versión estática de la historia (movimiento reducido o sin canvas):
 * mismas escenas, mismas imágenes, sin pin ni scroll sincronizado.
 */
export function StaticStory({ manifest }: { manifest: CinematicManifest }) {
  return (
    <section id="inicio" aria-label="SEINSEG: historia de nuestros servicios" className="bg-navy-950">
      {scenes.map((scene, i) => {
        const poster = manifest.scenes[scene.id]?.poster;
        const Heading = i === 0 ? "h1" : "h2";
        return (
          <article key={scene.id} className="relative flex min-h-[85svh] items-end overflow-hidden">
            {poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={poster.desktop}
                alt={scene.alt}
                loading={i === 0 ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: `${scene.focal.x * 100}% ${scene.focal.y * 100}%` }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
            <div className="container-x relative pb-20 pt-40">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/70">
                <span className="text-sun">{scene.number}</span> · {scene.label ?? "SEINSEG"}
              </p>
              <Heading className="max-w-3xl text-display-lg font-semibold">{scene.headline}</Heading>
              <p className="mt-5 max-w-xl text-lg text-white/80">{scene.body}</p>
              {scene.overlay === "brand-finale" && (
                <div className="mt-8 flex flex-wrap gap-4">
                  <a href="#contacto" className="btn-primary">
                    Solicita una cotización <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                  <a href="#servicios" className="btn-ghost">Conoce nuestras soluciones</a>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
