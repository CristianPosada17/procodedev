// ============================================================
// Caso Trejo’s Landscaping — AUTORIZADO
// ------------------------------------------------------------
// 28 dic 2026: ProCode confirma que tiene permiso de Trejo’s para usar sus
// testimonios y materiales. Para retirar el caso: TREJO_APPROVED = false (las
// secciones y su página dejan de generarse en producción).
//
// Fuentes: Reporte_Trejos_Landscaping_Diciembre_2026.pdf (GSC y Perfil de
// Negocio) y el informe de mejoras de noviembre ya publicado. No se usan cifras
// de Analytics, formularios ni reseñas (ver CRECIMIENTO-WEB.md).
//
// PARA UN REPORTE NUEVO: agrega un objeto al inicio de `reports`.
// ============================================================
import type { Lang } from "./ui";

export const TREJO_APPROVED = true;

export const showTrejoCase: boolean =
  TREJO_APPROVED || import.meta.env.DEV || import.meta.env.PUBLIC_PREVIEW_PENDING === "1";

export const casePath: Record<Lang, string> = {
  es: "/portafolio/trejos-landscaping/",
  en: "/en/portfolio/trejos-landscaping/",
};

export const reports = [
  {
    id: "2026-12",
    search: {
      clicks: 36,
      impressions: 3348,
      ctr: 1.1,
      // Periodos parciales: 9–30 nov (22 días) y 1–21 dic (21 días).
      clicksBefore: 15,
      clicksAfter: 21,
      // Semanas de lunes a domingo; el 21 dic (parcial) no entra.
      weekly: [
        { es: "9–15 nov", en: "Nov 9–15", clicks: 4, impressions: 586 },
        { es: "16–22 nov", en: "Nov 16–22", clicks: 4, impressions: 582 },
        { es: "23–29 nov", en: "Nov 23–29", clicks: 7, impressions: 509 },
        { es: "30 nov–6 dic", en: "Nov 30–Dec 6", clicks: 6, impressions: 629 },
        { es: "7–13 dic", en: "Dec 7–13", clicks: 8, impressions: 566 },
        { es: "14–20 dic", en: "Dec 14–20", clicks: 7, impressions: 464 },
      ],
    },
    profile: { views: 1130, interactions: 97, calls: 20, directions: 56, website: 21 },
  },
] as const;

export const latest = reports[0];
const s = latest.search;
export const clickGrowth = Math.round((s.clicksAfter / s.clicksBefore - 1) * 100);
// 12.7 MB → 1.1 MB
export const weightCut = Math.round((1 - 1.1 / 12.7) * 100);

