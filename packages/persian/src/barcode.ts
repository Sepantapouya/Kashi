import { toEnDigits } from "./digits.js";

/** قالب‌هایی که ساخته می‌شوند. «ean13» کد کالای فروشگاهی است و «code128» هر متن لاتین، مثل شمارهٔ مرسوله. */
export type BarcodeFormat = "ean13" | "ean8" | "code128";
export interface Barcode {
  format: BarcodeFormat;
  /** نوشتهٔ زیر خط‌ها؛ برای EAN با رقم کنترل */
  text: string;
  /** پهنای خط و فاصله یکی در میان، از خط سیاه */
  widths: number[];
  /** مجموع پهناها، بدون حاشیهٔ سفید */
  modules: number;
}

const L = ["3211", "2221", "2122", "1411", "1132", "1231", "1114", "1312", "1213", "3112"].map((s) => [...s].map(Number));
/** شش رقم چپ EAN-13 با الگوی عادی (0) یا برعکس (1)؛ همین چینش رقم اول را می‌گوید */
const PARITY = ["000000", "001011", "001101", "001110", "010011", "011001", "011100", "010101", "010110", "011010"];
const C128 = ("212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232")
  .match(/.{6}/g)!.map((s) => [...s].map(Number));
const STOP = [2, 3, 3, 1, 1, 1, 2];

/** رقم کنترل EAN و UPC: وزن ۳ برای رقم کنار رقم کنترل */
export function eanCheckDigit(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) sum += Number(digits[digits.length - 1 - i]) * (i % 2 ? 1 : 3);
  return (10 - (sum % 10)) % 10;
}

function ean(d: string): number[] {
  const half = d.length === 13 ? 6 : 4, left = d.length === 13 ? d.slice(1, 7) : d.slice(0, 4), right = d.slice(-half);
  const parity = d.length === 13 ? PARITY[Number(d[0])] : "0000", out = [1, 1, 1];
  [...left].forEach((c, i) => out.push(...(parity[i] === "1" ? [...L[Number(c)]].reverse() : L[Number(c)])));
  out.push(1, 1, 1, 1, 1);
  for (const c of right) out.push(...L[Number(c)]);
  out.push(1, 1, 1);
  return out;
}

/** کدهای Code 128؛ رقم‌های پشت سر هم دوتادوتا (مجموعهٔ C) فشرده می‌شوند */
function code128(s: string): number[] {
  const codes: number[] = [];
  let set = "", i = 0;
  const digits = (from: number) => { let n = 0; while (/\d/.test(s[from + n] ?? "")) n++; return n; };
  const use = (next: "A" | "B" | "C") => { if (set === next) return; codes.push(set ? { A: 101, B: 100, C: 99 }[next] : { A: 103, B: 104, C: 105 }[next]); set = next; };
  while (i < s.length) {
    const n = digits(i);
    // رفتن به C دو نشانه هزینه دارد؛ در میانهٔ متن از ۶ رقم و در دو سر از ۴ رقم می‌ارزد
    if (set === "C" ? n >= 2 : n >= 4 && (i === 0 || i + n === s.length || n >= 6) || (n === 2 && s.length === 2)) {
      if (set !== "C" && n % 2) { use(set === "A" ? "A" : "B"); codes.push(s.charCodeAt(i++) - 32); }
      use("C");
      codes.push(Number(s.slice(i, i + 2)));
      i += 2;
      continue;
    }
    const c = s.charCodeAt(i++);
    use(c < 32 ? "A" : c > 95 ? "B" : set === "A" ? "A" : "B");
    codes.push(c < 32 ? c + 64 : c - 32);
  }
  codes.push(codes.reduce((sum, c, k) => sum + c * (k || 1), 0) % 103);
  return [...codes.flatMap((c) => C128[c]), ...STOP];
}

/**
 * بارکد یک مقدار، یا null اگر در این قالب جا نشود. ارقام فارسی لاتین می‌شوند.
 * برای EAN بدون رقم کنترل (۱۲ یا ۷ رقم) رقم کنترل اضافه می‌شود؛ رقم کنترل غلط null است.
 */
