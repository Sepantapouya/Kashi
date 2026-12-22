// کامپوننت‌های گوشی و کارهای شناور در React: SSR، انتخاب، صفحه‌کلید و بازگشت فوکوس
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act, useState } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "Node", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "MutationObserver", "getComputedStyle", "innerWidth", "innerHeight", "requestAnimationFrame", "cancelAnimationFrame", "ResizeObserver", "matchMedia"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : typeof win[k] === "function" && /^[a-z]/.test(k) ? win[k].bind(win) : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
document.documentElement.dir = "rtl";
document.head.insertAdjacentHTML("beforeend", "<style>html { direction: rtl; }</style>");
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
const icon = h("svg");

// ---------- NavigationBar ----------

const PLACES = [
  { value: "home", label: "خانه", icon, href: "/" },
  { value: "msg", label: "پیام‌ها", icon, badge: 120 },
  { value: "cal", label: "تقویم", icon, badge: true },
  { value: "me", label: "پروفایل", icon, disabled: true },
];

test("NavigationBar: پیوند و دکمه، شمارندهٔ بیش از ۹۹، نقطه و متن صفحه‌خوان", () => {
  const html = render(h(K.NavigationBar, { items: PLACES, value: "home", fixed: true, labels: "selected" }));
  assert.match(html, /<nav aria-label="[^"]+" class="k-navigation k-navigation--fixed k-navigation--labels-selected"/);
  assert.match(html, /<a href="\/" class="k-navigation__item" aria-current="page"/);
  assert.match(html, /k-navigation__badge">۹۹\+</);
  assert.match(html, /k-navigation__badge--dot/);
  assert.equal(html.match(/class="k-sr-only"/g).length, 2, "شمارنده و نقطه برای صفحه‌خوان گفته می‌شوند");
});

test("NavigationBar: انتخاب بدون value، و مقصد غیرفعال", async () => {
  const got = [];
  const { box } = await mount(h(K.NavigationBar, { items: PLACES, defaultValue: "home", onChange: (v) => got.push(v) }));
  const items = box.querySelectorAll(".k-navigation__item");
  await click(items[1]);
  assert.equal(items[1].getAttribute("aria-current"), "page");
  assert.equal(items[0].hasAttribute("aria-current"), false);
  await click(items[3]);
  assert.deepEqual(got, ["msg"]);
});

// ---------- List ----------

test("List: عنوان به فهرست وصل است و نقش list می‌ماند", () => {
  const html = render(h(K.List, { header: "تنظیمات", variant: "card" }, h(K.ListItem, { title: "حساب", href: "/a" })));
  const id = html.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(html, new RegExp(`id="${id}"[^>]*>تنظیمات`));
  assert.match(html, /<ul role="list"/);
  assert.match(html, /<a[^>]*href="\/a"/);
  assert.match(html, /k-list__chevron/);
});

test("ListItem: حذف بدون کشیدن انگشت هم با «⋯» ممکن است و Esc می‌بندد", async () => {
  let removed = 0;
  const { box } = await mount(h(K.List, null, h(K.ListItem, { title: "پیام", onDelete: () => removed++ })));
  const more = box.querySelector(".k-list__more");
  assert.equal(more.getAttribute("aria-expanded"), "false");
  await click(more);
  assert.equal(more.getAttribute("aria-expanded"), "true");
  await key(box.querySelector(".k-list__action"), "Escape");
  assert.equal(more.getAttribute("aria-expanded"), "false");
  await click(more);
  await click(box.querySelector(".k-list__action"));
  assert.equal(removed, 1);
});

test("ListItem: ردیف غیرفعال کار پشت ردیف و کلیک ندارد", async () => {
  let n = 0;
  const { box } = await mount(h(K.List, null, h(K.ListItem, { title: "پیام", disabled: true, onClick: () => n++, onDelete() {} })));
  assert.equal(box.querySelector(".k-list__more"), null);
  const btn = box.querySelector("button");
  if (btn) await click(btn);
  assert.equal(n, 0);
});

// ---------- SplitButton و زیرمنو ----------

test("SplitButton: کار اصلی منو را باز نمی‌کند؛ گزینهٔ زیرمنو با صفحه‌کلید اجرا می‌شود", async () => {
  const got = [];
  const menu = [h(K.MenuItem, { key: 1, onSelect: () => got.push("plan") }, "زمان‌بندی"), h(K.SubMenu, { key: 2, label: "هم‌رسانی" }, h(K.MenuItem, { onSelect: () => got.push("mail") }, "ایمیل"))];
  const { box } = await mount(h(K.SplitButton, { menu, menuLabel: "گزینه‌ها", onClick: () => got.push("main") }, "انتشار"));
  assert.equal(box.querySelector(".k-split").getAttribute("role"), "group");
  const [main, more] = box.querySelectorAll(".k-split .k-btn");
  await click(main);
  assert.deepEqual(got, ["main"]);
  assert.equal(more.getAttribute("aria-label"), "گزینه‌ها");
  assert.equal(more.getAttribute("aria-expanded"), "false");
  await click(more);
  assert.equal(more.getAttribute("aria-expanded"), "true");
  const sub = [...document.querySelectorAll('[role="menuitem"]')].find((x) => x.textContent.includes("هم‌رسانی"));
  assert.equal(sub.getAttribute("aria-haspopup"), "menu");
  await act(async () => sub.focus());
  await key(sub, "ArrowLeft"); // در راست‌به‌چپ، چپ یعنی داخل زیرمنو
  assert.equal(sub.getAttribute("aria-expanded"), "true");
  await click([...document.querySelectorAll('[role="menuitem"]')].find((x) => x.textContent === "ایمیل"));
  assert.deepEqual(got, ["main", "mail"]);
  assert.equal(more.getAttribute("aria-expanded"), "false", "انتخاب زیرمنو همهٔ منو را می‌بندد");
});

// ---------- Fab ----------

test("Fab: بدون متن نام دارد، با متن نام تکراری ندارد، پیوند هم می‌شود", () => {
  const plain = render(h(K.Fab, { icon, label: "سفارش تازه" }));
  assert.match(plain, /<button type="button" aria-label="سفارش تازه" class="k-fab"/);
  const ext = render(h(K.Fab, { icon, label: "سفارش تازه", extended: true, size: "lg", variant: "surface", fixed: "start" }));
  assert.doesNotMatch(ext, /aria-label/);
  assert.match(ext, /k-fab--surface k-fab--lg k-fab--extended k-fab--fixed k-fab--start/);
  const link = render(h(K.Fab, { icon, label: "تازه", href: "/new" }));
  assert.match(link, /^<a href="\/new"/);
  assert.doesNotMatch(link, /type=/);
});

test("FabMenu: باز و بسته شدن با کلیک و Esc، فوکوس به دکمه برمی‌گردد", async () => {
  const { box } = await mount(h(K.FabMenu, { icon, label: "افزودن" }, h(K.MenuItem, { onSelect() {} }, "عکس")));
  const fab = box.querySelector(".k-fab");
  await click(fab);
  assert.equal(fab.getAttribute("aria-expanded"), "true");
  await key(document.querySelector('[role="menuitem"]'), "Escape");
  assert.equal(fab.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement, fab);
});

// ---------- Gauge و ActivityRings ----------

test("Gauge: وضعیت با مرزها، جهت «کم بودن بد است» و متن صفحه‌خوان", () => {
  const at = (p) => render(h(K.Gauge, { label: "مصرف", unit: "درصد", ...p }));
  assert.match(at({ value: 92, warning: 75, critical: 90 }), /data-status="critical"/);
  assert.match(at({ value: 80, warning: 75, critical: 90 }), /data-status="warning"/);
  assert.match(at({ value: 10, warning: 40, critical: 15 }), /data-status="critical"/, "باتری");
  assert.match(at({ value: 60, warning: 40, critical: 15 }), /data-status="ok"/);
  assert.doesNotMatch(at({ value: 60 }), /data-status/);
  assert.match(at({ value: 60 }), /role="meter" aria-label="مصرف" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100" aria-valuetext="۶۰ درصد"/);
});

test("Gauge و ActivityRings: مقدار بیرون از دامنه و NaN کمان را خراب نمی‌کند", () => {
  assert.match(render(h(K.Gauge, { label: "x", value: 400 })), /--_v:100\.00/);
  assert.match(render(h(K.Gauge, { label: "x", value: -5 })), /data-empty=""/);
  for (const html of [render(h(K.Gauge, { label: "x", value: NaN })), render(h(K.Gauge, { label: "x", value: 5, min: 5, max: 5 })), render(h(K.ActivityRings, { rings: [{ label: "a", value: NaN, max: 0 }, { label: "b", value: 900, max: 10 }] }))]) assert.doesNotMatch(html, /NaN|Infinity/);
});

test("ActivityRings: عدد هر حلقه به‌صورت متن هست، حتی با راهنمای پنهان", () => {
  const html = render(h(K.ActivityRings, { "aria-label": "امروز", legend: "hidden", rings: [{ label: "قدم", value: 7400, max: 10000 }, { label: "آب", value: 4, max: 8 }] }));
  assert.match(html, /k-rings__chart" aria-hidden="true"/);
  assert.match(html, /<ul class="k-rings__legend k-sr-only" role="list" aria-label="امروز">/);
  assert.match(html, /۷٬۴۰۰ از ۱۰٬۰۰۰/);
});

// ---------- WheelPicker ----------

test("WheelPicker: صفحه‌کلید، ابتدا و انتها، و رفتن به ستون بعد در راست‌به‌چپ", async () => {
  const seen = [];
  function Demo() {
    const [v, set] = useState({ a: "2", b: "x" });
    return h(K.WheelPicker, { "aria-label": "انتخاب", value: v, onChange: (n) => { seen.push(n); set(n); }, columns: [{ key: "a", label: "عدد", options: ["1", "2", "3"].map((x) => ({ value: x, label: x })) }, { key: "b", label: "حرف", options: ["x", "y"].map((x) => ({ value: x, label: x })) }] });
  }
  const { box } = await mount(h(Demo));
  const [a, b] = box.querySelectorAll('[role="spinbutton"]');
  assert.equal(a.getAttribute("aria-valuetext"), "2");
  await key(a, "ArrowDown");
  assert.equal(a.getAttribute("aria-valuetext"), "3");
  await key(a, "ArrowDown");
  assert.equal(seen.length, 1, "پایان ستون مقدار تازه‌ای نمی‌دهد");
  await key(a, "Home");
  assert.equal(a.getAttribute("aria-valuetext"), "1");
  await act(async () => a.focus());
  await key(a, "ArrowLeft");
  assert.equal(document.activeElement, b);
});

test("DateWheelPicker: از ۳۱ به ماه ۳۰ روزه، روز به آخر ماه می‌آید و مقدار میلادی درست است", async () => {
  let last;
  const { box } = await mount(h(K.DateWheelPicker, { defaultValue: new Date(2026, 8, 22), onChange: (d) => { last = d; } })); // ۳۱ شهریور ۱۴۰۵
  const wheels = [...box.querySelectorAll('[role="spinbutton"]')];
  const day = wheels.find((w) => /۳۱/.test(w.getAttribute("aria-valuetext")));
  const month = wheels.find((w) => /شهریور/.test(w.getAttribute("aria-valuetext")));
  assert.ok(day && month);
  await key(month, "ArrowDown");
  assert.match(month.getAttribute("aria-valuetext"), /مهر/);
  assert.match(day.getAttribute("aria-valuetext"), /۳۰/);
  assert.deepEqual([last.getFullYear(), last.getMonth(), last.getDate()], [2026, 9, 22], "۳۰ مهر ۱۴۰۵");
});

test("TimeWheelPicker: گام دقیقه و فیلد پنهان فرم", async () => {
  let last;
  const { box } = await mount(h(K.TimeWheelPicker, { defaultValue: "09:30", step: 15, name: "at", onChange: (t) => { last = t; } }));
  const min = [...box.querySelectorAll('[role="spinbutton"]')].find((w) => /۳۰/.test(w.getAttribute("aria-valuetext")));
  await key(min, "ArrowDown");
  assert.equal(last, "09:45");
  assert.equal(box.querySelector('input[name="at"]').value, "09:45");
});

// ---------- Persona، InfoLabel، Link ----------

test("Persona: نام یک بار خوانده می‌شود و وضعیت متن دارد", () => {
  const html = render(h(K.Persona, { name: "عطیه عبائیان", secondary: "مدیر محصول", status: "online", size: "lg" }));
  assert.match(html, /^<span class="k-persona k-persona--lg"><span aria-hidden="true">/);
  assert.match(html, /k-persona__name">عطیه عبائیان</);
  assert.match(html, /<span class="k-sr-only">[^<]+<\/span>/);
  assert.match(render(h(K.Persona, { name: "عطیه", href: "/u" })), /^<a href="\/u"/);
});

test("InfoLabel: دکمهٔ توضیح داخل label نیست و نامش از برچسب ساخته می‌شود", () => {
  const html = render(h(K.InfoLabel, { htmlFor: "iban", required: true, info: "۲۴ رقم" }, "شمارهٔ شبا"));
  assert.match(html, /<label class="k-label" for="iban">شمارهٔ شبا<span class="k-label__required" aria-hidden="true">\*<\/span><\/label>/);
  assert.match(html, /<button type="button" class="k-info-label__button" aria-label="[^"]*شمارهٔ شبا/);
  assert.doesNotMatch(html.match(/<label[\s\S]*?<\/label>/)[0], /<button/);
});

test("Link: پیوند بیرونی امن است و غیرفعال نشانی ندارد", () => {
  const ext = render(h(K.Link, { href: "https://enamad.ir", external: true }, "نماد"));
  assert.match(ext, /target="_blank" rel="noopener noreferrer"/);
  assert.match(ext, /k-sr-only/);
  const off = render(h(K.Link, { href: "/x", disabled: true }, "نماد"));
  assert.doesNotMatch(off, /href=/);
  assert.match(off, /role="link" aria-disabled="true"/);
});

// ---------- overflow ----------

test('Toolbar و Tabs با overflow="menu" در SSR همهٔ گزینه‌ها را دارند', () => {
  const bar = render(h(K.Toolbar, { "aria-label": "ابزار", overflow: "menu" }, h("button", null, "الف"), h("button", null, "ب")));
  assert.match(bar, /الف/); assert.match(bar, /ب/);
  const tabs = render(h(K.Tabs, { defaultValue: "a" }, h(K.TabList, { "aria-label": "بخش‌ها", overflow: "menu" }, h(K.Tab, { value: "a" }, "یک"), h(K.Tab, { value: "b" }, "دو"))));
  assert.match(tabs, /k-tabs__bar/);
  assert.equal(tabs.match(/role="tab"/g).length, 2);
});
