// ورود اکسل، جدول محوری، گروه‌بندی، چارت سازمانی، بارکد، اسکنر و صدا
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const NodeFile = globalThis.File;
const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "HTMLSelectElement", "Node", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "MutationObserver", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "ResizeObserver", "matchMedia"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : typeof win[k] === "function" && /^[a-z]/.test(k) ? win[k].bind(win) : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
globalThis.CSS ??= { escape: (s) => s };
document.documentElement.dir = "rtl";
document.head.insertAdjacentHTML("beforeend", "<style>html { direction: rtl; }</style>");
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");
const { toXlsx } = await import("@kashi-ui/persian");

async function mount(el) {
  const box = document.createElement("div");
  document.body.replaceChildren(box);
  const root = createRoot(box);
  await act(async () => root.render(el));
  return { box, root };
}
const key = (el, k) => act(async () => el.dispatchEvent(new win.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })));
const click = (el) => act(async () => el.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true })));
const wait = (ms = 20) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
/** مقدار تازه مثل تایپ یا انتخاب کاربر؛ setter بومی تا React تغییر را ببیند */
const set = (el, v, type = "input") => act(async () => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, v);
  el.dispatchEvent(new win.Event(type, { bubbles: true }));
});
const button = (box, text) => [...box.querySelectorAll("button")].find((b) => b.textContent.includes(text));

// ---------- DataImport

const FIELDS = [
  { key: "name", label: "نام", required: true }, { key: "nid", label: "کد ملی", type: "nationalId", required: true, unique: true },
  { key: "mobile", label: "موبایل", type: "mobile" }, { key: "iban", label: "شبا", type: "iban" }, { key: "unit", label: "واحد", type: "select", options: ["فروش", "فنی"] },
];
async function give(box, rows, name = "a.xlsx") {
  const input = box.querySelector("input[type=file]");
  const file = new NodeFile([toXlsx(rows[0], rows.slice(1))], name);
  Object.defineProperty(input, "files", { value: [file], configurable: true });
  await act(async () => { input.dispatchEvent(new win.Event("change", { bubbles: true })); });
  await wait(60);
}

test("DataImport: فایل اکسل، ستون خودکار، درست کردن خطا در همان خانه و ثبت مقدار پاک", async () => {
  const got = [];
  const { box } = await mount(h(K.DataImport, { fields: FIELDS, onImport: (r) => { got.push(r); } }));
  await give(box, [["نام", "کدملی", "تلفن همراه", "شماره شبا", "واحد"], ["نرگس", 13542419, 9121234567, "IR062960000000100324200001", "فروش"], ["مینا", "0499370898", "0912", "IR062960000000100324200009", "انبار"]]);
  const selects = [...box.querySelectorAll(".k-import__map select")];
  assert.deepEqual(selects.map((s) => s.value), ["0", "1", "2", "3", "4"], "ستون‌ها از روی نام وصل شدند");
  await click(button(box, "بررسی ردیف‌ها"));
  assert.match(box.querySelector(".k-import__counts").textContent, /۱ ردیف درست.*۱ ردیف با خطا/);
  // فقط ردیف خطادار دیده می‌شود
  assert.equal(box.querySelectorAll("tbody tr").length, 1);
  assert.deepEqual([...box.querySelectorAll(".k-import__error")].map((e) => e.textContent), ["کد ملی معتبر نیست.", "شماره موبایل معتبر نیست.", "شماره شبا معتبر نیست.", "یکی از این‌ها باشد: فروش، فنی"]);
  const nid = box.querySelector('[aria-label="کد ملی، ردیف ۲"]');
  assert.equal(nid.getAttribute("aria-invalid"), "true");
  assert.equal(document.getElementById(nid.getAttribute("aria-describedby")).textContent, "کد ملی معتبر نیست.");
  await set(nid, "۰۰۱۳۵۴۲۴۱۹");
  await key(nid, "Enter");
  assert.match(box.querySelector(".k-import__error").textContent, /تکراری؛ ردیف ۱/);
  await set(nid, "0499370899");
  await key(nid, "Enter");
  const mobile = box.querySelector('[aria-label="موبایل، ردیف ۲"]'), iban = box.querySelector('[aria-label="شبا، ردیف ۲"]');
  await set(mobile, "+98 935 111 2233"); await key(mobile, "Enter");
  await set(iban, ""); await key(iban, "Enter");
  await set(box.querySelector('[aria-label="واحد، ردیف ۲"]'), "فنی", "change");
  assert.equal(box.querySelectorAll(".k-import__error").length, 0);
  assert.equal(box.querySelectorAll("tbody tr").length, 1, "ردیف درست‌شده زیر دست کاربر ناپدید نمی‌شود");
  await click(button(box, "ثبت ۲ ردیف"));
  await wait();
  assert.deepEqual(got, [[
    { name: "نرگس", nid: "0013542419", mobile: "09121234567", iban: "IR062960000000100324200001", unit: "فروش" },
    { name: "مینا", nid: "0499370899", mobile: "09351112233", iban: null, unit: "فنی" },
  ]]);
  assert.match(box.textContent, /۲ ردیف ثبت شد/);
});

