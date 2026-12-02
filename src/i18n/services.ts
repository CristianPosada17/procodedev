/*
  ─────────────────────────────────────────────────────────────────────────
  ESPECIALIZACIÓN EN DOS SERVICIOS (septiembre 2026)
  ─────────────────────────────────────────────────────────────────────────

  Antes el sitio listaba seis "servicios" que en realidad eran seis
  capacidades de un mismo trabajo (sitio, SEO, formularios, automatización,
  IA, analítica). Un dueño de negocio no compra "capacidades": compra
  "una página web" o "que me traigan clientes". Seis tarjetas planas leían
  como una agencia que hace de todo y no destaca en nada.

  A partir de ahora ProCode vende DOS líneas de servicio:

    1. Desarrollo Web       → la principal, la que más factura
    2. Marketing Digital    → la que multiplica lo que la web ya hace

  Las seis capacidades anteriores no desaparecen: se reparten dentro de
  estas dos líneas, que es donde tienen sentido comercial.

  Arquitectura de URLs (hub + dos hijas), pensada para no canibalizar:

    /                              → diseño de páginas web para negocios
    /servicios/                    → servicios de desarrollo web y marketing digital
    /servicios/desarrollo-web/     → desarrollo web para negocios
    /servicios/marketing-digital/  → marketing digital para negocios

  Cada hija pelea su propia frase con texto propio, JSON-LD Service propio
  y su FAQ. El hub las presenta y reparte el enlace interno.

  Reglas de vocabulario heredadas (ver memoria de posicionamiento):
  nada de "negocios pequeños"; "pequeñas empresas" sí; en inglés
  "small business" se queda; nunca "no soy una agencia" (ProCode ES una
  agencia dirigida por su fundador).
*/


export const SERVICE_KEYS = ["webDev", "digitalMarketing"] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export interface ServiceCapability {
  icon: string;
  title: string;
  description: string;
}

export interface ServicePackageItem {
  name: string;
  pricePrefix: string;
  price: string;
  /** Cuando el plan no lleva cifra (se cotiza tras la reunión inicial), este
      texto sustituye al precio en la tarjeta. Vacío = se muestra el precio
      normal. */
  quoteLabel?: string;
  /** Oculta la línea de precio en la tarjeta (paquetes de redes: el
      «Cotizar» ya va en el botón). `quoteLabel` sigue viajando en el plan
      elegido y en los datos estructurados. */
  hidePrice?: boolean;
  currency: string;
  priceNote: string;
  description: string;
  features: readonly string[];
  highlighted: boolean;
}

/** Resumen de una línea de servicio: lo usan el home, el hub, el menú y el footer. */
export interface ServiceLine {
  key: ServiceKey;
  icon: string;
  visual: "web" | "marketing";
  badge: string;
  navLabel: string;
  navHint: string;
  eyebrow: string;
  title: string;
  tagline: string;
  summary: string;
  bullets: readonly string[];
  priceLabel: string;
  price: string;
  /** Cuando la línea no lleva cifra (marketing digital, que se cotiza tras la
      reunión inicial y la auditoría), este texto sustituye a `$price`. */
  priceQuote?: string;
  priceNote: string;
  timelineLabel: string;
  timeline: string;
  /** Matiz del plazo. Evita que «30 a 90 días» se lea como si todo el
      servicio rindiera en ese rango cuando el SEO local tarda más. */
  timelineNote?: string;
  cta: string;
  imageBase: string;
  imageAlt: string;
  capabilities: readonly ServiceCapability[];
}

export interface ServiceDetail {
  meta: {
    title: string;
    description: string;
    keywords: string;
    heroTitleA: string;
    heroHighlight: string;
    heroSubtitle: string;
    /** Botón del hero que baja a los paquetes. Sin él se muestra el enlace
        discreto «Ver todos los precios». */
    heroPackagesCta?: string;
  };
  intro: {
    title: string;
    /** Una sola frase de entrada. Si necesita dos, sobra una. */
    lead: string;
    /** Tres puntos con etiqueta. Ni cuatro, ni párrafos disfrazados. */
    points: readonly { title: string; text: string }[];
  };
  capabilities: { eyebrow: string; title: string; subtitle: string };
  packages: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: readonly ServicePackageItem[];
    /** Texto del boton propio de cada tarjeta: lleva al formulario de la
        misma pagina conservando el paquete elegido. */
    itemCta: string;
    note: string;
    cta: string;
    /** Lo que NO es este servicio pero se confunde con el (en marketing:
        el plan de mantenimiento, que no capta clientes). */
    aside?: { title: string; body: string; cta: string };
    /** Quién graba el contenido según dónde está el negocio (paquetes de
        redes sociales): desde diciembre de 2026 los planes no incluyen grabación;
        el cliente graba con nuestra guía y la sesión presencial se cotiza
        aparte. La landing de Durango conserva sus planes con grabación. */
    recording?: {
      title: string;
      items: readonly { icon: string; title: string; text: string }[];
    };
  };
  /** Solo marketing: paquetes de redes sociales (estrategia, contenido,
      reels, gestión de Facebook e Instagram y Meta Ads). Se muestran después
      de los planes de SEO/Google, con el mismo formato de tarjeta. */
  social?: ServiceDetail["packages"];
  /** Solo marketing: las tres piezas separadas, cada una con su alcance,
      sus entregables y su plazo real. */
  offer?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: readonly {
      icon: string;
      title: string;
      scope: string;
      deliverablesLabel: string;
      deliverables: readonly string[];
      timelineLabel: string;
      timeline: string;
      /** Botón al plan o paquete de la misma página que cubre esta pieza. */
      cta?: { label: string; href: string };
    }[];
  };
  /** Encabezado del formulario embebido de esta pagina, y la etiqueta del
      boton principal del hero, que apunta a el. */
  form: {
    eyebrow: string;
    ctaLabel: string;
    titleA: string;
    titleHighlight: string;
    subtitle: string;
    needLabel: string;
    needOptions: readonly string[];
  };
  standards: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: readonly { icon: string; title: string; description: string }[];
  };
  fit: {
    eyebrow: string;
    title: string;
    yesTitle: string;
    yes: readonly string[];
    noTitle: string;
    no: readonly string[];
  };
  faq: {
    eyebrow: string;
    titleA: string;
    titleHighlight: string;
    subtitle: string;
    items: readonly { question: string; answer: string }[];
  };
  cross: { eyebrow: string; title: string; body: string; cta: string };
  /** Bloque de contexto al pie: el texto largo que salió del hero. */
}

export interface ServicesHub {
  linesEyebrow: string;
  linesTitleA: string;
  linesTitleHighlight: string;
  linesSubtitle: string;
  capabilitiesLabel: string;
  compare: {
    eyebrow: string;
    titleA: string;
    titleHighlight: string;
    subtitle: string;
    columns: readonly {
      badge: string;
      title: string;
      body: string;
      forWho: string;
      price: string;
      cta: string;
      href: "webDev" | "digitalMarketing" | "pricing" | "form";
      highlighted: boolean;
    }[];
    note: string;
  };
  faq: {
    eyebrow: string;
    titleA: string;
    titleHighlight: string;
    subtitle: string;
    items: readonly { question: string; answer: string }[];
  };
  form: {
    eyebrow: string;
    ctaLabel: string;
    titleA: string;
    titleHighlight: string;
    subtitle: string;
    needLabel: string;
    needOptions: readonly string[];
  };
}

// ═══════════════════════════════════════════════════════════════════════
// LÍNEAS DE SERVICIO — resumen compartido (home, hub, menú, footer)
// ═══════════════════════════════════════════════════════════════════════

const linesEs: Record<ServiceKey, ServiceLine> = {
  webDev: {
    key: "webDev",
    icon: "layout",
    visual: "web",
    badge: "Servicio principal",
    navLabel: "Desarrollo Web",
    navHint: "Páginas web a la medida que captan clientes.",
    eyebrow: "// servicio 01",
    title: "Desarrollo Web",
    tagline: "Páginas web que trabajan como tu mejor vendedor",
    summary:
      "Diseño y desarrollo de páginas web para negocios, programadas a la medida. Nada de plantillas ni constructores: cada sitio se escribe línea por línea para cargar rápido, salir en Google y convertir al visitante en una llamada, un mensaje o una cita agendada.",
    bullets: [
      "Sitios a medida, sin plantillas ni constructores lentos",
      "Una página por cada servicio que vendes",
      "Español e inglés con URLs separadas",
      "SEO técnico y medición incluidos desde el primer día",
    ],
    priceLabel: "Desde",
    price: "3,000",
    priceNote: "MXN · pago único · landing page",
    timelineLabel: "entrega",
    timeline: "1 a 6 semanas",
    timelineNote:
      "según el tamaño · landing 1–2, sitio de 4–6 págs. 2–4, de 8–12 págs. 4–6 · desde que recibo contenido y accesos",
    cta: "Ver desarrollo web",
    imageBase: "/images/servicio-desarrollo-web-es",
    imageAlt:
      "Desarrollo web para negocios: sitio de una empresa de servicios en escritorio y en móvil, con formulario de cotización",
    capabilities: [
      {
        icon: "cpu",
        title: "Programación a la medida",
        description:
          "Programación de páginas web desde cero con Astro y Tailwind. Sin plantillas de WordPress llenas de plugins que se rompen, sin constructores que dejan el sitio pesado.",
      },
      {
        icon: "target",
        title: "Diseño enfocado en conversión",
        description:
          "Una página web por cada servicio que vendes, con la estructura que lleva al visitante de la duda a la acción: llamar, escribir o llenar el formulario.",
      },
      {
        icon: "zap",
        title: "Velocidad real, no promesas",
        description:
          "Imágenes en AVIF y WebP, fuentes auto-hospedadas y cero JavaScript de más. En un sitio lento, parte de las visitas se va antes de que termine de cargar.",
      },
      {
        icon: "search",
        title: "SEO técnico desde el código",
        description:
          "Datos estructurados, metadatos únicos por página, sitemap, hreflang y URLs limpias. El posicionamiento no se instala después: viene escrito en el sitio.",
      },
      {
        icon: "globe",
        title: "Bilingüe de verdad",
        description:
          "Desarrollo web bilingüe real: versión en español y en inglés con URLs separadas, no un traductor automático encima. Tu cliente hispano y tu cliente anglo encuentran cada uno su versión.",
      },
      {
        icon: "clipboard-check",
        title: "Formularios y agenda conectados",
        description:
          "Formularios de cotización con las preguntas que necesitas —zona, presupuesto, urgencia—, WhatsApp y calendario conectados. Carga de fotos o documentos cuando el proyecto la incluye.",
      },
    ],
  },
  digitalMarketing: {
    key: "digitalMarketing",
    icon: "trending-up",
    visual: "marketing",
    badge: "Para crecer lo que ya tienes",
    navLabel: "Marketing Digital",
    navHint: "Que te encuentren, te escriban y regresen.",
    eyebrow: "// servicio 02",
    title: "Marketing Digital",
    tagline: "Que te encuentren, te escriban y vuelvan a comprarte",
    summary:
      "Marketing digital para negocios que ya tienen sitio y necesitan llenarlo de la gente correcta: SEO local, Perfil de Empresa en Google, reseñas, contenido y gestión de Facebook e Instagram, anuncios y formularios que califican a cada prospecto, con un reporte mensual en lenguaje de negocio.",
    bullets: [
      "SEO local por ciudad y por servicio",
      "Perfil de Empresa en Google y reseñas gestionadas",
      "Campañas en Google Ads, Facebook e Instagram",
      "Contenido, reels y gestión de redes desde $3,525 MXN al mes",
    ],
    priceLabel: "Desde",
    price: "3,525",
    priceNote: "MXN al mes · paquetes de redes sociales",
    timelineLabel: "primeras señales",
    timeline: "30 a 90 días",
    timelineNote:
      "en ficha de Google y anuncios · el SEO local madura de 3 a 6 meses",
    cta: "Ver marketing digital",
    imageBase: "/images/servicio-marketing-digital-es",
    imageAlt:
      "Marketing digital para negocios: resultado de búsqueda local en Google, Perfil de Empresa con reseñas y panel de contactos del mes",
    capabilities: [
      {
        icon: "map-pin",
        title: "SEO local por ciudad y servicio",
        description:
          "Posicionamiento en Google para las búsquedas que hace tu cliente cuando ya quiere comprar: tu servicio más tu ciudad. Páginas propias por zona y por especialidad.",
      },
      {
        icon: "google",
        title: "Perfil de Empresa en Google",
        description:
          "Ficha creada y optimizada, con el proceso de verificación gestionado (lo aprueba Google): servicios, zona de cobertura, fotos, horarios y publicaciones. Es lo primero que ve quien te busca en el mapa.",
      },
      {
        icon: "star",
        title: "Reseñas que dan confianza",
        description:
          "Sistema para pedir reseñas sin incomodar al cliente y respuesta a las reseñas, buenas y malas, con la frecuencia que fije el plan. Las reseñas pesan en a quién llaman primero.",
      },
      {
        icon: "megaphone",
        title: "Anuncios con presupuesto controlado",
        description:
          "Campañas en Google Ads y publicidad en Facebook e Instagram, con landing pages cuando la propuesta las incluye y un costo por prospecto que se mide, no se adivina. La inversión publicitaria se paga aparte.",
      },
      {
        icon: "workflow",
        title: "Formularios que califican",
        description:
          "Formularios con las preguntas que necesitas para saber, antes de contestar, qué quiere cada prospecto.",
      },
      {
        icon: "bar-chart",
        title: "Analítica y reporte mensual",
        description:
          "Contactos, llamadas, citas agendadas y de dónde vino cada una. Un reporte en lenguaje de negocio, no una captura de Google Analytics.",
      },
    ],
  },
};

