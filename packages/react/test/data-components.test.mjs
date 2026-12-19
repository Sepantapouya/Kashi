// پنج کامپوننت داده در React: SSR و تعامل با صفحه‌کلید
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "HTMLSelectElement", "Node", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "getComputedStyle", "innerWidth", "innerHeight", "requestAnimationFrame", "cancelAnimationFrame", "ResizeObserver"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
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
const key = (el, k, init = {}) => act(async () => el.dispatchEvent(new win.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init })));
const click = (el) => act(async () => el.dispatchEvent(new win.MouseEvent("click", { bubbles: true })));
const tick = (ms = 0) => act(() => new Promise((r) => setTimeout(r, ms)));
const typeInto = async (input, text) => {
  const set = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set;
  await act(async () => {
    set.call(input, text);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
};
const choose = async (select, v) => {
  const set = Object.getOwnPropertyDescriptor(win.HTMLSelectElement.prototype, "value").set;
  await act(async () => {
    set.call(select, v);
    select.dispatchEvent(new win.Event("change", { bubbles: true }));
  });
};

// ---------- DescriptionList ----------

test("DescriptionList: SSR با section، عنوان، dl، span و جای خالی", () => {
  const html = render(h(K.DescriptionList, {
    title: "سفارش", headingLevel: 2, columns: 3, variant: "bordered", size: "lg", labelWidth: "8rem", collapseBelow: "sm", extra: h("a", { href: "#" }, "ویرایش"),
    items: [{ label: "شماره", value: "۱۲۳" }, { label: "یادداشت", value: null }, { label: "توضیح", value: h("b", null, "فوری"), span: "full", hint: "مهم" }, { label: "کد", value: "A-12", copyable: true }],
  }));
  assert.match(html, /<section[^>]*class="k-dl k-dl--bordered k-dl--lg"[^>]*aria-labelledby="([^"]+)"/);
  const id = html.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(html, new RegExp(`<h2 id="${id}" class="k-dl__title">سفارش</h2>`));
  assert.match(html, /data-collapse="sm"/);
  assert.match(html, /--k-dl-columns:3;--k-dl-label-width:8rem/);
  assert.equal(html.match(/<dt /g).length, 4);
  assert.match(html, /--k-dl-span:3/);
  assert.match(html, /<span aria-hidden="true">—<\/span><span class="k-sr-only">ثبت نشده<\/span>/);
  assert.match(html, /class="k-dl__hint">مهم/);
  assert.match(html, /aria-label="کپی کد"/);
  assert.match(html, /k-dl__extra/);
});

test("DescriptionList: کپی، اعلام و onCopy", async () => {
  const written = [];
  Object.defineProperty(win.navigator, "clipboard", { value: { writeText: async (t) => written.push(t) }, configurable: true });
  const got = [];
  const { box, root } = await mount(h(K.DescriptionList, { items: [{ label: "شبا", value: "IR12 0000", copyable: "IR120000" }, { label: "نام", value: h("b", null, "سارا"), copyable: true }], onCopy: (t, item) => got.push([t, item.label]) }));
  const [a, b] = box.querySelectorAll(".k-dl__copy");
  await click(a);
  await click(b);
  assert.deepEqual(written, ["IR120000", "سارا"], "متن گره React خوانده می‌شود");
  assert.deepEqual(got, [["IR120000", "شبا"], ["سارا", "نام"]]);
  assert.match(box.querySelector("[aria-live]").textContent, /نام/);
  assert.ok(b.hasAttribute("data-copied"));
  await act(async () => root.unmount());
});

// ---------- Cascader ----------

const PLACES = [
  { value: "teh", label: "تهران", children: [{ value: "teh-c", label: "تهران", children: [{ value: "d1", label: "منطقهٔ ۱" }, { value: "d2", label: "منطقهٔ ۲", disabled: true }, { value: "d3", label: "منطقهٔ ۳" }] }, { value: "shem", label: "شمیرانات" }] },
  { value: "isf", label: "اصفهان", children: [{ value: "kash", label: "کاشان", keywords: ["kashan"] }] },
];

test("Cascader: SSR، combobox و ورودی پنهان", () => {
  const html = render(h(K.Cascader, { label: "محل", options: PLACES, defaultValue: ["teh", "teh-c", "d3"], name: "place", hint: "از استان شروع کنید" }));
  assert.match(html, /role="combobox"/);
  assert.match(html, /aria-haspopup="listbox"/);
  assert.match(html, /value="تهران \/ تهران \/ منطقهٔ ۳"/);
  assert.match(html, /type="hidden" name="place" value="teh\/teh-c\/d3"/);
  assert.match(html, /از استان شروع کنید/);
  assert.deepEqual(K.resolveCascaderPath(PLACES, ["isf", "kash", "zz"]).map((o) => o.label), ["اصفهان", "کاشان"]);
});

test("Cascader: ستون‌ها با صفحه‌کلید راست‌به‌چپ، جست‌وجو و Escape", async () => {
  const got = [];
  const { box, root } = await mount(h(K.Cascader, { label: "محل", options: PLACES, levelLabels: ["استان", "شهر", "منطقه"], onChange: (v, p) => got.push([v, p.length]) }));
  const input = box.querySelector("input[role=combobox]");
  await key(input, "ArrowDown");
  assert.equal(input.getAttribute("aria-expanded"), "true");
  assert.equal(box.querySelector(".k-cascader__column").getAttribute("aria-label"), "استان");
  await key(input, "ArrowLeft");
  await key(input, "ArrowLeft");
  assert.equal(box.querySelectorAll(".k-cascader__column").length, 3);
  await key(input, "ArrowDown");
  assert.match(input.getAttribute("aria-activedescendant"), /-2-2$/, "غیرفعال رد می‌شود");
  await key(input, "End");
  await key(input, "Home");
  await key(input, "ArrowRight");
  assert.match(input.getAttribute("aria-activedescendant"), /-1-0$/);
  await key(input, "ArrowLeft");
  await key(input, "Enter");
  assert.deepEqual(got.at(-1), [["teh", "teh-c", "d1"], 3]);
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.equal(input.value, "تهران / تهران / منطقهٔ ۱");
  await typeInto(input, "kashan");
  const res = box.querySelectorAll(".k-cascader__results [role=option]");
  assert.equal(res.length, 1);
  await key(input, "Enter");
  assert.deepEqual(got.at(-1), [["isf", "kash"], 2]);
  await typeInto(input, "منطقه");
  assert.equal(box.querySelectorAll(".k-cascader__results [role=option]").length, 3);
  await key(input, "Escape");
  await key(input, "Escape");
  await key(input, "Escape");
  assert.equal(got.at(-1)[0], null, "Escape روی فیلد بسته پاک می‌کند");
  await act(async () => root.unmount());
});

test("Cascader: زیرشاخهٔ async، زیرشاخهٔ خالی برگ است، خطا و changeOnSelect", async () => {
  const got = [];
  let fail = true;
  // بار اول تا release() تمام نمی‌شود تا «در حال بارگذاری» به سرعت ماشین بسته نباشد (با مکث ۵ms زیر بار گاهی زودتر تمام می‌شد)
  let release;
  const gate = new Promise((r) => { release = r; });
  const loadChildren = async (o) => {
    await gate;
    if (o.value === "b" && fail) throw new Error("x");
    return o.value === "a" ? [{ value: "a1", label: "الف ۱" }] : [];
  };
  const { box, root } = await mount(h(K.Cascader, { "aria-label": "شاخه", options: [{ value: "a", label: "الف" }, { value: "b", label: "ب" }], loadChildren, onChange: (v) => got.push(v) }));
  const input = box.querySelector("input");
  await key(input, "ArrowDown");
  await key(input, "ArrowLeft");
  assert.ok(box.querySelector(".k-cascader__column[aria-busy=true]"));
  release();
  await tick(20);
  assert.match(input.getAttribute("aria-activedescendant"), /-1-0$/);
  await key(input, "Enter");
  await tick(20);
  assert.deepEqual(got.at(-1), ["a", "a1"], "زیرشاخهٔ خالی = برگ؛ همان Enter انتخاب می‌کند");
  await key(input, "ArrowDown");
  await key(input, "ArrowRight");
  await key(input, "ArrowDown");
  await key(input, "ArrowLeft");
  await tick(20);
  assert.match(box.querySelector(".k-cascader__columns").textContent, /بارگذاری نشد/);
  fail = false;
  await act(async () => root.render(h(K.Cascader, { "aria-label": "شاخه", options: [{ value: "a", label: "الف", children: [{ value: "x", label: "ایکس" }] }], changeOnSelect: true, onChange: (v) => got.push(v) })));
  await key(input, "Escape");
  await key(input, "ArrowDown");
  await key(input, "Enter");
  assert.deepEqual(got.at(-1), ["a"], "changeOnSelect: والد با Enter انتخاب می‌شود");
  await act(async () => root.unmount());
});

// ---------- TreeSelect ----------

const UNITS = [
  { id: "sales", label: "فروش", children: [{ id: "east", label: "شرق" }, { id: "west", label: "غرب" }, { id: "north", label: "شمال", disabled: true }] },
  { id: "hr", label: "منابع انسانی" },
];

test("TreeSelect: توابع کمکی تیک و SSR", () => {
  const leaves = K.treeCheckedLeaves(UNITS, ["sales"]);
  assert.deepEqual([...leaves].sort(), ["east", "north", "west"]);
  assert.equal(K.treeCheckState(UNITS[0], new Set(["east"])), "mixed");
  assert.equal(K.treeCheckState(UNITS[0], new Set()), false);
  const all = new Set(["east", "west", "north"]);
  assert.deepEqual(K.treeCheckedValue(UNITS, all, "parent"), ["sales"]);
  assert.deepEqual(K.treeCheckedValue(UNITS, all, "child"), ["east", "west", "north"]);
  assert.deepEqual(K.treeCheckedValue(UNITS, all, "all"), ["sales", "east", "west", "north"]);
  const html = render(h(K.TreeSelect, { label: "واحد", items: UNITS, multiple: true, defaultValue: ["east", "hr"], name: "u" }));
  assert.match(html, /aria-haspopup="tree"/);
  assert.equal(html.match(/type="hidden" name="u"/g).length, 2);
  assert.match(html, /شرق/);
  const flat = K.flattenTree(UNITS, new Set(["sales"]));
  assert.deepEqual(flat.map((r) => r.node.id), ["sales", "east", "west", "north", "hr"]);
  assert.equal(K.findTreeNode(UNITS, "west").label, "غرب");
});

test("TreeSelect: تک‌انتخابی با صفحه‌کلید درخت", async () => {
  const got = [];
  const { box, root } = await mount(h(K.TreeSelect, { label: "واحد", items: UNITS, onChange: (v, nodes) => got.push([v, nodes.map((n) => n.label)]) }));
  const input = box.querySelector("input[role=combobox]");
  await key(input, "ArrowDown");
  const tree = box.querySelector("[role=tree]");
  assert.ok(tree);
  assert.equal(box.querySelectorAll("[role=treeitem]").length, 2);
  await key(input, "ArrowLeft");
  assert.equal(box.querySelector('[role=treeitem][aria-expanded="true"]').getAttribute("aria-level"), "1");
  await key(input, "ArrowLeft");
  assert.match(input.getAttribute("aria-activedescendant"), /east/);
  await key(input, "ArrowRight");
  assert.match(input.getAttribute("aria-activedescendant"), /sales/);
  await key(input, "End");
  await key(input, "Enter");
  assert.deepEqual(got.at(-1), ["hr", ["منابع انسانی"]]);
  assert.equal(input.value, "منابع انسانی");
  assert.equal(input.getAttribute("aria-expanded"), "false");
  await typeInto(input, "غرب");
  assert.deepEqual([...box.querySelectorAll("[role=treeitem]")].map((n) => n.textContent.includes("غرب") || n.textContent.includes("فروش")), [true, true]);
  assert.ok(box.querySelector("[role=treeitem] mark"));
  await act(async () => root.unmount());
});

test("TreeSelect: چندتایی با mixed، غیرفعال دست‌نخورده و Backspace", async () => {
  const got = [];
  const { box, root } = await mount(h(K.TreeSelect, { label: "واحد", items: UNITS, multiple: true, defaultExpanded: ["sales"], onChange: (v) => got.push(v) }));
  const input = box.querySelector("input");
  await key(input, "ArrowDown");
  assert.equal(box.querySelector("[role=tree]").getAttribute("aria-multiselectable"), "true");
  await key(input, "ArrowDown");
  await key(input, " ");
  assert.deepEqual(got.at(-1), ["east"]);
  const st = (label) => [...box.querySelectorAll("[role=treeitem]")].find((n) => n.querySelector(".k-tree__label")?.textContent === label).getAttribute("aria-checked");
  assert.equal(st("فروش"), "mixed");
  await key(input, "Home");
  await key(input, " ");
  assert.deepEqual([...got.at(-1)].sort(), ["east", "west"]);
  assert.equal(st("شمال"), "false");
  await key(input, " ");
  assert.deepEqual(got.at(-1), [], "همهٔ فعال‌ها تیک داشتند؛ برداشته شد");
  await key(input, " ");
  await act(async () => input.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Backspace", bubbles: true })));
  assert.equal(got.at(-1).length, 1);
  await act(async () => root.unmount());
});

test("TreeSelect: زیرشاخهٔ async", async () => {
  const got = [];
  const { box, root } = await mount(h(K.TreeSelect, { label: "پوشه", items: [{ id: "r", label: "ریشه" }], loadChildren: async (n) => [{ id: `${n.id}-1`, label: "زیر", isLeaf: true }], onChange: (v) => got.push(v) }));
  const input = box.querySelector("input");
  await key(input, "ArrowDown");
  assert.equal(box.querySelector("[role=treeitem]").getAttribute("aria-expanded"), "false");
  await key(input, "ArrowLeft");
  await tick(5);
  await key(input, "ArrowDown");
  await key(input, "Enter");
  assert.deepEqual(got, ["r-1"]);
  await act(async () => root.unmount());
});

// ---------- TransferList ----------

const ITEMS = [{ key: "a", label: "الف" }, { key: "b", label: "ب" }, { key: "c", label: "ج", disabled: true }, { key: "d", label: "د", description: "توضیح" }];

test("TransferList: SSR، شمارش و نام فرم", () => {
  const html = render(h(K.TransferList, { items: ITEMS, defaultValue: ["b"], name: "perm", "aria-label": "دسترسی", titles: ["همه", "انتخاب‌شده"] }));
  assert.match(html, /role="group" aria-label="دسترسی"/);
  assert.equal(html.match(/role="listbox"/g).length, 2);
  assert.equal(html.match(/type="hidden" name="perm"/g).length, 1);
  assert.match(html, /aria-multiselectable="true"/);
  assert.match(html, /توضیح/);
  assert.ok(!/role="group"/.test(render(h(K.TransferList, { items: ITEMS }))), "بدون aria-label نقش group نیست");
});

test("TransferList: صفحه‌کلید، بازهٔ Shift، Ctrl+A و جابه‌جایی", async () => {
  const got = [];
  const { box, root } = await mount(h(K.TransferList, { items: ITEMS, showMoveAll: true, onChange: (v, moved, dir) => got.push([v, moved, dir]) }));
  const src = () => box.querySelectorAll("[role=listbox]")[0];
  await act(async () => src().dispatchEvent(new win.FocusEvent("focus", { bubbles: false })));
  await act(async () => src().focus());
  assert.match(src().getAttribute("aria-activedescendant") ?? "", /-a$/);
  await key(src(), " ");
  await key(src(), "ArrowDown", { shiftKey: true });
  assert.equal(box.querySelectorAll('[aria-selected="true"]').length, 2, "Shift+پایین بازه می‌سازد");
  await key(src(), "Enter");
  assert.deepEqual(got.at(-1), [["a", "b"], ["a", "b"], "toTarget"]);
  await key(src(), "ش", { ctrlKey: true });
  assert.equal(box.querySelectorAll('[aria-selected="true"]').length, 1, "Ctrl+A غیرفعال را نمی‌گیرد");
  const buttons = box.querySelectorAll(".k-transfer__actions button");
  await click(buttons[1]);
  assert.deepEqual(got.at(-1)[0].sort(), ["a", "b", "d"]);
  await click(box.querySelectorAll(".k-transfer__actions button")[3]);
  assert.deepEqual(got.at(-1), [[], ["a", "b", "d"], "toSource"]);
  // جست‌وجو و انتخاب همه
  await typeInto(box.querySelector("input[type=search]"), "د");
  assert.equal(src().querySelectorAll("[role=option]").length, 1);
  await click(box.querySelector(".k-transfer__header input[type=checkbox]"));
  await act(async () => src().querySelector("[role=option]").dispatchEvent(new win.MouseEvent("dblclick", { bubbles: true })));
  assert.deepEqual(got.at(-1), [["d"], ["d"], "toTarget"]);
  await act(async () => root.unmount());
});

// ---------- FilterBuilder ----------

const FIELDS = [
  { name: "status", label: "وضعیت", type: "select", options: [{ value: "active", label: "فعال" }, { value: "off", label: "غیرفعال" }] },
  { name: "amount", label: "مبلغ", type: "money" },
  { name: "qty", label: "تعداد", type: "number" },
  { name: "name", label: "نام", type: "text" },
  { name: "date", label: "تاریخ", type: "date" },
];

test("FilterBuilder: SSR «وضعیت = فعال و مبلغ > ۱۰ میلیون»، خلاصه و JSON", () => {
  const value = { combinator: "and", rules: [{ id: "r1", field: "status", operator: "eq", value: "active" }, { id: "r2", field: "amount", operator: "gt", value: 10_000_000 }] };
  const html = render(h(K.FilterBuilder, { fields: FIELDS, value, onChange() {}, name: "q", symbols: true }));
  assert.match(html, /class="k-filter__summary"[^>]*>وضعیت = فعال و مبلغ &gt; ۱۰ میلیون تومان</);
  assert.match(html, /aria-describedby="[^"]+-summary"/);
  assert.equal(html.match(/data-rule="/g).length, 2);
  assert.match(html, /type="hidden" name="q" value="\{&quot;combinator&quot;:&quot;and&quot;/);
  assert.match(html, /aria-label="شرط ۱"/);
  assert.match(html, /۱۰٬۰۰۰٬۰۰۰/);
  const empty = render(h(K.FilterBuilder, { fields: FIELDS }));
  assert.match(empty, /هنوز شرطی نیست/);
  assert.match(empty, /بدون فیلتر/);
  assert.ok(render(h(K.FilterBuilder, { fields: FIELDS, showSummary: false })).indexOf("k-filter__summary") < 0);
  // matchFilter از همین بسته
  const rows = [{ status: "active", amount: 12e6 }, { status: "off", amount: 20e6 }];
  assert.equal(rows.filter((r) => K.matchFilter(r, value, FIELDS)).length, 1);
});

test("FilterBuilder: افزودن، فیلد، عملگر، مبلغ، تراشه، گروه، «یا» و حذف", async () => {
  const got = [];
  const { box, root } = await mount(h(K.FilterBuilder, { fields: FIELDS, onChange: (v) => got.push(v) }));
  const btn = (text) => [...box.querySelectorAll("button")].find((b) => b.textContent.includes(text));
  await click(btn("افزودن شرط"));
  assert.equal(box.querySelectorAll("[data-rule]").length, 1);
  assert.equal(document.activeElement, box.querySelector("[data-rule] .k-filter__field select"), "فوکوس به فیلد شرط تازه");
  await choose(box.querySelector(".k-filter__field select"), "amount");
  assert.equal(got.at(-1).rules[0].field, "amount");
  assert.equal(got.at(-1).rules[0].operator, "gt");
  const money = box.querySelector("[data-rule] .k-filter__value input");
  await typeInto(money, "۱۲۵۰۰۰۰۰");
  assert.equal(got.at(-1).rules[0].value, 12_500_000);
  assert.match(box.querySelector(".k-filter__summary").textContent, /مبلغ بیشتر از ۱۲٫۵ میلیون تومان/);
  await choose(box.querySelector(".k-filter__operator select"), "between");
  assert.deepEqual(got.at(-1).rules[0].value, [12_500_000, null]);
  assert.equal(box.querySelectorAll("[data-rule] .k-filter__value input").length, 2);
  await choose(box.querySelector(".k-filter__operator select"), "empty");
  assert.equal(box.querySelectorAll("[data-rule] .k-filter__value input").length, 0);
  // شرط دوم: وضعیت «یکی از» با تراشه
  await click(btn("افزودن شرط"));
  const r2 = () => box.querySelectorAll("[data-rule]")[1];
  await choose(r2().querySelector(".k-filter__operator select"), "in");
  const chip = [...r2().querySelectorAll(".k-chip")].find((c) => c.textContent.includes("غیرفعال"));
  await click(chip);
  assert.deepEqual(got.at(-1).rules[1].value, ["off"]);
  // «یا»
  const or = [...box.querySelectorAll(".k-filter__head input[type=radio]")].find((r) => r.value === "or");
  await click(or);
  assert.equal(got.at(-1).combinator, "or");
  // عدد
  await choose(r2().querySelector(".k-filter__field select"), "qty");
  await typeInto(r2().querySelector(".k-filter__value input"), "۱٬۵۰۰");
  assert.equal(got.at(-1).rules[1].value, 1500);
  // گروه تودرتو با متن
  await click(btn("افزودن گروه"));
  const inner = box.querySelector('.k-filter__group[data-depth="1"]');
  assert.equal(inner.getAttribute("aria-label"), "گروه ۱");
  await choose(inner.querySelector(".k-filter__field select"), "name");
  await typeInto(box.querySelector('.k-filter__group[data-depth="1"] .k-filter__value input'), "علی");
  assert.match(box.querySelector(".k-filter__summary").textContent, /نام شامل «علی»/);
  assert.equal(got.at(-1).rules.length, 3);
  // حذف
  await click(box.querySelector('.k-filter__group[data-depth="1"] .k-filter__actions button:last-child'));
  assert.equal(box.querySelector('.k-filter__group[data-depth="1"]'), null);
  await click(box.querySelector(".k-filter__remove"));
  assert.equal(box.querySelectorAll("[data-rule]").length, 1);
  assert.match(box.querySelector(".k-filter [aria-live]").textContent, /حذف شد/);
  await click(btn("پاک کردن"));
  assert.equal(box.querySelectorAll("[data-rule]").length, 0);
  assert.equal(got.at(-1).rules.length, 0);
  await act(async () => root.unmount());
});

test("FilterBuilder: مقدار خراب یا فیلدهای هنوز نرسیده صفحه را نمی‌اندازد", () => {
  for (const bad of [-1, Infinity, "متن", [], {}, { rules: 5 }, { rules: [null, 1, {}] }]) {
    for (const prop of ["value", "defaultValue"]) assert.match(render(h(K.FilterBuilder, { fields: FIELDS, [prop]: bad })), /k-filter__empty/);
  }
  const value = { combinator: "and", rules: [{ field: "amount", operator: "gt", value: 5 }] };
  assert.doesNotThrow(() => render(h(K.FilterBuilder, { fields: [], value })));
});
