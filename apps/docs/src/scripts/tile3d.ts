// صحنهٔ سه‌بعدی دیزاین اتمیک: کاشی‌های برجسته (منشور شمسه و چلیپا) که از یک اتم تا یک صفحه به هم می‌چسبند.
// بدون کتابخانه: پرتاب نقطه‌ها روی canvas دوبعدی و مرتب کردن از دور به نزدیک. tilesAt و drawScene تابع خالص زمان‌اند.

export type Rgb = [number, number, number];
export type Step = 0 | 1 | 2 | 3 | 4; // اتم، مولکول، ارگانیسم، قالب، صفحه
export interface Cam { yaw: number; pitch: number; zoom: number }
export interface Palette { hues: { top: Rgb; heart: Rgb }[]; line: Rgb; shadow: number }
interface Pose { x: number; y: number; z: number; s: number; wire: number; hue: number }
interface Tile extends Pose { star: boolean; tilt: number; turn: number }

const COLS = 5, ROWS = 4;
const rnd = (i: number, k: number) => { const n = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return n - Math.floor(n); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

const CELLS = [
  ...Array.from({ length: COLS * ROWS }, (_, n) => ({ star: true, i: n % COLS, j: Math.floor(n / COLS) })),
  ...Array.from({ length: (COLS - 1) * (ROWS - 1) }, (_, n) => ({ star: false, i: (n % (COLS - 1)) + 0.5, j: Math.floor(n / (COLS - 1)) + 0.5 })),
];
// رنگ‌ها: ۰ فیروزه، ۱ لاجورد، ۲ زعفران، ۳ پسته، ۴ فیروزهٔ تیره برای چلیپا، ۵ لاجورد تیره
const POSES: Pose[][] = ([0, 1, 2, 3, 4] as Step[]).map((step) => CELLS.map(({ star, i, j }, n) => {
  const on = step === 0 ? i === 2 && j === 1
    : step === 1 ? (star ? [[2, 1], [1, 1], [2, 2]].some(([a, b]) => a === i && b === j) : i === 1.5 && j === 1.5)
    : step === 2 ? i >= 1 && i <= 3 && j <= 2
    : true;
  const [ox, oy] = [[2, 1], [1.5, 1.5], [2, 1], [2, 1.5], [2, 1.5]][step];
  if (!on) {
    const a = rnd(n, 1) * Math.PI * 2, d = 4.5 + rnd(n, 2) * 2.5;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, z: 2 + rnd(n, 3) * 2.5, s: 0, wire: 0, hue: star ? 0 : 4 };
  }
  const cta = star && i === 3 && j === 3, head = star && j === 0, side = star && i === 4 && j > 0;
  const r = rnd(n, 4);
  const hue = step === 4 ? (cta ? 2 : head ? 1 : side ? 3 : star ? 0 : j < 1 ? 5 : 4)
    : step === 2 ? (star ? (r > 0.72 ? 2 : r > 0.45 ? 1 : 0) : 4)
    : step === 1 ? (star ? (i === 1 ? 1 : 0) : 4) : star ? 0 : 4;
  return { x: i - ox, y: j - oy, z: step === 4 ? (cta ? 0.55 : head ? 0.26 : 0) : 0, s: 1, wire: step === 3 ? 1 : 0, hue };
}));
export const CAMS: Cam[] = [
  { yaw: -0.5, pitch: 0.82, zoom: 0.5 }, { yaw: -0.62, pitch: 0.9, zoom: 0.36 }, { yaw: -0.68, pitch: 0.92, zoom: 0.275 },
  { yaw: -0.3, pitch: 0.62, zoom: 0.225 }, { yaw: -0.55, pitch: 0.86, zoom: 0.21 },
];

export const MOVE = 1.5; // ثانیه تا نشستن همهٔ کاشی‌ها
const settle = (p: number) => { const q = p - 1; return 1 + 1.7 * q * q * q + 0.7 * q * q; };
const smooth = (p: number) => p * p * (3 - 2 * p);

