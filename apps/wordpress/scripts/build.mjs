// افزونهٔ وردپرس کاشی را از @kashi-ui/elements/manifest.json می‌سازد؛ مثل Vue و Svelte، هیچ کامپوننتی دستی نوشته نمی‌شود.
//
//   node apps/wordpress/scripts/build.mjs
//
// خروجی (همه ساختگی و در .gitignore):
//   kashi/generated/elements.php          تعریف همهٔ عنصرها (ویژگی، نوع کنترل، پیش‌فرض، عنوان ترجمه‌پذیر)
//   kashi/generated/elementor-widgets.php یک کلاس ویجت المنتور برای هر عنصر
//   kashi/assets/vendor/elements/*        نسخهٔ CDN با بارگذاری تنبل از @kashi-ui/elements
//   kashi/assets/vendor/css/*             CSS کاشی (پایهٔ محدودشده به عنصرها تا قالب سایت به هم نریزد) و فونت‌ها
//   kashi/lib/persian/*                   اعتبارسنج‌های PHP از ports/php (همان منطق front end)
//   kashi/languages/*                     kashi.pot و ترجمهٔ فارسی (.po و .mo)
//
// عنوان و توضیح فارسی هر عنصر و نوع هر ویژگی از apps/docs/src/data/elements.ts (همان منبع صفحه‌های مستندات) خوانده می‌شود.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { join } from "node:path";

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const repo = (p) => fileURLToPath(new URL(`../../../${p}`, import.meta.url));
const require = createRequire(import.meta.url);
const PLUGIN = here("kashi");

const manifestPath = repo("packages/elements/dist/manifest.json");
if (!existsSync(manifestPath)) throw new Error("packages/elements/dist/manifest.json نیست؛ اول npm run build");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const { ELEMENT_DOCS } = await import(repo("apps/docs/src/data/elements.ts"));
const { nav } = await import(repo("apps/docs/src/data/nav.ts"));
const navTitle = Object.fromEntries(nav.flatMap((g) => g.items).map((i) => [i.href, i.title]));
const DOCS_SITE = "https://kashi.sepantapouya.com";

// ---------- از مستندات: عنوان، توضیح، نوع ویژگی‌ها و نمونه ----------

/** ویژگی‌هایی که در مستندات نوعشان نیامده اما بولی‌اند */
const BOOLEAN_FALLBACK = new Set(["required", "disabled", "readonly", "open", "multiple", "holidays", "block", "loading", "checked", "indeterminate", "invalid"]);
const KEYWORD = /^[a-z0-9][a-z0-9-]*$/;

/** نوع کنترل از ستون «مقدار» مستندات */
function controlFor(type, name) {
  const t = (type ?? "").trim();
  if (t === "بولی" || t === "boolean") return { type: "boolean" };
  const parts = t.split("|").map((s) => s.trim());
  if (parts.length > 1 && parts.every((p) => KEYWORD.test(p))) return { type: "select", options: parts };
  if (KEYWORD.test(t) && !/^\d/.test(t)) return { type: "select", options: [t] };
  if (t === "عدد" || t === "درصد" || t === "عدد از صفر") return { type: "number" };
  if (BOOLEAN_FALLBACK.has(name)) return { type: "boolean" };
  return { type: "text" };
}

/** ردیف‌های «label / name / value» را به ویژگی‌های جدا می‌شکند؛ اگر نوع هم چندبخشی باشد، هم‌ردیف می‌شوند */
function attrDocs(doc) {
  const out = {};
  for (const [names, type, def, help] of doc.attrs) {
    const ns = names.split("/").map((s) => s.trim()).filter(Boolean);
    const ts = type.split(" / ").map((s) => s.trim());
    const ds = def.split(" / ").map((s) => s.trim());
    ns.forEach((n, i) => {
      if (out[n]) return;
      const t = ts.length === ns.length ? ts[i] : ns.length === 1 ? type : ts.length === 1 ? type : "";
      out[n] = { ...controlFor(t, n), help, docDefault: ds.length === ns.length ? ds[i] : ns.length === 1 ? def : "" };
    });
  }
  return out;
}

