import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

test("Toggle و ToggleGroup: aria-pressed، گروه و roving tabindex", () => {
  assert.match(render(h(K.Toggle, { "aria-label": "پررنگ" }, "ب")), /<button[^>]*type="button"[^>]*aria-pressed="false"/);
  assert.match(render(h(K.Toggle, { defaultPressed: true }, "ب")), /aria-pressed="true"/);
  const html = render(h(K.ToggleGroup, { type: "multiple", "aria-label": "قالب", defaultValue: ["i"] },
    h(K.Toggle, { value: "b" }, "ب"), h(K.Toggle, { value: "i" }, "ک"), h(K.Toggle, { value: "u" }, "ز")));
  assert.match(html, /role="group"[^>]*aria-label="قالب"/);
  const pressed = [...html.matchAll(/aria-pressed="(true|false)"/g)].map((m) => m[1]);
  assert.deepEqual(pressed, ["false", "true", "false"]);
  // roving tabindex پس از mount؛ بی JavaScript همهٔ دکمه‌ها در دسترس‌اند
  assert.doesNotMatch(html, /tabindex/);
  const single = render(h(K.ToggleGroup, { type: "single", "aria-label": "چینش", variant: "attached" }, h(K.Toggle, { value: "a" }, "الف"), h(K.Toggle, { value: "b" }, "ب")));
  assert.match(single, /k-toggle-group--attached/);
});

