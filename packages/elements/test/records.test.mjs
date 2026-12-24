// ورود اکسل، جدول محوری، گروه‌بندی، چارت سازمانی، بارکد، اسکنر و صدا
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import { toXlsx } from "@kashi-ui/persian";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const listen = (el, type) => { const got = []; el.addEventListener(type, (e) => got.push(e.detail)); return got; };
const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const set = (el, v, type = "input") => { el.value = v; el.dispatchEvent(new Event(type, { bubbles: true })); };
const texts = (row) => [...row.children].map((c) => c.textContent);

const FIELDS = JSON.stringify([
  { key: "name", label: "نام", required: true }, { key: "nid", label: "کد ملی", type: "nationalId", required: true, unique: true }, { key: "unit", label: "واحد", type: "select", options: ["فروش", "فنی"] },
]);
test("kashi-data-import: سه گام، درست کردن خطا بدون از دست رفتن فوکوس و kashi-import", async () => {
  const el = mount(`<kashi-data-import fields='${FIELDS}'></kashi-data-import>`), got = listen(el, "kashi-import"), changes = listen(el, "kashi-change");
  await el.load("کارکنان.xlsx", new Blob([toXlsx(["نام", "کدملی", "واحد"], [["نرگس", 13542419, "فروش"], ["مینا", "0499370898", "انبار"]])]));
  assert.deepEqual([...el.querySelectorAll("[data-field]")].map((s) => s.value), ["0", "1", "2"]);
  el.querySelector("[data-next]").click();
  assert.equal(el.querySelectorAll("tbody tr").length, 1);
  const nid = el.querySelector('[data-key="nid"]');
  assert.equal(nid.getAttribute("aria-invalid"), "true");
  nid.focus();
  set(nid, "0013542419");
  key(nid, "Enter");
  assert.match(nid.closest("td").textContent, /تکراری؛ ردیف ۱/);
  set(nid, "0499370899");
  key(nid, "Enter");
  assert.equal(document.activeElement, nid, "همان خانه می‌ماند");
  assert.equal(nid.hasAttribute("aria-invalid"), false);
  set(el.querySelector('select[data-key="unit"]'), "فنی", "change");
  assert.match(el.querySelector(".k-import__counts").textContent, /۲ ردیف درست.*همهٔ ردیف‌ها درست‌اند/);
  el.querySelector("[data-save]").click();
  await wait(5);
  assert.deepEqual(got[0].rows, [{ name: "نرگس", nid: "0013542419", unit: "فروش" }, { name: "مینا", nid: "0499370899", unit: "فنی" }]);
  assert.match(el.textContent, /۲ ردیف ثبت شد/);
  assert.equal(changes.length, 0, "رویدادهای داخلی بیرون نمی‌آیند");
});
test("kashi-data-import: خطای onImport پیام می‌دهد و داده می‌ماند", async () => {
  const el = mount(`<kashi-data-import fields='${FIELDS}'></kashi-data-import>`);
  el.onImport = async () => { throw new Error("500"); };
  await el.load("a.csv", new Blob(["نام,کد ملی\nنرگس,0013542419"]));
  el.querySelector("[data-next]").click();
  el.querySelector("[data-save]").click();
  await wait(5);
  assert.match(el.querySelector('[role="alert"]').textContent, /ثبت انجام نشد/);
  assert.equal(el.querySelectorAll("tbody tr").length, 1);
});

const DATA = [{ cat: "ادویه", item: "هل", month: "فروردین", amount: 10 }, { cat: "ادویه", item: "زعفران", month: "اردیبهشت", amount: 30 }, { cat: "چای", item: "سیاه", month: "فروردین", amount: 12 }];
test("kashi-pivot-table: گروه‌ها، جمع و عوض کردن چینش", () => {
  const el = mount(`<kashi-pivot-table caption="فروش" rows="cat,item" columns="month" values="amount" configurable></kashi-pivot-table>`);
  el.fields = [{ key: "cat", label: "دسته" }, { key: "item", label: "کالا" }, { key: "month", label: "ماه", order: ["فروردین", "اردیبهشت"] }, { key: "amount", label: "فروش", kind: "measure" }];
  el.data = DATA;
  const rows = () => [...el.querySelectorAll("tbody tr")].map(texts);
  assert.deepEqual(rows(), [["ادویه", "۱۰", "۳۰", "۴۰"], ["زعفران", "", "۳۰", "۳۰"], ["هل", "۱۰", "", "۱۰"], ["چای", "۱۲", "", "۱۲"], ["سیاه", "۱۲", "", "۱۲"]]);
  assert.deepEqual(texts(el.querySelector("tfoot tr")), ["جمع کل", "۲۲", "۳۰", "۵۲"]);
  el.querySelector("[data-path]").click();
  assert.equal(rows().length, 3);
  assert.equal(document.activeElement.getAttribute("aria-expanded"), "false", "فوکوس روی همان دکمه می‌ماند");
  const got = listen(el, "kashi-change");
  set(el.querySelector('[data-pick="aggregate"]'), "count", "change");
  assert.deepEqual(got[0].values, [{ key: "amount", aggregate: "count" }]);
  assert.equal(el.getAttribute("values"), "amount:count");
  assert.deepEqual(rows()[0], ["ادویه", "۱", "۱", "۲"]);
});

