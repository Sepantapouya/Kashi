// نقش‌های متن فقط یک منبع دارند: text در src/tokens.js. کامپوننتی که همان ترکیب اندازه، وزن و ارتفاع خط
// یک نقش را دارد باید از --k-type-<نقش>-* بخواند، وگرنه وب و Flutter (TextTheme از همین نقش‌ها) از هم جدا می‌شوند.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { text, font } from "../src/tokens.js";

const dir = new URL("../../css/src/components/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".css"));

test("every text role refers to existing font steps", () => {
  for (const [role, r] of Object.entries(text)) {
    assert.ok(font.family[r.family], `${role}: font.family.${r.family}`);
    assert.ok(font.size[r.size], `${role}: font.size.${r.size}`);
    assert.ok(font.weight[r.weight], `${role}: font.weight.${r.weight}`);
    assert.ok(font.leading[r.leading], `${role}: font.leading.${r.leading}`);
  }
});

test("CSS components read --k-type-* instead of repeating a text role", () => {
  const bad = [];
  for (const f of files) {
    const src = readFileSync(new URL(f, dir), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, sel, body] of src.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const get = (p) => (body.match(new RegExp(`(?:^|[;\\s])${p}\\s*:\\s*var\\(--k-${p === "font-size" ? "text" : p === "font-weight" ? "weight" : "leading"}-([a-z0-9]+)\\)`)) || [])[1];
      const [size, weight, leading] = [get("font-size"), get("font-weight"), get("line-height")];
      if (!size || !weight || !leading) continue;
      const role = Object.keys(text).find((k) => text[k].size === size && text[k].weight === weight && text[k].leading === leading);
      if (role) bad.push(`${f}: ${sel.trim()} → --k-type-${role}-*`);
    }
  }
  assert.deepEqual(bad, [], "use var(--k-type-…):\n" + bad.join("\n"));
});

test("every --k-type-* used in CSS exists in tokens", () => {
  const names = new Set(Object.keys(text).flatMap((r) => ["family", "size", "weight", "leading"].map((p) => `${r}-${p}`)));
  for (const f of [...files.map((f) => new URL(f, dir)), new URL("../../css/src/base.css", import.meta.url)]) {
    for (const [, n] of readFileSync(f, "utf8").matchAll(/--k-type-([a-z0-9-]+)/g)) assert.ok(names.has(n), `${f}: --k-type-${n} is not a token`);
  }
});
