"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Anima los hijos con data-reveal en cascada; si no hay, anima el contenedor. */
  stagger?: number;
  y?: number;
  delay?: number;
};

/** Aparición sutil al entrar en pantalla. Se desactiva con movimiento reducido. */
export function Reveal({ children, as: Tag = "div", className, stagger = 0.08, y = 36, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = el.querySelectorAll<HTMLElement>("[data-reveal]");
    const targets = items.length ? items : [el];
    const ctx = gsap.context(() => {
      gsap.from(targets, {
        autoAlpha: 0,
        y,
        duration: 1.1,
        delay,
        ease: "power3.out",
        stagger,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [stagger, y, delay]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