test("kashi-data-table: group-by با جمع، بستن، انتخاب گروه و جستجو", () => {
  const el = mount(`<kashi-data-table group-by="شهر" selectable searchable><table><thead><tr><th data-sort>کالا</th><th>شهر</th><th data-numeric data-aggregate="sum">مبلغ</th></tr></thead><tbody><tr><td>چای</td><td>تهران</td><td>۱٬۰۰۰</td></tr><tr><td>هل</td><td>اصفهان</td><td>۵۰۰</td></tr><tr><td>قند</td><td>تهران</td><td>۲۵۰</td></tr></tbody></table></kashi-data-table>`);
  const groups = () => [...el.querySelectorAll(".k-table__group")];
  assert.deepEqual(groups().map((g) => [g.querySelector("button").textContent, g.lastElementChild.textContent]), [["اصفهان۱ ردیف", "۵۰۰"], ["تهران۲ ردیف", "۱٬۲۵۰"]]);
  const box = groups()[1].querySelector("input");
  box.checked = true;
  box.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(el.selected.length, 2);
  groups()[1].querySelector("button").click();
  assert.equal(el.querySelectorAll("tbody tr:not([hidden])").length, 3);
  assert.equal(el.selected.length, 2, "بستن گروه انتخاب را پاک نمی‌کند");
  set(el.querySelector("input[type=search]"), "هل");
  assert.equal(groups().length, 1);
});

test("kashi-org-chart: از فهرست HTML، پیمایش، بستن و انتخاب", () => {
  const el = mount(`<kashi-org-chart selectable><ul><li data-id="ceo" data-title="مدیرعامل">نرگس<ul><li data-id="cto">سامان<ul><li data-id="a">مینا</li><li data-id="b">کیان</li></ul></li><li data-id="cfo">رضا</li></ul></li></ul></kashi-org-chart>`);
  const item = (id) => el.querySelector(`[data-id="${id}"]`), picked = listen(el, "kashi-select"), toggled = listen(el, "kashi-toggle");
  // نام صفحه‌خوان از متن خود کارت می‌آید (WCAG 2.5.3)، پس aria-label جدا ندارد
  assert.equal(item("ceo").getAttribute("aria-label"), null);
  assert.match(item("ceo").querySelector(".k-org__card").textContent, /نرگس.*مدیرعامل.*۴ زیرمجموعه/);
  item("ceo").focus();
  key(item("ceo"), "ArrowLeft");
  assert.equal(document.activeElement, item("cto"));
  key(item("cto"), "ArrowRight");
  assert.deepEqual(toggled, [{ id: "cto", open: false }]);
  assert.equal(item("a"), null);
  key(document.activeElement, "ArrowDown");
  key(document.activeElement, "Enter");
  assert.equal(picked[0].id, "cfo");
  assert.equal(item("cfo").getAttribute("aria-selected"), "true");
});

test("kashi-barcode: SVG با نام و مقدار نامعتبر", () => {
  const el = mount(`<kashi-barcode value="626000000001" format="ean13"></kashi-barcode>`);
  assert.equal(el.querySelector("svg").getAttribute("aria-label"), "بارکد 6260000000019");
  el.value = "12";
  assert.match(el.textContent, /جا نمی‌شود/);
  el.setAttribute("format", "code128");
  assert.ok(el.querySelector("svg.k-barcode"));
});

test("kashi-barcode-scanner: نوشتن دستی و خطای دوربین", async () => {
  const el = mount(`<kashi-barcode-scanner></kashi-barcode-scanner>`), got = listen(el, "kashi-scan");
  const input = el.querySelector(".k-input");
  set(input, "۱۲۳۴");
  key(input, "Enter");
  assert.deepEqual(got, [{ value: "1234", format: "manual" }]);
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: async () => { throw Object.assign(new Error(), { name: "NotAllowedError" }); } }, configurable: true });
  await el.start();
  assert.match(el.querySelector(".k-scanner__status").textContent, /اجازهٔ دوربین داده نشد/);
  assert.ok(el.querySelector("[data-start]"));
});

test("kashi-audio-player و kashi-audio-recorder", async () => {
  const p = mount(`<kashi-audio-player heading="پیام" duration="75" peaks="0.2,1,0.5"></kashi-audio-player>`), seek = p.querySelector("input");
  assert.equal(seek.getAttribute("aria-valuetext"), "۰:۰۰ از ۱:۱۵");
  p.querySelector(".k-audio__rate").click();
  assert.equal(p.querySelector(".k-audio__rate").getAttribute("aria-label"), "سرعت ۱٫۵ برابر");
  assert.equal(p.querySelectorAll(".k-audio__wave path").length, 2);
  globalThis.MediaRecorder = class {};
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: async () => { throw Object.assign(new Error(), { name: "NotFoundError" }); } }, configurable: true });
  const r = mount(`<kashi-audio-recorder label="توضیح"></kashi-audio-recorder>`);
  r.querySelector("[data-start]").click();
  await wait(5);
  assert.match(r.querySelector(".k-hint--error").textContent, /میکروفنی پیدا نشد/);
  assert.equal(r.value, null);
});
