// نسخهٔ انگلیسی صفحه‌ها از روی همان فایل‌های فارسی ساخته می‌شود: درخت موقت .en-src (هم‌عمق src، در .gitignore) با متن‌های
// en.json. چیدمان، نمونه‌ها، کد و داده کپی دستی ندارند؛ هر تغییر صفحهٔ فارسی در build و dev بعدی به انگلیسی می‌رسد.
//
//   npm run en:missing -w @kashi-ui/docs   متن‌های فارسی تازه یا عوض‌شده‌ای که هنوز ترجمه ندارند
//
// متن بی‌ترجمه build را نمی‌شکند: اگر فقط ویرایش شده باشد ترجمهٔ قبلی‌اش می‌ماند تا به‌روز شود (نزدیک‌ترین کلید بی‌صاحب en.json).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { ENGLISH, PAGES } from "./pages.mjs";
import { FA, digitsOnly, latinDigits, mask, segments, unmask } from "./segments.mjs";
import { DOCS, SRC, sources } from "./source.mjs";

export const OUT = join(DOCS, ".en-src");
const DICT = join(DOCS, "i18n/en.json");

const grams = (s) => { const out = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); out.set(g, (out.get(g) ?? 0) + 1); } return out; };
function closest(key, orphans) {
  const a = grams(key);
  let best = null, score = 0.6;
  for (const k of orphans) {
    if (Math.abs(k.length - key.length) > Math.max(k.length, key.length) * 0.5) continue;
    let hit = 0;
    for (const [g, n] of grams(k)) hit += Math.min(n, a.get(g) ?? 0);
    const s = (2 * hit) / (k.length + key.length - 2);
    if (s > score) { score = s; best = k; }
  }
  return best;
}