/** نخستین <tag …>…</tag> در HTML نمونه: ویژگی‌ها و محتوای درونی */
function sample(html, tag) {
  const open = new RegExp(`<${tag}(\\s[^>]*)?>`, "i").exec(html);
  if (!open) return { attrs: {}, content: "" };
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  for (const m of (open[1] ?? "").matchAll(re)) attrs[m[1]] = m[2] ?? m[3] ?? m[4] ?? true;
  const rest = html.slice(open.index + open[0].length);
  const close = rest.indexOf(`</${tag}>`);
  return { attrs, content: close < 0 ? "" : rest.slice(0, close).trim() };
}

const docOf = {};
for (const [href, d] of Object.entries(ELEMENT_DOCS)) for (const t of d.tags) docOf[t] ??= { href, ...d };

const ACRONYMS = { Id: "ID", Qr: "QR", Otp: "OTP", Iban: "IBAN" };
const humanize = (slug) => slug.replace(/(^|-)([a-z0-9])/g, (_, s, c) => (s ? " " : "") + c.toUpperCase()).replace(/\b(Id|Qr|Otp|Iban)\b/g, (w) => ACRONYMS[w]);
const shortTitle = (s) => s.split(/[؛،(:]| با | از | برای /)[0].trim();

const defs = manifest.elements.map((e) => {
  const doc = docOf[e.tag];
  if (!doc) throw new Error(`${e.tag}: در apps/docs/src/data/elements.ts نیامده؛ عنوان و توضیحش از آنجا خوانده می‌شود`);
  const slug = e.tag.replace(/^kashi-/, "");
  const item = doc.items?.find(([t]) => t === e.tag)?.[1];
  const titleFa = item ? shortTitle(item) : doc.tags.length > 1 && doc.tags[0] !== e.tag ? `${navTitle[doc.href] ?? humanize(slug)} (${slug})` : navTitle[doc.href] ?? humanize(slug);
  const ad = attrDocs(doc);
  const s = sample(doc.html, e.tag);
  const attributes = {};
  for (const a of e.attributes) {
    const d = ad[a] ?? { ...controlFor("", a), help: "", docDefault: "" };
    let def = s.attrs[a];
    if (d.type === "boolean") def = def !== undefined;
    else if (def === true) def = "";
    else def ??= "";
    if (d.type === "select" && def && !d.options.includes(def)) d.options = [...d.options, def];
    attributes[a] = { type: d.type, ...(d.type === "select" ? { options: ["", ...d.options.filter((o) => o !== "")] } : {}), default: def, help: d.help };
  }
  // ویژگی‌هایی که فقط با JavaScript گذاشته می‌شوند (columns، rows، options…): به‌شکل JSON در «ویژگی‌های پیشرفته»
  const attrProps = new Set(e.attributes.map((a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase())));
  const properties = e.properties.filter((p) => !attrProps.has(p) && p !== "renderItem" && p !== "format" && p !== "isDateDisabled");
  return {
    tag: e.tag,
    slug,
    name: e.name,
    module: e.module,
    titleEn: humanize(slug),
    titleFa,
    summary: item ?? doc.note?.replace(/`/g, "") ?? navTitle[doc.href] ?? "",
    docs: DOCS_SITE + doc.href,
    attributes,
    properties,
    model: e.model?.prop ?? null,
    content: s.content,
  };
});

// ---------- PHP ----------

const php = (v, ind = "") => {
  if (v === null) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return `'${v.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  if (Array.isArray(v)) return v.length ? `array( ${v.map((x) => php(x, ind)).join(", ")} )` : "array()";
  const inner = ind + "\t";
  const ents = Object.entries(v);
  if (!ents.length) return "array()";
  return `array(\n${ents.map(([k, x]) => `${inner}${php(k)} => ${x && x.__raw ? x.__raw : php(x, inner)},`).join("\n")}\n${ind})`;
};
const raw = (s) => ({ __raw: s });
const HEADER = "<?php\n/**\n * Generated by apps/wordpress/scripts/build.mjs from @kashi-ui/elements/manifest.json. Do not edit by hand.\n *\n * @package Kashi\n */\n\n// phpcs:ignoreFile\n\ndefined( 'ABSPATH' ) || exit;\n\n";

rmSync(join(PLUGIN, "generated"), { recursive: true, force: true });
mkdirSync(join(PLUGIN, "generated"), { recursive: true });
const elementsPhp = Object.fromEntries(
  defs.map((d) => [
    d.tag,
    {
      tag: d.tag,
      slug: d.slug,
      name: d.name,
      module: d.module,
      title: raw(`__( ${php(d.titleEn)}, 'kashi' )`),
      summary: d.summary,
      docs: d.docs,
      attributes: d.attributes,
      properties: d.properties,
      model: d.model,
      content: d.content,
    },
  ]),
);
writeFileSync(
  join(PLUGIN, "generated/elements.php"),
  HEADER + `/* Elements in @kashi-ui/elements ${manifest.version}: ${defs.length} */\nreturn ${php(elementsPhp)};\n`,
);
writeFileSync(
  join(PLUGIN, "generated/elementor-widgets.php"),
  HEADER +
    defs
      .map((d) => `/** Elementor widget for <${d.tag}>. */\nfinal class Kashi_Elementor_Widget_${d.name.replace(/^Kashi/, "")} extends Kashi_Elementor_Widget {\n\tconst KASHI_TAG = '${d.tag}';\n}\n`)
      .join("\n") +
    `\nreturn array(\n${defs.map((d) => `\t'${d.tag}' => 'Kashi_Elementor_Widget_${d.name.replace(/^Kashi/, "")}',`).join("\n")}\n);\n`,
);
writeFileSync(join(PLUGIN, "generated/version.php"), HEADER + `return '${manifest.version}';\n`);

// ---------- JS و CSS از پکیج‌ها ----------

const vendor = join(PLUGIN, "assets/vendor");
rmSync(vendor, { recursive: true, force: true });
mkdirSync(join(vendor, "css/fonts"), { recursive: true });
cpSync(repo("packages/elements/dist/cdn"), join(vendor, "elements"), { recursive: true });

const cssDist = repo("packages/css/dist");
for (const f of readdirSync(join(cssDist, "fonts"))) copyFileSync(join(cssDist, "fonts", f), join(vendor, "css/fonts", f));
copyFileSync(join(cssDist, "font.css"), join(vendor, "css/font.css"));

/**
 * base.css کاشی body، h1…h6، دکمه‌ها و * را سبک می‌دهد؛ در سایت وردپرسی این‌ها مال قالب است.
 * هر قاعده‌ای که با کلاس .k- شروع نشود به داخل عنصرهای کاشی محدود می‌شود.
 */
const SCOPE = `:where(${defs.map((d) => d.tag).join(",")},.kashi-block)`;
function scopeCss(css) {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open < 0) {
      out += css.slice(i);
      break;
    }
    const head = css.slice(i, open);
    // بستن آکولاد هم‌سطح
    let depth = 1;
    let j = open + 1;
    for (; j < css.length && depth; j++) depth += css[j] === "{" ? 1 : css[j] === "}" ? -1 : 0;
    const body = css.slice(open + 1, j - 1);
    const comment = head.match(/^[\s\S]*\*\//)?.[0] ?? "";
    const sel = head.slice(comment.length).trim();
    if (sel.startsWith("@media") || sel.startsWith("@supports")) out += `${comment}\n${sel} {${scopeCss(body)}}`;
    else {
      const scoped = sel
        .split(/,(?![^(]*\))/)
        .map((s) => s.trim())
        .flatMap((s) => (s.startsWith(".k-") ? [s] : /^\*/.test(s) ? [`${SCOPE}${s.slice(1)}`, `${SCOPE} ${s}`] : [`${SCOPE} ${s}`]))
        .join(", ");
      out += `${comment}\n${scoped} {${body}}`;
    }
    i = j;
  }
  return out;
}
const tokens = readFileSync(join(cssDist, "tokens.css"), "utf8");
const base = scopeCss(readFileSync(join(cssDist, "base.css"), "utf8"));
if (/(^|[\s,}])(body|html)\s*[,{]/.test(base.replace(/:where\([^)]*\)/g, ""))) throw new Error("base.css: قاعدهٔ سراسری بدون محدوده ماند");
const components = readdirSync(join(cssDist, "components"))
  .filter((f) => f.endsWith(".css"))
  .sort()
  .map((f) => readFileSync(join(cssDist, "components", f), "utf8"))
  .join("\n");
const layer = (n, c) => `@layer kashi.${n} {\n${c}\n}\n`;
writeFileSync(
  join(vendor, "css/kashi-wp.css"),
  `/* @kashi-ui/css ${manifest.version} برای وردپرس: پایه فقط داخل عنصرهای کاشی؛ ساختگی با apps/wordpress/scripts/build.mjs */\n@layer kashi.tokens, kashi.base, kashi.components;\n` +
    layer("tokens", tokens) +
    layer("base", base) +
    layer("components", components),
);

// ---------- اعتبارسنج‌های PHP (ports/php) ----------

const lib = join(PLUGIN, "lib/persian");
rmSync(lib, { recursive: true, force: true });
mkdirSync(lib, { recursive: true });
for (const f of readdirSync(repo("ports/php/src")).filter((f) => f.endsWith(".php"))) copyFileSync(repo(`ports/php/src/${f}`), join(lib, f));
copyFileSync(repo("ports/php/LICENSE"), join(lib, "LICENSE"));

// ---------- ترجمه: kashi.pot و فارسی ----------

const FUNCS = /\b(?:__|_e|esc_html__|esc_html_e|esc_attr__|esc_attr_e)\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'kashi'\s*\)/g;
const strings = new Map(); // msgid → [ref]
const add = (s, ref) => strings.set(s, [...(strings.get(s) ?? []), ref]);
add("Kashi", "kashi.php");
add("Persian design system for WordPress: every Kashi web component as a block, shortcode and Elementor widget, Persian form fields with server-side validation, and WooCommerce checkout fields.", "kashi.php");
function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) {
      if (!["vendor", "lib", "languages"].includes(f.name)) walk(p);
    } else if (f.name.endsWith(".php")) {
      const src = readFileSync(p, "utf8");
      for (const m of src.matchAll(FUNCS)) add(m[1].replace(/\\'/g, "'"), p.slice(PLUGIN.length + 1));
    }
  }
}
walk(PLUGIN);