// ═══════════════════════════════════════════════════════════════════════
// PÁGINA /servicios/desarrollo-web/
// Frase principal: "desarrollo web para negocios".
// ═══════════════════════════════════════════════════════════════════════

const webDevEs: ServiceDetail = {
  meta: {
    title: "Diseño de Páginas Web para Negocios | ProCode Systems",
    description:
      "Diseño de páginas web para negocios: sitios a la medida, rápidos y con SEO técnico. Landing desde $3,000 y sitio de 4 a 6 páginas desde $8,525 MXN.",
    keywords:
      "diseño de páginas web, desarrollo web para negocios, creación de páginas web, diseño de sitios web, diseño web profesional, páginas web para negocios, diseño web a medida, desarrollo de páginas web, contratar diseño de página web, rediseño de página web, landing page para negocios, sitios web autoadministrables, desarrollo web para pequeñas empresas, desarrollo web bilingüe, páginas web rápidas y optimizadas, programación de páginas web",
    heroTitleA: "Diseño y desarrollo de páginas web",
    heroHighlight: "para negocios, a la medida",
    heroSubtitle: "Rápida, en Google, y vende.",
  },
  intro: {
    title: "Qué cambia un sitio hecho a la medida",
    lead:
      "Una plantilla sale rápida y barata, y esa es su ventaja real. El código a la medida cuesta más al principio y te devuelve control: qué carga, qué mide y qué se puede cambiar después.",
    points: [
      { title: "Sin plantillas", text: "Astro y Tailwind, no un constructor visual." },
      { title: "Incluido de origen", text: "SEO técnico base y medición, no como extra." },
      { title: "Sin intermediarios", text: "Hablas con quien programa el sitio." },
    ],
  },
  capabilities: {
    eyebrow: "// qué incluye",
    title: "Lo que lleva dentro un sitio hecho a la medida",
    subtitle:
      "Seis piezas con las que se construye cada proyecto. Qué formularios e integraciones lleva el tuyo depende del paquete y queda por escrito en la propuesta.",
  },
  packages: {
    eyebrow: "// tipos de proyecto",
    title: "Elige el tamaño de tu página web, con su precio base",
    subtitle:
      "Los cuatro proyectos de desarrollo web para pequeñas empresas que hago, con lo que incluye cada uno y su precio base. Sin llamada de ventas para conocerlo: el total se confirma antes de iniciar.",
    items: [
      {
        name: "Landing Page",
        pricePrefix: "Desde",
        price: "3,000",
        currency: "MXN",
        priceNote: "pago único",
        description:
          "Una landing page para negocios enfocada al cien por ciento en convertir. La opción correcta si vendes un servicio o lanzas una campaña y necesitas empezar ya.",
        features: [
          "Página única de alta conversión",
          "Texto de ventas y una llamada a la acción clara",
          "Botón directo a WhatsApp y formulario",
          "Impecable en móvil y carga rápida",
          "SEO base y medición conectada",
        ],
        highlighted: false,
      },
      {
        name: "Sitio Web de 4 a 6 páginas",
        pricePrefix: "Desde",
        price: "8,525",
        currency: "MXN",
        priceNote: "pago único",
        description:
          "Tu negocio completo en línea, con una página web por cada servicio que vendes. Es el proyecto que elige la mayoría de los negocios establecidos.",
        features: [
          "4 a 6 páginas estratégicas, una por servicio",
          "Estructura de ventas y bloques de confianza",
          "WhatsApp, formularios y calendario conectados",
          "Versión bilingüe disponible (el conteo de páginas se confirma en la propuesta)",
          "SEO local base para que te encuentren en tu ciudad",
        ],
        highlighted: true,
      },
      {
        name: "Sitio Web de 8 a 12 páginas",
        pricePrefix: "Desde",
        price: "14,575",
        currency: "MXN",
        priceNote: "pago único",
        description:
          "Para el negocio con varias líneas de servicio, varias ciudades o varias sucursales. Más páginas, más integraciones y una operación digital ordenada.",
        features: [
          "8 a 12 páginas completas",
          "Páginas por servicio y por ciudad",
          "Integraciones definidas en la propuesta",
          "Formularios de cotización y agenda de citas",
          "SEO técnico avanzado y acompañamiento al lanzar",
        ],
        highlighted: false,
      },
      {
        name: "Rediseño de un sitio existente",
        pricePrefix: "Desde",
        price: "8,525",
        currency: "MXN",
        priceNote: "pago único · según el tamaño actual",
        description:
          "El rediseño de página web para cuando ya tienes una y no genera nada: carga lenta, no aparece en Google o nadie llena el formulario. Se reconstruye conservando las URLs que ya posicionan.",
        features: [
          "Auditoría de lo que hoy funciona y lo que no",
          "Redirecciones para no perder el posicionamiento ganado",
          "Estructura y textos nuevos, enfocados a convertir",
          "Migración de contenido y de tu blog si lo tienes",
          "Medición desde el primer día para comparar",
        ],
        highlighted: false,
      },
    ],
    itemCta: "Solicitar este proyecto",
    note: "Los precios publicados corresponden al alcance base de cada servicio. El total puede variar según páginas, idiomas, contenido, integraciones o complejidad. Confirmamos el alcance y la inversión antes de iniciar. Si algo queda fuera del alcance acordado, te lo digo con el número antes de hacerlo, nunca a mitad del trabajo.",
    cta: "Ver todos los precios",
    aside: {
      title: "¿Y después del lanzamiento? El plan de Soporte Web, desde $775 MXN al mes",
      body: "Es opcional y va aparte del pago único. Sin él, el sitio sigue funcionando: solo pagas la renovación del dominio y del hosting a tu proveedor y las herramientas con suscripción que uses. Si prefieres no ocuparte, ese plan mantiene la página rápida, respaldada y al día, incluye de tres a cuatro cambios menores al mes y te manda un reporte de contactos, llamadas y formularios. Es mantenimiento, no captación: no trae clientes nuevos, cuida los que ya llegan.",
      cta: "Ver el plan de Soporte Web",
    },
  },
  standards: {
    eyebrow: "// estándares técnicos",
    title: "Cómo se construye cada sitio",
    subtitle:
      "Seis decisiones de desarrollo web profesional que se aplican en todos los proyectos. No son opcionales ni se cobran aparte: son la razón por la que salen páginas web rápidas y optimizadas, que se pueden medir desde el primer día.",
    items: [
      {
        icon: "zap",
        title: "HTML estático, sin base de datos",
        description:
          "El sitio se genera antes de publicarse. No hay una base de datos que se caiga ni un servidor que interprete código en cada visita: se sirve el archivo y ya.",
      },
      {
        icon: "smartphone",
        title: "Imágenes en AVIF y WebP",
        description:
          "Cada foto se sirve en varios tamaños y en el formato moderno que soporte el navegador. Pesa una fracción de un JPG y se ve igual de nítida.",
      },
      {
        icon: "file-text",
        title: "Fuentes auto-hospedadas",
        description:
          "Las tipografías viven en tu propio dominio. Sin llamadas bloqueantes a servidores de terceros que retrasan el primer dibujo de la página en móvil.",
      },
      {
        icon: "database",
        title: "Datos estructurados schema.org",
        description:
          "El negocio, el servicio, las migas de pan y las preguntas frecuentes van marcados en un formato que Google y los buscadores con IA leen sin interpretar el diseño.",
      },
      {
        icon: "link",
        title: "Canónicas, hreflang y sitemap",
        description:
          "Cada página declara cuál es su versión oficial y cuál es su equivalente en el otro idioma. Es lo que evita que tus propias páginas compitan entre ellas.",
      },
      {
        icon: "shield",
        title: "Accesible y con HTTPS",
        description:
          "Contraste suficiente, foco visible al navegar con teclado, textos alternativos en todas las imágenes y certificado de seguridad configurado desde el lanzamiento.",
      },
    ],
  },
  fit: {
    eyebrow: "// antes de escribirme",
    title: "Para quién es este servicio y para quién no",
    yesTitle: "Encaja contigo si",
    yes: [
      "Tienes un negocio funcionando y quieres que la web le traiga trabajo, no solo que exista.",
      "Vendes varios servicios y necesitas una página para cada uno.",
      "Atiendes en español y en inglés, o quieres empezar a hacerlo.",
      "Tu sitio actual carga lento, no aparece en Google o nadie llena el formulario.",
      "Quieres hablar con quien programa, no con un ejecutivo de cuenta.",
    ],
    noTitle: "No encaja si",
    no: [
      "Buscas la página más barata del mercado: hay plantillas de veinte dólares y son una opción legítima.",
      "Necesitas una aplicación web con usuarios, sesiones y panel interno: eso es otro tipo de proyecto.",
      "Quieres el sitio para mañana. El plazo mínimo real es de una semana, y eso para una landing.",
      "Esperas resultados sin tocar nada más: sin reseñas, sin Perfil de Google y sin contestar los mensajes, ninguna web hace milagros.",
    ],
  },
  faq: {
    eyebrow: "// dudas de desarrollo web",
    titleA: "Lo que preguntan antes de",
    titleHighlight: "contratar",
    subtitle:
      "Las dudas que salen en casi todas las llamadas sobre desarrollo de páginas web, respondidas con el número y el plazo real.",
    items: [
      {
        question: "¿Cuánto cuesta el desarrollo de una página web para mi negocio?",
        answer:
          "Una landing page desde $3,000 MXN, un sitio de 4 a 6 páginas desde $8,525 MXN y uno de 8 a 12 páginas desde $14,575 MXN, en pago único. Los precios publicados corresponden al alcance base de cada servicio. El total puede variar según páginas, idiomas, contenido, integraciones o complejidad. Confirmamos el alcance y la inversión antes de iniciar.",
      },
      {
        question: "¿Cuánto tarda el desarrollo web?",
        answer:
          "Una landing, de 1 a 2 semanas; un sitio de 4 a 6 páginas, de 2 a 4 semanas; y uno de 8 a 12 páginas con integraciones, de 4 a 6 semanas. El plazo cuenta desde que tengo tus textos, fotos, accesos y aprobaciones; si alguno se retrasa, la fecha se recorre lo mismo. La fecha de entrega queda en la propuesta.",
      },
      {
        question: "¿Qué incluye el pago único y qué va aparte?",
        answer:
          "El pago único cubre el diseño y la construcción, la integración de lo acordado (formularios, WhatsApp, agenda, medición), las pruebas, el lanzamiento, las rondas de revisión sobre el alcance acordado y un soporte inicial tras publicar. No incluye mejoras mensuales continuas ni contenido nuevo cada mes, y tampoco dominio, hosting, correo ni herramientas con suscripción, que pagas a cada proveedor. Si quieres que alguien mantenga o haga crecer el sitio después, eso es un plan mensual opcional: Soporte Web o Crecimiento+.",
      },
      {
        question: "¿Qué tengo que aportar y qué cambia la cotización?",
        answer:
          "De tu parte: logotipo, fotos, datos del negocio, la lista de servicios, los accesos que existan y las aprobaciones a tiempo. Mueven la cotización el número de páginas, un segundo idioma y quién traduce, cuánto texto hay que redactar desde cero, las integraciones (agenda, pagos u otras herramientas), la migración de contenido y cualquier función especial. Todo eso se revisa antes de iniciar y queda en la propuesta.",
      },
      {
        question: "¿Usas WordPress o plantillas?",
        answer:
          "No. Cada sitio se programa a la medida con Astro y Tailwind, que generan HTML estático. Eso significa que no hay plugins que actualizar, no hay base de datos que se caiga y no hay constructor visual dejando código de más. Si prefieres WordPress porque tu equipo ya lo usa, te lo digo con honestidad: en ese caso no soy tu mejor opción.",
      },
      {
        question: "¿Puedo editar la página yo mismo después?",
        answer:
          "Sí. Los sitios que llevan blog o secciones que cambian seguido se entregan como sitios web autoadministrables: un panel donde escribes, subes fotos y publicas sin tocar código. Para cambios de textos, precios u horarios, el plan de Soporte Web incluye de tres a cuatro cambios al mes hechos por mí.",
      },
      {
        question: "¿El dominio y el hosting están incluidos?",
        answer:
          "El desarrollo incluye la configuración completa: dominio, hosting, correos con tu dominio, certificado de seguridad y publicación. El costo del dominio y del hosting lo pagas tú directo al proveedor, normalmente entre $1,200 y $2,400 MXN al año, se renueva cada año y queda a tu nombre; el correo profesional puede tener su propia suscripción. Nunca me quedo con la propiedad de tu sitio.",
      },
      {
        question: "¿Y si ya tengo página? ¿Vale la pena rehacerla?",
        answer:
          "Depende de qué esté fallando. Si el problema es la velocidad, la estructura o que no aparece en Google, un rediseño desde $8,525 MXN suele resolverlo conservando las URLs que ya posicionan. Agenda la Revisión Express y en 20 minutos te muestro qué encontré, aunque al final decidas no rehacerla.",
      },
    ],
  },
  form: {
    eyebrow: "// solicitar propuesta",
    ctaLabel: "Solicitar propuesta para mi web",
    titleA: "Cuéntame qué necesitas y te paso",
    titleHighlight: "el alcance y el precio",
    subtitle:
      "Dos datos y nada más: tu nombre y tu correo. Te contesto por correo en menos de 24 horas con el siguiente paso: si tengo lo necesario, el alcance y la inversión estimada; si no, las preguntas que faltan. Si tu proyecto no encaja conmigo, también te lo digo.",
    needLabel: "Qué necesitas",
    needOptions: [
      "No tengo página y quiero una",
      "Tengo página y quiero rehacerla",
      "Necesito una landing para una campaña",
      "Tengo un sitio y algo no funciona",
      "Todavía estoy comparando opciones",
    ],
  },
  cross: {
    eyebrow: "// el otro servicio",
    title: "Ya tienes el sitio. Ahora hay que llenarlo de gente.",
    body:
      "Una página web a la medida capta al que ya te encontró. El marketing digital se encarga de que te encuentren más: SEO local, Perfil de Empresa en Google, reseñas, anuncios y un reporte mensual de lo que trajo cada canal.",
    cta: "Ver marketing digital",
  },
};

