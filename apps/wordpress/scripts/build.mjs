// افزونهٔ وردپرس کاشی را از @kashi-ui/elements/manifest.json می‌سازد؛ مثل Vue و Svelte، هیچ کامپوننتی دستی نوشته نمی‌شود.
//
//   node apps/wordpress/scripts/build.mjs
//
// خروجی (همه ساختگی و در .gitignore):
//   kashi/generated/index.php             فهرست سبک عنصرها (عنوان، گروه، نام ویژگی‌ها، CSS لازم)؛ در همهٔ صفحه‌ها خوانده می‌شود
//   kashi/generated/elements/<slug>.php   تعریف کامل هر عنصر؛ فقط وقتی همان عنصر لازم است خوانده می‌شود
//   kashi/generated/elementor-widgets.php یک کلاس ویجت المنتور برای هر عنصر
//   kashi/assets/vendor/elements/*        نسخهٔ CDN با بارگذاری تنبل از @kashi-ui/elements
//   kashi/assets/vendor/css/*             CSS کاشی (پایهٔ محدودشده به عنصرها تا قالب سایت به هم نریزد) و فونت‌ها:
//                                         kashi-core.css + c/<component>.css برای سایت، kashi-wp.css همهٔ c/ یکجا برای ویرایشگر
//   kashi/lib/persian/*                   اعتبارسنج‌های PHP از ports/php (همان منطق front end)
//   kashi/languages/*                     kashi.pot و ترجمهٔ فارسی (.po و .mo)
//
// برچسب ویژگی‌ها، گروه‌ها، فیلدهای بدون کد و بخش‌های استایل در schema.mjs است.
// عنوان و توضیح فارسی هر عنصر و نوع هر ویژگی از apps/docs/src/data/elements.ts (همان منبع صفحه‌های مستندات) خوانده می‌شود.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { ATTR_LABELS, DEFAULTS, GROUPS, ICONS_FOR, LABELS_FOR, NOT_OPTIONS, OPTIONS, OPTION_LABELS, PARTS_SLUGS, STRUCT, TECHNICAL, TOKENS, partsFor } from "./schema.mjs";

/** ارتفاع این‌ها از توکن می‌آید؛ وقتی کاربر فاصلهٔ داخلی می‌دهد باید ارتفاع آزاد شود وگرنه فاصلهٔ بالا و پایین اثری ندارد (قابلیت x) */
const FIXED_HEIGHT = /\.k-(btn|input|toggle|tabs__tab)(?![\w-])/;

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const repo = (p) => fileURLToPath(new URL(`../../../${p}`, import.meta.url));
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

