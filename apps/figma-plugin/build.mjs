// پلاگین فیگمای کاشی را می‌سازد: توکن‌ها و لوگوی بانک‌ها را از خود پکیج‌ها می‌خواند
// و با فایل‌های src/ در plugin/code.js کنار هم می‌گذارد. خروجی در گیت می‌ماند تا بدون ساختن هم قابل نصب باشد.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { palette, space, radius, font, shadow, themes, contrastThemes, control, component, text } from "../../packages/tokens/src/tokens.js";
import { icons as ICON_SOURCE, categories as ICON_CATEGORIES } from "../../packages/icons/src/icons.js";
import { coreIcons as ICON_CORE } from "../../packages/icons/src/core.js";
import { renderBody, variants as ICON_VARIANTS } from "../../packages/icons/src/render.js";
import { BANK_COLORS, CARD, CHIP, VARIANTS as CARD_VARIANTS, VERTICAL, background, flat, ink } from "../../scripts/bank-card-art.mjs";
import { withIconHtmlNotice, iconJsNotice, iconLicenseZipEntries } from "../../scripts/icon-attribution.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const REM = 16;

// ---------- رنگ ----------
const hex = (h) => {
  const s = h.replace("#", "");
  const full = s.length <= 4 ? [...s].map((c) => c + c).join("") : s;
  const n = (i) => parseInt(full.slice(i, i + 2), 16) / 255;
  return [n(0), n(2), n(4), full.length === 8 ? n(6) : 1];
};
const varRef = (s) => {
  const m = /^var\(--k-([a-z]+)-([\d_]+)\)$/.exec(s.trim());
  return m ? [m[1], m[2].replace("_", ".")] : null;
};
const scaleOf = (name) => (name === "brand" ? "firoozeh" : name);
const lookup = ([scale, step]) => palette[scaleOf(scale)][step];

/** هر رنگ CSS کاشی را به {alias} یا {rgba} تبدیل می‌کند؛ ctx = توکن‌های همان تم برای var(--k-bg-primary) و مانند آن */
function color(s, ctx) {
  s = s.trim();
  const ref = varRef(s);
  if (ref) return { alias: ref };
  const sem = /^var\(--k-([a-z-]+)\)$/.exec(s);
  if (sem && ctx?.[sem[1]]) return color(ctx[sem[1]], ctx);
  if (s.startsWith("#")) return { rgba: hex(s) };
  let m = /^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+))?\)$/.exec(s);
  if (m) return { rgba: [m[1] / 255, m[2] / 255, m[3] / 255, m[4] === undefined ? 1 : Number(m[4])] };
  m = /^color-mix\(in srgb, (var\([^)]+\)) ([\d.]+)%, transparent\)$/.exec(s);
  if (m) {
    const [r, g, b] = hex(lookup(varRef(m[1])));
    return { rgba: [r, g, b, Number(m[2]) / 100], mixOf: varRef(m[1]) };
  }
  throw new Error(`unknown color: ${s}`);
}

// ---------- سایه ----------
const splitTop = (s) => {
  const out = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};
const px = (v) => (v.endsWith("rem") ? parseFloat(v) * REM : parseFloat(v) || 0);