// ═══════════════════════════════════════════════════════════════════════
// PÁGINA /servicios/marketing-digital/
// Frase principal: "marketing digital para negocios".
// ═══════════════════════════════════════════════════════════════════════

const marketingEs: ServiceDetail = {
  meta: {
    title: "Marketing Digital para Negocios | ProCode Systems",
    description:
      "Marketing digital para negocios: SEO local, Perfil de Empresa en Google, reseñas, anuncios y gestión de Facebook e Instagram. Redes desde $3,525 MXN al mes.",
    keywords:
      "marketing digital para negocios, agencia de marketing digital, marketing digital para pequeñas empresas, SEO local, posicionamiento en Google, campañas de Google Ads, publicidad en Facebook e Instagram, perfil de empresa en Google, gestión de reseñas, generación de prospectos para negocios, reportes de marketing digital, marketing digital para pymes, manejo de redes sociales, gestión de Facebook e Instagram, creación de reels para negocios, community manager en Durango",
    heroTitleA: "Marketing digital para negocios:",
    heroHighlight: "SEO local, Google Ads y redes sociales",
    heroSubtitle:
      "Más búsquedas, más mensajes y redes que se ven activas: contenido, reels y gestión de Facebook e Instagram.",
    heroPackagesCta: "Ver paquetes",
  },
  intro: {
    title: "Qué hace el marketing cuando el negocio ya funciona",
    lead:
      "No te falta publicidad: te falta ser la respuesta cuando alguien de tu ciudad busca tu servicio.",
    points: [
      { title: "Primero la ficha", text: "Google y reseñas deciden a quién llaman." },
      { title: "Después el SEO", text: "Tarda de tres a seis meses y hay que sostenerlo." },
      { title: "Al final los anuncios", text: "Cuando ya hay a dónde mandar a la gente." },
    ],
  },
  offer: {
    eyebrow: "// la oferta, pieza por pieza",
    title: "Tres trabajos distintos, con plazos distintos",
    subtitle:
      "Se pueden contratar juntos porque se refuerzan, pero no son lo mismo ni rinden al mismo ritmo. Esto es lo que hace cada uno, qué te entrego y en cuánto tiempo se nota.",
    items: [
      {
        icon: "map-pin",
        title: "SEO local",
        scope:
          "Que tu negocio aparezca cuando alguien de tu ciudad busca tu servicio, en los resultados y en el mapa. Se trabaja tu Perfil de Empresa en Google, las reseñas y las páginas del sitio por servicio y por zona.",
        deliverablesLabel: "Qué entrego",
        deliverables: [
          "Perfil de Empresa en Google creado y optimizado, con la verificación gestionada (la aprueba Google)",
          "Sistema para pedir reseñas y respuesta a las reseñas",
          "Publicaciones semanales en tu Perfil de Empresa en Google",
          "Páginas por servicio y por ciudad con contenido propio, en la cantidad que fije el plan",
          "Datos estructurados y arreglos técnicos del sitio",
          "Posición en el mapa y reseñas nuevas, reportadas cada mes",
        ],
        timelineLabel: "Cuándo se nota",
        timeline:
          "La ficha y las reseñas mueven en semanas. El posicionamiento orgánico madura de 3 a 6 meses, y hay que sostenerlo: si se deja, se pierde terreno.",
        cta: { label: "Ver plan Crecimiento+", href: "#paquetes" },
      },
      {
        icon: "megaphone",
        title: "Google Ads",
        scope:
          "Comprar visibilidad mientras el SEO madura. Gestiono la campaña y la landing a la que llega la gente; el presupuesto de anuncios lo pagas tú directo a Google y no cobro comisión sobre él.",
        deliverablesLabel: "Qué entrego",
        deliverables: [
          "Campaña armada por servicio y por zona, con palabras negativas",
          "Landing page dedicada, con el mismo alcance y precio del anuncio",
          "Medición de llamadas, formularios y citas atribuidas a la campaña",
          "Ajuste mensual de pujas, anuncios y presupuesto",
          "Reporte de costo por prospecto",
        ],
        timelineLabel: "Cuándo se nota",
        timeline:
          "Puede haber contactos en los primeros días, pero los primeros treinta son de calibración: ahí se descubre qué búsquedas valen la pena y cuánto cuesta cada contacto. Presupuesto aparte, desde $6,000 MXN al mes.",
        cta: { label: "Ver plan Marketing Digital", href: "#paquetes" },
      },
      {
        icon: "instagram",
        title: "Redes sociales",
        scope:
          "Que tu negocio se vea activo y profesional en Facebook e Instagram, con contenido que explica lo que haces y por qué elegirte. Estrategia, diseño, reels, copy y programación, y publicidad en Meta en el paquete Impulso Digital.",
        deliverablesLabel: "Qué entrego",
        deliverables: [
          "Planeación mensual de contenido con su copy",
          "Reels, carruseles y diseños estáticos, en la cantidad que fije el plan",
          "Guiones y guía de grabación para tu material; la sesión de grabación en tu negocio se cotiza aparte",
          "Programación y administración de Facebook e Instagram",
          "Revisión de resultados cada mes",
        ],
        timelineLabel: "Cuándo se nota",
        timeline:
          "La constancia y la imagen se notan desde el primer mes. El alcance y los mensajes crecen conforme se acumula contenido, normalmente de 2 a 3 meses; con Meta Ads, los primeros 30 días son de calibración.",
        cta: { label: "Ver paquetes de redes", href: "#paquetes-redes" },
      },
    ],
  },
  capabilities: {
    eyebrow: "// qué incluye",
    title: "Las seis piezas del sistema de captación",
    subtitle:
      "No son seis servicios sueltos que se contratan por separado: es un solo sistema, y se arma en este orden porque cada pieza depende de la anterior.",
  },
  packages: {
    eyebrow: "// planes mensuales",
    title: "Dos planes de marketing digital, con precio base publicado",
    subtitle:
      "Los dos planes tienen precio base publicado: Crecimiento+ desde $5,275 MXN al mes y Marketing Digital desde $8,775 MXN al mes. El total depende de tu giro, tu zona, en qué estado está hoy tu presencia digital y qué hace falta trabajar, y se confirma después de una reunión inicial para conocer el negocio y de la auditoría. Crecimiento+ se cancela de un mes a otro; Marketing Digital pide un mínimo de tres meses porque los anuncios y el SEO necesitan ese tiempo para dar datos con los que decidir.",
    items: [
      {
        name: "Crecimiento+",
        pricePrefix: "Desde",
        price: "5,275",
        currency: "MXN",
        priceNote: "al mes · el total se confirma tras la reunión inicial y el diagnóstico",
        description:
          "Que te encuentren, no solo que existas. Perfil de Empresa en Google con publicaciones semanales, reseñas, SEO local y visibilidad en las búsquedas con IA. Sin anuncios: aquí todavía no se compra tráfico.",
        features: [
          "Mantenimiento del sitio incluido",
          "Perfil de Empresa en Google creado y optimizado, con la verificación gestionada (la aprueba Google)",
          "Servicios, horarios y zonas de tu ficha siempre al día",
          "Publicaciones semanales en tu Perfil de Empresa en Google: novedades, ofertas y trabajos recientes",
          "Gestión de reseñas: sistema para pedirlas y respuesta a las reseñas",
          "SEO local y contenido preparado para buscadores y respuestas con IA",
          "Reporte mensual de tu Perfil de Google, tu SEO y tu página web",
        ],
        highlighted: true,
      },
      {
        name: "Marketing Digital",
        pricePrefix: "Desde",
        price: "8,775",
        currency: "MXN",
        priceNote: "al mes · el total se confirma tras la reunión inicial y el diagnóstico · mínimo 3 meses",
        description:
          "El sistema completo, para el negocio que ya no quiere depender de las recomendaciones y de los meses buenos.",
        features: [
          "Todo lo del plan Crecimiento+",
          "Campañas en Google Ads y Meta cuando tu negocio las necesita; plataformas, campañas y landing pages según la propuesta",
          "SEO completo: reporte inicial del estado de tu SEO, qué mejorar y el plan mensual de trabajo",
          "SEO continuo: contenido y páginas por servicio y ciudad, en la cantidad que fije la propuesta",
          "Reporte mensual con métricas completas de marketing, costos y recomendaciones",
          "Llamada estratégica mensual con Cristian Posada",
        ],
        highlighted: false,
      },
    ],
    itemCta: "Solicitar reunión inicial",
    note: "Los precios publicados son el punto de partida. En los dos planes el total se confirma igual: una reunión inicial para conocer tu negocio y qué necesita, un diagnóstico de tu presencia digital, y de ahí sale el número final y el plan de trabajo. La cantidad, la frecuencia, las plataformas y los entregables se definen en la propuesta aprobada. Crecimiento+ no tiene permanencia: subes, bajas o cancelas de un mes a otro. Marketing Digital pide un mínimo de tres meses y, cumplido ese plazo, también se cancela mes a mes. El presupuesto que se invierte en Google Ads y en Meta lo pagas tú directo a la plataforma: yo no cobro comisión sobre tu inversión publicitaria.",
    cta: "Ver todos los precios",
  },
  social: {
    eyebrow: "// redes sociales y publicidad",
    title: "Planes de redes sociales desde $3,525 MXN al mes",
    subtitle:
      "Estrategia, contenido, reels, gestión de Facebook e Instagram y publicidad en Meta, con precio publicado. Los planes no incluyen sesiones de grabación: editamos con el material que tú nos envías y, si quieres que grabemos en tu negocio, la sesión se cotiza por separado.",
    items: [
      {
        name: "Presencia",
        pricePrefix: "",
        price: "3,525",
        quoteLabel: "",
        currency: "MXN / mes",
        priceNote: "mínimo 3 meses",
        description: "Contenido y publicaciones consistentes, para comenzar a profesionalizar tus redes.",
        features: [
          "8 publicaciones al mes: 2 reels, 2 carruseles y 4 diseños",
          "Reels editados con el material que tú nos envías",
          "Planeación, copy, programación y reporte básico",
          "Facebook e Instagram",
          "No incluye campañas pagadas",
        ],
        highlighted: false,
      },
      {
        name: "Crecimiento Local",
        pricePrefix: "",
        price: "6,575",
        quoteLabel: "",
        currency: "MXN / mes",
        priceNote: "mínimo 3 meses",
        description:
          "Contenido, reels y gestión integral de redes: tus redes administradas y con estrategia todo el mes.",
        features: [
          "12 publicaciones al mes: 4 reels, 4 carruseles y 4 diseños",
          "Guiones y guía de grabación; editamos el material que nos envías",
          "Estrategia de contenido mensual",
          "Administración de Facebook e Instagram",
          "Revisión de resultados y reunión mensual",
        ],
        highlighted: true,
      },
      {
        name: "Impulso Digital",
        pricePrefix: "",
        price: "10,575",
        quoteLabel: "",
        currency: "MXN / mes",
        priceNote: "mínimo 3 meses · la inversión en anuncios va aparte",
        description: "Contenido, redes sociales y publicidad pagada, para negocios listos para invertir en captación de clientes.",
        features: [
          "2 a 4 reels por semana y 5 carruseles o diseños por semana",
          "Todo lo del plan Crecimiento Local",
          "1 campaña de Meta Ads gestionada, con creatividades adaptadas",
          "Seguimiento de prospectos",
          "Optimización periódica de la campaña",
        ],
        highlighted: false,
      },
      {
        name: "A la medida",
        pricePrefix: "",
        price: "",
        quoteLabel: "Cotización especial",
        currency: "MXN",
        priceNote: "según el alcance de tu negocio",
        description:
          "Para negocios más grandes o con necesidades específicas, que requieren una estrategia más completa.",
        features: [
          "Estrategia por servicio, línea de negocio o sucursal",
          "Volumen y frecuencia de contenido según lo que necesites",
          "Campañas de Meta Ads con distintos objetivos y audiencias",
          "Se puede combinar con SEO local y Google Ads",
          "Alcance y entregables definidos en la propuesta",
        ],
        highlighted: false,
      },
    ],
    itemCta: "Quiero este plan",
    note: "Los planes no incluyen sesiones de grabación, respuesta de mensajes ni gestión de ventas. La sesión de grabación en tu negocio se cotiza por separado. La inversión en anuncios de Meta (Facebook e Instagram) se paga aparte, directo a la plataforma.",
    cta: "",
    recording: {
      title: "¿Quién graba el contenido?",
      items: [
        {
          icon: "smartphone",
          title: "Tú grabas, nosotros editamos",
          text: "Te mandamos la estructura de cada video: guion, qué tomas grabar y cómo grabarlas. Nosotros hacemos la edición, el diseño y la programación.",
        },
        {
          icon: "map-pin",
          title: "Sesión de grabación aparte",
          text: "Si prefieres que grabemos en tu negocio, la sesión de grabación se cotiza por separado, según tu ciudad y la duración.",
        },
        {
          icon: "globe",
          title: "En cualquier ciudad",
          text: "Los planes funcionan igual en todo México y fuera del país: todo el trabajo de contenido se hace en remoto.",
        },
      ],
    },
  },
  standards: {
    eyebrow: "// cómo se mide",
    title: "Qué se mide y qué no",
    subtitle:
      "Los reportes de marketing digital se juzgan con números de negocio, no con métricas de vanidad. Estas son las seis cosas que reporto cada mes, y la razón por la que no verás impresiones ni alcance en el informe.",
    items: [
      {
        icon: "phone",
        title: "Llamadas y clics a WhatsApp",
        description:
          "Cuántas personas pulsaron el teléfono o el botón de WhatsApp, desde la web y desde tu ficha de Google. Es el contacto que más rápido se cierra.",
      },
      {
        icon: "clipboard-check",
        title: "Formularios recibidos",
        description:
          "Cuántas cotizaciones entraron, de qué servicio y con qué presupuesto y urgencia declarados. Es la generación de prospectos para negocios medida en unidades reales, no en visitas.",
      },
      {
        icon: "calendar",
        title: "Citas agendadas",
        description:
          "Cuántas personas llegaron hasta el calendario y reservaron. Es la métrica que más se parece a una venta antes de que exista la venta.",
      },
      {
        icon: "route",
        title: "De dónde vino cada una",
        description:
          "Búsqueda en Google, mapa, anuncio, red social o alguien que ya te conocía. Sin esto no se sabe qué apagar y qué subir de presupuesto.",
      },
      {
        icon: "star",
        title: "Reseñas nuevas y posición en el mapa",
        description:
          "Cuántas reseñas entraron, cómo quedó la calificación y en qué lugar apareces cuando alguien busca tu servicio en tu ciudad.",
      },
      {
        icon: "receipt",
        title: "Costo por prospecto",
        description:
          "Cuánto costó cada contacto y cada cliente cerrado, cuando hay campañas corriendo. Es el único número que dice si la publicidad vale la pena.",
      },
    ],
  },
  fit: {
    eyebrow: "// antes de escribirme",
    title: "Para quién es este servicio y para quién no",
    yesTitle: "Encaja contigo si",
    yes: [
      "Ya tienes clientes y quieres dejar de depender solo de las recomendaciones.",
      "Atiendes una ciudad o una zona concreta y ahí se decide tu competencia.",
      "Tu ficha de Google está incompleta, sin reseñas o sin reclamar.",
      "Te llegan mensajes y se te van porque no alcanzas a contestarlos a tiempo.",
      "Quieres saber cuánto te cuesta cada cliente nuevo, no cuántos me gusta tuviste.",
    ],
    noTitle: "No encaja si",
    no: [
      "Esperas resultados de SEO local en tres semanas: el rango real es de tres a seis meses.",
      "No tienes página o la que tienes no convierte. Ahí primero va el desarrollo web.",
      "Quieres comprar seguidores o reseñas. No lo hago, y a mediano plazo hace daño.",
      "No hay nadie que conteste los mensajes que lleguen: responder y cerrar es parte de tu operación.",
    ],
  },
  faq: {
    eyebrow: "// dudas de marketing digital",
    titleA: "Lo que preguntan antes de",
    titleHighlight: "invertir",
    subtitle:
      "Plazos, presupuestos y expectativas del marketing digital para pequeñas empresas, respondidos sin promesas que no se pueden sostener.",
    items: [
      {
        question: "¿En cuánto tiempo se ven resultados?",
        answer:
          "Depende de la pieza, y por eso el sitio da dos plazos distintos. El Perfil de Empresa en Google y las reseñas suelen moverse en semanas. Los anuncios pueden traer contactos en los primeros días —no está garantizado y depende de tu giro, tu zona y tu presupuesto—, y los primeros treinta días son de calibración. El SEO local tarda de tres a seis meses en madurar. Cuando el sitio dice «primeras señales en 30 a 90 días» se refiere a lo primero; el rango de tres a seis meses es el del posicionamiento orgánico.",
      },
      {
        question: "¿Cuánto debo invertir en anuncios?",
        answer:
          "Para un negocio local que atiende una ciudad, entre $6,000 y $12,000 MXN al mes suele ser suficiente para tener datos con los que decidir. Ese presupuesto lo pagas tú directo a Google o a Meta y no cobro comisión sobre él: a diferencia de una agencia de marketing digital que cobra un porcentaje de tu inversión, mi cobro es el plan mensual, esté la campaña grande o chica.",
      },
      {
        question: "¿Necesito tener página web para contratar marketing?",
        answer:
          "Prácticamente sí. Se puede trabajar el Perfil de Empresa en Google y las reseñas sin sitio, pero mandar tráfico pagado a una página que no convierte es tirar el dinero. Si tu web no está o no funciona, lo honesto es empezar por el desarrollo web y después encender la captación.",
      },
      {
        question: "¿Hacen contenido para redes sociales?",
        answer:
          "Sí. Los planes de redes sociales incluyen estrategia, reels, carruseles, diseños, copy, programación y administración de Facebook e Instagram: Presencia $3,525 MXN al mes, Crecimiento Local $6,575 MXN e Impulso Digital $10,575 MXN, que suma una campaña de Meta Ads. No incluyen sesiones de grabación: tú grabas el material con los guiones y la guía que te enviamos, y nosotros lo editamos y programamos. Si prefieres que grabemos en tu negocio, la sesión se cotiza por separado. La inversión en anuncios se paga aparte.",
      },
      {
        question: "¿Mi negocio tiene que estar en Durango para contratar redes sociales?",
        answer:
          "No. Los planes funcionan igual en cualquier ciudad: grabas tú el material y nos lo envías, con la estructura de cada video, los guiones y cómo grabarlo que te mandamos, y nosotros hacemos la edición, el diseño y la programación. Si quieres que grabemos en tu negocio, la sesión de grabación se cotiza por separado.",
      },
      {
        question: "¿Qué pasa si quiero cancelar?",
        answer:
          "Soporte Web y Crecimiento+ se cancelan de un mes a otro, sin penalización y sin llamada de retención. Marketing Digital pide un mínimo de tres meses; cumplido ese plazo se cancela igual, mes a mes. En todos los casos tu sitio, tu dominio y tus cuentas de anuncios quedan a tu nombre.",
      },
      {
        question: "¿Y la búsqueda con inteligencia artificial?",
        answer:
          "Cada vez más gente pregunta por un servicio en ChatGPT o en la respuesta con IA de Google en vez de revisar diez enlaces. Lo que sí ayuda es que tu negocio, tus servicios y tu zona estén escritos en un formato que esas herramientas puedan leer: datos estructurados, contenido que responda preguntas reales y una ficha de Google al día. También publico un archivo llms.txt, aunque conviene decirlo claro: Google ha declarado que ese archivo no influye en su buscador ni es requisito para sus funciones con IA. Ninguna agencia puede garantizar que una plataforma de IA mencione a tu negocio; lo que se trabaja es la información que esas herramientas leen. Va incluido desde el plan Crecimiento+.",
      },
    ],
  },
  form: {
    eyebrow: "// diagnóstico de captación",
    ctaLabel: "Solicitar diagnóstico de captación",
    titleA: "Dime qué vendes y dónde, y te digo",
    titleHighlight: "qué te falta para captar",
    subtitle:
      "Reviso qué encuentra hoy un cliente que busca tu servicio en tu ciudad: tu ficha de Google, tus reseñas, quién sale antes que tú y qué pieza falta. Te contesto por correo en menos de 24 horas.",
    needLabel: "Qué necesitas",
    needOptions: [
      "No aparezco cuando buscan mi servicio",
      "Mi ficha de Google está incompleta o sin reseñas",
      "Quiero empezar con anuncios",
      "Quiero contenido y manejo de Facebook e Instagram",
      "Me llegan mensajes y se me van sin contestar",
      "Todavía estoy comparando opciones",
    ],
  },
  cross: {
    eyebrow: "// el otro servicio",
    title: "¿Y si el problema no es el tráfico, sino la página?",
    body:
      "Si tu sitio carga lento, no se entiende en el teléfono o nadie llena el formulario, el marketing solo hace que más gente vea el problema. Ahí empieza el desarrollo web a la medida.",
    cta: "Ver desarrollo web",
  },
};

