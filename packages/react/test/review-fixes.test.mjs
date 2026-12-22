// باگ‌های بازبینی دسامبر ۲۰۲۶: مرتب‌سازی و ویرایش DataTable و ورودی اعشاری NumberInput
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

// DOM برای تست تعاملی؛ پیش از react-dom/client
const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "Node", "Event", "KeyboardEvent", "FocusEvent", "getComputedStyle", "innerWidth", "innerHeight", "requestAnimationFrame", "cancelAnimationFrame"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");

const order = (html, names) => [...html.matchAll(new RegExp(`<td>(${names.join("|")})</td>`, "g"))].map((m) => m[1]);

test("DataTable: ستون تاریخ با زمانش مرتب می‌شود، نه با نام روز", () => {
  const rows = [
    { id: "a", name: "دوم", at: new Date(2026, 0, 2) },
    { id: "b", name: "اول", at: new Date(2026, 0, 1) },
    { id: "c", name: "سوم", at: new Date(2026, 0, 3) },
  ];
  const cols = [{ key: "name", header: "نام" }, { key: "at", header: "تاریخ", sortable: true, render: () => "" }];
  const html = render(h(K.DataTable, { rows, columns: cols, getRowId: (r) => r.id, caption: "c", defaultSort: { key: "at", direction: "ascending" } }));
  assert.deepEqual(order(html, ["اول", "دوم", "سوم"]), ["اول", "دوم", "سوم"]);
});

test("DataTable: «ردیف ۲» پیش از «ردیف ۱۰» و خانهٔ خالی آخر", () => {
  const rows = [{ id: "1", name: "ردیف ۱۰", n: 30 }, { id: "2", name: "ردیف ۲", n: null }, { id: "3", name: "ردیف ۱", n: 5 }];
  const cols = [{ key: "name", header: "نام", sortable: true }, { key: "n", header: "عدد", sortable: true, numeric: true, render: () => "" }];
  const byName = render(h(K.DataTable, { rows, columns: cols, getRowId: (r) => r.id, caption: "c", defaultSort: { key: "name", direction: "ascending" } }));
  assert.deepEqual(order(byName, ["ردیف ۱۰", "ردیف ۲", "ردیف ۱"]), ["ردیف ۱", "ردیف ۲", "ردیف ۱۰"]);
  const desc = render(h(K.DataTable, { rows, columns: cols, getRowId: (r) => r.id, caption: "c", defaultSort: { key: "n", direction: "descending" } }));
  assert.deepEqual(order(desc, ["ردیف ۱۰", "ردیف ۲", "ردیف ۱"]), ["ردیف ۱۰", "ردیف ۱", "ردیف ۲"]);
});

async function mount(el) {
  const box = document.createElement("div");
  document.body.replaceChildren(box);
  const root = createRoot(box);
  await act(async () => root.render(el));
  return { box, root };
}
const typeInto = async (input, text) => {
  // ست کردن مقدار از راه setter بومی تا React رویداد را ببیند
  const set = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set;
  await act(async () => {
    set.call(input, text);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
};

test("NumberInput: «۱٫۵» عدد ۱٫۵ است و گام ۰٫۱ خطای ممیز شناور ندارد", async () => {
  const got = [];
  const { box, root } = await mount(h(K.NumberInput, { "aria-label": "x", step: 0.1, onChange: (v) => got.push(v) }));
  const input = box.querySelector("input");
  await typeInto(input, "۱٫۵");
  assert.equal(got.at(-1), 1.5);
  await typeInto(input, "0.2");
  await act(async () => input.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true })));
  assert.equal(got.at(-1), 0.3);
  assert.equal(input.value, "۰٫۳");
  await act(async () => root.unmount());
});