/** "0 1px 2px rgb(...)" → افکت فیگما */
function effects(s, ctx) {
  return splitTop(s).flatMap((part) => {
    if (part === "0 0 #0000" || part === "none") return [];
    const inset = part.startsWith("inset ");
    const body = inset ? part.slice(6) : part;
    const i = body.search(/(rgb|#|color-mix|var)/);
    const nums = body.slice(0, i).trim().split(/\s+/).map(px);
    const c = color(body.slice(i), ctx);
    const [x, y, blur, spread = 0] = nums;
    return [{ type: inset ? "INNER_SHADOW" : "DROP_SHADOW", x, y, blur, spread, rgba: c.rgba ?? hex(lookup(c.alias)) }];
  });
}

const isEffect = (k) => k.startsWith("shadow") || k.startsWith("ring") || k === "highlight";

// چهار حالت مجموعهٔ تم در فیگما: تیره، روشن و هر دو با کنتراست بالا (کل تم، نه فقط تفاوت‌ها)
const allThemes = {
  ...themes,
  "dark-contrast": { ...themes.dark, ...contrastThemes.dark },
  "light-contrast": { ...themes.light, ...contrastThemes.light },
};
const themeOut = {};
const effectOut = {};
for (const [mode, values] of Object.entries(allThemes)) {
  themeOut[mode] = {};
  effectOut[mode] = {};
  for (const [k, v] of Object.entries(values)) {
    if (isEffect(k)) effectOut[mode][k] = effects(v, values);
    else themeOut[mode][k] = color(v);
  }
}
// سایه‌های عمومی (بیرون از تم) همان سایه‌های روشن‌اند
for (const [k, v] of Object.entries(shadow)) effectOut.light[`shadow-${k}`] ??= effects(v);

// ---------- اندازه‌ها ----------
const remToPx = (v) => {
  if (v === "0") return 0;
  if (v.endsWith("px")) return parseFloat(v);
  const m = /([\d.]+)rem/.exec(v);
  return m ? parseFloat(m[1]) * REM : Number(v);
};
const mapValues = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
// اندازهٔ کنترل‌ها با تراکم ۱؛ ارجاع به فاصله‌ها (var(--k-space-1_5)) هم باز می‌شود
const controlPx = (v) => {
  const ref = /^var\(--k-space-([\d_]+)\)$/.exec(v);
  return ref ? remToPx(space[ref[1].replace("_", ".")]) : remToPx(v);
};

// ---------- بانک‌ها ----------
const cardSrc = readFileSync(join(root, "packages/persian/src/card.ts"), "utf8");
const bankNames = {};
for (const m of cardSrc.matchAll(/name: "([^"]+)", slug: "([^"]+)"/g)) bankNames[m[2]] ??= m[1];
// درگاه‌ها و برندهایی که BIN ندارند
for (const [slug, name] of Object.entries({
  "asan-pardakht": "آسان پرداخت", digipay: "دیجی‌پی", idpay: "آیدی‌پی", payir: "پی", payping: "پی‌پینگ",
  hesabit: "حسابیت", futurebank: "آینده‌ساز", "iran-europe": "بانک ایران و اروپا", "iran-venezuela": "بانک ایران و ونزوئلا",
})) bankNames[slug] ??= name;
const logoDir = join(root, "packages/bank-logos/svg");
const banks = readdirSync(logoDir)
  .filter((f) => f.endsWith(".svg"))
  .sort()
  .map((f) => {
    const slug = f.replace(/\.svg$/, "");
    return { slug, name: bankNames[slug] ?? slug, svg: readFileSync(join(logoDir, f), "utf8").trim() };
  });

// ---------- تقویم نمونه (از خود @kashi-ui/persian تا تعطیلی‌ها و روز هفته دقیق باشد) ----------
const P = await import("../../packages/persian/dist/index.js");
const CAL_Y = 1405, CAL_M = 8;
const calendar = {
  year: CAL_Y,
  month: CAL_M,
  months: P.JALALI_MONTHS,
  weekdays: P.WEEKDAYS_SHORT,
  firstWeekday: P.jalaliWeekday(P.toGregorian(CAL_Y, CAL_M, 1)),
  length: P.jalaliMonthLength(CAL_Y, CAL_M),
  prevLength: P.jalaliMonthLength(CAL_Y, CAL_M - 1),
  holidays: Array.from({ length: P.jalaliMonthLength(CAL_Y, CAL_M) }, (_, i) => i + 1).filter((d) => P.getIranHoliday(P.toGregorian(CAL_Y, CAL_M, d))),
  provinces: P.PROVINCES.map((p) => (typeof p === "string" ? p : p.name)).slice(0, 8),
  plateLetters: P.PLATE_LETTERS,
};

// نقشهٔ ایران: همان مرزهای IranMap در @kashi-ui/react
const M = await import("../../packages/react/dist/iranMapData.js");
const iranMap = { viewBox: M.IRAN_VIEWBOX, provinces: Object.entries(M.IRAN_PROVINCES).map(([name, p]) => ({ name, d: p.d })) };

// هفت روز نمونه برای انتخاب نوبت، از شنبه ۱۶ آبان ۱۴۰۵؛ جمعه و تعطیلی رسمی بسته
const APPT_START = P.toGregorian(1405, 8, 16);
const appointment = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(APPT_START.getFullYear(), APPT_START.getMonth(), APPT_START.getDate() + i);
  const j = P.toJalali(d);
  return { weekday: P.WEEKDAYS[(d.getDay() + 1) % 7], day: j.jd, month: P.JALALI_MONTHS[j.jm - 1], closed: !!P.getIranHoliday(d), full: P.formatJalali(d, { style: "full" }) };
});