// ═══════════════════════════════════════════════════════════════════════
// HUB /servicios/
// Frase principal: "servicios de desarrollo web y marketing digital".
// ═══════════════════════════════════════════════════════════════════════

const hubEs: ServicesHub = {
  linesEyebrow: "// dos servicios, un sistema",
  linesTitleA: "Qué obtienes al contratar",
  linesTitleHighlight: "cada servicio",
  linesSubtitle:
    "Alcance, precio y plazo de cada línea, con lo que queda a tu nombre al terminar. ProCode Systems funciona a la vez como agencia de desarrollo web y como agencia de marketing digital, para negocios que atienden en español y en inglés en Estados Unidos y en México.",
  capabilitiesLabel: "Qué incluye",
  compare: {
    eyebrow: "// por dónde empiezo",
    titleA: "¿Cuál de los dos",
    titleHighlight: "necesitas?",
    subtitle:
      "Lo que buscas en una agencia de diseño web y marketing digital casi siempre se reduce a una sola cosa: si ya te encuentran y no te contratan, o si no te encuentran en absoluto. Y si no lo tienes claro, la tercera opción es la que más se usa.",
    columns: [
      {
        badge: "Camino 1",
        title: "Empieza por la web",
        body: "No tienes página, la tienes hecha en un constructor y carga lento, o entra gente y no te escribe nadie. Aquí el trabajo es de desarrollo web para negocios: primero se arregla el lugar al que mandas a la gente, porque encender anuncios antes de eso es pagar para que más personas vean el problema.",
        forWho: "Para quien no tiene sitio o tiene uno que no convierte.",
        price: "Desde $3,000 MXN · pago único",
        cta: "Ver desarrollo web",
        href: "webDev",
        highlighted: true,
      },
      {
        badge: "Camino 2",
        title: "Empieza por el marketing",
        body: "Tu página está bien hecha y convierte, pero llega poca gente: tu ficha de Google está incompleta, no tienes reseñas o no apareces cuando alguien busca tu servicio en tu ciudad. Ahí el trabajo es de diseño web y posicionamiento en marcha —visibilidad y reseñas—, no de rediseño.",
        forWho: "Para quien ya tiene sitio y necesita llenarlo.",
        price: "Redes desde $3,525 MXN al mes · SEO desde $5,275",
        cta: "Ver marketing digital",
        href: "digitalMarketing",
        highlighted: false,
      },
      {
        badge: "Camino 3",
        title: "Ayúdame a elegir",
        body: "No siempre es obvio, y elegir mal cuesta meses. Dime en una línea qué vendes y qué está pasando hoy —nadie te encuentra, entra gente y no escribe, o vas a empezar de cero— y te contesto con cuál de los dos te conviene primero, incluso si la respuesta es que todavía no necesitas contratarme.",
        forWho: "Para quien está comparando y no quiere agendar una llamada todavía.",
        price: "respuesta por WhatsApp en menos de 24 h",
        cta: "Quiero una recomendación",
        href: "form",
        highlighted: false,
      },
    ],
    note: "Los dos juntos existen como plan de Marketing Digital, desde $8,775 MXN al mes con un mínimo de tres meses, pero casi nadie empieza por ahí. Si prefieres hablarlo en vivo, la Revisión Express es gratis: en una videollamada de 20 minutos te muestro qué encuentra un cliente al buscar tu servicio en tu ciudad y 3 prioridades.",
  },
  faq: {
    eyebrow: "// dudas frecuentes",
    titleA: "Antes de elegir un",
    titleHighlight: "servicio",
    subtitle:
      "Las preguntas que salen cuando alguien compara agencias de diseño web y de marketing digital.",
    items: [
      {
        question: "¿Qué necesita mi negocio: diseño web o marketing digital?",
        answer:
          "Si no tienes página, la tienes hecha en un constructor o entra gente y no te escribe nadie, necesitas desarrollo web, y para eso esto es una empresa de diseño de páginas web: obtienes un sitio programado a la medida, con una página por servicio, formularios y WhatsApp conectados y la medición puesta, entregado en 1 a 6 semanas según el tamaño y a tu nombre. Si tu página ya convierte pero llega poca gente, necesitas marketing digital: obtienes tu Perfil de Empresa en Google trabajado, reseñas, SEO local por ciudad y servicio, campañas si las hay y un reporte mensual de contactos, llamadas y citas. Todo lo demás —formularios, analítica, optimización para búsqueda con IA— vive dentro de uno de esos dos, no se cotiza aparte.",
      },
      {
        question: "¿Puedo contratar solo el desarrollo web sin el marketing digital?",
        answer:
          "Sí. La mayoría empieza por uno. Un sitio nuevo puede quedarse sin plan mensual: sigue funcionando mientras renueves el dominio y el hosting con tu proveedor. Y si ya tienes página, se puede trabajar únicamente la captación. Los dos juntos rinden más, pero no es un paquete obligatorio.",
      },
      {
        question: "¿Quién hace el trabajo: el dueño de la agencia o un ejecutivo de cuenta?",
        answer:
          "Conmigo. ProCode Systems es una agencia dirigida por su fundador: no hay ejecutivo de cuenta que te pase el recado ni un equipo rotativo al que explicarle tu negocio cada mes. El que te contesta el WhatsApp es el que programa el sitio y el que revisa las campañas.",
      },
      {
        question: "¿Se puede contratar diseño web y marketing digital en remoto, desde otra ciudad?",
        answer:
          "Sí, la atención es remota en Estados Unidos y en México, en español y en inglés. La diferencia con una agencia grande no es la distancia: es que aquí hablas siempre con la misma persona y respondo cualquier mensaje en menos de 24 horas.",
      },
      {
        question: "¿Cuánto cuesta contratar servicios de desarrollo web y marketing digital?",
        answer:
          "El punto de entrada es la Revisión Express, que es gratis: en una videollamada de 20 minutos te muestro qué encuentra un cliente cuando busca tu servicio en tu ciudad y 3 prioridades. Los proyectos de desarrollo web tienen precio base publicado: una landing page desde $3,000 MXN. Los planes de marketing también tienen precio base: Crecimiento+ desde $5,275 MXN al mes y Marketing Digital desde $8,775 MXN al mes; el total se confirma después de una reunión inicial y de la auditoría, porque lo que hace falta trabajar cambia mucho de un negocio a otro.",
      },
    ],
  },
  form: {
    eyebrow: "// recomendación para tu negocio",
    ctaLabel: "Quiero una recomendación para mi negocio",
    titleA: "Dime qué vendes y te digo",
    titleHighlight: "cuál de los dos necesitas",
    subtitle:
      "Dos datos y nada más: tu nombre y tu correo. Te contesto por correo en menos de 24 horas con cuál de los dos servicios te conviene primero, qué incluye y cuánto cuesta en tu caso. Si la respuesta es que todavía no necesitas contratarme, también te lo digo.",
    needLabel: "Qué está pasando hoy",
    needOptions: [
      "No tengo página y quiero una",
      "Tengo página pero nadie me escribe",
      "No aparezco cuando buscan mi servicio",
      "Quiero las dos cosas: sitio y captación",
      "Todavía estoy comparando opciones",
    ],
  },
};

