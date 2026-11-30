// کنتراست WCAG برای تم‌های کاشی، با هر رنگ برندی.
// همین قواعد را بیلد (contrast.mjs) برای رنگ پیش‌فرض و تم‌ساز سایت برای رنگ کاربر اجرا می‌کنند.
//   import { checkContrast, suggestBrand, brandHexScale } from "@kashi-ui/tokens";
import { palette, themes, contrastThemes } from "./tokens.js";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
// همان درصدهای brandScale در theme.js (اختلاط با سفید یا سیاه در oklch)
const MIX = { 50: 92, 100: 82, 200: 64, 300: 44, 400: 22, 500: 0, 600: -18, 700: -34, 800: -48, 900: -60, 950: -76 };

/* ---------- رنگ: sRGB ↔ OKLab ↔ OKLCH ---------- */
const hexToRgb = (h) => {
  const s = h.replace("#", "");
  const full = s.length === 3 ? [...s].map((c) => c + c).join("") : s;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) => "#" + rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("");
// آستانهٔ 0.03928 همان فرمول WCAG است که بیلد همیشه با آن سنجیده
const toLin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c) => {
  c = Math.min(1, Math.max(0, c));
  return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
};

function rgbToOklch(rgb) {
  const [r, g, b] = rgb.map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}

function oklchToRgb([L, C, H]) {
  const A = C * Math.cos(H), B = C * Math.sin(H);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(fromLin);
}

/**
 * color-mix(in oklch, color, white|black p%) مثل مرورگر: سفید و سیاه رنگ‌مایه ندارند،
 * پس رنگ‌مایه از خود رنگ می‌آید و روشنایی و غلظت خطی جابه‌جا می‌شوند.
 */
function mixOklch(lch, toWhite, w) {
  const [L, C, H] = lch;
  return [L * (1 - w) + (toWhite ? 1 : 0) * w, C * (1 - w), H];
}

/** طیف ۱۱ پله‌ای برند به hex، دقیقاً همان رنگ‌هایی که brandScale در CSS می‌سازد */
export function brandHexScale(color) {
  const lch = rgbToOklch(hexToRgb(color));
  return Object.fromEntries(
    STEPS.map((s) => {
      const m = MIX[s];
      return [s, m === 0 ? rgbToHex(hexToRgb(color)) : rgbToHex(oklchToRgb(mixOklch(lch, m > 0, Math.abs(m) / 100)))];
    }),
  );
}

/* ---------- کنتراست ---------- */
const lum = (rgb) => {
  const [r, g, b] = rgb.map(toLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** نسبت کنتراست WCAG دو رنگ hex یا RGB */
export function contrastRatio(a, b) {
  const [x, y] = [lum(typeof a === "string" ? hexToRgb(a) : a), lum(typeof b === "string" ? hexToRgb(b) : b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const over = (fg, a, bg) => fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));

/** مقدار یک توکن را به RGB تبدیل می‌کند؛ رنگ‌های شفاف روی backdrop ترکیب می‌شوند */
function resolve(theme, value, backdrop, scales) {
  let m;
  if (/^#[0-9a-f]{6}$/i.test(value)) return hexToRgb(value);
  if ((m = value.match(/^var\(--k-([a-z]+)-(\d+)\)$/))) return hexToRgb(scales[m[1]][m[2]]);
  if ((m = value.match(/^var\(--k-([a-z-]+)\)$/))) return resolve(theme, theme[m[1]], backdrop, scales);
  if ((m = value.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/))) return over([+m[1], +m[2], +m[3]], +m[4], backdrop);
  if ((m = value.match(/^color-mix\(in srgb, (var\([^)]+\)) ([\d.]+)%, transparent\)$/)))
    return over(resolve(theme, m[1], backdrop, scales), +m[2] / 100, backdrop);
  throw new Error(`cannot resolve ${value}`);
}

/** [متن، پس‌زمینه، حداقل نسبت] — ۴.۵ برای متن، ۳ برای اجزای رابط (WCAG 2.2 AA) */
export const CONTRAST_PAIRS = [
  ...["text-primary", "text-secondary", "text-tertiary", "text-brand", "text-error", "text-warning", "text-success", "text-info"]
    .flatMap((fg) => ["bg-primary", "bg-secondary", "bg-tertiary"].map((bg) => [fg, bg, 4.5])),
  ["text-on-brand", "bg-brand", 4.5],
  ["text-on-brand", "bg-brand-hover", 4.5],
  ["text-on-error", "bg-error", 4.5],
  ["text-on-error", "bg-error-hover", 4.5],
  ["border-input", "bg-elevated", 3],
  ["text-brand", "bg-brand-subtle", 4.5],
  ["text-error", "bg-error-subtle", 4.5],
  ["text-warning", "bg-warning-subtle", 4.5],
  ["text-success", "bg-success-subtle", 4.5],
  ["text-info", "bg-info-subtle", 4.5],
  ["text-primary", "bg-hover", 4.5],
  ["border-brand", "bg-primary", 3],
  ["border-input", "bg-primary", 3],
  ["border-input", "bg-secondary", 3],
  ["text-tertiary", "bg-elevated", 4.5],
  ["text-secondary", "bg-tertiary", 4.5],
  ["border-error", "bg-primary", 3],
];

/** کنتراست بالا: متن‌ها AAA (۷:۱)، حاشیهٔ کنترل‌ها ۴.۵:۱، حاشیه‌های تزئینی ۳:۱ */
export const HIGH_CONTRAST_PAIRS = [
  ...["text-primary", "text-secondary", "text-tertiary", "text-brand", "text-error", "text-warning", "text-success", "text-info"]
    .flatMap((fg) => ["bg-primary", "bg-secondary", "bg-tertiary", "bg-elevated"].map((bg) => [fg, bg, 7])),
  ...["text-brand", "text-error", "text-warning", "text-success", "text-info"].map((fg) => [fg, fg.replace("text-", "bg-") + "-subtle", 7]),
  ["text-quaternary", "bg-primary", 4.5],
  ["text-primary", "bg-hover", 7],
  ["text-primary", "bg-active", 7],
  ["text-on-brand", "bg-brand", 7],
  ["text-on-brand", "bg-brand-hover", 7],
  ["text-on-error", "bg-error", 7],
  ["text-on-error", "bg-error-hover", 7],
  ...["border-input", "border-control", "border-brand", "border-error", "border-primary"]
    .flatMap((b) => ["bg-primary", "bg-secondary", "bg-elevated"].map((bg) => [b, bg, 4.5])),
  ["border-secondary", "bg-primary", 3],
];

/** رنگ‌های دسته‌ای نمودار در تم تیره ≥ ۳:۱ */
export const CHART_PAIRS = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`chart-${i}`, "bg-primary", 3]);

