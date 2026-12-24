// باگ‌هایی که در بازبینی دسامبر ۲۰۲۶ پیدا و درست شدند؛ هر تست یک باگ را قفل می‌کند
import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

test("parseTime: متن بدون رقم زمان نیست (پیش‌تر ۰۰:۰۰ برمی‌گشت)", () => {
  assert.equal(P.parseTime("abc"), null);
  assert.equal(P.parseTime("ساعت نه"), null);
  assert.equal(P.parseTime(":"), null);
  assert.deepEqual(P.parseTime("0"), { hours: 0, minutes: 0 });
  assert.deepEqual(P.parseTime("۰۰:۰۰"), { hours: 0, minutes: 0 });
});

test("formatMoney فشرده: گرد شدن به مقیاس بزرگ‌تر می‌رود", () => {
  assert.equal(P.formatMoney(999_999, { compact: true }), "۱ میلیون تومان");
  assert.equal(P.formatMoney(999_999_999, { compact: true }), "۱ میلیارد تومان");
  assert.equal(P.formatMoney(999_999_999_999, { compact: true }), "۱ همت");
  // ریال «همت» ندارد، پس در میلیارد می‌ماند
  assert.equal(P.formatMoney(999_999_999_999, { unit: "rial", from: "rial", compact: true }), "۱٬۰۰۰ میلیارد ریال");
  assert.equal(P.formatMoney(999_999, { compact: true, locale: "en" }), "1 million Toman");
  assert.equal(P.formatMoney(999_949, { compact: true }), "۹۹۹٫۹۵ هزار تومان");
});

test("formatMoney: «−۰» نشان داده نمی‌شود", () => {
  assert.equal(P.formatMoney(-0.4), "۰ تومان");
  assert.equal(P.formatMoney(-4, { from: "rial" }), "۰ تومان");
  assert.equal(P.formatMoney(-1250), "−۱٬۲۵۰ تومان");
});

test("formatNumber: ممیز فارسی، منفی و ورودی متنی", () => {
  assert.equal(P.formatNumber(1234.5), "۱٬۲۳۴٫۵");
  assert.equal(P.formatNumber(1234.5, { digits: "latin" }), "1,234.5");
  assert.equal(P.formatNumber("-1250"), "-۱٬۲۵۰");
  assert.equal(P.formatNumber("−۱٬۲۵۰٫۷۵", { digits: "latin" }), "-1,250.75");
  assert.equal(P.formatNumber("12.5"), "۱۲٫۵");
  assert.equal(P.formatNumber("1.250.000", { digits: "latin" }), "1,250,000");
  assert.equal(P.formatNumber("۱۲۵۰ تومان", { digits: "latin" }), "1,250");
  assert.equal(P.formatNumber(""), "");
  assert.equal(P.formatNumber("abc"), "");
  assert.equal(P.formatNumber(-0), "۰");
});

test("parseNumber: ارقام و جداکننده‌های فارسی", () => {
  assert.equal(P.parseNumber("۱٬۲۵۰٫۵"), 1250.5);
  assert.equal(P.parseNumber("-۳"), -3);
  assert.equal(P.parseNumber("1."), 1);
  assert.equal(P.parseNumber(".5"), 0.5);
  assert.equal(P.parseNumber("-"), null);
  assert.equal(P.parseNumber(""), null);
});

test("toXlsx بدون شمسی: تاریخ محلی، نه UTC (در ایران یک روز عقب می‌رفت)", () => {
  const xml = new TextDecoder().decode(P.toXlsx(["d"], [[new Date(2026, 0, 5)]], { jalali: false }));
  assert.match(xml, />2026-01-05</);
});

