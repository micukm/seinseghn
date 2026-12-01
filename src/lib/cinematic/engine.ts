/**
 * Motor cinematográfico: compone en un único <canvas> la escena activa y la
 * transición con la siguiente, según la posición de scroll (en "pantallas").
 *
 * - Independiente de React y de GSAP: recibe `setPosition(u)` y dibuja.
 * - Mantiene en memoria solo las escenas cercanas a la actual.
 * - Elige automáticamente secuencia WebP, video o imagen fija por escena.
 */
import type { CinematicScene, CameraKey } from "@/config/cinematic";
import { cinematicConfig } from "@/config/cinematic";
import type { CinematicManifest } from "./manifest";
import { withVersion } from "./manifest";
import { SequenceSource, StillSource, VideoSource, type Drawable, type FrameSource } from "./sources";
import {
  activeIndex,
  buildTimeline,
  clamp01,
  easeInOut,
  easeOut,
  lerp,
  mediaProgress,
  sceneProgress,
  type Timeline,
} from "./timeline";

export type Quality = "full" | "lite";
export type RenderMode = "auto" | "sequence" | "video" | "still";

type SceneSlot = {
  scene: CinematicScene;
  primary: FrameSource | null;
  poster: StillSource | null;
  placeholder: boolean;
  loaded: boolean;
};

type Extra = { scale: number; dx: number; dy: number; ox: number; oy: number };
const NO_EXTRA: Extra = { scale: 1, dx: 0, dy: 0, ox: 0.5, oy: 0.5 };

export type EngineOptions = {
  canvas: HTMLCanvasElement;
  scenes: CinematicScene[];
  manifest: CinematicManifest;
  mobile: boolean;
  quality: Quality;
  mode: RenderMode;
  showPlaceholderLabels: boolean;
  onReadyChange?: (index: number) => void;
};

export class CinematicEngine {
  private ctx: CanvasRenderingContext2D;
  private slots: SceneSlot[] = [];
  private tl: Timeline;
  private u = 0;
  private raf = 0;
  private dirty = true;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private destroyed = false;
  private current = -1;

  constructor(private opts: EngineOptions) {
    const ctx = opts.canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D no disponible");
    this.ctx = ctx;
    this.tl = buildTimeline(opts.scenes, opts.mobile);
    this.slots = opts.scenes.map((scene) => this.createSlot(scene));
    this.resize();
    this.updateResidency();
    this.loop();
  }

  get timeline() {
    return this.tl;
  }

  /* ---------------------------------------------------------------- */
  /* Recursos                                                           */
  /* ---------------------------------------------------------------- */
  private createSlot(scene: CinematicScene): SceneSlot {
    const { manifest, mobile, quality, mode } = this.opts;
    const m = manifest.scenes[scene.id];
    const v = manifest.version;
    const notify = () => {
      this.dirty = true;
      this.opts.onReadyChange?.(this.opts.scenes.indexOf(scene));
    };
    if (!m) return { scene, primary: null, poster: null, placeholder: true, loaded: false };

    const posterSrc = m.poster ? (mobile && m.poster.mobile) || m.poster.desktop : null;
    const poster = posterSrc ? new StillSource(withVersion(posterSrc, v), notify) : null;

    let primary: FrameSource | null = null;
    if (quality === "full" && mode !== "still") {
      const seq = m.sequence ? (mobile && m.sequence.mobile) || m.sequence.desktop : null;
      const vid = m.video ? (mobile && m.video.mobile) || m.video.desktop : null;
      const wantSeq = mode === "sequence" || mode === "auto";
      if (wantSeq && seq) primary = new SequenceSource(seq, v, notify);
      else if (vid) primary = new VideoSource(vid, v, notify);
      else if (seq) primary = new SequenceSource(seq, v, notify);
    }
    return { scene, primary, poster, placeholder: !poster && !primary, loaded: false };
  }

  /** Carga escenas cercanas y libera las lejanas. */
  private updateResidency() {
    const idx = activeIndex(this.tl, this.u);
    if (idx === this.current) return;
    this.current = idx;
    const { preloadAhead, keepBehind } = cinematicConfig;
    this.slots.forEach((slot, i) => {
      const near = i >= idx - keepBehind && i <= idx + preloadAhead;
      // Los posters (una imagen) se mantienen un paso más adelante como respaldo.
      const posterNear = i >= idx - keepBehind - 1 && i <= idx + preloadAhead + 1;
      if (posterNear) slot.poster?.load();
      else slot.poster?.release();
      if (near) {
        slot.primary?.load();
        slot.loaded = true;
      } else if (slot.loaded) {
        slot.primary?.release();
        slot.loaded = false;
      }
    });
  }

