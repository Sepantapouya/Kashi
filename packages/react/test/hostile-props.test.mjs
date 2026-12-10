// مقدارهای خراب از API یا تنظیمات نباید صفحه را قفل کنند
import { test } from "node:test";
import assert from "node:assert/strict";

const K = await import("../dist/index.js");

test("appointmentSlots: step صفر، منفی یا نامتناهی حلقهٔ بی‌پایان نمی‌سازد و گام پیش‌فرض ۳۰ دقیقه می‌گیرد", () => {
  const date = new Date(2030, 3, 20);
  const now = new Date(2030, 0, 1);
  for (const step of [0, -15, -Infinity, Infinity, NaN]) {
    const slots = K.appointmentSlots(date, { from: "09:00", to: "11:00", step, now });
    assert.deepEqual(slots.map((s) => s.time), ["09:00", "09:30", "10:00", "10:30"], `step=${step}`);
  }
  assert.equal(K.appointmentSlots(date, { from: "09:00", to: "11:00", step: 60, now }).length, 2);
});

test("Slider: مقدار NaN نوار «NaN%» و ورودی خراب نمی‌سازد و از min شروع می‌شود", async () => {
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup: render } = await import("react-dom/server");
  for (const props of [{ value: NaN }, { defaultValue: NaN }, { value: [NaN, 40] }]) {
    const html = render(h(K.Slider, { label: "حجم", ...props }));
    assert.doesNotMatch(html, /NaN|Infinity/, JSON.stringify(props));
  }
  assert.match(render(h(K.Slider, { label: "حجم", value: NaN, min: 10 })), / value="10"/);
});
