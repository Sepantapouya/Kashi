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

test("Dialog: لغو انتخاب فایل یا بستن پنجرهٔ داخلی، پنجرهٔ بیرونی را نمی‌بندد", async () => {
  let closed = 0;
  const { box, root } = await mount(h(K.Dialog, { open: true, onOpenChange: () => closed++, title: "x" }, h("input", { type: "file" }), h("dialog", { id: "inner" })));
  await act(async () => box.querySelector("input").dispatchEvent(new win.Event("cancel", { bubbles: true, cancelable: true })));
  await act(async () => box.querySelector("#inner").dispatchEvent(new win.Event("close")));
  assert.equal(closed, 0);
  await act(async () => box.querySelector(".k-dialog").dispatchEvent(new win.Event("cancel", { cancelable: true })));
  assert.equal(closed, 1);
  await act(async () => root.unmount());
});

test("DropdownMenu: onClick خود دکمه و onSelect پیوند اجرا می‌شوند", async () => {
  const log = [];
  const { box } = await mount(h(K.DropdownMenu, { trigger: h("button", { onClick: () => log.push("trigger") }, "m") }, h(K.MenuItem, { href: "#a", onSelect: () => log.push("link") }, "a")));
  await click(box.querySelector("button"));
  await click(box.querySelector("a"));
  assert.deepEqual(log, ["trigger", "link"]);
});

test("TreeSelect: مقداری که شاخه‌اش بارگذاری نشده با انتخاب بعدی گم نمی‌شود", async () => {
  let got;
  const { box } = await mount(h(K.TreeSelect, { label: "x", multiple: true, items: [{ id: "a", label: "a" }, { id: "b", label: "b" }], defaultValue: ["far"], onChange: (v) => { got = v; }, loadChildren: async () => [] }));
  await click(box.querySelector("input"));
  await click([...box.querySelectorAll(".k-tree__row")][0]);
  assert.deepEqual(got, ["far", "a"]);
});

test("Chat: تاریخ نامعتبر صفحه را نمی‌اندازد", () => {
  assert.match(render(h(K.ChatMessage, { time: new Date("x") }, "سلام")), /سلام/);
  assert.match(render(h(K.ChatMessage, { time: "۱۲:۳۰" }, "سلام")), /۱۲:۳۰/);
});

test("SearchSuggest: پس از Esc، Enter متن خود کاربر را جستجو می‌کند و تاریخچهٔ خراب خطا نمی‌دهد", async () => {
  Object.defineProperty(globalThis, "localStorage", { value: { getItem: () => "null", setItem() {}, removeItem() {} }, configurable: true });
  const sent = [];
  const { box } = await mount(h(K.SearchSuggest, { suggestions: ["کفش ورزشی", "کفش رسمی"], defaultValue: "کفش", storageKey: "k", onSearch: (s) => sent.push(s) }));
  const input = box.querySelector("input");
  await key(input, "ArrowDown");
  await key(input, "Escape");
  await act(async () => box.querySelector("form").dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true })));
  assert.deepEqual(sent, ["کفش"]);
});

test("Cascader: پاسخ دیررس گزینهٔ قبلی، انتخاب کاربر را عوض نمی‌کند", async () => {
  const wait = {}, got = [];
  const { box } = await mount(h(K.Cascader, { label: "x", options: [{ value: "a", label: "a" }, { value: "b", label: "b" }], loadChildren: (o) => new Promise((r) => { wait[o.value] = r; }), onChange: (v) => got.push(v) }));
  await click(box.querySelector("input"));
  const opts = () => box.querySelectorAll('[role="option"]');
  await click(opts()[0]);
  await click(opts()[1]);
  await act(async () => wait.a([]));
  assert.deepEqual(got, []);
  await act(async () => wait.b([]));
  assert.deepEqual(got, [["b"]]);
});

