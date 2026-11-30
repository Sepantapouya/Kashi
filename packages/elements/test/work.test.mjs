// فهرست کشیدنی، کانبان و برنامهٔ هفتگی
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("kashi-sortable: جابه‌جایی با کیبورد، اعلام برای صفحه‌خوان و لغو", () => {
  const s = mount('<kashi-sortable label="کارها"><li data-id="a">الف</li><li data-id="b">ب</li><li data-id="c">پ</li></kashi-sortable>');
  assert.deepEqual(s.value, ["a", "b", "c"]);
  const handle = s.querySelector('[data-id="a"] .k-sortable__handle');
  assert.match(handle.getAttribute("aria-label"), /الف/);
  handle.focus();
  key(handle, " ");
  assert.equal(handle.getAttribute("aria-pressed"), "true");
  key(handle, "ArrowDown");
  key(handle, "ArrowDown");
  assert.deepEqual(s.value, ["b", "c", "a"]);
  assert.equal(document.activeElement, handle, "فوکوس روی دستگیره می‌ماند");
  let got;
  s.addEventListener("kashi-change", (e) => (got = e.detail.value));
  key(handle, " ");
  assert.deepEqual(got, ["b", "c", "a"]);
  assert.match(s.querySelector('[aria-live]').textContent, /الف/);
  key(handle, " ");
  key(handle, "Home");
  assert.deepEqual(s.value, ["a", "b", "c"]);
  key(handle, "Escape");
  assert.deepEqual(s.value, ["b", "c", "a"], "Escape ترتیب را برمی‌گرداند");
  s.value = ["c", "b", "a"];
  assert.deepEqual(s.value, ["c", "b", "a"]);
});

test("kashi-kanban: ستون‌ها، شمار و جابه‌جایی کارت بین ستون‌ها", () => {
  const k = mount('<kashi-kanban addable><section data-column="todo" data-title="انجام نشده" data-limit="1"><div data-id="1">یک</div><div data-id="2">دو</div></section><section data-column="done" data-title="انجام شد"></section></kashi-kanban>');
  const cols = k.querySelectorAll(".k-kanban__col");
  assert.equal(cols.length, 2);
  assert.ok(cols[0].hasAttribute("data-over"), "بیشتر از سقف");
  assert.equal(cols[0].querySelector(".k-kanban__count").textContent, "۲/۱");
  assert.ok(cols[1].querySelector(".k-kanban__empty"));
  const h = k.querySelector('[data-id="1"] .k-kanban__handle');
  h.focus();
  key(h, " ");
  key(h, "ArrowLeft"); // در راست‌به‌چپ، چپ یعنی ستون بعد
  assert.deepEqual(k.value, { todo: ["2"], done: ["1"] });
  assert.equal(document.activeElement, h, "فوکوس پس از رفتن به ستون دیگر برمی‌گردد");
  let got;
  k.addEventListener("kashi-change", (e) => (got = e.detail));
  key(h, " ");
  assert.equal(got.column, "done");
  assert.equal(cols[1].querySelector(".k-kanban__empty"), null);
  let added;
  k.addEventListener("kashi-add", (e) => (added = e.detail.column));
  cols[1].querySelector(".k-kanban__add").click();
  assert.equal(added, "done");
});

test("kashi-scheduler: هفتهٔ شمسی از شنبه، رویداد، خانهٔ خالی و نمای روز", () => {
  const ev = JSON.stringify([{ id: "1", title: "جلسه", start: "2026-11-07T10:00:00", end: "2026-11-07T11:00:00" }]);
  const s = mount(`<kashi-scheduler date="2026-11-07" now="2026-11-07T10:30:00" start-hour="9" end-hour="12" events='${ev}'></kashi-scheduler>`);
  assert.equal(s.querySelectorAll(".k-sched__dayhead").length, 7);
  assert.match(s.querySelector(".k-sched__weekday").textContent, /ش/);
  assert.equal(s.querySelectorAll(".k-sched__event").length, 1);
  assert.ok(s.querySelector(".k-sched__now"));
  assert.equal(s.querySelectorAll(".k-sched__slot[tabindex='0']").length, 1);
  let slot;
  s.addEventListener("kashi-slot", (e) => (slot = e.detail.start));
  const first = s.querySelector('[data-slot="0-0"]');
  first.focus();
  key(first, "ArrowDown");
  assert.equal(document.activeElement.dataset.slot, "0-1");
  document.activeElement.click();
  assert.equal(new Date(slot).getHours(), 9);
  assert.equal(new Date(slot).getMinutes(), 30);
  let evClicked;
  s.addEventListener("kashi-event", (e) => (evClicked = e.detail.event.id));
  s.querySelector(".k-sched__event").click();
  assert.equal(evClicked, "1");
  const day = s.querySelector('.k-sched__views input[value="day"]');
  day.click();
  day.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(s.view, "day");
  assert.equal(s.querySelectorAll(".k-sched__dayhead").length, 1);
});

test.after(() => document.body.replaceChildren());
