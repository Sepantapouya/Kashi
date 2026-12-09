// باگ‌های بازبینی دسامبر ۲۰۲۶: مرتب‌سازی و ویرایش DataTable و ورودی اعشاری NumberInput
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

// DOM برای تست تعاملی؛ پیش از react-dom/client
const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "Node", "Event", "KeyboardEvent", "FocusEvent", "getComputedStyle"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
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
