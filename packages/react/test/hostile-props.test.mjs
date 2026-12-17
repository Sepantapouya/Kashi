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

test("pageRange و Pagination: total یا siblings بی‌نهایت حلقهٔ بی‌پایان نمی‌سازد (پیش‌تر صفحه قفل می‌شد)", async () => {
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup: render } = await import("react-dom/server");
  assert.deepEqual(K.pageRange(1, Infinity), [1]);
  assert.deepEqual(K.pageRange(NaN, 10), [1, 2, null, 10]);
  assert.deepEqual(K.pageRange(5, 9.7, NaN), [1, null, 4, 5, 6, null, 9], "total اعشاری گرد و siblings نامعتبر ۱");
  assert.equal(K.pageRange(500, 1000, Infinity).length, 105, "سقف ۵۰ صفحه در هر طرف");
  assert.deepEqual(K.pageRange(2.6, 5), [1, 2, 3, 4, 5]);
  const html = render(h(K.Pagination, { page: 99, total: 5, onChange() {} }));
  assert.match(html, /aria-current="page"[^>]*>۵</, "صفحهٔ بیرون از بازه روی آخرین صفحه می‌نشیند");
  assert.match(html, /<button[^>]*disabled=""[^>]*>[^<]*بعدی/);
  assert.doesNotMatch(render(h(K.Pagination, { page: 1, total: Infinity, onChange() {} })), /Infinity|NaN/);
});

test("Rating، AppointmentPicker، ActivityHeatmap، OtpInput و Skeleton: عدد نامعتبر صفحه را نمی‌اندازد", async () => {
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup: render } = await import("react-dom/server");
  for (const v of [Infinity, -1, NaN, 1e9, 2.5]) {
    const r = render(h(K.Rating, { label: "امتیاز", max: v }));
    const stars = (r.match(/k-rating__star/g) ?? []).length;
    assert.ok(stars >= 1 && stars <= 100, `Rating max=${v}: ${stars}`);
    assert.doesNotThrow(() => render(h(K.AppointmentPicker, { days: v, label: "نوبت" })), `days=${v}`);
    assert.doesNotThrow(() => render(h(K.ActivityHeatmap, { data: {}, year: v })), `year=${v}`);
    const otp = render(h(K.OtpInput, { label: "کد", length: v }));
    assert.ok((otp.match(/k-otp__slot/g) ?? []).length <= 12, `OtpInput length=${v}`);
    const sk = render(h(K.Skeleton, { lines: v }));
    assert.ok((sk.match(/k-skeleton--text/g) ?? []).length <= 50, `Skeleton lines=${v}`);
  }
  assert.equal((render(h(K.Rating, { label: "امتیاز", max: 7 })).match(/k-rating__star/g) ?? []).length, 7);
  assert.equal((render(h(K.AppointmentPicker, { days: 1e9, label: "نوبت" })).match(/class="k-appt__day"/g) ?? []).length, 366);
});
