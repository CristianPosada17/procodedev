/*
  Micro-interacciones del sitio (diciembre de 2026).
  ------------------------------------------------------------
  · Barra de avance de lectura arriba de la página.
  · Anillo hexagonal que sigue al cursor y crece sobre enlaces y botones.
  · Tarjetas .card-pro que se inclinan en 3D hacia el cursor, con brillo.
  · CTAs magnéticos: se acercan un poco al cursor.
  · Títulos de sección que entran palabra por palabra girando en 3D.
  · Prismas 3D de los heroes con parallax al cursor.

  Todo se apaga con prefers-reduced-motion y lo que depende del ratón solo
  corre con puntero fino (no en táctil).
*/

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function scrollProgress() {
  const bar = document.querySelector<HTMLElement>("[data-scroll-progress]");
  if (!bar) return;
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
}

function cursorRing() {
  const ring = document.querySelector<HTMLElement>("[data-cursor-ring]");
  if (!ring) return;
  let tx = 0, ty = 0, x = 0, y = 0, running = false, seen = false;
  const tick = () => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.1) requestAnimationFrame(tick);
    else running = false;
  };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        x = tx;
        y = ty;
        seen = true;
      }
      ring.classList.add("is-on");
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("is-on"));
  document.addEventListener("mouseover", (e) => {
    const el = (e.target as Element | null)?.closest(
      "a, button, summary, label, input, textarea, select, [role='button']",
    );
    ring.classList.toggle("is-hover", !!el);
    ring.classList.toggle("is-field", !!el?.matches("input, textarea, select"));
  });
  window.addEventListener("pointerdown", () => ring.classList.add("is-down"), { passive: true });
  window.addEventListener("pointerup", () => ring.classList.remove("is-down"), { passive: true });
}

function cardTilt() {
  document.querySelectorAll<HTMLElement>(".card-pro").forEach((card) => {
    const glare = document.createElement("span");
    glare.className = "card-glare";
    glare.setAttribute("aria-hidden", "true");
    card.appendChild(glare);
    let rect: DOMRect | null = null;
    card.addEventListener("pointerenter", () => {
      rect = card.getBoundingClientRect();
      card.classList.add("is-tilt");
    });
    card.addEventListener("pointermove", (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      // Tarjetas grandes giran menos para no marear.
      const max = Math.max(3, Math.min(7, 2400 / Math.max(rect.width, rect.height)));
      card.style.setProperty("--ry", `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener("pointerleave", () => {
      rect = null;
      card.classList.remove("is-tilt");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

function magnetic() {
  document.querySelectorAll<HTMLElement>(".btn-cta, [data-magnetic]").forEach((btn) => {
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      btn.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) requestAnimationFrame(tick);
      else {
        running = false;
        if (!tx && !ty) btn.style.translate = "";
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    };
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * Math.min(14, r.width * 0.08);
      ty = ((e.clientY - r.top) / r.height - 0.5) * 8;
      kick();
    });
    btn.addEventListener("pointerleave", () => {
      tx = 0;
      ty = 0;
      kick();
    });
  });
}

/** Parte los títulos de sección en palabras para la entrada en 3D. */
function splitHeadings() {
  document.querySelectorAll<HTMLElement>(".section-title").forEach((h) => {
    if (h.dataset.split || !h.closest(".reveal")) return;
    // Si ya está en pantalla y visible, no se toca: evitaría un parpadeo.
    if (h.closest(".reveal.is-visible")) return;
    h.dataset.split = "1";
    let n = 0;
    const wrap = (content: Node) => {
      const outer = document.createElement("span");
      outer.className = "split-w";
      const inner = document.createElement("span");
      inner.style.setProperty("--wi", String(n++));
      inner.appendChild(content);
      outer.appendChild(inner);
      return outer;
    };
    Array.from(h.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = (node.textContent ?? "").split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(part) : wrap(document.createTextNode(part)));
        });
        h.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (el.tagName === "BR") return;
        // Un elemento (p. ej. el span con degradado) entra como una pieza:
        // partirlo cambiaría el degradado de la frase.
        h.replaceChild(wrap(el.cloneNode(true)), el);
      }
    });
  });
}

function prismParallax() {
  const prisms = Array.from(document.querySelectorAll<HTMLElement>(".prism3d"));
  if (!prisms.length) return;
  let px = 0, py = 0, queued = false;
  window.addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        prisms.forEach((p) => {
          const depth = Number(p.dataset.depth ?? 1);
          p.style.translate = `${(px * 36 * depth).toFixed(1)}px ${(py * 28 * depth).toFixed(1)}px`;
        });
      });
    },
    { passive: true },
  );
}

let started = false;

export function initMotion() {
  if (started) return;
  started = true;
  const safe = (fn: () => void) => {
    try {
      fn();
    } catch (err) {
      console.error("[motion]", err);
    }
  };
  safe(scrollProgress);
  if (reduce()) return;
  safe(splitHeadings);
  if (fine()) [cursorRing, cardTilt, magnetic, prismParallax].forEach(safe);

  // Escena 3D del home: solo en pantallas medianas o grandes. three.js se
  // descarga aparte y únicamente aquí.
  const hero3d = document.querySelector<HTMLCanvasElement>("[data-hero-3d]");
  if (hero3d && window.matchMedia("(min-width: 768px)").matches) {
    import("./hex-scene")
      .then((m) => m.initHexScene(hero3d))
      .catch((err) => console.error("[hex-scene]", err));
  }
}
