/**
 * Servicios de SEINSEG. Cada entrada genera:
 *  - una fila editorial en la sección "Servicios" de la página principal
 *  - una página de detalle en /servicios/[slug]
 *
 * Las imágenes viven en /public/media/services. Para reemplazarlas, sustituya
 * el archivo manteniendo el nombre (o cambie `image.src`).
 */

export type Service = {
  slug: string;
  label: string;
  title: string;
  kicker: string;
  summary: string;
  body: string[];
  capabilities: string[];
  idealFor: string[];
  image: { src: string; alt: string };
  /** Mensaje prellenado para WhatsApp. */
  whatsapp: string;
};

export const services: Service[] = [
  {
    slug: "seguridad-residencial",
    label: "Seguridad residencial",
    title: "Protegemos lo que más importa.",
    kicker: "Residenciales, colonias y condominios",
    summary:
      "Seguridad residencial diseñada para proteger a tu familia, tu hogar y tu comunidad, con personal capacitado y tecnología de control de accesos.",
    body: [
      "Diseñamos el esquema de seguridad de cada comunidad según su entrada, su flujo de residentes y visitantes, y sus áreas comunes.",
      "Combinamos guardias de seguridad profesionales con control de accesos, barreras vehiculares, videovigilancia y la aplicación SEINSEG HOME para que residentes y administración tengan control y tranquilidad.",
    ],
    capabilities: [
      "Guardias de seguridad en garita y rondas",
      "Control de ingreso de residentes, visitas y proveedores",
      "Integración con SEINSEG HOME para autorizaciones con código QR",
      "Barreras vehiculares y videovigilancia en accesos",
    ],
    idealFor: ["Residenciales", "Condominios", "Colonias", "Torres de apartamentos"],
    image: {
      src: "/media/services/seguridad-residencial.webp",
      alt: "Guardia de SEINSEG junto a la garita y la barrera vehicular de una comunidad residencial en Tegucigalpa.",
    },
    whatsapp: "Hola SEINSEG, me interesa cotizar seguridad residencial para mi comunidad.",
  },
  {
    slug: "seguridad-corporativa",
    label: "Seguridad corporativa",
    title: "Protección que impulsa tu empresa.",
    kicker: "Oficinas, comercios e instalaciones",
    summary:
      "Soluciones de seguridad corporativa adaptadas a las operaciones, instalaciones y necesidades de tu organización.",
    body: [
      "Un equipo de seguridad corporativa es también la primera impresión de tu empresa. Nuestro personal combina presencia profesional con trato cordial hacia colaboradores, clientes y visitantes.",
      "Evaluamos tus instalaciones y definimos puestos, controles de acceso y tecnología de videovigilancia acordes a tu operación.",
    ],
    capabilities: [
      "Guardias de seguridad para recepción, accesos y estacionamientos",
      "Control de ingreso de colaboradores, visitantes y proveedores",
      "Cámaras de seguridad y sistemas de grabación",
      "Soluciones a la medida de cada instalación",
    ],
    idealFor: ["Oficinas corporativas", "Comercios", "Bodegas", "Edificios de uso mixto"],
    image: {
      src: "/media/services/seguridad-corporativa.webp",
      alt: "Guardia de seguridad saluda a una colaboradora en el vestíbulo de un edificio corporativo.",
    },
    whatsapp: "Hola SEINSEG, me interesa cotizar seguridad corporativa para mi empresa.",
  },
  {
    slug: "guardias-de-seguridad",
    label: "Guardias de seguridad",
    title: "La seguridad comienza con nosotros.",
    kicker: "Personal profesional",
    summary:
      "Guardias de seguridad profesionales, uniformados y comprometidos con la protección de las personas e instalaciones a su cargo.",
    body: [
      "Las personas son el centro de nuestro servicio. Nuestros guardias representan a SEINSEG en cada puesto con disciplina, atención y trato respetuoso.",
      "Trabajan de la mano con la tecnología —control de accesos, cámaras y SEINSEG HOME— para responder con orden y rapidez.",
    ],
    capabilities: [
      "Puestos fijos en garitas, recepciones y accesos",
      "Rondas de supervisión",
      "Registro de ingresos y salidas",
      "Atención cordial a residentes, colaboradores y visitantes",
    ],
    idealFor: ["Comunidades residenciales", "Empresas", "Comercios"],
    image: {
      src: "/media/services/guardias-de-seguridad.webp",
      alt: "Retrato de un guardia de seguridad de SEINSEG con uniforme azul marino.",
    },
    whatsapp: "Hola SEINSEG, me interesa cotizar servicio de guardias de seguridad.",
  },
  {
    slug: "control-de-accesos",
    label: "Control de accesos",
    title: "Accesos inteligentes. Entradas seguras.",
    kicker: "Peatonal y vehicular",
    summary:
      "Soluciones de control de acceso que integran tecnología, eficiencia y seguridad para saber quién entra y quién sale.",
    body: [
      "El control de accesos ordena el ingreso de residentes, colaboradores, visitas y proveedores. Combinamos lectores, credenciales y procedimientos claros para cada punto de entrada.",
      "En comunidades residenciales, el control de accesos se integra con SEINSEG HOME para que los residentes autoricen visitas con un código QR.",
    ],
    capabilities: [
      "Lectores y credenciales de acceso",
      "Autorización de visitas con código QR mediante SEINSEG HOME",
      "Integración con barreras vehiculares",
      "Procedimientos de ingreso para cada tipo de usuario",
    ],
    idealFor: ["Residenciales", "Edificios corporativos", "Estacionamientos"],
    image: {
      src: "/media/services/control-de-accesos.webp",
      alt: "Lector de control de acceso junto a una barrera vehicular en la entrada de una residencial.",
    },
    whatsapp: "Hola SEINSEG, me interesa una solución de control de accesos.",
  },
  {
    slug: "barreras-vehiculares",
    label: "Barreras vehiculares",
    title: "Cada entrada, bajo control.",
    kicker: "Barreras automáticas",
    summary:
      "Barreras vehiculares automáticas para ordenar y asegurar el ingreso de vehículos a comunidades, empresas y estacionamientos.",
    body: [
      "Una barrera vehicular automática agiliza el paso de residentes y autorizados, y detiene a quien no tiene acceso.",
      "La integramos con el control de accesos y con el personal de garita para que cada apertura responda a una autorización.",
    ],
    capabilities: [
      "Barreras vehiculares automáticas",
      "Integración con control de accesos",
      "Operación desde garita",
      "Instalación profesional",
    ],
    idealFor: ["Residenciales", "Estacionamientos", "Parques empresariales"],
    image: {
      src: "/media/services/barreras-vehiculares.webp",
      alt: "Barrera vehicular automática abriéndose para que un vehículo ingrese a una comunidad residencial.",
    },
    whatsapp: "Hola SEINSEG, me interesa cotizar una barrera vehicular automática.",
  },
  {
    slug: "camaras-de-seguridad",
    label: "Cámaras de seguridad",
    title: "Tecnología que nunca deja de vigilar.",
    kicker: "CCTV",
    summary:
      "Sistemas de videovigilancia y cámaras de seguridad adaptados a cada espacio: accesos, perímetros, estacionamientos e interiores.",
    body: [
      "Diseñamos la ubicación de cada cámara para cubrir los puntos que importan, con equipos tipo bala y domo según el entorno.",
      "Las cámaras se complementan con sistemas de grabación DVR o NVR para conservar y consultar las imágenes cuando se necesiten.",
    ],
    capabilities: [
      "Cámaras tipo bala y domo",
      "Diseño de cobertura por zonas",
      "Instalación profesional y cableado ordenado",
      "Integración con grabadores DVR y NVR",
    ],
    idealFor: ["Hogares", "Residenciales", "Empresas", "Comercios"],
    image: {
      src: "/media/services/camaras-de-seguridad.webp",
      alt: "Cámaras de seguridad tipo bala y domo instaladas en la fachada de un edificio.",
    },
    whatsapp: "Hola SEINSEG, me interesa cotizar cámaras de seguridad.",
  },
  {
    slug: "sistemas-dvr-nvr",
    label: "Sistemas DVR y NVR",
    title: "Cada imagen, resguardada.",
    kicker: "Grabación",
    summary:
      "Sistemas de grabación DVR y NVR para almacenar y consultar el video de tus cámaras de seguridad.",
    body: [
      "Elegimos entre DVR (cámaras analógicas) y NVR (cámaras IP) según tu infraestructura y tus necesidades de calidad y almacenamiento.",
      "Configuramos el sistema para que la grabación sea confiable y la consulta de imágenes sea sencilla.",
    ],
    capabilities: [
      "Grabadores DVR para cámaras analógicas",
      "Grabadores NVR para cámaras IP",
      "Configuración de almacenamiento y grabación",
      "Instalación ordenada en rack o gabinete",
    ],
    idealFor: ["Residenciales", "Empresas", "Comercios"],
    image: {
      src: "/media/services/sistemas-dvr-nvr.webp",
      alt: "Grabadores de video NVR y DVR instalados en un rack con cableado ordenado.",
    },
    whatsapp: "Hola SEINSEG, me interesa un sistema de grabación DVR/NVR.",
  },
  {
    slug: "monitoreo",
    label: "Monitoreo y vigilancia",
    title: "Siempre atentos. Siempre preparados.",
    kicker: "Monitoreo",
    summary:
      "Vigilancia y tecnología trabajando en conjunto para fortalecer la protección de tus instalaciones.",
    body: [
      "El monitoreo reúne en un mismo lugar la información de las cámaras y el trabajo del personal de seguridad.",
      "Definimos con cada cliente qué se observa, cómo se reporta y cómo se responde.",
    ],
    capabilities: [
      "Observación de cámaras de seguridad",
      "Coordinación con el personal en sitio",
      "Procedimientos de reporte",
      "Soluciones adaptadas a cada instalación",
    ],
    idealFor: ["Residenciales", "Empresas", "Comercios"],
    image: {
      src: "/media/services/monitoreo.webp",
      alt: "Operadores de seguridad observan una pared de pantallas de videovigilancia en un centro de monitoreo.",
    },
    whatsapp: "Hola SEINSEG, me interesa información sobre monitoreo.",
  },
  {
    slug: "seinseg-home",
    label: "SEINSEG HOME",
    title: "Tu seguridad, en la palma de tu mano.",
    kicker: "App para residentes",
    summary:
      "Gestiona los accesos a tu comunidad de manera sencilla, moderna y segura con SEINSEG HOME.",
    body: [
      "SEINSEG HOME es la aplicación de SEINSEG para residentes de las comunidades que protegemos.",
      "Desde el teléfono, cada residente autoriza visitas, comparte pases con código QR, registra visitas frecuentes y consulta sus autorizaciones activas.",
    ],
    capabilities: [
      "Credenciales QR digitales",
      "Pases de visita con fecha de vencimiento",
      "Visitas frecuentes y autorizaciones activas",
      "Accesos para servicios, transporte y delivery",
    ],
    idealFor: ["Residentes", "Administraciones de residenciales"],
    image: {
      src: "/media/services/seinseg-home.webp",
      alt: "Residente presenta su credencial QR de SEINSEG HOME al guardia en la entrada de su comunidad.",
    },
    whatsapp: "Hola SEINSEG, quiero información sobre la app SEINSEG HOME para mi comunidad.",
  },
];

export const serviceOptions = [
  ...services.map((s) => s.label),
  "Otro / no estoy seguro",
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
