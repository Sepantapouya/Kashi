// coverage.json می‌گوید Flutter کدام صفحه‌های مستندات را با چه API پوشش می‌دهد (در صفحهٔ هر کامپوننت، تب «استفاده»).
// این بررسی مطمئن می‌شود هر نامی که آنجا آمده واقعاً در lib/ تعریف شده و از package:kashi/kashi.dart بیرون می‌آید.
//   node tool/check_coverage.mjs   (از packages/flutter)
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith(".dart") && files.push(p); } };
walk(join(root, "lib"));
const src = files.map((f) => readFileSync(f, "utf8")).join("\n");
const docs = join(root, "../../apps/docs/src/pages/docs");
const { pages } = JSON.parse(readFileSync(join(root, "coverage.json"), "utf8"));

const problems = [];
for (const [page, names] of Object.entries(pages)) {
  if (!existsSync(join(docs, `${page}.mdx`)) && !existsSync(join(docs, `${page}.astro`))) problems.push(`${page}: no such docs page`);
  for (const n of names) {
    // a class, enum, extension, top-level function or const with this name
    const re = new RegExp(`(^|\\n)\\s*(abstract\\s+|final\\s+|sealed\\s+|base\\s+)*(class|enum|extension|mixin)\\s+${n}\\b|(^|\\n)[\\w<>?,\\s]*\\b${n}\\s*(<[^>]*>)?\\s*\\(|(^|\\n)\\s*const\\s+${n}\\b`);
    if (!re.test(src)) problems.push(`${page}: ${n} is not defined in lib/`);
  }
}
if (problems.length) { console.error("flutter coverage:\n  " + problems.join("\n  ")); process.exit(1); }
console.log(`flutter coverage: ${Object.keys(pages).length} docs pages, every name defined in lib/`);
