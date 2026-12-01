import type { CinematicScene } from "@/config/cinematic";

export type SceneSpan = {
  index: number;
  /** Inicio y fin de la escena en unidades (pantallas). */
  start: number;
  end: number;
  /** Ventana visible (incluye la mitad de las transiciones de entrada y salida). */
  visibleStart: number;
  visibleEnd: number;
  transIn: number;
  transOut: number;
};

export type Timeline = {
  total: number;
  spans: SceneSpan[];
};

export function buildTimeline(scenes: CinematicScene[], mobile: boolean): Timeline {
  let cursor = 0;
  const spans: SceneSpan[] = scenes.map((scene, index) => {
    const len = mobile ? scene.scrollMobile : scene.scroll;
    const start = cursor;
    const end = cursor + len;
    cursor = end;
    const transIn = index === 0 ? 0 : scene.transition.duration * (mobile ? 0.75 : 1);
    return { index, start, end, transIn, transOut: 0, visibleStart: start - transIn / 2, visibleEnd: end };
  });
  spans.forEach((s, i) => {
    const next = spans[i + 1];
    s.transOut = next ? next.transIn : 0;
    s.visibleEnd = s.end + s.transOut / 2;
  });
  return { total: cursor, spans };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Avance de la escena (0-1) dentro de [start, end]. */
export function sceneProgress(span: SceneSpan, u: number) {
  return clamp01((u - span.start) / (span.end - span.start));
}

/** Avance del medio (video/secuencia) a lo largo de toda su ventana visible. */
export function mediaProgress(span: SceneSpan, u: number) {
  return clamp01((u - span.visibleStart) / (span.visibleEnd - span.visibleStart));
}

/** Índice de la escena "dominante" para una posición dada. */
export function activeIndex(tl: Timeline, u: number) {
  for (let i = tl.spans.length - 1; i >= 0; i--) {
    if (u >= tl.spans[i].start) return i;
  }
  return 0;
}
