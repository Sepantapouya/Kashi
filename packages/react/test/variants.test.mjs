// حالت‌های تازهٔ ۲٫۴۱: ظاهرها اختیاری‌اند و پیش‌فرض‌ها عوض نمی‌شوند
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act, useState } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "Node", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "MutationObserver", "getComputedStyle", "Element"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : typeof win[k] === "function" && /^[a-z]/.test(k) ? win[k].bind(win) : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
document.documentElement.dir = "rtl";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");
const noop = () => {};

async function mount(el) {
  const box = document.createElement("div");
  document.body.replaceChildren(box);
  const root = createRoot(box);
  await act(async () => root.render(el));
  return box;
}
const click = (el) => act(async () => el.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true })));
const key = (el, k) => act(async () => el.dispatchEvent(new win.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })));

test("بدون ویژگی تازه، هیچ کلاس یا نشانهٔ تازه‌ای نیست", () => {
  const steps = [{ title: "یک" }, { title: "دو" }], opts = [{ value: "a", label: "الف" }];
  const html = [
    h(K.Accordion, null, h(K.AccordionItem, { title: "س" }, "ج")), h(K.Stepper, { steps, current: 1 }), h(K.Timeline, { items: steps }), h(K.Card, null, "x"),
    h(K.Pagination, { page: 2, total: 5, onChange: noop }), h(K.Progress, { value: 3, label: "پ" }), h(K.Spinner, { label: "ص" }), h(K.StatCard, { label: "ف", value: "۱" }),
    h(K.Badge, null, "ب"), h(K.SegmentedControl, { "aria-label": "ن", options: opts }), h(K.ChipGroup, { "aria-label": "چ", options: opts }), h(K.Rating, { label: "ا" }),
    h(K.Divider), h(K.Skeleton, { lines: 2 }), h(K.Switch, { label: "س" }), h(K.Checkbox, { label: "چ" }), h(K.Countdown, { seconds: 30 }),
  ].map((e) => render(e)).join("");
  assert.doesNotMatch(html, /--(outlined|plus|bar|compact|alternate|horizontal|simple|striped|segments|tinted|plain|pulse|brand|outline|solid|heart|dashed|star|none|icons|card)\b/);
  assert.doesNotMatch(html, /data-(selected|pending|error|urgent)|aria-busy/);
});

test("مقدار هر ویژگی به کلاس خودش می‌رسد", () => {
  const cases = [
    [h(K.Accordion, { variant: "outlined", indicator: "plus" }), /k-accordion--outlined k-accordion--plus/],
    [h(K.Skeleton, { animation: "none" }), /k-skeleton--none/],
    [h(K.Card, { selected: true, loading: true, orientation: "horizontal" }), /k-card--horizontal/],
    [h(K.Card, { selected: true, loading: true }), /aria-busy="true"/],
    [h(K.Spinner, { variant: "star" }), /k-spinner--star.*<svg/],
    [h(K.Progress, { striped: true, value: 4 }), /k-progress--striped/],
    [h(K.Badge, { pulse: true }, "x"), /k-badge__dot--pulse/],
    [h(K.Divider, { variant: "star" }), /k-divider__star/],
    [h(K.StatCard, { label: "ف", value: "۱", variant: "tinted", size: "sm" }), /k-stat--tinted k-stat--sm/],
    [h(K.Breadcrumb, { items: [{ label: "خانه" }], variant: "contained", separator: "dot" }), /k-breadcrumb--(dot|contained)/],
    [h(K.Checkbox, { label: "x", variant: "card" }), /k-check--card/],
    [h(K.Timeline, { variant: "alternate", items: [{ title: "x", pending: true }] }), /k-timeline--alternate.*data-pending/],
  ];
  for (const [el, re] of cases) assert.match(render(el), re);
});

test("Progress: تعداد تکه‌ها محدود است و ورودی بد نادیده گرفته می‌شود", () => {
  assert.match(render(h(K.Progress, { value: 1, max: 3, segments: 3 })), /--_n:3/);
  assert.match(render(h(K.Progress, { value: 1, segments: 1e9 })), /--_n:50/);
  for (const segments of [0, 1, -4, NaN]) assert.doesNotMatch(render(h(K.Progress, { value: 1, segments })), /--_n/);
});

test("Stepper: خطا و اختیاری به صفحه‌خوان گفته می‌شود و فقط مرحلهٔ انجام‌شده دکمه است", async () => {
  const got = [];
  const box = await mount(h(K.Stepper, { current: 2, onStepClick: (i) => got.push(i), steps: [{ title: "حساب" }, { title: "مدارک", error: true }, { title: "پرداخت" }, { title: "کد", optional: true }] }));
  const items = [...box.querySelectorAll("li")], buttons = box.querySelectorAll("button");
  assert.equal(buttons.length, 2);
  await click(buttons[1]);
  assert.deepEqual(got, [1]);
  assert.match(items[1].querySelector(".k-sr-only").textContent, /خطا/);
  assert.match(items[3].textContent, /اختیاری/);
  assert.equal(items[2].getAttribute("aria-current"), "step");
});