const handFa = JSON.parse(readFileSync(here("i18n/fa_IR.json"), "utf8"));
const genFa = Object.fromEntries(defs.map((d) => [d.titleEn, d.titleFa]));
const fa = { ...genFa, ...handFa };
const missing = [...strings.keys()].filter((s) => !fa[s]);

// عنوان بلوک و ویجت باید نام کوتاه کامپوننت باشد، نه تکه‌ای از توضیح مستندات (مثل «۳۱ استان» یا «فیلد متنی که…»).
// اگر عنوانی که از elements.ts درآمده این شکلی است، نام درستش را در i18n/fa_IR.json بنویسید.
const titles = Object.fromEntries(defs.map((d) => [d.tag, fa[d.titleEn]]));
const badTitles = Object.entries(titles).filter(([, t]) => /^[0-9۰-۹]|[«»"“”'<]|(^|\s)که(\s|$)/.test(t) || t.split(/\s+/).length > 4);
if (badTitles.length) throw new Error(`عنوان فارسی این‌ها شبیه توضیح است؛ در apps/wordpress/i18n/fa_IR.json نام کوتاه بدهید:\n${badTitles.map(([tag, t]) => `  ${tag}: ${t}`).join("\n")}`);

const po = (s) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
const POT_HEAD = `msgid ""\nmsgstr ""\n"Project-Id-Version: Kashi ${manifest.version}\\n"\n"Report-Msgid-Bugs-To: https://github.com/Sepantapouya/Kashi/issues\\n"\n"MIME-Version: 1.0\\n"\n"Content-Type: text/plain; charset=UTF-8\\n"\n"Content-Transfer-Encoding: 8bit\\n"\n"X-Domain: kashi\\n"\n`;
const entries = [...strings].sort(([a], [b]) => a.localeCompare(b));
const lang = join(PLUGIN, "languages");
mkdirSync(lang, { recursive: true });
writeFileSync(join(lang, "kashi.pot"), POT_HEAD + "\n" + entries.map(([s, refs]) => `#: ${[...new Set(refs)].join(" ")}\nmsgid ${po(s)}\nmsgstr ""\n`).join("\n"));
writeFileSync(
  join(lang, "kashi-fa_IR.po"),
  POT_HEAD.replace('"X-Domain', '"Language: fa_IR\\n"\n"Plural-Forms: nplurals=1; plural=0;\\n"\n"X-Domain') +
    "\n" +
    entries.map(([s, refs]) => `#: ${[...new Set(refs)].join(" ")}\nmsgid ${po(s)}\nmsgstr ${po(fa[s] ?? "")}\n`).join("\n"),
);

/** فایل .mo (قالب دودویی GNU gettext) */
function mo(map) {
  const keys = Object.keys(map).sort();
  const header = "Language: fa_IR\nMIME-Version: 1.0\nContent-Type: text/plain; charset=UTF-8\nContent-Transfer-Encoding: 8bit\nPlural-Forms: nplurals=1; plural=0;\n";
  const all = [["", header], ...keys.map((k) => [k, map[k]])];
  const enc = (s) => Buffer.from(s, "utf8");
  const ids = all.map(([k]) => enc(k));
  const strs = all.map(([, v]) => enc(v));
  const n = all.length;
  const headerSize = 28;
  const origTable = headerSize;
  const transTable = origTable + n * 8;
  let offset = transTable + n * 8;
  const buf = [];
  const tab1 = Buffer.alloc(n * 8);
  const tab2 = Buffer.alloc(n * 8);
  ids.forEach((b, i) => {
    tab1.writeUInt32LE(b.length, i * 8);
    tab1.writeUInt32LE(offset, i * 8 + 4);
    buf.push(b, Buffer.from([0]));
    offset += b.length + 1;
  });
  strs.forEach((b, i) => {
    tab2.writeUInt32LE(b.length, i * 8);
    tab2.writeUInt32LE(offset, i * 8 + 4);
    buf.push(b, Buffer.from([0]));
    offset += b.length + 1;
  });
  const head = Buffer.alloc(headerSize);
  head.writeUInt32LE(0x950412de, 0);
  head.writeUInt32LE(0, 4);
  head.writeUInt32LE(n, 8);
  head.writeUInt32LE(origTable, 12);
  head.writeUInt32LE(transTable, 16);
  head.writeUInt32LE(0, 20);
  head.writeUInt32LE(offset, 24);
  return Buffer.concat([head, tab1, tab2, ...buf]);
}
const used = Object.fromEntries(entries.filter(([s]) => fa[s]).map(([s]) => [s, fa[s]]));
writeFileSync(join(lang, "kashi-fa_IR.mo"), mo(used));

writeFileSync(
  here("build-report.json"),
  JSON.stringify({ version: manifest.version, elements: defs.length, strings: strings.size, untranslated: missing, titles }, null, 2) + "\n",
);
console.log(`wordpress: ${defs.length} elements → blocks, shortcodes and Elementor widgets; ${strings.size} strings${missing.length ? `, ${missing.length} without Persian (see build-report.json)` : ", all translated to Persian"}`);
