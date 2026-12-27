// دادهٔ نرسیده یا ناقص نباید صفحهٔ React را سفید کند؛ هر مورد پیش‌تر خطا می‌داد یا NaN نشان می‌داد
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "HTMLElement", "HTMLInputElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent", "PointerEvent", "getComputedStyle", "navigator", "requestAnimationFrame", "cancelAnimationFrame", "matchMedia"])
  Object.defineProperty(globalThis, k, { value: k === "window" ? window : typeof window[k] === "function" && /^[a-z]/.test(k) ? window[k].bind(window) : window[k], configurable: true, writable: true });
document.execCommand ??= () => true;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createElement: h } = await import("react");
const { renderToStaticMarkup: render } = await import("react-dom/server");
const { createRoot } = await import("react-dom/client");
const { act } = await import("react-dom/test-utils");
const K = await import("../dist/index.js");

const no = () => {};
const LISTS = {
  Breadcrumb: ["items", { label: "خانه", href: "/" }], Timeline: ["items", { title: "ثبت شد" }], Stepper: ["steps", { title: "نشانی" }, { current: 0 }],
  BarList: ["data", { label: "تهران", value: 3 }, { title: "شهرها" }], PieChart: ["data", { label: "تهران", value: 3 }, { title: "شهرها" }], ProportionBar: ["data", { label: "تهران", value: 3 }, { title: "شهرها" }],
  ActivityRings: ["rings", { label: "قدم", value: 3, max: 5 }], DescriptionList: ["items", { label: "نام", value: "عطیه" }],
  SegmentedControl: ["options", { value: "a", label: "الف" }, { value: "a", onChange: no, "aria-label": "x" }], ChipGroup: ["options", { value: "a", label: "الف" }, { "aria-label": "x" }],
  MultiSelect: ["options", { value: "a", label: "الف" }, { label: "x" }], Combobox: ["options", { value: "a", label: "الف" }, { label: "x" }], Select: ["options", { value: "a", label: "الف" }, { label: "x" }],
  SwatchGroup: ["options", { value: "a", label: "الف", color: "#f00" }, { label: "x" }], TreeView: ["items", { id: "a", label: "الف" }, { "aria-label": "x" }], TreeSelect: ["items", { id: "a", label: "الف" }, { label: "x" }],
  TransferList: ["items", { key: "a", label: "الف" }], SideNav: ["sections", { items: [{ label: "الف", href: "/" }] }, { "aria-label": "x" }], Menubar: ["menus", { label: "فایل", items: [] }, { "aria-label": "x" }],
  NavigationBar: ["items", { value: "a", label: "الف" }, { "aria-label": "x" }], NotificationList: ["items", { id: "a", title: "سلام", time: new Date() }], Gantt: ["tasks", { id: "a", name: "الف", start: new Date(2026, 4, 1), end: new Date(2026, 4, 3) }, { label: "x" }],
  Scheduler: ["events", { id: "a", title: "الف", start: new Date(2026, 4, 1, 9), end: new Date(2026, 4, 1, 10) }], EventCalendar: ["events", { id: "a", title: "الف", start: new Date(2026, 4, 1) }],
  Gallery: ["images", { src: "/a.png", alt: "الف" }], VirtualList: ["items", { id: "a" }, { renderItem: () => "x", "aria-label": "x" }],
};
for (const [name, [prop, item, rest = {}]] of Object.entries(LISTS))
  test(`${name}: ${prop} نرسیده (undefined، null) یا دارای خانهٔ null`, () => {
    for (const v of [undefined, null, [], [null, item, undefined]]) assert.doesNotThrow(() => render(h(K[name], { ...rest, [prop]: v })), `${prop}=${JSON.stringify(v)}`);
  });

test("DataTable، Kanban و SortableList بدون داده", () => {
  for (const v of [undefined, null, [null]]) {
    render(h(K.DataTable, { caption: "x", columns: [{ key: "a", header: "الف" }], rows: v, getRowId: (r) => r.id }));
    render(h(K.DataTable, { caption: "x", columns: v, rows: [], getRowId: (r) => r.id }));
    render(h(K.SortableList, { items: v, getId: (x) => x.id, getLabel: (x) => x.id, onReorder: no, renderItem: () => null, "aria-label": "x" }));
    render(h(K.Kanban, { columns: v, getId: (x) => x.id, getLabel: (x) => x.id, onChange: no, renderCard: () => null, "aria-label": "x" }));
  }
  render(h(K.Kanban, { columns: [{ id: "a", title: "کارها" }], getId: (x) => x.id, getLabel: (x) => x.id, onChange: no, renderCard: () => null, "aria-label": "x" }));
});

