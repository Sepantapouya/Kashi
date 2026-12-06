// پوشش تست واحد هر پکیج، با حداقلی که فقط بالا می‌رود (scripts/coverage-floors.json)
//   node scripts/coverage.mjs            اجرا و مقایسه با حداقل‌ها؛ اگر پوشش پکیجی پایین‌تر بیاید شکست می‌خورد
//   node scripts/coverage.mjs --update   حداقل هر پکیج را تا پوشش فعلی (گرد به پایین) بالا می‌برد؛ هرگز پایین نمی‌آورد
// تست‌ها همان دستور node --test داخل اسکریپت test هر پکیج‌اند؛ فقط پوشش و گزارش lcov به آن اضافه می‌شود.
// پیش از اجرا: npm run build (تست‌ها از dist می‌خوانند).
// icons این‌جا نیست: فایل ۹ مگابایتی داده‌اش زیر پوشش V8 هشت دقیقه طول می‌کشد، و تست‌هایش همهٔ آیکون‌ها را یکی‌یکی می‌سنجند.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const FLOORS = join(ROOT, "scripts/coverage-floors.json");
const floors = JSON.parse(readFileSync(FLOORS, "utf8"));
const update = process.argv.includes("--update");
const METRICS = ["lines", "branches", "functions"];

/** از «tsc … && node --conditions=browser --test test/*.test.mjs» فقط بخش node را برمی‌دارد */
function nodeArgs(pkg) {
  const script = JSON.parse(readFileSync(join(ROOT, "packages", pkg, "package.json"), "utf8")).scripts.test;
  const part = script.split("&&").map((s) => s.trim()).find((s) => /^node .*--test\b/.test(s));
  if (!part) throw new Error(`${pkg}: دستور node --test در اسکریپت test پیدا نشد`);
  return part.replace(/^node /, "").split(/\s+/);
}

/** جمع خط، شاخه و تابع از گزارش lcov؛ فایل‌های تست و node_modules حساب نمی‌شوند */
function readLcov(file, dir) {
  const t = { LF: 0, LH: 0, BRF: 0, BRH: 0, FNF: 0, FNH: 0 };
  let counted = false;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith("SF:")) {
      // node مسیر را نسبت به پوشهٔ پکیج می‌نویسد
      const rel = relative(dir, resolve(dir, line.slice(3)));
      counted = !rel.startsWith("..") && !rel.startsWith("test") && !rel.includes("node_modules");
    } else if (counted) {
      const m = /^(LF|LH|BRF|BRH|FNF|FNH):(\d+)$/.exec(line);
      if (m) t[m[1]] += Number(m[2]);
    }
  }
  const pct = (hit, all) => (all ? (hit / all) * 100 : 100);
  return { lines: pct(t.LH, t.LF), branches: pct(t.BRH, t.BRF), functions: pct(t.FNH, t.FNF) };
}

const tmp = mkdtempSync(join(tmpdir(), "kashi-coverage-"));
const rows = [];
let failed = false;
let testsFailed = false;
try {
  for (const pkg of Object.keys(floors)) {
    const dir = join(ROOT, "packages", pkg);
    const lcov = join(tmp, `${pkg}.info`);
    const args = nodeArgs(pkg);
    const i = args.indexOf("--test");
    args.splice(i, 0, "--experimental-test-coverage", "--test-reporter=dot", "--test-reporter-destination=stdout", "--test-reporter=lcov", `--test-reporter-destination=${lcov}`);
    try {
      execFileSync(process.execPath, args, { cwd: dir, stdio: ["ignore", "ignore", "inherit"], shell: false, env: { ...process.env, NODE_V8_COVERAGE: undefined } });
    } catch {
      console.error(`✗ ${pkg}: تست‌ها شکست خوردند (npm test -w @kashi-ui/${pkg})`);
      failed = testsFailed = true;
      continue;
    }
    const got = readLcov(lcov, dir);
    const low = METRICS.filter((m) => got[m] + 1e-9 < floors[pkg][m]);
    if (low.length) failed = true;
    if (update) for (const m of METRICS) floors[pkg][m] = Math.max(floors[pkg][m], Math.floor(got[m]));
    rows.push({ pkg, got, low });
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const f = (n) => n.toFixed(1).padStart(6);
console.log(`\n${"پکیج".padEnd(10)}   خط    شاخه    تابع   (حداقل)`);
for (const { pkg, got, low } of rows) {
  const fl = floors[pkg];
  const mark = low.length ? "✗" : "✓";
  console.log(`${mark} ${pkg.padEnd(10)}${f(got.lines)}${f(got.branches)}${f(got.functions)}   (${fl.lines} / ${fl.branches} / ${fl.functions})${low.length ? `  پایین‌تر از حداقل: ${low.join("، ")}` : ""}`);
}

if (update) {
  writeFileSync(FLOORS, JSON.stringify(floors, null, 2) + "\n");
  console.log("\nحداقل‌ها در scripts/coverage-floors.json به‌روز شد.");
  if (testsFailed) process.exit(1);
} else if (failed) {
  console.error("\nپوشش تست پایین آمده است. برای کد تازه تست بنویسید؛ حداقل‌ها را پایین نیاورید.");
  process.exit(1);
}