export function encodeBarcode(value: string | number, format: BarcodeFormat = "code128"): Barcode | null {
  const s = toEnDigits(String(value ?? "")).trim();
  let widths: number[], text = s;
  if (format === "code128") {
    // Code 128 همهٔ ۱۲۸ نویسهٔ ASCII را می‌پذیرد
    if (!s || s.length > 80 || !/^[\x00-\x7f]+$/.test(s)) return null;
    widths = code128(s);
  } else {
    const len = format === "ean13" ? 13 : 8;
    text = s.replace(/[\s-]/g, "");
    if (!/^\d+$/.test(text) || (text.length !== len && text.length !== len - 1)) return null;
    if (text.length === len - 1) text += eanCheckDigit(text);
    else if (eanCheckDigit(text.slice(0, -1)) !== Number(text[len - 1])) return null;
    widths = ean(text);
  }
  return { format, text, widths, modules: widths.reduce((a, b) => a + b, 0) };
}

// ---------------------------------------------------------------- خواندن

export interface BarcodeHit { format: BarcodeFormat; value: string }
/** پیکسل‌های RGBA، همان ImageData بوم */
export interface BarcodePixels { data: Uint8ClampedArray | Uint8Array; width: number; height: number }

/** فاصلهٔ پهناهای دیده‌شده از یک الگو، به نسبت کل؛ کمتر یعنی شبیه‌تر */
function distance(w: number[], at: number, pattern: readonly number[], modules: number): number {
  let total = 0, off = 0, worst = 0;
  for (let i = 0; i < pattern.length; i++) total += w[at + i];
  const unit = total / modules;
  for (let i = 0; i < pattern.length; i++) { const e = Math.abs(w[at + i] / unit - pattern[i]); off += e; if (e > worst) worst = e; }
  return worst > 0.9 ? Infinity : off / modules;
}
const near = (x: number, unit: number, n = 1) => Math.abs(x / unit - n) < 0.65;

function readEan(w: number[], i: number, half: 6 | 4): string | null {
  const count = half * 8 + 11, modules = half * 14 + 11;
  if (i + count > w.length) return null;
  let total = 0;
  for (let k = 0; k < count; k++) total += w[i + k];
  const unit = total / modules, mid = i + 3 + half * 4;
  for (const k of [i, i + 1, i + 2, mid, mid + 1, mid + 2, mid + 3, mid + 4, i + count - 3, i + count - 2, i + count - 1]) if (!near(w[k], unit)) return null;
  // حاشیهٔ سفید دو طرف؛ بدون آن تکه‌ای از یک بارکد بلندتر هم EAN-8 خوانده می‌شد
  if ((i > 0 && w[i - 1] < unit * 4) || (i + count < w.length && w[i + count] < unit * 4)) return null;
  let digits = "", parity = "";
  for (let k = 0; k < half * 2; k++) {
    const right = k >= half, at = i + 3 + k * 4 + (right ? 5 : 0);
    let best = Infinity, digit = 0, g = "0";
    for (let d = 0; d < 10; d++) {
      const a = distance(w, at, L[d], 7);
      if (a < best) { best = a; digit = d; g = "0"; }
      if (right || half === 4) continue;
      const b = distance(w, at, [...L[d]].reverse(), 7);
      if (b < best) { best = b; digit = d; g = "1"; }
    }
    if (best > 0.24) return null;
    digits += digit;
    if (!right) parity += g;
  }
  if (half === 6) { const first = PARITY.indexOf(parity); if (first < 0) return null; digits = first + digits; }
  return eanCheckDigit(digits.slice(0, -1)) === Number(digits[digits.length - 1]) ? digits : null;
}

function read128(w: number[], i: number): string | null {
  const symbol = (at: number, from = 0, to = 106) => {
    let best = 0.25, code = -1;
    for (let c = from; c < to; c++) { const d = distance(w, at, C128[c], 11); if (d < best) { best = d; code = c; } }
    return code;
  };
  if (i + 19 > w.length) return null;
  const start = symbol(i, 103, 106);
  if (start < 0) return null;
  const unit = (w[i] + w[i + 1] + w[i + 2] + w[i + 3] + w[i + 4] + w[i + 5]) / 11;
  if (i > 0 && w[i - 1] < unit * 5) return null;
  const codes = [start];
  for (let at = i + 6; ; at += 6) {
    if (at + 7 > w.length) return null;
    if (codes.length > 2 && distance(w, at, STOP, 13) < 0.2) break;
    const c = symbol(at, 0, 103);
    if (c < 0 || codes.length > 90) return null;
    codes.push(c);
  }
  const check = codes.pop()!;
  if (codes.reduce((s, c, k) => s + c * (k || 1), 0) % 103 !== check) return null;
  let set = "ABC"[start - 103], shift = "", out = "";
  for (const c of codes.slice(1)) {
    const now = shift || set;
    shift = "";
    if (now === "C") { if (c < 100) out += String(c).padStart(2, "0"); else if (c === 100) set = "B"; else if (c === 101) set = "A"; continue; }
    if (c < 96) out += now === "A" && c >= 64 ? String.fromCharCode(c - 64) : String.fromCharCode(c + 32);
    else if (c === 98) shift = now === "A" ? "B" : "A";
    else if (c === 99) set = "C";
    else if (c === 100 && now === "A") set = "B";
    else if (c === 101 && now === "B") set = "A";
  }
  return out || null;
}