/** جای همهٔ کاشی‌ها t ثانیه بعد از شروع رفتن از یک لایه به لایهٔ بعد */
export function tilesAt(from: Step, to: Step, t: number): Tile[] {
  return CELLS.map((c, n) => {
    const a = POSES[from][n], b = POSES[to][n];
    const p = clamp((t - Math.hypot(b.x, b.y) * 0.09 - rnd(n, 7) * 0.16) / 0.95);
    const e = p >= 1 ? 1 : settle(p), away = 1 - smooth(p);
    const fresh = b.s > a.s, gone = b.s < a.s;
    const lift = Math.sin(Math.PI * p) * (fresh || gone ? 0.5 : 0.22 * (from === to ? 0 : 1));
    return {
      star: c.star, x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e) + lift,
      s: Math.max(0, fresh ? smooth(clamp(p * 1.8)) : gone ? 1 - smooth(p) : 1) * (a.s || b.s ? 1 : 0),
      wire: lerp(a.wire, b.wire, smooth(p)), hue: p < 0.5 ? a.hue : b.hue,
      tilt: fresh ? away * (rnd(n, 5) - 0.5) * 4 : gone ? smooth(p) * (rnd(n, 5) - 0.5) * 3 : 0,
      turn: fresh ? away * (rnd(n, 6) - 0.5) * 4 : 0,
    };
  });
}
export const camAt = (from: Step, to: Step, t: number): Cam => {
  const p = smooth(clamp(t / 1.25)), a = CAMS[from], b = CAMS[to];
  return { yaw: lerp(a.yaw, b.yaw, p), pitch: lerp(a.pitch, b.pitch, p), zoom: lerp(a.zoom, b.zoom, p) };
};

const ring = (r: number): [number, number][] => Array.from({ length: 16 }, (_, k) => { const a = (k * Math.PI) / 8, d = k % 2 ? r * 0.7654 : r; return [Math.cos(a) * d, Math.sin(a) * d]; });
const STAR = ring(0.478), HEART = ring(0.185), MINI = ring(0.1);
const CROSS: [number, number][] = ([[-0.5, -0.5, 0], [0.5, -0.5, 90], [0.5, 0.5, 180], [-0.5, 0.5, 270]] as const).flatMap(([cx, cy, from]) =>
  [4, 3, 2, 1, 0].map((n): [number, number] => { const a = ((from + n * 22.5) * Math.PI) / 180, d = (n % 2 ? 0.7654 : 1) * 0.5; return [(cx + Math.cos(a) * d) * 0.93, (cy + Math.sin(a) * d) * 0.93]; }));
const THICK = 0.2, RISE = 0.07;

const css = (c: Rgb, k = 1, a = 1) => { const f = (v: number) => Math.round(k <= 1 ? v * k : lerp(v, 255, k - 1)); return `rgb(${f(c[0])} ${f(c[1])} ${f(c[2])} / ${a})`; };

export function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, tiles: Tile[], cam: Cam, pal: Palette, center: [number, number] = [0.5, 0.52]) {
  const unit = Math.min(W * 0.66, H) * cam.zoom, F = 9;
  const [sy, cy, sp, cp] = [Math.sin(cam.yaw), Math.cos(cam.yaw), Math.sin(cam.pitch), Math.cos(cam.pitch)];
  const project = (x: number, y: number, z: number): [number, number, number] => {
    const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
    const d = y1 * sp + z * cp, k = (F / (F - d)) * unit;
    return [W * center[0] + x1 * k, H * center[1] + (y1 * cp - z * sp) * k, d];
  };
  const trace = (p: [number, number, number][]) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };

  const place = (t: Tile) => {
    const [st, ct, sr, cr] = [Math.sin(t.tilt), Math.cos(t.tilt), Math.sin(t.turn), Math.cos(t.turn)];
    return (px: number, py: number, pz: number): [number, number, number] => {
      const x = (px * cr - py * sr) * t.s, y0 = (px * sr + py * cr) * t.s, z0 = pz * t.s;
      return project(t.x + x, t.y + y0 * ct - z0 * st, t.z + y0 * st + z0 * ct);
    };
  };
  const seen = tiles.filter((t) => t.s > 0.01);
  // سایه روی زمین
  ctx.lineJoin = "round";
  for (const t of seen) if (t.wire < 0.9) {
    const o = 0.1 + Math.max(0, t.z) * 0.35, g = 1 + Math.max(0, t.z) * 0.1;
    trace((t.star ? STAR : CROSS).map(([x, y]) => project(t.x + x * t.s * g + o, t.y + y * t.s * g + o * 1.2, -THICK)));
    ctx.fillStyle = `rgb(0 0 0 / ${(pal.shadow * (1 - t.wire)) / (1 + Math.max(0, t.z) * 1.4)})`;
    ctx.fill();
  }
  const prism = (at: ReturnType<typeof place>, shape: [number, number][], z0: number, z1: number, c: Rgb, wire: number, edge: number) => {
    const top = shape.map(([x, y]) => at(x, y, z1)), low = shape.map(([x, y]) => at(x, y, z0));
    const n = shape.length;
    if (wire < 0.98) {
      const sides = shape.map((_, i) => {
        const j = (i + 1) % n, q = [top[i], top[j], low[j], low[i]];
        const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
        return { q, area, d: q[0][2] + q[1][2], a: Math.atan2(shape[i][1] + shape[j][1], shape[i][0] + shape[j][0]) + cam.yaw };
      }).filter((s) => s.area < 0).sort((a, b) => a.d - b.d);
      for (const s of sides) {
        trace(s.q as [number, number, number][]);
        ctx.fillStyle = css(c, 0.42 + 0.26 * Math.max(0, Math.cos(s.a - 2.5)), 1 - wire);
        ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
      }
    }
    trace(top);
    if (wire < 0.98) {
      const [x0, y0] = top[10], [x1, y1] = top[2];
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, css(c, 1.2, 1 - wire)); g.addColorStop(0.55, css(c, 1, 1 - wire)); g.addColorStop(1, css(c, 0.86, 1 - wire));
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = `rgb(255 255 255 / ${edge * (1 - wire)})`; ctx.lineWidth = Math.max(1, unit * 0.008); ctx.stroke();
    }
    if (wire > 0.02) { ctx.strokeStyle = css(pal.line, 1, 0.75 * wire); ctx.lineWidth = Math.max(1, unit * 0.013); ctx.stroke(); }
  };
  const order = seen.map((t) => ({ t, d: project(t.x, t.y, t.z)[2] })).sort((a, b) => a.d - b.d);
  for (const { t } of order) {
    const at = place(t), h = pal.hues[t.hue];
    prism(at, t.star ? STAR : CROSS, -THICK, 0, h.top, t.wire, 0.38);
    if (t.wire < 0.98) prism(at, t.star ? HEART : MINI, 0, RISE, h.heart, t.wire, 0.5);
  }
}

