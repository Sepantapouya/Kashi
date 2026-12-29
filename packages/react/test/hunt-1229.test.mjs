// یافته‌های شکار باگ: مرز تاریخ و ساعت، عدد اعشاری، رویداد نیمه‌شب، انتخاب چند صفحه‌ای جدول
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act, StrictMode } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "HTMLSelectElement", "Node", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "getComputedStyle", "innerWidth", "innerHeight", "requestAnimationFrame", "cancelAnimationFrame", "ResizeObserver", "File"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");

async function mount(el) {
  const box = document.createElement("div");
  document.body.replaceChildren(box);
  const root = createRoot(box);
  await act(async () => root.render(el));
  return { box, root };
}
const key = (el, k) => act(async () => el.dispatchEvent(new win.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })));
const click = (el) => act(async () => el.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true })));
const typeInto = (input, text) => act(async () => {
  Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set.call(input, text);
  input.dispatchEvent(new win.Event("input", { bubbles: true }));
});

test("DatePicker: با min={new Date()} نوشتن تاریخ امروز معتبر است و «امروز» بیرون از بازه خاموش است", async () => {
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const { formatJalali } = await import("@kashi-ui/persian");
  let got = null;
  const { box } = await mount(h(K.DatePicker, { label: "x", min: new Date(today.getTime() + 86399000), onChange: (d) => { got = d; } }));
  const input = box.querySelector("input");
  await typeInto(input, formatJalali(today));
  await key(input, "Enter");
  assert.equal(got?.getTime(), today.getTime());
  const past = await mount(h(K.DatePicker, { label: "x", max: new Date(2020, 1, 1) }));
  await click(past.box.querySelector(".k-datepicker__toggle"));
  assert.equal(past.box.querySelector(".k-calendar__footer button").disabled, true);
});

test("NumberInput: اعشار مقدار با گام صحیح نمی‌پرد", async () => {
  for (const [p, want] of [[{ defaultValue: 2.5 }, 3.5], [{ defaultValue: 0.1, step: 0.2 }, 0.3], [{ defaultValue: 0, step: 1e-7 }, 1e-7]]) {
    let v;
    const { box } = await mount(h(K.NumberInput, { label: "x", ...p, onChange: (n) => { v = n; } }));
    await key(box.querySelector("input"), "ArrowUp");
    assert.equal(v, want);
  }
});

test("TimeInput: مرز ناخوانا صفحه را نمی‌شکند و readOnly با کلید عوض نمی‌شود", async () => {
  assert.match(render(h(K.TimeInput, { label: "x", min: "x", max: "24:00", value: "09:30" })), /۰۹:۳۰/);
  let n = 0;
  const { box } = await mount(h(K.TimeInput, { label: "x", defaultValue: "09:30", readOnly: true, onChange: () => { n++; } }));
  await key(box.querySelector("input"), "ArrowUp");
  assert.equal(n, 0);
});

test("DataTable: «انتخاب همه» انتخاب صفحه‌های دیگر را نگه می‌دارد", async () => {
  let sel;
  const p = { columns: [{ key: "n", header: "نام" }], rows: [{ id: "1", n: "الف" }, { id: "2", n: "ب" }], getRowId: (r) => r.id, caption: "x", selectable: true, onSelectedChange: (s) => { sel = s; } };
  await click((await mount(h(K.DataTable, { ...p, selected: ["9"] }))).box.querySelector("thead input"));
  assert.deepEqual(sel, ["9", "1", "2"]);
  await click((await mount(h(K.DataTable, { ...p, selected: ["9", "1", "2"] }))).box.querySelector("thead input"));
  assert.deepEqual(sel, ["9"]);
});

test("DataTable: «10-20» در خانهٔ عددی به ۱۰۲۰ تبدیل نمی‌شود", async () => {
  let v;
  const { box } = await mount(h(K.DataTable, { columns: [{ key: "n", header: "ن", numeric: true, editable: true }], rows: [{ id: "1", n: 5 }], getRowId: (r) => r.id, caption: "x", onCellEdit: (_, __, x) => { v = x; } }));
  await key(box.querySelector(".k-table__editable"), "Enter");
  await typeInto(box.querySelector(".k-table__editor"), "10-20");
  await key(box.querySelector(".k-table__editor"), "Enter");
  assert.equal(v, "10-20");
});