test("DataImport: ستون اجباری وصل‌نشده، شکست ثبت و skipInvalid", async () => {
  let fail = true;
  const { box } = await mount(h(K.DataImport, { fields: FIELDS.slice(0, 2), skipInvalid: false, onImport: async () => { if (fail) throw new Error("500"); } }));
  await give(box, [["نام", "ستون ناشناس"], ["نرگس", "0013542419"], ["مینا", "1"]]);
  assert.match(box.textContent, /ستون انتخاب کنید: کد ملی/);
  assert.equal(button(box, "بررسی ردیف‌ها").disabled, true);
  await set(box.querySelectorAll(".k-import__map select")[1], "1", "change");
  await click(button(box, "بررسی ردیف‌ها"));
  assert.equal(button(box, "ثبت ۱ ردیف").disabled, true, "تا خطا هست ثبت نمی‌شود");
  await click(box.querySelector('[aria-label="حذف ردیف ۲"]'));
  await click(button(box, "ثبت ۱ ردیف"));
  await wait();
  assert.match(box.querySelector('[role="alert"]').textContent, /ثبت انجام نشد/);
  fail = false;
  await click(button(box, "ثبت ۱ ردیف"));
  await wait();
  assert.match(box.textContent, /۱ ردیف ثبت شد/);
});

test("DataImport: فایل نامعتبر پیام روشن می‌دهد", async () => {
  const { box } = await mount(h(K.DataImport, { fields: FIELDS, onImport() {} }));
  const input = box.querySelector("input[type=file]");
  Object.defineProperty(input, "files", { value: [new NodeFile([new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])], "old.xls")], configurable: true });
  await act(async () => { input.dispatchEvent(new win.Event("change", { bubbles: true })); });
  await wait(40);
  assert.match(box.querySelector('[role="alert"]').textContent, /xls قدیمی/);
});

// ---------- PivotTable و گروه‌بندی

const DATA = [
  { cat: "ادویه", item: "هل", month: "فروردین", amount: 10 }, { cat: "ادویه", item: "زعفران", month: "اردیبهشت", amount: 30 },
  { cat: "چای", item: "سیاه", month: "فروردین", amount: 5 }, { cat: "چای", item: "سیاه", month: "فروردین", amount: 7 },
];
const PF = [{ key: "cat", label: "دسته" }, { key: "item", label: "کالا" }, { key: "month", label: "ماه", order: ["فروردین", "اردیبهشت"] }, { key: "amount", label: "فروش", kind: "measure" }];
const texts = (row) => [...row.children].map((c) => c.textContent);

