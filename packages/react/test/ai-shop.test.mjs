// رابط دستیار هوش مصنوعی، فروشگاه و معرفی، و انتخاب‌گر ساعت در ساعت کاری
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "HTMLSelectElement", "Node", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "MutationObserver", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "ResizeObserver", "matchMedia", "localStorage", "innerWidth", "innerHeight"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : typeof win[k] === "function" && /^[a-z]/.test(k) ? win[k].bind(win) : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
globalThis.CSS ??= { escape: (s) => s };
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
const wait = (ms = 20) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
/** مقدار تازه مثل تایپ یا انتخاب کاربر؛ setter بومی تا React تغییر را ببیند */
const set = (el, v, type = "input") => act(async () => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, v);
  el.dispatchEvent(new win.Event(type, { bubbles: true }));
});
const button = (box, text) => [...box.querySelectorAll("button")].find((b) => b.textContent.includes(text));


const done = async (root) => act(async () => root.unmount());

test("BusinessHours: هر ساعت دکمهٔ انتخاب با نام یکتا دارد و «تأیید» بازه را عوض می‌کند", async () => {
  let week;
  const { box, root } = await mount(h(K.BusinessHours, { onChange: (w) => { week = w; } }));
  const toggles = [...box.querySelectorAll(".k-datepicker__toggle")], names = toggles.map((b) => b.getAttribute("aria-label"));
  assert.equal(toggles.length, 12);
  assert.equal(new Set(names).size, 12, "نام دکمه‌ها تکراری نیست");
  assert.match(names[0], /شنبه.*از.*۰۹:۰۰/);
  await click(toggles[0]);
  const pop = box.querySelector(".k-timepicker__popover");
  assert.ok(pop);
  assert.ok(!pop.querySelector(".k-btn--link"), "«اکنون» برای ساعت کاری بی‌معنی است");
  const dial = pop.querySelector('[role="slider"], [role="spinbutton"], .k-clock__dial');
  dial.focus();
  await key(dial, "ArrowUp");
  assert.equal(week, undefined, "تا تأیید، پیش‌نویس است");
  // Safari: کلیک روی دکمه فوکوس را به نزدیک‌ترین والد فوکوس‌پذیر (مثل main) می‌دهد؛ پنجره نباید پیش از کلیک بسته شود
  const blur = async (to) => act(async () => { dial.dispatchEvent(new win.FocusEvent("focusout", { bubbles: true, relatedTarget: to })); });
  await blur(document.body);
  assert.ok(box.querySelector(".k-timepicker__popover"), "با رفتن فوکوس به والد باز می‌ماند");
  await click(pop.querySelector(".k-btn--primary"));
  assert.equal(week[0].ranges[0].from, "10:00");
  assert.equal(week[1].ranges[0].from, "09:00");
  assert.ok(!box.querySelector(".k-timepicker__popover"));
  await done(root);
});

test("Reasoning: هنگام فکر کردن باز است، بعد جمع می‌شود و انتخاب کاربر می‌ماند", async () => {
  const steps = [{ title: "خواندن سفارش" }, { title: "محاسبهٔ هزینه", status: "running", detail: "تعرفهٔ پست" }];
  const { box, root } = await mount(h(K.Reasoning, { steps, thinking: true }));
  const toggle = () => box.querySelector(".k-reasoning__toggle");
  assert.equal(toggle().getAttribute("aria-expanded"), "true");
  assert.match(toggle().textContent, /در حال فکر کردن/);
  assert.match(box.querySelectorAll("li")[1].textContent, /در حال انجام/);
  assert.equal(box.querySelector('[role="status"]').textContent, "", "محتوای اولیه اعلام نمی‌شود");
  await act(async () => root.render(h(K.Reasoning, { steps, thinking: false, seconds: 72 })));
  assert.equal(toggle().getAttribute("aria-expanded"), "false");
  assert.match(toggle().textContent, /۱ دقیقه و ۱۲ ثانیه فکر کرد/);
  assert.equal(box.querySelector('[role="status"]').textContent, "فکر کردن تمام شد");
  await click(toggle());
  assert.equal(box.querySelectorAll("li").length, 2);
  await act(async () => root.render(h(K.Reasoning, { steps, thinking: true })));
  await act(async () => root.render(h(K.Reasoning, { steps, thinking: false })));
  assert.equal(toggle().getAttribute("aria-expanded"), "true", "کاربر بازش کرده است");
  await done(root);
  assert.match(render(h(K.Reasoning, {})), /disabled/);
});