test("invalidRanges: بازهٔ شبانه معتبر است، مثل isOpenAt", () => {
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "22:00", to: "02:00" }] }), []);
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "09:00", to: "09:00" }] }), [0]);
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "۹", to: "x" }] }), [0]);
  // ۲۲ تا ۲ با ۱ تا ۳ بامداد هم‌پوشانی دارد
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "22:00", to: "02:00" }, { from: "01:00", to: "03:00" }] }), [0, 1]);
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "09:00", to: "13:00" }, { from: "18:00", to: "01:00" }] }), []);
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "18:00", to: "06:00" }] }), [], "۱۲ ساعت شبانه");
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "12:00", to: "10:00" }] }), [0], "۲۲ ساعت: اشتباه تایپی");
  // ترتیب عددی، نه متنی ([10, 2] → [2, 10])
  const ranges = Array.from({ length: 11 }, (_, i) => ({ from: `${String(i + 1).padStart(2, "0")}:00`, to: `${String(i + 1).padStart(2, "0")}:30` }));
  ranges[10] = { from: "03:10", to: "03:20" };
  assert.deepEqual(P.invalidRanges({ open: true, ranges }), [2, 10]);
});

test("formatRelative: ۶۰ دقیقه یعنی ۱ ساعت و ۱۲ ماه یعنی ۱ سال", () => {
  const now = new Date(2026, 9, 27, 15, 0);
  assert.equal(P.formatRelative(new Date(now.getTime() - 59.6 * 60_000), { now }), "۱ ساعت پیش");
  assert.equal(P.formatRelative(new Date(now.getTime() - 59 * 60_000), { now }), "۵۹ دقیقه پیش");
  assert.equal(P.formatRelative(new Date(2025, 9, 28, 15, 0), { now }), "۱ سال پیش");
  assert.equal(P.formatRelative(new Date(2025, 11, 1, 15, 0), { now }), "۱۱ ماه پیش");
});

test("fromISODate: سال‌های زیر ۱۰۰ همان سال‌اند، نه ۱۹xx", () => {
  assert.equal(P.fromISODate("0050-01-01").getFullYear(), 50);
  assert.equal(P.fromISODate("0050-02-30"), null);
});

test("تاریخ نامعتبر: formatJalali و formatRelative متن خالی، toJalali خطای روشن", () => {
  const bad = new Date("");
  assert.equal(P.formatJalali(bad), "");
  assert.equal(P.formatJalali(bad, { style: "full" }), "");
  assert.equal(P.formatRelative(bad), "");
  assert.throws(() => P.toJalali(bad), /Invalid Date/);
});

test("fixPersianText: رقم داخل نشانی، ایمیل و کد لاتین دست نمی‌خورد", () => {
  const fix = (t) => P.fixPersianText(t).text;
  assert.equal(fix("سایت example.com/page2 را ببینید"), "سایت example.com/page2 را ببینید");
  assert.equal(fix("ایمیل a1@b.ir را"), "ایمیل a1@b.ir را");
  assert.equal(fix("کد SKU_12 موجود"), "کد SKU_12 موجود");
  assert.equal(fix("از 2 تا 3 ساعت"), "از ۲ تا ۳ ساعت");
  // تاریخ و ساعت یکجا تبدیل می‌شوند، نه تکه‌تکه
  assert.equal(fix("تاریخ 1403/05/12 است"), "تاریخ ۱۴۰۳/۰۵/۱۲ است");
  assert.equal(fix("ساعت 12:30 است"), "ساعت ۱۲:۳۰ است");
});

test("matchRange: اندیس روی متن اصلی، با اعراب، نیم‌فاصله و ي عربی", () => {
  const cut = (t, q) => { const r = P.matchRange(t, q); return r && t.slice(r[0], r[1]); };
  assert.equal(cut("مُحَمَّد رضا", "رضا"), "رضا");
  assert.equal(cut("مُحَمَّد رضا", "محمد"), "مُحَمَّد");
  assert.equal(cut("می‌خواهم", "میخوا"), "می‌خوا");
  assert.equal(cut("  تهران", "تهر"), "تهر");
  assert.equal(cut("كيك ۱۲", "کیک 12"), "كيك ۱۲");
  assert.equal(P.matchRange("تهران", "x"), null);
  assert.equal(P.matchRange("تهران", "  "), null);
});

// ── دور پنجم ─────────────────────────────────────────────────────────────────
test("isValidCardNumber: ۱۶ رقم تکراری کارت نیست (۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰ پذیرفته می‌شد)", () => {
  assert.equal(P.isValidCardNumber("0000000000000000"), false);
  assert.equal(P.isValidCardNumber("0000 0000 0000 0000"), false);
  assert.equal(P.isValidCardNumber("6037991000000012"), true);
});

