// زیرساخت مهاجرت: انتخاب تعاملی، diff افزودنی/حذفی، گزارش HTML، workspaceهای pnpm و پیش‌نیازهای MUI
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pickInteractive } from "../src/migrate/cli.mjs";
import { unifiedDiff } from "../src/migrate/diff.mjs";
import { buildReport, reportHtml } from "../src/migrate/report.mjs";
import { workspaces, packageSuggestions } from "../src/migrate/project.mjs";

const file = (path, manual = []) => ({ path, original: "a\n", code: "b\n", changes: [{ rule: "x" }], manual });

test("pickInteractive: y، n، a و q؛ کار دستی در پرسش، بازبینی نه", async () => {
  const files = [file("1.tsx", [{ severity: "todo" }, { severity: "review" }]), file("2.tsx"), file("3.tsx"), file("4.tsx"), file("5.tsx")];
  const asked = [], printed = [];
  const answers = ["y", "N ", "a"];
  const got = await pickInteractive(files, async (q) => { asked.push(q); return answers.shift(); }, (t) => printed.push(t));
  assert.deepEqual(got.map((f) => f.path), ["1.tsx", "3.tsx", "4.tsx", "5.tsx"]);
  assert.equal(asked.length, 3, "پس از «a» دیگر نمی‌پرسد");
  assert.match(asked[0], /۱ کار دستی|1 کار دستی/);
  assert.doesNotMatch(asked[1], /کار دستی/);
  assert.ok(printed[0].includes("1.tsx"));
  const quit = await pickInteractive(files, async () => "q", () => {});
  assert.deepEqual(quit, []);
  const enter = await pickInteractive(files.slice(0, 1), async () => "", () => {});
  assert.equal(enter.length, 1, "Enter یعنی بله");
});

test("unifiedDiff: فقط افزودن و فقط حذف", () => {
  assert.equal(unifiedDiff("a\nc\n", "a\nb\nc\n", "x"), "--- a/x\n+++ b/x\n@@ -1,3 +1,4 @@\n a\n+b\n c\n \n");
  assert.equal(unifiedDiff("a\nb\nc\n", "a\nc\n", "x"), "--- a/x\n+++ b/x\n@@ -1,4 +1,3 @@\n a\n-b\n c\n \n");
});

test("reportHtml: بخش بازبینی و «فعلاً بماند»", () => {
  const r = buildReport({
    from: "mui", root: "/p", dryRun: true, gitDirty: [], version: "1.0.0", styleFindings: [],
    files: [{ path: "a.tsx", package: ".", changed: true, stats: { total: 2, converted: 1 }, changes: [{ rule: "Button" }], manual: [{ line: 3, column: 5, rule: "Tooltip", message: "<بررسی>", severity: "review" }, { line: 7, rule: "TODO", message: "دستی", severity: "todo" }] }],
    packages: [{ path: "package.json", add: ["@kashi-ui/react"], remove: [], keep: [{ name: "@mui/material", reason: "۱ import هنوز مانده" }] }],
  });
  const html = reportHtml(r);
  assert.match(html, /<span class="tag">Tooltip<\/span><\/td><td>&lt;بررسی&gt;<\/td>/);
  assert.match(html, /فعلاً بماند:.*<code dir="ltr">@mui\/material<\/code>: ۱ import هنوز مانده/s);
});

test("workspaces از pnpm-workspace.yaml؛ پیش‌نیازهای MUI تا وقتی بسته‌ای مانده حذف نمی‌شوند", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "kashi-ws-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "root", private: true }));
  writeFileSync(join(dir, "pnpm-workspace.yaml"), "packages:\n  - 'apps/*'\n  - \"packages/ui\"\n  - '!apps/old'\n");
  for (const p of ["apps/web", "apps/old", "packages/ui"]) { mkdirSync(join(dir, p), { recursive: true }); writeFileSync(join(dir, p, "package.json"), "{}"); }
  const ws = workspaces(dir).map((w) => w.slice(dir.length + 1)).sort();
  // الگوهای منفی («!apps/old») فعلاً نادیده گرفته می‌شوند؛ فهرست فقط برای گزارش است
  assert.deepEqual(ws, ["apps/old", "apps/web", "packages/ui"]);

  const pkg = join(dir, "package.json");
  writeFileSync(pkg, JSON.stringify({ dependencies: { "@mui/material": "^6", "@mui/icons-material": "^6", "@emotion/react": "^11", "@emotion/styled": "^11", "@mui/x-date-pickers": "^7" } }));
  const s = packageSuggestions(pkg, { from: "mui", libPackagesRe: /^@mui\/|^@emotion\//, stillImported: new Map([["@mui/icons-material", 2]]), needs: [], kashiVersion: "2.0.0" });
  assert.deepEqual(s.remove, ["@mui/x-date-pickers"]);
  assert.deepEqual(s.keep.map((k) => k.name).sort(), ["@emotion/react", "@emotion/styled", "@mui/icons-material", "@mui/material"]);
  assert.match(s.keep.find((k) => k.name === "@mui/material").reason, /پیش‌نیاز @mui\/icons-material/);
});

test("terminalIO: پرسش از readline و چاپ روی جریان خروجی", async () => {
  const printed = [];
  const [ask, write] = (await import("../src/migrate/cli.mjs")).terminalIO({ question: async (q) => `پاسخ ${q}` }, { write: (t) => printed.push(t) });
  assert.equal(await ask("x؟"), "پاسخ x؟");
  write("diff");
  assert.deepEqual(printed, ["diff"]);
});
