// باگ‌های بازبینی دسامبر ۲۰۲۶: ورودی عدد اعشاری و مرتب‌سازی و ویرایش جدول
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";
import "../dist/index.js";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("kashi-number-input: «۱٫۵» اعشاری می‌ماند (پیش‌تر ۱۵ می‌شد)", () => {
  const num = mount('<kashi-number-input step="0.5"></kashi-number-input>');
  const n = num.querySelector("input.k-input__control");
  type(n, "۱٫۵");
  assert.equal(num.value, 1.5);
  type(n, "2.25");
  assert.equal(num.value, 2.25);
  type(n, "-۳");
  assert.equal(num.value, -3);
  type(n, "");
  assert.equal(num.value, null);
});

test("kashi-number-input: گام ۰٫۱ خطای ممیز شناور ندارد", () => {
  const num = mount('<kashi-number-input value="0.2" step="0.1"></kashi-number-input>');
  const n = num.querySelector("input.k-input__control");
  key(n, "ArrowUp");
  assert.equal(num.value, 0.3);
  assert.equal(n.value, "۰٫۳");
});

test("kashi-data-table: متن با ارقام به ترتیب عددی و خانهٔ خالی آخر", () => {
  const el = mount(`<kashi-data-table><table><thead><tr><th data-sort>ردیف</th><th data-sort data-numeric>مبلغ</th></tr></thead><tbody>
    <tr data-id="a"><td>ردیف ۱۰</td><td>۳۰</td></tr><tr data-id="b"><td>ردیف ۲</td><td></td></tr><tr data-id="c"><td>ردیف ۱</td><td>۵</td></tr></tbody></table></kashi-data-table>`);
  const [byName, byAmount] = el.querySelectorAll(".k-table__sort");
  const ids = () => [...el.querySelectorAll("tbody tr")].map((tr) => tr.dataset.id);
  byName.click();
  assert.deepEqual(ids(), ["c", "b", "a"]);
  byAmount.click();
  assert.deepEqual(ids(), ["c", "a", "b"]);
  byAmount.click();
  assert.deepEqual(ids(), ["a", "c", "b"], "خانهٔ خالی در ترتیب نزولی هم آخر است");
});

test("kashi-data-table: ویرایش عدد با ممیز فارسی عدد ذخیره می‌کند", () => {
  const t = mount('<kashi-data-table><table><thead><tr><th data-key="name">نام</th><th data-numeric data-editable data-key="total">مبلغ</th></tr></thead><tbody><tr data-id="1"><td>الف</td><td>۱۰</td></tr></tbody></table></kashi-data-table>');
  let got;
  t.addEventListener("kashi-cell-edit", (e) => (got = e.detail));
  const cell = t.querySelector(".k-table__editable");
  cell.focus();
  key(cell, "Enter");
  t.querySelector(".k-table__editor").value = "۱٬۲۵۰٫۵";
  key(t.querySelector(".k-table__editor"), "Enter");
  assert.deepEqual(got, { id: "1", column: "total", value: 1250.5 });
  assert.equal(t.querySelector(".k-table__editable").textContent, "۱٬۲۵۰٫۵");
});

test("kashi-otp: چسباندن متن پیامک، کد را برمی‌دارد (maxlength کوتاهش نمی‌کند)", () => {
  const el = mount('<kashi-otp length="6"></kashi-otp>');
  const input = el.querySelector(".k-otp__input");
  const done = [];
  el.addEventListener("kashi-complete", (e) => done.push(e.detail.value));
  const paste = new Event("paste", { bubbles: true, cancelable: true });
  paste.clipboardData = { getData: () => "کد تأیید شما: ۴۸۲۹۱۵" };
  input.dispatchEvent(paste);
  assert.equal(paste.defaultPrevented, true);
  assert.equal(input.value, "482915");
  assert.deepEqual(done, ["482915"]);
});

