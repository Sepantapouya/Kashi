// کارت «تازه در …» سربرگ سایت را هنگام ساختن PR نسخه خودکار به‌روز می‌کند تا انتشار هیچ‌وقت روی آن گیر نکند.
//
//   node scripts/featured.mjs prepare   پیش از `changeset version`: خط featured changesetها را نگه می‌دارد
//   node scripts/featured.mjs apply     بعد از آن: since را نسخهٔ جزئی تازه می‌کند و اگر featured بود، عنوان و پیوند و متن را
//
// در هر changeset (معمولاً همان که minor است) یک خط اختیاری:
//   <!-- featured: /docs/persian/invoice/ | فاکتور رسمی و ابزارهای ایرانی | متن یک‌جمله‌ای کارت | sheet -->
// بخش آخر (art) اختیاری است: sheet، icons، bars یا type. بدون هیچ خط featured، فقط since عوض می‌شود و محتوای قبلی می‌ماند.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const FILE = join(ROOT, "apps/docs/src/data/featured.ts");
const TMP = join(ROOT, "node_modules/.cache/kashi-featured.json");
const ARTS = ["sheet", "icons", "bars", "type"];

const mode = process.argv[2];

if (mode === "prepare") {
  const dir = join(ROOT, ".changeset");
  let found = null;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md") && x !== "README.md").sort()) {
    const text = readFileSync(join(dir, f), "utf8");
    const m = text.match(/<!--\s*featured:\s*([^|>]+?)\s*\|\s*([^|>]+?)\s*\|\s*([^|>]+?)\s*(?:\|\s*(\w+)\s*)?-->/);
    if (!m) continue;
    const minor = /:\s*(minor|major)\b/.test(text.split("---")[1] ?? "");
    // changeset minor بر patch مقدم است
    if (!found || (minor && !found.minor)) found = { href: m[1], title: m[2], text: m[3], art: ARTS.includes(m[4]) ? m[4] : undefined, minor, from: f };
  }
  mkdirSync(dirname(TMP), { recursive: true });
  writeFileSync(TMP, JSON.stringify(found));
  console.log(found ? `featured: ${found.title} (${found.from})` : "featured: خط featured در changesetها نیست؛ فقط نسخه عوض می‌شود");
} else if (mode === "apply") {
  const version = JSON.parse(readFileSync(join(ROOT, "packages/react/package.json"), "utf8")).version;
  const since = version.split(".").slice(0, 2).join(".");
  const found = existsSync(TMP) ? JSON.parse(readFileSync(TMP, "utf8")) : null;
  let src = readFileSync(FILE, "utf8");
  const old = src.match(/since: "([\d.]+)"/)?.[1];
  const set = (key, value) => {
    const re = new RegExp(`(\\n  ${key}: )"(?:[^"\\\\]|\\\\.)*"`);
    if (!re.test(src)) throw new Error(`featured.ts: ${key} پیدا نشد`);
    src = src.replace(re, `$1${JSON.stringify(value)}`);
  };
  set("since", since);
  if (found && old !== since) {
    const page = found.href.replace(/^\/|\/$/g, "");
    if (!existsSync(join(ROOT, "apps/docs/src/pages", `${page}.mdx`)) && !existsSync(join(ROOT, "apps/docs/src/pages", `${page}.astro`)) && !existsSync(join(ROOT, "apps/docs/src/pages", page, "index.astro"))) {
      throw new Error(`featured: صفحهٔ ${found.href} (از ${found.from}) وجود ندارد`);
    }
    set("href", found.href);
    set("title", found.title);
    set("text", found.text);
    if (found.art) set("art", found.art);
  }
  writeFileSync(FILE, src);
  rmSync(TMP, { force: true });
  console.log(`featured: since ${old} → ${since}${found && old !== since ? `، «${found.title}»` : ""}`);
} else {
  console.error("استفاده: node scripts/featured.mjs prepare|apply");
  process.exit(1);
}
