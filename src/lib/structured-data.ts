import { site } from "@/config/site";
import { services } from "@/config/services";

/** JSON-LD con información verificada de la empresa (src/config/site.ts). */
export function organizationJsonLd() {
  const { contact } = site;
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${site.url}/#organization`,
    name: site.name,
    description: site.description,
    url: site.url,
    logo: `${site.url}${site.logo.color}`,
    image: `${site.url}/og.jpg`,
    telephone: `+${contact.phoneE164}`,
    ...(contact.email ? { email: contact.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address.street,
      addressLocality: contact.address.city,
      addressRegion: contact.address.region,
      addressCountry: contact.address.country,
    },
    areaServed: { "@type": "Country", name: "Honduras" },
    ...(sameAs.length ? { sameAs } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicios de seguridad",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.label, description: s.summary, url: `${site.url}/servicios/${s.slug}` },
      })),
    },
  };
}

export function serviceJsonLd(slug: string) {
  const s = services.find((x) => x.slug === slug);
  if (!s) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.label,
    description: s.summary,
    url: `${site.url}/servicios/${s.slug}`,
    areaServed: { "@type": "Country", name: "Honduras" },
    provider: { "@id": `${site.url}/#organization` },
  };
}