test("مقدار آغازین null مثل بی‌مقدار است", () => {
  for (const [n, p] of [["DateRangePicker", { label: "x" }], ["TagInput", { label: "x" }], ["MultiSelect", { label: "x", options: [] }], ["TransferList", { items: [] }], ["WeekdayPicker", {}], ["RichTextEditor", { label: "x" }], ["PersianTextarea", { label: "x" }], ["ChipGroup", { options: [], "aria-label": "x" }]])
    assert.doesNotThrow(() => render(h(K[n], { ...p, defaultValue: null })), n);
});

test("وضعیت ناشناختهٔ سرور صفحه را نمی‌اندازد", () => {
  assert.match(render(h(K.PaymentReceipt, { status: "refunded", amount: 1000 })), /k-receipt/);
  assert.match(render(h(K.Result, { status: "teapot" })), /<h2/);
  assert.match(render(h(K.Alert, { tone: null }, "سلام")), /سلام/);
});

test("دادهٔ ناقص: فاکتور بی‌خریدار، هفتهٔ کوتاه، رویداد بی‌تاریخ و سهمیهٔ صفر", () => {
  assert.match(render(h(K.Invoice, { number: "۱", date: new Date(2026, 4, 1), items: [{ description: "کالا", quantity: 1, unitPrice: 10 }] })), /کالا/);
  render(h(K.BusinessHours, { value: [{ open: true }], onChange: no }));
  render(h(K.EventCalendar, { events: [{ id: "a", title: "الف" }] }));
  assert.doesNotMatch(render(h(K.Meter, { label: "پیامک", value: 0, max: 0 })), /NaN|Infinity/);
  assert.match(render(h(K.Meter, { label: "پیامک", value: 0, max: 0 })), /data-status="ok"/);
});

let root;
afterEach(async () => { await act(async () => root?.unmount()); root = undefined; });
const mount = async (el) => {
  const box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(el));
  return box;
};
const enter = (el) => act(async () => { el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); });
const type = (el, v) => act(async () => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
});

test("RichTextEditor و Pagination داخل فرم: فرم تودرتو نمی‌سازند و فرم صفحه را ارسال نمی‌کنند", async () => {
  let sent = 0, page = 0;
  const box = await mount(h("form", { onSubmit: (e) => { e.preventDefault(); sent++; } },
    h(K.RichTextEditor, { label: "متن" }),
    h(K.Pagination, { page: 1, total: 9, jumper: true, onChange: (p) => { page = p; } })));
  await act(async () => { [...box.querySelectorAll(".k-rte__tool")].find((b) => /پیوند|لینک/.test(b.getAttribute("aria-label")))?.click(); });
  const url = box.querySelector(".k-rte__link-input");
  assert.ok(url, "کادر نشانی باز شد");
  await type(url, "https://example.com");
  await enter(url);
  assert.equal(box.querySelector(".k-rte__link-input"), null, "کادر بسته شد");
  const jump = box.querySelector(".k-pagination__jump input");
  await type(jump, "۷");
  await enter(jump);
  assert.equal(page, 7);
  assert.equal(sent, 0);
  assert.equal(box.querySelectorAll("form").length, 1);
});

test("Kanban و SortableList: بسته شدن وسط کشیدن، شنونده‌ای روی window نمی‌گذارد", async () => {
  const live = new Set();
  const add = window.addEventListener.bind(window), rm = window.removeEventListener.bind(window);
  window.addEventListener = (t, f, o) => { if (/^pointer/.test(t)) live.add(f); return add(t, f, o); };
  window.removeEventListener = (t, f, o) => { live.delete(f); return rm(t, f, o); };
  const item = { id: "a" };
  for (const [el, sel] of [
    [h(K.Kanban, { columns: [{ id: "c", title: "کارها", items: [item] }], getId: (x) => x.id, getLabel: (x) => x.id, onChange: no, renderCard: () => "کارت", "aria-label": "x" }), ".k-kanban__card"],
    [h(K.SortableList, { items: [item], getId: (x) => x.id, getLabel: (x) => x.id, onReorder: no, "aria-label": "x" }), ".k-sortable__handle"],
  ]) {
    const box = await mount(el);
    const target = box.querySelector(sel);
    assert.ok(target, sel);
    await act(async () => { target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 1 })); });
    assert.ok(live.size >= 3, "کشیدن شروع شد");
    await act(async () => root.unmount());
    root = undefined;
    assert.equal(live.size, 0, sel);
  }
  window.addEventListener = add;
  window.removeEventListener = rm;
});