test("PivotTable: گروه تودرتو، جمع سطر و ستون، بستن گروه و عوض کردن چینش", async () => {
  const got = [];
  const { box } = await mount(h(K.PivotTable, { data: DATA, fields: PF, caption: "فروش", configurable: true, defaultLayout: { rows: ["cat", "item"], columns: ["month"], values: ["amount"] }, onLayoutChange: (l) => got.push(l) }));
  const rows = () => [...box.querySelectorAll("tbody tr")].map(texts);
  assert.deepEqual(texts(box.querySelector("thead tr")), ["دسته، کالا", "فروردین", "اردیبهشت", "جمع کل"]);
  assert.deepEqual(rows(), [["ادویه", "۱۰", "۳۰", "۴۰"], ["زعفران", "", "۳۰", "۳۰"], ["هل", "۱۰", "", "۱۰"], ["چای", "۱۲", "", "۱۲"], ["سیاه", "۱۲", "", "۱۲"]]);
  assert.deepEqual(texts(box.querySelector("tfoot tr")), ["جمع کل", "۲۲", "۳۰", "۵۲"]);
  await click(box.querySelector('[aria-expanded="true"]'));
  assert.equal(rows().length, 3);
  const [, , cols, agg] = box.querySelectorAll(".k-pivot__layout select");
  await set(agg, "count", "change");
  await set(cols, "", "change");
  assert.deepEqual(got.at(-1), { rows: ["cat", "item"], columns: [], values: [{ key: "amount", aggregate: "count" }] });
  assert.deepEqual(rows()[0], ["ادویه", "۲"]);
});

test("DataTable: گروه‌بندی با جمع، بستن گروه و انتخاب کل گروه", async () => {
  let picked = [];
  const { box } = await mount(h(K.DataTable, { caption: "فروش", rows: DATA.map((d, i) => ({ id: String(i), ...d })), getRowId: (r) => r.id, groupBy: "cat", selectable: true, onSelectedChange: (x) => { picked = x; },
    columns: [{ key: "item", header: "کالا" }, { key: "amount", header: "فروش", numeric: true, aggregate: "sum" }] }));
  const groups = () => [...box.querySelectorAll("tbody .k-table__group")];
  assert.deepEqual(groups().map((g) => g.lastElementChild.textContent), ["۴۰", "۱۲"]);
  assert.match(groups()[0].textContent, /ادویه۲ ردیف/);
  await click(groups()[1].querySelector("input"));
  assert.deepEqual(picked, ["2", "3"]);
  await click(groups()[0].querySelector("button"));
  assert.equal(groups()[0].querySelector("button").getAttribute("aria-expanded"), "false");
  assert.equal(box.querySelectorAll("tbody tr").length, 4);
  // بدون groupBy چیزی عوض نمی‌شود
  assert.equal(render(h(K.DataTable, { caption: "x", rows: [{ id: "1", a: "ب" }], getRowId: (r) => r.id, columns: [{ key: "a", header: "الف" }] })).includes("k-table__group"), false);
});

// ---------- OrgChart

const ORG = [{ id: "ceo", name: "نرگس", title: "مدیرعامل", children: [{ id: "cto", name: "سامان", children: [{ id: "a", name: "مینا" }, { id: "b", name: "کیان" }, { id: "c", name: "لیلا" }] }, { id: "cfo", name: "رضا" }] }];
test("OrgChart: نقش درخت، پیمایش راست‌به‌چپ، بستن شاخه و انتخاب", async () => {
  const got = [];
  const { box } = await mount(h(K.OrgChart, { items: ORG, onSelect: (id) => got.push(id) }));
  const item = (id) => box.querySelector(`[role="treeitem"][data-id="${id}"]`);
  // نام صفحه‌خوان از متن خود کارت می‌آید (WCAG 2.5.3)، پس aria-label جدا ندارد
  assert.equal(item("ceo").getAttribute("aria-label"), null);
  assert.match(item("ceo").querySelector(".k-org__card").textContent, /نرگس.*مدیرعامل.*۵ زیرمجموعه/);
  assert.ok(item("a").parentElement.hasAttribute("data-stack"), "سه زیرمجموعهٔ پایانی ستونی‌اند");
  assert.equal(box.querySelectorAll('[tabindex="0"]').length, 1);
  await act(async () => item("ceo").focus());
  await key(item("ceo"), "ArrowLeft");
  assert.equal(document.activeElement, item("cto"));
  await key(item("cto"), "ArrowRight");
  assert.equal(item("cto").getAttribute("aria-expanded"), "false");
  assert.equal(item("a"), null);
  await key(item("cto"), "ArrowDown");
  assert.equal(document.activeElement, item("cfo"));
  await key(item("cfo"), "Enter");
  assert.deepEqual(got, ["cfo"]);
  assert.equal(item("cfo").getAttribute("aria-selected"), "true");
});

