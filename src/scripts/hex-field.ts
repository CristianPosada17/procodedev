/*
  Fondo de hexágonos animado (diciembre de 2026).
  ------------------------------------------------------------
  Sustituye la capa CSS `.bg-hex.hex-drift` por un canvas que dibuja la
  misma rejilla (mismo módulo de 56 × 97 y mismo trazo) y le suma motion
  graphics, en el lenguaje de cristianposada.com pero con el motivo de
  ProCode:

  · la rejilla baja despacio y se mueve con el scroll (parallax);
  · pulsos de luz recorren las aristas como datos que viajan por una red;
  · las celdas se encienden y se apagan solas;
  · el cursor ilumina los hexágonos cercanos y un clic lanza una onda.

  Cada contenedor con [data-hexfx] recibe su propio canvas:
    data-hexfx="page"    → capa fija detrás de todo el sitio.
    data-hexfx="section" → capa dentro de un hero o una banda; solo se
                           anima mientras está en pantalla.
  data-hexfx-tone="light" fuerza trazo blanco (bandas navy / azul).

  La capa CSS se queda dentro del contenedor como respaldo: sin JS o con
  movimiento reducido es lo único que se ve. Todo se pausa con la pestaña
  oculta.
*/

type RGB = [number, number, number];

interface Palette {
  base: RGB;
  baseAlpha: number;
  pulseA: RGB;
  pulseB: RGB;
  head: RGB;
  cell: RGB;
  strength: number; // multiplicador general de los efectos
}

const PALETTES: Record<"dark" | "light" | "band", Palette> = {
  dark: {
    base: [96, 165, 250],
    baseAlpha: 0.09,
    pulseA: [56, 189, 248],
    pulseB: [129, 140, 248],
    head: [224, 242, 254],
    cell: [56, 189, 248],
    strength: 1,
  },
  light: {
    base: [29, 78, 216],
    baseAlpha: 0.065,
    pulseA: [37, 99, 235],
    pulseB: [8, 145, 178],
    head: [29, 78, 216],
    cell: [37, 99, 235],
    strength: 0.8,
  },
  band: {
    base: [255, 255, 255],
    baseAlpha: 0.07,
    pulseA: [103, 232, 249],
    pulseB: [147, 197, 253],
    head: [240, 249, 255],
    cell: [125, 211, 252],
    strength: 1,
  },
};

// ── Geometría del módulo (idéntica al SVG de --hex-stroke) ──────────
const TW = 56;
const TH = 97;
// Vértices: A arriba, B, C a la derecha, D abajo, E, F a la izquierda.
const VX = [28, 55, 55, 28, 1, 1];
const VY = [1, 16.5, 47.5, 63, 47.5, 16.5];
const CX = 28; // centro del hexágono dentro del módulo
const CY = 32;
// Vecinos de cada vértice: [di, dj, k]. Las aristas cortas B–F y C–E
// unen hexágonos contiguos; D–A es el «tallo» que baja al siguiente.
const NB: [number, number, number][][] = [
  [[0, 0, 1], [0, 0, 5], [0, -1, 3]],
  [[0, 0, 0], [0, 0, 2], [1, 0, 5]],
  [[0, 0, 1], [0, 0, 3], [1, 0, 4]],
  [[0, 0, 2], [0, 0, 4], [0, 1, 0]],
  [[0, 0, 3], [0, 0, 5], [-1, 0, 2]],
  [[0, 0, 4], [0, 0, 0], [-1, 0, 1]],
];

const wx = (i: number, k: number) => i * TW + VX[k];
const wy = (j: number, k: number) => j * TH + VY[k];

interface Pulse {
  i: number; j: number; k: number; // nodo de salida
  ti: number; tj: number; tk: number; // nodo de llegada
  dist: number; // recorrido dentro del segmento
  seg: number; // largo del segmento
  speed: number;
  len: number; // largo de la estela
  trail: number[]; // puntos ya visitados (x, y, x, y…)
  hue: 0 | 1;
  age: number;
  life: number;
}

interface Cell { i: number; j: number; age: number; dur: number; power: number; }
interface Ripple { x: number; y: number; age: number; max: number; power: number; }

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

