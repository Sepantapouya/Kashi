// صفحه‌کلید: Enter مقدار تایپ‌شده را ثبت می‌کند و فوکوس در مرزها گم نمی‌شود
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "HTMLElement", "HTMLInputElement", "Element", "Node", "Event", "KeyboardEvent", "MouseEvent", "getComputedStyle", "navigator", "requestAnimationFrame", "cancelAnimationFrame"])
  Object.defineProperty(globalThis, k, { value: k === "window" ? window : typeof window[k] === "function" && /^[a-z]/.test(k) ? window[k].bind(window) : window[k], configurable: true, writable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createElement: h, useState } = await import("react");
const { createRoot } = await import("react-dom/client");
const { act } = await import("react-dom/test-utils");
const K = await import("../dist/index.js");

let root;
const mount = (el) => {
  const box = document.createElement("div");
  document.body.replaceChildren(box);
  root = createRoot(box);
  act(() => root.render(el));
  return box;
};
afterEach(() => act(() => root.unmount()));
const type = (input, text) => act(() => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
const press = (el, key) => act(() => { el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });
const click = (el) => act(() => { el.focus(); el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); });

for (const [name, text, want] of [["DatePicker", "۱۴۰۵/۰۵/۰۱", "2026-07-23"], ["TimeInput", "۹:۳۰", "09:30"], ["TimePicker", "۹:۳۰", "09:30"]]) {
  test(`${name}: Enter پیش از ارسال فرم مقدار تایپ‌شده را ثبت می‌کند`, () => {
    let own = 0;
    const box = mount(h(K[name], { label: "ف", name: "x", onKeyDown: () => own++ }));
    const input = box.querySelector("input:not([type=hidden])");
    type(input, text);
    assert.equal(box.querySelector("input[name=x]").value, "");
    press(input, "Enter");
    assert.equal(box.querySelector("input[name=x]").value, want);
    assert.equal(own, 1, "onKeyDown خود کاربر هم اجرا شود");
  });
}

test("DatePicker: Enter با تاریخ اشتباه خطا نشان می‌دهد", () => {
  const box = mount(h(K.DatePicker, { label: "ف" }));
  const input = box.querySelector("input");
  type(input, "۱۴۰۵/۱۳/۰۱");
  press(input, "Enter");
  assert.equal(input.getAttribute("aria-invalid"), "true");
});

test("Pagination و Calendar و MonthPicker: دکمه‌ای که در مرز غیرفعال شد فوکوس را گم نمی‌کند", () => {
  const Pages = () => { const [page, set] = useState(2); return h(K.Pagination, { page, total: 5, onChange: set }); };
  let box = mount(h(Pages));
  click(box.querySelector("button"));
  assert.equal(document.activeElement.getAttribute("aria-current"), "page");
  act(() => root.unmount());

  box = mount(h(K.Calendar, { defaultValue: new Date(2026, 10, 7), min: new Date(2026, 9, 10) }));
  click(box.querySelector(".k-calendar__header button"));
  assert.ok(document.activeElement.matches('.k-calendar__day[tabindex="0"]'));
  act(() => root.unmount());

  box = mount(h(K.MonthPicker, { defaultValue: { year: 1405, month: 2 }, min: { year: 1404, month: 5 } }));
  click(box.querySelector("button"));
  assert.equal(document.activeElement.dataset.month, "5", "ماه ۲ مجاز نیست؛ اولین ماه مجاز");
});
