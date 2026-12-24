import { test } from "node:test";
import assert from "node:assert/strict";
import { safeUrl, siteName } from "../dist/index.js";

test("safeUrl: فقط نشانی‌های بی‌خطر", () => {
  for (const ok of ["https://kashi.dev/a?b=1", "http://x.ir", "/orders/12", "#s-1", "a/b", "mailto:a@b.ir", "tel:+982112345678", "?q=a:b"]) assert.equal(safeUrl(ok), ok);
  for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "java\nscript:alert(1)", "\u0001javascript:alert(1)", "data:text/html,x", "vbscript:x", "file:///etc/passwd", "", "  ", null, undefined, 5]) assert.equal(safeUrl(bad), undefined, String(bad));
});
test("siteName: دامنه بدون www، و خالی برای نشانی نسبی", () => {
  assert.equal(siteName("https://www.Example.ir:8080/a"), "example.ir");
  assert.equal(siteName("https://user@real.com/x"), "real.com");
  assert.equal(siteName("/a"), "");
  assert.equal(siteName(undefined), "");
});