const SOURCES = [{ title: "راهنمای بازگشت کالا", url: "https://www.shop.ir/returns", snippet: "تا ۷ روز" }, { title: "بد", url: "javascript:alert(1)" }, ...[3, 4, 5, 6].map((n) => ({ title: `منبع ${n}`, url: `https://s${n}.ir` }))];
test("Sources و Citation: نشانی ناامن پیوند نمی‌شود، بقیه پشت دکمه", async () => {
  const { box, root } = await mount(h(K.Sources, { items: SOURCES, idPrefix: "s" }));
  assert.equal(box.querySelectorAll("li").length, 4);
  assert.equal(box.querySelector(".k-sources__site").textContent, "shop.ir");
  assert.equal(box.querySelector("a").rel, "noopener noreferrer nofollow");
  assert.ok(!box.querySelectorAll("li")[1].querySelector("a"));
  assert.doesNotMatch(box.innerHTML, /javascript:/);
  assert.equal(box.querySelector("li").id, "s-1");
  await click(button(box, "۲ منبع دیگر"));
  assert.equal(box.querySelectorAll("li").length, 6);
  await click(button(box, "نمایش کمتر"));
  assert.equal(box.querySelectorAll("li").length, 4);
  await done(root);
  assert.equal((render(h(K.Sources, { items: SOURCES.slice(0, 5) })).match(/<li/g)).length, 5, "دکمه برای یک منبع نمی‌آید");
  assert.equal(render(h(K.Sources, { items: null })), "");
  assert.match(render(h(K.Citation, { index: 1, source: SOURCES[0] })), /<a[^>]*aria-label="منبع ۱: راهنمای بازگشت کالا"/);
  assert.match(render(h(K.Citation, { index: 2, source: SOURCES[1] })), /<button/);
  assert.match(render(h(K.Citation, { index: 1, source: SOURCES[0], href: "#s-1" })), /href="#s-1"/);
});

test("ToolCall: ورودی و نتیجه با باز کردن، خطا همیشه پیدا", async () => {
  let again = 0;
  const loop = {}; loop.self = loop;
  const { box, root } = await mount(h(K.ToolCall, { name: "جستجوی سفارش", tool: "find_order", input: { id: 12 }, output: "ارسال شد", seconds: 1.24 }));
  assert.match(box.textContent, /۱٫۲ ثانیه/);
  assert.ok(!box.querySelector("pre"));
  await click(box.querySelector(".k-tool__head"));
  const [input, output] = box.querySelectorAll("pre");
  assert.equal(JSON.parse(input.textContent).id, 12);
  assert.equal(input.dir, "ltr");
  assert.equal(output.dir, "auto");
  assert.equal(output.tabIndex, 0);
  await act(async () => root.render(h(K.ToolCall, { name: "پرداخت", status: "error", error: "درگاه جواب نداد", onRetry: () => again++ })));
  assert.match(box.querySelector('[role="alert"]').textContent, /درگاه/);
  await click(button(box, "اجرای دوباره"));
  assert.equal(again, 1);
  await done(root);
  assert.match(render(h(K.ToolCall, { name: "الف", input: loop, defaultOpen: true })), /object Object/);
  assert.match(render(h(K.ToolCall, { name: "الف", output: h("b", null, "جدول"), defaultOpen: true })), /<b>جدول<\/b>/);
  assert.match(render(h(K.ToolCall, { name: "الف", status: "running", onCancel() {} })), /توقف/);
});

test("ApprovalCard: نتیجه جای دکمه‌ها می‌نشیند و فوکوس می‌گیرد؛ خطا کارت را برمی‌گرداند", async () => {
  const calls = [];
  let fail = true;
  const props = { title: "ارسال ایمیل", details: [["گیرنده", "سارا"]], rememberable: true, onApprove: async (r) => { calls.push(r); if (fail) throw new Error("500"); } };
  const { box, root } = await mount(h(K.ApprovalCard, props));
  await click(box.querySelector("input"));
  await click(button(box, "اجازه می‌دهم"));
  await wait();
  assert.match(box.querySelector('[role="alert"]').textContent, /ثبت نشد/);
  fail = false;
  await click(button(box, "اجازه می‌دهم"));
  await wait();
  assert.deepEqual(calls, [true, true]);
  assert.match(box.querySelector(".k-approval__result").textContent, /اجازه داده شد/);
  assert.ok(document.activeElement === box.querySelector(".k-approval__result"), "فوکوس");
  await done(root);
  const danger = render(h(K.ApprovalCard, { title: "حذف", tone: "danger", rememberable: true }));
  assert.doesNotMatch(danger, /checkbox/, "کار برگشت‌ناپذیر «دیگر نپرس» ندارد");
  assert.match(danger, /k-btn--danger/);
  assert.match(render(h(K.ApprovalCard, { title: "x", status: "expired" })), /مهلت پاسخ تمام شد/);
});

