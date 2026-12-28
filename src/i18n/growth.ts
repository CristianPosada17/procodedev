// ============================================================
// Landing de campaña /crecimiento-web/ — copy y preguntas
// ------------------------------------------------------------
// Aquí se cambia el titular, el subtítulo, los CTA, las preguntas del
// diagnóstico y las dudas. Precios, proyectos, testimonios y datos del
// fundador NO se copian: se leen de src/i18n/ui.ts, que es la única fuente.
// El orden de las secciones se cambia en src/pages/crecimiento-web.astro.
// Solo existe en español (primera campaña: México).
// ============================================================
import { CONTACT, translations } from "./ui";

const es = translations.es;

/** `false` cuando la landing termine su validación y deba indexarse. */
export const GROWTH_NOINDEX = true;

export const GROWTH_PATH = "/crecimiento-web/";

/** Mensaje sin datos personales: el enlace completo llega a la analítica. */
export const whatsappHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hola Cristian, vi la página de crecimiento web y quiero información.",
)}`;

export const packages = es.pricing.packages.slice(0, 3);
export const usPrices = translations.en.pricing.packages.slice(0, 3).map((p) => p.price);
export const projects = es.portfolio.projects;
export const testimonials = es.testimonials.items;
export const founder = es.founder;
export const trejoFacts = es.caseStudy.facts;

export const growth = {
  meta: {
    title: "Desarrollo Web Estratégico para Negocios | ProCode",
    description:
      "Desarrollamos páginas web profesionales orientadas a generar confianza y nuevas oportunidades comerciales. Solicita un diagnóstico gratuito con ProCode.",
  },
  cta: "Solicitar diagnóstico gratuito",
  ctaShort: "Diagnóstico gratuito",
  ctaProjects: "Ver proyectos reales",
  hero: {
    eyebrow: "Diseño de páginas web para negocios",
    titleA: "Una página web hecha para que",
    titleHighlight: "te contacten",
    subtitle:
      "Diseñamos páginas profesionales y rápidas para que tu negocio destaque, genere confianza y convierta visitas en oportunidades de venta.",
    micro: "Sin compromiso. Toma menos de 2 minutos.",
    trust: ["Precios publicados", "Trato directo con el fundador", "Proyectos en vivo"],
  },
  proof: {
    title: "Negocios que ya trabajan con nosotros",
    logos: [
      { name: "Trejos Landscaping & Gardening", src: "/images/logos/logo-trejo.webp", w: 254, h: 92, height: 40 },
      { name: "Mi Conta Universal", src: "/images/logos/logo-miconta.webp", w: 129, h: 140, height: 56 },
      { name: "Constructora Izcalli", src: "/images/logos/logo-izcalli.webp", w: 171, h: 128, height: 50 },
      { name: "Fernanda Silva, nutrióloga", src: "/images/logos/logo-fersilva.webp", w: 118, h: 148, height: 58 },
      { name: "NEXO Finance", src: "/images/logos/logo-nexo-finance.webp", w: 307, h: 92, height: 36 },
      { name: "JA Electric LLC", src: "/images/logos/logo-jaelectric.webp", w: 163, h: 128, height: 52 },
      { name: "MediWorkspace", src: "/images/logos/logo-mediworkspace.webp", w: 640, h: 88, height: 26 },
    ],
  },
  problem: {
    title: "¿Te suena alguno de estos?",
    lead: "Casi nunca es falta de calidad en tu trabajo. Es que en internet no se nota.",
    items: [
      ["Buscan tu servicio y aparece primero tu competencia.", "Si no estás cuando te buscan, la llamada se la lleva alguien más."],
      ["Dependes de las recomendaciones.", "Funcionan, pero no las controlas: hay meses llenos y meses callados."],
      ["Tu página no refleja la calidad de lo que haces.", "Quien no te conoce decide con lo que ve en la pantalla."],
      ["Entran a tu página, pero no escriben.", "El mensaje no se entiende o contactarte cuesta demasiado."],
    ],
  },
  solution: {
    title: "Tu página no debería ser una tarjeta de presentación",
    lead: "Debe trabajar como una herramienta comercial. La construimos alrededor de tres momentos:",
    steps: [
      {
        name: "Te encuentran",
        text: "La página queda preparada para que Google entienda qué haces y en qué ciudad.",
        points: ["Estructura por servicio", "SEO técnico inicial", "Carga rápida en el celular"],
      },
      {
        name: "Confían en ti",
        text: "Quien llega ve un negocio serio y entiende en segundos por qué elegirte.",
        points: ["Diseño a la medida de tu marca", "Textos claros", "Trabajos y testimonios reales"],
      },
      {
        name: "Te contactan",
        text: "Cada pantalla tiene un siguiente paso fácil, pensado para el dedo.",
        points: ["WhatsApp y formularios", "Llamadas a la acción visibles", "Medición para saber qué funciona"],
      },
    ],
  },
  cases: {
    title: "Proyectos reales, publicados y en línea",
    lead: "Cada uno es un cliente. Puedes buscar el dominio y revisarlo tú.",
    featured: "trejo",
    others: ["jaelectric", "miconta", "mediworkspace", "izcalli", "fersilva"],
    factsNote: "Datos técnicos medidos en el proyecto (Lighthouse y conteo de páginas). No son cifras de ventas.",
    labels: { challenge: "La situación", work: "Lo que hicimos", gains: "Lo que ganó" },
  },
  offer: {
    title: "Qué recibes y cuánto cuesta",
    lead: "Precios base publicados. Confirmamos por escrito el alcance y la inversión antes de empezar.",
    includes: [
      "Diseño a la medida de tu marca",
      "Se ve y funciona bien en celular",
      "Optimización de velocidad",
      "SEO técnico inicial",
      "Formularios y botón de WhatsApp",
      "Medición de visitas y contactos",
      "Rondas de revisión sobre el alcance",
      "Soporte inicial tras publicar",
    ],
    after:
      "Después, si te conviene, sumamos mantenimiento, SEO, Google Business o publicidad. No es requisito para tener tu página.",
  },
  diagnostic: {
    title: "Diagnóstico gratuito: ¿qué necesita tu negocio?",
    lead: "Cuatro preguntas y recibes una recomendación al momento. Si quieres que la revisemos contigo, al final nos dejas tus datos.",
    questions: {
      web: {
        label: "¿Tu negocio tiene página web?",
        options: [
          ["si", "Sí, tengo página"],
          ["redes", "Solo redes sociales"],
          ["no", "Todavía no"],
        ],
      },
      industry: {
        label: "¿A qué se dedica tu negocio?",
        options: [
          ["construccion", "Construcción o contratista"],
          ["jardineria", "Jardinería y landscaping"],
          ["inmobiliaria", "Inmobiliaria"],
          ["contable", "Contabilidad e impuestos"],
          ["salud", "Clínica o consultorio"],
          ["profesional", "Servicios profesionales"],
          ["local", "Comercio o negocio local"],
          ["otro", "Otro"],
        ],
      },
      goal: {
        label: "¿Cuál es tu principal objetivo?",
        options: [
          ["clientes", "Conseguir más clientes"],
          ["imagen", "Renovar mi imagen"],
          ["google", "Aparecer en Google"],
          ["campana", "Promocionar un servicio o campaña"],
        ],
      },
      channel: {
        label: "¿Cómo llegan hoy la mayoría de tus clientes?",
        options: [
          ["recomendacion", "Por recomendación"],
          ["redes", "Por redes sociales"],
          ["google", "Por Google"],
          ["publicidad", "Por publicidad pagada"],
          ["pocos", "Llegan muy pocos"],
        ],
      },
      improve: {
        label: "¿Qué te gustaría mejorar primero?",
        options: [
          ["diseno", "El diseño se ve anticuado"],
          ["movil", "En celular se ve mal"],
          ["velocidad", "Carga lento"],
          ["mensaje", "No explica bien lo que hago"],
          ["confianza", "No transmite confianza"],
        ],
      },
      online: {
        label: "¿Hoy recibes clientes por internet?",
        options: [
          ["seguido", "Sí, con frecuencia"],
          ["poco", "De vez en cuando"],
          ["no", "Casi nunca"],
        ],
      },
    },
    disclaimer:
      "Orientación basada solo en tus respuestas. Todavía no hemos revisado tu página ni tu negocio.",
    formTitle: "¿Quieres que la revisemos contigo?",
    formLead: "Sin costo. Te escribimos por el medio que elijas.",
    consent: "Acepto que ProCode Systems me contacte sobre este diagnóstico.",
    success: {
      title: "Recibimos tu diagnóstico",
      steps: [
        "Leemos tus respuestas.",
        "Te escribimos por el medio que elegiste.",
        "Si tiene sentido avanzar, te enviamos una propuesta con alcance y precio.",
      ],
    },
  },
  process: {
    title: "Cómo trabajamos contigo",
    steps: [
      ["Conocemos tu negocio", "Qué vendes, a quién y qué quieres lograr."],
      ["Identificamos lo que necesitas", "Qué falta para que te encuentren, confíen y te escriban."],
      ["Te presentamos una propuesta", "Alcance, precio y fechas por escrito, antes de empezar."],
      ["Diseñamos y desarrollamos", "Revisas avances en las rondas acordadas."],
      ["Publicamos y medimos", "Probamos formularios y WhatsApp, y te entregamos los accesos."],
    ],
  },
  why: {
    title: "Por qué ProCode",
    items: [
      ["Hablas con quien construye", "Un solo responsable desde la primera conversación hasta la entrega."],
      ["Sabes el precio desde el inicio", "Los precios base están publicados y no hay contratos de 12 meses para tener tu página."],
      ["A la medida de tu negocio", "La estructura sale de lo que vendes y de cómo decide tu cliente."],
      ["Puede crecer contigo", "La misma base admite SEO, publicidad, CRM o automatizaciones cuando las necesites."],
    ],
  },
  faq: [
    {
      question: "¿Cuánto cuesta una página web?",
      answer: `Una landing page desde $${packages[0].price} MXN, un sitio de 4 a 6 páginas desde $${packages[1].price} MXN y uno de 8 a 12 páginas desde $${packages[2].price} MXN, en pago único. El total depende de páginas, idiomas, contenido e integraciones, y se confirma por escrito antes de iniciar. Los proyectos se pagan con un anticipo y el resto según el calendario acordado.`,
    },
    {
      question: "¿Cuánto tiempo tarda?",
      answer:
        "Una landing page suele tomar de 1 a 2 semanas, un sitio de 4 a 6 páginas de 2 a 4 semanas y uno de 8 a 12 páginas de 4 a 6 semanas, contados desde que tenemos textos, fotos, accesos y aprobaciones.",
    },
    {
      question: "¿Pueden rediseñar mi página actual?",
      answer:
        "Sí. Revisamos qué conviene conservar (contenido, posiciones en Google, dominio) y te cotizamos el rediseño según su alcance.",
    },
    {
      question: "¿Necesito tener dominio y hosting?",
      answer:
        "No. Te orientamos y los configuramos a tu nombre. El costo lo pagas directo al proveedor: dominio y hosting suelen sumar entre $1,200 y $2,400 MXN al año.",
    },
    {
      question: "¿Puedo contratar marketing después?",
      answer:
        "Sí. SEO, Google Business, publicidad y redes sociales se contratan aparte, cuando te convenga.",
    },
    {
      question: "¿Cómo funciona el mantenimiento?",
      answer:
        "Es opcional. Soporte Web (desde $775 MXN al mes) cuida seguridad, velocidad, respaldos y cambios menores, sin permanencia.",
    },
    {
      question: "¿Trabajan con empresas de Estados Unidos?",
      answer: `Sí, en español o inglés y de forma remota. Los precios para Estados Unidos están en dólares: desde $${usPrices[0]} USD la landing page.`,
    },
    {
      question: "¿El diagnóstico tiene costo?",
      answer: "No, y no te obliga a contratar nada.",
    },
    {
      question: "¿Qué pasa después de enviar mis datos?",
      answer:
        "Leemos tus respuestas y te escribimos por WhatsApp o correo, según elijas. Si quieres adelantarte, puedes reservar una llamada de 20 minutos.",
    },
  ],
  final: {
    title: "Descubre cómo una página web estratégica puede ayudar a crecer a tu negocio",
    cta: "Solicitar mi diagnóstico gratuito",
    whatsapp: "Prefiero escribir por WhatsApp",
  },
};
