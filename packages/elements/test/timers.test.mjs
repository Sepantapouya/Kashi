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

test("kashi-appointment-picker: step صفر یا منفی صفحه را قفل نمی‌کند و گام پیش‌فرض ۳۰ دقیقه می‌گیرد", () => {
  for (const step of ["0", "-15", "-Infinity", "abc"]) {
    const el = mount(`<kashi-appointment-picker start="2030-04-20" from="09:00" to="11:00" step="${step}"></kashi-appointment-picker>`);
    assert.equal(el.querySelectorAll("[data-time]").length, 4, `step=${step}`);
  }
  document.body.replaceChildren();
});

test("kashi-price-range: value با ارقام فارسی خوانده می‌شود و متن نامعتبر «NaN» نمی‌سازد", () => {
  const fa = mount(`<kashi-price-range min="0" max="25000000" value="۱۵۰۰۰۰۰,۱۸۰۰۰۰۰۰"></kashi-price-range>`);
  assert.deepEqual(fa.value, [1_500_000, 18_000_000]);
  const bad = mount(`<kashi-price-range min="0" max="1000" value="abc,xyz"></kashi-price-range>`);
  assert.deepEqual(bad.value, [0, 1000]);
  assert.doesNotMatch(bad.innerHTML, /NaN/);
  document.body.replaceChildren();
});