// ═══════════════════════════════════════════════════════════════════════
// ENGLISH — same architecture. "small business" stays: it is the standard
// U.S. market term and the highest-volume keyword, unlike the Spanish
// diminutive that the positioning memo bans.
// ═══════════════════════════════════════════════════════════════════════

const linesEn: Record<ServiceKey, ServiceLine> = {
  webDev: {
    key: "webDev",
    icon: "layout",
    visual: "web",
    badge: "Main service",
    navLabel: "Web Development",
    navHint: "Custom websites built to bring in clients.",
    eyebrow: "// service 01",
    title: "Web Development",
    tagline: "Websites that work like your best salesperson",
    summary:
      "Custom website development for small businesses, coded from scratch. No templates and no page builders: every site is written line by line so it loads fast, ranks in Google and turns a visitor into a call, a message or a booked appointment.",
    bullets: [
      "Custom-coded, no templates and no slow builders",
      "One page for every service you sell",
      "English and Spanish on separate URLs",
      "Technical SEO and measurement from day one",
    ],
    priceLabel: "From",
    price: "154",
    priceNote: "USD · one-time · landing page",
    timelineLabel: "delivery",
    timeline: "1 to 6 weeks",
    timelineNote:
      "by size · landing 1–2, 4–6 pages 2–4, 8–12 pages 4–6 · once I have content and access",
    cta: "See web development",
    imageBase: "/images/servicio-desarrollo-web-en",
    imageAlt:
      "Small business web development: a service company website on desktop and mobile with a quote form",
    capabilities: [
      {
        icon: "cpu",
        title: "Custom-coded, not assembled",
        description:
          "Every page is built from scratch with Astro and Tailwind. No WordPress template loaded with plugins that break, no visual builder leaving the site heavy.",
      },
      {
        icon: "target",
        title: "Conversion-focused design",
        description:
          "One page for each service you sell, structured to move the visitor from doubt to action: call, message or fill in the form.",
      },
      {
        icon: "zap",
        title: "Real speed, not promises",
        description:
          "AVIF and WebP images, self-hosted fonts and no extra JavaScript. On a slow site, part of your visitors leave before it finishes loading.",
      },
      {
        icon: "search",
        title: "Technical SEO in the code",
        description:
          "Structured data, unique metadata per page, sitemap, hreflang and clean URLs. SEO is not installed afterwards: it is written into the site.",
      },
      {
        icon: "globe",
        title: "Genuinely bilingual",
        description:
          "A real English and Spanish version on separate URLs, not an automatic translator on top. Your English-speaking and Spanish-speaking clients each find their own.",
      },
      {
        icon: "clipboard-check",
        title: "Forms and booking connected",
        description:
          "Quote forms with the questions you need — area, budget, urgency — plus WhatsApp and calendar wired in. Photo or document upload when the project includes it.",
      },
    ],
  },
  digitalMarketing: {
    key: "digitalMarketing",
    icon: "trending-up",
    visual: "marketing",
    badge: "To grow what you already have",
    navLabel: "Digital Marketing",
    navHint: "Get found, get messaged, get repeat clients.",
    eyebrow: "// service 02",
    title: "Digital Marketing",
    tagline: "Get found, get messaged, get them coming back",
    summary:
      "Digital marketing services for small businesses that already have a site and need to fill it with the right people: local SEO, Google Business Profile, reviews, Facebook and Instagram content and management, ads and forms that qualify every lead, with a monthly report in plain business language.",
    bullets: [
      "Local SEO by city and by service",
      "Google Business Profile and reviews managed",
      "Google Ads, Facebook and Instagram campaigns",
      "Content, reels and social management from $181 USD a month",
    ],
    priceLabel: "From",
    price: "181",
    priceNote: "USD a month · social media packages",
    timelineLabel: "first signals",
    timeline: "30 to 90 days",
    timelineNote:
      "on Google profile and ads · local SEO matures in 3 to 6 months",
    cta: "See digital marketing",
    imageBase: "/images/servicio-marketing-digital-en",
    imageAlt:
      "Small business digital marketing: local Google search result, Google Business Profile with reviews and a monthly contacts dashboard",
    capabilities: [
      {
        icon: "map-pin",
        title: "Local SEO by city and service",
        description:
          "Local SEO services that rank you for the searches people make when they are ready to buy: your service plus their city. Dedicated pages by area and by specialty.",
      },
      {
        icon: "google",
        title: "Google Business Profile",
        description:
          "Google Business Profile management done properly: created and optimized, with the verification process handled (Google approves it), plus services, service area, photos, hours and posts. It is the first thing anyone sees on the map.",
      },
      {
        icon: "star",
        title: "Reviews that build trust",
        description:
          "A system to ask for reviews without making it awkward, and replies to reviews, good or bad, at the frequency the plan sets. Reviews weigh on who gets called first.",
      },
      {
        icon: "megaphone",
        title: "Ads on a controlled budget",
        description:
          "Google Ads management plus Facebook and Instagram ads, with landing pages when the proposal includes them and a cost per lead that is measured, not guessed. Ad spend is paid separately.",
      },
      {
        icon: "workflow",
        title: "Forms that qualify",
        description:
          "Forms with the questions you need to know, before replying, what each lead wants.",
      },
      {
        icon: "bar-chart",
        title: "Analytics and monthly report",
        description:
          "Marketing reporting in business language: contacts, calls, booked appointments and where each one came from. Not a screenshot of Google Analytics.",
      },
    ],
  },
};

