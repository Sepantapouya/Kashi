// نسخهٔ CDN باید هر عنصر را بشناسد: عنصری که در فهرست cdn.ts نباشد هیچ‌وقت دانلود نمی‌شود و در صفحه خالی می‌ماند.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const cdn = read("../src/cdn.ts");
const { elements } = JSON.parse(read("../dist/manifest.json"));

test("هر عنصر در نسخهٔ CDN با ماژول خودش بارگذاری می‌شود", () => {
  const loads = {};
  for (const [, tags, module] of cdn.matchAll(/\[\[([^\]]+)\], \(\) => import\("\.\/([\w-]+)\.js"\)\]/g)) for (const [, tag] of tags.matchAll(/"([\w-]+)"/g)) loads[tag] = module;
  const eager = [...cdn.matchAll(/^export .* from "\.\/([\w-]+)\.js"/gm)].map((m) => m[1]);
  const wrong = elements.filter((e) => loads[e.tag] !== e.module && !eager.includes(e.module)).map((e) => `${e.tag} (${e.module}.js، در cdn.ts: ${loads[e.tag] ?? "نیست"})`);
  assert.deepEqual(wrong, []);
});
