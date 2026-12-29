// شناسهٔ قبض، امضا، برش تصویر، گانت، فاکتور، فهرست‌های بلند و جدول حرفه‌ای
import { test } from "node:test";
import assert from "node:assert/strict";
import { K, mount, type } from "./setup.mjs";
import "../dist/index.js";

const key = (el, k, extra = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));

test("kashi-bill-id و kashi-payment-id: نوع قبض، مبلغ، خطا و فرم", () => {
  const b = mount('<kashi-bill-id name="bill"></kashi-bill-id>');
  const input = b.querySelector("input.k-input__control");
  let got;
  b.addEventListener("kashi-change", (e) => (got = e.detail));
  type(input, "۷۷۴۸۳۱۷۸۰۰۱۴۲");
  assert.equal(b.value, "7748317800142");
  assert.equal(got.valid, true);
  assert.equal(got.service, "landline");
  assert.match(b.querySelector(".k-bill__service").textContent, /تلفن ثابت/);
  assert.equal(b.querySelector("input[type=hidden]").value, "7748317800142");
  type(input, "7748317800143");
  assert.equal(b.querySelector(".k-bill__service"), null);
  assert.match(b.querySelector(".k-hint--error").textContent, /شناسهٔ قبض معتبر نیست/);

  const p = mount('<kashi-payment-id></kashi-payment-id>');
  assert.match(p.textContent, /اول شناسهٔ قبض را وارد کنید/);
  p.setAttribute("bill-id", "7748317800142");
  type(p.querySelector("input.k-input__control"), "1770160");
  assert.equal(p.valid, true);
  assert.match(p.querySelector(".k-bill__amount").textContent, /۱٬۷۰۰ تومان/);
  p.setAttribute("unit", "rial");
  assert.match(p.querySelector(".k-bill__amount").textContent, /۱۷٬۰۰۰ ریال/);
  type(p.querySelector("input.k-input__control"), "1770161");
  assert.equal(p.valid, false);
});

test("kashi-signature-pad: حالت تایپ، پاک کردن و فیلد فرم", () => {
  const s = mount('<kashi-signature-pad label="امضا" name="sig"></kashi-signature-pad>');
  assert.equal(s.isEmpty(), true);
  assert.match(s.querySelector("canvas").getAttribute("aria-label"), /امضا خالی است/);
  assert.ok(s.querySelector('[role="radiogroup"]'));
  s.querySelector('[data-mode="type"]').click();
  const input = s.querySelector(".k-signature__typed-input");
  assert.ok(input);
  assert.equal(s.querySelector('[data-mode="type"]').getAttribute("aria-checked"), "true");
  let events = 0;
  s.addEventListener("kashi-change", () => events++);
  input.value = "سارا";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  assert.equal(s.isEmpty(), false);
  assert.ok(events > 0);
  s.clear();
  assert.equal(s.isEmpty(), true);
  assert.equal(s.querySelector(".k-signature [aria-live]").textContent, "امضا پاک شد.");
});

test("kashi-image-cropper: کادر، دکمه‌ها و کیبورد", () => {
  const c = mount('<kashi-image-cropper src="a.jpg" shape="circle" alt="عکس"></kashi-image-cropper>');
  assert.equal(c.querySelector(".k-cropper").dataset.shape, "circle");
  const stage = c.querySelector(".k-cropper__stage");
  assert.equal(stage.getAttribute("role"), "application");
  assert.equal(c.querySelector('[data-zoom="out"]').disabled, true, "در بزرگ‌نمایی ۱ کوچک‌تر نمی‌شود");
  key(stage, "+");
  assert.ok(Number(c.querySelector(".k-cropper__zoom").value) > 1);
  assert.match(c.querySelector(".k-cropper [aria-live]").textContent, /بزرگ‌نمایی/);
  key(stage, "0");
  assert.equal(Number(c.querySelector(".k-cropper__zoom").value), 1);
});

test("kashi-gantt: سرستون شمسی، وابستگی و جابه‌جایی با کیبورد", () => {
  const g = mount(`<kashi-gantt editable today="2026-11-03" tasks='[{"id":"a","name":"طراحی","start":"2026-11-01","end":"2026-11-05","progress":40},{"id":"b","name":"ساخت","start":"2026-11-06","end":"2026-11-12","dependsOn":["a"]}]'></kashi-gantt>`);
  assert.match(g.querySelector(".k-gantt__months").textContent, /آبان ۱۴۰۵/);
  assert.equal(g.querySelectorAll(".k-gantt__row").length, 2);
  assert.ok(g.querySelector(".k-gantt__dep"));
  assert.ok(g.querySelector(".k-gantt__now"));
  let got;
  g.addEventListener("kashi-change", (e) => (got = e.detail));
  const bar = g.querySelector('.k-gantt__bar[data-id="a"]');
  bar.focus();
  key(bar, "ArrowLeft"); // در RTL یعنی یک روز بعد
  assert.equal(got.id, "a");
  assert.equal(got.start.getDate(), 2);
  assert.equal(got.end.getDate(), 6);
  const bar2 = g.querySelector('.k-gantt__bar[data-id="a"]');
  assert.equal(document.activeElement, bar2, "فوکوس روی همان نوار می‌ماند");
  key(bar2, "ArrowLeft", { shiftKey: true });
  assert.equal(got.start.getDate(), 2);
  assert.equal(got.end.getDate(), 7);
  assert.match(g.querySelector(".k-gantt > [aria-live]").textContent, /طراحی به/);
});

