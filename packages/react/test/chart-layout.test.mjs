// نمودار ستونی در عرض گوشی: برچسب‌ها روی هم نمی‌افتند؛ جدول صفحه‌خوان صفحه را اسکرول افقی نمی‌کند؛ برچسب تکراری کلید تکراری نمی‌سازد
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "HTMLElement", "Element", "Node", "navigator", "getComputedStyle", "MutationObserver", "requestAnimationFrame", "cancelAnimationFrame"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");
const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان"];

test("BarChart: ستون‌های ۳۱ پیکسلی و برچسب ۴۹ پیکسلی ← هر دومین برچسب", async () => {
  const P = win.HTMLElement.prototype, orig = P.getBoundingClientRect;
  let pitch = 33;
  P.getBoundingClientRect = function () {
    if (this.classList.contains("k-bars__col")) { const i = [...this.parentElement.children].indexOf(this); return { left: 300 - i * pitch, width: pitch - 2, height: 100, top: 0, right: 300 - i * pitch + pitch - 2, bottom: 100 }; }
    if (this.classList.contains("k-bars__label")) { const w = this.textContent === "اردیبهشت" ? 49 : 30; return { left: 0, width: w, height: 16, top: 0, right: w, bottom: 16 }; }
    return orig.call(this);
  };
  const box = document.createElement("div");
  document.body.append(box);
  const root = createRoot(box);
  try {
    await act(async () => root.render(h(K.BarChart, { title: "فروش", data: months.map((label, i) => ({ label, value: i + 1 })) })));
    assert.equal(box.querySelector(".k-bars").getAttribute("data-label-step"), "2");
    pitch = 90;
    await act(async () => root.render(h(K.BarChart, { title: "فروش", data: months.slice(0, 3).map((label, i) => ({ label, value: i + 1 })) })));
    assert.equal(box.querySelector(".k-bars").hasAttribute("data-label-step"), false);
  } finally { P.getBoundingClientRect = orig; await act(async () => root.unmount()); }
});

test("BarChart با دو دستهٔ هم‌نام هر دو ستون را می‌کشد و جدول صفحه‌خوان درون div یک‌پیکسلی است", () => {
  const errors = [];
  const e = console.error; console.error = (...a) => errors.push(a.join(" "));
  try {
    const html = render(h(K.BarChart, { title: "فروش", data: [{ label: "تهران", value: 1 }, { label: "تهران", value: 2 }] }));
    assert.equal((html.match(/class="k-bars__col"/g) ?? []).length, 2);
    const line = render(h(K.LineChart, { title: "فروش", labels: ["الف", "ب"], series: [{ name: "فروش", values: [1, 2] }] }));
    assert.match(line, /<div class="k-sr-only"><table>/);
    assert.doesNotMatch(line, /<table class="k-sr-only"/);
  } finally { console.error = e; }
  assert.equal(errors.filter((x) => /same key/.test(x)).length, 0, errors.join("\n"));
  assert.match(render(h(K.ActivityHeatmap, { data: {} })), /<div class="k-sr-only"><table>/);
  assert.match(render(h(K.IranMap, { data: { تهران: 3 }, label: "فروش" })), /<div class="k-sr-only"><table>/);
});
