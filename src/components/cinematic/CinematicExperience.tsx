"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronsDown } from "lucide-react";
import { cinematicConfig, scenes, type CinematicScene } from "@/config/cinematic";
import { CinematicEngine } from "@/lib/cinematic/engine";
import type { CinematicManifest } from "@/lib/cinematic/manifest";
import { buildTimeline, type Timeline } from "@/lib/cinematic/timeline";
import { detectQuality, modeOverride, prefersReducedMotion } from "@/lib/device";
import { scrollToTarget } from "@/lib/scroll";
import { SceneText } from "./SceneText";
import { ProgressRail } from "./ProgressRail";
import { AppCredentialOverlay, BrandFinaleOverlay, ScrollHint } from "./Overlays";
import { BrandLoader } from "./BrandLoader";
import { StaticStory } from "./StaticStory";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  manifest: CinematicManifest;
  /** Etiquetas sobre escenas sin video final (por defecto solo en desarrollo). */
  showBadges: boolean;
};

export function CinematicExperience({ manifest, showBadges }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hintRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CinematicEngine | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const tlRef = useRef<Timeline>(buildTimeline(scenes, false));

  const [staticMode, setStaticMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [engineReady, setEngineReady] = useState(false);

  const poster = manifest.scenes[scenes[0].id]?.poster;

  useEffect(() => {
    if (prefersReducedMotion()) {
      setStaticMode(true);
      return;
    }
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const mm = gsap.matchMedia();

    mm.add(
      {
        mobile: `(max-width: ${cinematicConfig.breakpointMobile - 1}px), (orientation: portrait) and (max-width: 1024px)`,
        desktop: `(min-width: ${cinematicConfig.breakpointMobile}px)`,
      },
      (ctx) => {
        const mobile = !!ctx.conditions?.mobile;
        const tl = buildTimeline(scenes, mobile);
        tlRef.current = tl;

        let engine: CinematicEngine;
        try {
          engine = new CinematicEngine({
            canvas,
            scenes,
            manifest,
            mobile,
            quality: detectQuality(),
            mode: modeOverride() ?? cinematicConfig.renderMode,
            showPlaceholderLabels: showBadges,
            onReadyChange: (i) => {
              if (i === 0 && engine?.isSceneReady(0)) setEngineReady(true);
            },
          });
        } catch {
          setStaticMode(true);
          return;
        }
        engineRef.current = engine;
        if (engine.isSceneReady(0)) setEngineReady(true);

        // Pantalla de carga solo si la primera escena tarda.
        const loaderTimer = window.setTimeout(() => {
          if (!engine.isSceneReady(0)) setLoading(true);
        }, cinematicConfig.loaderDelay);

        // Línea de tiempo de textos y overlays (en las mismas unidades que el scroll).
        const master = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
        master.set({}, {}, tl.total);
        scenes.forEach((scene, i) => {
          const el = textRefs.current[i];
          if (!el) return;
          const span = tl.spans[i];
          const len = span.end - span.start;
          const parts = el.querySelectorAll<HTMLElement>("[data-reveal]");
          const inAt = span.start + scene.text.enter * len;
          const outAt = span.start + scene.text.exit * len;
          const dIn = Math.min(0.35, len * 0.25);
          if (scene.text.enter <= 0) {
            gsap.set(el, { autoAlpha: 1 });
            gsap.set(parts, { autoAlpha: 1, y: 0 });
          } else {
            master.set(el, { autoAlpha: 1 }, inAt - 0.001);
            master.fromTo(parts, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: dIn, stagger: dIn * 0.18 }, inAt);
          }
          if (scene.text.exit < 1) {
            master.to(parts, { autoAlpha: 0, y: -28, duration: dIn * 0.8, stagger: dIn * 0.08, ease: "power2.in" }, outAt - dIn * 0.8);
            master.set(el, { autoAlpha: 0 }, outAt + 0.001);
          }
          if (i > 0 || scene.text.enter > 0) gsap.set(el, { autoAlpha: 0 });
        });
        // Overlays especiales.
        if (hintRef.current) master.to(hintRef.current, { autoAlpha: 0, y: 20, duration: 0.25 }, 0.08);
        const s3 = scenes.findIndex((s) => s.overlay === "app-credential");
        if (s3 >= 0 && appRef.current) {
          const sp = tl.spans[s3];
          const len = sp.end - sp.start;
          gsap.set(appRef.current, { autoAlpha: 0 });
          master.fromTo(appRef.current, { autoAlpha: 0, y: 60, scale: 0.94, rotate: -4 }, { autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: len * 0.3, ease: "power3.out" }, sp.start + len * 0.18);
          master.to(appRef.current, { autoAlpha: 0, y: -40, scale: 0.98, duration: len * 0.18, ease: "power2.in" }, sp.start + len * 0.8);
        }
        const s8 = scenes.findIndex((s) => s.overlay === "brand-finale");
        if (s8 >= 0 && finaleRef.current) {
          const sp = tl.spans[s8];
          const len = sp.end - sp.start;
          const parts = finaleRef.current.querySelectorAll<HTMLElement>("[data-reveal]");
          gsap.set(finaleRef.current, { autoAlpha: 0 });
          master.set(finaleRef.current, { autoAlpha: 1 }, sp.start + len * 0.4);
          master.fromTo(parts, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: len * 0.18, stagger: len * 0.05 }, sp.start + len * 0.42);
        }

        let lastActive = -1;
        let lastP = -1;
        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(tl.total * window.innerHeight)}`,
          pin: stage,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const u = self.progress * tl.total;
            engine.setPosition(u);
            master.seek(u, false);
            const p = Math.round(self.progress * 1000) / 1000;
            if (p !== lastP) {
              lastP = p;
              setProgress(p);
            }
            let a = 0;
            for (let i = tl.spans.length - 1; i >= 0; i--) if (u >= tl.spans[i].start - 0.0001) { a = i; break; }
            if (a !== lastActive) {
              lastActive = a;
              setActive(a);
            }
          },
        });
        stRef.current = st;
        master.seek(st.progress * tl.total, false);
        engine.setPosition(st.progress * tl.total);

        const ro = new ResizeObserver(() => engine.resize());
        ro.observe(canvas);

        return () => {
          window.clearTimeout(loaderTimer);
          ro.disconnect();
          st.kill();
          master.kill();
          engine.destroy();
          engineRef.current = null;
          stRef.current = null;
        };
      },
    );

    return () => mm.revert();
  }, [manifest, showBadges]);

  // La pantalla de carga se oculta en cuanto la escena 1 está lista (o tras un máximo).
  useEffect(() => {
    if (!loading) return;
    if (engineReady) {
      setLoading(false);
      return;
    }
    const t = window.setTimeout(() => setLoading(false), cinematicConfig.loaderMaxWait);
    return () => window.clearTimeout(t);
  }, [loading, engineReady]);

  const jumpToScene = (i: number) => {
    const st = stRef.current;
    const tl = tlRef.current;
    if (!st) return;
    const span = tl.spans[i];
    const u = i === 0 ? 0 : span.start + span.transIn / 2 + (span.end - span.start) * 0.3;
    const y = st.start + (u / tl.total) * (st.end - st.start);
    scrollToTarget(y);
  };

  const skip = () => scrollToTarget("#nosotros");

  if (staticMode) return <StaticStory manifest={manifest} />;

  return (
    <section
      id="inicio"
      ref={sectionRef}
      aria-label="SEINSEG: historia de nuestros servicios"
      className="relative bg-navy-950"
    >
      {/* Resumen accesible y para buscadores de toda la historia. */}
      <ol className="sr-only">
        {scenes.map((s) => (
          <li key={s.id}>
            {s.label ? `${s.label}: ` : ""}
            {s.headline} {s.body}
          </li>
        ))}
      </ol>

      <div ref={stageRef} className="relative h-[100svh] w-full overflow-hidden">
        {/* Poster SSR: pinta de inmediato (LCP) mientras el canvas se prepara. */}
        {poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster.desktop}
            srcSet={poster.mobile ? `${poster.mobile} 768w, ${poster.desktop} ${poster.width}w` : undefined}
            sizes="100vw"
            alt=""
            aria-hidden
            fetchPriority="high"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${engineReady ? "opacity-0" : "opacity-100"}`}
            style={{ objectPosition: `${scenes[0].focal.x * 100}% ${scenes[0].focal.y * 100}%` }}
          />
        )}
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${engineReady || !poster ? "opacity-100" : "opacity-0"}`}
        />
        <div className="vignette" aria-hidden />
        <div className="absolute inset-0 overflow-hidden" aria-hidden>
          <div className="film-grain" />
        </div>
        {/* Scrims de legibilidad. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/75 via-black/25 to-transparent md:h-[45%]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/50 to-transparent" />

        <div aria-hidden className="absolute inset-0">
          {scenes.map((scene: CinematicScene, i) => (
            <SceneText key={scene.id} scene={scene} ref={(el) => { textRefs.current[i] = el; }} />
          ))}
        </div>

        <ScrollHint ref={hintRef} />
        <AppCredentialOverlay ref={appRef} />
        <BrandFinaleOverlay ref={finaleRef} />

        <ProgressRail scenes={scenes} progress={progress} active={active} onJump={jumpToScene} />

        <button
          type="button"
          onClick={skip}
          className="group absolute bottom-6 right-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-medium tracking-wide text-white/80 backdrop-blur-md transition hover:border-white/50 hover:text-white md:bottom-8 md:right-8"
        >
          Saltar introducción
          <ChevronsDown className="h-3.5 w-3.5 transition group-hover:translate-y-0.5" aria-hidden />
        </button>

        <BrandLoader visible={loading} />
      </div>
    </section>
  );
}