const groupOf = Object.fromEntries(Object.entries(GROUPS).flatMap(([g, x]) => x.items.split(" ").map((slug) => [slug, g])));
/** مقدار پیش‌فرض «سطح» و شماره‌ها رشته است، چون کنترل‌های المنتور رشته برمی‌گردانند */
const structFor = (slug) => (STRUCT[slug] ?? []).map((p) => ({ ...p, rows: p.rows?.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "number" ? String(v) : v]))) }));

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
    const d = { ...(ad[a] ?? { ...controlFor("", a), help: "", docDefault: "" }) };
    const key = `${slug}.${a}`;
    const fixed = NOT_OPTIONS.has(key) ? undefined : key in OPTIONS ? OPTIONS[key] : d.type === "boolean" || d.type === "select" ? undefined : OPTIONS[a];
    if (fixed === null || NOT_OPTIONS.has(key)) d.type = "text";
    else if (fixed) Object.assign(d, { type: "select", options: fixed });
    // فقط «false» یا «true | false»: ویژگی‌ای که خودش روشن است و خاموشش attr="false" است → کلید روشن و خاموش
    if (d.type === "select" && !fixed && d.options.includes("false") && d.options.every((o) => o === "false" || o === "true")) d.type = "onoff";
    let def = s.attrs[a] ?? DEFAULTS[key];
    if (d.type === "boolean") def = def !== undefined;
    else if (d.type === "onoff") def = def !== "false";
    else if (def === true) def = "";
    else def ??= "";
    if (d.type === "select" && def && !d.options.includes(def)) d.options = [...d.options, def];
    attributes[a] = { label: LABELS_FOR[key] ?? ATTR_LABELS[a] ?? null, technical: TECHNICAL.has(a) && !(key in LABELS_FOR), type: d.type, ...(d.type === "select" ? { options: ["", ...d.options.filter((o) => o !== "")] } : {}), default: def, help: d.help };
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
    group: groupOf[slug],
    icon: ICONS_FOR[slug] ?? "apps",
    struct: structFor(slug),
  };
});
for (const slug of [...Object.keys(STRUCT), ...PARTS_SLUGS, ...Object.keys(groupOf), ...Object.keys(ICONS_FOR)]) {
  if (!defs.some((d) => d.slug === slug)) throw new Error(`schema.mjs: ${slug} در manifest نیست`);
}
const noGroup = defs.filter((d) => !d.group).map((d) => d.slug);
if (noGroup.length) throw new Error(`این عنصرها در schema.mjs گروه ندارند: ${noGroup.join("، ")}`);
for (const d of defs) {
  const bad = Object.entries(d.attributes).filter(([, a]) => !a.label && !a.technical).map(([a]) => a);
  if (bad.length) throw new Error(`${d.tag}: برچسب این ویژگی‌ها را در schema.mjs بنویسید: ${bad.join("، ")}`);
  for (const part of d.struct) {
    const t = part.to;
    const target = t?.attr ?? t?.prop;
    if (target && !(t.attr ? d.attributes[target] : d.properties.includes(target))) throw new Error(`${d.tag}: ${target} نه ویژگی است و نه property`);
    if (t?.attr) d.attributes[target].built = true; // از فیلدهای بدون کد پر می‌شود
  }
}

// ---------- کدام CSS برای کدام عنصر ----------

