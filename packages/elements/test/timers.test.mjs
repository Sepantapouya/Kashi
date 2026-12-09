// kashi-relative-time: مقدار بد refresh حلقهٔ بی‌وقفهٔ setInterval نمی‌سازد و تغییر refresh زمان‌بندی را عوض می‌کند
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

function spyIntervals(fn) {
  const delays = [];
  const orig = globalThis.setInterval;
  globalThis.setInterval = (cb, ms, ...rest) => (delays.push(ms), orig(cb, ms, ...rest));
  try {
    fn();
  } finally {
    globalThis.setInterval = orig;
    document.body.replaceChildren();
  }
  return delays;
}

const iso = new Date(Date.now() - 5 * 60_000).toISOString();

test("kashi-relative-time: refresh منفی، Infinity، متن یا خیلی بزرگ setInterval بی‌وقفه نمی‌سازد", () => {
  for (const refresh of ["-5", "Infinity", "abc", "0", String(2 ** 40)]) {
    const delays = spyIntervals(() => mount(`<kashi-relative-time datetime="${iso}" refresh="${refresh}"></kashi-relative-time>`));
    assert.ok(delays.every((ms) => Number.isFinite(ms) && ms > 0 && ms <= 2 ** 31 - 1), `refresh=${refresh} → ${delays}`);
  }
});

test("kashi-relative-time: بدون refresh هر دقیقه، و تغییر refresh دوباره زمان‌بندی می‌کند", () => {
  const delays = spyIntervals(() => {
    const el = mount(`<kashi-relative-time datetime="${iso}"></kashi-relative-time>`);
    assert.match(el.textContent, /۵ دقیقه پیش/);
    el.setAttribute("refresh", "5000");
    el.setAttribute("refresh", "0");
  });
  assert.deepEqual(delays, [60_000, 5000]);
});