test("DataTable: ویرایش عدد با ممیز فارسی عدد ذخیره می‌کند", async () => {
  const edits = [];
  const rows = [{ id: "1", total: 10 }];
  const cols = [{ key: "total", header: "مبلغ", numeric: true, editable: true }];
  const { box, root } = await mount(h(K.DataTable, { rows, columns: cols, getRowId: (r) => r.id, caption: "c", onCellEdit: (r, k, v) => edits.push(v) }));
  const cell = box.querySelector(".k-table__editable");
  await act(async () => cell.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
  const editor = box.querySelector("input");
  await typeInto(editor, "۱٬۲۵۰٫۵");
  await act(async () => editor.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
  assert.deepEqual(edits, [1250.5]);
  await act(async () => root.unmount());
});

test("کامپوننت‌های تاریخ با Date نامعتبر خراب نمی‌شوند", () => {
  const bad = new Date("");
  assert.doesNotThrow(() => render(h(K.DatePicker, { label: "t", value: bad, name: "d" })));
  assert.match(render(h(K.DatePicker, { label: "t", value: bad, name: "d" })), /<input type="hidden" name="d" value=""\/>/);
  assert.doesNotThrow(() => render(h(K.Calendar, { value: bad })));
  assert.doesNotThrow(() => render(h(K.Calendar, { range: { start: bad, end: null } })));
  assert.doesNotThrow(() => render(h(K.DateRangePicker, { label: "t", value: { start: bad, end: bad } })));
  assert.equal(render(h(K.RelativeTime, { date: bad })), "<time></time>");
});

test("OtpInput: چسباندن متن پیامک، کد را برمی‌دارد", async () => {
  const done = [];
  const { box, root } = await mount(h(K.OtpInput, { label: "کد", onComplete: (c) => done.push(c) }));
  const input = box.querySelector("input");
  const paste = new win.Event("paste", { bubbles: true, cancelable: true });
  paste.clipboardData = { getData: () => "کد تأیید شما: ۴۸۲۹۱۵" };
  await act(async () => input.dispatchEvent(paste));
  assert.equal(paste.defaultPrevented, true);
  assert.deepEqual(done, ["482915"]);
  assert.equal(input.value, "482915");
  await act(async () => root.unmount());
});

test("toast: نمایش دوباره با همان id پس از بستن، پاک نمی‌شود", async () => {
  const { box, root } = await mount(h(K.Toaster));
  await act(async () => { K.toast({ id: "save", title: "در حال ذخیره" }); });
  await act(async () => { K.toast.dismiss("save"); K.toast({ id: "save", title: "ذخیره شد" }); });
  await act(async () => new Promise((r) => setTimeout(r, 300)));
  assert.match(box.textContent, /ذخیره شد/);
  await act(async () => { K.toast.dismiss("save"); });
  await act(async () => new Promise((r) => setTimeout(r, 300)));
  assert.doesNotMatch(box.textContent, /ذخیره شد/);
  await act(async () => root.unmount());
});

test("pageRange: صفحهٔ بیرون از محدوده به نزدیک‌ترین صفحه می‌چسبد", () => {
  assert.deepEqual(K.pageRange(5, 3), [1, 2, 3]);
  assert.deepEqual(K.pageRange(0, 5), [1, 2, null, 5]);
  assert.deepEqual(K.pageRange(4, 7), [1, 2, 3, 4, 5, 6, 7]);
});

test("Select: «ته» پس از «ت» روی «تهران» می‌ماند و فاصله بخشی از جستجوست", async () => {
  const options = ["تبریز", "تهران", "تهرانسر", "سه شنبه", "سهند"].map((label, i) => ({ value: String(i), label }));
  const { box, root } = await mount(h(K.Select, { label: "روز", options }));
  const btn = box.querySelector('button[role="combobox"]');
  const press = (k) => act(async () => btn.dispatchEvent(new win.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })));
  const activeText = () => document.getElementById(btn.getAttribute("aria-activedescendant"))?.textContent.trim();
  await press("ArrowDown");
  await press("ت");
  await press("ه");
  assert.equal(activeText(), "تهران");
  await press("Escape");
  await act(async () => new Promise((r) => setTimeout(r, 750))); // جستجوی تازه پس از ۷۰۰ میلی‌ثانیه
  await press("ArrowDown");
  for (const k of ["س", "ه", " ", "ش"]) await press(k);
  assert.equal(btn.getAttribute("aria-expanded"), "true");
  assert.equal(activeText(), "سه شنبه");
  await act(async () => root.unmount());
});

test("FileUpload: سقف تعداد با فایل‌های پذیرفته‌شده شمرده می‌شود", async () => {
  const seen = [];
  const { box, root } = await mount(h(K.FileUpload, { multiple: true, accept: "image/*", maxFiles: 2, preview: false, onFilesChange: (l) => seen.push(l) }));
  const input = box.querySelector("input[type=file]");
  const files = [new win.File(["x"], "bad.exe", { type: "application/x-msdownload" }), new win.File(["x"], "a.png", { type: "image/png" }), new win.File(["x"], "b.png", { type: "image/png" })];
  Object.defineProperty(input, "files", { value: files, configurable: true });
  await act(async () => input.dispatchEvent(new win.Event("change", { bubbles: true })));
  const last = seen.at(-1);
  assert.deepEqual(last.filter((x) => x.status !== "error").map((x) => x.file.name), ["a.png", "b.png"]);
  await act(async () => root.unmount());
});