const isBrand = ([fg, bg]) => fg.includes("brand") || bg.includes("brand");

/**
 * کنتراست جفت‌های توکن را برای هر دو تم (و حالت کنتراست بالا) حساب می‌کند.
 * @param {{ brand?: string, all?: boolean }} [o] brand: رنگ پایهٔ برند (پلهٔ ۵۰۰)؛ all: همهٔ جفت‌ها، نه فقط جفت‌های برند
 */
export function checkContrast({ brand, all = false } = {}) {
  const scales = { ...palette, brand: brand ? brandHexScale(brand) : palette.firoozeh };
  const results = [];
  const run = (themeName, high, pairs) => {
    const theme = high ? { ...themes[themeName], ...contrastThemes[themeName] } : themes[themeName];
    const base = resolve(theme, theme["bg-primary"], [0, 0, 0], scales);
    for (const pair of pairs) {
      if (!all && !isBrand(pair)) continue;
      const [fg, bg, min] = pair;
      const b = resolve(theme, theme[bg], base, scales);
      const f = resolve(theme, theme[fg], b, scales);
      const ratio = contrastRatio(f, b);
      results.push({ theme: themeName, high, fg, bg, min, ratio: Math.floor(ratio * 100) / 100, pass: ratio >= min, fgColor: rgbToHex(f), bgColor: rgbToHex(b) });
    }
  };
  for (const name of Object.keys(themes)) {
    run(name, false, CONTRAST_PAIRS);
    run(name, true, HIGH_CONTRAST_PAIRS);
  }
  if (all) run("dark", false, CHART_PAIRS);
  const normal = results.filter((r) => !r.high);
  return { results, pass: normal.every((r) => r.pass), highPass: results.filter((r) => r.high).every((r) => r.pass) };
}

/**
 * نزدیک‌ترین رنگ به رنگ داده‌شده (همان رنگ‌مایه و غلظت، روشنایی متفاوت) که همهٔ جفت‌های AA برند را رد می‌کند.
 * اگر خود رنگ قبول است همان را برمی‌گرداند؛ اگر هیچ روشنایی‌ای جواب ندهد null.
 */
export function suggestBrand(color) {
  if (checkContrast({ brand: color }).pass) return rgbToHex(hexToRgb(color));
  const [L, C, H] = rgbToOklch(hexToRgb(color));
  for (let d = 0.005; d <= 0.6; d += 0.005) {
    for (const nl of [L - d, L + d]) {
      if (nl <= 0.05 || nl >= 0.98) continue;
      const candidate = rgbToHex(oklchToRgb([nl, C, H]));
      if (checkContrast({ brand: candidate }).pass) return candidate;
    }
  }
  return null;
}
