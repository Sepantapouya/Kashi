// دیوار کاشی: شمسه و چلیپا روی canvas، با همان هندسهٔ لوگوی کاشی.
// رنگ‌ها از متغیرهای تم خوانده می‌شوند، پس با رنگ برند و تم تیره یا روشن عوض می‌شوند.
// حرکت فقط در پاسخ به چیزی است (دیده شدن، نشانگر، کلیک، تغییر رنگ)؛ وقتی چیزی تکان نمی‌خورد هیچ فریمی کشیده نمی‌شود.

type Rgb = [number, number, number];
interface Tile {
  x: number; y: number;
  star: boolean;
  path: Path2D; inner: Path2D;
  /** دو عدد ثابت تصادفی: انتخاب رنگ و تفاوت دست‌ساز */
  r1: number; r2: number;
  /** کاشی گذاشته شده یا فقط خط طرحش پیداست */
  laid: boolean; line: number;
  outer: Rgb; heart: Rgb;
  nextOuter: Rgb; nextHeart: Rgb;
  /** شروع نشستن و برگشتن، بر حسب زمان performance */
  inAt: number; flipAt: number;
  glow: number;
}

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const IN_MS = 620;
const FLIP_MS = 460;

const hash = (i: number, j: number, k: number) => {
  const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const outBack = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: Rgb, a = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${a})`;

/** ستارهٔ هشت‌پر با شعاع بیرونی r */
function starPath(r: number) {
  const p = new Path2D();
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const d = k % 2 ? r * 0.7654 : r;
    p[k ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d);
  }
  p.closePath();
  return p;
}
/** چلیپا: فضای خالی بین چهار شمسه، پس لبه‌ها دقیق روی هم می‌نشینند */
function crossPath(s: number, k: number) {
  const h = s / 2;
  const p = new Path2D();
  const corners: [number, number, number][] = [[-h, -h, 0], [h, -h, 90], [h, h, 180], [-h, h, 270]];
  let first = true;
  for (const [cx, cy, from] of corners) {
    // از نوک بالای هر گوشه تا نوک بعدی، روی محیط همان شمسه
    for (let n = 4; n >= 0; n--) {
      const a = ((from + n * 22.5) * Math.PI) / 180;
      const d = n % 2 ? h * 0.7654 : h;
      p[first ? "moveTo" : "lineTo"]((cx + Math.cos(a) * d) * k, (cy + Math.sin(a) * d) * k);
      first = false;
    }
  }
  p.closePath();
  return p;
}

export function glazeWall(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const mode = canvas.dataset.wall ?? "hero";
  let W = 0, H = 0, s = 0;
  let tiles: Tile[] = [];
  const rtl = getComputedStyle(canvas).direction === "rtl";
  let raf = 0, last = 0;
  let started = false;
  let px = -1e4, py = -1e4;
  let line: Rgb = [128, 128, 128], lineA = 0.2, sheen = 0.16;

  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const color = (name: string): Rgb => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#0b8077";
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  };

  let palette: { stars: [number, Rgb, Rgb][]; crosses: [number, Rgb, Rgb][] };
  function readPalette() {
    const light = document.documentElement.dataset.theme === "light";
    const c = (n: string) => color(`--k-${n}`);
    const brand = c("brand-600"), lapis = c("lajvard-600");
    // اگر برند خودش لاجوردی یا زعفرانی است، رنگ همراه عوض می‌شود تا دیوار یک‌دست نشود
    const near = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 90;
    const second = near(brand, lapis) ? "firoozeh" : "lajvard";
    const third = near(brand, c("zafaran-600")) ? "lajvard" : "zafaran";
    line = c(light ? "brand-800" : "brand-300");
    lineA = light ? 0.2 : 0.17;
    sheen = light ? 0.3 : 0.16;
    palette = light
      ? {
          stars: [[0.5, c("brand-600"), c("brand-100")], [0.74, c("brand-400"), c("brand-50")], [0.93, c(`${second}-600`), c(`${second}-100`)], [1, c(`${third}-500`), c(`${third}-50`)]],
          crosses: [[0.62, c("brand-50"), c("brand-200")], [0.86, c("brand-100"), c("brand-300")], [1, c(`${second}-100`), c(`${second}-300`)]],
        }
      : {
          stars: [[0.46, c("brand-700"), c("brand-300")], [0.7, c("brand-600"), c("brand-200")], [0.92, c(`${second}-700`), c(`${second}-300`)], [1, c(`${third}-500`), c(`${third}-100`)]],
          crosses: [[0.6, c("brand-950"), c("brand-800")], [0.84, c("brand-900"), c("brand-700")], [1, c(`${second}-950`), c(`${second}-800`)]],
        };
  }
  const pick = (t: Tile): [Rgb, Rgb] => {
    const row = (t.star ? palette.stars : palette.crosses).find((p) => t.r1 <= p[0])!;
    // هر کاشی کمی روشن‌تر یا تیره‌تر، مثل لعاب دست‌ساز
    const v = (t.r2 - 0.5) * 0.16;
    const to: Rgb = v > 0 ? [255, 255, 255] : [0, 0, 0];
    return [mix(row[1], to, Math.abs(v)), row[2]];
  };

  /** کجا کاشی هست: سمت متن خالی می‌ماند و لبه تکه‌تکه تمام می‌شود، مثل دیواری که هنوز چیده می‌شود */
  function presence(x: number, y: number) {
    if (mode === "frame" || mode === "band") return 1;
    // ۴۰۴: وسط دیوار خالی است، جای همان کاشی گم‌شده
    if (mode === "gap") return smooth(0.85, 1.3, Math.hypot((x - W / 2) / Math.min(W * 0.42, 440), (y - H / 2) / (H * 0.4)));
    if (mode === "head") {
      const e = rtl ? 1 - x / W : x / W;
      return smooth(0.08, 0.8, e) * (1 - smooth(0.5, 0.98, y / H));
    }
    if (W < 1024) return 1 - smooth(0.5, 0.95, y / H);
    const u = rtl ? 1 - x / W : x / W;
    return smooth(0.45, 0.7, u) * (1 - smooth(0.66, 0.98, y / H));
  }

  function build() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    s = Number(canvas.dataset.tile) || Math.round(Math.min(112, Math.max(58, W / 13)));
    const gap = Math.max(1.2, s * 0.022);
    const star = starPath(s / 2 - gap), heart = starPath(s * 0.19);
    const cross = crossPath(s, 1 - (gap * 2.6) / s), crossHeart = starPath(s * 0.105);
    const ox = (W % s) / 2, oy = mode === "band" ? H / 2 : mode === "frame" ? (H % s) / 2 : s * 0.12;
    tiles = [];
    for (let j = -1; j <= H / s + 1; j++) for (let i = -1; i <= W / s + 1; i++) for (const isStar of [true, false]) {
      const x = ox + i * s + (isStar ? 0 : s / 2), y = oy + j * s + (isStar ? 0 : s / 2);
      if (x < -s || x > W + s || y < -s || y > H + s) continue;
      const k = isStar ? 1 : 2, p = presence(x, y);
      const t = {
        x, y, star: isStar, path: isStar ? star : cross, inner: isStar ? heart : crossHeart,
        r1: hash(i, j, k), r2: hash(i, j, k + 5), laid: hash(i, j, k + 9) < p * 1.08 - 0.04,
        line: Math.min(1, p * 2.4), inAt: 0, flipAt: 0, glow: 0,
      } as Tile;
      if (p < 0.01) continue;
      [t.outer, t.heart] = pick(t); t.nextOuter = t.outer; t.nextHeart = t.heart;
      tiles.push(t);
    }
  }

  function draw(now: number) {
    raf = 0;
    const dt = Math.min(50, now - last || 16); last = now;
    ctx!.clearRect(0, 0, W, H);
    let busy = false;
    const R = s * 2.1;
    for (const t of tiles) {
      // خط طرح زیر کاشی‌ها
      if (!t.laid || now < t.inAt + IN_MS * 0.5) {
        ctx!.save(); ctx!.translate(t.x, t.y);
        ctx!.strokeStyle = css(line, lineA * t.line); ctx!.lineWidth = 1;
        ctx!.stroke(t.path); ctx!.restore();
      }
      if (!t.laid) continue;
      const p = calm.matches ? 1 : (now - t.inAt) / IN_MS;
      if (p < 1) busy = true;
      if (p <= 0) continue;
      const near = Math.max(0, 1 - Math.hypot(t.x - px, t.y - py) / R);
      const speed = near > t.glow ? 0.018 : 0.0028; // روشن شدن سریع، خاموش شدن آرام: رد نشانگر می‌ماند
      const g = t.glow + (near - t.glow) * Math.min(1, dt * speed);
      if (Math.abs(g - near) > 0.004) busy = true;
      t.glow = g < 0.004 ? 0 : g;

      let sx = 1, outer = t.outer, heart = t.heart;
      if (t.flipAt) {
        const f = (now - t.flipAt) / FLIP_MS;
        if (f >= 1) { t.outer = outer = t.nextOuter; t.heart = heart = t.nextHeart; t.flipAt = 0; }
        else {
          busy = true;
          if (f > 0) { sx = Math.abs(Math.cos(Math.PI * f)); if (f > 0.5) { outer = t.nextOuter; heart = t.nextHeart; } }
        }
      }
      const e = p >= 1 ? 1 : outBack(p);
      const k = Math.max(0, e) * (1 + t.glow * 0.035);
      ctx!.save();
      ctx!.translate(t.x, t.y);
      if (p < 1) { ctx!.globalAlpha = Math.min(1, p * 2.5); ctx!.rotate((1 - p) * (1 - p) * 0.7); }
      ctx!.scale(k * Math.max(0.02, sx), k);
      ctx!.fillStyle = css(mix(outer, [255, 255, 255], t.glow * (t.star ? 0.26 : 0.14)));
      ctx!.fill(t.path);
      // برق لعاب: لبهٔ روشن
      ctx!.strokeStyle = css([255, 255, 255], sheen * (0.5 + t.r2 * 0.6) + t.glow * 0.3);
      ctx!.lineWidth = 1; ctx!.stroke(t.path);
      ctx!.rotate(t.glow * (t.star ? 0.785 : 0));
      ctx!.fillStyle = css(mix(heart, [255, 255, 255], t.glow * 0.45));
      ctx!.fill(t.inner);
      ctx!.restore();
    }
    if (busy) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };

  /** چیدن از یک نقطه به بیرون */
  function lay(x: number, y: number) {
    const now = performance.now();
    for (const t of tiles) t.inAt = calm.matches ? 0 : now + Math.hypot(t.x - x, t.y - y) * 0.85 + t.r2 * 160;
    started = true; wake();
  }
  /** موج رنگ تازه از یک نقطه */
  function glaze(x: number, y: number, reshuffle = false) {
    const now = performance.now();
    for (const t of tiles) {
      if (reshuffle) t.r1 = Math.random();
      const [o, h] = pick(t);
      if (calm.matches) { t.outer = t.nextOuter = o; t.heart = t.nextHeart = h; continue; }
      if (t.flipAt) { t.outer = t.nextOuter; t.heart = t.nextHeart; }
      t.nextOuter = o; t.nextHeart = h;
      t.flipAt = now + Math.hypot(t.x - x, t.y - y) * 0.75;
    }
    wake();
  }

  readPalette(); build();
  // کنار متن شروع می‌شود و به لبهٔ صفحه می‌رسد
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    lay(W / 2, mode === "frame" ? H / 2 : H * 0.35);
  }, { threshold: 0.05 }).observe(canvas);

  let size = `${W}x${H}`;
  new ResizeObserver(() => {
    const next = `${canvas.clientWidth}x${canvas.clientHeight}`;
    if (next === size) return;
    size = next; build();
    if (started) { cancelAnimationFrame(raf); raf = 0; draw(performance.now()); }
  }).observe(canvas);

  const area = canvas.closest<HTMLElement>("[data-wall-area]") ?? canvas.parentElement!;
  if (matchMedia("(pointer: fine)").matches && !calm.matches) {
    area.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      if (started && py < H + s) wake();
    }, { passive: true });
    area.addEventListener("pointerleave", () => { px = py = -1e4; wake(); });
  }
  area.addEventListener("click", (e) => {
    // کلیک روی خود دیوار؛ دکمه، پیوند و متن کار خودشان را می‌کنند
    if ((e.target as HTMLElement).closest("a, button, input, [data-wall-skip]")) return;
    const r = canvas.getBoundingClientRect();
    glaze(e.clientX - r.left, e.clientY - r.top, true);
  });

  const recolor = (e?: Event) => {
    readPalette();
    const at = (e as CustomEvent | undefined)?.detail as { x: number; y: number } | undefined;
    const r = canvas.getBoundingClientRect();
    glaze(at ? at.x - r.left : W / 2, at ? at.y - r.top : 0);
  };
  document.addEventListener("kashi:brand", recolor);
  new MutationObserver(() => recolor()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
