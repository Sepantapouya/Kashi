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
import { muiIconName } from "../src/migrate/mui.mjs";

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

test("CLI: git نا‌تمیز بی --force نمی‌نویسد", (t) => {
  const dir = tmp(t, { "package.json": '{"dependencies":{"antd":"^5.0.0"}}', "src/a.tsx": ANTD });
  const git = (...a) => execFileSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", ...a], { cwd: dir, stdio: "pipe" });
  git("init", "-q"); git("add", "."); git("commit", "-qm", "init");
  writeFileSync(join(dir, "src/b.tsx"), ANTD); // ثبت‌نشده
  const r = run(dir, "--from", "antd");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /git تمیز نیست/);
  assert.equal(readFileSync(join(dir, "src/a.tsx"), "utf8"), ANTD);
  // dry-run اشکالی ندارد؛ --force می‌نویسد
  assert.equal(run(dir, "--from", "antd", "--dry-run").status, 0);
  const f = run(dir, "--from", "antd", "--force");
  assert.equal(f.status, 0, f.stderr);
  assert.match(readFileSync(join(dir, "src/a.tsx"), "utf8"), /@kashi-ui\/react/);
});

test("CLI: monorepo؛ هر بسته پیشنهاد package.json خودش را دارد و --update-package-json اعمالش می‌کند", (t) => {
  const dir = tmp(t, {
    "package.json": '{"private":true,"workspaces":["packages/*"]}',
    "packages/web/package.json": '{"name":"web","dependencies":{"antd":"^5.1.0","react":"^19.0.0"}}\n',
    "packages/web/src/a.tsx": ANTD,
    "packages/admin/package.json": '{"name":"admin","dependencies":{"antd":"^5.1.0"}}\n',
    "packages/admin/src/b.tsx": `import { Button, Form } from "antd";\nexport const B = () => <Form><Button>ok</Button></Form>;\n`,
  });
  const r = run(dir, "--from", "antd", "--json", "--update-package-json");
  assert.equal(r.status, 0, r.stderr);
  const report = JSON.parse(r.stdout);
  assert.deepEqual(report.workspaces.sort(), ["packages/admin", "packages/web"]);
  const web = JSON.parse(readFileSync(join(dir, "packages/web/package.json"), "utf8"));
  assert.equal(web.dependencies.antd, undefined);
  assert.ok(web.dependencies["@kashi-ui/react"].startsWith("^"));
  assert.ok(web.dependencies["@kashi-ui/css"]);
  // admin هنوز Form از antd دارد: antd می‌ماند
  const admin = JSON.parse(readFileSync(join(dir, "packages/admin/package.json"), "utf8"));
  assert.equal(admin.dependencies.antd, "^5.1.0");
  assert.ok(report.packages.find((p) => p.path === "packages/admin/package.json").keep.some((k) => k.name === "antd"));
});

test("CLI: فایل با خطای نحوی دست نمی‌خورد و در گزارش می‌آید", (t) => {
  const bad = `import { Button } from "antd";\nexport const A = () => <Button>;\n`;
  const dir = tmp(t, { "package.json": "{}", "src/bad.tsx": bad, "src/ok.tsx": ANTD });
  const r = run(dir, "--from", "antd", "--json");
  assert.equal(r.status, 1);
  assert.equal(readFileSync(join(dir, "src/bad.tsx"), "utf8"), bad);
  assert.equal(JSON.parse(r.stdout).summary.parseErrors, 1);
  assert.match(readFileSync(join(dir, "src/ok.tsx"), "utf8"), /@kashi-ui\/react/);
});

test("CLI: --report فایل‌های JSON و HTML می‌سازد؛ گزینهٔ نامعتبر کد ۲", (t) => {
  const dir = tmp(t, { "package.json": "{}", "src/a.tsx": ANTD, "src/a.css": ".ant-btn { color: red }\n" });
  const r = run(dir, "--from", "antd", "--dry-run", "--report=out/r");
  assert.equal(r.status, 0, r.stderr);
  const json = JSON.parse(readFileSync(join(dir, "out/r.json"), "utf8"));
  assert.equal(json.summary.coverage, 100);
  assert.equal(json.styles.length, 1);
  assert.match(readFileSync(join(dir, "out/r.html"), "utf8"), /<html lang="fa" dir="rtl">/);
  assert.equal(readFileSync(join(dir, "src/a.tsx"), "utf8"), ANTD); // dry-run
  assert.equal(run(dir, "--from", "vuetify").status, 2);
  assert.equal(run(dir, "--from", "antd", "--nope").status, 2);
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

test("import تازه وقتی آخرین import خودش حذف می‌شود، متن را نمی‌بُرد", () => {
  const code = `import { useState } from "react";\nimport {\n  Button,\n} from "@mui/material";\n\nimport {\n  Visibility,\n} from "@mui/icons-material";\n\nexport const A = () => <Button><Visibility /></Button>;\n`;
  const out = migrateSource(code, "a.tsx", { from: "mui" }).code;
  assert.match(out, /^import \{ IconEye \} from "@kashi-ui\/icons\/react";$/m);
  assert.match(out, /^import \{ Button \} from "@kashi-ui\/react";$/m);
  assert.ok(!/^mport/m.test(out), out);
});

test("آیکن‌های MUI: پسوندها برداشته می‌شوند و نام‌های بی‌معادل تبدیل نمی‌شوند", () => {
  assert.equal(muiIconName("VisibilityOffOutlined"), "IconEyeOff");
  assert.equal(muiIconName("LockRounded"), "IconLock");
  assert.equal(muiIconName("EmailIcon"), "IconMail");
  assert.equal(muiIconName("ArrowBack"), null);
});

test("sx جزئی: hover کار دستی می‌شود و display واکنش‌گرا عنصر را دست‌نخورده می‌گذارد", () => {
  const code = `import { Button, Box } from "@mui/material";\nexport const A = () => <><Button sx={{ borderRadius: 2, "&:hover": { opacity: 0.8 } }}>a</Button><Box sx={{ display: { xs: "none", md: "block" } }}>b</Box></>;\n`;
  const r = migrateSource(code, "a.tsx", { from: "mui" });
  assert.match(r.code, /<Button variant="tertiary" style=\{\{ borderRadius: /);
  assert.match(r.code, /TODO\(kashi-migrate\): sx: حالت «&:hover»/);
  assert.match(r.code, /<Box sx=\{\{ display: \{ xs: "none", md: "block" \} \}\}>/);
});