  isSceneReady(i: number) {
    const s = this.slots[i];
    if (!s) return true;
    if (s.placeholder) return true;
    return !!(s.primary?.ready() || s.poster?.ready());
  }

  /* ---------------------------------------------------------------- */
  /* Entrada                                                            */
  /* ---------------------------------------------------------------- */
  setPosition(u: number) {
    const next = Math.max(0, Math.min(u, this.tl.total));
    if (next === this.u) return;
    this.u = next;
    this.dirty = true;
    this.updateResidency();
  }

  resize() {
    const canvas = this.opts.canvas;
    const rect = canvas.getBoundingClientRect();
    const max = this.opts.quality === "lite"
      ? cinematicConfig.maxDpr.lite
      : this.opts.mobile
        ? cinematicConfig.maxDpr.mobile
        : cinematicConfig.maxDpr.desktop;
    this.dpr = Math.min(window.devicePixelRatio || 1, max);
    this.width = Math.max(1, Math.round(rect.width * this.dpr));
    this.height = Math.max(1, Math.round(rect.height * this.dpr));
    if (canvas.width !== this.width) canvas.width = this.width;
    if (canvas.height !== this.height) canvas.height = this.height;
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.dirty = true;
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.slots.forEach((s) => {
      s.primary?.release();
      s.poster?.release();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Render                                                             */
  /* ---------------------------------------------------------------- */
  private loop = () => {
    if (this.destroyed) return;
    // Los videos pueden terminar de buscar un cuadro sin que cambie el scroll.
    if (this.dirty) {
      this.dirty = false;
      this.render();
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  private render() {
    const { ctx, width: W, height: H } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#03050d";
    ctx.fillRect(0, 0, W, H);

    const u = this.u;
    const spans = this.tl.spans;
    const i = activeIndex(this.tl, u);
    const span = spans[i];
    const next = spans[i + 1];

    // ¿Estamos en la ventana de transición hacia la siguiente escena?
    if (next && u >= next.start - next.transIn / 2) {
      this.renderTransition(i, i + 1, u);
    } else if (span.transIn > 0 && u < span.start + span.transIn / 2 && i > 0) {
      this.renderTransition(i - 1, i, u);
    } else {
      this.drawScene(i, u, 1, NO_EXTRA);
    }

    // Escena 01: la luz de la mañana revela al guardia.
    if (i === 0) {
      const p = sceneProgress(spans[0], u);
      const dark = 0.5 * (1 - easeOut(clamp01(p / 0.45)));
      if (dark > 0.001) this.fillBlack(dark);
    }

    // Sombreado de legibilidad interpolado entre escenas.
    const shade = this.shadeAt(u);
    if (shade > 0) this.fillBlack(shade);
  }

  private shadeAt(u: number) {
    const spans = this.tl.spans;
    const i = activeIndex(this.tl, u);
    const a = this.slots[i].scene.shade ?? 0;
    const nextSpan = spans[i + 1];
    if (!nextSpan) return a;
    const t0 = nextSpan.start - nextSpan.transIn / 2;
    if (u < t0) return a;
    const t = clamp01((u - t0) / Math.max(nextSpan.transIn, 0.0001));
    return lerp(a, this.slots[i + 1].scene.shade ?? 0, t);
  }

  private fillBlack(alpha: number) {
    const { ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.globalAlpha = 1;
  }

  private renderTransition(a: number, b: number, u: number) {
    const spanB = this.tl.spans[b];
    const sceneB = this.slots[b].scene;
    const d = Math.max(spanB.transIn, 0.0001);
    const raw = clamp01((u - (spanB.start - d / 2)) / d);
    const t = easeInOut(raw);
    const o = sceneB.transition.origin ?? { x: 0.5, y: 0.5 };

    switch (sceneB.transition.type) {
      case "match-cut": {
        this.drawScene(a, u, 1, { scale: 1 + 0.1 * t, dx: 0, dy: 0, ox: o.x, oy: o.y });
        this.drawScene(b, u, clamp01((raw - 0.15) / 0.6), { scale: 1 + 0.08 * (1 - t), dx: 0, dy: 0, ox: o.x, oy: o.y });
        break;
      }
      case "zoom-through": {
        const zIn = Math.pow(raw, 2.2);
        this.drawScene(a, u, 1 - clamp01((raw - 0.45) / 0.4), { scale: 1 + 3.2 * zIn, dx: 0, dy: 0, ox: o.x, oy: o.y });
        this.drawScene(b, u, clamp01((raw - 0.38) / 0.45), { scale: 1 + 0.4 * (1 - easeOut(clamp01((raw - 0.38) / 0.62))), dx: 0, dy: 0, ox: 0.5, oy: 0.5 });
        // Breve paso por oscuridad dentro del lente / pantalla.
        this.fillBlack(0.55 * Math.sin(Math.PI * clamp01((raw - 0.25) / 0.5)));
        break;
      }
      case "tilt-up": {
        // Escala = 1 + 2·desplazamiento: el cuadro siempre cubre el canvas.
        const k = 0.07;
        this.drawScene(a, u, 1, { scale: 1 + 2 * k * t, dx: 0, dy: k * t, ox: 0.5, oy: 0.5 });
        this.drawScene(b, u, t, { scale: 1 + 2 * k * (1 - t), dx: 0, dy: -k * (1 - t), ox: 0.5, oy: 0.5 });
        break;
      }
      case "dip-to-black": {
        this.drawScene(a, u, 1 - clamp01(raw * 2), NO_EXTRA);
        this.drawScene(b, u, clamp01(raw * 2 - 1), NO_EXTRA);
        break;
      }
      case "crossfade":
      case "fade-from-black":
      default: {
        this.drawScene(a, u, 1, NO_EXTRA);
        this.drawScene(b, u, t, NO_EXTRA);
      }
    }
  }

  private drawScene(i: number, u: number, alpha: number, extra: Extra) {
    if (alpha <= 0.002) return;
    const slot = this.slots[i];
    const span = this.tl.spans[i];
    const p = mediaProgress(span, u);

    let d: Drawable | null = slot.primary?.frame(p) ?? null;
    if (!d) d = slot.poster?.frame() ?? null;
    if (!d) {
      if (slot.placeholder) this.drawPlaceholder(slot.scene, alpha, p);
      return;
    }

    const scene = slot.scene;
    const camT = easeInOut(p);
    let cam: CameraKey = {
      scale: lerp(scene.camera.from.scale, scene.camera.to.scale, camT),
      x: lerp(scene.camera.from.x, scene.camera.to.x, camT),
      y: lerp(scene.camera.from.y, scene.camera.to.y, camT),
    };
    if (!d.still) {
      const f = scene.cameraOnVideo ?? 0;
      cam = { scale: 1 + (cam.scale - 1) * f, x: cam.x * f, y: cam.y * f };
    }
    this.blit(d, scene.focal, cam, extra, alpha);

    if (this.opts.showPlaceholderLabels && d.still) this.drawBadge(scene, alpha);
  }

  /** Dibuja con "cover", punto focal, cámara virtual y transformación extra. */
  private blit(d: Drawable, focal: { x: number; y: number }, cam: CameraKey, extra: Extra, alpha: number) {
    const { ctx, width: W, height: H } = this;
    const base = Math.max(W / d.w, H / d.h) * Math.max(cam.scale, 1);
    const dw = d.w * base;
    const dh = d.h * base;
    let x = (W - dw) * focal.x + cam.x * W;
    let y = (H - dh) * focal.y + cam.y * H;
    // Nunca mostrar bordes vacíos.
    x = Math.min(0, Math.max(W - dw, x));
    y = Math.min(0, Math.max(H - dh, y));

    const s = extra.scale;
    const ox = extra.ox * W;
    const oy = extra.oy * H;
    ctx.setTransform(s, 0, 0, s, ox - ox * s + extra.dx * W, oy - oy * s + extra.dy * H);
    ctx.globalAlpha = alpha;
    ctx.drawImage(d.img, x, y, dw, dh);
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  private drawPlaceholder(scene: CinematicScene, alpha: number, p: number) {
    const { ctx, width: W, height: H } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0b1230");
    g.addColorStop(1, "#04060f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Retícula sutil que se desplaza con el scroll (indica la sincronización).
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1 * this.dpr;
    const step = 80 * this.dpr;
    const off = (p * step * 4) % step;
    for (let x = -step + off; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.font = `700 ${Math.round(H * 0.42)}px system-ui, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(scene.number, W * 0.96, H * 0.98);
    this.drawBadge(scene, alpha, true);
    ctx.globalAlpha = 1;
  }

  private drawBadge(scene: CinematicScene, alpha: number, missing = false) {
    const { ctx, width: W, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    const text = missing
      ? `PLACEHOLDER · falta /cinematic/${scene.id}.mp4`
      : `VISTA PREVIA · imagen fija — reemplazar con ${scene.id}.mp4`;
    ctx.font = `600 ${11 * dpr}px ui-monospace, monospace`;
    const pad = 8 * dpr;
    const tw = ctx.measureText(text).width;
    const x = W - tw - pad * 3;
    const y = 84 * dpr;
    ctx.fillStyle = "rgba(247,236,42,0.92)";
    ctx.fillRect(x, y, tw + pad * 2, 22 * dpr);
    ctx.fillStyle = "#05070f";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + pad, y + 11 * dpr);
    ctx.globalAlpha = 1;
  }
}
