// صفحهٔ «استفاده با هوش مصنوعی» و llms.txt با خود پروژه هماهنگ‌اند: ابزار یا اسکیمای تازه بدون آن‌ها منتشر نمی‌شود
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
const tools = (src) => [...new Set([...src.matchAll(/^\s*\[?"(kashi_[a-z_]+)",/gm)].map((m) => m[1]))].sort();

test("هر ابزار سرور MCP در صفحهٔ هوش مصنوعی و README هست", () => {
  const server = tools(read("packages/mcp/src/server.js"));
  assert.ok(server.length > 0);
  assert.deepEqual(tools(read("apps/docs/src/pages/docs/ai.astro")), server);
  const readme = read("packages/mcp/README.md");
  assert.deepEqual(server.filter((t) => !readme.includes(`\`${t}\``)), []);
});

test("اسکیماهایی که llms.txt نام می‌برد وجود دارند", () => {
  const llms = read("apps/docs/src/data/llms.ts");
  const list = /`\/yup\\`\): (.*?) with Persian messages/.exec(llms)?.[1] ?? "";
  const names = [...list.matchAll(/(\w+)\(\)/g)].map((m) => m[1]);
  assert.ok(names.length > 5, "فهرست اسکیماها در متن llms پیدا نشد");
  const zod = read("packages/schemas/src/zod.ts");
  assert.deepEqual(names.filter((n) => !new RegExp(`\\b${n}\\b`).test(zod)), []);
});
