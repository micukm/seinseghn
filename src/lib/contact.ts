/** Validación compartida (cliente y servidor) del formulario de contacto. */
export type ContactPayload = {
  name: string;
  organization: string;
  phone: string;
  email: string;
  service: string;
  message: string;
  /** Campo trampa anti-spam: debe venir vacío. */
  website?: string;
};

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhone(v: string) {
  return v.replace(/[^\d+]/g, "");
}

export function validateContact(p: Partial<ContactPayload>): ContactErrors {
  const e: ContactErrors = {};
  const name = (p.name ?? "").trim();
  const phone = normalizePhone(p.phone ?? "");
  const email = (p.email ?? "").trim();
  if (name.length < 2) e.name = "Ingresa tu nombre.";
  else if (name.length > 120) e.name = "El nombre es demasiado largo.";
  if ((p.organization ?? "").length > 160) e.organization = "Máximo 160 caracteres.";
  const digits = phone.replace(/\D/g, "");
  if (!digits) e.phone = "Ingresa un teléfono de contacto.";
  else if (digits.length < 8 || digits.length > 15) e.phone = "Ingresa un teléfono válido (8 dígitos en Honduras).";
  if (!email) e.email = "Ingresa tu correo electrónico.";
  else if (!EMAIL.test(email) || email.length > 160) e.email = "Ingresa un correo válido.";
  if (!(p.service ?? "").trim()) e.service = "Selecciona el servicio de interés.";
  if ((p.message ?? "").length > 2000) e.message = "Máximo 2000 caracteres.";
  return e;
}

export function contactToText(p: ContactPayload) {
  return [
    "Hola SEINSEG, quiero solicitar una cotización.",
    `Nombre: ${p.name}`,
    p.organization ? `Empresa / residencial: ${p.organization}` : "",
    `Teléfono: ${p.phone}`,
    `Correo: ${p.email}`,
    `Servicio: ${p.service}`,
    p.message ? `Mensaje: ${p.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