const es = {
  client: "Trejo’s Landscaping & Gardening",
  place: "Salinas, California, Estados Unidos",
  locale: "es-MX",
  eyebrow: "Caso de éxito · Salinas, California",
  landingTitle: "No solo construimos páginas web. Construimos oportunidades de crecimiento.",
  landingLead:
    "Rehicimos el sitio de Trejo’s Landscaping & Gardening, una empresa de jardinería en California, y seguimos trabajando cada mes en su presencia en Google.",
  viewCase: "Conocer el caso completo",
  quoteProgress: "Me da gusto ver que estamos comenzando a tener avances en Google.",
  quoteContacts:
    "Calculo que hemos recibido aproximadamente dos o tres contactos nuevos a través de Google durante estas últimas semanas.",
  quoteFuture:
    "Te agradezco el esfuerzo y el trabajo realizado. Mi intención es que continuemos trabajando juntos y que podamos aprovechar este próximo año para hacer crecer considerablemente Trejo’s Landscaping.",
  author: "Arturo Trejo",
  authorRole: "Trejo’s Landscaping & Gardening, California, Estados Unidos",
  translated: "",
  kpi: {
    speed: ["98/100", "de rendimiento móvil", "Lighthouse, 9 nov 2026"],
    weight: [`${weightCut}%`, "menos peso en la página principal", "De 12.7 MB a 1.1 MB. No equivale a tiempo de carga"],
    interactions: [String(latest.profile.interactions), "interacciones con el Perfil de Negocio", "Google, 9 nov – 18 dic 2026"],
    contacts: ["2–3", "contactos nuevos desde Google", "Estimación del cliente. No son ventas confirmadas"],
    clicks: [`+${clickGrowth}%`, "en clics desde Google", `De ${s.clicksBefore} (9–30 nov) a ${s.clicksAfter} (1–21 dic). Search Console`],
  },
  oneProject: "Resultados de un solo proyecto, el de Trejo’s Landscaping. No son promedios de ProCode ni una garantía.",
  homeTitle: "Resultados reales de un cliente",
  homeLead: "Qué cambió en el sitio de Trejo’s Landscaping y qué empezamos a observar en Google.",
  compareTitle: "Antes y después de un sitio real",
  compareLead: "Implementación inicial para Trejo’s Landscaping, de octubre al 21 de noviembre de 2026.",
  before: "Antes",
  after: "Después",
  compare: [
    ["Rendimiento móvil (Lighthouse)", "75", "98"],
    ["Peso de la página principal", "12.7 MB", "1.1 MB"],
    ["Páginas publicadas", "22", "102"],
    ["Idiomas", "1", "2"],
    ["Experiencia visual", "Video de portada de 10.4 MB en el celular", "Fotos reales de sus proyectos, cada una en su servicio"],
    ["Arquitectura comercial", "9 servicios; el resto, una lista sin enlace", "36 servicios con página propia y cotización"],
  ],
  compareNote: "Lighthouse y peso: medidos el 4 y 9 de noviembre sobre la versión nueva, antes de publicarla.",
  planTitle: "Cómo funciona el Plan Crecimiento",
  planLead: "Publicar el sitio es el inicio. Después investigamos, implementamos, medimos y ajustamos cada mes.",
  steps: [
    ["Investigación de mercado", "Cerca de 600 palabras clave y cómo cambian en los 12 meses del año."],
    ["Oportunidades comerciales", "Qué búsquedas y servicios conviene atacar primero en cada temporada."],
    ["Implementación", "Palabras clave en el sitio y en el Perfil de Negocio; servicios y datos al día."],
    ["Posicionamiento", "Publicaciones en Google y actualización constante del perfil."],
    ["Medición", "Search Console, Analytics y el informe del Perfil de Negocio."],
    ["Optimización continua", "Con los datos del mes se decide el plan del siguiente."],
  ],
  resultsTitle: "Resultados iniciales",
  resultsNote: "Incluyen parte de la implementación inicial: el periodo empieza el 9 de noviembre y el Plan Crecimiento, el 22.",
  searchTitle: "Búsqueda de Google (9 nov – 21 dic)",
  profileTitle: "Perfil de Negocio (9 nov – 18 dic)",
  impressions: "impresiones",
  clicks: "clics desde resultados",
  ctr: "CTR",
  views: "personas vieron el perfil",
  interactions: "interacciones",
  calls: "toques al botón de llamada",
  directions: "solicitudes de indicaciones",
  website: "clics al sitio web",
  callsNote: "Un toque al botón no confirma que la llamada se completara. Las cifras de plataformas distintas no se suman: no son personas únicas.",
  weeklyClicks: "Clics por semana",
  weeklyImpressions: "Impresiones por semana",
  weeklyNote: "Son pocas semanas y no hay una línea base anterior: el movimiento se observa, no se atribuye todo a ProCode. Las impresiones bajaron en la última semana.",
  reportTitle: "Transparencia: un reporte cada mes",
  reportLead: "Documenta el trabajo realizado, los indicadores, las oportunidades y las próximas acciones. También lo que todavía no se puede afirmar.",
  report: {
    kicker: "Reporte mensual",
    period: "Diciembre 2026",
    sections: ["Resumen del periodo", "Trabajo realizado", "Perfil de Negocio", "Presencia en Google", "Plan para el mes siguiente"],
    caption: "Vista ilustrativa basada en el diseño de nuestro reporte. No es el documento del cliente.",
  },
  seoTitle: "Nuestra metodología de SEO, aplicada",
  seoLead: "Lo que hicimos para Trejo’s Landscaping y lo que vemos hasta ahora. Ninguna posición en Google está garantizada.",
  method: [
    "Investigación de cerca de 600 palabras clave",
    "Análisis de estacionalidad",
    "Optimización de servicios",
    "Arquitectura de páginas",
    "SEO técnico",
    "SEO local",
    "Optimización de Google Business",
    "Seguimiento en Search Console",
  ],
  page: {
    metaTitle: "Caso de éxito: Trejo’s Landscaping, web y SEO | ProCode",
    metaDescription:
      "Cómo rediseñamos el sitio de Trejo’s Landscaping en California y qué se observa en Google después de las primeras semanas. Cifras con fecha y fuente.",
    title: "Trejo’s Landscaping: un sitio nuevo y un crecimiento que se mide cada mes",
    status: "Caso en evolución · actualizado con el reporte de diciembre de 2026",
    clientTitle: "El cliente",
    clientBody: "Empresa de jardinería y paisajismo residencial y comercial en Salinas y el área de Monterey Bay, California.",
    services: ["Desarrollo web estratégico", "SEO técnico", "SEO local", "Google Business Profile", "Plan Crecimiento"],
    contextTitle: "Contexto inicial y problemas",
    context: "Ya era cliente: tenía un sitio en línea, con estos límites.",
    problems: [
      "22 páginas y 9 servicios; el resto del catálogo era una lista sin enlace.",
      "Sin meta descripciones, datos estructurados ni mapa del sitio.",
      "El formulario terminaba en un error 404.",
      "El video de portada descargaba 10.4 MB en el celular.",
    ],
    goalsTitle: "Objetivos",
    goals: ["Que Google encontrara cada servicio.", "Que el sitio cargara rápido en el celular.", "Que pedir una cotización fuera fácil."],
    techTitle: "Transformación tecnológica",
    tech: [
      "Rediseño bilingüe con una página por servicio y reseñas reales de Google.",
      "Títulos y descripciones únicos, datos estructurados, mapa del sitio y etiquetas de idioma.",
      "Formularios de cotización, botón de WhatsApp y medición con Google Analytics y Tag Manager.",
      "Pagos en línea conectados a su portal de cobro y página 404 propia.",
    ],
    strategyTitle: "Estrategia de posicionamiento",
    timelineTitle: "Línea de tiempo",
    timeline: [
      ["Octubre – 21 nov", "Implementación inicial", "Sitio nuevo, SEO técnico y Perfil de Negocio."],
      ["Desde el 22 nov", "Crecimiento mensual", "Investigación, palabras clave, publicaciones y seguimiento."],
      ["9 nov – 21 dic", "Resultados observados", "Primeros datos de Google y primer reporte."],
    ],
    photosTitle: "Proyectos reales del cliente",
    nextTitle: "Próximas etapas",
    nextNote: "Objetivos de trabajo. Todavía no son resultados.",
    next: [
      "Captar proyectos residenciales de mayor presupuesto.",
      "Posicionar en zonas geográficas estratégicas.",
      "Generar oportunidades de mantenimiento comercial.",
      "Conseguir contratos recurrentes.",
      "Medir llamadas y solicitudes de estimación.",
    ],
    ctaTitle: "¿Quieres algo así para tu negocio?",
    cta: "Solicitar diagnóstico gratuito",
  },
};