test("ApprovalCard کنترل‌شده: نتیجه از بیرون می‌آید و رد کردن دو بار فرستاده نمی‌شود", async () => {
  let n = 0, release;
  const { box, root } = await mount(h(K.ApprovalCard, { title: "x", status: "pending", onReject: () => { n++; return new Promise((r) => { release = r; }); } }));
  const b = button(box, "اجازه نمی‌دهم");
  await click(b); await click(b);
  assert.equal(n, 1);
  await act(async () => release());
  assert.ok(button(box, "اجازه می‌دهم"), "تا status عوض نشود پرسش می‌ماند");
  await act(async () => root.render(h(K.ApprovalCard, { title: "x", status: "rejected" })));
  assert.match(box.textContent, /اجازه داده نشد/);
  await done(root);
});

test("MessageFeedback: فرم فقط برای نپسندیدن، خطا نوشته را نگه می‌دارد", async () => {
  const votes = [], sent = [];
  let fail = true;
  const { box, root } = await mount(h(K.MessageFeedback, { onChange: (v) => votes.push(v), onSubmit: async (f) => { if (fail) throw new Error(); sent.push(f); } }));
  const vote = (v) => click(box.querySelector(`[data-vote="${v}"]`));
  await vote("up");
  assert.match(box.querySelector('[role="status"]').textContent, /ممنون/);
  assert.ok(!box.querySelector("form"));
  await vote("down");
  assert.ok(document.activeElement === box.querySelector(".k-feedback__why"), "فوکوس");
  assert.ok(button(box, "ارسال").disabled);
  await click(button(box, "ناقص بود"));
  await set(box.querySelector("textarea"), " قیمت را نگفت ");
  const submit = () => act(async () => { box.querySelector("form").dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true })); });
  await submit(); await wait();
  assert.ok(box.querySelector('[role="alert"]'));
  assert.equal(box.querySelector("textarea").value, " قیمت را نگفت ");
  fail = false;
  await submit(); await wait();
  assert.deepEqual(sent, [{ value: "down", reasons: ["ناقص بود"], comment: "قیمت را نگفت" }]);
  assert.ok(!box.querySelector("form"));
  assert.equal(document.activeElement.dataset.vote, "down");
  await vote("down");
  assert.deepEqual(votes, ["up", "down", null]);
  await done(root);
  const { box: b2, root: r2 } = await mount(h(K.MessageFeedback, {}));
  await click(b2.querySelector('[data-vote="down"]'));
  assert.ok(!b2.querySelector("form"), "بدون onSubmit فرمی نیست");
  await done(r2);
});

test("ProductCard: تخفیف، موجودی، افزودن به سبد و علاقه‌مندی", async () => {
  const text = (p) => render(h(K.ProductCard, { title: "قوری", price: 100, ...p })).replace(/<[^>]+>/g, " ");
  assert.match(text({ price: 750000, oldPrice: 1000000 }), /۲۵٪ تخفیف/);
  assert.match(text({ price: 1, oldPrice: 1000000 }), /۹۹٪/, "تا قیمت دارد ۱۰۰٪ نیست");
  assert.doesNotMatch(text({ price: 999, oldPrice: 1000 }), /٪/);
  assert.doesNotMatch(text({ price: 1000, oldPrice: 900 }), /قیمت قبلی/);
  assert.match(text({ price: null }), /تماس بگیرید/);
  assert.match(text({ stock: 2 }), /فقط ۲ عدد مانده/);
  const out = render(h(K.ProductCard, { title: "قوری", price: 100, stock: 0, onAdd() {} }));
  assert.match(out, /ناموجود/);
  assert.doesNotMatch(out, /k-product__add/);
  assert.match(text({ rating: 4.56, reviews: 1 }), /امتیاز ۴٫۶ از ۵/);
  let fail = true;
  const liked = [];
  const { box, root } = await mount(h(K.ProductCard, { title: "قوری", href: "/p/1", price: 100, onAdd: async () => { if (fail) throw new Error(); }, onFavoriteChange: (v) => liked.push(v) }));
  assert.equal(box.querySelectorAll("a").length, 1, "کل کارت یک پیوند است");
  await click(box.querySelector(".k-product__add")); await wait();
  assert.ok(box.querySelector('[role="alert"]'));
  fail = false;
  await click(box.querySelector(".k-product__add")); await wait();
  assert.match(box.querySelector('[role="status"]').textContent, /قوری، به سبد اضافه شد/);
  await click(box.querySelector(".k-product__heart"));
  assert.equal(box.querySelector(".k-product__heart").getAttribute("aria-pressed"), "true");
  assert.deepEqual(liked, [true]);
  await done(root);
});