// کد QR نمونه از همان سازندهٔ کتابخانهٔ React، تا فیگما و کد یکی باشند
const { encodeQr } = await import("../../packages/react/dist/qr.js");
// نمونه‌های بارکد از همان کد بسته، تا بارکد داخل فیگما هم با اسکنر خوانده شود
const barcodeSamples = Object.fromEntries([["EAN-13", "ean13", "6260000000019"], ["EAN-8", "ean8", "96385074"], ["Code 128", "code128", "KSH-1405"]].map(([name, format, value]) => [name, P.barcodeLayout(P.encodeBarcode(value, format))]));
const qrSample = encodeQr("https://kashi.sepantapouya.com", "H");

// صفحه‌های مستندات، برای لینک «Documentation» هر کامپوننت در فیگما
const docsDir = join(root, "apps/docs/src/pages/docs");
const docPages = {};
for (const section of ["components", "persian"]) {
  docPages[section] = readdirSync(join(docsDir, section)).filter((f) => /\.(mdx|astro)$/.test(f)).map((f) => f.replace(/\.(mdx|astro)$/, ""));
}

const TOKENS = {
  docPages,
  calendar,
  iranMap,
  appointment,
  qrSample,
  barcodeSamples,
  palette,
  brandScale: "firoozeh",
  themes: themeOut,
  effects: effectOut,
  space: mapValues(space, remToPx),
  control: mapValues(control, (v) => (typeof v === "object" ? mapValues(v, controlPx) : controlPx(v))),
  // اندازه‌های کامپوننت‌ها (آواتار، سوییچ، دیالوگ…) با تراکم و گردی ۱؛ مقدارهای غیرپیکسلی (50dvh، calc با متغیر) کنار می‌روند
  component: mapValues(component, (props) => Object.fromEntries(Object.entries(props)
    .map(([k, v]) => [k, typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([s, x]) => [s, remToPx(x)]).filter(([, x]) => Number.isFinite(x))) : remToPx(v)])
    .filter(([, v]) => (typeof v === "object" ? Object.keys(v).length : Number.isFinite(v))))),
  // نقش‌های متن (همان text در tokens.js): نام پله‌های font
  text,
  radius: mapValues(radius, remToPx),
  font: {
    family: "Vazirmatn",
    size: mapValues(font.size, remToPx),
    weight: mapValues(font.weight, Number),
    leading: mapValues(font.leading, Number),
  },
  version: JSON.parse(readFileSync(join(root, "packages/react/package.json"), "utf8")).version,
};

// ---------- کنار هم گذاشتن ----------
const srcDir = join(here, "src");
const parts = readdirSync(srcDir).filter((f) => f.endsWith(".js")).sort();

