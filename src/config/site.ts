/**
 * SEINSEG — configuración central del sitio.
 *
 * Todo dato de contacto o de la empresa vive aquí. Solo publique información
 * verificada por SEINSEG: no agregue testimonios, certificaciones ni cifras
 * operativas que la empresa no haya confirmado.
 */

const env = (key: string, fallback = "") =>
  (typeof process !== "undefined" ? process.env[key] : undefined) || fallback;

export const site = {
  name: "SEINSEG",
  legalName: "SEINSEG",
  tagline: "Más que seguridad. Tranquilidad.",
  description:
    "SEINSEG brinda seguridad residencial y corporativa en Honduras: guardias de seguridad profesionales, control de accesos, barreras vehiculares, cámaras CCTV, sistemas DVR/NVR, monitoreo y la app SEINSEG HOME.",
  url: env("NEXT_PUBLIC_SITE_URL", "https://seinseg.hn").replace(/\/$/, ""),
  locale: "es_HN",
  language: "es",

  logo: {
    color: "/brand/seinseg-logo.png",
    colorWebp: "/brand/seinseg-logo-512.webp",
    white: "/brand/seinseg-logo-white.png",
    width: 979,
    height: 891,
  },

  contact: {
    /** Número en formato internacional, solo dígitos (para wa.me y tel:). */
    phoneE164: "50433528996",
    phoneDisplay: "+504 3352-8996",
    /** Deje vacío hasta que la empresa confirme un correo público. */
    email: "",
    address: {
      street: "Condominios Toncontín, Edificio Alce",
      city: "Tegucigalpa",
      region: "Francisco Morazán",
      country: "HN",
      countryName: "Honduras",
    },
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Condominios%20Tonconti%CC%81n%20Edificio%20Alce%20Tegucigalpa",
    whatsappMessage: "Hola SEINSEG, me gustaría solicitar una cotización.",
  },

  /** Endpoint configurable para el formulario de contacto. */
  contactEndpoint: env("NEXT_PUBLIC_CONTACT_ENDPOINT", "/api/contact"),

  /** Redes sociales confirmadas (deje vacías las que no existan). */
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
  },
} as const;

export function whatsappLink(message: string = site.contact.whatsappMessage) {
  return `https://wa.me/${site.contact.phoneE164}?text=${encodeURIComponent(message)}`;
}

export function telLink() {
  return `tel:+${site.contact.phoneE164}`;
}

export const navItems = [
  { label: "Inicio", href: "/#inicio" },
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Servicios", href: "/#servicios" },
  { label: "SEINSEG HOME", href: "/#seinseg-home" },
  { label: "Contacto", href: "/#contacto" },
] as const;