test("Money و Invoice: مبلغ هزار تریلیونی به بالا صفحه را نمی‌اندازد", () => {
  assert.match(render(h(K.Money, { value: 2.5e15, unit: "rial", from: "rial" })), /۲٬۵۰۰٬۰۰۰٬۰۰۰٬۰۰۰٬۰۰۰/);
  const html = render(h(K.Invoice, { number: "1", date: new Date(2026, 0, 1), seller: { name: "الف" }, buyer: { name: "ب" }, items: [{ description: "پروژه", quantity: 1000, unitPrice: 5e12 }] }));
  assert.doesNotMatch(html, /k-invoice__words/);
  assert.match(render(h(K.PriceInput, { value: 3e15, "aria-label": "مبلغ" })), /input/);
});

test("Money: ریال یک بار تبدیل می‌شود، و آنچه دیده و خوانده می‌شود یکی است", () => {
  const text = (p) => render(h(K.Money, p)).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
  assert.equal(text({ value: 1000, unit: "rial" }), "|۱۰٬۰۰۰|ریال|ده هزار ریال|");
  assert.equal(text({ value: 1000, unit: "rial", from: "rial" }), "|۱٬۰۰۰|ریال|هزار ریال|");
  assert.equal(text({ value: 1000, from: "rial" }), "|۱۰۰|تومان|صد تومان|");
  assert.equal(text({ value: 2_500_000, unit: "rial", from: "rial", compact: true }).split("|")[1], "۲٫۵ میلیون");
});

test("دادهٔ خراب سرور صفحه را نمی‌اندازد و NaN نشان نمی‌دهد", () => {
  const net = new Date("0001-01-01T00:00:00"), bad = new Date(NaN), ok = new Date(2026, 0, 1);
  for (const d of [net, bad]) {
    for (const el of [
      h(K.RelativeTime, { date: d }), h(K.DateTile, { date: d }), h(K.DatePicker, { value: d, "aria-label": "تاریخ" }), h(K.Calendar, { value: d }),
      h(K.PaymentReceipt, { status: "success", amount: 1000, date: d }),
      h(K.NotificationList, { items: [{ id: "1", title: "خراب", time: d }, { id: "2", title: "سالم", time: ok }], now: ok }),
    ]) assert.doesNotMatch(render(el), /NaN|Invalid/);
  }
  const list = render(h(K.NotificationList, { items: [{ id: "1", title: "خراب", time: net }, { id: "2", title: "سالم", time: ok }], now: ok }));
  assert.ok(list.indexOf("سالم") < list.indexOf("خراب"));
  for (const el of [
    h(K.Progress, { value: 0 / 0, showValue: true, label: "پیشرفت" }), h(K.Meter, { value: NaN, label: "فضا" }), h(K.StatCard, { label: "رشد", value: "۱۰", change: 5 / 0 }),
    h(K.BarChart, { title: "فروش", data: [{ label: "الف", value: NaN }, { label: "ب", value: 5 }] }), h(K.PieChart, { title: "سهم", data: [{ label: "الف", value: NaN }, { label: "ب", value: 5 }] }),
    h(K.BarList, { title: "رتبه", data: [{ label: "الف", value: NaN }] }), h(K.ProportionBar, { title: "سهم", data: [{ label: "الف", value: NaN }] }), h(K.Sparkline, { values: [1, NaN, 3] }),
    h(K.LineChart, { title: "روند", labels: ["الف", "ب"], series: [{ name: "س", values: [1, NaN] }] }), h(K.NumberInput, { defaultValue: NaN, "aria-label": "تعداد" }),
  ]) assert.doesNotMatch(render(el), /NaN|Infinity|∞/);
});

test("Invoice: مقدار اعشاری کسر ریال نمی‌سازد و جمع ردیف‌ها با جمع کل یکی است", () => {
  const items = [{ description: "زعفران", quantity: 2.5, unitPrice: 33333 }, { description: "چای", quantity: 1.25, unitPrice: 10001, discount: 100 }];
  assert.deepEqual(K.invoiceTotals(items), { subtotal: 95834, discount: 100, taxable: 95734, vat: 9573, payable: 105307 });
  const html = render(h(K.Invoice, { number: "1", date: new Date(2026, 0, 1), seller: { name: "الف" }, buyer: { name: "ب" }, items }));
  assert.match(html, /۱۰۵٬۳۰۷/);
  assert.match(html, /صد و پنج هزار و سیصد و هفت/);
});

