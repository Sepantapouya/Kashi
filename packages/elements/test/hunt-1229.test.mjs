// یافته‌های شکار باگ در وب کامپوننت‌ها
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("عدد: اعشار مقدار با گام صحیح نمی‌پرد", () => {
  const el = mount('<kashi-number-input value="2.5"></kashi-number-input>');
  key(el.querySelector("input"), "ArrowUp");
  assert.equal(el.value, 3.5);
});

test("برنامهٔ هفته: رویداد گذشته از نیمه‌شب در هر دو روز دیده می‌شود", () => {
  const el = mount('<kashi-scheduler start-hour="0" end-hour="24" date="2026-12-28"></kashi-scheduler>');
  const n = (start, end) => { el.events = [{ id: "e", title: "شیفت", start, end }]; return el.querySelectorAll(".k-sched__event").length; };
  assert.equal(n("2026-12-28T22:00", "2026-12-29T02:00"), 2);
  assert.equal(n("2026-12-28T20:00", "2026-12-29T00:00"), 1);
});

test("انتخاب تاریخ: «امروز» بیرون از بازه خاموش است", () => {
  const el = mount('<kashi-date-picker max="2020-02-01"></kashi-date-picker>');
  el.querySelector(".k-datepicker__toggle").click();
  assert.equal(el.querySelector("[data-today]:not(.k-calendar__day)").disabled, true);
});