/** پهنای خط‌های یک سطر روشنایی؛ آستانه از کمینه و بیشینهٔ همسایگی حساب می‌شود تا سایه و نور ناهموار کار را خراب نکند */
function lineWidths(lum: Float32Array, n: number): number[] {
  const R = Math.max(12, Math.round(n / 24)), B = 8, blocks = Math.ceil(n / B), lo = new Float32Array(blocks).fill(255), hi = new Float32Array(blocks);
  for (let x = 0; x < n; x++) { const b = (x / B) | 0; if (lum[x] < lo[b]) lo[b] = lum[x]; if (lum[x] > hi[b]) hi[b] = lum[x]; }
  const reach = Math.ceil(R / B), mid = new Float32Array(blocks), flat = new Uint8Array(blocks);
  for (let b = 0; b < blocks; b++) {
    let a = 255, z = 0;
    for (let k = Math.max(0, b - reach); k <= Math.min(blocks - 1, b + reach); k++) { if (lo[k] < a) a = lo[k]; if (hi[k] > z) z = hi[k]; }
    mid[b] = (a + z) / 2;
    flat[b] = z - a < 24 ? 1 : 0;
  }
  const out: number[] = [];
  // جای لبه میان دو پیکسل درون‌یابی می‌شود؛ با خط‌های یک‌ونیم پیکسلی دقت را دو برابر می‌کند
  let dark = false, from = 0, prev = lum[0] - mid[0];
  for (let x = 1; x < n; x++) {
    const b = (x / B) | 0, d = flat[b] ? 1 : lum[x] - mid[b], now = d < 0;
    if (now !== dark) {
      const edge = x - (prev === d ? 0 : Math.min(1, Math.abs(d) / (Math.abs(d) + Math.abs(prev))));
      if (dark || out.length || edge > 0) out.push(edge - from);
      from = edge; dark = now;
    }
    prev = d;
  }
  out.push(n - from);
  return out;
}

/** یک سطر را از دو سو می‌خواند؛ خانه‌های فرد خط سیاه‌اند */
function readLine(widths: number[], formats: ReadonlySet<string>): BarcodeHit | null {
  for (const w of [widths, widths.length % 2 ? [...widths].reverse() : [...widths, 0].reverse()]) {
    for (let i = 1; i < w.length - 20; i += 2) {
      if (formats.has("ean13") && near(w[i + 1], w[i]) && near(w[i + 2], w[i])) { const v = readEan(w, i, 6); if (v) return { format: "ean13", value: v }; }
      if (formats.has("code128")) { const v = read128(w, i); if (v) return { format: "code128", value: v }; }
      if (formats.has("ean8") && near(w[i + 1], w[i]) && near(w[i + 2], w[i])) { const v = readEan(w, i, 4); if (v) return { format: "ean8", value: v }; }
    }
  }
  return null;
}

/**
 * بارکد خطی را از پیکسل‌های یک عکس می‌خواند، افقی یا عمودی و از هر دو سو؛ رقم کنترل همیشه سنجیده می‌شود.
 * پشتیبان مرورگرهایی است که BarcodeDetector ندارند (Safari و Firefox). کد QR را نمی‌خواند.
 */