const CSS_DIR = repo("packages/css/dist/components");
const ELEMENTS_DIST = repo("packages/elements/dist");
const CSS_FILES = Object.fromEntries(
  readdirSync(CSS_DIR).filter((f) => f.endsWith(".css")).sort().map((f) => [f.slice(0, -4), readFileSync(join(CSS_DIR, f), "utf8")]),
);
const stripComments = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "");
const blocksIn = (text) => new Set([...text.matchAll(/(?<![\w-])k-([a-z0-9]+(?:-[a-z0-9]+)*)/g)].map((m) => m[1]));
/** پیشوند کلاس → فایلی که ریشهٔ آن کلاس در آن تعریف شده */
const CLASS_FILE = {};
for (const [file, css] of Object.entries(CSS_FILES)) {
  for (const m of stripComments(css).matchAll(/(?:^|[},])\s*(?:@[^{]+\{\s*)?\.k-([a-z0-9]+(?:-[a-z0-9]+)*)(?=[\s{,:.>\[]|$)/gm)) CLASS_FILE[m[1]] ??= file;
}
for (const file of Object.keys(CSS_FILES)) if (blocksIn(stripComments(CSS_FILES[file])).has(file)) CLASS_FILE[file] = file;

/** کد یک ماژول همراه هر چه import می‌کند؛ رشته‌های کلاس و تگ‌های درونی از آن پیدا می‌شود */
const moduleCache = {};
function moduleSource(name, seen = new Set()) {
  if (seen.has(name)) return "";
  seen.add(name);
  const src = (moduleCache[name] ??= readFileSync(join(ELEMENTS_DIST, `${name}.js`), "utf8"));
  return src + [...src.matchAll(/from\s*["']\.\/([\w-]+)\.js["']/g)].map((m) => moduleSource(m[1], seen)).join("\n");
}
/** states.css حالت‌های مشترک (بارگذاری، خطا) است و همیشه لازم است */
const ALWAYS = ["states"];
function cssMap(list) {
  const direct = {};
  const filesOf = (text) => [...blocksIn(text)].map((b) => CLASS_FILE[b] ?? CLASS_FILE[b.replace(/-[a-z0-9]+$/, "")]).filter(Boolean);
  for (const d of list) direct[d.tag] = new Set(filesOf(moduleSource(d.module)));
  const out = {};
  for (const d of list) {
    const own = JSON.stringify(d.struct) + d.content;
    const set = new Set([...direct[d.tag], ...filesOf(own)]);
    for (const [, tag] of (own + moduleSource(d.module)).matchAll(/<(kashi-[a-z-]+)/g)) for (const f of direct[tag] ?? []) set.add(f);
    // یک فایل CSS گاهی روی کلاس فایل دیگری سوار است (k-btn داخل اسلایدر)
    out[d.tag] = [...new Set([...set, ...ALWAYS])].sort();
  }
  return out;
}
/** CSS بخش‌های خود عنصر (نه هر چه ماژولش دارد)، برای اینکه زبانهٔ استایل فقط رنگ‌های مؤثر را نشان دهد */
const ownCss = (tag) => {
  const d = defs.find((x) => x.tag === tag);
  const files = new Set(partsFor(d.slug).flatMap(([, sel]) => [...blocksIn(sel)]).map((b) => CLASS_FILE[b]).filter(Boolean));
  return files.size ? [...files].map((f) => stripComments(CSS_FILES[f])).join("\n") : null;
};
const tokensOf = (tag) => {
  const css = ownCss(tag);
  return Object.entries(TOKENS).filter(([, [, vars]]) => css === null || vars.some((v) => css.includes(v))).map(([id]) => id);
};
const scaleOf = (tag) => {
  const css = ownCss(tag) ?? "--k-radius --k-text --k-control";
  return [/--k-radius/.test(css) && "radius", /--k-(control|space)/.test(css) && "density", /--k-(text-(xs|sm|md|lg|xl|\d)|type-)/.test(css) && "text"].filter(Boolean);
};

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

/** «English|فارسی» → __( 'English', 'kashi' ) و فارسی‌اش برای فایل ترجمه */
const schemaFa = {};
const T = (pair) => {
  const i = pair.indexOf("|");
  const [en, faText] = [pair.slice(0, i), pair.slice(i + 1)];
  if (i < 0 || !en || !faText) throw new Error(`schema.mjs: متن دوزبانه نیست: ${pair}`);
  schemaFa[en] ??= faText;
  return raw(`__( ${php(en)}, 'kashi' )`);
};
const optionLabel = (o, own) => (own?.[o] ? T(own[o]) : OPTION_LABELS[o] ? T(OPTION_LABELS[o]) : o);
const fieldPhp = (x) => ({
  type: x.type,
  label: T(x.label),
  ...(x.help ? { help: T(x.help) } : {}),
  ...(x.default !== undefined ? { default: typeof x.default === "number" ? String(x.default) : x.default } : {}),
  ...(x.options ? { options: Object.fromEntries(x.options.map((o) => [o, x.raw ? o : optionLabel(o, x.optionLabels)])) } : {}),
});
const fieldsPhp = (fs) => Object.fromEntries(Object.entries(fs).map(([k, x]) => [k, fieldPhp(x)]));
const structPhp = (parts) =>
  Object.fromEntries(
    parts.map(({ id, label, fields, extra, ...p }) => [
      id,
      { ...Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)), label: T(label), fields: fieldsPhp(fields), ...(extra ? { extra: fieldsPhp(extra) } : {}) },
    ]),
  );

rmSync(join(PLUGIN, "generated"), { recursive: true, force: true });
mkdirSync(join(PLUGIN, "generated/elements"), { recursive: true });
const cssOf = cssMap(defs);
writeFileSync(
  join(PLUGIN, "generated/index.php"),
  HEADER +
    `/* Elements in @kashi-ui/elements ${manifest.version}: ${defs.length} */\nreturn ${php(
      Object.fromEntries(defs.map((d) => [d.tag, { slug: d.slug, title: raw(`__( ${php(d.titleEn)}, 'kashi' )`), group: d.group, attrs: Object.keys(d.attributes).join(" "), css: cssOf[d.tag].join(" ") }])),
    )};\n`,
);
writeFileSync(join(PLUGIN, "generated/css.php"), HEADER + `/* CSS class prefix → file in assets/vendor/css/c/ */\nreturn ${php(CLASS_FILE)};\n`);
writeFileSync(
  join(PLUGIN, "generated/groups.php"),
  HEADER + `return ${php(Object.fromEntries(Object.entries(GROUPS).map(([id, g]) => [id, { label: T(g.label), help: T(g.help) }])))};\n`,
);
for (const d of defs) {
  writeFileSync(
    join(PLUGIN, `generated/elements/${d.slug}.php`),
    HEADER +
      `return ${php({
        tag: d.tag,
        slug: d.slug,
        name: d.name,
        module: d.module,
        group: d.group,
        icon: d.icon,
        title: raw(`__( ${php(d.titleEn)}, 'kashi' )`),
        summary: d.summary,
        docs: d.docs,
        attributes: Object.fromEntries(
          Object.entries(d.attributes).map(([a, x]) => [
            a,
            { type: x.type, label: x.label ? T(x.label) : a, ...(x.options ? { options: Object.fromEntries(x.options.map((o) => [o, o === "" ? "" : optionLabel(o)])) } : {}), default: x.default, help: x.help, ...(x.technical ? { technical: true } : {}), ...(x.built ? { built: true } : {}) },
          ]),
        ),
        properties: d.properties,
        model: d.model,
        content: d.content,
        struct: structPhp(d.struct),
        style: { tokens: tokensOf(d.tag), scale: scaleOf(d.tag), parts: partsFor(d.slug).map(([label, selector, caps, active]) => ({ label: T(label), selector, caps: caps + (caps.includes("p") && FIXED_HEIGHT.test(selector) ? "x" : ""), ...(active ? { active } : {}) })) },
      })};\n`,
  );
}
writeFileSync(join(PLUGIN, "generated/tokens.php"), HEADER + `return ${php(Object.fromEntries(Object.entries(TOKENS).map(([id, [label, vars]]) => [id, { label: T(label), vars }])))};\n`);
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
/**
 * رنگ برند سایت یا یک ویجت (--kashi-wp-brand) به همهٔ پله‌های برند تبدیل می‌شود. پلهٔ ۶۰۰ خود رنگ است، چون دکمه‌ها و
 * بخش‌های پررنگ از آن پله‌اند؛ پس رنگی که کاربر انتخاب می‌کند دقیقاً همان دیده می‌شود.
 */
const BRAND_MIX = { 50: "white 92%", 100: "white 84%", 200: "white 68%", 300: "white 48%", 400: "white 28%", 500: "white 12%", 600: "", 700: "black 14%", 800: "black 30%", 900: "black 45%", 950: "black 62%" };
const brandScale = Object.entries(BRAND_MIX).map(([k, mix]) => `--k-brand-${k}: ${mix ? `color-mix(in oklab, var(--kashi-wp-brand), ${mix})` : "var(--kashi-wp-brand)"};`).join(" ");
/** متغیرهایی که در :root از ضریب گردی، تراکم و اندازهٔ متن ساخته می‌شوند؛ برای تغییر در یک ویجت باید همان‌جا دوباره حساب شوند */
const rootVars = [...tokens.matchAll(/^ {2}(--k-[\w-]+):\s*([^;]+);/gm)].filter((m) => m.index < tokens.indexOf('[data-theme="dark"]'));
const scaled = new Set(["--k-radius-factor", "--k-density", "--k-text-scale"]);
const derived = [];
for (let grew = true; grew; ) {
  grew = false;
  for (const [, name, value] of rootVars) if (!scaled.has(name) && [...scaled].some((v) => value.includes(`var(${v})`))) { scaled.add(name); derived.push(`${name}: ${value};`); grew = true; }
}
const wpTokens = `.kashi-brand { ${brandScale} }
.kashi-brand, .kashi-brand [data-theme] { --k-chart-1: var(--k-brand-600); }
.kashi-dark-text { --k-text-on-brand: #0b0d12; }
.kashi-scaled { ${derived.join(" ")} }
`;
/**
 * پوسته‌های وردپرس و المنتور روی button، input، table و عنوان‌ها استایل بدون لایه می‌گذارند و هر چه در @layer باشد به آن می‌بازد
 * (دکمه‌ها رنگ و قاب پوسته را می‌گرفتند). پس اینجا لایه‌ای نیست و هر سلکتور با :not(#_) قوی می‌شود؛ ترتیب درونی کاشی همان می‌ماند:
 *   ۱ بازگشت عنصرهای کاشی به حالت خام مرورگر · ۲ پایه · ۳ کامپوننت‌ها · زبانهٔ استایل المنتور از همه بالاتر است (class-kashi-elementor-widget.php)
 */
const splitSelectors = (sel) => {
  const out = [""];
  let depth = 0;
  for (const ch of sel) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && !depth) out.push("");
    else out[out.length - 1] += ch;
  }
  return out.map((x) => x.trim());
};
const boostSelector = (sel, boost) => {
  const type = sel.match(/^(\*|[a-zA-Z][\w-]*)/)?.[0] ?? "";
  return type + boost + sel.slice(type.length);
};
function strong(css, boost) {
  const clean = stripComments(css);
  let out = "";
  let i = 0;
  while (i < clean.length) {
    const open = clean.indexOf("{", i);
    if (open < 0) break;
    const head = clean.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    for (; j < clean.length && depth; j++) depth += clean[j] === "{" ? 1 : clean[j] === "}" ? -1 : 0;
    const inner = clean.slice(open + 1, j - 1);
    if (/^@(media|supports|container)/.test(head)) out += `${head} {${strong(inner, boost)}}\n`;
    else if (head.startsWith("@")) out += `${head} {${inner}}\n`;
    else out += `${splitSelectors(head).map((x) => boostSelector(x, boost)).join(", ")} {${inner}}\n`;
    i = j;
  }
  return out;
}
// خود عنصرهای کاشی کنار می‌مانند: پوسته به آن‌ها استایل نمی‌دهد و revert، عنصر تودرتو (ردیف داخل فهرست) را از block به inline برمی‌گرداند
const RAW = `${SCOPE} :where([class^="k-"], [class*=" k-"], :is(.k-table, .k-invoice, .k-calendar__grid, .k-diff__table, .k-sr-only) :is(table, thead, tbody, tfoot, tr, th, td, caption, dl, dt, dd), summary.k-accordion__trigger):where(:not(svg, svg *, img, iframe, video, canvas, ${defs.map((d) => d.tag).join(", ")}))`;
const wpBase =
  strong(`${RAW} { all: revert; }`, ":not(#_)") +
  strong(base, ":not(#_)") +
  // body کاشی در وردپرس نیست؛ رنگ و قلم متن از ریشهٔ هر کامپوننت می‌آید
  `${SCOPE} { color: var(--k-text-primary); font-family: var(--k-type-body-family); font-size: var(--k-type-body-size); line-height: var(--k-type-body-leading); }\n`;
/** توضیح‌ها و فاصله‌های اضافه حذف می‌شوند؛ رشته‌ها و url() دست نمی‌خورند و چیزی بازنویسی نمی‌شود */
const min = (css) =>
  css
    .split(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\*[\s\S]*?\*\/)/)
    .map((x, i) => (i % 2 ? (x.startsWith("/*") ? "" : x) : x.replace(/\s+/g, " ").replace(/ ?([{};]) ?/g, "$1").replace(/, /g, ",").replace(/;}/g, "}")))
    .join("");
const NOTE = `/* @kashi-ui/css ${manifest.version} برای وردپرس؛ ساختگی با apps/wordpress/scripts/build.mjs */\n`;
const core = tokens + wpBase + wpTokens;
const componentCss = (css) => strong(css, ":not(#_#_)");
writeFileSync(join(vendor, "css/kashi-core.css"), NOTE + min(core));
mkdirSync(join(vendor, "css/c"), { recursive: true });
for (const [name, css] of Object.entries(CSS_FILES)) writeFileSync(join(vendor, `css/c/${name}.css`), min(componentCss(css)));
writeFileSync(join(vendor, "css/kashi-wp.css"), NOTE + min(componentCss(Object.values(CSS_FILES).join("\n"))));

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
const fa = { ...schemaFa, ...genFa, ...handFa };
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
  JSON.stringify({ version: manifest.version, elements: defs.length, strings: strings.size, untranslated: missing, titles, css: cssOf }, null, 2) + "\n",
);
console.log(`wordpress: ${defs.length} elements → blocks, shortcodes and Elementor widgets; ${strings.size} strings${missing.length ? `, ${missing.length} without Persian (see build-report.json)` : ", all translated to Persian"}`);