test("Scheduler و EventCalendar: رویدادی که از نیمه‌شب می‌گذرد گم نمی‌شود", () => {
  const now = new Date(2026, 11, 28, 12), ev = (a, b) => [{ id: "e", title: "شیفت شب", start: a, end: b }];
  const count = (html) => html.split("k-sched__event-title").length - 1;
  const sched = (a, b) => count(render(h(K.Scheduler, { now, defaultDate: now, startHour: 0, endHour: 24, events: ev(a, b) })));
  assert.equal(sched(new Date(2026, 11, 28, 22), new Date(2026, 11, 29, 2)), 2);
  assert.equal(sched(new Date(2026, 11, 28, 20), new Date(2026, 11, 29)), 1);
  assert.equal(sched(new Date(2026, 11, 28, 9), new Date(2026, 11, 28, 10)), 1);
  const month = render(h(K.EventCalendar, { now, events: ev(new Date(2026, 11, 28, 22), new Date(2026, 11, 29)) }));
  assert.equal(month.split('class="k-evcal__event"').length - 1, 1);
});

test("AppointmentPicker: نوبتی که دیگر آزاد نیست Tab را از ساعت‌ها نمی‌گیرد", async () => {
  const start = new Date(2030, 5, 10);
  const { box, root } = await mount(h(K.AppointmentPicker, { start, closed: false, getSlots: () => [{ time: "09:00", available: false }, "10:00"], value: { date: start, time: "09:00" } }));
  assert.equal(box.querySelector('.k-appt__time[tabindex="0"]').textContent, "۱۰:۰۰");
  await act(async () => root.unmount());
});

test("Pagination: اندازهٔ صفحهٔ بیرون از فهرست همان نشان داده می‌شود", () => {
  assert.match(render(h(K.Pagination, { page: 1, total: 3, pageSize: 25, onPageSizeChange() {} })), /<option value="25" selected="">۲۵/);
});

test("FileUpload: onFilesChange در StrictMode یک بار و بدون هشدار صدا می‌خورد", async () => {
  let n = 0;
  const errors = [], old = console.error;
  console.error = (...a) => errors.push(a.join(" "));
  const Parent = () => {
    return h(K.FileUpload, { onFilesChange: () => { n++; } });
  };
  const { box } = await mount(h(StrictMode, null, h(Parent)));
  const input = box.querySelector("input[type=file]");
  Object.defineProperty(input, "files", { value: [new win.File(["a"], "a.txt")], configurable: true });
  await act(async () => input.dispatchEvent(new win.Event("change", { bubbles: true })));
  console.error = old;
  assert.equal(n, 1);
  assert.deepEqual(errors, []);
});

test("useForm: reset پس از ذخیره isDirty را خاموش می‌کند؛ الگوی /g و عدد با جداکننده درست سنجیده می‌شوند", async () => {
  let form;
  const Probe = () => { form = K.useForm({ defaultValues: { a: "x" } }); return null; };
  await mount(h(Probe));
  await act(async () => form.setValue("a", "y"));
  assert.equal(form.isDirty, true);
  await act(async () => form.reset(form.values));
  assert.equal(form.isDirty, false);
  const re = K.rules.pattern(/^\d+$/g, "بد");
  assert.deepEqual([re("12", {}), re("12", {})], [null, null]);
  assert.equal(K.rules.min(1000, "کم")("۱٬۲۵۰", {}), null);
});

test("Countdown: آخرین onComplete صدا می‌خورد", async () => {
  const calls = [];
  const { root } = await mount(h(K.Countdown, { seconds: 1, onComplete: () => calls.push("old") }));
  await act(async () => root.render(h(K.Countdown, { seconds: 1, onComplete: () => calls.push("new") })));
  await act(() => new Promise((r) => setTimeout(r, 1300)));
  assert.deepEqual(calls, ["new"]);
  await act(async () => root.unmount());
});
