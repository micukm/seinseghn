"use client";
import type Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Desplaza a un elemento o posición usando Lenis si está activo. */
export function scrollToTarget(target: string | number | HTMLElement, opts: { offset?: number; immediate?: boolean } = {}) {
  const lenis = typeof window !== "undefined" ? window.__lenis : undefined;
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (el === null) return false;
  if (lenis) {
    lenis.scrollTo(el as HTMLElement | number, { offset: opts.offset ?? 0, immediate: opts.immediate, duration: 1.4 });
  } else if (typeof el === "number") {
    window.scrollTo({ top: el, behavior: opts.immediate ? "auto" : "smooth" });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0);
    window.scrollTo({ top, behavior: opts.immediate ? "auto" : "smooth" });
  }
  return true;
}