class HexField {
  private host: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mode: "page" | "section";
  private tone: "auto" | "light";
  private pal!: Palette;
  private pattern: CanvasPattern | null = null;
  private tileW = TW;
  private tileH = TH;
  private glow: HTMLCanvasElement[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private offX = 0;
  private offY = 0;
  private time = 0;
  private pulses: Pulse[] = [];
  private cells: Cell[] = [];
  private ripples: Ripple[] = [];
  private cellTimer = 0;
  private rippleTimer = rand(4, 8);
  private visible = true;
  private running = false;
  private last = 0;
  private acc = 0;
  private frameStep: number;
  private maxPulses: number;
  private scrollSmooth = window.scrollY;
  private boost = 0; // aceleración de los pulsos al hacer scroll
  private lastScroll = window.scrollY;
  private pointer = { x: -9999, y: -9999, sx: -9999, sy: -9999, on: false };
  private interactive: boolean;

  constructor(host: HTMLElement) {
    this.host = host;
    this.mode = host.dataset.hexfx === "page" ? "page" : "section";
    this.tone = host.dataset.hexfxTone === "light" ? "light" : "auto";
    this.canvas = document.createElement("canvas");
    this.canvas.className = "hexfx-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d")!;
    const mobile = window.innerWidth < 768;
    this.frameStep = mobile ? 1 / 30 : 1 / 60;
    this.maxPulses = this.mode === "page" ? (mobile ? 7 : 16) : mobile ? 4 : 9;
    this.interactive = finePointer();
    this.setPalette();
    this.resize();
    this.seed();
  }

