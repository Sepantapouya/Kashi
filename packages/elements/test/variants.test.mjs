// حالت‌های تازهٔ ۲٫۴۱ در وب کامپوننت‌ها
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const listen = (el, name) => { const got = []; el.addEventListener(name, (e) => got.push(e.detail)); return got; };
const wait = () => new Promise((r) => setTimeout(r, 5));
const has = async (html, sel) => { const el = mount(html); await wait(); assert.ok(el.parentElement.querySelector(sel), `${html} → ${sel}`); };

test("هر ویژگی به کلاس یا نشانهٔ خودش می‌رسد", async () => {
  await has('<kashi-accordion variant="outlined" indicator="plus"><div data-title="س">ج</div></kashi-accordion>', ".k-accordion--outlined.k-accordion--plus");
  await has('<kashi-skeleton lines="2" animation="pulse"></kashi-skeleton>', ".k-skeleton--pulse");
  await has('<kashi-card selected loading orientation="horizontal">x</kashi-card>', '.k-card--horizontal[data-selected][aria-busy="true"]');
  await has('<kashi-badge pulse>آنلاین</kashi-badge>', ".k-badge__dot--pulse");
  await has('<kashi-divider variant="star"></kashi-divider>', ".k-divider__star");
  await has('<kashi-stat-card label="ف" value="۱" variant="tinted" size="sm"></kashi-stat-card>', ".k-stat--tinted.k-stat--sm");
  await has('<kashi-progress value="3" max="5" segments="5" striped></kashi-progress>', ".k-progress--segments.k-progress--striped");
  await has('<kashi-pagination variant="simple" page="3" total="12"></kashi-pagination>', ".k-pagination--simple .k-pagination__of");
  await has('<kashi-switch label="س" icons loading></kashi-switch>', '.k-switch--icons[aria-busy="true"]');
  await has('<kashi-checkbox label="چ" variant="card"></kashi-checkbox>', ".k-check--card");
  await has('<kashi-countdown seconds="30" warn-at="60"></kashi-countdown>', "[data-urgent]");
});

test("ویژگی بعد از ساخت هم عوض می‌شود", () => {
  const el = mount("<kashi-card>x</kashi-card>");
  el.setAttribute("selected", "");
  assert.ok(el.querySelector("[data-selected]"));
  el.removeAttribute("selected");
  assert.ok(!el.querySelector("[data-selected]"));
});

test("kashi-stepper: clickable رویداد می‌فرستد؛ خطا و اختیاری", () => {
  const el = mount('<kashi-stepper current="2" clickable><li>حساب</li><li data-error>مدارک</li><li>پرداخت</li><li data-optional>کد</li></kashi-stepper>'), got = listen(el, "kashi-step");
  const steps = el.querySelectorAll(".k-steps__step");
  assert.equal(steps.length, 4);
  const buttons = el.querySelectorAll("button");
  assert.equal(buttons.length, 2);
  buttons[1].click();
  assert.deepEqual(got, [{ index: 1 }]);
  assert.ok(steps[1].hasAttribute("data-error"));
  assert.match(steps[3].textContent, /اختیاری/);
});

test("kashi-tabs: بستن با ضربدر و Delete، لغوپذیر و با فوکوس درست", () => {
  const el = mount('<kashi-tabs><section data-tab="الف" data-value="a" data-closable>۱</section><section data-tab="ب" data-value="b" data-count="3" data-closable>۲</section><section data-tab="پ" data-value="c">۳</section></kashi-tabs>');
  const got = listen(el, "kashi-close"), tabs = () => [...el.querySelectorAll('[role="tab"]')];
  assert.equal(tabs()[1].querySelector(".k-tabs__count").textContent, "۳");
  const stop = (e) => e.preventDefault();
  el.addEventListener("kashi-close", stop);
  tabs()[0].querySelector(".k-tabs__close").dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.equal(tabs().length, 3, "لغو شد");
  el.removeEventListener("kashi-close", stop);
  tabs()[0].focus();
  tabs()[0].dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true, cancelable: true }));
  assert.equal(tabs().length, 2);
  assert.equal(document.activeElement, tabs()[0]);
  assert.equal(tabs()[0].getAttribute("aria-selected"), "true");
  tabs()[1].focus();
  tabs()[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true, cancelable: true }));
  assert.equal(tabs().length, 2, "زبانهٔ بدون closable می‌ماند");
  assert.deepEqual(got, [{ value: "a" }, { value: "a" }]);
});

test("kashi-rating: clearable", () => {
  const el = mount('<kashi-rating value="3" label="علاقه" icon="heart" clearable></kashi-rating>'), got = listen(el, "kashi-change");
  assert.ok(el.querySelector(".k-rating--heart"));
  el.querySelectorAll("input")[2].click();
  assert.equal(got.at(-1).value, 0);
});

test("kashi-switch: هنگام ذخیره عوض نمی‌شود", () => {
  const el = mount('<kashi-switch label="ذخیره" loading></kashi-switch>');
  el.querySelector("input").click();
  assert.equal(el.querySelector("input").checked, false);
});

test("kashi-chat-composer: پیشنهادها", () => {
  const el = mount(`<kashi-chat-composer variant="line" suggestions='["سفارشم کجاست؟","<b>x</b>"]'></kashi-chat-composer>`), got = listen(el, "kashi-send");
  const ideas = () => el.querySelectorAll(".k-composer__idea");
  assert.equal(ideas().length, 2);
  assert.equal(el.querySelector(".k-composer__idea b"), null, "HTML اجرا نمی‌شود");
  ideas()[0].click();
  assert.deepEqual(got, [{ text: "سفارشم کجاست؟", files: [] }]);
  el.setAttribute("streaming", "");
  assert.equal(ideas().length, 0);
});

test("kashi-typing-indicator: گلیچ فقط با درخواست", async () => {
  await has('<kashi-typing-indicator variant="glitch"></kashi-typing-indicator>', '.k-glitch[aria-hidden="true"]');
  await has('<kashi-typing-indicator variant="dots"></kashi-typing-indicator>', ".k-typing__dots");
  assert.equal(mount("<kashi-typing-indicator></kashi-typing-indicator>").querySelector(".k-glitch"), null);
});