test("formatMoney: مبلغ نامعتبر متن خالی است، نه «تومان» تنها", () => {
  assert.equal(P.formatMoney(NaN), "");
  assert.equal(P.formatMoney(Infinity), "");
  assert.equal(P.formatMoney(0), "۰ تومان");
});

test("getIranHoliday: تاریخ نامعتبر تعطیلی ندارد و خطا نمی‌دهد", () => {
  assert.equal(P.getIranHoliday(new Date("x")), null);
  assert.equal(P.getIranHoliday(new Date(2026, 2, 21), { lunar: false }), "عید نوروز");
});

test("numberToWords: NaN خطای روشن می‌دهد، نه خطای داخلی BigInt", () => {
  assert.throws(() => P.numberToWords(NaN), /numberToWords/);
  assert.throws(() => P.numberToWords(Infinity), /numberToWords/);
});

// ── دور ششم ──────────────────────────────────────────────────────────────────
test("parseTime: «بعدازظهر» و «صبح» حساب می‌شوند (پیش‌تر «۲:۳۰ بعدازظهر» ۰۲:۳۰ می‌شد)", () => {
  assert.deepEqual(P.parseTime("۲:۳۰ بعدازظهر"), { hours: 14, minutes: 30 });
  assert.deepEqual(P.parseTime("۲:۳۰ بعد از ظهر"), { hours: 14, minutes: 30 });
  assert.deepEqual(P.parseTime("۵ ب.ظ"), { hours: 17, minutes: 0 });
  assert.deepEqual(P.parseTime("۴ عصر"), { hours: 16, minutes: 0 });
  assert.deepEqual(P.parseTime("9:30pm"), { hours: 21, minutes: 30 });
  assert.deepEqual(P.parseTime("12 pm"), { hours: 12, minutes: 0 });
  assert.deepEqual(P.parseTime("۹ صبح"), { hours: 9, minutes: 0 });
  assert.deepEqual(P.parseTime("۱۲ ق.ظ"), { hours: 0, minutes: 0 });
  assert.equal(P.parseTime("۱۵ بعدازظهر"), null);
  assert.deepEqual(P.parseTime("14:30"), { hours: 14, minutes: 30 });
});

test("fixPersianText: ویرگول بی‌فاصله بین دو واژهٔ فارسی هم «،» می‌شود", () => {
  assert.equal(P.fixPersianText("تهران,اصفهان,شیراز").text, "تهران، اصفهان، شیراز");
  assert.equal(P.fixPersianText("a,b").text, "a,b");
});

test("fixPersianText: عدد لاتین با جداکنندهٔ فارسی تبدیل می‌شود (پیش‌تر «۱,۵۰۰,۰۰۰»)", () => {
  assert.equal(P.fixPersianText("قیمت 1,500,000 تومان").text, "قیمت ۱٬۵۰۰٬۰۰۰ تومان");
  assert.equal(P.fixPersianText("وزن 2.5 کیلو").text, "وزن ۲٫۵ کیلو");
  // معنای دوپهلو دست نمی‌خورد
  assert.equal(P.fixPersianText("آی‌پی 192.168.1.1").text, "آی‌پی ۱۹۲.۱۶۸.۱.۱");
  assert.equal(P.fixPersianText("کد 12,34").text, "کد ۱۲,۳۴");
  assert.equal(P.fixPersianText("تاریخ 1403/05/12").text, "تاریخ ۱۴۰۳/۰۵/۱۲");
});

test("null و undefined در توابع متن، تاریخ و جستجو مثل متن خالی است", () => {
  for (const v of [null, undefined]) {
    assert.equal(P.parseJalali(v), null);
    assert.equal(P.parseTime(v), null);
    assert.equal(P.normalizePersian(v), "");
    assert.equal(P.fixPersianText(v).text, "");
    assert.equal(P.fixPersianText(v).count, 0);
    assert.equal(P.fixKeyboardLayout(v), "");
    assert.equal(P.looksLikeWrongLayout(v), false);
    assert.deepEqual(P.findBidiControls(v), []);
    assert.equal(P.searchEmoji(v).length, P.emojiList().length);
    assert.equal(P.plateLetterFromKey(v), null);
    assert.deepEqual(P.persianFilter(["الف", "ب"], v), ["الف", "ب"]);
  }
});