/** صحنهٔ زندهٔ صفحه: با دیده شدن یک بار از اتم تا صفحه می‌رود؛ بعد با دکمه‌ها و کشیدن در اختیار کاربر است */
export function tileStage(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!, ctx = canvas.getContext("2d")!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-step]")], notes = [...root.querySelectorAll<HTMLElement>("[data-note]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let from: Step = 0, to: Step = 0, start = -1e9, raf = 0, timer = 0;
  let dy = 0, dp = 0, gy = 0, gp = 0, held = false, lx = 0, ly = 0;
  let pal: Palette;

  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const token = (name: string): Rgb => {
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(`--k-${name}`).trim() || "#0b8077"; probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  };
  const read = () => {
    const light = document.documentElement.dataset.theme === "light", h = (a: string, b: string) => ({ top: token(a), heart: token(b) });
    pal = { hues: [h("brand-500", "brand-100"), h("lajvard-500", "lajvard-200"), h("zafaran-500", "zafaran-100"), h("pesteh-500", "pesteh-100"), light ? h("brand-200", "brand-50") : h("brand-800", "brand-500"), light ? h("lajvard-200", "lajvard-50") : h("lajvard-800", "lajvard-500")], line: token(light ? "shab-500" : "shab-300"), shadow: light ? 0.13 : 0.42 };
  };
  const draw = () => {
    raf = 0;
    const dpr = Math.min(2, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const t = calm.matches ? 99 : (performance.now() - start) / 1000;
    dy += (gy - dy) * 0.14; dp += (gp - dp) * 0.14;
    const cam = camAt(from, to, t);
    drawScene(ctx, W, H, tilesAt(from, to, t), { ...cam, yaw: cam.yaw + dy, pitch: Math.min(1.3, Math.max(0.05, cam.pitch + dp)) }, pal);
    if (t < MOVE + 0.2 || Math.abs(gy - dy) + Math.abs(gp - dp) > 0.002) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const go = (step: Step) => {
    if (step !== to) { from = to; to = step; start = performance.now(); }
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === step)));
    notes.forEach((n, i) => (n.hidden = i !== step));
    wake();
  };
  const stop = () => { clearTimeout(timer); timer = 0; };
  buttons.forEach((b, i) => b.addEventListener("click", () => { stop(); go(i as Step); }));

  canvas.addEventListener("pointerdown", (e) => { held = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (held) { gy -= (e.clientX - lx) * 0.008; if (e.pointerType === "mouse") gp -= (e.clientY - ly) * 0.005; lx = e.clientX; ly = e.clientY; gp = Math.min(0.5, Math.max(-0.8, gp)); if (calm.matches) { dy = gy; dp = gp; } }
    else if (e.pointerType === "mouse" && !calm.matches && !timer) { const r = canvas.getBoundingClientRect(); gy = ((e.clientX - r.left) / r.width - 0.5) * -0.5; gp = ((e.clientY - r.top) / r.height - 0.5) * -0.25; }
    else return;
    wake();
  });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { held = false; });

  read(); draw();
  new ResizeObserver(wake).observe(canvas);
  new MutationObserver(() => { read(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (calm.matches) return;
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const next = () => { if (to < 4) { go((to + 1) as Step); timer = window.setTimeout(next, 2100); } else timer = 0; };
    timer = window.setTimeout(next, 900);
  }, { threshold: 0.6 }).observe(canvas);
}
