/**
 * Fuentes de imagen para el motor cinematográfico.
 * Todas exponen la misma interfaz: el motor pide "el cuadro para el avance p"
 * y dibuja lo que esté disponible, sin importar si viene de una secuencia
 * WebP, de un video o de una imagen fija.
 */
import { frameUrl, withVersion, type SequenceVariant, type VideoVariant } from "./manifest";

export type Drawable = { img: CanvasImageSource; w: number; h: number; still: boolean };

export interface FrameSource {
  readonly kind: "sequence" | "video" | "still";
  load(): void;
  release(): void;
  frame(p: number): Drawable | null;
  ready(): boolean;
}

type Notify = () => void;

/* ------------------------------------------------------------------ */
/* Imagen fija (poster / fallback)                                      */
/* ------------------------------------------------------------------ */
export class StillSource implements FrameSource {
  readonly kind = "still" as const;
  private img: HTMLImageElement | null = null;
  private ok = false;
  constructor(private src: string, private notify: Notify) {}

  load() {
    if (this.img) return;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const done = () => {
        this.ok = true;
        this.notify();
      };
      img.decode ? img.decode().then(done, done) : done();
    };
    img.src = this.src;
    this.img = img;
  }

  release() {
    if (this.img) {
      this.img.onload = null;
      this.img.src = "";
    }
    this.img = null;
    this.ok = false;
  }

  ready() {
    return this.ok;
  }

  frame(): Drawable | null {
    if (!this.ok || !this.img) return null;
    return { img: this.img, w: this.img.naturalWidth, h: this.img.naturalHeight, still: true };
  }
}

/* ------------------------------------------------------------------ */
/* Secuencia de imágenes WebP (canvas)                                  */
/* ------------------------------------------------------------------ */
export class SequenceSource implements FrameSource {
  readonly kind = "sequence" as const;
  private frames: (HTMLImageElement | null)[] = [];
  private loaded: Uint8Array;
  private queue: number[] = [];
  private inflight = 0;
  private active = false;
  private loadedCount = 0;
  private static CONCURRENCY = 6;

  constructor(private seq: SequenceVariant, private version: string, private notify: Notify) {
    this.loaded = new Uint8Array(seq.count);
  }

  /** Orden progresivo: primero cada 8 cuadros, luego 4, 2 y 1. */
  private buildQueue() {
    const n = this.seq.count;
    const seen = new Uint8Array(n);
    const order: number[] = [];
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < n; i += stride) {
        if (!seen[i]) {
          seen[i] = 1;
          order.push(i);
        }
      }
    }
    if (!seen[n - 1]) order.splice(1, 0, n - 1);
    return order;
  }

  load() {
    if (this.active) return;
    this.active = true;
    this.frames = new Array(this.seq.count).fill(null);
    this.loaded = new Uint8Array(this.seq.count);
    this.loadedCount = 0;
    this.queue = this.buildQueue();
    this.pump();
  }

  private pump() {
    while (this.active && this.inflight < SequenceSource.CONCURRENCY && this.queue.length) {
      const i = this.queue.shift()!;
      const img = new Image();
      img.decoding = "async";
      this.inflight++;
      const finish = (ok: boolean) => {
        this.inflight--;
        if (!this.active) return;
        if (ok) {
          this.loaded[i] = 1;
          this.loadedCount++;
          this.notify();
        }
        this.pump();
      };
      img.onload = () => (img.decode ? img.decode().then(() => finish(true), () => finish(true)) : finish(true));
      img.onerror = () => finish(false);
      img.src = frameUrl(this.seq, i, this.version);
      this.frames[i] = img;
    }
  }

  release() {
    this.active = false;
    this.queue = [];
    for (const img of this.frames) {
      if (img) {
        img.onload = null;
        img.onerror = null;
        img.src = "";
      }
    }
    this.frames = [];
    this.loaded = new Uint8Array(this.seq.count);
    this.loadedCount = 0;
  }

  ready() {
    return this.loadedCount > 0;
  }

  frame(p: number): Drawable | null {
    if (!this.loadedCount) return null;
    const n = this.seq.count;
    const target = Math.round(p * (n - 1));
    // Busca el cuadro cargado más cercano (la carga es progresiva).
    for (let d = 0; d < n; d++) {
      const a = target - d;
      const b = target + d;
      if (a >= 0 && this.loaded[a]) return this.wrap(this.frames[a]!);
      if (b < n && this.loaded[b]) return this.wrap(this.frames[b]!);
    }
    return null;
  }

  private wrap(img: HTMLImageElement): Drawable {
    return { img, w: img.naturalWidth || this.seq.width, h: img.naturalHeight || this.seq.height, still: false };
  }
}

/* ------------------------------------------------------------------ */
/* Video sincronizado con el scroll                                     */
/* ------------------------------------------------------------------ */
export class VideoSource implements FrameSource {
  readonly kind = "video" as const;
  private video: HTMLVideoElement | null = null;
  private target = 0;
  private seeking = false;
  private ok = false;

  constructor(private variant: VideoVariant, private version: string, private notify: Notify) {}

  load() {
    if (this.video) return;
    const v = document.createElement("video");
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("muted", "");
    v.preload = "auto";
    v.crossOrigin = "anonymous";
    v.src = withVersion(this.variant.src, this.version);
    v.addEventListener("loadeddata", () => {
      this.ok = true;
      // Algunos navegadores móviles no pintan cuadros hasta un play() inicial.
      v.play()
        .then(() => v.pause())
        .catch(() => {})
        .finally(() => this.seek());
      this.notify();
    });
    v.addEventListener("seeked", () => {
      this.seeking = false;
      this.notify();
      if (Math.abs(v.currentTime - this.target) > 1 / 30) this.seek();
    });
    v.load();
    this.video = v;
  }

  private seek() {
    const v = this.video;
    if (!v || !this.ok || this.seeking) return;
    if (Math.abs(v.currentTime - this.target) < 1 / 60) return;
    this.seeking = true;
    // Los videos se exportan con GOP corto (keyframe cada 6 cuadros) para que
    // asignar currentTime sea preciso y rápido.
    v.currentTime = this.target;
  }

  release() {
    const v = this.video;
    if (v) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
    this.video = null;
    this.ok = false;
    this.seeking = false;
  }

  ready() {
    return this.ok;
  }

  frame(p: number): Drawable | null {
    const v = this.video;
    if (!v || !this.ok) return null;
    const dur = v.duration && isFinite(v.duration) ? v.duration : this.variant.duration;
    this.target = Math.min(Math.max(p * dur, 0), Math.max(dur - 0.04, 0));
    this.seek();
    if (v.readyState < 2) return null;
    return { img: v, w: v.videoWidth || this.variant.width, h: v.videoHeight || this.variant.height, still: false };
  }
}
