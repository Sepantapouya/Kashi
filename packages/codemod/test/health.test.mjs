// گزارش سلامت پروژه: شمارش کامپوننت‌ها، منسوخ‌ها، نسخه‌ها، قدم بعدی و اینکه چیزی در پروژه نوشته نمی‌شود
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { projectHealth, healthText, healthHtml } from "../src/index.mjs";
import { older, runHealth } from "../src/health.mjs";
import { buildCatalog } from "../build.mjs";

const cli = new URL("../src/cli.mjs", import.meta.url).pathname;
const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
function tmp(t, files) {
  const dir = mkdtempSync(join(tmpdir(), "kashi-health-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(dir, f, ".."), { recursive: true }); writeFileSync(join(dir, f), typeof c === "string" ? c : JSON.stringify(c)); }
  return dir;
}
const ids = (r) => r.steps.map((s) => s.id);
const PROJECT = {
  "package.json": { name: "shop", dependencies: { "@kashi-ui/react": "^2.1.0", "@kashi-ui/css": `^${version}`, react: "^18" }, devDependencies: { eslint: "^9" } },
  "node_modules/@kashi-ui/react/package.json": { version: "2.1.0" },
  "node_modules/@kashi-ui/css/package.json": { version },
  "src/App.tsx": `import "@kashi-ui/css";
import { Button as B, Toaster, type ButtonProps } from "@kashi-ui/react";
import * as K from "@kashi-ui/react";
import { TextField } from "@mui/material";
const iban = /^IR\\d{24}$/;
export const App = () => <><B>الف</B><B>ب</B><K.DatePicker /><Toaster position="top" /><button>خام</button><input type="hidden" /><input type="checkbox" /><TextField /></>;`,
  "src/Plain.jsx": `export const Plain = () => <button>بی‌کاشی</button>;`,
  "src/Local.tsx": `import { Card } from "@/components/kashi/Card";\nexport const L = () => <Card className="k-card mine" />;`,
  "src/Page.vue": `<template><!-- <kashi-button>نه</kashi-button> --><kashi-button>ثبت</kashi-button><KashiSelect /><kashi-ghost /></template>`,
  "index.html": `<!doctype html><html lang="fa" dir="rtl"><body><a class="k-btn k-btn--primary">خرید</a></body></html>`,
};

test("فهرست کامپوننت‌ها تازه است (npm run build -w @kashi-ui/codemod)", () => {
  const saved = JSON.parse(readFileSync(new URL("../src/catalog.json", import.meta.url), "utf8"));
  assert.deepEqual(saved, buildCatalog());
  assert.equal(saved.react.Button, "components/button");
  assert.equal(saved.tags["kashi-button"], "components/button");
  assert.ok(Object.keys(saved.tags).length > 150);
});

test("شمارش: نام مستعار، namespace، نصب shadcn، وب کامپوننت و کلاس؛ کامنت و تگ ناشناس شمرده نمی‌شود", (t) => {
  const r = projectHealth({ cwd: tmp(t, PROJECT) });
  assert.deepEqual(r.components.map((c) => [c.name, c.count]), [["Button", 2], ["Card", 1], ["DatePicker", 1], ["Toaster", 1]]);
  assert.match(r.components[0].at, /^src\/App\.tsx:6$/);
  assert.match(r.components[0].url, /components\/button\/$/);
  assert.deepEqual(r.elements.map((c) => [c.name, c.count]), [["kashi-button", 1], ["kashi-select", 1]]);
  assert.deepEqual(r.classes.map((c) => c.name).sort(), ["k-btn", "k-card"]);
  assert.equal(r.kashiFiles, 4);
});

test("قدم‌ها: اول چیزی که باید درست شود، بعد پیشنهادها", (t) => {
  const r = projectHealth({ cwd: tmp(t, PROJECT) });
  assert.deepEqual(ids(r), ["deprecated", "update", "regex-isValidIban", "raw", "migrate-mui", "lint", "agent"]);
  assert.deepEqual(r.packages.filter((p) => p.behind).map((p) => p.name), ["@kashi-ui/react"]);
  assert.match(r.steps[1].command, /@kashi-ui\/react@latest$/);
  assert.deepEqual(r.raw.map((x) => [x.name, x.to]), [["button", "Button"], ['input type="checkbox"', "Checkbox"]], "فایل بی‌کاشی و فیلد پنهان پیشنهاد نمی‌شود");
  assert.match(r.prompt, /۱\. ۱ کاربرد منسوخ/);
  assert.doesNotMatch(r.prompt, /دستیار هوش مصنوعی را/);
});

test("پروژهٔ مرتب: قدمی نمی‌ماند", (t) => {
  const r = projectHealth({ cwd: tmp(t, {
    "package.json": { dependencies: { "@kashi-ui/react": version } }, "node_modules/@kashi-ui/react/package.json": { version },
    "a.tsx": `import "@kashi-ui/css";\nimport { Button } from "@kashi-ui/react";\nexport const A = () => <html lang="fa" dir="rtl"><Button>ثبت</Button></html>;`,
    ".mcp.json": `{"mcpServers":{"kashi":{"args":["-y","@kashi-ui/mcp"]}}}`, "AGENTS.md": "# راهنما",
  }) });
  assert.deepEqual(r.steps, []);
  assert.equal(r.prompt, null);
  assert.match(healthText(r), /چیزی نمانده/);
  assert.match(healthHtml(r), /چیزی نمانده/);
});

test("بدون کاشی: نصب پیشنهاد می‌شود و برای MUI مهاجرت؛ استایل و جهت جا مانده هم گفته می‌شود", (t) => {
  const none = projectHealth({ cwd: tmp(t, { "a.tsx": `import { Button } from "@mui/material";\nexport const A = () => <Button />;` }) });
  assert.deepEqual(ids(none), ["install", "migrate-mui"]);
  assert.equal(none.prompt, null);
  const bare = projectHealth({ cwd: tmp(t, { "package.json": { dependencies: { "@kashi-ui/react": "workspace:*" } }, "a.jsx": `import { Button } from "@kashi-ui/react";\nexport const A = () => <Button />;`, "b.jsx": "export const = ;;; <" }) });
  assert.deepEqual(ids(bare), ["css", "rtl", "agent"]);
  assert.equal(bare.packages[0].behind, false, "نسخهٔ نامعلوم عقب شمرده نمی‌شود");
  assert.match(healthText(bare), /نصب نیست/);
});

test("نسخه‌های ناهماهنگ و فایل‌های ناخوانا", (t) => {
  const r = projectHealth({ latest: "2.0.0", cwd: tmp(t, {
    "package.json": { dependencies: { "@kashi-ui/react": "2.1.0", "@kashi-ui/css": "2.0.0" } },
    "node_modules/@kashi-ui/react/package.json": { version: "2.1.0" }, "node_modules/@kashi-ui/css/package.json": { version: "2.0.0" },
    "pkg/package.json": "{خراب", "pkg/a.js": "export const a = 1;",
  }) });
  assert.ok(ids(r).includes("mixed"));
  assert.deepEqual(r.unread, ["pkg/package.json"]);
  assert.ok(older("2.9.0", "2.10.0") && !older("2.10.0", "2.9.0") && !older("3.0.0", "3.0.0"));
});

test("CLI: متن، JSON، HTML و --strict؛ فایل‌های پروژه دست نمی‌خورند", (t) => {
  const dir = tmp(t, PROJECT), before = readFileSync(join(dir, "src/App.tsx"), "utf8"), list = readdirSync(dir);
  const run = (...a) => spawnSync(process.execPath, [cli, "health", ...a], { cwd: dir, encoding: "utf8" });
  const text = run();
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /Button \(دکمه\): ۲ بار در ۱ فایل/);
  assert.equal(JSON.parse(run("src", "--json").stdout).components[0].name, "Button");
  assert.deepEqual(readdirSync(dir), list);
  assert.equal(run("--strict").status, 1);
  assert.equal(run("--html=r.html").status, 0);
  const html = readFileSync(join(dir, "r.html"), "utf8");
  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /&lt;button&gt;/);
  assert.ok(!/src="https?:|@import|<link/.test(html), "بیرون از کامپیوتر چیزی نمی‌گیرد");
  assert.equal(readFileSync(join(dir, "src/App.tsx"), "utf8"), before);
  assert.equal(run("nope").status, 1);
  assert.equal(run("--nope").status, 1);
  assert.match(run("--help").stdout, /no network/);
  assert.ok(existsSync(join(dir, "src/Page.vue")));
});

test("runHealth: فهرست بلند کوتاه می‌شود و --all همه را می‌دهد", async (t) => {
  const names = ["Alert", "Avatar", "Badge", "Button", "Card", "Checkbox", "Input", "Modal", "Pagination", "Select", "Switch", "Table", "Tabs", "Textarea"];
  const dir = tmp(t, { "a.tsx": `import { ${names.join(", ")} } from "@kashi-ui/react";\nexport const A = () => <>${names.map((n) => `<${n} />`).join("")}</>;` });
  const out = [];
  await runHealth([], { cwd: dir, log: (s) => out.push(s) });
  await runHealth(["--all"], { cwd: dir, log: (s) => out.push(s) });
  assert.match(out[0], /و ۲ مورد دیگر \(--all\)/);
  assert.match(out[1], /Textarea/);
  assert.doesNotMatch(out[1], /--all/);
});

test("توضیح /* */ در Vue شمرده نمی‌شود، Menu.Item به نام Menu است و فایل خراب در متن و HTML گفته می‌شود", (t) => {
  const r = projectHealth({ cwd: tmp(t, {
    "package.json": { name: "x", dependencies: { "@kashi-ui/react": `^${version}` } },
    "src/A.vue": "<script setup>\n/* <kashi-badge></kashi-badge> */\n</script>\n<template><kashi-tag></kashi-tag></template>",
    "src/B.jsx": 'import { Menu } from "@kashi-ui/react";\nexport const B = () => <Menu.Item />;',
    "src/C.tsx": 'import { Button } from "@kashi-ui/react";\nexport const C = () => <Button',
  }) });
  assert.equal(r.elements.some((e) => e.name === "kashi-badge"), false);
  assert.deepEqual(r.components.map((c) => c.name), ["Menu"]);
  assert.deepEqual(r.unread, ["src/C.tsx"]);
  assert.match(healthText(r), /src\/C\.tsx/);
  assert.match(healthHtml(r), /خوانده نشد[\s\S]*src\/C\.tsx/);
});
