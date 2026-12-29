// باگ‌هایی که در جستجوی سراسری زمستان ۱۴۰۵ پیدا شد؛ هر مورد پیش از اصلاح شکست می‌خورد.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as P from "../dist/index.js";

test("formatNumber: عدد منفی خیلی کوچک «۰» است، نه «-۰»", () => {
  assert.equal(P.formatNumber(-0.0001), "۰");
  assert.equal(P.formatNumber(-0), "۰");
  assert.equal(P.formatNumber(-0.5), "-۰٫۵");
});

test("parseNumber: نمایش نمایی جاوااسکریپت", () => {
  assert.equal(P.parseNumber("1.5e21"), 1.5e21);
  assert.equal(P.parseNumber(String(1e-7)), 1e-7);
  assert.equal(P.parseNumber("۱۲ عدد"), 12);
});

test("formatMoney compact: جداکنندهٔ هزارگان", () => {
  assert.equal(P.formatMoney(1234.5e12, { compact: true }), "۱٬۲۳۴٫۵ همت");
  assert.equal(P.formatMoney(1.2e12, { compact: true, locale: "en" }), "1,200 billion Toman");
});

test("getIranHoliday و toISODate: تاریخ «ندارد» خطا نمی‌دهد", () => {
  assert.equal(P.getIranHoliday(P.fromISODate("0001-01-01")), null);
  assert.equal(P.toISODate(new Date(NaN)), "");
  assert.equal(P.toISODate(P.fromISODate("0700-01-02")), "0700-01-02");
  assert.equal(P.fromISODate(null), null);
});

test("isValidIban: نویسه‌های نامرئی کپی‌شده", () => {
  for (const s of ["\u200eIR062960000000100324200001\u200f", "IR06\u200c2960000000100324200001", "\u2066IR062960000000100324200001\u2069"]) assert.equal(P.isValidIban(s), true, JSON.stringify(s));
  assert.equal(P.isValidIban("IR06x2960000000100324200001"), false);
});

test("parseTime: «شب» و «ظهر»", () => {
  const f = (s) => P.formatTime(P.parseTime(s));
  assert.deepEqual(["۱۲ شب", "۱۱:۳۰ شب", "۲ شب", "۱۲ ظهر", "۱ ظهر", "۱۲:۳۰ بعدازظهر", "22 شب"].map(f), ["00:00", "23:30", "02:00", "12:00", "13:00", "12:30", "22:00"]);
});

test("fixKeyboardLayout: Caps Lock روشن", () => {
  assert.equal(P.fixKeyboardLayout("SGHL"), "سلام");
  assert.equal(P.fixKeyboardLayout("Hf"), "آب");
});

test("fixPersianText: یک بار کافی است، و آیکن‌فونت و متن بلند خراب نمی‌شود", () => {
  assert.equal(P.fixPersianText("کتاب ها, خوب").text, "کتاب\u200cها، خوب");
  assert.equal(P.fixPersianText("آیکن \ue000 با کد A1 و B2").text, "آیکن \ue000 با کد A1 و B2");
  const long = "متن " + Array.from({ length: 9000 }, (_, i) => `A${i}`).join(" ");
  assert.equal(P.fixPersianText(long).text, long);
});

test("toXlsx: ۲۰۰ هزار ردیف، نام برگهٔ غیرمجاز، نویسهٔ غیرمجاز و تاریخ نامعتبر", () => {
  assert.ok(P.toXlsx(["الف"], Array.from({ length: 200_000 }, (_, i) => [i])).length > 1e6);
  const x = new TextDecoder().decode(P.toXlsx(["a"], [["x\uFFFFy"], [new Date(NaN)]], { jalali: false, sheetName: "گزارش [۱]/۲:" }));
  assert.ok(!x.includes("\uFFFF") && !x.includes("NaN"));
  assert.ok(x.includes('sheet name="گزارش -۱--۲-"'));
  assert.ok(!new TextDecoder().decode(P.toXlsx([], [])).includes("<cols></cols>"));
});

test("تقویم: ۱۳۰۰ تا ۱۵۰۰ روزبه‌روز با Intl یکی است", () => {
  const f = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
  for (let t = Date.UTC(1921, 2, 21); t < Date.UTC(2122, 2, 21); t += 864e5) {
    const u = new Date(t), o = Object.fromEntries(f.formatToParts(u).map((x) => [x.type, Number(x.value)]));
    const j = P.toJalali(new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()));
    if (j.jy !== o.year || j.jm !== o.month || j.jd !== o.day) assert.fail(u.toISOString());
  }
});

test("parseTime: «پیش از ظهر» و «بامداد»", async () => {
  const { parseTime: p } = await import("../dist/index.js");
  assert.deepEqual(p("۲ پیش از ظهر"), { hours: 2, minutes: 0 });
  assert.deepEqual(p("۱۲:۱۵ بامداد"), { hours: 0, minutes: 15 });
});

test("matchFilter: مقدار فقط‌فاصله شرط ناقص است", async () => {
  const { matchFilter } = await import("../dist/index.js");
  const fields = [{ name: "a", label: "الف", type: "text" }];
  for (const operator of ["contains", "notContains", "eq"]) assert.equal(matchFilter({ a: "سلام" }, { combinator: "and", rules: [{ field: "a", operator, value: " " }] }, fields), true);
});