test("PricingCard: رایگان، تماس، طرح فعلی و امکانی که نیست", () => {
  const html = (p) => render(h(K.PricingCard, { name: "پایه", price: 0, ...p }));
  assert.match(html(), /رایگان/);
  assert.match(html({ price: null, onSelect() {} }), /aria-label="تماس بگیرید: پایه"/);
  assert.match(html({ current: true, href: "/x" }), /<button[^>]*disabled/);
  assert.match(html({ features: ["الف", { text: "ب", included: false }] }), /ب<span class="k-sr-only"> \(ندارد\)/);
  assert.match(html({ featured: true }), /پیشنهاد ما/);
  assert.match(html({ price: 90000, oldPrice: 120000, period: "ماهانه" }), /قیمت قبلی.*ماهانه/s);
});

test("Testimonial و SiteFooter: نشانه‌گذاری درست", () => {
  const t = render(h(K.Testimonial, { name: "سارا", role: "مدیر", rating: 5, avatar: null, href: "/r" }, "عالی"));
  assert.match(t, /<figure.*<blockquote[^>]*cite="\/r".*<p>عالی<\/p>.*<figcaption/s);
  assert.doesNotMatch(t, /k-avatar/);
  const f = render(h(K.SiteFooter, { brand: "کاشی", columns: [{ title: "فروشگاه", links: [{ label: "سبد", href: "/c" }, { label: "بله", href: "https://b.ir", external: true }] }, { title: "خالی", links: null }], phone: "021-1234", email: "a@b.ir", legal: [{ label: "قوانین", href: "/l" }], copyright: "۱۴۰۵" }));
  assert.match(f, /<footer/);
  assert.match(f, /href="tel:0211234"[^>]*>۰۲۱-۱۲۳۴/);
  assert.match(f, /target="_blank" rel="noopener noreferrer"/);
  assert.equal((f.match(/<nav/g)).length, 3);
});

test("AnnouncementBar: ورق زدن، بستن و به یاد ماندن، و پایان مهلت", async () => {
  localStorage.clear();
  let closed = 0;
  const el = h(K.AnnouncementBar, { items: ["الف", "ب"], storageKey: "x", onClose: () => closed++ });
  let { box, root } = await mount(el);
  assert.equal(box.querySelector(".k-announce__text").textContent, "الف");
  await click(box.querySelector('[aria-label="اعلان بعدی"]'));
  assert.equal(box.querySelector(".k-announce__text").textContent, "ب");
  assert.equal(box.querySelector(".k-announce__text").getAttribute("aria-live"), "polite");
  assert.ok(box.querySelector('[aria-label="تعویض خودکار"]'), "پس از ورق زدن دستی، تعویض خودکار می‌ایستد");
  await click(box.querySelector('[aria-label="اعلان بعدی"]'));
  assert.equal(box.querySelector(".k-announce__text").textContent, "الف");
  await click(box.querySelector('[aria-label="بستن اعلان"]'));
  assert.equal(closed, 1);
  assert.equal(box.textContent, "");
  await done(root);
  ({ box, root } = await mount(el));
  assert.equal(box.textContent, "", "در بازدید بعد هم بسته است");
  await done(root);
  ({ box, root } = await mount(h(K.AnnouncementBar, { items: "تخفیف", until: new Date(Date.now() - 1000) })));
  assert.equal(box.textContent, "");
  await done(root);
  ({ box, root } = await mount(h(K.AnnouncementBar, { items: "تخفیف", dismissible: false, until: new Date(Date.now() + 3600e3) })));
  assert.equal(box.querySelectorAll("button").length, 0);
  assert.ok(box.querySelector(".k-countdown"));
  await done(root);
});