test("MentionInput: پاک شدن «@علی» کنار «@علیرضا» دیده می‌شود", async () => {
  let seen;
  const { box } = await mount(h(K.MentionInput, { label: "x", options: [{ id: "1", label: "علی" }, { id: "2", label: "علیرضا" }], onChange: (_, m) => { seen = m.map((x) => x.id); } }));
  const a = box.querySelector("textarea");
  const type = (t) => act(async () => {
    Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, "value").set.call(a, t);
    a.setSelectionRange(t.length, t.length);
    a.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
  const pick = async (label) => click([...box.querySelectorAll('[role="option"]')].find((o) => o.textContent === label));
  await type("@علی");
  await pick("علی");
  await type(`${a.value}@علیرضا`);
  await pick("علیرضا");
  assert.deepEqual(seen, ["1", "2"]);
  await type("@علیرضا ");
  assert.deepEqual(seen, ["2"]);
});

test("RichTextEditor: فیلد پنهان با مقدار تازهٔ والد همگام می‌شود", async () => {
  const { box, root } = await mount(h(K.RichTextEditor, { name: "n", value: "<p>یک</p>", label: "x" }));
  await act(async () => root.render(h(K.RichTextEditor, { name: "n", value: "", label: "x" })));
  assert.equal(box.querySelector('input[name="n"]').value, "");
});

test("Carousel: perView اعشاری صفحهٔ آخر دارد", async () => {
  const { box } = await mount(h(K.Carousel, { label: "x", perView: 1.5 }, [1, 2, 3, 4].map((i) => h("p", { key: i }, i))));
  assert.equal(box.querySelectorAll(".k-carousel__dot").length, 4);
});

const blur = (el) => act(async () => el.dispatchEvent(new win.FocusEvent("focusout", { bubbles: true })));
test("PriceRange: عبور از فیلد بدون تایپ مقدار را گرد نمی‌کند و گام از min شمرده می‌شود", async () => {
  const got = [];
  const { box } = await mount(h(K.PriceRange, { min: 500, max: 1234567, step: 1000, defaultValue: [1800, 1234567], onChange: (v) => got.push(v) }));
  const [a] = box.querySelectorAll(".k-price-range__input");
  await blur(a);
  assert.deepEqual(got, []);
  await typeInto(a, "2400");
  await blur(a);
  assert.deepEqual(got, [[2500, 1234567]]);
});

test("StreamingText: پیام تازه از اول نوشته می‌شود و onDone وسط پاسخ زنده صدا نمی‌خورد", async () => {
  globalThis.matchMedia = undefined;
  let done = 0;
  const el = (text, streaming) => h(K.StreamingText, { text, speed: 500, streaming, onDone: () => done++ });
  const { box, root } = await mount(el("", true));
  // هر act یک کلمه را جلو می‌برد
  const wait = async () => { for (let i = 0; i < 10; i++) await act(async () => { await new Promise((r) => setTimeout(r, 6)); }); };
  await act(async () => root.render(el("یک دو", true)));
  await wait();
  assert.equal(done, 0);
  await act(async () => root.render(el("یک دو سه", false)));
  await wait();
  assert.equal(done, 1);
  await act(async () => root.render(el("پیام دیگر چهار کلمه", false)));
  assert.doesNotMatch(box.textContent, /کلمه/);
  assert.equal(done, 1);
  await wait();
  assert.equal(done, 2);
  await act(async () => root.unmount());
});

test("InlineEdit: دو بار زدن ذخیره یک بار ذخیره می‌کند و پس از خطا فوکوس در فیلد می‌ماند", async () => {
  let n = 0, fail;
  const { box } = await mount(h(K.InlineEdit, { label: "نام", defaultValue: "الف", onSave: () => { n++; return new Promise((_, r) => { fail = r; }); } }));
  await click(box.querySelector("button"));
  const input = box.querySelector("input");
  await typeInto(input, "ب");
  await click(box.querySelector(".k-btn--primary"));
  await click(box.querySelector(".k-btn--primary"));
  assert.equal(n, 1);
  document.activeElement?.blur?.();
  await act(async () => fail(new Error("x")));
  assert.equal(document.activeElement, box.querySelector("input"));
});

test("نمودارها: کوتاه شدن داده وسط hover صفحه را نمی‌اندازد", async () => {
  const data = [{ label: "الف", value: 3 }, { label: "ب", value: 2 }, { label: "پ", value: 1 }];
  for (const [C, sel] of [[K.BarList, ".k-barlist__row"], [K.ProportionBar, ".k-proportion__seg"], [K.PieChart, ".k-pie__legend li"]]) {
    const { box, root } = await mount(h(C, { title: "فروش", data }));
    const last = [...box.querySelectorAll(sel)].at(-1);
    await act(async () => last.dispatchEvent(new win.PointerEvent("pointerover", { bubbles: true })));
    await act(async () => root.render(h(C, { title: "فروش", data: data.slice(0, 1) })));
    assert.equal(box.querySelectorAll(sel).length, 1);
  }
});

test("JsonViewer: داده‌ای که دیرتر می‌رسد باز است و همیشه یک گره در ترتیب Tab هست", async () => {
  const { box, root } = await mount(h(K.JsonViewer, { data: undefined }));
  await act(async () => root.render(h(K.JsonViewer, { data: { a: { b: 1 }, c: 2 } })));
  assert.equal(box.querySelectorAll("[role=treeitem]").length, 3);
  await click(box.querySelector('[data-path="$.c"] .k-json__row'));
  await act(async () => root.render(h(K.JsonViewer, { data: { z: 1 } })));
  assert.equal(box.querySelectorAll('[role=treeitem][tabindex="0"]').length, 1);
});

test("Lightbox: رها کردن تصویر پس از کشیدن آن را بزرگ نمی‌کند", async () => {
  const { box } = await mount(h(K.Lightbox, { images: [{ src: "a.png", alt: "الف" }, { src: "b.png", alt: "ب" }], index: 0, onIndexChange() {} }));
  const img = box.querySelector(".k-lightbox__img");
  const fire = (type, x) => act(async () => img.dispatchEvent(new win.PointerEvent(type, { bubbles: true, pointerId: 1, clientX: x, clientY: 0 })));
  await fire("pointerdown", 100);
  await fire("pointermove", 130);
  img.dispatchEvent(new win.PointerEvent("pointerup", { bubbles: true, pointerId: 1, clientX: 130, clientY: 0 }));
  img.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  await act(async () => {});
  assert.equal(box.querySelector("[data-zoom]"), null);
});

// ---- پاک کردن فرم: هر فیلد کنترل‌نشده به مقدار اول برمی‌گردد
const wait = () => act(async () => { await new Promise((r) => setTimeout(r, 15)); });
const reset = async (form) => { await act(async () => form.reset()); await wait(); };
const fieldsOf = (form) => [...form.querySelectorAll("input[name], select[name], textarea[name]")]
  .filter((el) => !/^(checkbox|radio)$/.test(el.type) || el.checked).map((el) => [el.name, el.value]);
const OPTS = [{ value: "a", label: "الف" }, { value: "b", label: "ب" }, { value: "c", label: "پ" }];
const TREE = [{ id: "p", label: "پدر", children: [{ id: "a", label: "الف" }, { id: "b", label: "ب" }] }];
const day = (d) => new Date(2026, 2, d);
/** [نام، مقدار اول، مقدار تازه، نام prop رویداد]؛ مقدار تازه از راه خود کامپوننت با دکمه و تایپ داده می‌شود */
const typed = (text) => async (form) => typeInto(form.querySelector("input:not([type=hidden])"), text);
const press = (sel, i = 0) => async (form) => click(form.querySelectorAll(sel)[i]);
const CASES = [
  ["NationalIdInput", { defaultValue: "0499370899" }, typed("12")],
  ["MobileInput", {}, typed("0912")],
  ["TaxIdInput", { defaultValue: "A1" }, typed("B2B2")],
  ["OtpInput", { defaultValue: "12" }, typed("4567")],
  ["NumberInput", { defaultValue: 5 }, typed("77")],
  ["PlateInput", {}, typed("12")],
  ["DatePicker", { defaultValue: day(10) }, async (f) => { await typed("۱۴۰۵/۰۲/۰۱")(f); await key(f.querySelector("input"), "Enter"); }],
  ["TimeInput", { defaultValue: "09:30" }, async (f) => { await typed("11:15")(f); await key(f.querySelector("input"), "Enter"); }],
  ["TimePicker", { defaultValue: "09:30" }, async (f) => { await typed("11:15")(f); await key(f.querySelector("input"), "Enter"); }],
  ["DateTimePicker", { defaultValue: new Date(2026, 2, 10, 9, 30) }, async (f) => { await typed("۱۴۰۵/۰۲/۰۱")(f); await key(f.querySelector("input"), "Enter"); }],
  ["Combobox", { options: OPTS, defaultValue: "a" }, async (f) => { const i = f.querySelector("input"); await click(i); await typeInto(i, "ب"); await key(i, "ArrowDown"); await key(i, "Enter"); }],
  ["MultiSelect", { options: OPTS, defaultValue: ["a"] }, async (f) => { await click(f.querySelector("input")); await key(f.querySelector("input"), "ArrowDown"); await click(f.querySelectorAll('[role="option"]')[1]); }],
  ["Select", { options: OPTS, defaultValue: "b" }, async (f) => { await click(f.querySelector("button")); await click(f.querySelectorAll('[role="option"]')[2]); }],
  ["SegmentedControl", { options: OPTS, defaultValue: "b" }, press("input", 2)],
  ["Rating", { defaultValue: 2 }, press("input", 3)],
  ["SwatchGroup", { options: OPTS.map((o) => ({ ...o, color: "#000" })), defaultValue: ["a"] }, press("input", 1)],
  ["TagInput", { defaultValue: ["یک"] }, async (f) => { await typed("دو")(f); await key(f.querySelector("input"), "Enter"); }],
  ["TreeSelect", { items: TREE, defaultValue: "a" }, async (f) => { await key(f.querySelector("input"), "Escape"); }],
  ["ColorPicker", { defaultValue: "#112233", swatches: ["#ff0000", "#00ff00"].map((value) => ({ value, name: value })) }, press("input[type=radio]", 1)],
  ["KeyboardFixInput", { defaultValue: "سلام" }, typed("khbar")],
];

test("پاک کردن فرم فیلدهای کنترل‌نشده را به مقدار اول برمی‌گرداند و onChange نمی‌زند", async () => {
  for (const [name, props, change] of CASES) {
    let calls = 0;
    const count = () => { calls++; };
    const { box, root } = await mount(h("form", null, h(K[name], { label: "x", "aria-label": "x", name: "f", ...props, [name === "KeyboardFixInput" || /^(NationalId|Mobile|TaxId)/.test(name) ? "onValueChange" : "onChange"]: count })));
    const form = box.querySelector("form");
    const first = fieldsOf(form), shown = form.querySelector("input:not([type=hidden])")?.value;
    await change(form);
    assert.notDeepEqual(fieldsOf(form), first, `${name}: مقدار در آزمون عوض نشد`);
    const before = calls;
    await reset(form);
    assert.deepEqual(fieldsOf(form), first, name);
    if (!/^(SegmentedControl|Rating|SwatchGroup|ColorPicker)$/.test(name)) assert.equal(form.querySelector("input:not([type=hidden])")?.value, shown, `${name}: متن روی صفحه`);
    assert.equal(calls, before, `${name}: onChange`);
    // دست نخورده هم درست می‌ماند (مرورگر گزینهٔ اول select را برمی‌گرداند)
    await reset(form);
    assert.deepEqual(fieldsOf(form), first, `${name}: بار دوم`);
    await act(async () => root.unmount());
  }
});

test("پاک کردن فرم: متن نیمه‌کاره می‌رود، مقدار کنترل‌شده و فرم لغوشده دست نمی‌خورد", async () => {
  // متن نیمه‌کارهٔ ثبت‌نشده
  let m = await mount(h("form", null, h(K.Combobox, { label: "x", options: OPTS, defaultValue: "a" })));
  await typeInto(m.box.querySelector("input"), "چیز");
  await reset(m.box.querySelector("form"));
  assert.equal(m.box.querySelector("input").value, "الف");
  // کنترل‌شده
  m = await mount(h("form", null, h(K.NumberInput, { label: "x", name: "n", value: 9, defaultValue: 1 })));
  await reset(m.box.querySelector("form"));
  assert.equal(m.box.querySelector("[name=n]").value, "9");
  // preventDefault
  m = await mount(h("form", null, h(K.TagInput, { label: "x", name: "t" })));
  const form = m.box.querySelector("form");
  await typeInto(form.querySelector("input"), "یک");
  await key(form.querySelector("input"), "Enter");
  form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
  await act(async () => form.dispatchEvent(new win.Event("reset", { bubbles: true, cancelable: true })));
  await wait();
  assert.deepEqual(fieldsOf(form), [["t", "یک"]]);
  // شمارندهٔ متن
  m = await mount(h("form", null, h(K.Input, { label: "x", showCount: true, defaultValue: "ab" })));
  await typeInto(m.box.querySelector("input"), "abcdef");
  assert.match(m.box.querySelector(".k-counter").textContent, /۶/);
  await reset(m.box.querySelector("form"));
  assert.match(m.box.querySelector(".k-counter").textContent, /۲/);
});

test("پاک کردن فرم: فیلد کد ملی دوباره «دست‌نخورده» می‌شود و رقم اول خطا نمی‌دهد", async () => {
  const { box } = await mount(h("form", null, h(K.NationalIdInput, { label: "x", name: "n" })));
  const input = box.querySelector("input");
  await typeInto(input, "12");
  await act(async () => input.dispatchEvent(new win.FocusEvent("focusout", { bubbles: true })));
  assert.equal(input.getAttribute("aria-invalid"), "true");
  await reset(box.querySelector("form"));
  await typeInto(input, "3");
  assert.equal(input.getAttribute("aria-invalid"), null);
});
