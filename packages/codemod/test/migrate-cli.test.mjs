// CLI و زیرساخت مهاجرت: diff، .gitignore، git نا‌تمیز، monorepo، package.json، گزارش، خطای نحوی
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { unifiedDiff } from "../src/migrate/diff.mjs";
import { gitignoreToRegExp, findFiles } from "../src/migrate/project.mjs";
import { buildReport, reportHtml } from "../src/migrate/report.mjs";
import { migrateSource } from "../src/migrate/index.mjs";

const cli = new URL("../src/cli.mjs", import.meta.url).pathname;
const run = (cwd, ...args) => spawnSync(process.execPath, [cli, "migrate", ...args], { cwd, encoding: "utf8", env: { ...process.env, GIT_CONFIG_NOSYSTEM: "1" } });
function tmp(t, files) {
  const dir = mkdtempSync(join(tmpdir(), "kashi-cli-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(dir, f, ".."), { recursive: true }); writeFileSync(join(dir, f), c); }
  return dir;
}
const ANTD = `import { Button } from "antd";\nexport const A = () => <Button type="primary">ok</Button>;\n`;

test("unifiedDiff: تکه با شمارهٔ خط و زمینه", () => {
  const d = unifiedDiff("a\nb\nc\nd\n", "a\nB\nc\nd\n", "x.tsx");
  assert.equal(d, "--- a/x.tsx\n+++ b/x.tsx\n@@ -1,5 +1,5 @@\n a\n-b\n+B\n c\n d\n \n");
  assert.equal(unifiedDiff("same", "same", "x"), "");
});

test("gitignoreToRegExp: الگوهای رایج", () => {
  const m = (p, path) => gitignoreToRegExp(p).re.test(path);
  assert.ok(m("dist", "dist/a.js"));
  assert.ok(m("dist", "pkg/dist/a.js"));
  assert.ok(!m("/dist", "pkg/dist/a.js"));
  assert.ok(m("*.gen.tsx", "src/a.gen.tsx"));
  assert.ok(m("src/**/legacy", "src/a/b/legacy/x.tsx"));
  assert.equal(gitignoreToRegExp("# comment"), null);
  assert.equal(gitignoreToRegExp("!keep.tsx").negate, true);
});

test("findFiles: بیرون از git هم .gitignore رعایت می‌شود", (t) => {
  const dir = tmp(t, { ".gitignore": "generated/\n*.gen.tsx\n", "package.json": "{}", "src/a.tsx": ANTD, "src/b.gen.tsx": ANTD, "generated/c.tsx": ANTD, "node_modules/x/d.tsx": ANTD });
  const rel = (fs) => fs.map((f) => f.slice(dir.length + 1)).sort();
  assert.deepEqual(rel(findFiles(["."], { cwd: dir })), ["src/a.tsx"]);
  assert.deepEqual(rel(findFiles(["."], { cwd: dir, useGitignore: false })), ["generated/c.tsx", "src/a.tsx", "src/b.gen.tsx"]);
});

test("گزارش HTML متن کاربر را escape می‌کند", () => {
  const r = buildReport({ from: "mui", root: "/x", version: "1", dryRun: true, files: [{ path: "a<b>.tsx", stats: { total: 1, converted: 0 }, changes: [], manual: [{ line: 1, column: 1, rule: "X", message: "<script>", severity: "todo" }] }], packages: [], styleFindings: [] });
  const html = reportHtml(r);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.equal(r.summary.coverage, 0);
});

test("فایل بی ارتباط با کتابخانه دست نمی‌خورد", () => {
  const code = `import { Button } from "@kashi-ui/react";\nexport const A = () => <Button>ok</Button>;\n`;
  assert.equal(migrateSource(code, "a.tsx", { from: "mui" }).code, code);
  assert.equal(migrateSource(code, "a.tsx", { from: "antd" }).code, code);
});