const escapeFor = (kind, text, path) =>
  kind === '"' ? text.replace(/(?<!\\)"/g, /\.(astro|mdx)$/.test(path) ? "&quot;" : '\\"')
  : kind === "'" ? text.replace(/(?<!\\)'/g, "\\'")
  : text;

const slug = (s) => s.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

// صفحه‌هایی که ترجمه دارند به همتای /en/ خود پیوند می‌خورند؛ بقیه فارسی می‌مانند
const LINKS = Object.keys(ENGLISH).filter((r) => r !== "/").map((r) => r.replace(/[/-]/g, "\\$&")).join("|");
const toEn = (text) => text
  .replace(new RegExp(`(["'\`(])(${LINKS})(?=["'\`)#?])`, "g"), (_, q, href) => q + ENGLISH[href])
  .replace(/(href=|href: |url: |, )"\/(#[^"]*)?"/g, '$1"/en/$2"')
  .replaceAll('startsWith("/docs/installation")', 'startsWith("/en/docs/installation")')
  .replace(/\/\^\\\/docs\\\//g, "/^\\/en\\/docs\\/");

const locale = (text) => text
  .replaceAll("fa-IR", "en-US")
  .replace(/toLocaleString\("fa"/g, 'toLocaleString("en-US"')
  .replace(/, "fa"\)\)/g, ', "en"))')
  .replace(/(?<=["'`])٬(?=["'`])/g, ",")
  .replace(/(?<=["'`])٫(?=["'`])/g, ".")
  .replace(/(?<=["'`])، (?=["'`])/g, ", ")
  .replace(/٪/g, "%");

// فلش‌های «برو جلو» در راست‌به‌چپ رو به چپ‌اند
const arrows = (text) => text.replace(/(<(span|bdi)[^>]*aria-hidden="true"[^>]*>\s*)←(\s*<\/)/g, "$1→$3").replace('numeric ← "number"', 'numeric → "number"');

// چند نکتهٔ خاص یک فایل که ترجمه یا پیوند نیست. اگر متن منبع عوض شد، build با نام فایل می‌گوید کدام وصله جا نخورد.
const PATCHES = {
  "layouts/Base.astro": [['lang = "fa"', 'lang = "en"']],
  "layouts/Docs.astro": [
    ['file.split("/apps/docs/")[1]', 'file.split("/apps/docs/")[1].replace(".en-src/", "src/")'],
    [/"([\w -]+)": "(spec|a11y|frameworks)"/g, (_, id, tab) => `"${slug(id)}": "${tab}"`],
    [/\["([A-Z][\w ]+)", "\1"\]/g, (_, t) => `["${slug(t)}", "${t}"]`],
    ['getElementById("Anatomy")', 'getElementById("anatomy")'],
    ['import.meta.glob("../data/spec/', 'import.meta.glob("../../src/data/spec/'],
  ],
  "components/SpecSections.astro": [['import.meta.glob<{ default: SpecData }>("../data/', 'import.meta.glob<{ default: SpecData }>("../../src/data/'], ["files[`../data/", "files[`../../src/data/"], [/<h2 id="([^"]+)">/g, (_, id) => `<h2 id="${slug(id)}">`]],
  "components/Demo.astro": [['preview.setAttribute("dir", "ltr")', 'preview.setAttribute("dir", "rtl")']],
  "components/Previews.tsx": [
    ["<b>ب</b>", "<b>B</b>"], ['aria-label="Italic">ک<', 'aria-label="Italic">I<'],
    ['"S", "ی", "M", "T"', '"Sa", "Su", "Mo", "Tu"'],
    // کلیدهای نقشه نام فارسی استان‌اند (IranMap)
    [/"iran-map": .*/, () => readFileSync(join(SRC, "components/Previews.tsx"), "utf8").match(/"iran-map": .*/)[0]],
  ],
  "components/PageInstall.astro": [["it.meta!.href === path)", "[path, path.slice(3)].includes(it.meta!.href!))"]],
  // توضیح کامپوننت‌ها در رجیستری از JSDoc فارسی می‌آید؛ نام انگلیسی از خود export
  "components/InstallKit.astro": [
    [/it\.description\.split\([^)]*\)\[0\]\.trim\(\)/, '(it.meta!.exports[0] ?? it.name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())).replace(/(?<=[a-z])[A-Z]/g, (c) => ` ${c.toLowerCase()}`)'],
    ["${faName(it)} ${it.description}`", "${faName(it)}`"],
  ],
  "data/nav.ts": [["const flat = nav.flatMap((g) => g.items);", 'const flat = nav.flatMap((g) => g.items).filter((i) => i.href.startsWith("/en/"));'], ['title: "card"', 'title: "Card"']],
  // عبارت {…} برای مترجم یک شمارهٔ بسته است؛ نام کلیدهای داخلش این‌جا
  "data/elements.ts": [["{ ستون: [شناسه‌ها] }", "{ column: [ids] }"], [/<b>ب<\/b>/g, "<b>B</b>"], [/label="Italic"( size="sm")?>ک</g, (all) => all.replace("ک", "I")]],
  "lib/demo-source.ts": [["${process.cwd()}/src/components", "${process.cwd()}/.en-src/components"]],
};

function tokens(list, lookup) {
  // متن فارسی داخل خود تگ (label="…") یا عبارت ({x ? "…" : ""})
  // و متن میان دو تگ داخل عبارت: menuFooter={<Button>…</Button>}
  return list.map(([name, raw]) => [name, FA.test(raw) ? raw.replace(/>([^<>{}"'`]*[ء-ی][^<>{}"'`]*)</g, (_, inner) => `>${lookup(inner)}<`).replace(/(["'`])((?:(?!\1)[^\\$]|\\.|\$(?!\{))*)\1/g, (all, q, inner) => (FA.test(inner) ? q + lookup(inner) + q : all)).replace(/؛ (\$\{[^`]*\}) عنصر در این صفحه/, "; $1 elements on this page").replace(/(?<=^\{)[؀-ۿ‌]+(?=\}$)/, lookup) : raw]);
}

/** فایل ورودی مسیر، نسبت به .en-src */
export const entry = (page) => `pages/${page.endsWith(".mdx") ? page.replace(/([^/]+)\.mdx$/, "_$1.astro") : page}`;

/** @returns {{missing: {path: string, key: string, previous?: string}[], unused: string[], files: number}} */
export function generate({ write = true, dict = JSON.parse(readFileSync(DICT, "utf8")) } = {}) {
  const files = sources();
  const found = [...files].map(([path, raw]) => { const text = path === "data/guidelines.ts" ? inlinePrefixes(raw) : raw; return [path, text, segments(path, text)]; });
  const used = new Set(), missing = new Map();
  const wanted = new Set(found.flatMap(([, , segs]) => segs.map((s) => mask(s.text).key)));
  const orphans = Object.keys(dict).filter((k) => !wanted.has(k));
  const translate = (path, key) => {
    used.add(key);
    if (key in dict) return dict[key];
    if (digitsOnly(key) || !/[ء-يپچژکگی]/.test(key)) return latinDigits(key);
    const id = `${path}\n${key}`;
    if (!missing.has(id)) { const near = closest(key, orphans); missing.set(id, { path, key, previous: near ? dict[near] : undefined }); if (near) used.add(near); }
    return missing.get(id).previous;
  };
  const labels = Object.fromEntries([...LABELS().matchAll(/"([^"]*[ء-ی][^"]*)"/g)].map(([, fa]) => [fa, translate("packages/react/src/PersianInput.tsx", fa) ?? fa]));
  const out = new Map();
  for (const [path, text, segs] of found) {
    let result = "", at = 0;
    for (const s of segs) {
      if (s.start < at) continue;
      const { key, tokens: raw } = mask(s.text);
      const [, lead, tail] = s.text.match(/^(\s*)[\s\S]*?(\s*)$/);
      let en = translate(path, key);
      if (en !== undefined) {
        try {
          en = lead + escapeFor(s.kind, unmask(en, tokens(raw, (inner) => escapeFor('"', translate(path, mask(inner).key) ?? inner, path))), path) + tail;
        } catch (e) {
          if (key in dict) throw new Error(`i18n/en.json: ${e.message} in the translation of: ${key}`);
          en = undefined;
        }
      }
      result += text.slice(at, s.start) + (en ?? s.text);
      at = s.end;
    }
    result += text.slice(at);
    result = arrows(locale(toEn(result)));
    for (const [from, to] of PATCHES[path] ?? []) {
      const next = result.replace(from, to);
      if (next === result) throw new Error(`i18n/generate.mjs: the patch for ${path} no longer matches: ${from}`);
      result = next;
    }
    // جزیره‌ای که مستقیم از پکیج می‌آید (client:load) باید نسخهٔ انگلیسی کتابخانه را بگیرد
    if (path.endsWith(".mdx")) {
      // عنوان انگلیسی گاهی همان شناسهٔ نشانگر بالای خودش را می‌گیرد («National ID» ← national-id)؛ یکی کافی است
      const titles = new Set([...result.matchAll(/^#{2,4} (.+)$/gm)].map((m) => slug(m[1])));
      result = result.replace(/^<span id="([^"]+)" (class="kind-anchor"><\/span>)$/gm, (all, id, rest) => (titles.has(id) ? `<span ${rest}` : all));
    }
    if (path.endsWith(".mdx")) result = esm(result, `${relative(dirname(join(OUT, path)), join(OUT, "_lib/react"))}/index.js`);
    out.set(path, result);
  }
  // Astro مسیر تزریق‌شده با پسوند .mdx را endpoint می‌پندارد؛ یک صفحهٔ .astro همان MDX را نمایش می‌دهد
  for (const page of PAGES.filter((p) => p.endsWith(".mdx"))) out.set(entry(page), `---\nimport { Content } from "./${page.split("/").pop()}";\n---\n<Content />\n`);
  if (write) save(out, labels);
  return { missing: [...missing.values()], unused: orphans.filter((k) => !used.has(k)), files: files.size, out };
}

const inlinePrefixes = (text) => text
  .replace(/^const [CP] = .*\n/gm, "")
  .replace(/\$\{(C|P)\}/g, (_, v) => (v === "C" ? "/docs/components/" : "/docs/persian/"))
  .replace(/\b(C|P) \+ "/g, (_, v) => (v === "C" ? '"/docs/components/' : '"/docs/persian/'))
  .replace(/\b(C|P) \+ `/g, (_, v) => (v === "C" ? "`/docs/components/" : "`/docs/persian/"));

function esm(text, to) {
  let fence = false;
  return text.split("\n").map((l) => { if (/^\s*(```|~~~)/.test(l)) fence = !fence; return fence || !l.startsWith("import ") ? l : l.replace('"@kashi-ui/react"', `"${to}"`); }).join("\n");
}

const put = (file, text) => { if (existsSync(file) && readFileSync(file, "utf8") === text) return; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

function save(out, labels) {
  mkdirSync(OUT, { recursive: true });
  for (const [path, text] of out) put(join(OUT, path), text);
  library(labels);
  for (const f of walk(OUT)) { const rel = relative(OUT, f); if (!rel.startsWith("_lib") && !out.has(rel)) rmSync(f); }
}

const REACT = join(DOCS, "../../packages/react/dist");
const LABELS = () => readFileSync(join(REACT, "PersianInput.js"), "utf8").match(/PERSIAN_INPUT_LABELS = \{[\s\S]*?\n\}/)[0];

// همان کتابخانه با زبان پیش‌فرض انگلیسی. کپی است چون هر دو زبان در یک build ساخته می‌شوند و Context مشترک یک پیش‌فرض دارد.
function library(labels) {
  const from = REACT, to = join(OUT, "_lib/react");
  for (const f of readdirSync(from)) {
    if (!f.endsWith(".js")) continue;
    let code = readFileSync(join(from, f), "utf8");
    if (f === "KashiProvider.js") {
      const next = code.replace('createContext({ locale: "fa", digits: "fa" })', 'createContext({ locale: "en", digits: "latin", messages: getMessages("en") })');
      if (next === code) throw new Error("i18n/generate.mjs: the KashiProvider default context changed");
      code = next;
    }
    // برچسب پیش‌فرض PersianInput فقط فارسی صادر می‌شود؛ از همان واژه‌نامه ترجمه می‌شود
    if (f === "PersianInput.js") code = code.replace(LABELS(), (block) => block.replace(/"([^"]*[ء-ی][^"]*)"/g, (_, fa) => JSON.stringify(labels[fa])));
    put(join(to, f), code);
  }
  put(join(OUT, "_lib/package.json"), '{ "type": "module", "sideEffects": ["./elements.js", "./locale.js"] }\n');
  for (const f of readdirSync(join(DOCS, "i18n/lib"))) put(join(OUT, "_lib", f), readFileSync(join(DOCS, "i18n/lib", f), "utf8"));
}

if (process.argv[1]?.endsWith("i18n/generate.mjs")) {
  const { missing, unused, files } = generate();
  for (const m of missing) console.log(`\n${m.path}\n  ${m.key}${m.previous ? `\n  (shows the previous English: ${m.previous})` : ""}`);
  console.log(`\nen: ${PAGES.length} pages, ${files} files, ${missing.length} texts without a translation, ${unused.length} unused translations`);
  if (process.argv.includes("--ci") && missing.length) console.log(`::warning title=English pages::${missing.length} changed Persian texts have no English yet; the pages keep the previous English where there is one. Run npm run en:missing -w @kashi-ui/docs and add them to apps/docs/i18n/en.json`);
  if (process.argv.includes("--prune") && unused.length) {
    const dict = JSON.parse(readFileSync(DICT, "utf8"));
    for (const k of unused) delete dict[k];
    writeFileSync(DICT, JSON.stringify(dict, null, 1) + "\n");
    console.log(`en.json: removed ${unused.length}`);
  }
}