// موتور سبک‌های آیکون (@kashi-ui/icons/src/render.js) داخل پلاگین اجرا می‌شود تا شش سبک و هر ضخامتی
// در خود فیگما ساخته شود؛ export ها برداشته و ?.[ به شکل قدیمی‌تر نوشته می‌شود
const renderSrc = readFileSync(join(root, "packages/icons/src/render.js"), "utf8")
  .replace(/^export /gm, "")
  // «x.exec(y)?.[1]» به «(x.exec(y) || [])[1]»؛ x یک regex یا new RegExp(...) در همان خط است
  .replace(/((?:\/(?:\\.|[^/\n])+\/|new RegExp\([^\n]*?\))\.exec\([^()]*\))\?\.\[(\d)\]/g, "($1 || [])[$2]");
if (/\?\.|\?\?/.test(renderSrc.replace(/\/\/.*$/gm, ""))) throw new Error("render.js has syntax the plugin sandbox may not run");

// آیکون‌هایی که خود کامپوننت‌های کیت به کار می‌برند؛ وقتی صفحهٔ آیکون‌ها ساخته نمی‌شود فقط همین‌ها ساخته می‌شوند
const srcAll = parts.map((f) => readFileSync(join(srcDir, f), "utf8")).join("\n");
const usedIcons = Object.keys(ICON_SOURCE).filter((n) => new RegExp(`["'\`]${n}["'\`]`).test(srcAll));
// دوازده طرح کارت بانکی از روی bank-card.css، برای چهار بانک نمونه
const CARD_SAMPLE = ["mellat", "melli", "saman", "pasargad"];
const cards = {
  size: { w: CARD.w, h: CARD.h, q: CARD.cqi }, standing: { w: VERTICAL.w, h: VERTICAL.h, q: VERTICAL.cqi }, chip: CHIP, banks: CARD_SAMPLE,
  designs: Object.fromEntries(CARD_VARIANTS.map((v) => [v, Object.fromEntries(CARD_SAMPLE.map((b) => [b, { ink: ink(v, BANK_COLORS[b]), flat: flat(v, BANK_COLORS[b]), svg: background(v, BANK_COLORS[b]) }]))])),
};
const code = [
  "// Kashi UI Kit — این فایل خودکار ساخته شده است؛ src/ را ویرایش کنید و npm run figma:build بزنید",
  "(function () {",
  `const TOKENS = ${JSON.stringify(TOKENS)};`,
  `const BANKS = ${JSON.stringify(banks)};`,
  `const CARD_ART = ${JSON.stringify(cards)};`,
  // آیکون‌ها از همان منبع @kashi-ui/icons؛ فیگما و کد همیشه یک شکل دارند
  `const ICONS = ${JSON.stringify(Object.fromEntries(Object.entries(ICON_SOURCE).map(([n, i]) => [n, i.body])))};`,
  `const ICON_USED = ${JSON.stringify(usedIcons)};`,
  // آیکون‌های پرکاربرد (src/core.js)؛ گزینهٔ پیش‌فرض صفحهٔ آیکون‌ها فقط این‌ها را می‌سازد
  `const ICON_CORE = ${JSON.stringify(ICON_CORE)};`,
  `const ICON_RENDER = (function () {\n${renderSrc}\nreturn { renderBody, variants };\n})();`,
  `const ICON_TITLES = ${JSON.stringify(Object.fromEntries(Object.entries(ICON_SOURCE).map(([n, i]) => [n, i.title])))};`,
  // دسته‌ها به همان ترتیب صفحهٔ آیکون‌های سایت
  `const ICON_CATEGORIES = ${JSON.stringify(ICON_CATEGORIES)};`,
  `const ICON_CATEGORY = ${JSON.stringify(Object.fromEntries(Object.entries(ICON_SOURCE).map(([n, i]) => [n, i.category])))};`,
  `const AUTHOR_PHOTO = ${JSON.stringify(readFileSync(join(root, "apps/docs/public/images/sepanta-pouya.jpg")).toString("base64"))};`,
  ...parts.map((f) => `// ---- ${f}\n${readFileSync(join(srcDir, f), "utf8")}`),
  "})();",
].join("\n");

