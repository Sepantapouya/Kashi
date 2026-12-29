// قابلیت‌هایی که هفت کامپوننت پرکاربرد کم داشتند (docs-plan/roadmap.md، اولویت ۲)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import * as K from "../dist/index.js";

const render = (C, p, ...c) => renderToString(h(C, p, ...c)).replaceAll("<!-- -->", "");
const en = (C, p) => renderToString(h(K.KashiProvider, { locale: "en" }, h(C, p))).replaceAll("<!-- -->", "");

test("Badge: count و max", () => {
  const n = (p) => render(K.Badge, p).match(/k-badge__count">([^<]*)/)?.[1];
  assert.equal(n({ count: 99 }), "۹۹");
  assert.equal(n({ count: 100 }), "۹۹+");
  assert.equal(n({ count: 1000, max: 999 }), "۹۹۹+");
  assert.equal(n({ count: 0 }), "۰");
  assert.equal(n({ count: NaN }), "۰");
  assert.equal(n({}), undefined);
  assert.match(en(K.Badge, { count: 120 }), />99\+</);
});

test("Avatar: بدون نام و تصویر آیکون دارد و نام دسترس‌پذیر", () => {
  for (const p of [{}, { name: "" }, { name: "  " }, { name: null }]) assert.match(render(K.Avatar, p), /aria-label="کاربر".*k-avatar__icon/s);
  assert.match(render(K.Avatar, { status: "online" }), /aria-label="کاربر، آنلاین"/);
  assert.match(en(K.Avatar, {}), /aria-label="User"/);
  assert.match(render(K.Avatar, { icon: "★" }), /k-avatar__icon[^>]*>★/);
  assert.doesNotMatch(render(K.Avatar, { name: "مریم" }), /k-avatar__icon/);
});

test("Card: disabled", () => {
  assert.match(render(K.Card, { disabled: true }), /aria-disabled="true"/);
  assert.doesNotMatch(render(K.Card, {}), /aria-disabled/);
});

test("Popover: defaultOpen، offset و modal", () => {
  const p = render(K.Popover, { trigger: h("button"), defaultOpen: true, offset: 20, modal: true, title: "x" }, "y");
  assert.match(p, /aria-expanded="true"/);
  assert.match(p, /aria-modal="true"/);
  assert.match(p, /--k-popover-offset:20px/);
  assert.doesNotMatch(p, /hidden=""/);
  assert.match(render(K.Popover, { trigger: h("button") }, "y"), /hidden=""/);
});

test("SegmentedControl: multiple چک‌باکس است و پیش‌فرض خالی", () => {
  const options = [{ value: "a", label: "الف" }, { value: "b", label: "ب" }];
  const m = render(K.SegmentedControl, { multiple: true, options, "aria-label": "x", readOnly: true });
  assert.match(m, /role="group"/);
  assert.equal(m.match(/type="checkbox"/g).length, 2);
  assert.doesNotMatch(m, /checked=""|aria-readonly/);
  assert.equal(render(K.SegmentedControl, { multiple: true, options, defaultValue: ["a", "b"] }).match(/checked=""/g).length, 2);
  assert.match(render(K.SegmentedControl, { options }), /role="radiogroup"/);
});

test("TreeView: checkable نیمه‌تیک والد، بدون aria-selected", () => {
  const items = [{ id: "p", label: "والد", children: [{ id: "a", label: "الف" }, { id: "b", label: "ب" }] }];
  const t = (checked) => render(K.TreeView, { checkable: true, items, checked }).match(/aria-checked="(\w+)"/)[1];
  assert.equal(t([]), "false");
  assert.equal(t(["a"]), "mixed");
  assert.equal(t(["a", "b"]), "true");
  assert.equal(t(["p"]), "true", "شناسهٔ والد یعنی همهٔ برگ‌ها");
  assert.doesNotMatch(render(K.TreeView, { checkable: true, items }), /aria-selected/);
  assert.doesNotMatch(render(K.TreeView, { items }), /aria-checked/);
  const lazy = render(K.TreeView, { items: [{ id: "x", label: "ایکس" }, { id: "y", label: "ایگرگ", isLeaf: true }], loadChildren: async () => [] });
  assert.equal(lazy.match(/aria-expanded="false"/g).length, 1);
});

test("Splitter: بسته با اندازهٔ لبه، فقط با collapsible", () => {
  const s = (p) => render(K.Splitter, p, h("i"), h("b"));
  assert.match(s({ collapsible: true, size: 0 }), /data-collapsed="start"/);
  assert.match(s({ collapsible: "end", size: 100 }), /aria-valuemax="100".*data-collapsed="end"/s);
  assert.doesNotMatch(s({ size: 0 }), /data-collapsed/);
});
