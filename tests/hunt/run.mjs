// شکار خودکار باگ. اول: npm run docs:build
//   npm run hunt                                     همهٔ بخش‌ها با شمارهٔ همین هفته
//   npm run hunt -- --only props                     فقط یک بخش: props، elements یا pages
//   npm run hunt -- --seed 202652 --page /docs/components/slider/   تکرار دقیق یک یافته
// گزارش در tests/hunt/results/ (md و json). کد خروج: ۰ پاک، ۱ یافتهٔ تازه، ۲ خود شکار درست اجرا نشد.
// یافته‌ای که عمدی است با دلیل در known.json نوشته می‌شود.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ROOT, weekSeed } from "./lib.mjs";
import { report } from "./report.mjs";

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? undefined : process.argv[i + 1]; };
const seed = Number(arg("seed")) || weekSeed(), page = arg("page"), part = arg("part"), dir = `${ROOT}/tests/hunt/results`;
mkdirSync(dir, { recursive: true });

if (part) {
  // هر بخش در پروسهٔ خودش: افتادن یکی، بقیه را نمی‌اندازد
  const t = Date.now(), { run } = await import(`./${part}.mjs`);
  writeFileSync(`${dir}/${part}.json`, JSON.stringify({ part, seconds: 0, ...(await run({ seed, page })), took: Math.round((Date.now() - t) / 1000) }));
  process.exit(0);
}

const parts = page ? ["pages"] : arg("only") ? [arg("only")] : ["props", "elements", "pages"], results = [];
for (const p of parts) {
  if (!["props", "elements", "pages"].includes(p)) throw new Error(`بخش ناشناخته: ${p}`);
  console.log(`▸ ${p}`);
  const r = spawnSync(process.execPath, ["--import", "./tests/hunt/loader.mjs", "tests/hunt/run.mjs", "--part", p, "--seed", String(seed), ...(page ? ["--page", page] : [])].filter((x, i) => p === "props" || i > 1), { cwd: ROOT, stdio: "inherit", timeout: 40 * 60_000 });
  results.push(r.status === 0 ? JSON.parse(readFileSync(`${dir}/${p}.json`, "utf8")) : { part: p, findings: [], stats: {}, enough: false, took: 0 });
}
const known = JSON.parse(readFileSync(new URL("./known.json", import.meta.url), "utf8"));
const { fresh, broken, stale, markdown } = report(results, known, { seed, full: parts.length === 3 });
writeFileSync(`${dir}/report.md`, markdown);
writeFileSync(`${dir}/report.json`, JSON.stringify({ seed, fresh: fresh.length, broken, stale }));
console.log(`\n${markdown}`);
process.exit(broken.length ? 2 : fresh.length ? 1 : 0);
