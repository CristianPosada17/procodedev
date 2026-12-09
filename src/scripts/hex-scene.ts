/*
  Escena 3D del hero del home (diciembre de 2026).
  ------------------------------------------------------------
  Un panal de prismas hexagonales (InstancedMesh: una sola llamada de
  dibujo) que respira en olas, se levanta bajo el cursor y forma un valle
  al centro para que el titular y los CTAs se lean limpios. Partículas
  suben despacio como datos. Al entrar, el panal emerge desde el centro.

  Solo se carga en pantallas ≥ 768 px, sin movimiento reducido y si hay
  WebGL. Se pausa fuera de pantalla y con la pestaña oculta.
*/
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Fog,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

interface Theme {
  fog: number;
  side: number;
  low: Color;
  mid: Color;
  high: Color;
  particles: number;
  hemiSky: number;
  hemiGround: number;
  light: number;
  opacity: number;
}

const THEMES: Record<"dark" | "light", Theme> = {
  dark: {
    fog: 0x070d1d,
    side: 0x2a3f73,
    low: new Color(0x0f1f45),
    mid: new Color(0x2563eb),
    high: new Color(0x67e8f9),
    particles: 0x7dd3fc,
    hemiSky: 0x93c5fd,
    hemiGround: 0x0b1220,
    light: 0x38bdf8,
    opacity: 1,
  },
  light: {
    fog: 0xf3f6fc,
    side: 0xffffff,
    low: new Color(0xdbe6f8),
    mid: new Color(0x60a5fa),
    high: new Color(0x1d4ed8),
    particles: 0x2563eb,
    hemiSky: 0xffffff,
    hemiGround: 0xc7d2e5,
    light: 0x60a5fa,
    // Sobre blanco las sombras de los prismas pesan más que sobre navy.
    opacity: 0.55,
  },
};

