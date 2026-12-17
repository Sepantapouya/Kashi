// سقف‌های پلن رایگان Cloudflare Workers برای سایت ساخته‌شده: ۲۰٬۰۰۰ فایل در هر نسخه و ۲۵ مگابایت برای هر فایل.
// https://developers.cloudflare.com/workers/platform/limits/#static-assets
// از ۱۸٬۵۰۰ فایل به بعد هشدار می‌دهد تا پیش از رسیدن به سقف وقت باشد؛ بالای ۱۹٬۵۰۰ یا فایل بزرگ‌تر از سقف، شکست می‌خورد
// چون استقرار هم شکست می‌خورد.   node scripts/site-budget.mjs [dir]
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIR = process.argv[2] ?? "apps/docs/dist";
const LIMIT = 20_000, WARN = 18_500, FAIL = 19_500, MAX_FILE = 25 * 1024 * 1024;

const groups = new Map(), big = [];
let files = 0;
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, e.name);
    if (e.isDirectory()) { walk(path); continue; }
    files++;
    const rel = relative(DIR, path);
    const group = rel.split("/").slice(0, 2).join("/");
    groups.set(group, (groups.get(group) ?? 0) + 1);
    const { size } = statSync(path);
    if (size > MAX_FILE) big.push(`${rel} (${(size / 1048576).toFixed(1)} MiB)`);
  }
})(DIR);

const top = [...groups].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([g, n]) => `${g} ${n}`).join(", ");
console.log(`site budget: ${files} of ${LIMIT} files (${Math.round((files / LIMIT) * 100)}%); largest: ${top}`);
if (files >= WARN) console.log(`::warning::The docs site has ${files} files; the free Cloudflare plan stops at ${LIMIT}. Largest groups: ${top}`);
const problems = [];
if (files >= FAIL) problems.push(`${files} files is too close to the free plan's limit of ${LIMIT}. Largest groups: ${top}`);
if (big.length) problems.push(`over 25 MiB per file: ${big.join(", ")}`);
if (problems.length) { console.error(`::error::${problems.join("; ")}`); process.exit(1); }