const webDevEn: ServiceDetail = {
  meta: {
    title: "Small Business Website Design & Development | ProCode Systems",
    description:
      "Small business website design and development: custom-coded, fast sites with technical SEO. Landing from $154 USD and a 4-6 page site from $437 USD.",
    keywords:
      "small business website design, website design for small businesses, small business web development, custom website development, web design and development, website redesign services, landing page development, bilingual website development, fast responsive websites, custom coded website, small business website developer, professional web development services",
    heroTitleA: "Small business website design",
    heroHighlight: "and custom development",
    heroSubtitle: "Fast, findable, and it sells.",
  },
  intro: {
    title: "What a custom-built site changes",
    lead:
      "A template ships fast and cheap, and that is a real advantage. Custom code costs more up front and gives you control back: what loads, what gets measured, and what can change later.",
    points: [
      { title: "No templates", text: "Astro and Tailwind, not a visual builder." },
      { title: "Included from day one", text: "Base technical SEO and measurement, never an add-on." },
      { title: "No middlemen", text: "You talk to the person writing the code." },
    ],
  },
  capabilities: {
    eyebrow: "// what is included",
    title: "What a custom-built site actually contains",
    subtitle:
      "Six pieces every project is built with. Which forms and integrations yours includes depends on the package and is set in writing in the proposal.",
  },
  packages: {
    eyebrow: "// project types",
    title: "Pick the size of your website, with its base price",
    subtitle:
      "The four projects I take on as a small business website developer, what each one includes and its base price. No sales call to see it: the total is confirmed before starting.",
    items: [
      {
        name: "Landing Page",
        pricePrefix: "From",
        price: "154",
        currency: "USD",
        priceNote: "one-time",
        description:
          "Landing page development focused entirely on converting. The right call if you sell one service or you are launching a campaign and need to start now.",
        features: [
          "Single high-conversion page",
          "Sales copy and one clear call to action",
          "Direct WhatsApp button and form",
          "Flawless on mobile and fast loading",
          "Base SEO and measurement connected",
        ],
        highlighted: false,
      },
      {
        name: "4-6 page website",
        pricePrefix: "From",
        price: "437",
        currency: "USD",
        priceNote: "one-time",
        description:
          "Your whole business online, with one page per service you sell. It is the project most established small businesses choose.",
        features: [
          "4 to 6 strategic pages, one per service",
          "Sales structure and trust blocks",
          "WhatsApp, forms and calendar connected",
          "Bilingual version available (page count confirmed in the proposal)",
          "Base local SEO so your city can find you",
        ],
        highlighted: true,
      },
      {
        name: "8-12 page website",
        pricePrefix: "From",
        price: "747",
        currency: "USD",
        priceNote: "one-time",
        description:
          "For the business with several service lines, several cities or several locations. More pages, more integrations and a tidy digital operation.",
        features: [
          "8 to 12 complete pages",
          "Pages by service and by city",
          "Integrations defined in the proposal",
          "Quote forms and appointment booking",
          "Advanced technical SEO and launch support",
        ],
        highlighted: false,
      },
      {
        name: "Website redesign",
        pricePrefix: "From",
        price: "437",
        currency: "USD",
        priceNote: "one-time · depends on current size",
        description:
          "Website redesign services for when you have a site that produces nothing: slow, invisible in Google, or nobody fills in the form. It gets rebuilt while keeping the URLs that already rank.",
        features: [
          "Audit of what works today and what does not",
          "Redirects so you keep the ranking you earned",
          "New structure and copy, built to convert",
          "Content and blog migration if you have one",
          "Measurement from day one so you can compare",
        ],
        highlighted: false,
      },
    ],
    itemCta: "Request this project",
    note: "Published prices cover each service's base scope. The total can vary with pages, languages, content, integrations or complexity. We confirm scope and investment before starting. If something falls outside the agreed scope, I tell you the number before doing it, never halfway through.",
    cta: "See full pricing",
    aside: {
      title: "And after launch? The Web Support plan, from $40 USD a month",
      body: "It is optional and separate from the one-time payment. Without it the site keeps working: you only pay your provider to renew the domain and hosting, plus any subscription tools you use. If you would rather not deal with it, that plan keeps the page fast, backed up and current, includes three to four minor changes a month and sends you a report of contacts, calls and forms. It is upkeep, not lead generation: it does not bring new clients, it looks after the ones already arriving.",
      cta: "See the Web Support plan",
    },
  },
  standards: {
    eyebrow: "// technical standards",
    title: "How every site is built",
    subtitle:
      "Six web design and development decisions applied to every project, bilingual website development included. They are not optional and not billed separately: they are what separates professional web development services from a template, and why a custom coded website ships as fast responsive websites.",
    items: [
      {
        icon: "zap",
        title: "Static HTML, no database",
        description:
          "The site is generated before it is published. There is no database to go down and no server interpreting code on every visit: the file is served and that is it.",
      },
      {
        icon: "smartphone",
        title: "AVIF and WebP images",
        description:
          "Every photo is served in several sizes and in the modern format the browser supports. It weighs a fraction of a JPG and looks just as sharp.",
      },
      {
        icon: "file-text",
        title: "Self-hosted fonts",
        description:
          "Typefaces live on your own domain. No render-blocking calls to third-party servers delaying the first paint on mobile.",
      },
      {
        icon: "database",
        title: "schema.org structured data",
        description:
          "Business, service, breadcrumbs and FAQs are marked up in a format Google and AI search engines read without having to interpret the design.",
      },
      {
        icon: "link",
        title: "Canonicals, hreflang and sitemap",
        description:
          "Every page declares its official version and its equivalent in the other language. That is what stops your own pages from competing with each other.",
      },
      {
        icon: "shield",
        title: "Accessible and on HTTPS",
        description:
          "Sufficient contrast, visible keyboard focus, alt text on every image and a security certificate configured before launch.",
      },
    ],
  },
  fit: {
    eyebrow: "// before you message me",
    title: "Who this is for, and who it is not for",
    yesTitle: "It fits if",
    yes: [
      "You have a working business and want the site to bring in work, not just exist.",
      "You sell several services and need a page for each one.",
      "You serve clients in English and Spanish, or you want to start.",
      "Your current site loads slowly, does not show up in Google, or nobody fills in the form.",
      "You want to talk to the person writing the code, not an account executive.",
    ],
    noTitle: "It does not fit if",
    no: [
      "You are after the cheapest site on the market: there are twenty-dollar templates and that is a legitimate choice.",
      "You need a web app with users, sessions and an internal dashboard: that is a different kind of project.",
      "You want the site tomorrow. The real minimum is one week, and that is for a landing page.",
      "You expect results without changing anything else: no reviews, no Google profile and no replies, and no website performs miracles.",
    ],
  },
  faq: {
    eyebrow: "// web development questions",
    titleA: "What people ask before",
    titleHighlight: "hiring",
    subtitle:
      "The questions that come up on almost every web development call, answered with the real number and the real timeline.",
    items: [
      {
        question: "How much does web development for a small business cost?",
        answer:
          "A landing page from $154 USD, a 4 to 6 page site from $437 USD and an 8 to 12 page site from $747 USD, as one-time payments. Published prices cover each service's base scope. The total can vary with pages, languages, content, integrations or complexity. We confirm scope and investment before starting.",
      },
      {
        question: "How long does development take?",
        answer:
          "A landing page, 1 to 2 weeks; a 4 to 6 page site, 2 to 4 weeks; an 8 to 12 page site with integrations, 4 to 6 weeks. The clock starts once I have your copy, photos, access and approvals; if any of those slips, the date moves by the same amount. The delivery date is set in the proposal.",
      },
      {
        question: "What does the one-time payment cover, and what is separate?",
        answer:
          "The one-time payment covers design and build, integrating what was agreed (forms, WhatsApp, booking, tracking), testing, launch, review rounds on the agreed scope and initial support after going live. It does not include ongoing monthly improvements or new content every month, nor domain, hosting, email or subscription tools, which you pay each provider. If you want someone to maintain or grow the site afterwards, that is an optional monthly plan: Web Support or Growth+.",
      },
      {
        question: "What do I need to provide, and what changes the quote?",
        answer:
          "From you: logo, photos, business details, your list of services, whatever access exists and timely approvals. What moves the quote: the number of pages, a second language and who translates, how much copy has to be written from scratch, integrations (scheduling, payments or other tools), content migration and any special feature. All of it is reviewed before starting and written into the proposal.",
      },
      {
        question: "Do you use WordPress or templates?",
        answer:
          "No. Every site is custom-coded with Astro and Tailwind, which generate static HTML. That means no plugins to update, no database to go down and no visual builder leaving extra code behind. If you prefer WordPress because your team already uses it, I will tell you honestly: I am not your best option in that case.",
      },
      {
        question: "Can I edit the site myself afterwards?",
        answer:
          "Yes. Sites with a blog or sections that change often ship with an admin panel where you write, upload photos and publish without touching code. For copy, price or hours changes, the Web Support plan includes three to four changes a month done by me.",
      },
      {
        question: "Are domain and hosting included?",
        answer:
          "Development includes the full setup: domain, hosting, email on your domain, security certificate and going live. You pay the domain and hosting directly to the provider, usually $60 to $120 USD a year; they renew yearly and stay in your name, and professional email may carry its own subscription. I never hold ownership of your site.",
      },
      {
        question: "I already have a site. Is a rebuild worth it?",
        answer:
          "It depends on what is failing. If the problem is speed, structure or not showing up in Google, a redesign from $437 USD usually solves it while keeping the URLs that already rank. Book the Express Review and in 20 minutes I will show you what I found, even if you decide not to rebuild.",
      },
    ],
  },
  form: {
    eyebrow: "// request a proposal",
    ctaLabel: "Request a proposal for my site",
    titleA: "Tell me what you need and I'll send back",
    titleHighlight: "the scope and the price",
    subtitle:
      "Two fields, nothing else: your name and email. I reply by email in under 24 hours with the next step: if I have what I need, the scope and an estimated investment; if not, the questions still open. If your project is not a fit for me, I'll tell you that too.",
    needLabel: "What you need",
    needOptions: [
      "I have no website and I want one",
      "I have a site and want it rebuilt",
      "I need a landing page for a campaign",
      "I have a site and something is not working",
      "I am still comparing options",
    ],
  },
  cross: {
    eyebrow: "// the other service",
    title: "The site is live. Now it needs people on it.",
    body:
      "A custom website converts the people who already found you. Digital marketing is what makes more of them find you: local SEO, Google Business Profile, reviews, ads and a monthly report of what each channel brought in.",
    cta: "See digital marketing",
  },
};