test("PersianInput: هر ۱۶ نوع فقط با kind رسم می‌شود", () => {
  for (const kind of Object.keys(K.PERSIAN_INPUT_LABELS)) assert.doesNotThrow(() => render(h(K.PersianInput, { kind })), kind);
});

test("StatCard و Meter: عدد گردشده با متن کنارش می‌خواند", () => {
  const text = (el) => render(el).replace(/<[^>]+>/g, " ");
  const tiny = text(h(K.StatCard, { label: "فروش", value: "۱۰", change: 0.04 }));
  assert.match(tiny, /بدون تغییر/);
  assert.doesNotMatch(tiny, /افزایش/);
  assert.match(text(h(K.StatCard, { label: "فروش", value: "۱۰", change: -0.06 })), /۰٫۱٪ کاهش/);
  assert.match(text(h(K.Meter, { label: "فضا", value: 100 / 3 })), /۳۳٫۳۳ /);
});

test("PieChart: همهٔ مقدارها صفر، جمع ۰ است نه ۱", () => {
  const html = render(h(K.PieChart, { title: "سهم", data: [{ label: "الف", value: 0 }, { label: "ب", value: 0 }] }));
  assert.match(html, /<strong>۰<\/strong>/);
  assert.doesNotMatch(html, /NaN/);
});

test("فوکوس پس از غیرفعال یا حذف شدن دکمهٔ زده‌شده در همان کامپوننت می‌ماند", async () => {
  const press = async (b) => { b.focus(); await act(async () => b.click()); };
  // «حذف این بازه» خودش حذف می‌شود
  const week = Array.from({ length: 7 }, (_, i) => ({ open: i === 0, ranges: i === 0 ? [{ from: "09:00", to: "12:00" }, { from: "14:00", to: "17:00" }] : [] }));
  let { box, root } = await mount(h(K.BusinessHours, { defaultValue: week }));
  await press([...box.querySelectorAll(".k-hours__icon")].at(-1));
  assert.ok(box.contains(document.activeElement), "ساعت کاری");
  await act(async () => root.unmount());
  // «اصلاح نگارش» پس از اصلاح می‌رود
  ({ box, root } = await mount(h(K.PersianTextarea, { label: "متن", defaultValue: "اين  كتاب" })));
  await press(box.querySelector(".k-textfix button"));
  assert.equal(document.activeElement, box.querySelector("textarea"), "متن فارسی");
  await act(async () => root.unmount());
  // «انتقال همه» غیرفعال می‌شود
  ({ box, root } = await mount(h(K.TransferList, { items: [{ key: "a", label: "الف" }], showMoveAll: true })));
  await press(box.querySelector(".k-btn:not(:disabled)"));
  assert.ok(box.contains(document.activeElement) && !document.activeElement.disabled, "انتقال فهرست");
  await act(async () => root.unmount());
});

test("فوکوس فقط در پی کلیک کاربر جابه‌جا می‌شود، نه با تغییر داده از بیرون", async () => {
  const outside = document.createElement("button");
  const { box, root } = await mount(h(K.TransferList, { items: [{ key: "a", label: "الف" }], value: [] }));
  document.body.append(outside);
  outside.focus();
  await act(async () => root.render(h(K.TransferList, { items: [{ key: "a", label: "الف" }], value: ["a"] })));
  assert.equal(document.activeElement, outside);
  assert.ok(!box.contains(document.activeElement));
  await act(async () => root.unmount());
});

test("DiffViewer و MonthPicker: فوکوس پس از باز کردن خط‌ها و در مرز max می‌ماند", async () => {
  const before = Array.from({ length: 30 }, (_, i) => `خط ${i}`).join("\n");
  let { box, root } = await mount(h(K.DiffViewer, { before, after: `${before}\nتازه` }));
  const b = box.querySelector(".k-diff__expand");
  b.focus();
  await act(async () => b.click());
  assert.equal(document.activeElement, box.querySelector(".k-diff__body"));
  await act(async () => root.unmount());
  ({ box, root } = await mount(h(K.MonthPicker, { defaultValue: { year: 1405, month: 12 }, max: { year: 1405, month: 12 } })));
  const m = box.querySelector('[data-month="12"]');
  m.focus();
  await act(async () => m.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true })));
  assert.equal(document.activeElement.dataset.month, "12");
  assert.equal(document.activeElement.disabled, false);
  await act(async () => root.unmount());
});
