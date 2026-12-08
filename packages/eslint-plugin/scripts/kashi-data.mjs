// داده‌های کاشی برای لینترها، هر بار در build از خود منبع ساخته می‌شود تا با هر توکن یا کامپوننت تازه
// خودبه‌خود به‌روز باشد: نام همهٔ متغیرهای --k-* (توکن‌ها و hookهای کامپوننت‌ها در @kashi-ui/css)،
// و نگاشت مقدار ← توکن برای رنگ، فاصله، گردی گوشه و اندازهٔ متن.
//   node scripts/kashi-data.mjs <خروجی.ts>
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const tokensCss = readFileSync(join(root, "packages/tokens/dist/tokens.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const tokensVersion = JSON.parse(readFileSync(join(root, "packages/tokens/package.json"), "utf8")).version;

/** بلوک‌های «selector { … }» سطح اول (بدون @media تودرتو) */
function blocks(css) {
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (const m of css.matchAll(re)) out.push({ selector: m[1].trim(), body: m[2] });
  return out;
}
const decls = (body) => [...body.matchAll(/(--k-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]);

const all = blocks(tokensCss);
const base = new Map(decls(all.find((b) => b.selector === ":root").body));
const light = new Map(decls((all.find((b) => b.selector === '[data-theme="light"]') ?? { body: "" }).body));
const resolve = (v, seen = 0) => {
  const m = /^var\((--k-[\w-]+)\)$/.exec(v);
  if (!m || seen > 10) return v;
  const next = light.get(m[1]) ?? base.get(m[1]);
  return next ? resolve(next, seen + 1) : v;
};

// همهٔ نام‌ها: توکن‌ها + متغیرهای تعریف‌شده یا hookهای var(--k-x, پیش‌فرض) در CSS کامپوننت‌ها
const names = new Set();
for (const m of tokensCss.matchAll(/(--k-[\w-]+)\s*:/g)) names.add(m[1]);
const cssDir = join(root, "packages/css/dist");
const cssFiles = [];
const walk = (d) => {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    if (f.isDirectory()) walk(join(d, f.name));
    else if (f.name.endsWith(".css")) cssFiles.push(join(d, f.name));
  }
};
if (existsSync(cssDir)) walk(cssDir);
// متغیرهای فونت (--k-font-kashi…) در @kashi-ui/font
for (const f of ["kashi.css", "static.css"]) if (existsSync(join(root, "packages/font", f))) cssFiles.push(join(root, "packages/font", f));
for (const f of cssFiles) {
  const css = readFileSync(f, "utf8");
  for (const m of css.matchAll(/(--k-[\w-]+)\s*:/g)) names.add(m[1]);
  for (const m of css.matchAll(/var\(\s*(--k-[\w-]+)\s*,/g)) names.add(m[1]);
}

// متغیرهایی که کامپوننت‌ها از JS می‌گذارند: style={{ "--k-sched-days": n }} و style="--k-gantt-days: ${n}"
const jsDirs = ["packages/react/src", "packages/elements/src"].map((d) => join(root, d)).filter(existsSync);
const walkJs = (d) => {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    if (f.isDirectory()) walkJs(join(d, f.name));
    else if (/\.(tsx?|jsx?|mjs)$/.test(f.name)) {
      const src = readFileSync(join(d, f.name), "utf8");
      for (const m of src.matchAll(/["'`](--k-[\w-]+)["'`]\s*[:,]/g)) names.add(m[1]);
      for (const m of src.matchAll(/[\s;"'`](--k-[\w-]+)\s*:\s*\$\{/g)) names.add(m[1]);
    }
  }
};
for (const d of jsDirs) walkJs(d);

// رنگ‌ها: hex ← [توکن پالت، توکن‌های معنایی تم روشن که همین رنگ‌اند]
const colors = {};
const addColor = (hex, name) => {
  const h = hex.toLowerCase();
  (colors[h] ??= []).includes(name) || colors[h].push(name);
};
for (const [name, v] of base) if (/^#[0-9a-f]{6}$/i.test(v)) addColor(v, name);
for (const [name, v] of [...base, ...light]) {
  if (/^--k-(bg|text|border|fg|icon|ring|focus)/.test(name)) {
    const r = resolve(v);
    if (/^#[0-9a-f]{6}$/i.test(r) && colors[r.toLowerCase()]) addColor(r, name);
  }
}

// اندازه‌ها: مقدار rem و معادل px با ریشهٔ ۱۶px
const sizeMap = (prefix, opts = {}) => {
  const out = {};
  for (const [name, v] of base) {
    if (!name.startsWith(prefix) || opts.skip?.test(name)) continue;
    const m = /^(?:calc\()?([\d.]+)rem(?: \* var\(--k-[\w-]+\)\))?$/.exec(v) ?? /^([\d.]+)px$/.exec(v);
    if (!m) continue;
    const rem = v.includes("rem") ? Number(m[1]) : Number(m[1]) / 16;
    if (!rem) continue;
    out[`${+rem.toFixed(4)}rem`] ??= name;
    out[`${+(rem * 16).toFixed(2)}px`] ??= name;
  }
  return out;
};

const data = {
  version: tokensVersion,
  names: [...names].sort(),
  colors,
  space: sizeMap("--k-space-", { skip: /-px$/ }),
  radius: sizeMap("--k-radius-", { skip: /factor|control|surface/ }),
  fontSize: sizeMap("--k-text-", { skip: /scale/ }),
};

const out = process.argv[2];
if (!out) {
  console.log(JSON.stringify({ names: data.names.length, colors: Object.keys(colors).length }, null, 2));
} else {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(
    out,
    `// این فایل خودکار از توکن‌ها و CSS کاشی ساخته می‌شود (scripts/kashi-data.mjs در @kashi-ui/eslint-plugin)؛ دستی ویرایش نکنید.\n` +
      `/* eslint-disable */\n` +
      `export const KASHI_DATA: {\n  version: string;\n  names: string[];\n  colors: Record<string, string[]>;\n  space: Record<string, string>;\n  radius: Record<string, string>;\n  fontSize: Record<string, string>;\n} = ${JSON.stringify(data, null, 2)};\n`,
  );
}
