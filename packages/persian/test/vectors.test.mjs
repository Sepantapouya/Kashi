import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildVectors, serialize } from "../scripts/build-vectors.mjs";

// پورت‌های سرور (ports/php، ports/python، ports/go) با test/vectors.json تست می‌شوند؛
// این تست مطمئن می‌شود فایل دقیقاً همان خروجی کد TypeScript فعلی است.
test("test/vectors.json با پیاده‌سازی TS هم‌خوان است", () => {
  const onDisk = readFileSync(new URL("./vectors.json", import.meta.url), "utf8");
  const fresh = serialize(buildVectors());
  if (onDisk !== fresh) {
    const a = JSON.parse(onDisk), b = JSON.parse(fresh);
    for (const [fn, list] of Object.entries(b.cases)) assert.deepEqual(a.cases[fn], list, `cases.${fn}`);
    assert.deepEqual(a, b);
    assert.fail("vectors.json is stale: run node scripts/build-vectors.mjs in packages/persian");
  }
});
