import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";

const changes = (el, ev = "kashi-change") => {
  const list = [];
  el.addEventListener(ev, (e) => list.push(e.detail));
  return list;
};
const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

test("kashi-time-clock: دو حلقهٔ ساعت، اسلایدر با متن کامل و کیبورد", () => {
  const c = mount('<kashi-time-clock value="21:40"></kashi-time-clock>');
  const dial = () => c.querySelector(".k-clock__dial");
  assert.equal(dial().getAttribute("role"), "slider");
  assert.equal(dial().getAttribute("aria-valuetext"), "۲۱:۴۰");
  assert.equal(c.querySelectorAll(".k-clock__num").length, 24);
  assert.equal(c.querySelectorAll('[data-ring="inner"]').length, 12, "۱ تا ۱۲ داخل");
  assert.equal(c.querySelector("[data-selected]").textContent, "۲۱");
  const log = changes(c);
  key(dial(), "ArrowUp");
  assert.equal(c.value, "22:40");
  key(dial(), "Enter");
  assert.equal(c.view, "minute");
  assert.equal(dial().getAttribute("aria-label"), "دقیقه");
  key(dial(), "ArrowUp");
  assert.equal(c.value, "22:45", "گام پیش‌فرض ۵ دقیقه");
  const done = changes(c, "kashi-complete");
  key(dial(), "Enter");
  assert.deepEqual(done, [{ value: "22:45" }]);
  assert.deepEqual(log.map((d) => d.value), ["22:40", "22:45"]);
});

test("kashi-time-clock: min/max ساعت‌ها را می‌بندد و کیبورد از آن‌ها رد می‌شود", () => {
  const c = mount('<kashi-time-clock min="08:00" max="20:00" value="20:00"></kashi-time-clock>');
  assert.equal(c.querySelectorAll(".k-clock__num[data-disabled]").length, 11, "۰۰ تا ۰۷ و ۲۱ تا ۲۳");
  key(c.querySelector(".k-clock__dial"), "ArrowUp");
  assert.equal(c.value, "08:00", "بعد از ۲۰ به ۰۸ برمی‌گردد");
  const empty = mount("<kashi-time-clock></kashi-time-clock>");
  assert.equal(empty.querySelector(".k-clock__hand"), null);
  assert.equal(empty.querySelector(".k-clock__unit").textContent, "--");
});

test("kashi-time-picker: فیلد، پنجرهٔ ساعت، تأیید، Esc و مقدار فرم", () => {
  const p = mount('<kashi-time-picker label="ساعت جلسه" value="09:30" name="at"></kashi-time-picker>');
  const input = p.querySelector("input.k-input__control");
  const toggle = p.querySelector(".k-datepicker__toggle");
  assert.equal(input.value, "۰۹:۳۰");
  assert.equal(p.querySelector("input[type=hidden]").value, "09:30");
  assert.equal(toggle.getAttribute("aria-label"), "انتخاب ساعت از روی ساعت، ۰۹:۳۰");
  const log = changes(p);

  // Esc: پیش‌نویس دور ریخته می‌شود
  toggle.click();
  let dial = p.querySelector(".k-clock__dial");
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  key(dial, "ArrowUp");
  key(dial, "Escape");
  assert.equal(p.querySelector(".k-timepicker__popover"), null);
  assert.equal(p.value, "09:30");
  assert.equal(log.length, 0, "پیش‌نویس رویداد kashi-change نمی‌فرستد");

  // ساعت، Enter، دقیقه، Enter و «تأیید»
  toggle.click();
  dial = p.querySelector(".k-clock__dial");
  key(dial, "ArrowUp");
  key(dial, "Enter");
  dial = p.querySelector(".k-clock__dial");
  key(dial, "ArrowUp");
  key(dial, "Enter");
  assert.equal(document.activeElement, p.querySelector("[data-confirm]"));
  p.querySelector("[data-confirm]").click();
  assert.equal(p.value, "10:35");
  assert.equal(input.value, "۱۰:۳۵");
  assert.equal(p.querySelector("input[type=hidden]").value, "10:35");
  assert.deepEqual(log, [{ value: "10:35" }]);
  assert.equal(p.querySelector(".k-timepicker__popover"), null);
});

test("kashi-time-picker: تایپ، خطای بازه و no-now", () => {
  const p = mount('<kashi-time-picker label="تحویل" min="08:00" max="20:00" no-now></kashi-time-picker>');
  const input = p.querySelector("input.k-input__control");
  type(input, "۲۱:۰۰");
  input.dispatchEvent(new Event("blur"));
  assert.match(p.querySelector(".k-field").textContent, /ساعت باید بین ۰۸:۰۰ و ۲۰:۰۰ باشد/);
  type(input, "۹۳۰");
  input.dispatchEvent(new Event("blur"));
  assert.equal(p.value, "09:30");
  p.querySelector(".k-datepicker__toggle").click();
  assert.equal(p.querySelector("[data-now]"), null);
  assert.equal(p.querySelectorAll("kashi-time-clock .k-clock__num[data-disabled]").length, 11);
});
