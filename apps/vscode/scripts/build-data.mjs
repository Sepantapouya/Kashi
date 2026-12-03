// داده‌های افزونهٔ VS Code را از منبع خود کاشی می‌سازد؛ هیچ فهرستی دستی نوشته نمی‌شود:
//   کلاس‌های k-*        از packages/css/dist/kashi.css و توضیح بالای فایل CSS هر کامپوننت
//   کامپوننت‌های React  از import صفحه‌های مستندات (نام، عنوان، توضیح و نشانی صفحه)
//   وب کامپوننت‌ها      از packages/elements/dist/manifest.json و apps/docs/src/data/elements.ts (ویژگی‌ها با توضیح)
//   snippetها           از اولین نمونهٔ زندهٔ هر صفحه (React) و نمونهٔ HTML هر وب کامپوننت
// پیش از اجرا: npm run build (برای css و elements). خروجی در data/ و snippets/.
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const HERE = new URL("..", import.meta.url).pathname;
const ROOT = join(HERE, "../..");
const DOCS = join(ROOT, "apps/docs/src");
const SITE = "https://kashi.sepantapouya.com";

const { ELEMENT_DOCS } = await import(join(DOCS, "data/elements.ts"));
const { EN_COMPONENTS } = await import(join(DOCS, "data/en.ts"));
const EN = new Map(EN_COMPONENTS.flatMap((g) => g.items).map(([slug, name, text]) => [slug, { name, text }]));

const front = (src) => {
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  const get = (k) => m?.[1].match(new RegExp(`^${k}:\\s*(.+)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "");
  return { title: get("title"), description: get("description") };
};

// ———————— صفحه‌های مستندات و کامپوننت‌های React
const pages = [];
for (const section of ["components", "persian"]) {
  const dir = join(DOCS, "pages/docs", section);
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".mdx")).sort()) {
    const src = readFileSync(join(dir, f), "utf8");
    const slug = f.replace(/\.mdx$/, "");
    const href = `/docs/${section}/${slug}/`;
    const { title, description } = front(src);
    // اولین بلوک «import { … } from "@kashi-ui/react"» در کد صفحه (همان که کارت نصب نشان می‌دهد)
    const imp = src.match(/```tsx\nimport \{([^}]+)\} from "@kashi-ui\/react";?\n```/);
    const components = imp ? imp[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0]).filter((s) => /^[A-Z]/.test(s)) : [];
    // اولین نمونهٔ زنده با کد React
    const demo = src.match(/<Demo[^>]*\scode=\{`([\s\S]*?)`\}/);
    pages.push({ slug, section, href, title, description, components, demo: demo?.[1].replace(/\\`/g, "`").replace(/\\\$\{/g, "${") });
  }
}

const components = {};
for (const p of pages) {
  for (const name of p.components) {
    if (components[name]) continue;
    const en = EN.get(p.slug);
    components[name] = { title: p.title, description: p.description, en: en?.text, href: SITE + p.href };
  }
}