  // ── Paleta según el tema ──────────────────────────────────────────
  setPalette() {
    const light = document.documentElement.dataset.theme === "light";
    this.pal = this.tone === "light" ? PALETTES.band : light ? PALETTES.light : PALETTES.dark;
    this.buildTile();
    this.glow = [this.pal.pulseA, this.pal.pulseB].map((c) => {
      const g = document.createElement("canvas");
      g.width = g.height = 64;
      const x = g.getContext("2d")!;
      const r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, rgba(this.pal.head, 1));
      r.addColorStop(0.18, rgba(c, 0.85));
      r.addColorStop(1, rgba(c, 0));
      x.fillStyle = r;
      x.fillRect(0, 0, 64, 64);
      return g;
    });
  }

  private buildTile() {
    const d = this.dpr;
    const tile = document.createElement("canvas");
    tile.width = Math.round(TW * d);
    tile.height = Math.round(TH * d);
    this.tileW = tile.width;
    this.tileH = tile.height;
    const t = tile.getContext("2d")!;
    t.scale(tile.width / TW, tile.height / TH);
    t.strokeStyle = rgba(this.pal.base, this.pal.baseAlpha);
    t.lineWidth = 1;
    t.beginPath();
    t.moveTo(VX[0], VY[0]);
    for (let k = 1; k < 6; k++) t.lineTo(VX[k], VY[k]);
    t.closePath();
    t.moveTo(28, 63);
    t.lineTo(28, 97);
    t.stroke();
    this.pattern = this.ctx.createPattern(tile, "repeat");
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    const dprChanged = dpr !== this.dpr;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    if (dprChanged || !this.pattern) this.buildTile();
  }

  // ── Pulsos ────────────────────────────────────────────────────────
  private seed() {
    for (let n = 0; n < this.maxPulses; n++) {
      const p = this.spawn();
      p.age = rand(0, p.life * 0.6);
      this.pulses.push(p);
    }
  }

  private spawn(): Pulse {
    // Nodo al azar dentro de la zona visible (coordenadas del mundo).
    const x = rand(-this.offX, -this.offX + this.w);
    const y = rand(-this.offY, -this.offY + this.h);
    const i = Math.floor(x / TW);
    const j = Math.floor(y / TH);
    const k = Math.floor(Math.random() * 6);
    const [di, dj, tk] = NB[k][Math.floor(Math.random() * 3)];
    const p: Pulse = {
      i, j, k,
      ti: i + di, tj: j + dj, tk,
      dist: 0, seg: 1,
      speed: rand(70, 170),
      len: rand(70, 170),
      trail: [wx(i, k), wy(j, k)],
      hue: Math.random() < 0.7 ? 0 : 1,
      age: 0,
      life: rand(5, 11),
    };
    p.seg = Math.hypot(wx(p.ti, p.tk) - wx(i, k), wy(p.tj, p.tk) - wy(j, k));
    return p;
  }

  private advance(p: Pulse, dt: number) {
    p.age += dt;
    p.dist += p.speed * (1 + this.boost) * dt;
    while (p.dist >= p.seg) {
      p.dist -= p.seg;
      const fi = p.i, fj = p.j, fk = p.k;
      p.i = p.ti; p.j = p.tj; p.k = p.tk;
      p.trail.push(wx(p.i, p.k), wy(p.j, p.k));
      // Siguiente arista: cualquiera menos la de vuelta.
      const opts = NB[p.k].filter(
        ([di, dj, k]) => !(p.i + di === fi && p.j + dj === fj && k === fk),
      );
      const [di, dj, tk] = opts[Math.floor(Math.random() * opts.length)];
      p.ti = p.i + di; p.tj = p.j + dj; p.tk = tk;
      p.seg = Math.hypot(wx(p.ti, p.tk) - wx(p.i, p.k), wy(p.tj, p.tk) - wy(p.j, p.k));
      // A veces el pulso «enciende» la celda a la que llega.
      if (Math.random() < 0.1 && this.cells.length < 14) {
        this.cells.push({ i: p.i, j: p.j, age: 0, dur: rand(1.6, 2.8), power: rand(0.6, 1) });
      }
      // Recorta la estela a lo necesario.
      let keep = 0;
      let acc = p.dist;
      for (let n = p.trail.length - 2; n >= 2; n -= 2) {
        acc += Math.hypot(p.trail[n] - p.trail[n - 2], p.trail[n + 1] - p.trail[n - 1]);
        if (acc > p.len) { keep = n - 2; break; }
      }
      if (keep > 0) p.trail.splice(0, keep);
    }
  }

  private drawPulse(p: Pulse, fade: number) {
    const ctx = this.ctx;
    const n = p.trail.length;
    const fx = p.trail[n - 2], fy = p.trail[n - 1];
    const tx = wx(p.ti, p.tk), ty = wy(p.tj, p.tk);
    const u = p.seg ? p.dist / p.seg : 0;
    const hx = fx + (tx - fx) * u + this.offX;
    const hy = fy + (ty - fy) * u + this.offY;
    if (hx < -260 || hx > this.w + 260 || hy < -260 || hy > this.h + 260) {
      p.age = p.life; // fuera de pantalla: se recicla
      return;
    }
    const col = p.hue === 0 ? this.pal.pulseA : this.pal.pulseB;
    const a0 = 0.75 * fade * this.pal.strength;
    // Estela: del cabezal hacia atrás, segmento a segmento.
    let ex = hx, ey = hy, dEnd = 0;
    for (let m = n - 2; m >= 0 && dEnd < p.len; m -= 2) {
      let sx = p.trail[m] + this.offX, sy = p.trail[m + 1] + this.offY;
      const segLen = Math.hypot(ex - sx, ey - sy);
      let dStart = dEnd + segLen;
      if (dStart > p.len && segLen > 0) {
        const k = (p.len - dEnd) / segLen;
        sx = ex + (sx - ex) * k;
        sy = ey + (sy - ey) * k;
        dStart = p.len;
      }
      const g = ctx.createLinearGradient(sx, sy, ex, ey);
      g.addColorStop(0, rgba(col, a0 * (1 - dStart / p.len)));
      g.addColorStop(1, rgba(col, a0 * (1 - dEnd / p.len)));
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ex = sx; ey = sy; dEnd = dStart;
    }
    ctx.globalAlpha = fade * this.pal.strength;
    ctx.drawImage(this.glow[p.hue], hx - 14, hy - 14, 28, 28);
    ctx.globalAlpha = 1;
  }

  // ── Celdas, cursor y ondas ───────────────────────────────────────
  private hexPath(i: number, j: number) {
    const ox = i * TW + this.offX, oy = j * TH + this.offY;
    const ctx = this.ctx;
    ctx.moveTo(ox + VX[0], oy + VY[0]);
    for (let k = 1; k < 6; k++) ctx.lineTo(ox + VX[k], oy + VY[k]);
    ctx.closePath();
  }

  private litHex(i: number, j: number, a: number) {
    if (a < 0.01) return;
    const ctx = this.ctx;
    ctx.beginPath();
    this.hexPath(i, j);
    ctx.fillStyle = rgba(this.pal.cell, a * 0.09);
    ctx.fill();
    ctx.strokeStyle = rgba(this.pal.cell, a * 0.55);
    ctx.stroke();
  }

  /** Recorre los hexágonos dentro de un radio de (x, y) en pantalla. */
  private eachHexNear(x: number, y: number, r: number, fn: (i: number, j: number, d: number) => void) {
    const i0 = Math.floor((x - this.offX - r) / TW) - 1;
    const i1 = Math.floor((x - this.offX + r) / TW) + 1;
    const j0 = Math.floor((y - this.offY - r) / TH) - 1;
    const j1 = Math.floor((y - this.offY + r) / TH) + 1;
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const d = Math.hypot(i * TW + CX + this.offX - x, j * TH + CY + this.offY - y);
        if (d <= r) fn(i, j, d);
      }
    }
  }

  ripple(x: number, y: number, power = 1, max = 620) {
    if (this.ripples.length > 4) this.ripples.shift();
    // Se guarda en coordenadas del mundo para que viaje con la rejilla.
    this.ripples.push({ x: x - this.offX, y: y - this.offY, age: 0, max, power });
  }

  setPointer(x: number, y: number, on: boolean) {
    this.pointer.x = x;
    this.pointer.y = y;
    if (on && !this.pointer.on) {
      this.pointer.sx = x;
      this.pointer.sy = y;
    }
    this.pointer.on = on;
  }

  // ── Bucle ────────────────────────────────────────────────────────
  private step(dt: number) {
    this.time += dt;
    if (this.mode === "page") {
      const sy = window.scrollY;
      const v = Math.abs(sy - this.lastScroll) / Math.max(dt, 0.001);
      this.lastScroll = sy;
      this.boost += (Math.min(v / 900, 2.5) - this.boost) * Math.min(1, dt * 4);
      this.scrollSmooth += (sy - this.scrollSmooth) * Math.min(1, dt * 6);
      this.offY = this.time * 1.6 - this.scrollSmooth * 0.28;
    } else {
      this.offY = this.time * 1.6;
    }
    this.offX = Math.sin(this.time * 0.05) * 18;

    for (let n = 0; n < this.pulses.length; n++) {
      const p = this.pulses[n];
      this.advance(p, dt);
      if (p.age >= p.life) this.pulses[n] = this.spawn();
    }
    this.cells = this.cells.filter((c) => (c.age += dt) < c.dur);
    this.cellTimer -= dt;
    if (this.cellTimer <= 0) {
      this.cellTimer = rand(0.35, 0.9);
      const i = Math.floor((rand(0, this.w) - this.offX) / TW);
      const j = Math.floor((rand(0, this.h) - this.offY) / TH);
      this.cells.push({ i, j, age: 0, dur: rand(2, 3.6), power: rand(0.4, 0.9) });
    }
    this.ripples = this.ripples.filter((r) => (r.age += dt) * 380 < r.max + 120);
    this.rippleTimer -= dt;
    if (this.rippleTimer <= 0) {
      this.rippleTimer = rand(7, 12);
      this.ripple(rand(this.w * 0.1, this.w * 0.9), rand(this.h * 0.1, this.h * 0.9), 0.45, 340);
    }
    const k = Math.min(1, dt * 8);
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * k;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * k;
  }

  private draw() {
    const ctx = this.ctx;
    const d = this.dpr;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    // Rejilla base: un solo fillRect con el patrón desplazado.
    if (this.pattern) {
      const ox = ((this.offX % TW) + TW) % TW;
      const oy = ((this.offY % TH) + TH) % TH;
      this.pattern.setTransform(new DOMMatrix([TW / this.tileW, 0, 0, TH / this.tileH, ox, oy]));
      ctx.fillStyle = this.pattern;
      ctx.fillRect(0, 0, this.w, this.h);
    }

    ctx.lineWidth = 1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Celdas que se encienden (entrada y salida suaves).
    for (const c of this.cells) {
      const t = c.age / c.dur;
      this.litHex(c.i, c.j, Math.sin(Math.PI * t) * c.power * this.pal.strength);
    }

    // Foco del cursor: los hexágonos cercanos se iluminan.
    if (this.interactive && this.pointer.on) {
      const R = 190;
      this.eachHexNear(this.pointer.sx, this.pointer.sy, R, (i, j, dd) => {
        const f = 1 - dd / R;
        this.litHex(i, j, f * f * 0.75 * this.pal.strength);
      });
    }

    // Ondas: un anillo de hexágonos que se expande.
    for (const r of this.ripples) {
      const rad = r.age * 380;
      const life = 1 - rad / (r.max + 120);
      const x = r.x + this.offX, y = r.y + this.offY;
      this.eachHexNear(x, y, Math.min(rad + 60, r.max), (i, j, dd) => {
        const band = 1 - Math.abs(dd - rad) / 60;
        if (band > 0) this.litHex(i, j, band * life * r.power * this.pal.strength);
      });
    }

    ctx.lineWidth = 1.4;
    for (const p of this.pulses) {
      const fade = Math.min(1, p.age / 0.6, (p.life - p.age) / 0.8);
      if (fade > 0) this.drawPulse(p, fade);
    }
  }

  private loop = (now: number) => {
    if (!this.running) return;
    requestAnimationFrame(this.loop);
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.acc += dt;
    if (this.acc < this.frameStep * 0.92) return;
    const step = this.acc;
    this.acc = 0;
    this.step(step);
    this.draw();
  };

  setVisible(v: boolean) {
    this.visible = v;
    this.sync();
  }

  sync() {
    const should = this.visible && document.visibilityState === "visible";
    if (should && !this.running) {
      this.running = true;
      this.last = performance.now();
      requestAnimationFrame(this.loop);
    } else if (!should) {
      this.running = false;
    }
  }

  get element() {
    return this.host;
  }
  get isPage() {
    return this.mode === "page";
  }
}