const marketingEn: ServiceDetail = {
  meta: {
    title: "Small Business Digital Marketing | ProCode Systems",
    description:
      "Digital marketing for small businesses: local SEO, Google Business Profile, reviews, ads and Facebook and Instagram management. Social from $181 USD/mo.",
    keywords:
      "small business digital marketing, digital marketing services, digital marketing agency, local SEO services, Google Business Profile management, Google Ads management, Facebook and Instagram ads, review management, lead generation for small businesses, marketing reporting, local SEO for small businesses, social media management, Facebook and Instagram management, reels for small businesses",
    heroTitleA: "Local SEO, social media and ads so people",
    heroHighlight: "find and contact your business",
    heroSubtitle:
      "More searches, more messages and social media that looks alive: content, reels and Facebook and Instagram management.",
    heroPackagesCta: "See packages",
  },
  intro: {
    title: "What marketing does once the business runs",
    lead:
      "You are not short on advertising. You are missing from the answer when someone nearby searches for your service.",
    points: [
      { title: "Profile first", text: "Google and reviews decide who gets called." },
      { title: "Then SEO", text: "Three to six months to mature, and it needs upkeep." },
      { title: "Ads last", text: "Once there is somewhere worth sending people." },
    ],
  },
  offer: {
    eyebrow: "// the offer, piece by piece",
    title: "Three different jobs, on three different clocks",
    subtitle:
      "They can be hired together because they reinforce each other, but they are not the same work and they do not pay off at the same speed. Here is what each one does, what you get, and when it shows.",
    items: [
      {
        icon: "map-pin",
        title: "Local SEO",
        scope:
          "Showing up when someone in your city searches for your service, in the results and on the map. That means your Google Business Profile, your reviews, and pages on your site by service and by area.",
        deliverablesLabel: "What you get",
        deliverables: [
          "Google Business Profile created and optimized, with verification handled (Google approves it)",
          "A system to ask for reviews, and replies to reviews",
          "Weekly posts on your Google Business Profile",
          "Pages by service and by city with original content, in the amount the plan sets",
          "Structured data and technical fixes on the site",
          "Map position and new reviews, reported every month",
        ],
        timelineLabel: "When it shows",
        timeline:
          "The profile and reviews move within weeks. Organic ranking matures over three to six months, and it needs upkeep: drop it and you lose ground.",
        cta: { label: "See the Growth+ plan", href: "#paquetes" },
      },
      {
        icon: "megaphone",
        title: "Google Ads",
        scope:
          "Buying visibility while SEO matures. I manage the campaign and the landing page people arrive on; the ad budget you pay directly to Google, and I take no commission on it.",
        deliverablesLabel: "What you get",
        deliverables: [
          "Campaign built by service and area, with negative keywords",
          "A dedicated landing page matching the ad's scope and price",
          "Calls, forms and bookings attributed to the campaign",
          "Monthly adjustment of bids, ads and budget",
          "Cost-per-lead reporting",
        ],
        timelineLabel: "When it shows",
        timeline:
          "There can be contacts in the first few days, but the first thirty are calibration: that is when you find out which searches are worth it and what a contact actually costs. Ad budget separate, from $300 USD a month.",
        cta: { label: "See the Digital Marketing plan", href: "#paquetes" },
      },
      {
        icon: "instagram",
        title: "Social media",
        scope:
          "Making your business look active and professional on Facebook and Instagram, with content that explains what you do and why to pick you. Strategy, design, reels, copy and scheduling, plus Meta advertising in the Digital Boost package.",
        deliverablesLabel: "What you get",
        deliverables: [
          "A monthly content plan with its copy",
          "Reels, carousels and static designs, in the amount the package sets",
          "Scripts and a shooting guide for your own footage; an on-site shoot is quoted separately",
          "Scheduling and management of Facebook and Instagram",
          "A results review every month",
        ],
        timelineLabel: "When it shows",
        timeline:
          "Consistency and a professional look show from the first month. Reach and messages grow as content builds up, usually over 2 to 3 months; with Meta Ads, the first 30 days are calibration.",
        cta: { label: "See social media packages", href: "#paquetes-redes" },
      },
    ],
  },
  capabilities: {
    eyebrow: "// what is included",
    title: "The six pieces of the lead system",
    subtitle:
      "These are not six separate digital marketing services you buy one at a time: it is one system for lead generation for small businesses, built in this order because each piece depends on the one before it.",
  },
  packages: {
    eyebrow: "// monthly plans",
    title: "Two digital marketing plans, with published base pricing",
    subtitle:
      "Both plans have a published base price: Growth+ from $271 USD a month and Digital Marketing from $450 USD a month. The total depends on your trade, your area, where your digital presence stands today and what actually has to be worked on, and it is confirmed after a first meeting to get to know the business and an audit. Growth+ cancels month to month; Digital Marketing asks for a three-month minimum because ads and SEO need that long to produce numbers worth deciding on.",
    items: [
      {
        name: "Growth+",
        pricePrefix: "From",
        price: "271",
        currency: "USD",
        priceNote: "a month · total confirmed after the first meeting and the diagnosis",
        description:
          "Getting found, not just existing. Google Business Profile with weekly posts, reviews, local SEO and visibility in AI search. No ads: this plan does not buy traffic yet.",
        features: [
          "Site upkeep included",
          "Google Business Profile created and optimized, with verification handled (Google approves it)",
          "Services, hours and service areas kept current",
          "Weekly posts on your Google Business Profile: updates, offers and recent work",
          "Review management: a system to ask, and replies to reviews",
          "Local SEO and content prepared for search engines and AI answers",
          "Monthly report on your Google profile, your SEO and your website",
        ],
        highlighted: true,
      },
      {
        name: "Digital Marketing",
        pricePrefix: "From",
        price: "450",
        currency: "USD",
        priceNote: "a month · total confirmed after the first meeting and the diagnosis · 3-month minimum",
        description:
          "The full system, for the business that no longer wants to depend on referrals and good months.",
        features: [
          "Everything in Growth+",
          "Google Ads and Meta campaigns when your business needs them; platforms, campaigns and landing pages per the proposal",
          "Full SEO: an initial report on where your SEO stands, what to improve and the monthly plan of work",
          "Ongoing SEO: content and pages by service and city, in the amount the proposal sets",
          "Monthly report with full marketing metrics, costs and recommendations",
          "Monthly strategy call with Cristian Posada",
        ],
        highlighted: false,
      },
    ],
    itemCta: "Request a first meeting",
    note: "The published prices are the starting point. For both plans the total is confirmed the same way: a first meeting to understand your business and what it needs, a diagnosis of your digital presence, and the final number and the plan of work come out of that. Quantity, frequency, platforms and deliverables are set in the approved proposal. Growth+ has no lock-in: move up, move down or cancel month to month. Digital Marketing asks for a three-month minimum and, once that is met, also cancels month to month. The budget spent on Google Ads and Meta is paid by you directly to the platform: I take no commission on your ad spend.",
    cta: "See full pricing",
  },
  social: {
    eyebrow: "// social media and advertising",
    title: "Social media plans from $181 USD a month",
    subtitle:
      "Strategy, content, reels, Facebook and Instagram management and Meta advertising, with published pricing. The plans do not include video shoots: we edit the footage you send us and, if you want us to film at your business, the shoot is quoted separately.",
    items: [
      {
        name: "Presence",
        pricePrefix: "",
        price: "181",
        quoteLabel: "",
        currency: "USD / mo",
        priceNote: "3-month minimum",
        description: "Consistent content and posting, to start making your social media look professional.",
        features: [
          "8 posts a month: 2 reels, 2 carousels and 4 designs",
          "Reels edited from the footage you send us",
          "Planning, copy, scheduling and a basic report",
          "Facebook and Instagram",
          "Paid campaigns not included",
        ],
        highlighted: false,
      },
      {
        name: "Local Growth",
        pricePrefix: "",
        price: "337",
        quoteLabel: "",
        currency: "USD / mo",
        priceNote: "3-month minimum",
        description:
          "Content, reels and full social media management, with strategy, all month long.",
        features: [
          "12 posts a month: 4 reels, 4 carousels and 4 designs",
          "Scripts and a shooting guide; we edit the footage you send",
          "Monthly content strategy",
          "Facebook and Instagram management",
          "Results review and a monthly meeting",
        ],
        highlighted: true,
      },
      {
        name: "Digital Boost",
        pricePrefix: "",
        price: "542",
        quoteLabel: "",
        currency: "USD / mo",
        priceNote: "3-month minimum · ad spend is separate",
        description: "Content, social media and paid advertising, for businesses ready to invest in winning new clients.",
        features: [
          "2 to 4 reels a week and 5 carousels or designs a week",
          "Everything in Local Growth",
          "1 managed Meta Ads campaign, with adapted creatives",
          "Lead follow-up",
          "Ongoing campaign optimization",
        ],
        highlighted: false,
      },
      {
        name: "Custom",
        pricePrefix: "",
        price: "",
        quoteLabel: "Custom quote",
        currency: "USD",
        priceNote: "based on your scope",
        description:
          "For larger businesses or specific needs that call for a more complete strategy.",
        features: [
          "Strategy by service, business line or location",
          "Content volume and frequency set to what you need",
          "Meta Ads campaigns with different goals and audiences",
          "Can be combined with local SEO and Google Ads",
          "Scope and deliverables set in the proposal",
        ],
        highlighted: false,
      },
    ],
    itemCta: "I want this plan",
    note: "The plans do not include video shoots, replying to messages or sales management. An on-site shoot at your business is quoted separately. Meta ad spend (Facebook and Instagram) is paid separately, directly to the platform.",
    cta: "",
    recording: {
      title: "Who shoots the content?",
      items: [
        {
          icon: "smartphone",
          title: "You film, we edit",
          text: "We send you the structure of every video: script, which shots to film and how to film them. We handle the editing, design and scheduling.",
        },
        {
          icon: "map-pin",
          title: "Shoots quoted separately",
          text: "If you would rather we film at your business, the shoot is quoted separately, based on your city and how long it takes.",
        },
        {
          icon: "globe",
          title: "Wherever you are",
          text: "The plans work the same anywhere in Mexico or abroad: all the content work is done remotely.",
        },
      ],
    },
  },
  standards: {
    eyebrow: "// how it is measured",
    title: "What gets measured, and what does not",
    subtitle:
      "Local SEO for small businesses is judged on business numbers, not rankings alone. These are the six things I report every month, and the reason you will not see impressions or reach in the report.",
    items: [
      {
        icon: "phone",
        title: "Calls and WhatsApp taps",
        description:
          "How many people tapped the phone or the WhatsApp button, from the site and from your Google profile. It is the contact that closes fastest.",
      },
      {
        icon: "clipboard-check",
        title: "Forms received",
        description:
          "How many quote requests came in, for which service, and with what budget and urgency declared. It tells you which service is worth pushing.",
      },
      {
        icon: "calendar",
        title: "Appointments booked",
        description:
          "How many people made it to the calendar and reserved. It is the metric closest to a sale before a sale exists.",
      },
      {
        icon: "route",
        title: "Where each one came from",
        description:
          "Google search, the map, an ad, social or someone who already knew you. Without this there is no way to know what to switch off and what to fund.",
      },
      {
        icon: "star",
        title: "New reviews and map position",
        description:
          "How many reviews came in, where the rating landed, and where you show up when someone searches for your service in your city.",
      },
      {
        icon: "receipt",
        title: "Cost per lead",
        description:
          "What each contact and each closed client cost, when campaigns are running. It is the only number that says whether the advertising is worth it.",
      },
    ],
  },
  fit: {
    eyebrow: "// before you message me",
    title: "Who this is for, and who it is not for",
    yesTitle: "It fits if",
    yes: [
      "You already have clients and want to stop depending on referrals alone.",
      "You serve one city or one area, and that is where your competition is decided.",
      "Your Google profile is incomplete, unclaimed or has no reviews.",
      "Messages arrive and you lose them because you cannot answer in time.",
      "You want to know what a new client costs, not how many likes you got.",
    ],
    noTitle: "It does not fit if",
    no: [
      "You expect local SEO results in three weeks: the real range is three to six months.",
      "You have no site, or the one you have does not convert. Web development comes first.",
      "You want to buy followers or reviews. I do not do it, and it does damage over time.",
      "There is nobody to answer the messages that come in: replying and closing are part of your operation.",
    ],
  },
  faq: {
    eyebrow: "// digital marketing questions",
    titleA: "What people ask before",
    titleHighlight: "investing",
    subtitle:
      "Timelines, budgets and expectations for small business digital marketing, answered without promises nobody can keep.",
    items: [
      {
        question: "How long until I see results?",
        answer:
          "It depends on the piece, which is why the site quotes two different timelines. Google Business Profile and reviews usually move within weeks. Ads can bring contacts in the first few days — not guaranteed, and it depends on your trade, your area and your budget — and the first thirty days are calibration. Local SEO takes three to six months to mature. When the site says «first signals in 30 to 90 days» it means the former; the three-to-six-month range is organic ranking.",
      },
      {
        question: "How much should I spend on ads?",
        answer:
          "For a local business serving one city, $300 to $600 USD a month is usually enough to get data worth deciding on. You pay that budget directly to Google or Meta and I take no commission on it: unlike a digital marketing agency that bills a percentage of your spend, my fee is the monthly plan, whether the campaign is large or small.",
      },
      {
        question: "Do I need a website before hiring marketing?",
        answer:
          "Practically speaking, yes. Google Business Profile and reviews can be worked without a site, but sending paid traffic to a page that does not convert is burning money. If your site is missing or not working, the honest move is to start with web development and turn on lead generation after.",
      },
      {
        question: "Do you handle social media content?",
        answer:
          "Yes. The social media plans include strategy, reels, carousels, designs, copy, scheduling and Facebook and Instagram management: Presence $181 USD a month, Local Growth $337 and Digital Boost $542, which adds a Meta Ads campaign. They do not include video shoots: you film the footage with the scripts and guide we send you, and we edit and schedule it. If you want us to film at your business, the shoot is quoted separately. Ad spend is paid separately.",
      },
      {
        question: "Can you do social media if my business is in the U.S.?",
        answer:
          "Yes. You shoot the footage and send it to us: we send you the structure of every video, the scripts and how to film it, and we handle the editing, design and scheduling. If you want an on-site shoot, it is quoted separately.",
      },
      {
        question: "What if I want to cancel?",
        answer:
          "Web Support and Growth+ cancel month to month, with no penalty and no retention call. Digital Marketing asks for a three-month minimum; once that is met it cancels the same way. In every case your site, your domain and your ad accounts stay in your name.",
      },
      {
        question: "What about AI search?",
        answer:
          "More and more people ask ChatGPT or Google's AI answer about a service instead of scanning ten links. What does help is having your business, services and service area written in a format those tools can read: structured data, content that answers real questions, and a current Google profile. I also publish an llms.txt file, though it is worth saying plainly: Google has stated that this file does not influence its search results and is not required for its AI features. No agency can guarantee that an AI platform will mention your business; what gets worked on is the information those tools read. It is included from the Growth+ plan up.",
      },
    ],
  },
  form: {
    eyebrow: "// lead diagnosis",
    ctaLabel: "Request a lead diagnosis",
    titleA: "Tell me what you sell and where, and I'll tell you",
    titleHighlight: "what is missing",
    subtitle:
      "I look at what a client finds today when they search your service in your city: your Google profile, your reviews, who ranks above you and which piece is missing. I reply by email in under 24 hours.",
    needLabel: "What you need",
    needOptions: [
      "I do not show up when people search my service",
      "My Google profile is thin or has no reviews",
      "I want to start running ads",
      "I want content and Facebook and Instagram management",
      "Messages come in and I lose them",
      "I am still comparing options",
    ],
  },
  cross: {
    eyebrow: "// the other service",
    title: "What if the problem is not traffic, but the page?",
    body:
      "If your site loads slowly, does not make sense on a phone or nobody fills in the form, marketing only means more people see the problem. That is where custom web development starts.",
    cta: "See web development",
  },
};