test("kashi-file-upload: سقف تعداد با فایل‌های پذیرفته‌شده شمرده می‌شود", () => {
  const f = mount('<kashi-file-upload multiple accept="image/*" max-files="2" preview="false"></kashi-file-upload>');
  const input = f.querySelector("input[type=file]");
  const files = [new window.File(["x"], "bad.exe", { type: "application/x-msdownload" }), new window.File(["x"], "a.png", { type: "image/png" }), new window.File(["x"], "b.png", { type: "image/png" })];
  Object.defineProperty(input, "files", { value: files, configurable: true });
  input.dispatchEvent(new Event("change"));
  // bad.exe رد می‌شود؛ a.png و b.png هر دو جا دارند
  assert.deepEqual(f.files.map((x) => x.name), ["a.png", "b.png"]);
});

test("kashi-pagination: صفحهٔ بیرون از محدوده صفحه‌ای را پنهان نمی‌کند", () => {
  const pg = mount('<kashi-pagination page="5" total="3"></kashi-pagination>');
  assert.deepEqual([...pg.querySelectorAll(".k-pagination__pages li")].map((li) => li.textContent), ["۱", "۲", "۳"]);
});

test("kashi-select: «ته» پس از «ت» روی «تهران» می‌ماند و فاصله بخشی از جستجوست", async () => {
  const s = mount('<kashi-select label="روز"><option value="a">تبریز</option><option value="b">تهران</option><option value="c">تهرانسر</option><option value="d">سه شنبه</option><option value="e">سهند</option></kashi-select>');
  const btn = s.querySelector('button[role="combobox"]');
  const opts = () => s.querySelectorAll('[role="option"]');
  key(btn, "ArrowDown");
  key(btn, "ت");
  key(btn, "ه");
  assert.equal(btn.getAttribute("aria-activedescendant"), opts()[1].id, "تهران، نه تهرانسر");
  key(btn, "Escape");
  await new Promise((r) => setTimeout(r, 750)); // جستجوی تازه پس از ۷۰۰ میلی‌ثانیه
  key(btn, "ArrowDown");
  for (const k of ["س", "ه", " ", "ش"]) key(btn, k);
  assert.equal(btn.getAttribute("aria-expanded"), "true", "فاصله فهرست را نمی‌بندد");
  assert.equal(btn.getAttribute("aria-activedescendant"), opts()[3].id);
});

test("kashi-combobox: برجستهٔ جستجو روی همان کلمه، حتی با اعراب در گزینه", () => {
  const c = mount('<kashi-combobox label="نام"><option value="1">مُحَمَّد رضا</option></kashi-combobox>');
  type(c.querySelector('[role="combobox"]'), "رضا");
  assert.equal(c.querySelector('[role="option"] mark')?.textContent, "رضا");
});

test("kashi-slider: min برابر max نوار NaN ندارد و مقدار بیرون از بازه از ریل بیرون نمی‌زند", () => {
  const s = mount('<kashi-slider label="s" min="5" max="5" value="5"></kashi-slider>');
  assert.doesNotMatch(s.innerHTML, /NaN/);
  const t = mount('<kashi-slider label="s" min="0" max="100" value="150"></kashi-slider>');
  assert.doesNotMatch(t.innerHTML, /--_to:\s*1[1-9]\d%/);
});

test("kashi-number-input: «۱۲/۵» دوازده و نیم است، نه ۱۲۵", () => {
  const num = mount('<kashi-number-input step="0.5"></kashi-number-input>');
  type(num.querySelector("input.k-input__control"), "۱۲/۵");
  assert.equal(num.value, 12.5);
});

test("kashi-money: مبلغ هزار تریلیونی به بالا خطا نمی‌دهد", () => {
  const el = mount('<kashi-money value="2500000000000000" unit="rial" from="rial"></kashi-money>');
  assert.match(el.textContent, /۲٬۵۰۰٬۰۰۰٬۰۰۰٬۰۰۰٬۰۰۰/);
});

