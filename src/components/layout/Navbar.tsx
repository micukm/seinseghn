"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navItems, site } from "@/config/site";
import { scrollToTarget } from "@/lib/scroll";

export function Navbar() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    const hash = href.split("#")[1];
    if (pathname === "/" && hash) {
      e.preventDefault();
      window.__lenis?.start();
      scrollToTarget(`#${hash}`);
      history.replaceState(null, "", `#${hash}`);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-cine ${
        solid || open ? "bg-navy-950/80 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-navy-950">
        Saltar al contenido
      </a>
      <nav aria-label="Principal" className="container-x flex h-[var(--nav-h)] items-center justify-between gap-6">
        <Link href="/#inicio" onClick={go("/#inicio")} className="flex items-center gap-3" aria-label="SEINSEG, inicio">
          <Image src={site.logo.white} alt="" width={40} height={36} className="h-9 w-auto" priority />
          <span className="text-[15px] font-bold tracking-[0.22em]">SEINSEG</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={go(item.href)}
                className="rounded-full px-4 py-2 text-[13px] font-medium text-white/75 transition hover:text-white"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <Link href="/#contacto" onClick={go("/#contacto")} className="btn-primary hidden px-5 py-2.5 text-[13px] sm:inline-flex">
            Solicitar cotización
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div
        id="menu-movil"
        hidden={!open}
        className="h-[calc(100svh-var(--nav-h))] overflow-y-auto border-t border-white/10 bg-navy-950/95 lg:hidden"
      >
        <ul className="container-x flex flex-col gap-1 py-8">
          {navItems.map((item, i) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={go(item.href)}
                className="flex items-baseline gap-4 border-b border-white/10 py-5 text-3xl font-semibold tracking-tight"
              >
                <span className="font-mono text-xs text-sun">0{i + 1}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="container-x pb-10">
          <Link href="/#contacto" onClick={go("/#contacto")} className="btn-primary w-full">
            Solicitar cotización
          </Link>
        </div>
      </div>
    </header>
  );
}
