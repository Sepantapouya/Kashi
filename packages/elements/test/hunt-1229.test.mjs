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

test("کشو: لغو انتخاب فایل داخل آن، کشو را نمی‌بندد", () => {
  const el = mount('<kashi-drawer heading="x" open><input type="file"></kashi-drawer>');
  const e = new Event("cancel", { bubbles: true, cancelable: true });
  el.querySelector("input").dispatchEvent(e);
  assert.equal(e.defaultPrevented, false);
  assert.equal(el.hasAttribute("open"), true);
});

test("درخت: مقداری که شاخه‌اش بارگذاری نشده گم نمی‌شود", () => {
  const el = mount('<kashi-tree-select multiple label="x"></kashi-tree-select>');
  el.items = [{ id: "a", label: "a" }, { id: "b", label: "b" }];
  el.value = ["far"];
  el.querySelector("input").click();
  el.querySelector(".k-tree__row").click();
  assert.deepEqual([...el.value], ["far", "a"]);
});

test("بازهٔ قیمت: عبور از فیلد بدون تایپ مقدار را گرد نمی‌کند", () => {
  const el = mount('<kashi-price-range min="500" max="1234567" step="1000" value="1800,1234567"></kashi-price-range>');
  let n = 0;
  el.addEventListener("kashi-change", () => n++);
  const f = el.querySelector(".k-price-range__input");
  f.dispatchEvent(new Event("blur"));
  assert.equal(n, 0);
  f.value = "2400";
  f.dispatchEvent(new Event("blur"));
  assert.deepEqual([...el.value], [2500, 1234567]);
});