test("Kanban و SortableList: داده‌ای که هنگام کشیدن از سرور برسد با رها کردن گم نمی‌شود", async () => {
  const id = (x) => x.id, key = (el, k) => act(async () => { el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); });
  const [a, b, c, d] = ["a", "b", "c", "d"].map((x) => ({ id: x }));
  let got;
  const list = (items) => h(K.SortableList, { items, getId: id, getLabel: id, onReorder: (v) => { got = v.map(id); }, "aria-label": "x" });
  let box = await mount(list([a, b, c]));
  await key(box.querySelector(".k-sortable__handle"), " ");
  await key(box.querySelector(".k-sortable__handle"), "ArrowDown");
  await act(async () => root.render(list([a, b, c, d])));
  await key(box.querySelectorAll(".k-sortable__handle")[1], " ");
  assert.deepEqual(got, ["b", "a", "c", "d"]);

  const board = (one, two) => h(K.Kanban, { columns: [{ id: "1", title: "یک", items: one }, { id: "2", title: "دو", items: two }], getId: id, getLabel: id, onChange: (v) => { got = v.map((x) => x.items.map(id)); }, "aria-label": "x" });
  await act(async () => root.unmount());
  box = await mount(board([a, b], [c]));
  await key(box.querySelector(".k-kanban__handle"), " ");
  await key(box.querySelector(".k-kanban__handle"), "ArrowDown");
  await act(async () => root.render(board([a, b], [c, d])));
  await key(box.querySelectorAll(".k-kanban__handle")[1], " ");
  assert.deepEqual(got, [["b", "a"], ["c", "d"]]);
  // کارتی که از داده رفته ولی هنوز دیده می‌شود، تابلو را نمی‌اندازد
  await key(box.querySelector(".k-kanban__handle"), " ");
  await act(async () => root.render(board([], [c])));
  got = null;
  await key(box.querySelectorAll(".k-kanban__handle")[1], " ");
  assert.equal(got, null);
});

test("Splitter: فرزند تنها یا خالی، صفحه را نمی‌اندازد", async () => {
  for (const kids of [undefined, null, "تنها", [], ["یک", false]]) {
    const box = await mount(h(K.Splitter, { label: "x" }, ...(Array.isArray(kids) ? kids : [kids])));
    assert.equal(box.querySelectorAll(".k-splitter__pane").length, 2);
    if (kids === "تنها") assert.equal(box.querySelector(".k-splitter__pane").textContent, "تنها");
    await act(async () => root.unmount());
    root = undefined;
  }
});

test("رادیو در راست‌به‌چپ: فلش چپ گزینهٔ بعد است، در Safari هم", async () => {
  const picked = [];
  const box = await mount(h("div", { style: { direction: "rtl" } }, h(K.SegmentedControl, { "aria-label": "بازه", options: [{ value: "a", label: "الف" }, { value: "b", label: "ب" }, { value: "c", label: "پ" }], defaultValue: "a", onChange: (v) => picked.push(v) })));
  for (const i of box.querySelectorAll("input")) i.style.direction = "rtl";
  const arrow = (el, key) => act(async () => { el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });
  await arrow(box.querySelector("input"), "ArrowLeft");
  assert.deepEqual(picked, ["b"]);
  await arrow(box.querySelectorAll("input")[1], "ArrowRight");
  assert.deepEqual(picked, ["b", "a"]);
  // چپ‌به‌راست دست مرورگر می‌ماند
  for (const i of box.querySelectorAll("input")) i.style.direction = "ltr";
  await arrow(box.querySelector("input"), "ArrowRight");
  assert.deepEqual(picked, ["b", "a"]);
});

test("RichTextEditor: هر Enter یک «\\n» در متن سادهٔ onChange است (#149)", async () => {
  let got;
  const box = await mount(h(K.RichTextEditor, { label: "متن", onChange: (_, text) => { got = text; } }));
  const area = box.querySelector(".k-rte__area");
  for (const [html, text] of [
    ["<p>تست</p><p>تست</p>", "تست\nتست"],
    ["<p>الف</p><p><br></p><p>ب</p>", "الف\n\nب"],
    ["<p>الف<br>ب</p>", "الف\nب"],
    ["الف<div>ب</div>", "الف\nب"],
    ["<h2>عنوان</h2>\n<ul>\n<li>یک</li>\n<li><b>دو</b> سه</li>\n</ul>", "عنوان\nیک\nدو سه"],
  ]) {
    area.innerHTML = html;
    await act(async () => { area.dispatchEvent(new window.Event("input", { bubbles: true })); });
    assert.equal(got, text, html);
  }
});
