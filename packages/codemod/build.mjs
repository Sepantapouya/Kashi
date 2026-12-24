// فهرست کامپوننت‌های کاشی برای دستور «kashi-codemod health»: نام React، تگ و کلاس CSS هر صفحهٔ مستندات.
// پکیج منتشرشده به سایت دسترسی ندارد؛ این فهرست با خود پکیج می‌رود (اجرا: npm run build -w @kashi-ui/codemod، پس از ساخت css)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { collectDocs } from "../mcp/src/docs-to-md.mjs";
import { nav } from "../../apps/docs/src/data/nav.ts";
import { ELEMENT_DOCS } from "../../apps/docs/src/data/elements.ts";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const byName = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

const elementDoc = (slug) => ELEMENT_DOCS[`/docs/${slug}/`];

export function buildCatalog() {
  const docs = collectDocs(at("../../apps/docs/src/pages/docs"), nav).filter((d) => /^(components|persian)\//.test(d.slug));
  const kebab = (c) => c.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  const titles = {}, react = {}, tags = {};
  for (const d of docs) {
    if (d.components.length || elementDoc(d.slug)) titles[d.slug] = d.title;
    // صفحهٔ خود کامپوننت جلوتر از صفحه‌ای است که آن را کنار بقیه نشان می‌دهد
    for (const c of d.components) if (!react[c] || kebab(c) === d.slug.split("/")[1]) react[c] = d.slug;
    for (const t of elementDoc(d.slug)?.tags ?? []) tags[t] ??= d.slug;
  }
  const css = readFileSync(at("../css/dist/kashi.css"), "utf8");
  const classes = [...new Set([...css.matchAll(/\.(k-[a-z][a-z0-9]*(?:-[a-z0-9]+)*)(?![\w-])/g)].map((m) => m[1]))].sort();
  return { titles: byName(titles), react: byName(react), tags: byName(tags), classes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const catalog = buildCatalog();
  writeFileSync(at("./src/catalog.json"), JSON.stringify(catalog, null, 1) + "\n");
  console.log(`codemod: ${Object.keys(catalog.react).length} React components, ${Object.keys(catalog.tags).length} tags, ${catalog.classes.length} classes`);
}
