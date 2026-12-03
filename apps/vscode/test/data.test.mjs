import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));

test("داده‌ها از منبع کاشی ساخته شده‌اند و کامل‌اند", () => {
  const d = read("data/kashi.json");
  assert.ok(d.classes.length > 800, `${d.classes.length} classes`);
  assert.ok(d.classes.find((c) => c.name === "k-btn")?.href?.endsWith("/docs/components/button/"));
  assert.ok(d.tokens.find((t) => t.name === "--k-brand-500"));
  assert.ok(d.components.DataTable?.href.endsWith("/docs/components/table/"));
  assert.ok(d.components.Invoice);
  const el = d.elements.find((e) => e.tag === "kashi-bill-id");
  assert.ok(el && el.attributes.some((a) => a.name === "label" && a.description));
});

test("هر تگ در custom data و snippetها معتبرند", () => {
  const custom = read("data/html-custom-data.json");
  assert.ok(custom.tags.length > 100);
  assert.ok(custom.tags.every((t) => t.name.startsWith("kashi-") && Array.isArray(t.attributes)));
  for (const f of ["snippets/react.code-snippets", "snippets/html.code-snippets"]) {
    const s = read(f);
    assert.ok(Object.keys(s).length > 50, f);
    for (const [k, v] of Object.entries(s)) assert.ok(v.prefix.length && v.body.length && v.description, k);
  }
});

test("package.json به فایل‌های موجود اشاره می‌کند", () => {
  const p = read("package.json");
  for (const s of p.contributes.snippets) readFileSync(new URL(`../${s.path}`, import.meta.url));
  for (const c of p.contributes.html.customData) readFileSync(new URL(`../${c}`, import.meta.url));
  readFileSync(new URL(`../${p.main}`, import.meta.url));
});
