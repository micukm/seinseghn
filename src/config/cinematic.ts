/**
 * Línea de tiempo cinematográfica.
 *
 * Cada escena define su duración en scroll, su texto, su transición de entrada
 * y la posición del texto. Los archivos de video / secuencias se resuelven por
 * `id` a partir de /public/cinematic/manifest.json (generado por
 * `npm run cinematic:prepare`). Reemplazar los videos NO requiere cambiar
 * este archivo ni la lógica de animación.
 *
 * Unidades:
 *  - `scroll`: largo de la escena en "pantallas" (1 = 100vh de scroll).
 *  - `text.enter` / `text.exit`: fracción (0-1) del avance de la escena en la
 *    que el texto aparece y desaparece.
 *  - `transition.duration`: largo del cruce con la escena anterior, en
 *    pantallas de scroll (se centra en el inicio de la escena).
 */
import assets from "./cinematic-assets.json";

export type TextPosition =
  | "left"
  | "right"
  | "center"
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "bottom";

export type TransitionType =
  /** Aparece desde negro (primera escena). */
  | "fade-from-black"
  /** Fundido sincronizado entre dos planos. */
  | "crossfade"
  /** Corte de continuidad: el plano saliente se acerca y el entrante "aterriza". */
  | "match-cut"
  /** Paso "a través" de un punto (lente, pantalla): zoom profundo hacia `origin`. */
  | "zoom-through"
  /** Inclinación de cámara hacia arriba (tilt). */
  | "tilt-up"
  /** Pasa brevemente por negro. */
  | "dip-to-black";

export type CameraKey = { scale: number; x: number; y: number };

export type SceneOverlay = "scroll-hint" | "app-credential" | "brand-finale";

export type CinematicScene = {
  id: string;
  number: string;
  /** Etiqueta del servicio (texto pequeño en mayúsculas). */
  label?: string;
  headline: string;
  body: string;
  scroll: number;
  scrollMobile: number;
  text: {
    position: TextPosition;
    positionMobile?: TextPosition;
    enter: number;
    exit: number;
  };
  transition: {
    type: TransitionType;
    duration: number;
    /** Punto (0-1) hacia el que ocurre el zoom-through / match-cut. */
    origin?: { x: number; y: number };
  };
  /**
   * Movimiento de cámara virtual. Se aplica completo a imágenes fijas y, con
   * `cameraOnVideo`, de forma sutil sobre video/secuencias.
   */
  camera: { from: CameraKey; to: CameraKey };
  cameraOnVideo?: number;
  focal: { x: number; y: number };
  /** Oscurecimiento extra para legibilidad del texto (0-1). */
  shade?: number;
  overlay?: SceneOverlay;
  /** Texto alternativo de la escena (accesibilidad / modo estático). */
  alt: string;
  /** Sección a la que lleva el indicador de progreso al hacer clic en "más". */
  href?: string;
};

const focal = (id: string) => {
  const a = assets.scenes.find((s) => s.id === id);
  return { x: a?.focalX ?? 0.5, y: a?.focalY ?? 0.5 };
};

export const cinematicConfig = {
  /**
   * Modo de render preferido:
   *  - "auto": secuencia de imágenes en canvas si existe; si no, video; si no, imagen fija.
   *  - "sequence": fuerza secuencias WebP en canvas.
   *  - "video": fuerza video sincronizado al scroll.
   * Puede probarse con ?cine=sequence | video | still en la URL.
   */
  renderMode: "auto" as "auto" | "sequence" | "video",
  manifestUrl: "/cinematic/manifest.json",
  /** Escenas cargadas alrededor de la actual (memoria). */
  preloadAhead: 1,
  keepBehind: 1,
  /** Tiempo antes de mostrar la pantalla de carga (ms). */
  loaderDelay: 350,
  loaderMaxWait: 6000,
  /** Pixel ratio máximo del canvas. */
  maxDpr: { desktop: 2, mobile: 1.5, lite: 1 },
  breakpointMobile: 768,
};