test("kashi-invoice: جمع، مالیات، مبلغ به حروف و پیش‌فاکتور", () => {
  const i = mount(`<kashi-invoice data='{"number":"1001","date":"2026-11-07","seller":{"name":"کاشی","economicCode":"10380284790"},"buyer":{"name":"سارا"},"items":[{"description":"طراحی","quantity":2,"unitPrice":5000000,"discount":100000},{"description":"میزبانی","quantity":1,"unitPrice":1000000}]}'></kashi-invoice>`);
  assert.deepEqual(i.totals, { subtotal: 11000000, discount: 100000, taxable: 10900000, vat: 1090000, payable: 11990000 });
  assert.match(i.textContent, /صورتحساب فروش کالا و خدمات/);
  assert.match(i.textContent, /۱۱٬۹۹۰٬۰۰۰/);
  assert.match(i.querySelector(".k-invoice__words").textContent, /یازده میلیون و نهصد و نود هزار ریال/);
  i.data = { ...i.data, variant: "proforma", validUntil: "2026-11-20" };
  assert.match(i.textContent, /پیش‌فاکتور/);
  assert.match(i.textContent, /اعتبار تا/);
});

test("kashi-infinite-scroll: دکمهٔ نمایش بیشتر، خطا و پایان", () => {
  const s = mount('<kashi-infinite-scroll has-more mode="button" label="اخبار"><article>یک</article></kashi-infinite-scroll>');
  let n = 0;
  s.addEventListener("kashi-load-more", () => n++);
  s.querySelector("[data-more]").click();
  assert.equal(n, 1);
  s.setAttribute("loading", "");
  assert.equal(s.querySelector(".k-infinite__items").getAttribute("aria-busy"), "true"); // مقدار خالی یعنی false
  const a = document.createElement("article");
  a.textContent = "دو";
  s.list.append(a);
  s.removeAttribute("loading");
  assert.match(s.querySelector(".k-infinite [aria-live]").textContent, /۱ مورد دیگر بارگذاری شد/);
  s.setAttribute("error", "");
  s.querySelector("[data-retry]").click();
  assert.equal(n, 2);
  s.removeAttribute("error");
  s.removeAttribute("has-more");
  assert.match(s.querySelector(".k-infinite__end").textContent, /همهٔ موارد نمایش داده شد/);
});

test("kashi-virtual-list: فقط موردهای دیده‌شده و aria-setsize", () => {
  const v = mount('<kashi-virtual-list estimate-size="40"></kashi-virtual-list>');
  v.items = Array.from({ length: 5000 }, (_, i) => `مورد ${i}`);
  const items = v.querySelectorAll('[role="listitem"]');
  assert.ok(items.length > 0 && items.length < 60, `${items.length}`);
  assert.equal(items[0].getAttribute("aria-setsize"), "5000");
  assert.match(v.querySelector('[role="list"]').getAttribute("aria-label"), /۵۰۰۰/);
  v.renderItem = (x, i) => `<b>${i}</b>`;
  assert.equal(v.querySelector('[role="listitem"] b').textContent, "0");
});

test("kashi-data-table: ستون ثابت، ویرایش داخل خانه و دکمهٔ اکسل", () => {
  const t = mount('<kashi-data-table exportable><table><caption>سفارش‌ها</caption><thead><tr><th data-pin="start" data-key="name">نام</th><th data-numeric data-editable data-key="total">مبلغ</th></tr></thead><tbody><tr data-id="1"><td>الف</td><td>۱۰</td></tr></tbody></table></kashi-data-table>');
  assert.ok(t.querySelector("table").classList.contains("k-table--pinned"));
  assert.ok(t.querySelector("th").classList.contains("k-table__pin"));
  assert.ok(t.querySelector(".k-table__export"));
  const cell = t.querySelector(".k-table__editable");
  assert.equal(cell.getAttribute("role"), "button");
  let got;
  t.addEventListener("kashi-cell-edit", (e) => (got = e.detail));
  cell.focus();
  key(cell, "Enter");
  const input = t.querySelector(".k-table__editor");
  assert.ok(input);
  input.value = "۲۵۰۰";
  key(input, "Enter");
  assert.deepEqual(got, { id: "1", column: "total", value: 2500 });
  assert.equal(t.querySelector(".k-table__editable").textContent, "۲٬۵۰۰");
  assert.equal(document.activeElement, t.querySelector(".k-table__editable"));
  key(t.querySelector(".k-table__editable"), "Enter");
  t.querySelector(".k-table__editor").value = "x";
  key(t.querySelector(".k-table__editor"), "Escape");
  assert.equal(t.querySelector(".k-table__editable").textContent, "۲٬۵۰۰", "Escape تغییر را ثبت نمی‌کند");
});

