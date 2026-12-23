import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

const day = new Date(2026, 10, 7); // شنبه ۱۶ آبان ۱۴۰۵

test("QR: نسخه، اندازه، الگوهای ثابت و متن فارسی", () => {
  const m = K.encodeQr("https://kashi.sepantapouya.com", "M");
  assert.equal(m.length, 29, "۳۰ بایت در سطح M نسخهٔ ۳ است (ظرفیت ۴۲ بایت)");
  // نشانگرهای سه گوشه: حلقهٔ بیرونی تیره، حلقهٔ دوم روشن، مرکز تیره
  for (const [x, y] of [[0, 0], [m.length - 7, 0], [0, m.length - 7]]) {
    assert.equal(m[y][x], true);
    assert.equal(m[y + 1][x + 1], false);
    assert.equal(m[y + 3][x + 3], true);
  }
  // خط زمان‌بندی و خانهٔ تیرهٔ ثابت
  for (let i = 8; i < m.length - 8; i++) assert.equal(m[6][i], i % 2 === 0);
  assert.equal(m[m.length - 8][8], true);
  assert.equal(K.encodeQr("سلام", "H").length, 25, "۸ بایت UTF-8؛ نسخهٔ ۱ در سطح H فقط ۷ بایت جا دارد");
  assert.equal(K.encodeQr("x".repeat(3000), "H"), null);
  assert.match(render(h(K.QRCode, { value: "abc" })), /role="img" aria-label="کد QR برای abc"/);
});

