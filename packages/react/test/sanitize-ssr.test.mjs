// پاک‌سازی HTML در سرور (بدون document)؛ جدا از تست‌های DOM تا شاخهٔ سرور واقعاً اجرا شود
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

assert.equal(typeof document, "undefined");

test("sanitizeRichText در سرور: تکه‌های کنار برچسب حذف‌شده برچسب تازه نمی‌سازند (XSS)", () => {
  const out = K.sanitizeRichText("<<img>img src=x onerror=alert(1)>");
  assert.doesNotMatch(out, /<img/i);
  assert.equal(out, "&lt;img src=x onerror=alert(1)&gt;");
  assert.doesNotMatch(K.sanitizeRichText("<svg><<svg>script>alert(1)</script>"), /<script/i);
  assert.equal(K.sanitizeRichText('<a href="https://ok" title="x>y">t</a>'), '<a href="https://ok" rel="noopener noreferrer nofollow">t</a>');
  assert.equal(K.sanitizeRichText('<p dir="rtl" onclick="x">سلام <b>دنیا</b><br/>۲ &lt; ۳</p>'), '<p dir="rtl">سلام <b>دنیا</b><br>۲ &lt; ۳</p>');
  assert.equal(K.sanitizeRichText('<a href="javascript:alert(1)">x</a>'), "<a>x</a>");
  // ویرایشگر همان خروجی را در HTML سرور می‌گذارد
  assert.doesNotMatch(render(h(K.RichTextEditor, { label: "متن", defaultValue: "<<img>img src=x onerror=alert(1)>" })), /<img/i);
});

test("highlight: برجسته روی همان کلمه، حتی با اعراب در متن", () => {
  assert.equal(render(h("span", null, K.highlight("مُحَمَّد رضا", "رضا"))), "<span>مُحَمَّد <mark>رضا</mark></span>");
  assert.equal(render(h("span", null, K.highlight("می‌خواهم", "میخوا"))), "<span><mark>می‌خوا</mark>هم</span>");
});

test("Countdown: تاریخ نامعتبر «NaN» نشان نمی‌دهد", () => {
  assert.doesNotMatch(render(h(K.Countdown, { to: new Date("") })), /NaN/);
});