test("kashi-combobox: جستجوی فینگلیش", async () => {
  const c = mount('<kashi-combobox label="شهر"><option value="1">تهران</option><option value="2">شیراز</option><option value="3">تبریز</option></kashi-combobox>');
  const input = c.querySelector('[role="combobox"]');
  type(input, "shiraz");
  await new Promise((r) => setTimeout(r, 0));
  const opts = [...c.querySelectorAll('[role="option"]')].map((o) => o.textContent.trim());
  assert.deepEqual(opts, ["شیراز"]);
});

test("kashi-signature-pad: کلیدهای جهت حالت را عوض می‌کنند و توضیح به خطا وصل است", () => {
  const s = mount('<kashi-signature-pad label="امضا" error="امضا لازم است"></kashi-signature-pad>');
  const ref = s.querySelector("canvas").getAttribute("aria-describedby");
  assert.equal(document.getElementById(ref)?.textContent, "امضا لازم است");
  s.querySelector('[data-mode="draw"]').focus();
  document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }));
  assert.equal(document.activeElement.dataset.mode, "type");
  assert.equal(document.activeElement.getAttribute("aria-checked"), "true");
});

test("kashi-carousel: پس از جابه‌جا شدن در صفحه ناظرش دوباره کار می‌کند", async () => {
  let live = 0;
  const Old = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class { observe() { this.on ??= !!++live; } disconnect() { if (this.on) live--; this.on = null; } unobserve() {} };
  try {
    const c = mount('<kashi-carousel label="محصول"><div>۱</div><div>۲</div><div>۳</div></kashi-carousel>');
    c.go(1);
    const box = document.createElement("div");
    document.body.append(box);
    box.append(c);
    await new Promise((r) => setTimeout(r));
    assert.equal(live, 1);
    assert.equal(c.querySelectorAll(".k-carousel__slide").length, 3);
    assert.equal(c.querySelectorAll('.k-carousel__dot')[1].getAttribute("aria-current"), "true");
  } finally {
    globalThis.IntersectionObserver = Old;
  }
});

test("kashi-command-palette: فهرست کوتاه‌تر ردیف فعال را گم نمی‌کند", () => {
  const p = mount("<kashi-command-palette></kashi-command-palette>");
  p.items = [1, 2, 3].map((n) => ({ id: `${n}`, label: `دستور ${n}` }));
  p.show();
  const input = p.querySelector("input");
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
  p.items = [{ id: "a", label: "تنها" }];
  assert.equal(p.querySelectorAll('[aria-selected="true"]').length, 1);
  p.close();
});

test("kashi-splitter: پنل تودرتو دستهٔ خودش را به‌روز می‌کند و size=0 معتبر است", () => {
  const o = mount('<kashi-splitter id="o" size="30" min="0" label="بیرونی"><kashi-splitter id="i" size="60" label="درونی"><p>۱</p><p>۲</p></kashi-splitter><p>۳</p></kashi-splitter>');
  const own = (el) => el.firstElementChild.querySelector(":scope > .k-splitter__handle");
  const inner = o.querySelector("#i");
  o.value = 50;
  assert.equal(own(o).getAttribute("aria-valuenow"), "50");
  assert.equal(own(inner).getAttribute("aria-valuenow"), "60");
  assert.equal(own(o).getAttribute("aria-label"), "بیرونی");
  o.setAttribute("size", "0");
  assert.equal(o.value, 0);
  o.setAttribute("min", "20");
  assert.equal(o.value, 20);
});

test("kashi-virtual-list: اضافه شدن به ته فهرست ردیف‌ها و فوکوس را نگه می‌دارد", () => {
  const v = mount('<kashi-virtual-list height="200px"></kashi-virtual-list>');
  v.renderItem = (x) => `<button>${x}</button>`;
  v.items = ["الف", "ب", "پ"];
  const b = v.querySelector("button");
  b.focus();
  v.items = [...v.items, "ت", "ث"];
  assert.equal(document.activeElement, b);
  assert.equal(v.querySelectorAll("button").length, 5);
  assert.equal(b.closest("[role=listitem]").getAttribute("aria-setsize"), "5");
  v.items = ["ج"];
  assert.equal(v.querySelector("button").textContent, "ج");
  assert.equal(v.querySelectorAll("button").length, 1);
});

