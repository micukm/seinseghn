import type { Quality, RenderMode } from "./cinematic/engine";

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/** Detecta dispositivos o conexiones con recursos limitados. */
export function detectQuality(): Quality {
  if (typeof navigator === "undefined") return "full";
  const nav = navigator as NavigatorExtras;
  const c = nav.connection;
  if (c?.saveData) return "lite";
  if (c?.effectiveType && ["slow-2g", "2g", "3g"].includes(c.effectiveType)) return "lite";
  if (nav.deviceMemory && nav.deviceMemory <= 2) return "lite";
  if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) return "lite";
  return "full";
}

/** Permite forzar el modo con ?cine=sequence|video|still (pruebas). */
export function modeOverride(): RenderMode | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("cine");
  return v === "sequence" || v === "video" || v === "still" || v === "auto" ? v : null;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