// ———————— کلاس‌های k-* با توضیح فایل CSS هر کامپوننت
const css = readFileSync(join(ROOT, "packages/css/dist/kashi.css"), "utf8");
const allClasses = [...new Set([...css.matchAll(/\.(k-[a-z0-9]+(?:[_-]{1,2}[a-z0-9]+)*)/g)].map((m) => m[1]))].sort();
const cssDir = join(ROOT, "packages/css/src/components");
const fileDoc = {};
for (const f of readdirSync(cssDir).filter((x) => x.endsWith(".css"))) {
  const src = readFileSync(join(cssDir, f), "utf8");
  const head = src.match(/^\/\*([\s\S]*?)\*\//)?.[1] ?? "";
  const first = head.split("\n").map((l) => l.replace(/^\s*\*?\s?/, "").trim()).find(Boolean) ?? "";
  for (const [, cls] of src.matchAll(/^\.(k-[a-z0-9-]+)\s*[{,]/gm)) fileDoc[cls] ??= { doc: first, file: f.replace(/\.css$/, "") };
}
const pageBySlug = new Map(pages.map((p) => [p.slug, p]));
const classes = allClasses.map((name) => {
  const base = name.split("__")[0].split("--")[0];
  const info = fileDoc[base] ?? fileDoc[name] ?? null;
  const page = info && (pageBySlug.get(info.file) ?? pageBySlug.get(base.replace(/^k-/, "")));
  const kind = name.includes("__") ? "part" : name.includes("--") ? "modifier" : "block";
  return { name, kind, doc: info?.doc ?? "", href: page ? SITE + page.href : undefined };
});

// ———————— وب کامپوننت‌ها
const manifest = JSON.parse(readFileSync(join(ROOT, "packages/elements/dist/manifest.json"), "utf8"));
const docForTag = {};
for (const [path, d] of Object.entries(ELEMENT_DOCS)) for (const t of d.tags) docForTag[t] ??= { path, d };
const attrDoc = (d, attr) => {
  const row = d?.attrs.find(([names]) => names.split("/").map((s) => s.trim()).includes(attr));
  return row ? [row[3], row[1] && `مقدار: ${row[1]}`, row[2] && `پیش‌فرض: ${row[2]}`].filter(Boolean).join(" · ") : undefined;
};
const elements = manifest.elements.map((e) => {
  const ref = docForTag[e.tag];
  const page = ref && pages.find((p) => p.href === ref.path);
  const item = ref?.d.items?.find(([t]) => t === e.tag)?.[1];
  return {
    tag: e.tag,
    description: item ?? page?.description ?? "",
    href: ref ? SITE + ref.path + "#وب-کامپوننت" : undefined,
    attributes: e.attributes.map((a) => ({ name: a, description: attrDoc(ref?.d, a) })),
    events: (ref?.d.api ?? []).filter(([n]) => n.startsWith("kashi-")).map(([n, t]) => ({ name: n.split("/")[0].trim(), description: t })),
  };
});

// VS Code HTML custom data: تگ و ویژگی‌ها با توضیح در فایل‌های HTML، Vue، Svelte و Astro
const customData = {
  version: 1.1,
  tags: elements.map((e) => ({
    name: e.tag,
    description: { kind: "markdown", value: [e.description, e.events.length ? `رویدادها: ${e.events.map((x) => `\`${x.name}\``).join("، ")}` : ""].filter(Boolean).join("\n\n") },
    attributes: e.attributes.map((a) => ({ name: a.name, ...(a.description ? { description: a.description } : {}) })),
    ...(e.href ? { references: [{ name: "مستندات کاشی", url: e.href }] } : {}),
  })),
};

// ———————— توکن‌ها (--k-*) با مقدار تم روشن، برای پیشنهاد داخل var() در CSS
const tokensCss = readFileSync(join(ROOT, "packages/tokens/dist/tokens.css"), "utf8");
const tokens = [];
const seenTok = new Set();
for (const [, name, value] of tokensCss.matchAll(/(--k-[a-z0-9_-]+)\s*:\s*([^;]+);/g)) {
  if (seenTok.has(name)) continue;
  seenTok.add(name);
  tokens.push({ name, value: value.trim() });
}

// ———————— snippetها
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\$/g, "\\$").replace(/}/g, "\\}");
const reactSnippets = {};
for (const p of pages) {
  if (!p.demo || !p.components.length) continue;
  const code = p.demo.trim();
  if (code.length > 1200) continue;
  const main = p.components[0];
  reactSnippets[`Kashi ${main}`] = {
    prefix: [`k-${p.slug}`, `kashi ${p.slug}`, `<${main}`],
    body: esc(code).split("\n"),
    description: `${p.title} — ${p.description ?? ""}`.slice(0, 200),
    scope: "javascriptreact,typescriptreact",
  };
}
const htmlSnippets = {};
for (const [path, d] of Object.entries(ELEMENT_DOCS)) {
  const page = pages.find((p) => p.href === path);
  const tag = d.tags[0];
  if (d.html.includes("<script")) continue;
  htmlSnippets[`Kashi <${tag}>`] = {
    prefix: [tag, `k-${tag.replace(/^kashi-/, "")}`],
    body: esc(d.html.trim()).split("\n"),
    description: `${page?.title ?? tag} — وب کامپوننت کاشی`,
    scope: "html,vue,svelte,astro,php,blade",
  };
}

mkdirSync(join(HERE, "data"), { recursive: true });
mkdirSync(join(HERE, "snippets"), { recursive: true });
const write = (f, v) => writeFileSync(join(HERE, f), JSON.stringify(v, null, 1) + "\n");
write("data/kashi.json", { site: SITE, classes, components, elements, tokens });
write("data/html-custom-data.json", customData);
write("snippets/react.code-snippets", reactSnippets);
write("snippets/html.code-snippets", htmlSnippets);
console.log(`vscode: ${classes.length} classes, ${tokens.length} tokens, ${Object.keys(components).length} React components, ${elements.length} elements, ${Object.keys(reactSnippets).length} + ${Object.keys(htmlSnippets).length} snippets`);
if (!existsSync(join(ROOT, "packages/css/dist/kashi.css"))) process.exit(1);
