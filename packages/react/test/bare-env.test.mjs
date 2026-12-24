// محیط آزمون پروژه‌ها (jsdom، happy-dom) ResizeObserver، matchMedia، IntersectionObserver و CSS ندارد؛ کامپوننت‌ها نباید آنجا خطا بدهند
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import * as K from "../dist/index.js";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "HTMLElement", "HTMLInputElement", "HTMLTextAreaElement", "HTMLIFrameElement", "Element", "Node", "navigator", "getComputedStyle", "MutationObserver", "requestAnimationFrame", "cancelAnimationFrame", "innerWidth", "innerHeight"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
globalThis.addEventListener ??= win.addEventListener.bind(win);
globalThis.removeEventListener ??= win.removeEventListener.bind(win);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const no = () => {}, opts = [{ value: "a", label: "الف" }, { value: "b", label: "ب" }];
const cases = {
  SegmentedControl: { "aria-label": "بازه", options: opts },
  Tabs: { defaultValue: "a", children: [h(K.TabList, { key: 1, "aria-label": "x", collapse: true }, h(K.Tab, { value: "a" }, "الف"), h(K.Tab, { value: "b" }, "ب")), h(K.TabPanel, { key: 2, value: "a" }, "۱")] },
  Toolbar: { "aria-label": "x", collapse: true, children: h("button", null, "یک") },
  Textarea: { label: "متن", autoResize: true },
  Carousel: { "aria-label": "x", autoPlay: 5, children: [h("p", { key: 1 }, "یک"), h("p", { key: 2 }, "دو")] },
  LineChart: { label: "فروش", labels: ["الف", "ب"], series: [{ name: "x", values: [1, 2] }] },
  WheelPicker: { "aria-label": "x", columns: [{ key: "a", label: "الف", options: opts }], value: { a: "a" }, onChange: no },
};
for (const [name, props] of Object.entries(cases)) {
  test(`${name} بدون ResizeObserver و matchMedia`, async () => {
    assert.ok(K[name], name);
    for (const k of ["ResizeObserver", "matchMedia", "IntersectionObserver", "CSS"]) assert.equal(typeof globalThis[k], "undefined");
    const box = document.createElement("div");
    document.body.append(box);
    const root = createRoot(box);
    await act(async () => root.render(h(K[name], props)));
    assert.ok(box.innerHTML.length > 20);
    await act(async () => root.unmount());
  });
}
