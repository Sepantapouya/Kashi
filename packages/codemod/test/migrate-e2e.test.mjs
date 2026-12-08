// تست سرتاسری: پروژهٔ نمونهٔ MUI و antd (fixtures/) در پوشهٔ موقت کپی می‌شود، با CLI مهاجرت می‌کند،
// و باید بی هیچ import از کتابخانهٔ قبلی، با tsc (strict) و vite build سالم بماند. اجرای دوم چیزی را عوض نکند.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, mkdirSync, symlinkSync, readFileSync, readdirSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const pkg = new URL("..", import.meta.url).pathname;
const repo = join(pkg, "../..");
const cli = join(pkg, "src/cli.mjs");
const bin = (n) => join(repo, "node_modules/.bin", n);
// tsc و build به خروجی ساخته‌شدهٔ @kashi-ui/react نیاز دارند؛ بیرون از CI اگر ساخته نشده، رد می‌شوند
const built = existsSync(join(repo, "packages/react/dist/index.js")) && existsSync(join(repo, "packages/tokens/dist"));
const skipBuild = !built && !process.env.CI ? "packages/react ساخته نشده (npm run build)" : false;

function readSrc(dir) {
  const out = {};
  for (const f of readdirSync(join(dir, "src"))) out[f] = readFileSync(join(dir, "src", f), "utf8");
  return out;
}
function setup(name) {
  const dir = mkdtempSync(join(tmpdir(), `kashi-migrate-${name}-`));
  cpSync(join(pkg, "fixtures", name), dir, { recursive: true });
  const nm = join(dir, "node_modules");
  mkdirSync(join(nm, "@kashi-ui"), { recursive: true });
  mkdirSync(join(nm, "@types"), { recursive: true });
  for (const p of ["react", "tokens", "css", "persian", "icons", "bank-logos"]) if (existsSync(join(repo, "packages", p))) symlinkSync(join(repo, "packages", p), join(nm, "@kashi-ui", p), "dir");
  for (const p of ["react", "react-dom", "@types/react"]) symlinkSync(join(repo, "node_modules", p), join(nm, p), "dir");
  writeFileSync(join(dir, "vite.config.mjs"), 'export default { logLevel: "error", build: { outDir: "dist", emptyOutDir: true } };\n');
  return dir;
}
const run = (dir, from, extra = []) => spawnSync(process.execPath, [cli, "migrate", "--from", from, "src", "--force", ...extra], { cwd: dir, encoding: "utf8" });

for (const [name, from, libRe] of [["mui-app", "mui", /from\s+["'](@mui\/|@emotion\/)/], ["antd-app", "antd", /from\s+["'](antd|@ant-design\/)/]]) {
  test(`e2e ${from}: ${name}`, async (t) => {
    const dir = setup(name);
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const before = readSrc(dir);

    // اجرای آزمایشی چیزی نمی‌نویسد
    const dry = run(dir, from, ["--dry-run"]);
    assert.equal(dry.status, 0, dry.stderr);
    assert.match(dry.stdout, /^--- a\/src\//m);
    assert.deepEqual(readSrc(dir), before);

    const first = run(dir, from, ["--report=report.json"]);
    assert.equal(first.status, 0, first.stderr + first.stdout);
    const report = JSON.parse(readFileSync(join(dir, "report.json"), "utf8"));
    assert.equal(report.summary.coverage, 100, JSON.stringify(report.files.flatMap((f) => f.manual), null, 2));
    assert.equal(report.summary.parseErrors, 0);
    const after = readSrc(dir);
    for (const [f, code] of Object.entries(after)) assert.doesNotMatch(code, libRe, `${f} هنوز از کتابخانهٔ قبلی import دارد`);
    assert.ok(report.packages[0].remove.length > 0, "پیشنهاد حذف بسته‌ها");
    assert.ok(report.packages[0].add.some((a) => a.name === "@kashi-ui/react"));

    // idempotent: اجرای دوباره هیچ فایلی را عوض نمی‌کند
    const second = run(dir, from);
    assert.equal(second.status, 0, second.stderr);
    assert.deepEqual(readSrc(dir), after);

    await t.test("tsc --noEmit (strict)", { skip: skipBuild }, () => {
      execFileSync(bin("tsc"), ["-p", "."], { cwd: dir, encoding: "utf8", stdio: "pipe" });
    });
    await t.test("vite build", { skip: skipBuild }, () => {
      execFileSync(bin("vite"), ["build"], { cwd: dir, encoding: "utf8", stdio: "pipe" });
      assert.ok(existsSync(join(dir, "dist/index.html")));
    });
  });
}