test("kashi-infinite-scroll: موردی که هم‌زمان با پایان loading به خود عنصر اضافه شده شمرده می‌شود", () => {
  const s = mount('<kashi-infinite-scroll has-more loading label="اخبار"><p>یک</p></kashi-infinite-scroll>');
  s.append(document.createElement("p"), document.createElement("p"));
  s.removeAttribute("loading");
  assert.match(s.querySelector(".k-infinite [aria-live]").textContent, /۲ مورد/);
  assert.equal(s.querySelectorAll(".k-infinite__items > p").length, 3);
});

test("kashi-tabs: زبانهٔ غیرفعال در آغاز و پس از بستن انتخاب نمی‌شود", () => {
  const t = mount('<kashi-tabs label="x"><div data-tab="۱" data-value="a" data-disabled></div><div data-tab="۲" data-value="b"></div><div data-tab="۳" data-value="c" data-closable></div><div data-tab="۴" data-value="d" data-disabled></div></kashi-tabs>');
  assert.equal(t.value, "b");
  t.value = "c";
  t.querySelector(".k-tabs__close").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  assert.equal(t.value, "b");
});

test("کلاسی که کاربر روی خود عنصر نوشته پاک نمی‌شود", async () => {
  for (const tag of ["kashi-toolbar", "kashi-toggle-group", "kashi-list", "kashi-navigation-bar", "kashi-split-button", "kashi-emoji-picker", "kashi-event-calendar"]) {
    const el = mount(`<${tag} class="mt-4 mine" label="x"><button>۱</button></${tag}>`);
    await new Promise((r) => setTimeout(r));
    assert.ok(el.classList.contains("mine") && el.classList.contains("mt-4"), tag);
    assert.ok([...el.classList].some((c) => c.startsWith("k-")), tag);
  }
  const t = mount('<kashi-toolbar class="mine" plain label="x"><button>۱</button></kashi-toolbar>');
  await new Promise((r) => setTimeout(r));
  t.removeAttribute("plain");
  assert.equal(t.className, "mine k-toolbar");
});

test("مقدار ویژگی‌ها کد HTML تزریق نمی‌کند", () => {
  const evil = 'x" onpwn="1"><img data-pwn>';
  for (const tag of K.KASHI_ELEMENTS) {
    for (const a of customElements.get(tag).observedAttributes ?? []) {
      const el = document.createElement(tag);
      el.setAttribute("name", "x");
      el.setAttribute("value", "1");
      el.setAttribute(a, evil);
      document.body.append(el);
      assert.equal(document.querySelector("[onpwn], [data-pwn]"), null, `${tag} ${a}`);
      el.remove();
    }
  }
});

test("kashi-list-item: با انتخاب شدن، فوکوس روی ردیف می‌ماند", async () => {
  const el = mount('<kashi-list-item heading="سارا" interactive></kashi-list-item>');
  el.querySelector("button").focus();
  el.setAttribute("selected", "");
  await Promise.resolve();
  assert.equal(document.activeElement, el.querySelector(".k-list__main"));
});

test("پاک کردن فرم (reset) مقدار آغازین فیلدهای کاشی را برمی‌گرداند", async () => {
  const wait = () => new Promise((r) => setTimeout(r, 15));
  const f = mount(`<form>
    <kashi-number-input name="n" value="12"></kashi-number-input>
    <kashi-tag-input name="t" value="الف"></kashi-tag-input>
    <kashi-cascader name="c" value="a"></kashi-cascader>
    <kashi-select name="s"><option value="x">x</option><option value="y">y</option></kashi-select>
    <kashi-color-picker name="k"></kashi-color-picker>
    <kashi-date-picker name="d"></kashi-date-picker>
  </form>`);
  await wait();
  const el = (n) => f.querySelector(`:scope > [name=${n}]`);
  const send = () => Object.fromEntries([...f.elements].filter((e) => /^[ntcskd]$/.test(e.name)).map((e) => [e.name, e.value]));
  const start = send();
  assert.equal(start.n, "12");
  Object.entries({ n: 99, t: "ب", c: ["b"], s: "y", k: "#00ff00", d: "2026-11-07" }).forEach(([n, v]) => (el(n).value = v));
  await wait();
  const changed = send();
  for (const n of Object.keys(start)) assert.notEqual(changed[n], start[n], n);
  f.reset();
  await wait();
  assert.deepEqual(send(), start);
  assert.equal(el("n").value, 12);
});