const en: typeof es = {
  client: "Trejo’s Landscaping & Gardening",
  place: "Salinas, California, USA",
  locale: "en-US",
  eyebrow: "Case study · Salinas, California",
  landingTitle: "We don't just build websites. We build growth opportunities.",
  landingLead:
    "We rebuilt the website of Trejo’s Landscaping & Gardening, a California landscaping company, and keep working on its Google presence every month.",
  viewCase: "Read the full case study",
  quoteProgress: "I'm glad to see we're starting to make progress on Google.",
  quoteContacts:
    "I estimate we've received about two or three new contacts through Google over these last few weeks.",
  quoteFuture:
    "Thank you for the effort and the work you've done. My intention is for us to keep working together and to make the most of this coming year to grow Trejo’s Landscaping considerably.",
  author: "Arturo Trejo",
  authorRole: "Trejo’s Landscaping & Gardening, California, USA",
  translated: "Translated from Spanish",
  kpi: {
    speed: ["98/100", "mobile performance", "Lighthouse, Nov 9, 2026"],
    weight: [`${weightCut}%`, "lighter home page", "From 12.7 MB to 1.1 MB. Not the same as load time"],
    interactions: [String(latest.profile.interactions), "Business Profile interactions", "Google, Nov 9 – Dec 18, 2026"],
    contacts: ["2–3", "new contacts from Google", "Client's own estimate. Not confirmed sales"],
    clicks: [`+${clickGrowth}%`, "clicks from Google", `From ${s.clicksBefore} (Nov 9–30) to ${s.clicksAfter} (Dec 1–21). Search Console`],
  },
  oneProject: "Results from one project, Trejo’s Landscaping. They are not ProCode averages or a guarantee.",
  homeTitle: "Real results from a client",
  homeLead: "What changed on Trejo’s Landscaping's website and what we're starting to see on Google.",
  compareTitle: "Before and after on a real website",
  compareLead: "Initial build for Trejo’s Landscaping, from October to November 21, 2026.",
  before: "Before",
  after: "After",
  compare: [
    ["Mobile performance (Lighthouse)", "75", "98"],
    ["Home page weight", "12.7 MB", "1.1 MB"],
    ["Published pages", "22", "102"],
    ["Languages", "1", "2"],
    ["Visual experience", "A 10.4 MB cover video on phones", "Real project photos, each on its service page"],
    ["Commercial structure", "9 services; the rest in an unlinked list", "36 services with their own page and quote form"],
  ],
  compareNote: "Lighthouse and weight: measured on Nov 4 and 9 on the new version, before launch.",
  planTitle: "How the Growth Plan works",
  planLead: "Launching the site is the start. Then we research, implement, measure and adjust every month.",
  steps: [
    ["Market research", "About 600 keywords and how they change across the 12 months."],
    ["Commercial opportunities", "Which searches and services to target first each season."],
    ["Implementation", "Keywords on the site and Business Profile; services and details kept current."],
    ["Positioning", "Google posts and ongoing profile updates."],
    ["Measurement", "Search Console, Analytics and the Business Profile report."],
    ["Continuous optimization", "This month's data sets next month's plan."],
  ],
  resultsTitle: "Early results",
  resultsNote: "They include part of the initial build: the period starts on Nov 9 and the Growth Plan on Nov 22.",
  searchTitle: "Google Search (Nov 9 – Dec 21)",
  profileTitle: "Business Profile (Nov 9 – Dec 18)",
  impressions: "impressions",
  clicks: "clicks from results",
  ctr: "CTR",
  views: "people viewed the profile",
  interactions: "interactions",
  calls: "call button taps",
  directions: "direction requests",
  website: "website clicks",
  callsNote: "A button tap does not confirm a completed call. Figures from different platforms are not added up: they are not unique people.",
  weeklyClicks: "Clicks per week",
  weeklyImpressions: "Impressions per week",
  weeklyNote: "A few weeks only and no earlier baseline: the movement is observed, not all attributed to ProCode. Impressions dropped in the last week.",
  reportTitle: "Transparency: a report every month",
  reportLead: "It documents the work done, the indicators, the opportunities and the next actions. Also what can't be claimed yet.",
  report: {
    kicker: "Monthly report",
    period: "December 2026",
    sections: ["Period summary", "Work done", "Business Profile", "Google presence", "Next month's plan"],
    caption: "Illustrative view based on our report design. Not the client's document.",
  },
  seoTitle: "Our SEO method, applied",
  seoLead: "What we did for Trejo’s Landscaping and what we see so far. No Google position is guaranteed.",
  method: [
    "Research of about 600 keywords",
    "Seasonality analysis",
    "Service optimization",
    "Page architecture",
    "Technical SEO",
    "Local SEO",
    "Google Business optimization",
    "Search Console follow-up",
  ],
  page: {
    metaTitle: "Case study: Trejo’s Landscaping, web and SEO | ProCode",
    metaDescription:
      "How we redesigned Trejo’s Landscaping's website in California and what we see on Google after the first weeks. Figures with date and source.",
    title: "Trejo’s Landscaping: a new website and growth measured every month",
    status: "Ongoing case · updated with the December 2026 report",
    clientTitle: "The client",
    clientBody: "Residential and commercial landscaping and gardening company in Salinas and the Monterey Bay area, California.",
    services: ["Strategic web development", "Technical SEO", "Local SEO", "Google Business Profile", "Growth Plan"],
    contextTitle: "Starting point and problems",
    context: "Already a client, with a live website that had these limits.",
    problems: [
      "22 pages and 9 services; the rest of the catalog was an unlinked list.",
      "No meta descriptions, structured data or sitemap.",
      "The form ended in a 404 error.",
      "The cover video downloaded 10.4 MB on phones.",
    ],
    goalsTitle: "Goals",
    goals: ["Google should find every service.", "The site should load fast on phones.", "Asking for a quote should be easy."],
    techTitle: "Technology transformation",
    tech: [
      "Bilingual redesign with a page per service and real Google reviews.",
      "Unique titles and descriptions, structured data, sitemap and language tags.",
      "Quote forms, WhatsApp button and measurement with Google Analytics and Tag Manager.",
      "Online payments connected to their billing portal and a custom 404 page.",
    ],
    strategyTitle: "Positioning strategy",
    timelineTitle: "Timeline",
    timeline: [
      ["October – Nov 21", "Initial build", "New site, technical SEO and Business Profile."],
      ["From Nov 22", "Monthly growth", "Research, keywords, posts and follow-up."],
      ["Nov 9 – Dec 21", "Observed results", "First Google data and first report."],
    ],
    photosTitle: "The client's real projects",
    nextTitle: "Next stages",
    nextNote: "Working goals. Not results yet.",
    next: [
      "Win higher-budget residential projects.",
      "Rank in strategic geographic areas.",
      "Generate commercial maintenance opportunities.",
      "Secure recurring contracts.",
      "Track calls and estimate requests.",
    ],
    ctaTitle: "Want something like this for your business?",
    cta: "Get a free review",
  },
};

export const caseCopy: Record<Lang, typeof es> = { es, en };

export const casePhotos = [
  ["jardin-laberinto", "Jardín con laberinto de adoquín", "Garden with a paver labyrinth"],
  ["entrada-adoquin", "Entrada de adoquín y pasto frente a una cochera", "Paver and turf driveway in front of a garage"],
  ["sendero-luces", "Sendero lateral con iluminación nocturna", "Side path with night lighting"],
  ["piedra-negra", "Jardín frontal de piedra negra con pasos", "Black pebble front yard with stepping stones"],
] as const;
