// رابط دستیار هوش مصنوعی و فروشگاه، و انتخاب‌گر ساعت در ساعت کاری
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";

const listen = (el, name) => { const got = []; el.addEventListener(name, (e) => got.push(e.detail)); return got; };
const wait = (ms = 5) => new Promise((r) => setTimeout(r, ms));
const store = new Map();
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });

test("kashi-business-hours: ساعت از روی صفحهٔ ساعت انتخاب می‌شود", () => {
  const el = mount("<kashi-business-hours></kashi-business-hours>"), got = listen(el, "kashi-change");
  const toggles = [...el.querySelectorAll(".k-datepicker__toggle")];
  assert.equal(new Set(toggles.map((b) => b.getAttribute("aria-label"))).size, 12);
  toggles[0].click();
  assert.ok(!el.querySelector("[data-now]"));
  el.querySelector("kashi-time-clock").value = "10:30";
  const confirm = el.querySelector("[data-confirm]");
  confirm.disabled = false;
  confirm.click();
  assert.equal(got.length, 1, "رویداد انتخاب‌گر ساعت بیرون نمی‌آید");
  assert.equal(got[0].value[0].ranges[0].from, "10:30");
  assert.ok(document.activeElement === toggles[0], "فوکوس");
});

test("kashi-reasoning: پیروی از thinking، انتخاب کاربر و متن آزاد", () => {
  const el = mount(`<kashi-reasoning thinking steps='[{"title":"خواندن"},{"title":"نوشتن","status":"running"}]'>کمی فکر</kashi-reasoning>`), got = listen(el, "kashi-toggle");
  const b = el.querySelector("button"), body = el.querySelector(".k-reasoning__body");
  assert.equal(body.hidden, false);
  assert.equal(el.querySelector(".k-reasoning__text").textContent, "کمی فکر");
  el.removeAttribute("thinking");
  el.setAttribute("seconds", "6");
  assert.equal(body.hidden, true);
  assert.match(b.textContent, /۶ ثانیه فکر کرد/);
  assert.equal(el.querySelector('[role="status"]').textContent, "فکر کردن تمام شد");
  b.click();
  assert.equal(body.hidden, false);
  assert.deepEqual(got, [{ open: true }]);
  el.steps = [{ title: "<b>خام</b>" }];
  assert.ok(!el.querySelector("li b"), "متن فرار داده می‌شود");
});

test("kashi-sources و kashi-citation: نشانی ناامن و دکمهٔ بیشتر", () => {
  const el = mount("<kashi-sources id-prefix=s></kashi-sources>");
  el.items = [{ title: "بد", url: "java\nscript:alert(1)" }, ...[2, 3, 4, 5, 6].map((n) => ({ title: `م${n}`, url: `https://www.s${n}.ir/a` }))];
  assert.equal(el.querySelectorAll("li").length, 4);
  assert.ok(!el.querySelector("li:first-child a"));
  assert.equal(el.querySelector(".k-sources__site").textContent, "s2.ir");
  el.querySelector(".k-sources__more").click();
  assert.equal(el.querySelectorAll("li").length, 6);
  assert.ok(document.activeElement === el.querySelector(".k-sources__more"), "فوکوس");
  const c = mount('<kashi-citation index="2" heading="راهنما" url="https://a.ir"></kashi-citation>');
  assert.equal(c.querySelector("a").getAttribute("aria-label"), "منبع ۲: راهنما");
  assert.ok(mount('<kashi-citation index="2" url="javascript:x"></kashi-citation>').querySelector("button.k-cite"));
});

test("kashi-tool-call: شیء، باز شدن و دکمه‌ها", () => {
  const el = mount('<kashi-tool-call name="جستجو" seconds="1.2"></kashi-tool-call>'), got = listen(el, "kashi-toggle"), again = listen(el, "kashi-retry");
  assert.ok(!el.querySelector("button"));
  el.input = { id: 1 };
  el.output = "پیدا شد";
  el.querySelector("button").click();
  assert.deepEqual([...el.querySelectorAll("pre")].map((p) => p.dir), ["ltr", "auto"]);
  assert.deepEqual(got, [{ open: true }]);
  el.setAttribute("status", "error");
  el.setAttribute("error", "قطع شد");
  el.setAttribute("retry", "");
  assert.match(el.querySelector('[role="alert"]').textContent, /قطع/);
  el.querySelector('[data-act="retry"]').click();
  assert.equal(again.length, 1);
});

test("kashi-approval-card: رویداد، Promise ناموفق و نتیجه", async () => {
  const el = mount(`<kashi-approval-card heading="ارسال" rememberable details='[["گیرنده","سارا"]]'><p>متن نامه</p></kashi-approval-card>`), got = listen(el, "kashi-approve");
  assert.equal(el.querySelector("dd").textContent, "سارا");
  assert.equal(el.querySelector(".k-approval__body p").textContent, "متن نامه");
  el.querySelector("input").checked = true;
  el.onApprove = async () => { throw new Error(); };
  el.querySelector('[data-answer="approve"]').click();
  await wait();
  assert.ok(el.querySelector('[role="alert"]'));
  assert.equal(el.querySelector("input").checked, true);
  el.onApprove = null;
  el.querySelector('[data-answer="approve"]').click();
  await wait();
  assert.deepEqual(got, [{ remember: true }, { remember: true }]);
  assert.ok(document.activeElement === el.querySelector(".k-approval__result"), "فوکوس");
  assert.equal(mount('<kashi-approval-card tone="danger" rememberable></kashi-approval-card>').querySelector("input"), null);
});