test("Tabs: Delete زبانه را می‌بندد و فوکوس به زبانهٔ کناری می‌رود", async () => {
  function Files() {
    const [f, setF] = useState(["a", "b", "c"]), [on, setOn] = useState("a");
    return h(K.Tabs, { value: on, onChange: setOn, variant: "enclosed" },
      h(K.TabList, { "aria-label": "فایل‌ها" }, f.map((v) => h(K.Tab, { key: v, value: v, count: v === "b" ? 3 : undefined, onClose: () => { const n = f.filter((x) => x !== v); setF(n); if (on === v) setOn(n[0] ?? ""); } }, v))),
      f.map((v) => h(K.TabPanel, { key: v, value: v }, v)));
  }
  const box = await mount(h(Files)), tabs = () => [...box.querySelectorAll('[role="tab"]')];
  assert.equal(tabs()[1].querySelector(".k-tabs__count").textContent, "۳");
  assert.equal(tabs()[0].getAttribute("aria-keyshortcuts"), "Delete");
  await act(async () => tabs()[0].focus());
  await key(tabs()[0], "Delete");
  assert.equal(tabs().length, 2);
  assert.equal(document.activeElement, tabs()[0], "فوکوس");
  assert.equal(tabs()[0].getAttribute("aria-selected"), "true");
  // ضربدر زبانهٔ دیگر، زبانهٔ فعال را عوض نمی‌کند
  await click(tabs()[1].querySelector(".k-tabs__close"));
  assert.equal(tabs().length, 1);
  assert.equal(tabs()[0].getAttribute("aria-selected"), "true");
});

test("Switch: هنگام ذخیره عوض نمی‌شود ولی فوکوس‌پذیر می‌ماند", async () => {
  const got = [];
  const box = await mount(h(K.Switch, { label: "ذخیره", checked: false, loading: true, onChange: () => got.push(1) }));
  const input = box.querySelector("input");
  assert.equal(input.getAttribute("aria-busy"), "true");
  assert.equal(input.disabled, false);
  await click(input);
  assert.deepEqual(got, []);
});

test("Rating: clearable با کلیک دوباره صفر می‌کند و بدون آن نه", async () => {
  for (const [clearable, want] of [[true, [0]], [false, []]]) {
    const got = [];
    const box = await mount(h(K.Rating, { label: "علاقه", icon: "heart", clearable, defaultValue: 3, onChange: (v) => got.push(v) }));
    assert.ok(box.querySelector(".k-rating--heart"));
    await click(box.querySelectorAll("input")[2]);
    assert.deepEqual(got, want);
  }
});

test("Pagination ساده و Countdown نزدیک پایان", () => {
  const p = render(h(K.Pagination, { variant: "simple", page: 3, total: 12, onChange: noop }));
  assert.match(p, /۳ از ۱۲/);
  assert.doesNotMatch(p, /k-pagination__page"/);
  assert.match(render(h(K.Countdown, { seconds: 45, warnAt: 60 })), /data-urgent/);
  assert.doesNotMatch(render(h(K.Countdown, { seconds: 90, warnAt: 60 })), /data-urgent/);
});

test("TypingIndicator: گلیچ فقط با درخواست", () => {
  assert.doesNotMatch(render(h(K.TypingIndicator)), /k-glitch/);
  const g = render(h(K.TypingIndicator, { variant: "glitch" }));
  assert.match(g, /k-glitch[^>]*aria-hidden="true"|aria-hidden="true"[^>]*k-glitch/);
  assert.match(render(h(K.TypingIndicator, { variant: "dots" })), /k-typing__dots/);
  assert.match(render(h(K.TypingIndicator, { name: "سارا" })), /k-sr-only">[^<]*سارا/);
});

test("ChatComposer: پیشنهاد با یک کلیک فرستاده می‌شود و هنگام پاسخ پنهان است", async () => {
  const got = [], ideas = ["سفارشم کجاست؟", "بازگشت کالا"];
  const box = await mount(h(K.ChatComposer, { onSend: (m) => got.push(m), suggestions: ideas, variant: "line" }));
  assert.equal(box.querySelector(".k-composer").dataset.variant, "line");
  await click(box.querySelectorAll(".k-composer__idea")[1]);
  assert.deepEqual(got, [{ text: "بازگشت کالا", files: [] }]);
  assert.equal((await mount(h(K.ChatComposer, { onSend: noop, suggestions: ideas, streaming: true }))).querySelector(".k-composer__idea"), null);
  assert.equal((await mount(h(K.ChatComposer, { onSend: noop }))).querySelector(".k-composer-wrap"), null);
});

test("حالت‌های کارت‌های دستیار", () => {
  assert.match(render(h(K.Reasoning, { variant: "card", steps: [] })), /data-variant="card"/);
  assert.match(render(h(K.ToolCall, { name: "جستجو", variant: "plain" })), /data-variant="plain"/);
  assert.match(render(h(K.ApprovalCard, { title: "حذف", variant: "compact" })), /data-variant="compact"/);
  assert.match(render(h(K.Sources, { layout: "chips", items: [{ title: "الف", url: "https://a.ir" }] })), /data-layout="chips"|k-sources--chips/);
  assert.match(render(h(K.MessageFeedback, { variant: "labels" })), /k-feedback/);
  assert.match(render(h(K.ChatMessage, { variant: "plain" }, "x")), /data-variant="plain"/);
});

test("Tabs: مقدار فاصله‌دار شناسهٔ معتبر می‌سازد", async () => {
  const box = await mount(h(K.Tabs, { defaultValue: "گزارش فروش" }, h(K.TabList, { "aria-label": "ف" }, h(K.Tab, { value: "گزارش فروش" }, "x")), h(K.TabPanel, { value: "گزارش فروش" }, "y")));
  const tab = box.querySelector('[role="tab"]'), panel = box.querySelector('[role="tabpanel"]');
  assert.doesNotMatch(tab.getAttribute("aria-controls"), /\s/);
  assert.equal(tab.getAttribute("aria-controls"), panel.id);
  assert.equal(panel.getAttribute("aria-labelledby"), tab.id);
});