export function decodeBarcode({ data, width, height }: BarcodePixels, formats: readonly string[] = ["ean13", "ean8", "code128"]): BarcodeHit | null {
  const want = new Set(formats), LINES = 25;
  for (const vertical of [false, true]) {
    const n = vertical ? height : width, m = vertical ? width : height;
    if (n < 60) continue;
    const lum = new Float32Array(n), band = Math.max(1, Math.min(3, Math.floor(m / 200)));
    for (let k = 0; k < LINES; k++) {
      // از وسط به دو سو؛ بارکد معمولاً وسط کادر است
      const at = Math.round((m / 2) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (m / (LINES + 1)));
      if (at < 0 || at >= m) continue;
      lum.fill(0);
      let used = 0;
      for (let j = 0; j < band && at + j < m; j++, used++) for (let x = 0; x < n; x++) {
        const p = (vertical ? x * width + at + j : (at + j) * width + x) * 4;
        lum[x] += data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
      }
      if (used > 1) for (let x = 0; x < n; x++) lum[x] /= used;
      const hit = readLine(lineWidths(lum, n), want);
      if (hit) return hit;
    }
  }
  return null;
}

// ---------------------------------------------------------------- چیدمان و SVG

export interface BarcodeLayout {
  /** پهنای کل با حاشیهٔ سفید لازم در دو طرف، به واحد خط باریک */
  width: number;
  /** خط‌های سیاه؛ خط‌های نگهبان EAN بلندترند (tall) */
  bars: { x: number; w: number; tall: boolean }[];
  /** نوشته‌های زیر خط‌ها با وسط و پهنایشان */
  texts: { x: number; w: number; text: string }[];
}

/** جای خط‌ها و نوشته‌ها؛ حاشیهٔ سفید دو طرف بخشی از استاندارد است و بدون آن اسکنر نمی‌خواند */
export function barcodeLayout({ format, text, widths, modules }: Barcode): BarcodeLayout {
  const left = format === "ean13" ? 11 : format === "ean8" ? 7 : 10, right = format === "code128" ? 10 : 7;
  const half = format === "ean13" ? 42 : 28, bars: BarcodeLayout["bars"] = [];
  let x = 0;
  widths.forEach((w, i) => {
    if (i % 2 === 0) bars.push({ x: left + x, w, tall: format !== "code128" && (x < 3 || (x >= 3 + half && x < 8 + half) || x >= modules - 3) });
    x += w;
  });
  const part = (from: number, s: string) => ({ x: left + from + half / 2, w: half, text: s });
  const texts = format === "code128" ? [{ x: left + modules / 2, w: modules, text }]
    : format === "ean13" ? [{ x: 5, w: 8, text: text[0] }, part(3, text.slice(1, 7)), part(8 + half, text.slice(7))]
    : [part(3, text.slice(0, 4)), part(8 + half, text.slice(4))];
  return { width: left + modules + right, bars, texts };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export interface BarcodeSvgOptions {
  format?: BarcodeFormat;
  /** پهنای باریک‌ترین خط به پیکسل @default 2 */
  moduleWidth?: number;
  /** بلندی خط‌ها به پیکسل @default 64 */
  height?: number;
  /** نوشتهٔ زیر خط‌ها @default true */
  showText?: boolean;
  /** نام برای صفحه‌خوان */
  label?: string;
}
/** بارکد به شکل متن SVG، برای چاپ برچسب یا ذخیرهٔ فایل؛ مقدار نامعتبر null */
export function barcodeSvg(value: string | number, { format = "code128", moduleWidth = 2, height = 64, showText = true, label }: BarcodeSvgOptions = {}): string | null {
  const code = encodeBarcode(value, format);
  if (!code) return null;
  const { width, bars, texts } = barcodeLayout(code), h = height / moduleWidth, foot = showText ? 10 : 0, total = h + foot;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${total}" width="${width * moduleWidth}" height="${total * moduleWidth}" role="img" aria-label="${esc(label ?? code.text)}" direction="ltr">`
    + `<rect class="k-barcode__bg" width="${width}" height="${total}" fill="#fff"/><path class="k-barcode__bars" fill="#0d0e11" shape-rendering="crispEdges" d="${bars.map((b) => `M${b.x} 0h${b.w}v${h + (b.tall && showText ? 5 : 0)}h-${b.w}z`).join("")}"/>`
    + (showText ? texts.map((t) => `<text class="k-barcode__text" x="${t.x}" y="${h + 8.5}" font-size="8.5" font-family="ui-monospace, Menlo, Consolas, monospace" fill="#0d0e11" text-anchor="middle"${t.text.length > 1 ? ` textLength="${Math.min(t.w - 4, t.text.length * 6.4).toFixed(1)}" lengthAdjust="spacing"` : ""}>${esc(t.text)}</text>`).join("") : "") + "</svg>";
}