test("kashi-message-feedback: فرم، خطا و ارسال", async () => {
  const el = mount("<kashi-message-feedback></kashi-message-feedback>"), votes = listen(el, "kashi-change"), sent = listen(el, "kashi-submit");
  el.querySelector('[data-vote="down"]').click();
  assert.ok(document.activeElement === el.querySelector(".k-feedback__why"), "فوکوس");
  const submit = () => el.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  assert.equal(el.querySelector('[type="submit"]').disabled, true);
  submit();
  assert.equal(sent.length, 0);
  type(el.querySelector("textarea"), "کوتاه بود");
  el.onSubmit = async () => { throw new Error(); };
  submit(); await wait();
  assert.equal(el.querySelector("textarea").value, "کوتاه بود");
  el.onSubmit = null;
  submit(); await wait();
  assert.equal(sent.at(-1).comment, "کوتاه بود");
  assert.ok(!el.querySelector("form"));
  assert.match(el.querySelector('[role="status"]').textContent, /ممنون/);
  assert.deepEqual(votes, [{ value: "down" }]);
  assert.equal(el.value, "down");
  const q = mount("<kashi-message-feedback quick></kashi-message-feedback>");
  q.querySelector('[data-vote="down"]').click();
  assert.ok(!q.querySelector("form"));
});

test("kashi-product-card: تخفیف، ناموجود، سبد و علاقه‌مندی", async () => {
  const el = mount('<kashi-product-card heading="قوری" href="/p" price="750000" old-price="1000000" addable favoritable></kashi-product-card>'), add = listen(el, "kashi-add"), fav = listen(el, "kashi-favorite");
  assert.match(el.querySelector(".k-product__off").textContent, /۲۵٪/);
  el.querySelector(".k-product__add").focus();
  el.onAdd = async () => { throw new Error(); };
  el.querySelector(".k-product__add").click(); await wait();
  assert.ok(el.querySelector('[role="alert"]'));
  el.onAdd = async () => {};
  el.querySelector(".k-product__add").click(); await wait();
  assert.match(el.querySelector('[role="status"]').textContent, /به سبد اضافه شد/);
  assert.ok(document.activeElement === el.querySelector(".k-product__add"), "فوکوس");
  assert.equal(add.length, 2);
  el.querySelector(".k-product__heart").click();
  assert.deepEqual(fav, [{ favorite: true }]);
  assert.ok(el.hasAttribute("favorite"));
  el.setAttribute("stock", "0");
  assert.ok(!el.querySelector(".k-product__add"));
  el.removeAttribute("price");
  assert.match(el.textContent, /تماس بگیرید/);
  el.remove();
});

test("kashi-pricing-card، kashi-testimonial و kashi-site-footer", () => {
  const p = mount(`<kashi-pricing-card heading="پایه" price="0" features='["الف",{"text":"ب","included":false}]'></kashi-pricing-card>`), got = listen(p, "kashi-select");
  assert.match(p.textContent, /رایگان/);
  assert.ok(p.querySelectorAll("li")[1].hasAttribute("data-off"));
  p.querySelector("button").click();
  assert.deepEqual(got, [{ name: "پایه" }]);
  p.setAttribute("current", "");
  assert.equal(p.querySelector("button").disabled, true);
  const t = mount('<kashi-testimonial name="سارا" job="مدیر" rating="5"><b slot="logo">نشان</b>خیلی خوب بود</kashi-testimonial>');
  assert.equal(t.querySelector("blockquote p").textContent, "خیلی خوب بود");
  assert.equal(t.querySelector(".k-testimonial__logo b").textContent, "نشان");
  const f = mount(`<kashi-site-footer phone="021-12" copyright="۱۴۰۵"><b slot="brand">کاشی</b><a slot="social" href="#" aria-label="بله">ب</a></kashi-site-footer>`);
  f.columns = [{ title: "فروشگاه", links: [{ label: "سبد", href: "/c" }] }];
  assert.equal(f.querySelector("nav a").getAttribute("href"), "/c");
  assert.equal(f.querySelector(".k-footer__social li a").textContent, "ب");
  assert.equal(f.querySelector(".k-footer__trust").hidden, true);
  assert.equal(f.querySelector('a[href="tel:02112"]').textContent, "۰۲۱-۱۲");
});

test("kashi-announcement-bar: پیام‌ها، بستن ماندگار و پایان مهلت", () => {
  const html = '<kashi-announcement-bar storage-key="a"><span>الف</span><span>ب</span><a slot="action" href="#">دیدن</a></kashi-announcement-bar>';
  const el = mount(html), got = listen(el, "kashi-close"), now = () => [...el.querySelectorAll(".k-announce__item")].filter((d) => !d.hidden).map((d) => d.textContent).join();
  assert.equal(now(), "الف");
  el.querySelector('[data-act="next"]').click();
  assert.equal(now(), "ب");
  assert.equal(el.querySelector(".k-announce__action a").textContent, "دیدن");
  el.querySelector('[data-act="close"]').click();
  assert.equal(got.length, 1);
  assert.equal(el.hidden, true);
  assert.equal(mount(html).hidden, true);
  assert.equal(mount('<kashi-announcement-bar>ارسال <b>رایگان</b> تا جمعه</kashi-announcement-bar>').querySelectorAll(".k-announce__item").length, 1);
  assert.equal(mount(`<kashi-announcement-bar until="${new Date(Date.now() - 1e3).toISOString()}">x</kashi-announcement-bar>`).hidden, true);
  assert.equal(mount('<kashi-announcement-bar dismissible="false">x</kashi-announcement-bar>').querySelector('[data-act="close"]'), null);
});