// ---------- Barcode و اسکنر

test("Barcode: رقم کنترل، نام دسترس‌پذیر و مقدار نامعتبر", () => {
  const html = render(h(K.Barcode, { value: "۶۲۶۰۰۰۰۰۰۰۰۱", format: "ean13" }));
  assert.match(html, /aria-label="بارکد 6260000000019"/);
  assert.match(html, /direction="ltr"/);
  assert.match(render(h(K.Barcode, { value: "سلام" })), /جا نمی‌شود/);
});

test("BarcodeScanner: نوشتن دستی، و پیام روشن وقتی دوربین باز نمی‌شود", async () => {
  const got = [];
  const { box } = await mount(h(K.BarcodeScanner, { onScan: (r) => got.push(r) }));
  const input = box.querySelector(".k-input");
  await set(input, "۶۲۶۰۰۰۰۰۰۰۰۱۹");
  await act(async () => box.querySelector("form").dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true })));
  assert.deepEqual(got, [{ value: "6260000000019", format: "manual" }]);
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: async () => { throw Object.assign(new Error(), { name: "NotAllowedError" }); } }, configurable: true });
  await click(button(box, "روشن کردن دوربین"));
  await wait();
  assert.match(box.querySelector(".k-scanner__status").textContent, /اجازهٔ دوربین داده نشد/);
  assert.equal(box.querySelector(".k-scanner").dataset.state, "idle");
});

// ---------- صدا

test("AudioPlayer: زمان فارسی، نوار چپ‌به‌راست و کلیدها", async () => {
  const { box } = await mount(h(K.AudioPlayer, { src: "a.mp3", title: "پیام", duration: 75, peaks: [0.2, 1, 0.5] }));
  const seek = box.querySelector('input[type="range"]');
  assert.equal(seek.getAttribute("aria-valuetext"), "۰:۰۰ از ۱:۱۵");
  assert.equal(seek.closest("[dir]").getAttribute("dir"), "ltr");
  assert.equal(box.querySelector(".k-audio").getAttribute("aria-label"), "پیام");
  await key(seek, "ArrowRight");
  assert.equal(seek.getAttribute("aria-valuetext"), "۰:۰۵ از ۱:۱۵");
  await click(box.querySelector(".k-audio__rate"));
  assert.equal(box.querySelector(".k-audio__rate").getAttribute("aria-label"), "سرعت ۱٫۵ برابر");
});

test("AudioRecorder: بدون میکروفن خطای روشن کنار فیلد", async () => {
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: async () => { throw Object.assign(new Error(), { name: "NotFoundError" }); } }, configurable: true });
  globalThis.MediaRecorder = class {};
  const { box } = await mount(h(K.AudioRecorder, { label: "توضیح", hint: "راهنما" }));
  await click(button(box, "شروع ضبط"));
  await wait();
  assert.match(box.querySelector(".k-hint--error").textContent, /میکروفنی پیدا نشد/);
  assert.equal(box.querySelector("label").htmlFor, box.querySelector(".k-recorder__start").id);
});

test("همه در سرور و با داده‌ای که هنوز نرسیده بدون خطا رندر می‌شوند", () => {
  for (const el of [h(K.DataImport, { fields: undefined, onImport() {} }), h(K.PivotTable, { data: undefined, fields: undefined, caption: "x" }), h(K.OrgChart, { items: null }), h(K.Barcode, { value: undefined }), h(K.BarcodeScanner, { onScan() {} }), h(K.AudioPlayer, { src: "" }), h(K.AudioRecorder, {})]) assert.ok(render(el).length > 20);
});

test("AudioPlayer: rates خالی یا null صفحه را نمی‌اندازد", () => {
  for (const rates of [null, []]) assert.match(render(h(K.AudioPlayer, { src: "/a.mp3", rates })), /k-audio/);
});
