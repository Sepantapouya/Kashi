// سایت ایستا روزها پس از build و در منطقهٔ زمانی دیگری باز می‌شود؛ hydrate نباید خطا بدهد و «امروز» باید امروزِ مرورگر باشد
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToString } from "react-dom/server";
const K = await import("../dist/index.js");

const RealDate = Date;
let clock = new RealDate(2026, 11, 20, 9, 47).getTime();
globalThis.Date = class extends RealDate {
  constructor(...a) { a.length ? super(...a) : super(clock); }
  static now() { return clock; }
};
const later = new RealDate(2027, 0, 2, 15, 5).getTime();
const at = (d, hh = 9) => new Date(2026, 11, d, hh);
const cases = {
  AppointmentPicker: { name: "slot" }, BusinessHours: {}, Calendar: {}, MonthPicker: {},
  EventCalendar: { events: [] }, Scheduler: { events: [] },
  Gantt: { label: "برنامه", tasks: [{ id: "1", label: "طراحی", start: at(10), end: at(30) }] },
  NotificationList: { items: [{ id: "1", title: "سفارش", time: at(20) }] }, RelativeTime: { date: at(19) },
};
// رندر سرور پیش از تعریف window، مثل Node.js واقعی
const server = Object.fromEntries(Object.entries(cases).map(([n, p]) => [n, renderToString(h(K[n], p))]));

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "HTMLElement", "HTMLIFrameElement", "Element", "Node", "navigator", "getComputedStyle", "MutationObserver", "requestAnimationFrame", "cancelAnimationFrame"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { hydrateRoot, createRoot } = await import("react-dom/client");

for (const [name, props] of Object.entries(cases)) {
  test(`${name}: hydrate با ساعتی دیر‌تر از رندر سرور`, async () => {
    const html = server[name];
    assert.ok(html.length > 40, "سرور HTML کامل می‌دهد");
    clock = later;
    const box = document.createElement("div");
    box.innerHTML = html;
    document.body.append(box);
    const errors = [];
    const log = console.error;
    console.error = (...a) => errors.push(a.join(" "));
    let root;
    await act(async () => { root = hydrateRoot(box, h(K[name], props), { onRecoverableError: (e) => errors.push(e.message) }); });
    console.error = log;
    assert.deepEqual(errors, []);
    // همان چیزی که رندر تازه در مرورگر می‌سازد؛ نه ته‌ماندهٔ ساعت سرور
    const fresh = document.createElement("div");
    const other = createRoot(fresh);
    await act(async () => other.render(h(K[name], props)));
    const clean = (s) => s.replace(/(id|for|aria-\w+|name)="[^"]*:r\w*:[^"]*"/gi, "").replace(/(id|for|aria-\w+|name)="[^"]*:R\w*:[^"]*"/g, "");
    assert.equal(clean(box.innerHTML), clean(fresh.innerHTML));
    await act(async () => { root.unmount(); other.unmount(); });
    box.remove();
  });
}