export const scenes: CinematicScene[] = [
  {
    id: "01-guard-intro",
    number: "01",
    headline: "La seguridad comienza con nosotros.",
    body: "Personas, tecnología y compromiso al servicio de tu tranquilidad.",
    scroll: 1.6,
    scrollMobile: 1.1,
    text: { position: "left", positionMobile: "bottom", enter: 0, exit: 0.7 },
    transition: { type: "fade-from-black", duration: 0 },
    camera: { from: { scale: 1.18, x: 0.04, y: -0.02 }, to: { scale: 1.0, x: 0, y: 0 } },
    cameraOnVideo: 0.3,
    focal: focal("01-guard-intro"),
    shade: 0.25,
    overlay: "scroll-hint",
    alt: "Primer plano de un guardia de seguridad de SEINSEG al amanecer, mirando con confianza a la cámara.",
  },
  {
    id: "02-residential-entrance",
    number: "02",
    label: "Seguridad residencial",
    headline: "Protegemos lo que más importa.",
    body: "Seguridad residencial diseñada para proteger a tu familia, tu hogar y tu comunidad.",
    scroll: 1.5,
    scrollMobile: 1.0,
    text: { position: "bottom-left", positionMobile: "bottom", enter: 0.12, exit: 0.86 },
    transition: { type: "match-cut", duration: 0.5, origin: { x: 0.78, y: 0.45 } },
    camera: { from: { scale: 1.12, x: 0.05, y: 0.02 }, to: { scale: 1.0, x: 0, y: 0 } },
    cameraOnVideo: 0.2,
    focal: focal("02-residential-entrance"),
    shade: 0.2,
    alt: "Entrada de una comunidad residencial moderna en Tegucigalpa con garita, barrera vehicular automática y un guardia; un vehículo se acerca.",
    href: "/servicios/seguridad-residencial",
  },
  {
    id: "03-qr-access",
    number: "03",
    label: "SEINSEG HOME",
    headline: "Tu seguridad, en la palma de tu mano.",
    body: "Gestiona los accesos a tu comunidad de manera sencilla, moderna y segura con SEINSEG HOME.",
    scroll: 1.7,
    scrollMobile: 1.2,
    text: { position: "bottom-left", positionMobile: "bottom", enter: 0.12, exit: 0.86 },
    transition: { type: "crossfade", duration: 0.45 },
    camera: { from: { scale: 1.0, x: 0, y: 0 }, to: { scale: 1.12, x: 0.04, y: 0 } },
    cameraOnVideo: 0.2,
    focal: focal("03-qr-access"),
    shade: 0.35,
    overlay: "app-credential",
    alt: "Un residente muestra su credencial QR de SEINSEG HOME desde su teléfono y el guardia la valida con su dispositivo.",
    href: "/#seinseg-home",
  },
  {
    id: "04-barrier-opening",
    number: "04",
    label: "Control de accesos",
    headline: "Accesos inteligentes. Entradas seguras.",
    body: "Soluciones de control de acceso y barreras vehiculares que integran tecnología, eficiencia y seguridad.",
    scroll: 1.5,
    scrollMobile: 1.0,
    text: { position: "right", positionMobile: "bottom", enter: 0.12, exit: 0.86 },
    transition: { type: "match-cut", duration: 0.45, origin: { x: 0.3, y: 0.4 } },
    camera: { from: { scale: 1.0, x: -0.02, y: 0 }, to: { scale: 1.14, x: 0.03, y: -0.01 } },
    cameraOnVideo: 0.2,
    focal: focal("04-barrier-opening"),
    shade: 0.2,
    alt: "La barrera vehicular automática se levanta y un vehículo ingresa a la comunidad residencial.",
    href: "/servicios/control-de-accesos",
  },
  {
    id: "05-surveillance-cameras",
    number: "05",
    label: "CCTV · DVR · NVR",
    headline: "Tecnología que nunca deja de vigilar.",
    body: "Sistemas de videovigilancia, cámaras de seguridad y soluciones de grabación adaptadas a tus necesidades.",
    scroll: 1.5,
    scrollMobile: 1.0,
    text: { position: "left", positionMobile: "bottom", enter: 0.14, exit: 0.8 },
    transition: { type: "tilt-up", duration: 0.55 },
    camera: { from: { scale: 1.02, x: 0, y: 0.03 }, to: { scale: 1.22, x: -0.06, y: 0.02 } },
    cameraOnVideo: 0.25,
    focal: focal("05-surveillance-cameras"),
    shade: 0.25,
    alt: "Cámaras de seguridad tipo bala y domo instaladas profesionalmente en la fachada de un edificio residencial.",
    href: "/servicios/camaras-de-seguridad",
  },
  {
    id: "06-monitoring-center",
    number: "06",
    label: "Monitoreo y vigilancia",
    headline: "Siempre atentos. Siempre preparados.",
    body: "Vigilancia y tecnología trabajando en conjunto para fortalecer la protección de tus instalaciones.",
    scroll: 1.5,
    scrollMobile: 1.0,
    text: { position: "bottom-left", positionMobile: "bottom", enter: 0.14, exit: 0.82 },
    // Entramos "a través del lente" de la cámara de la escena 05.
    transition: { type: "zoom-through", duration: 0.6, origin: { x: 0.76, y: 0.3 } },
    camera: { from: { scale: 1.14, x: 0, y: -0.02 }, to: { scale: 1.0, x: 0, y: 0 } },
    cameraOnVideo: 0.2,
    focal: focal("06-monitoring-center"),
    shade: 0.3,
    alt: "Operadores de seguridad observan una pared de pantallas con imágenes de entradas residenciales, edificios comerciales y estacionamientos.",
    href: "/servicios/monitoreo",
  },
  {
    id: "07-corporate-security",
    number: "07",
    label: "Seguridad corporativa",
    headline: "Protección que impulsa tu empresa.",
    body: "Soluciones de seguridad corporativa adaptadas a las operaciones, instalaciones y necesidades de tu organización.",
    scroll: 1.5,
    scrollMobile: 1.0,
    text: { position: "left", positionMobile: "bottom", enter: 0.14, exit: 0.84 },
    // Entramos "a través de una pantalla" del centro de monitoreo.
    transition: { type: "zoom-through", duration: 0.6, origin: { x: 0.4, y: 0.22 } },
    camera: { from: { scale: 1.1, x: -0.04, y: 0 }, to: { scale: 1.02, x: 0.03, y: 0 } },
    cameraOnVideo: 0.2,
    focal: focal("07-corporate-security"),
    shade: 0.25,
    alt: "Un guardia de seguridad saluda a una colaboradora en la recepción de un edificio corporativo moderno.",
    href: "/servicios/seguridad-corporativa",
  },
  {
    id: "08-peace-of-mind",
    number: "08",
    headline: "Más que seguridad. Tranquilidad.",
    body: "Integramos personas y tecnología para proteger lo que realmente importa.",
    scroll: 1.9,
    scrollMobile: 1.3,
    text: { position: "center", positionMobile: "center", enter: 0.18, exit: 1.01 },
    transition: { type: "dip-to-black", duration: 0.6 },
    camera: { from: { scale: 1.0, x: 0, y: 0 }, to: { scale: 1.1, x: -0.02, y: 0.01 } },
    cameraOnVideo: 0.2,
    focal: focal("08-peace-of-mind"),
    shade: 0.45,
    overlay: "brand-finale",
    alt: "Familias caminan tranquilamente en una comunidad residencial al atardecer mientras un guardia supervisa discretamente.",
  },
];