test("Toolbar و Menubar: نقش‌ها، جهت و منوی بسته", () => {
  const tb = render(h(K.Toolbar, { "aria-label": "ابزار" }, h("button", null, "الف"), h(K.ToolbarSeparator), h("button", null, "ب")));
  assert.match(tb, /role="toolbar" aria-orientation="horizontal"[^>]*aria-label="ابزار"/);
  assert.match(tb, /role="separator" aria-orientation="vertical"/, "جداکننده عمود بر نوار");
  assert.match(render(h(K.Toolbar, { "aria-label": "x", orientation: "vertical" }, h("button", null, "a"), h(K.ToolbarSeparator))), /role="separator" aria-orientation="horizontal"/);
  const mb = render(h(K.Menubar, { "aria-label": "منو", menus: [
    { label: "فایل", items: [{ label: "ذخیره", shortcut: "Ctrl+S" }, "separator", { label: "چاپ", disabled: true }] },
    { label: "نما", items: [{ label: "تیره", checked: true }] },
  ] }));
  assert.match(mb, /role="menubar" aria-label="منو"/);
  const triggers = [...mb.matchAll(/role="menuitem"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"/g)];
  assert.equal(triggers.length, 2);
  assert.deepEqual([...mb.matchAll(/tabindex="(-?\d)"/g)].map((m) => m[1]).slice(0, 2), ["0", "-1"]);
  assert.match(mb, /role="menu"[^>]*hidden=""/, "منوی بسته پنهان است");
  assert.match(mb, /aria-keyshortcuts="Ctrl\+S"/);
  assert.match(mb, /role="menuitemcheckbox"[^>]*aria-checked="true"|aria-checked="true"[^>]*role="menuitemcheckbox"/);
  assert.match(mb, /aria-disabled="true"/);
});

test("HoverCard: در سرور فقط فرزند، بدون کارت", () => {
  const html = render(h("p", null, h(K.HoverCard, { content: h("span", null, "کارت") }, h("a", { href: "#x" }, "عطیه"))));
  assert.match(html, /<a href="#x">عطیه<\/a>/);
  assert.doesNotMatch(html, /کارت|<div/, "کارت پس از mount ساخته می‌شود تا داخل <p> معتبر بماند");
});

test("Result: وضعیت‌ها، نقش اعلام، کد خطا و متن پیش‌فرض", () => {
  const ok = render(h(K.Result, { status: "payment-success", actions: h("button", null, "مشاهده") }));
  assert.match(ok, /role="status"/);
  assert.match(ok, /<h2[^>]*>پرداخت موفق<\/h2>/);
  assert.match(ok, /data-status="payment-success"/);
  assert.match(ok, /<button>مشاهده<\/button>/);
  const bad = render(h(K.Result, { status: "payment-failed" }));
  assert.match(bad, /role="alert"/);
  assert.match(bad, /۷۲ ساعت/);
  const nf = render(h(K.Result, { status: "404", headingLevel: 1 }));
  assert.match(nf, /<h1/);
  assert.match(nf, /aria-hidden="true">۴۰۴</);
  assert.match(nf, /k-sr-only">خطای ۴۰۴/);
  assert.doesNotMatch(render(h(K.Result, { status: "success", description: null })), /k-result__description/);
  assert.match(render(h(K.Result, { status: "info", title: "عنوان من", card: true, size: "sm" })), /k-result--card[^"]*k-result--sm|k-result--sm[^"]*k-result--card/);
});

test("TableOfContents: پیوند واقعی، سطح و aria-current اولیه", () => {
  const html = render(h(K.TableOfContents, { items: [{ id: "a", label: "معرفی" }, { id: "b", label: "نصب", level: 2 }] }));
  assert.match(html, /<nav[^>]*aria-label="در این صفحه"/);
  assert.match(html, /href="#a"/);
  assert.match(html, /data-level="2"/);
  assert.match(render(h(K.TableOfContents, { items: [{ id: "a", label: "x" }], title: null })), /^<nav/);
  assert.equal(render(h(K.TableOfContents, { items: [] })), "", "بی‌بخش چیزی نشان نمی‌دهد");
});

test("MentionInput: combobox روی textarea با برچسب و فهرست بسته", () => {
  const html = render(h(K.MentionInput, { label: "نظر", hint: "با @", options: [{ id: "u1", label: "عطیه" }] }));
  assert.match(html, /<textarea[^>]*role="combobox"/);
  assert.match(html, /aria-autocomplete="list"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /<label[^>]*for="([^"]+)"[^>]*>نظر/);
  assert.match(html, /aria-describedby="[^"]*-hint"/);
  assert.match(html, /aria-live="polite"/);
  assert.doesNotMatch(html, /role="option"/);
});

test("EmojiPicker: جستجو، دسته‌ها و دکمه با نام فارسی", () => {
  const html = render(h(K.EmojiPicker, { onSelect() {}, recentKey: false, inline: true }));
  assert.match(html, /type="search"/);
  assert.match(html, /aria-label="قلب قرمز"/);
  assert.match(html, /<h3[^>]*>[^<]*خوراکی/);
  const roving = [...html.matchAll(/class="k-emoji__cell"[^>]*tabindex="0"|tabindex="0"[^>]*class="k-emoji__cell"/g)];
  assert.equal(roving.length, 1, "فقط یک اموجی در ترتیب Tab");
  const few = render(h(K.EmojiPicker, { onSelect() {}, recentKey: false, categories: ["food"] }));
  assert.doesNotMatch(few, /قلب قرمز/);
  assert.match(few, /هندوانه/);
});

test("DateTimePicker: fieldset، legend، دو فیلد و مقدار پنهان ISO", () => {
  const html = render(h(K.DateTimePicker, { label: "زمان نوبت", name: "at", defaultValue: new Date(2026, 11, 15, 10, 30) }));
  assert.match(html, /<fieldset[^>]*class="k-datetime/);
  assert.match(html, /<legend[^>]*>زمان نوبت/);
  assert.match(html, />تاریخ<\/label>/);
  assert.match(html, />ساعت<\/label>/);
  assert.match(html, /value="۱۴۰۵\/۰۹\/۲۴"/);
  assert.match(html, /value="۱۰:۳۰"/);
  assert.match(html, /type="hidden" name="at" value="2026-12-15T10:30"\/>/, "ساعت محلی، مثل datetime-local");
  assert.match(html, /۲۴ آذر ۱۴۰۵/);
  const empty = render(h(K.DateTimePicker, { label: "x", name: "at", error: "لازم است" }));
  assert.match(empty, /type="hidden" name="at" value=""/);
  assert.match(empty, /k-hint--error/);
});

test("EventCalendar: شبکهٔ ماه شمسی، امروز، تعطیلی و رویدادها", () => {
  const now = new Date(2026, 11, 15, 9);
  const events = [
    { id: "a", title: "جلسه", start: new Date(2026, 11, 15, 10), end: new Date(2026, 11, 15, 11) },
    { id: "b", title: "سفر", start: new Date(2026, 11, 17), end: new Date(2026, 11, 19), allDay: true, tone: "info" },
    ...Array.from({ length: 4 }, (_, i) => ({ id: `x${i}`, title: `کار ${i}`, start: new Date(2026, 11, 16, 9 + i) })),
  ];
  const html = render(h(K.EventCalendar, { events, now, defaultDate: now, maxPerDay: 2 }));
  assert.match(html, /آذر ۱۴۰۵/);
  assert.match(html, /role="grid"/);
  assert.match(html, /aria-current="date"/);
  assert.match(html, /data-holiday/);
  assert.match(html, /جلسه/);
  assert.equal([...html.matchAll(/>سفر</g)].length, 3, "رویداد چندروزه در هر روز");
  assert.match(html, /data-tone="info"/);
  assert.match(html, /k-evcal__more"[^>]*aria-expanded="false">۲ رویداد دیگر/);
  // خانهٔ روز aria-label ندارد؛ تاریخ کامل در k-sr-only داخل خودش است (label-content-name-mismatch)
  assert.doesNotMatch(html, /role="gridcell"[^>]*aria-label=/);
  assert.match(html, /k-evcal__date"><span aria-hidden="true">[^<]+<\/span><span class="k-sr-only">[^<]*رویداد/);
  assert.match(html, /data-day="2026-12-15"[^>]*aria-current="date"/, "data-day تاریخ ISO است");
  const week = render(h(K.EventCalendar, { events, now, defaultDate: now, defaultView: "week", hours: [8, 12] }));
  assert.match(week, /k-evcal__wk/);
  assert.match(week, /۰۸:۰۰/);
  assert.doesNotMatch(week, /۱۲:۰۰<\/span>.*۱۳:۰۰/);
});

test("DiffViewer: یکپارچه و کنار هم، برچسب صفحه‌خوان و جمع شدن", () => {
  const before = Array.from({ length: 12 }, (_, i) => `line ${i}`).join("\n");
  const after = before.replace("line 6", "LINE 6");
  const html = render(h(K.DiffViewer, { before, after, title: "a.txt", context: 1 }));
  assert.match(html, /a\.txt/);
  assert.match(html, /data-kind="add"/);
  assert.match(html, /data-kind="del"/);
  assert.match(html, /k-sr-only">افزوده/);
  assert.match(html, /k-sr-only">حذف‌شده/);
  assert.match(html, /<button[^>]*>[^<]*۵ خط/, "خط‌های جمع‌شده با دکمه باز می‌شوند");
  const split = render(h(K.DiffViewer, { before, after, layout: "split" }));
  assert.match(split, /<caption/);
  assert.match(split, /data-layout="split"/);
  const same = render(h(K.DiffViewer, { before: "a", after: "a" }));
  assert.match(same, /دو متن یکسان‌اند/);
});

test("JsonViewer: درخت، انواع مقدار، عمق و خطای JSON", () => {
  const html = render(h(K.JsonViewer, { data: { name: "عطیه", n: 2, ok: true, none: null, list: [1, { deep: "x" }] }, defaultExpandDepth: 1, title: "پاسخ" }));
  assert.match(html, /role="tree"/);
  assert.match(html, /role="treeitem"[^>]*aria-expanded="true"/);
  assert.match(html, /k-json__string">&quot;عطیه&quot;/);
  assert.match(html, /k-json__number">2/);
  assert.match(html, /k-json__boolean">true/);
  assert.match(html, /k-json__null">null/);
  assert.match(html, /aria-expanded="false"/, "عمق ۲ بسته است");
  assert.doesNotMatch(html, /deep/);
  assert.equal([...html.matchAll(/tabindex="0"/g)].length, 1, "roving tabindex");
  const bad = render(h(K.JsonViewer, { json: "{ bad" }));
  assert.match(bad, /role="alert"/);
  assert.doesNotMatch(bad, /role="tree"/);
  const long = render(h(K.JsonViewer, { data: { s: "x".repeat(300) }, maxStringLength: 20 }));
  assert.match(long, /…/);
});
