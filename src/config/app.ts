/**
 * SEINSEG HOME — contenido de la sección de producto.
 *
 * Regla: solo anuncie funciones confirmadas por SEINSEG. Cada función tiene la
 * bandera `confirmed`; las no confirmadas no se renderizan.
 * Las funciones marcadas como confirmadas son visibles en las capturas reales
 * de la aplicación entregadas por la empresa (public/app/*.webp).
 */

export type AppFeature = {
  id: string;
  title: string;
  description: string;
  /** Captura que ilustra la función. */
  screen: "home" | "pass";
  confirmed: boolean;
};

export const seinsegHome = {
  name: "SEINSEG HOME",
  headline: "Tu seguridad, en la palma de tu mano.",
  intro:
    "SEINSEG HOME es la aplicación de SEINSEG para residentes. Autoriza visitas, comparte credenciales QR y consulta tus autorizaciones activas desde tu teléfono.",

  /** Enlaces de descarga. Déjelos vacíos hasta tener la URL pública de cada tienda. */
  stores: {
    googlePlay: process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL || "",
    appStore: process.env.NEXT_PUBLIC_APP_STORE_URL || "",
  },

  screens: {
    home: {
      src: "/app/screen-home.webp",
      width: 610,
      height: 1224,
      alt: "Pantalla principal de SEINSEG HOME con accesos a Servicios, Transporte, Visita y Delivery, estado de cuenta, Mi código QR, Visitas frecuentes y Autorizaciones activas.",
    },
    pass: {
      src: "/app/screen-pass.webp",
      width: 610,
      height: 1224,
      alt: "Credencial digital de Visita Autorizada en SEINSEG HOME con código QR, nombre del visitante y fecha de vencimiento.",
    },
  },

  features: [
    {
      id: "qr",
      title: "Credenciales QR digitales",
      description:
        "Cada residente cuenta con su propio código QR para identificarse en el acceso de su comunidad.",
      screen: "home",
      confirmed: true,
    },
    {
      id: "visitas",
      title: "Autorización de visitas",
      description:
        "Genera un pase de Visita Autorizada con código QR y fecha de vencimiento, y compártelo con tu visitante en segundos.",
      screen: "pass",
      confirmed: true,
    },
    {
      id: "frecuentes",
      title: "Visitas frecuentes",
      description: "Mantén a la mano a las personas que te visitan con regularidad para autorizarlas más rápido.",
      screen: "home",
      confirmed: true,
    },
    {
      id: "servicios",
      title: "Servicios, transporte y delivery",
      description:
        "Autoriza el ingreso de proveedores de servicios, transporte y repartidores directamente desde la app.",
      screen: "home",
      confirmed: true,
    },
    {
      id: "activas",
      title: "Autorizaciones activas",
      description: "Consulta en todo momento qué accesos tienes vigentes en tu comunidad.",
      screen: "home",
      confirmed: true,
    },
    {
      id: "cuenta",
      title: "Estado de cuenta",
      description: "Revisa tu estado de cuenta y saldos a favor de tu residencia.",
      screen: "home",
      confirmed: true,
    },
    {
      // Pendiente de confirmación por SEINSEG — no se muestra.
      id: "historial",
      title: "Historial de accesos",
      description: "Consulta el registro de ingresos a tu residencia.",
      screen: "home",
      confirmed: false,
    },
  ] satisfies AppFeature[],
};

export const confirmedAppFeatures = seinsegHome.features.filter((f) => f.confirmed);