test("kashi-money: ریال یک بار تبدیل می‌شود", () => {
  const amount = (html) => mount(html).querySelector(".k-money__amount").textContent;
  assert.equal(amount('<kashi-money value="1000" unit="rial"></kashi-money>'), "۱۰٬۰۰۰");
  assert.equal(amount('<kashi-money value="1000" unit="rial" from="rial"></kashi-money>'), "۱٬۰۰۰");
  assert.equal(amount('<kashi-money value="1000" from="rial"></kashi-money>'), "۱۰۰");
});

test("تاریخ ۰۰۰۱-۰۱-۰۱ (پیش‌فرض ‎.NET) خالی است، نه خطا", () => {
  for (const html of ['<kashi-date value="0001-01-01T00:00:00"></kashi-date>', '<kashi-relative-time datetime="0001-01-01T00:00:00"></kashi-relative-time>', '<kashi-receipt status="success" amount="1000" date="0001-01-01T00:00:00"></kashi-receipt>']) {
    assert.doesNotMatch(mount(html).textContent, /NaN|undefined|۶۲۰/);
  }
});

test("kashi-event-calendar: زمان سرور با منطقهٔ زمانی به ساعت کاربر تبدیل می‌شود", () => {
  const at = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`.replace(/\d/g, (c) => "۰۱۲۳۴۵۶۷۸۹"[c]); };
  const html = (start) => mount(`<kashi-event-calendar date="2026-11-07" events='[{"id":"1","title":"جلسه","start":"${start}"}]'></kashi-event-calendar>`).textContent;
  assert.match(html("2026-11-07T09:00:00Z"), new RegExp(at("2026-11-07T09:00:00Z")));
  assert.match(html("2026-11-07T09:00:00"), /۰۹:۰۰/);
});

test("kashi-stat-card: تغییر ۰٫۰۴ درصدی «بدون تغییر» است", async () => {
  const el = mount('<kashi-stat-card label="فروش" value="۱۰" change="0.04"></kashi-stat-card>');
  await new Promise((r) => setTimeout(r)); // محتوای عنصر پس از خوانده‌شدن ساخته می‌شود
  assert.match(el.textContent, /بدون تغییر/);
  assert.doesNotMatch(el.textContent, /افزایش/);
});

test("نمودارها: بدون داده پیام «داده‌ای نیست» دارند و عدد نمی‌سازند", () => {
  for (const t of ["bar-chart", "bar-list", "pie-chart", "proportion-bar", "line-chart"]) {
    const el = mount(`<kashi-${t} label="فروش"></kashi-${t}>`);
    assert.equal(el.querySelector(".k-chart__empty")?.textContent, "داده‌ای برای نمایش نیست.", t);
    assert.doesNotMatch(el.textContent, /[۰-۹]/, t);
  }
  const pie = mount('<kashi-pie-chart label="سهم"></kashi-pie-chart>');
  pie.data = [{ label: "الف", value: 0 }];
  assert.equal(pie.querySelector(".k-pie__center strong").textContent, "۰");
  pie.data = [];
  assert.ok(pie.querySelector(".k-chart__empty"));
});

test("تقویم، انتخابگر ماه و صفحه‌بندی: فوکوس پس از «قبلی» و «بعدی» گم نمی‌شود", () => {
  const press = (el, s) => { const b = el.querySelector(s); b.focus(); b.click(); return document.activeElement; };
  const cal = mount('<kashi-calendar value="2026-11-07" min="2026-09-10"></kashi-calendar>');
  assert.equal(press(cal, '[data-nav="prev"]').dataset.nav, "prev");
  assert.ok(press(cal, '[data-nav="prev"]').matches(".k-calendar__day"), "در مرز min، روی روز");
  const month = mount('<kashi-month-picker value="1405-02" min="1404-05"></kashi-month-picker>');
  assert.equal(press(month, '[data-year="1"]').dataset.year, "1");
  press(month, '[data-year="-1"]');
  assert.equal(press(month, '[data-year="-1"]').dataset.month, "5", "ماه ۲ مجاز نیست؛ اولین ماه مجاز");
  const pages = mount('<kashi-pagination page="3" total="5"></kashi-pagination>');
  assert.equal(press(pages, '[data-step="prev"]').dataset.step, "prev");
  assert.equal(press(pages, '[data-step="prev"]').getAttribute("aria-current"), "page");
});

test("kashi-date-range-picker: هر دو روز بازه با صفحه‌کلید انتخاب می‌شوند", () => {
  const el = mount('<kashi-date-range-picker label="بازه" name="d"></kashi-date-range-picker>');
  el.querySelector(".k-daterange__trigger").click();
  document.activeElement.click();
  assert.ok(document.activeElement.classList.contains("k-calendar__day"), "پس از روز اول");
  key(document.activeElement, "ArrowDown");
  document.activeElement.click();
  assert.ok(document.activeElement.classList.contains("k-calendar__day"), "پس از روز دوم");
  el.querySelector("[data-apply]").click();
  const [a, b] = ["d_start", "d_end"].map((n) => new Date(el.querySelector(`input[name=${n}]`).value));
  assert.equal((b - a) / 864e5, 7);
});

test("kashi-transfer-list: فوکوس فهرست را از نو نمی‌سازد (پیش‌تر اولین کلیک گم می‌شد)", async () => {
  const el = mount('<kashi-transfer-list><option value="a">الف</option><option value="b">ب</option></kashi-transfer-list>');
  await new Promise((r) => setTimeout(r));
  const list = el.querySelector('[data-side="0"] [role="listbox"]');
  const b = list.querySelector('[data-key="b"]');
  list.focus();
  assert.ok(b.isConnected, "مورد زیر نشانگر سر جایش است");
  assert.equal(list.getAttribute("aria-activedescendant"), list.querySelector('[data-key="a"]').id);
  b.click();
  assert.equal(el.querySelector('[data-key="b"]').getAttribute("aria-selected"), "true");
  key(el.querySelector('[data-side="0"] [role="listbox"]'), "Enter");
  assert.deepEqual(el.value, ["b"], "همان موردی که انتخاب شد منتقل می‌شود");
});

test("kashi-notification-list: اعلان بی‌زمان در «پیش‌تر» است و زمان ساختگی ندارد", async () => {
  const el = mount("<kashi-notification-list></kashi-notification-list>");
  await new Promise((r) => setTimeout(r));
  el.items = [{ id: "bad", title: "خراب", time: "x" }, { id: "ok", title: "سالم", time: new Date().toISOString() }];
  const bad = el.querySelector('[data-id="bad"]'), ok = el.querySelector('[data-id="ok"]');
  assert.equal(bad.querySelector("time"), null);
  assert.ok(ok.querySelector("time"));
  assert.notEqual(bad.parentElement, ok.parentElement, "در گروه «امروز» نیست");
});

test("kashi-month-picker: کلید جهت‌نما در مرز max می‌ایستد و فوکوس نمی‌پرد", () => {
  const el = mount('<kashi-month-picker value="1405-12" max="1405-12"></kashi-month-picker>');
  const b = el.querySelector('[data-month="12"]');
  b.focus();
  key(b, "ArrowDown");
  assert.equal(document.activeElement, el.querySelector('[data-month="12"]'));
  assert.equal(document.activeElement.disabled, false);
});

test("kashi-diff-viewer: باز کردن خط‌های جمع‌شده فوکوس را نگه می‌دارد", async () => {
  const el = mount("<kashi-diff-viewer></kashi-diff-viewer>");
  await new Promise((r) => setTimeout(r));
  const lines = Array.from({ length: 30 }, (_, i) => `خط ${i}`);
  el.oldText = lines.join("\n");
  el.newText = [...lines, "تازه"].join("\n");
  const b = el.querySelector(".k-diff__expand");
  b.focus();
  b.click();
  assert.equal(document.activeElement, el.querySelector(".k-diff__body"));
});
