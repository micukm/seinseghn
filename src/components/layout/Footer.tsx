import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, MessageCircle } from "lucide-react";
import { navItems, site, telLink, whatsappLink } from "@/config/site";
import { services } from "@/config/services";

export function Footer() {
  const year = new Date().getFullYear();
  const { address } = site.contact;
  return (
    <footer className="border-t border-white/10 bg-charcoal-950">
      <div className="container-x grid gap-14 py-20 md:grid-cols-12">
        <div className="md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3" aria-label="SEINSEG, inicio">
            <Image src={site.logo.white} alt="" width={52} height={47} className="h-12 w-auto" />
            <span className="text-lg font-bold tracking-[0.22em]">SEINSEG</span>
          </Link>
          <p className="mt-6 max-w-sm font-serif text-2xl italic leading-snug text-white/80">{site.tagline}</p>
        </div>

        <nav aria-label="Pie de página" className="md:col-span-2">
          <p className="eyebrow mb-5">Sitio</p>
          <ul className="space-y-3 text-sm text-white/70">
            {navItems.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Servicios" className="md:col-span-3">
          <p className="eyebrow mb-5">Servicios</p>
          <ul className="space-y-3 text-sm text-white/70">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/servicios/${s.slug}`} className="hover:text-white">{s.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="eyebrow mb-5">Contacto</p>
          <ul className="space-y-4 text-sm text-white/70">
            <li>
              <a href={telLink()} className="flex items-start gap-3 hover:text-white">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {site.contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-white">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> WhatsApp
              </a>
            </li>
            <li>
              <a href={site.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-white">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>
                  {address.street}
                  <br />
                  {address.city}, {address.countryName}
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col justify-between gap-3 py-6 text-xs text-white/45 sm:flex-row">
          <p>© {year} {site.legalName}. Todos los derechos reservados.</p>
          <p>Tegucigalpa, Honduras</p>
        </div>
      </div>
    </footer>
  );
}
