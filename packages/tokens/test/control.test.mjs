// اندازهٔ کنترل‌ها فقط یک منبع دارد: control در src/tokens.js. هیچ CSS کامپوننتی نباید عددش را دوباره بنویسد،
// وگرنه وب و Flutter (که از همین فایل ساخته می‌شود) از هم جدا می‌شوند.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { control } from "../src/tokens.js";

const dir = new URL("../../css/src/components/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".css"));
// a control height or a control's inline padding written as a number instead of var(--k-control-…)
const rules = [
  { values: Object.values(control.height).concat(control["calendar-day"]), where: /(block-size|height|--_h|--_day)\s*:/ },
  { values: Object.values(control["padding-x"]), where: /(--_px|padding-inline)\s*:/ },
  { values: Object.values(control["surface-padding"]), where: /--_p\s*:/ },
];

test("CSS components read --k-control-* instead of repeating control sizes", () => {
  const bad = [];
  for (const f of files) {
    readFileSync(new URL(f, dir), "utf8").split("\n").forEach((line, i) => {
      for (const r of rules) if (r.where.test(line) && r.values.some((v) => line.includes(v))) bad.push(`${f}:${i + 1}  ${line.trim()}`);
    });
  }
  assert.deepEqual(bad, [], "use var(--k-control-…):\n" + bad.join("\n"));
});

test("every --k-control-* used in CSS exists in tokens", () => {
  const names = new Set(Object.entries(control).flatMap(([k, v]) => (typeof v === "object" ? Object.keys(v).map((s) => `${k}-${s}`) : [k])));
  for (const f of files) {
    for (const [, n] of readFileSync(new URL(f, dir), "utf8").matchAll(/--k-control-([a-z0-9-]+)/g)) assert.ok(names.has(n), `${f}: --k-control-${n} is not a token`);
  }
});