const R = 1; // radio del hexágono
const GAP = 0.9; // radio dibujado (deja junta entre prismas)
const COLS = 34;
const ROWS = 24;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function initHexScene(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement as HTMLElement;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
  } catch {
    return; // sin WebGL: el hero se queda con el fondo de hexágonos
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 120);
  const fog = new Fog(0x070d1d, 18, 46);
  scene.fog = fog;

  // ── Panal ─────────────────────────────────────────────────────────
  // CylinderGeometry de 6 lados = prisma hexagonal con vértices hacia ±Z.
  const geo = new CylinderGeometry(GAP, GAP, 1, 6, 1, false);
  geo.translate(0, 0.5, 0); // la base queda en y = 0 y escala hacia arriba
  const sideMat = new MeshStandardMaterial({ color: 0x2a3f73, metalness: 0.55, roughness: 0.32 });
  const topMat = new MeshBasicMaterial({ color: 0xffffff });
  const capMat = new MeshBasicMaterial({ color: 0x000000 });
  const count = COLS * ROWS;
  const mesh = new InstancedMesh(geo, [sideMat, topMat, capMat], count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
  mesh.instanceColor.setUsage(DynamicDrawUsage);
  scene.add(mesh);

  const dx = Math.sqrt(3) * R;
  const dz = 1.5 * R;
  const cells: { x: number; z: number; r: number; valley: number; seed: number }[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = (col - (COLS - 1) / 2) * dx + (row % 2 ? dx / 2 : 0);
      const z = -row * dz + 4;
      // Valle central: más bajo cerca del eje, y se abre con la distancia.
      const open = 4.2 + Math.max(0, -z) * 0.28;
      const valley = 0.06 + 0.94 * smooth(open * 0.6, open * 1.9, Math.abs(x));
      cells.push({ x, z, r: Math.hypot(x, z - 2), valley, seed: Math.random() * Math.PI * 2 });
    }
  }

  // ── Partículas ────────────────────────────────────────────────────
  const PN = 320;
  const pPos = new Float32Array(PN * 3);
  const pVel = new Float32Array(PN);
  for (let n = 0; n < PN; n++) {
    pPos[n * 3] = (Math.random() - 0.5) * 50;
    pPos[n * 3 + 1] = Math.random() * 9;
    pPos[n * 3 + 2] = -Math.random() * 34 + 4;
    pVel[n] = 0.25 + Math.random() * 0.6;
  }
  const pGeo = new BufferGeometry();
  pGeo.setAttribute("position", new Float32BufferAttribute(pPos, 3));
  const pMat = new PointsMaterial({
    color: 0x7dd3fc,
    size: 0.13,
    map: dotTexture(),
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  scene.add(new Points(pGeo, pMat));

  // ── Luces ─────────────────────────────────────────────────────────
  const hemi = new HemisphereLight(0x93c5fd, 0x0b1220, 1.1);
  scene.add(hemi);
  const sun = new DirectionalLight(0xffffff, 1.4);
  sun.position.set(-6, 12, 8);
  scene.add(sun);
  const glow = new PointLight(0x38bdf8, 40, 14, 1.6);
  glow.position.set(0, 3, 0);
  scene.add(glow);

  // ── Tema ──────────────────────────────────────────────────────────
  let theme = THEMES.dark;
  const applyTheme = () => {
    theme = document.documentElement.dataset.theme === "light" ? THEMES.light : THEMES.dark;
    fog.color.setHex(theme.fog);
    sideMat.color.setHex(theme.side);
    sideMat.metalness = theme === THEMES.light ? 0.15 : 0.55;
    pMat.color.setHex(theme.particles);
    pMat.blending = theme === THEMES.light ? 1 /* NormalBlending */ : AdditiveBlending;
    pMat.needsUpdate = true;
    hemi.color.setHex(theme.hemiSky);
    hemi.groundColor.setHex(theme.hemiGround);
    glow.color.setHex(theme.light);
    canvas.style.setProperty("--hero3d-opacity", String(theme.opacity));
  };
  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  // ── Cursor sobre el plano ─────────────────────────────────────────
  const ray = new Raycaster();
  const ndc = new Vector2(0, -2);
  const plane = new Plane(new Vector3(0, 1, 0), -0.6);
  const hit = new Vector3();
  const mouse = { x: 0, z: -40, sx: 0, sz: -40, power: 0, target: 0 };
  const cam = { x: 0, y: 0 }; // parallax suave de la cámara
  window.addEventListener(
    "pointermove",
    (e) => {
      const r = canvas.getBoundingClientRect();
      if (e.clientY > r.bottom || e.clientY < r.top) {
        mouse.target = 0;
        return;
      }
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      cam.x = ndc.x;
      cam.y = ndc.y;
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        mouse.x = hit.x;
        mouse.z = hit.z;
        mouse.target = 1;
      } else mouse.target = 0;
    },
    { passive: true },
  );
  // Clic: onda que recorre el panal.
  const waves: { x: number; z: number; t: number }[] = [];
  window.addEventListener(
    "pointerdown",
    () => {
      if (mouse.target > 0) waves.push({ x: mouse.x, z: mouse.z, t: 0 });
      if (waves.length > 3) waves.shift();
    },
    { passive: true },
  );

  // ── Tamaño ────────────────────────────────────────────────────────
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // En pantallas más angostas la cámara retrocede para ver los lados.
    camera.fov = w / h < 1.25 ? 44 : 36;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(host);

  // ── Bucle ─────────────────────────────────────────────────────────
  const dummy = new Object3D();
  const col = new Color();
  let t = 0;
  let intro = 0;
  let last = performance.now();
  let running = false;
  let inView = true;

  const frame = (now: number) => {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    intro = Math.min(1, intro + dt / 2.4);

    mouse.power += (mouse.target - mouse.power) * Math.min(1, dt * 3);
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 5);
    mouse.sz += (mouse.z - mouse.sz) * Math.min(1, dt * 5);
    for (const w of waves) w.t += dt;
    while (waves.length && waves[0].t > 4) waves.shift();

    // Scroll: al bajar, la cámara sube y el panal se hunde un poco.
    const hostH = host.clientHeight || 1;
    const sp = Math.min(1, Math.max(0, window.scrollY / hostH));
    camera.position.set(cam.x * 1.2, 7.4 + sp * 3.5 - cam.y * 0.5, 15 - sp * 2);
    camera.lookAt(cam.x * 0.6, 2.6 - sp * 1.5, -6);

    const introR = intro * 46; // frente de aparición desde el centro
    for (let n = 0; n < cells.length; n++) {
      const c = cells[n];
      const wave =
        0.5 + 0.5 * Math.sin(c.x * 0.33 + t * 0.9 + Math.cos(c.z * 0.21 + t * 0.4) * 1.4);
      const swell = 0.5 + 0.5 * Math.sin(c.z * 0.38 - t * 1.1 + c.seed * 0.15);
      let h = 0.25 + (wave * 1.35 + swell * 0.7) * c.valley;
      // Bulto bajo el cursor.
      const md = (c.x - mouse.sx) ** 2 + (c.z - mouse.sz) ** 2;
      const bump = Math.exp(-md / 7) * mouse.power;
      h += bump * 2.6;
      // Ondas de clic.
      let ring = 0;
      for (const w of waves) {
        const d = Math.hypot(c.x - w.x, c.z - w.z);
        const f = 1 - Math.min(1, Math.abs(d - w.t * 9) / 1.6);
        if (f > 0) ring += f * (1 - w.t / 4);
      }
      h += ring * 1.4;
      // Intro: cada prisma emerge cuando le llega el frente.
      const e = smooth(c.r - 4, c.r, introR);
      h = 0.04 + (h - 0.04) * e;

      dummy.position.set(c.x, 0, c.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);

      // Color por altura; el valle se queda oscuro para que el texto lea.
      const k = Math.min(1, ((h - 0.2) / 3) * (0.35 + 0.65 * c.valley) + bump * 0.55 + ring * 0.6);
      if (k < 0.5) col.copy(theme.low).lerp(theme.mid, k * 2);
      else col.copy(theme.mid).lerp(theme.high, (k - 0.5) * 2);
      mesh.setColorAt(n, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;

    glow.position.set(mouse.sx, 2.6, mouse.sz);
    glow.intensity = 10 + 40 * mouse.power;

    const pa = pGeo.getAttribute("position") as Float32BufferAttribute;
    for (let n = 0; n < PN; n++) {
      let y = pa.getY(n) + pVel[n] * dt;
      if (y > 9) y = 0.5;
      pa.setY(n, y);
    }
    pa.needsUpdate = true;
    pMat.opacity = 0.75 * intro;

    renderer.render(scene, camera);
    if (!canvas.classList.contains("is-ready")) canvas.classList.add("is-ready");
  };

  const sync = () => {
    const should = inView && document.visibilityState === "visible";
    if (should && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    } else if (!should) running = false;
  };
  new IntersectionObserver((entries) => {
    inView = entries[0]?.isIntersecting ?? true;
    sync();
  }).observe(host);
  document.addEventListener("visibilitychange", sync);
  sync();
}