// محیط اجرای پلاگین فیگما ES2017 به‌علاوهٔ spread آرایه را مطمئناً دارد؛ نحوهای جدیدتر ممکن است خطای Syntax بدهند
const body = parts.map((f) => readFileSync(join(srcDir, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")).join("\n");
const modern = /\?\.[a-zA-Z_[(]|\?\?|\{\s*\.\.\./.exec(body);
if (modern) throw new Error(`unsupported syntax in src/: "${body.slice(modern.index - 30, modern.index + 30)}"`);

const out = join(here, "plugin");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "code.js"), iconJsNotice + code);
// پنل پلاگین: فونت وزیرمتن جاسازی می‌شود (فیگما فونت سیستم را به iframe نمی‌دهد) و پیش‌نمایش شش سبک
const fontB64 = readFileSync(join(root, "packages/css/dist/fonts/Vazirmatn.woff2")).toString("base64");
const previewIcon = ICON_SOURCE["heart"] ? "heart" : Object.keys(ICON_SOURCE)[0];
const previews = Object.fromEntries(ICON_VARIANTS.map((v) => [v, `<svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${renderBody(ICON_SOURCE[previewIcon].body, v, { uid: `p-${v}` })}</svg>`]));
// پیش‌نمایش چهار تم در پنل، با رنگ‌های واقعی توکن‌ها
const cssColor = (key, token) => {
  const c = themeOut[key][token];
  return c.alias ? lookup(c.alias) : `rgb(${c.rgba.slice(0, 3).map((v) => Math.round(v * 255)).join(" ")} / ${c.rgba[3]})`;
};
const swatches = Object.fromEntries(Object.keys(themeOut).map((k) => [k, { bg: cssColor(k, "bg-primary"), fg: cssColor(k, "text-primary"), line: cssColor(k, "border-primary"), brand: cssColor(k, "bg-brand") }]));
const ui = withIconHtmlNotice(readFileSync(join(here, "src/ui.html"), "utf8")
  .replace("/*KASHI_FONT*/", `@font-face { font-family: "Vazirmatn"; src: url(data:font/woff2;base64,${fontB64}) format("woff2"); font-weight: 100 900; font-display: block; }`)
  .replace("/*KASHI_PREVIEWS*/", `const PREVIEWS = ${JSON.stringify(previews)}; const ICON_TOTAL = ${Object.keys(ICON_SOURCE).length}; const ICON_CORE_TOTAL = ${ICON_CORE.length}; const SWATCHES = ${JSON.stringify(swatches)};`));
writeFileSync(join(out, "ui.html"), ui);
// هر دو manifest کار می‌کنند: ریشه به plugin/ اشاره می‌کند و این یکی به فایل‌های کنار خودش
const manifest = JSON.parse(readFileSync(join(here, "manifest.json"), "utf8"));
writeFileSync(join(out, "manifest.json"), JSON.stringify(Object.assign(manifest, { main: "code.js", ui: "ui.html" }), null, 2) + "\n");
// ---------- فایل zip برای دانلود از سایت ----------
// zip ساده بدون فشرده‌سازی با تاریخ ثابت تا خروجی هر بار یکسان باشد
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function zip(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const [name, data] of files) {
    const nameBuf = Buffer.from(name), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10); local.writeUInt16LE(0x5b21, 12); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBuf.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(0, 12); cen.writeUInt16LE(0x5b21, 14); cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(nameBuf.length, 28); cen.writeUInt32LE(offset, 42);
    parts.push(local, nameBuf, data);
    central.push(cen, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const cenBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cenBuf, end]);
}
const downloads = join(root, "apps/docs/public/downloads");
mkdirSync(downloads, { recursive: true });
writeFileSync(join(downloads, "kashi-figma-plugin.zip"), zip([
  ...["manifest.json", "code.js", "ui.html"].map((f) => [`kashi-figma-plugin/${f}`, readFileSync(join(out, f))]),
  ...iconLicenseZipEntries("kashi-figma-plugin"),
]));

console.log(`figma-plugin:${parts.length} source files, ${banks.length} bank logos, ${(code.length / 1024).toFixed(0)} KB`);