test("Scheduler: هفته از شنبه، تعطیلی جمعه، رویدادهای هم‌پوشان کنار هم", () => {
  const ev = (id, h1, h2) => ({ id, title: `رویداد ${id}`, start: new Date(2026, 10, 8, h1), end: new Date(2026, 10, 8, h2) });
  const html = render(h(K.Scheduler, { events: [ev("a", 9, 11), ev("b", 10, 12), ev("c", 13, 14)], date: day, now: day }));
  assert.match(html, /آبان ۱۴۰۵/);
  const heads = [...html.matchAll(/k-sched__weekday">([^<]+)</g)].map((x) => x[1]);
  assert.deepEqual(heads, ["ش", "ی", "د", "س", "چ", "پ", "ج"]);
  assert.match(html, /data-holiday=""[^>]*title="شهادت حضرت فاطمهٔ زهرا"/);
  assert.match(html, /--k-sched-col:1;--k-sched-cols:2/);
  assert.match(html, /--k-sched-col:0;--k-sched-cols:1/);
  assert.match(html, /رویداد a<\/span><span class="k-sched__event-time"><span class="k-sr-only">، <\/span>۰۹:۰۰ – ۱۱:۰۰/);
});

test("BusinessHours: پیش‌فرض، خطای بازه و JSON فرم", () => {
  const html = render(h(K.BusinessHours, { name: "h", now: new Date(2026, 10, 7, 10) }));
  assert.match(html, /الان باز است/);
  assert.match(html, /جمعه تعطیل/);
  assert.match(html, /name="h" value="\[\{&quot;open&quot;:true/);
  const bad = render(h(K.BusinessHours, { name: "h", value: [{ open: true, ranges: [{ from: "12:00", to: "10:00" }] }, ...Array(6).fill({ open: false, ranges: [] })] }));
  assert.match(bad, /ساعت پایان باید بعد از شروع باشد/);
  assert.match(bad, /name="h" value=""/);
});

test("Chat: نقش‌ها، وضعیت و دکمه‌ها", () => {
  const html = render(h(K.ChatThread, {}, h(K.ChatMessage, { from: "user", status: "read" }, "سلام"), h(K.ChatMessage, { copyText: "x", onFeedback() {}, feedback: "up" }, "پاسخ")));
  assert.match(html, /role="log"/);
  assert.match(html, /data-from="user"/);
  assert.match(html, /aria-label="خوانده شد"/);
  assert.match(html, /aria-label="پاسخ خوب بود" aria-pressed="true"/);
  assert.match(html, /<span class="k-sr-only">شما: <\/span>/);
});

test("RichText: پاک‌سازی HTML در سرور", () => {
  const out = K.sanitizeRichText('<p>سلام<script>x</script><img src=x onerror=1></p><a href="javascript:1">x</a>');
  assert.doesNotMatch(out, /script|img|javascript|onerror|>x<\/p/);
  assert.equal(K.sanitizeRichText('<p dir="ltr" style="color:red" onclick="x">a <a href="https://k.ir" target="_blank">b</a></p>'), '<p dir="ltr">a <a href="https://k.ir" rel="noopener noreferrer nofollow">b</a></p>');
  assert.match(render(h(K.RichTextEditor, { defaultValue: "<p><b>متن</b></p>" })), /<b>متن<\/b>/);
});

test("StreamingText و CodeBlock", () => {
  assert.match(render(h(K.StreamingText, { text: "سلام دنیا", streaming: true })), /aria-busy="true"/);
  const code = render(h(K.CodeBlock, { code: "const a = 1; // x", language: "ts", lineNumbers: true }));
  assert.match(code, /k-code__t-keyword">const</);
  assert.match(code, /k-code__t-comment">\/\/ x</);
  assert.match(code, /dir="ltr" tabindex="0"/);
});

test("TimeClock: ۲۴ عدد در دو حلقه، عقربه و اسلایدر با متن کامل ساعت", () => {
  const html = render(h(K.TimeClock, { defaultValue: "21:40" }));
  assert.match(html, /role="slider"[^>]*aria-label="ساعت"/);
  assert.match(html, /aria-valuenow="21"/);
  assert.match(html, /aria-valuetext="۲۱:۴۰"/);
  assert.equal([...html.matchAll(/class="k-clock__num"/g)].length, 24);
  assert.equal([...html.matchAll(/data-ring="inner"/g)].length, 12, "۱ تا ۱۲ داخل، ۰۰ و ۱۳ تا ۲۳ بیرون");
  assert.match(html, /data-ring="outer" data-selected=""[^>]*>۲۱</);
  assert.match(html, /k-clock__hand[^>]*rotate:270deg/);
  assert.match(html, /aria-pressed="true" aria-label="ساعت ۲۱">۲۱</);
});

test("TimeClock: صفحهٔ دقیقه، min/max و بدون مقدار", () => {
  const html = render(h(K.TimeClock, { defaultValue: "08:10", defaultView: "minute", min: "08:05", max: "20:00" }));
  assert.match(html, /aria-label="دقیقه"/);
  assert.equal([...html.matchAll(/class="k-clock__num"/g)].length, 12);
  assert.match(html, /data-disabled=""[^>]*>۰۰</, "۰۸:۰۰ پیش از min است");
  assert.match(html, /data-selected=""[^>]*>۱۰</);
  const hours = render(h(K.TimeClock, { min: "08:00", max: "20:00" }));
  assert.equal([...hours.matchAll(/data-disabled=""/g)].length, 11, "۰۰ تا ۰۷ و ۲۱ تا ۲۳");
  assert.doesNotMatch(hours, /k-clock__hand/);
  assert.match(hours, />--</);
});

test("TimePicker: فیلد ساعت، دکمهٔ باز کردن و مقدار لاتین در فرم", () => {
  const html = render(h(K.TimePicker, { label: "ساعت جلسه", defaultValue: "09:30", name: "at" }));
  assert.match(html, /value="۰۹:۳۰"/);
  assert.match(html, /aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(html, /aria-label="انتخاب ساعت از روی ساعت، ۰۹:۳۰"/);
  assert.match(html, /<input type="hidden" name="at" value="09:30"\/>/);
  assert.doesNotMatch(render(h(K.TimePicker, { label: "x", readOnly: true })), /aria-haspopup/);
});

test("BillIdInput و PaymentIdInput: نوع قبض، مبلغ و خطا", () => {
  assert.match(render(h(K.BillIdInput, { defaultValue: "7748317800142" })), /k-bill__service" data-service="landline"[^>]*>تلفن ثابت/);
  assert.doesNotMatch(render(h(K.BillIdInput, { defaultValue: "7748317800143" })), /k-bill__service/);
  assert.match(render(h(K.PaymentIdInput, { billId: "7748317800142", defaultValue: "1770160" })), /۱٬۷۰۰ تومان/);
  assert.match(render(h(K.PaymentIdInput, { billId: "" })), /اول شناسهٔ قبض را وارد کنید/);
  assert.match(render(h(K.BillIdInput, { name: "bill", defaultValue: "۷۷۴۸۳۱۷۸۰۰۱۴۲" })), /name="bill" value="7748317800142"/);
});

test("DateRangePicker: میان‌برهای فصل و سال مالی", () => {
  const html = render(h(K.DateRangePicker, { fiscalPresets: true, today: day }));
  void html;
  const labels = K.fiscalRangePresets({ today: day }).map((p) => p.label);
  assert.deepEqual(labels, ["امروز", "۷ روز اخیر", "۳۰ روز اخیر", "این ماه", "ماه قبل", "فصل جاری", "فصل قبل", "سال مالی ۱۴۰۵", "سال مالی ۱۴۰۴"]);
  const fy = K.fiscalRangePresets({ today: day, startMonth: 4 }).at(-2);
  assert.equal(fy.label, "سال مالی ۱۴۰۵");
  const r = fy.range(day);
  assert.deepEqual([r.start.getFullYear(), r.start.getMonth() + 1, r.start.getDate()], [2026, 6, 22]);
});

test("Combobox: جستجوی فینگلیش و چیدمان اشتباه صفحه‌کلید", () => {
  const opt = (label) => ({ value: label, label });
  assert.equal(K.defaultFilter(opt("محمد"), "mohammad"), true);
  assert.equal(K.defaultFilter(opt("ایران"), "hdvhk"), true);
  assert.equal(K.defaultFilter(opt("كرمان"), "کرمان"), true);
  assert.equal(K.defaultFilter(opt("تبریز"), "shiraz"), false);
});

test("Invoice: جمع، تخفیف، مالیات و مبلغ به حروف", () => {
  const items = [{ description: "طراحی", quantity: 2, unitPrice: 5000000, discount: 100000 }, { description: "میزبانی", quantity: 1, unitPrice: 1000000 }];
  assert.deepEqual(K.invoiceTotals(items, 10), { subtotal: 11000000, discount: 100000, taxable: 10900000, vat: 1090000, payable: 11990000 });
  const html = render(h(K.Invoice, { number: "1001", date: day, seller: { name: "کاشی", economicCode: "10380284790" }, buyer: { name: "سارا" }, items, taxId: "A111222333444555666777" }));
  assert.match(html, /صورتحساب فروش کالا و خدمات/);
  assert.match(html, /۱۱٬۹۹۰٬۰۰۰/);
  assert.match(html, /یازده میلیون و نهصد و نود هزار ریال/);
  assert.match(html, /مالیات و عوارض ارزش افزوده \(۱۰٪\)/);
  assert.match(html, /۱۶\/۰۸\/۱۴۰۵|۱۴۰۵\/۰۸\/۱۶/);
  assert.match(render(h(K.Invoice, { variant: "proforma", number: "1", date: day, validUntil: day, seller: { name: "a" }, buyer: { name: "b" }, items: [] })), /پیش‌فاکتور/);
});

test("Gantt: سرستون شمسی، تعطیلی، وابستگی و نوار قابل کیبورد", () => {
  const html = render(h(K.Gantt, {
    tasks: [
      { id: "a", name: "طراحی", start: new Date(2026, 10, 1), end: new Date(2026, 10, 5), progress: 40 },
      { id: "b", name: "پیاده‌سازی", start: new Date(2026, 10, 6), end: new Date(2026, 10, 12), dependsOn: ["a"] },
      { id: "m", name: "تحویل", start: new Date(2026, 10, 13), end: new Date(2026, 10, 13), milestone: true },
    ],
    today: day, onTaskChange() {},
  }));
  assert.match(html, /آبان ۱۴۰۵/);
  assert.match(html, /role="table"/);
  assert.match(html, /aria-label="طراحی، از [^"]+، ۴۰٪ انجام‌شده"/);
  assert.match(html, /وابسته به طراحی/);
  assert.match(html, /class="k-gantt__dep"/);
  assert.match(html, /data-milestone/);
  assert.match(html, /data-off/);
  assert.match(html, /k-gantt__now/);
});

test("SignaturePad، ImageCropper، InfiniteScroll، VirtualList و DataTable حرفه‌ای", () => {
  const sig = render(h(K.SignaturePad, { label: "امضای قرارداد", name: "sig", required: true }));
  assert.match(sig, /role="radiogroup"/);
  assert.match(sig, /aria-label="کادر امضا، امضا خالی است\."/);
  assert.match(sig, /name="sig"/);
  assert.match(render(h(K.ImageCropper, { src: "/a.jpg", shape: "circle" })), /data-shape="circle"[\s\S]*role="application"[\s\S]*type="range"/);
  const inf = render(h(K.InfiniteScroll, { hasMore: true, loading: true, onLoadMore() {}, label: "اخبار" }, h("article", null, "x")));
  assert.match(inf, /role="feed" aria-label="اخبار" aria-busy="true"/);
  assert.match(inf, /در حال بارگذاری موارد بیشتر/);
  assert.match(render(h(K.InfiniteScroll, { hasMore: false, onLoadMore() {} }, "x")), /همهٔ موارد نمایش داده شد/);
  const vl = render(h(K.VirtualList, { items: Array.from({ length: 10000 }, (_, i) => `مورد ${i}`), renderItem: (x) => x, estimateSize: 40 }));
  assert.match(vl, /role="list" aria-label="فهرست ۱۰۰۰۰ موردی"/);
  assert.match(vl, /aria-setsize="10000"/);
  assert.ok((vl.match(/role="listitem"/g) ?? []).length < 40, "فقط موردهای دیده‌شده ساخته می‌شوند");
  assert.match(vl, /block-size:400000px/);
  const dt = render(h(K.DataTable, {
    caption: "سفارش‌ها", getRowId: (r) => r.id, exportable: true, onCellEdit() {},
    rows: [{ id: "1", name: "الف", total: 10 }],
    columns: [{ key: "name", header: "نام", pin: "start" }, { key: "total", header: "مبلغ", numeric: true, editable: true }],
  }));
  assert.match(dt, /k-table--pinned/);
  assert.match(dt, /k-table__pin/);
  assert.match(dt, /خروجی اکسل/);
  assert.match(dt, /class="k-table__editable" role="button" tabindex="0"/);
});

test("xlsx: React همان نویسندهٔ persian را صادر می‌کند", () => {
  const b = K.toXlsx(["a"], [[1]]);
  assert.equal(b[0], 0x50);
});