const hubEn: ServicesHub = {
  linesEyebrow: "// two services, one system",
  linesTitleA: "What you get when you hire",
  linesTitleHighlight: "each service",
  linesSubtitle:
    "Scope, price and timeline for each line, and what stays in your name when it is done. ProCode Systems works as a web design agency and a digital marketing agency at once, for businesses serving clients in English and Spanish across the United States and Mexico.",
  capabilitiesLabel: "What is included",
  compare: {
    eyebrow: "// where do I start",
    titleA: "Which of the two",
    titleHighlight: "do you need?",
    subtitle:
      "What you want from a website design company for small business almost always comes down to one thing: whether people find you and do not hire you, or do not find you at all. And if that is not clear yet, the third option is the one most people use.",
    columns: [
      {
        badge: "Path 1",
        title: "Start with the website",
        body: "You have no site, or you have one built in a page builder that loads slowly, or people arrive and nobody messages you. This is small business web development work: you fix the place you are sending people to first, because turning on ads before that is paying for more people to see the problem.",
        forWho: "For anyone with no site, or a site that does not convert.",
        price: "From $154 USD · one-time",
        cta: "See web development",
        href: "webDev",
        highlighted: true,
      },
      {
        badge: "Path 2",
        title: "Start with the marketing",
        body: "Your site is well built and it converts, but few people arrive: your Google profile is incomplete, you have no reviews, or you do not show up when someone searches for your service in your city. That is where local SEO services for small businesses come in — visibility and reviews, not redesign.",
        forWho: "For anyone with a site that needs filling.",
        price: "Social from $181 USD a month · SEO from $271",
        cta: "See digital marketing",
        href: "digitalMarketing",
        highlighted: false,
      },
      {
        badge: "Path 3",
        title: "Help me choose",
        body: "It is not always obvious, and choosing wrong costs months. Tell me in one line what you sell and what is happening now — nobody finds you, people land and never write, or you are starting from zero — and I'll come back with which of the two you need first, even if the answer is that you do not need to hire me yet.",
        forWho: "For anyone comparing options who is not ready to book a call.",
        price: "a WhatsApp reply in under 24 hours",
        cta: "Get a recommendation",
        href: "form",
        highlighted: false,
      },
    ],
    note: "The two together do exist as the Digital Marketing plan, from $450 USD a month with a three-month minimum — but almost nobody starts there. If you would rather talk it through live, the Express Review is free: on a 20-minute video call I show you what a client finds when they search your service in your city, plus 3 priorities.",
  },
  faq: {
    eyebrow: "// common questions",
    titleA: "Before you pick a",
    titleHighlight: "service",
    subtitle:
      "The questions that come up when someone is comparing web design and digital marketing agencies.",
    items: [
      {
        question: "Does my business need web design or digital marketing?",
        answer:
          "If you have no website, yours was made in a page builder, or people land and nobody writes, you need web development: you get a custom-coded site with a page per service, forms and WhatsApp wired up and measurement in place, delivered in 1 to 6 weeks depending on size and registered in your name. If your page already converts but few people reach it, you need small business digital marketing services: you get your Google Business Profile worked on, reviews, local SEO by city and service, campaigns if you run them, and a monthly report of contacts, calls and bookings. Everything else — forms, analytics, AI search optimization — lives inside one of those two, never quoted separately.",
      },
      {
        question: "Can I hire web development without the digital marketing?",
        answer:
          "Yes. Most people start with one. A new site can run without a monthly plan: it keeps working as long as you renew the domain and hosting with your provider. And if you already have a page, we can work on lead generation only. The two together do more, but it is not a mandatory bundle.",
      },
      {
        question: "Who does the work: the agency owner or an account executive?",
        answer:
          "Me. ProCode Systems is a founder-led agency: no account executive passing along messages and no rotating team to re-explain your business to every month. Whoever answers your WhatsApp is the one writing the code and reviewing the campaigns.",
      },
      {
        question: "Can I hire web design and digital marketing services remotely, from another city?",
        answer:
          "Yes, everything is remote across the United States and Mexico, in English and Spanish. The difference from a large agency is not distance: it is that you always talk to the same person, and I answer any message in under 24 hours.",
      },
      {
        question: "How much do web development and digital marketing services cost?",
        answer:
          "The entry point is the Express Review, and it is free: on a 20-minute video call I show you what a client finds when they search for your service in your city, plus 3 priorities. Web development projects have published base pricing: a landing page from $154 USD. The marketing plans have a base price too: Growth+ from $271 USD a month and Digital Marketing from $450 USD a month; the total is confirmed after a first meeting and an audit, because what actually has to be worked on varies a lot from one business to the next.",
      },
    ],
  },
  form: {
    eyebrow: "// a recommendation for your business",
    ctaLabel: "Get a recommendation for my business",
    titleA: "Tell me what you sell and I'll tell you",
    titleHighlight: "which of the two you need",
    subtitle:
      "Two fields, nothing else: your name and email. I reply by email in under 24 hours with which of the two services you need first, what it includes and what it costs in your case. If the answer is that you do not need to hire me yet, I'll say that too.",
    needLabel: "What is happening now",
    needOptions: [
      "I have no website and I want one",
      "I have a site but nobody writes to me",
      "I do not show up when people search my service",
      "I want both: a site and lead generation",
      "I am still comparing options",
    ],
  },
};

// ═══════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════

export const serviceLines: Record<"es" | "en", Record<ServiceKey, ServiceLine>> = {
  es: linesEs,
  en: linesEn,
};

// ═══════════════════════════════════════════════════════════════════════
// PRODUCTO: PROCODE LOYALTY (noviembre de 2026)
// ───────────────────────────────────────────────────────────────────────
// Tarjetas de fidelidad digitales. Vive en su propio subdominio
// (lealtad.procodedev.com) y aquí solo se presenta: no entra en
// SERVICE_KEYS porque no tiene página, paquetes ni formulario en este
// sitio. Precio y condiciones copiados de la landing; si cambian allá,
// se cambian aquí.
// ═══════════════════════════════════════════════════════════════════════

export interface LoyaltyLine {
  href: string;
  badge: string;
  eyebrow: string;
  navLabel: string;
  navHint: string;
  menuNote: string;
  title: string;
  tagline: string;
  summary: string;
  bullets: string[];
  priceLabel: string;
  price: string;
  priceNote: string;
  trialLabel: string;
  trial: string;
  cta: string;
  card: {
    business: string;
    kind: string;
    customer: string;
    reward: string;
    toast: string;
  };
}

export const loyaltyLine: Record<"es" | "en", LoyaltyLine> = {
  es: {
    href: "https://lealtad.procodedev.com/",
    badge: "Nuevo",
    eyebrow: "// producto ProCode",
    navLabel: "Tarjetas de fidelidad",
    navHint: "Sellos, puntos y recompensas en el Wallet.",
    menuNote: "Producto ProCode",
    title: "ProCode Loyalty",
    tagline: "Haz que tus clientes vuelvan",
    summary:
      "Tarjetas de fidelidad digitales para barberías, salones de belleza y negocios que quieren crecer. Convierte cada visita en una oportunidad para fidelizar con sellos, puntos y recompensas, sin que tus clientes descarguen otra aplicación.",
    bullets: [
      "Tarjetas digitales con la identidad de tu negocio",
      "Apple Wallet y Google Wallet, sin descargar apps",
      "Sellos, puntos, monedero y recompensas",
      "Clientes ilimitados, avisos automáticos y panel de administración",
    ],
    priceLabel: "Plan único",
    price: "$399",
    priceNote: "MXN al mes · IVA incluido",
    trialLabel: "prueba",
    trial: "15 días gratis",
    cta: "Conocer ProCode Loyalty",
    card: {
      business: "Tu negocio",
      kind: "Tarjeta de cliente frecuente",
      customer: "Juan Pérez",
      reward: "6 visitas = 1 corte gratis",
      toast: "+1 sello · visita registrada",
    },
  },
  en: {
    href: "https://lealtad.procodedev.com/",
    badge: "New",
    eyebrow: "// a ProCode product",
    navLabel: "Digital loyalty cards",
    navHint: "Stamps, points and rewards in the Wallet.",
    menuNote: "ProCode product",
    title: "ProCode Loyalty",
    tagline: "Bring your customers back",
    summary:
      "Digital loyalty cards for barbershops, beauty salons and growing businesses. Turn every visit into a chance to build loyalty with stamps, points and rewards — without asking customers to download another app.",
    bullets: [
      "Digital cards with your business's branding",
      "Apple Wallet and Google Wallet, no app downloads",
      "Stamps, points, store credit and rewards",
      "Unlimited customers, automatic reminders and an admin dashboard",
    ],
    priceLabel: "One plan",
    price: "$20",
    priceNote: "USD per month · taxes included",
    trialLabel: "trial",
    trial: "15 days free",
    cta: "Explore ProCode Loyalty",
    card: {
      business: "Your business",
      kind: "Frequent customer card",
      customer: "John Smith",
      reward: "6 visits = 1 free haircut",
      toast: "+1 stamp · visit logged",
    },
  },
};

export const serviceDetails: Record<"es" | "en", Record<ServiceKey, ServiceDetail>> = {
  es: { webDev: webDevEs, digitalMarketing: marketingEs },
  en: { webDev: webDevEn, digitalMarketing: marketingEn },
};

export const servicesHub: Record<"es" | "en", ServicesHub> = {
  es: hubEs,
  en: hubEn,
};