let started = false;

export function initHexFields() {
  if (started) return;
  started = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Las bandas navy/azul pintan sus hexágonos con ::before; se les inyecta
  // un contenedor para que también tengan pulsos.
  document.querySelectorAll<HTMLElement>(".band-ink, .band-brand").forEach((band) => {
    if (band.querySelector(":scope > [data-hexfx]")) return;
    const host = document.createElement("div");
    host.className = "hexfx-band-host";
    host.dataset.hexfx = "section";
    host.dataset.hexfxTone = "light";
    host.setAttribute("aria-hidden", "true");
    band.prepend(host);
    band.classList.add("hexfx-band");
  });

  const fields: HexField[] = [];
  document.querySelectorAll<HTMLElement>("[data-hexfx]").forEach((host) => {
    try {
      fields.push(new HexField(host));
    } catch (err) {
      console.error("[hexfx]", err);
    }
  });
  if (!fields.length) return;
  document.documentElement.classList.add("hexfx-on");

  // Fundido: el canvas entra y la capa CSS de respaldo se apaga.
  requestAnimationFrame(() => {
    fields.forEach((f) => f.element.classList.add("is-live"));
    setTimeout(() => fields.forEach((f) => f.element.classList.add("is-done")), 1000);
  });

  // Solo se anima lo que está en pantalla.
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const f = fields.find((x) => x.element === e.target);
        f?.setVisible(e.isIntersecting);
      });
    },
    { rootMargin: "120px 0px" },
  );
  fields.forEach((f) => (f.isPage ? f.setVisible(true) : io.observe(f.element)));

  document.addEventListener("visibilitychange", () => fields.forEach((f) => f.sync()));

  let resizeQueued = false;
  const ro = new ResizeObserver(() => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      fields.forEach((f) => f.resize());
    });
  });
  fields.forEach((f) => ro.observe(f.element));

  new MutationObserver(() => fields.forEach((f) => f.setPalette())).observe(
    document.documentElement,
    { attributes: true, attributeFilter: ["data-theme"] },
  );

  // Cursor y clics: cada capa recibe la posición en sus coordenadas.
  const toLocal = (x: number, y: number, cb: (f: HexField, lx: number, ly: number, inside: boolean) => void) => {
    for (const f of fields) {
      if (f.isPage) {
        cb(f, x, y, true);
      } else {
        const r = f.element.getBoundingClientRect();
        const lx = x - r.left, ly = y - r.top;
        cb(f, lx, ly, lx >= 0 && ly >= 0 && lx <= r.width && ly <= r.height);
      }
    }
  };
  if (finePointer()) {
    let px = 0, py = 0, queued = false;
    window.addEventListener(
      "pointermove",
      (e) => {
        px = e.clientX;
        py = e.clientY;
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          toLocal(px, py, (f, lx, ly, inside) => f.setPointer(lx, ly, inside));
        });
      },
      { passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () =>
      fields.forEach((f) => f.setPointer(-9999, -9999, false)),
    );
  }
  window.addEventListener(
    "pointerdown",
    (e) => {
      const t = e.target as Element | null;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      toLocal(e.clientX, e.clientY, (f, lx, ly, inside) => inside && f.ripple(lx, ly, 1));
    },
    { passive: true },
  );
}
