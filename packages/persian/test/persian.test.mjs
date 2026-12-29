import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];

test("تبدیل شمسی: روزبه‌روز برابر با تقویم persian در Intl (۱۳۰۰ تا ۱۵۰۰)", () => {
  const fmt = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", day: "numeric" });
  const start = P.toGregorian(1300, 1, 1);
  let checked = 0;
  for (let d = new Date(start); d.getFullYear() < 2121; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const parts = Object.fromEntries(fmt.formatToParts(d).map((p) => [p.type, p.value]));
    const want = { jy: Number(parts.year), jm: Number(parts.month), jd: Number(parts.day) };
    const got = P.toJalali(d);
    if (got.jy !== want.jy || got.jm !== want.jm || got.jd !== want.jd) {
      assert.fail(`${d.toDateString()}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
    }
    // برعکس هم باید همان روز را بدهد
    assert.deepEqual(ymd(P.toGregorian(got.jy, got.jm, got.jd)), ymd(d));
    checked++;
  }
  assert.ok(checked > 72900, `only ${checked} days checked`);
});

test("تاریخ‌های شناخته‌شده", () => {
  assert.deepEqual(ymd(P.toGregorian(1403, 1, 1)), [2024, 3, 20]);
  assert.deepEqual(ymd(P.toGregorian(1404, 1, 1)), [2025, 3, 21]);
  assert.deepEqual(P.toJalali(new Date(2025, 2, 20)), { jy: 1403, jm: 12, jd: 30 });
  assert.equal(P.isLeapJalaliYear(1403), true);
  assert.equal(P.isLeapJalaliYear(1404), false);
  assert.equal(P.jalaliMonthLength(1404, 12), 29);
  assert.equal(P.jalaliWeekday(new Date(2024, 2, 23)), 0); // شنبه
});

test("قالب‌بندی و خواندن تاریخ", () => {
  const d = new Date(2024, 7, 2); // ۱۲ مرداد ۱۴۰۳
  assert.equal(P.formatJalali(d), "۱۴۰۳/۰۵/۱۲");
  assert.equal(P.formatJalali(d, { style: "long" }), "۱۲ مرداد ۱۴۰۳");
  assert.equal(P.formatJalali(d, { style: "full", digits: "latin" }), "جمعه 12 مرداد 1403");
  assert.deepEqual(ymd(P.parseJalali("۱۴۰۳/۵/۱۲")), [2024, 8, 2]);
  assert.deepEqual(ymd(P.parseJalali("1403-05-12")), [2024, 8, 2]);
  assert.equal(P.parseJalali("1404/12/30"), null); // ۱۴۰۴ کبیسه نیست
  assert.equal(P.parseJalali("سلام"), null);
});

test("ارقام فارسی", () => {
  assert.equal(P.toFaDigits(1403), "۱۴۰۳");
  assert.equal(P.toEnDigits("۱۴۰۳ و ٢٥"), "1403 و 25");
  assert.equal(P.onlyDigits("۰۹۱۲-۳۴۵ 67"), "091234567");
  assert.equal(P.formatNumber(1250000), "۱٬۲۵۰٬۰۰۰");
  assert.equal(P.formatNumber("۱۲۵۰", { digits: "latin" }), "1,250");
});

test("کد ملی", () => {
  assert.equal(P.isValidNationalId("0013542419"), true);
  assert.equal(P.isValidNationalId("۰۰۱۳۵۴۲۴۱۹"), true);
  assert.equal(P.isValidNationalId("001-354241-9"), true);
  assert.equal(P.isValidNationalId("0013542418"), false);
  assert.equal(P.isValidNationalId("1111111111"), false);
  assert.equal(P.isValidNationalId("12345"), false);
  // همهٔ رقم‌های کنترل ممکن: برای ۹ رقم ثابت فقط دقیقاً یک رقم کنترل معتبر است
  const valid = [...Array(10).keys()].filter((c) => P.isValidNationalId(`123456789${c}`));
  assert.equal(valid.length, 1);
});

test("شماره کارت", () => {
  assert.equal(P.isValidCardNumber("4111 1111 1111 1111"), true); // عدد آزمایشی استاندارد Luhn
  assert.equal(P.isValidCardNumber("4111111111111112"), false);
  assert.equal(P.isValidCardNumber("411111111111111"), false);
  assert.equal(P.formatCardNumber("۶۰۳۷۹۹۱۲۳۴"), "6037 9912 34");
  assert.equal(P.getBankByCard("6037 99")?.name, "بانک ملی");
  assert.equal(P.getBankByCard("6104 33")?.name, "بانک ملت");
  assert.equal(P.getBankByCard("1234 56"), null);
  assert.equal(P.getBankByCard("6037"), null);
});

test("تاریخ ISO محلی، بدون جابه‌جایی منطقهٔ زمانی", () => {
  const d = new Date(2026, 8, 18); // نیمه‌شب محلی
  assert.equal(P.toISODate(d), "2026-09-18");
  assert.deepEqual(ymd(P.fromISODate("2026-09-18")), [2026, 9, 18]);
  assert.equal(P.fromISODate("2026-02-30"), null);
  assert.equal(P.fromISODate("18/09/2026"), null);
});

// شبای معتبر می‌سازد (مستقل از کد پکیج، با BigInt)
function makeIban(bban22) {
  const check = 98n - (BigInt(bban22 + "182700") % 97n);
  return "IR" + String(check).padStart(2, "0") + bban22;
}

test("شبا", () => {
  const iban = makeIban("0170000000123456789001"); // کد بانک ۰۱۷ = ملی
  assert.equal(P.isValidIban(iban), true);
  assert.equal(P.isValidIban(iban.toLowerCase()), true);
  assert.equal(P.isValidIban(P.toFaDigits(iban.slice(2))), true); // بدون IR و با ارقام فارسی
  assert.equal(P.isValidIban(iban.slice(0, -1) + ((Number(iban.at(-1)) + 1) % 10)), false);
  assert.equal(P.isValidIban("IR12"), false);
  assert.equal(P.getBankByIban(iban)?.name, "بانک ملی");
  assert.equal(P.getBankByIban(makeIban("0120000000000000000001"))?.name, "بانک ملت");
  assert.equal(P.formatIban(iban).split(" ").length, 7);
  assert.equal(P.formatIban(iban).replace(/ /g, ""), iban);
  // هر رقم اشتباه یا جابه‌جایی دو رقم مجاور باید رد شود
  for (let i = 4; i < 26; i++) {
    const bad = iban.slice(0, i) + ((Number(iban[i]) + 3) % 10) + iban.slice(i + 1);
    assert.equal(P.isValidIban(bad), false, `digit ${i}`);
  }
});

test("موبایل", () => {
  for (const v of ["09123456789", "+989123456789", "00989123456789", "989123456789", "9123456789", "۰۹۱۲ ۳۴۵ ۶۷۸۹"]) {
    assert.equal(P.normalizeMobile(v), "09123456789", v);
    assert.equal(P.isValidMobile(v), true, v);
  }
  assert.equal(P.isValidMobile("0912345678"), false);
  assert.equal(P.isValidMobile("08123456789"), false);
  assert.equal(P.getMobileOperator("0912")?.name, "همراه اول");
  assert.equal(P.getMobileOperator("0935")?.name, "ایرانسل");
  assert.equal(P.getMobileOperator("0921")?.name, "رایتل");
  assert.equal(P.getMobileOperator("09961234567")?.name, "همراه اول");
  assert.equal(P.getMobileOperator("09231234567")?.name, "رایتل");
  assert.equal(P.getMobileOperator("09001234567")?.name, "ایرانسل");
  assert.equal(P.getMobileOperator("09981234567")?.name, "شاتل موبایل");
  assert.equal(P.getMobileOperator("09991234567")?.name, "آپتل");
  assert.equal(P.getMobileOperator("09998123456")?.name, "آرین تل");
  assert.equal(P.getMobileOperator("09999123456")?.name, "سامانتل");
  assert.equal(P.getMobileOperator("09321234567")?.name, "تالیا");
  assert.equal(P.getMobileOperator("09951234567"), null);
  assert.equal(P.getMobileOperator("09"), null);
  assert.equal(P.formatMobile("09123456789"), "0912 345 6789");
  assert.equal(P.formatMobile("09123"), "0912 3");
});

test("عدد به حروف", () => {
  const cases = {
    0: "صفر", 7: "هفت", 13: "سیزده", 21: "بیست و یک", 105: "صد و پنج", 320: "سیصد و بیست",
    1000: "هزار", 1001: "هزار و یک", 2000: "دو هزار", 21000: "بیست و یک هزار",
    1250000: "یک میلیون و دویست و پنجاه هزار", 1000000000: "یک میلیارد",
    1002003: "یک میلیون و دو هزار و سه", [-45]: "منفی چهل و پنج",
  };
  for (const [n, w] of Object.entries(cases)) assert.equal(P.numberToWords(Number(n)), w, n);
  assert.equal(P.numberToWords(123456789012345n).startsWith("صد و بیست و سه تریلیون"), true);
  assert.throws(() => P.numberToWords(10n ** 15n));
});

test("یکدست‌سازی متن", () => {
  assert.equal(P.normalizePersian("علي كريمي"), "علی کریمی");
  assert.equal(P.normalizePersian("مـــدرسه"), "مدرسه");
  assert.equal(P.normalizePersian("كتاب‌‌ها  ي ١٢", { digits: "fa" }), "کتاب‌ها ی ۱۲");
  assert.equal(P.normalizePersian("سلامٌ"), "سلام");
});

test("زمان نسبی", () => {
  const now = new Date(2026, 9, 27, 15, 0, 0); // ۵ آبان ۱۴۰۵، ساعت ۱۵
  const at = (ms) => P.formatRelative(new Date(now.getTime() + ms), { now });
  const M = 60_000, H = 60 * M, D = 24 * H;
  assert.equal(at(-10_000), "همین الان");
  assert.equal(at(-5 * M), "۵ دقیقه پیش");
  assert.equal(at(20 * M), "۲۰ دقیقه دیگر");
  assert.equal(at(-3 * H), "۳ ساعت پیش");
  assert.equal(P.formatRelative(new Date(2026, 9, 26, 23, 0), { now }), "دیروز"); // ۱۶ ساعت قبل ولی روز قبل
  assert.equal(P.formatRelative(new Date(2026, 9, 28, 9, 0), { now }), "فردا");
  assert.equal(at(-3 * D), "۳ روز پیش");
  assert.equal(at(-15 * D), "۲ هفته پیش");
  assert.equal(at(-95 * D), "۳ ماه پیش");
  assert.equal(at(-800 * D), "۲ سال پیش");
  assert.equal(P.formatRelative(new Date(now.getTime() - 5 * M), { now, digits: "latin" }), "5 دقیقه پیش");
});

test("کد پستی: اعتبارسنجی و قالب", () => {
  assert.equal(P.isValidPostalCode("1193653471"), true);
  assert.equal(P.isValidPostalCode("۱۱۹۳۶-۵۳۴۷۱"), true);
  assert.equal(P.isValidPostalCode("0193653471"), false); // شروع با ۰
  assert.equal(P.isValidPostalCode("1111153471"), false); // تکرار
  assert.equal(P.isValidPostalCode("119365347"), false);
  assert.equal(P.formatPostalCode("1193653471"), "11936-53471");
});

test("پلاک خودرو: اعتبارسنجی و متن", () => {
  const p = { first: "12", letter: "ب", middle: "345", region: "67" };
  assert.equal(P.isValidPlate(p), true);
  assert.equal(P.isValidPlate({ ...p, letter: "x" }), false);
  assert.equal(P.isValidPlate({ ...p, middle: "045" }), false);
  assert.equal(P.formatPlate(p), "۱۲ ب ۳۴۵ ایران ۶۷");
  assert.equal(P.plateType("ب"), "private");
  assert.equal(P.plateType("ت"), "taxi");
  assert.equal(P.plateType("الف"), "government");
});

test("زمان: خواندن و قالب", () => {
  assert.deepEqual(P.parseTime("۹:۵"), { hours: 9, minutes: 5 });
  assert.deepEqual(P.parseTime("2145"), { hours: 21, minutes: 45 });
  assert.deepEqual(P.parseTime("8"), { hours: 8, minutes: 0 });
  assert.equal(P.parseTime("25:00"), null);
  assert.equal(P.formatTime({ hours: 9, minutes: 5 }), "09:05");
});

test("تلفن ثابت: پیش‌شمارهٔ استان، اعتبارسنجی و قالب", () => {
  assert.equal(P.normalizeLandline("+98 21 8877 6655"), "02188776655");
  assert.equal(P.getLandlineProvince("031"), "اصفهان");
  assert.equal(P.getLandlineProvince("۰۲۱۸۸"), "تهران");
  assert.equal(P.isValidLandline("02188776655"), true);
  assert.equal(P.isValidLandline("02908776655"), false); // پیش‌شمارهٔ ناموجود
  assert.equal(P.isValidLandline("02108776655"), false); // شمارهٔ محلی با ۰
  assert.equal(P.formatLandline("02188776655"), "021 8877 6655");
});

test("کارت: بانک‌های ادغام‌شده در سپه", () => {
  assert.equal(P.getBankByCard("6273 81")?.slug, "ansar");
  assert.equal(P.getBankByCard("639599")?.name, "بانک قوامین");
});

test("استان‌ها: ۳۱ استان و هماهنگ با پیش‌شمارهٔ تلفن", () => {
  assert.equal(P.PROVINCES.length, 31);
  for (const p of P.PROVINCES) assert.equal(P.getLandlineProvince("0" + p.areaCode), p.name);
});

test("تعطیلات: نوروز، ۲۲ بهمن، جمعه و تعطیلی اضافه", () => {
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 1, 1)), "عید نوروز، عید فطر");
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 11, 22)), "پیروزی انقلاب اسلامی");
  assert.equal(P.getIranHoliday(new Date(2026, 9, 30)), "جمعه"); // جمعه ۸ آبان ۱۴۰۵
  assert.equal(P.getIranHoliday(new Date(2026, 9, 30), { friday: false }), null);
  assert.equal(P.getIranHoliday(new Date(2026, 9, 27)), null);
  assert.equal(P.getIranHoliday(new Date(2026, 2, 20), { extra: { "2026-03-20": "عید فطر" } }), "عید فطر");
});

test("شناسهٔ ملی حقوقی: رقم کنترل و ساختار", () => {
  assert.equal(P.isValidLegalId("10380284790"), true);
  assert.equal(P.isValidLegalId("۱۰۳۸۰۲۸۴۷۹۰"), true);
  assert.equal(P.isValidLegalId("10380284791"), false);
  assert.equal(P.isValidLegalId("10300000000"), false);
  assert.equal(P.isValidLegalId("1038028479"), false);
});

test("صفحه‌کلید اشتباه: تبدیل و تشخیص", () => {
  assert.equal(P.fixKeyboardLayout("sghl o,fd?"), "سلام خوبی؟");
  assert.equal(P.fixKeyboardLayout("lnvsi"), "مدرسه");
  assert.equal(P.fixKeyboardLayout("لخخلمث", "en"), "google");
  assert.equal(P.looksLikeWrongLayout("sghl o,fd"), true);
  assert.equal(P.looksLikeWrongLayout("hello world"), false);
  assert.equal(P.looksLikeWrongLayout("سلام"), false);
});

test("مبلغ: تومان، ریال و حالت خلاصه", () => {
  assert.equal(P.formatMoney(1250000), "۱٬۲۵۰٬۰۰۰ تومان");
  assert.equal(P.formatMoney(1250000, { compact: true }), "۱٫۲۵ میلیون تومان");
  assert.equal(P.formatMoney(125000000, { from: "rial", compact: true }), "۱۲٫۵ میلیون تومان");
  assert.equal(P.formatMoney(5000, { unit: "rial" }), "۵۰٬۰۰۰ ریال");
  assert.equal(P.formatMoney(3.2e12, { compact: true }), "۳٫۲ همت");
  assert.equal(P.formatMoney(-2000, { digits: "latin", showUnit: false }), "−2,000");
});

test("ویرایش نگارشی: عربی، نیم‌فاصله، علامت‌ها و ارقام", () => {
  const r = P.fixPersianText("كتاب ها را مي خوانم , چرا ? 12 صفحه  خواندم .");
  assert.equal(r.text, "کتاب‌ها را می‌خوانم، چرا؟ ۱۲ صفحه خواندم.");
  assert.equal(r.fixes.arabic, 2);
  assert.equal(r.fixes.zwnj, 2);
  assert.equal(P.fixPersianText("متن درست است.").count, 0);
  assert.equal(P.fixPersianText("version 2 of app").count, 0);
});

test("شهرها: هر ۳۱ استان، مرکز هر استان در فهرست، بدون تکرار و نام‌های تمیز", () => {
  assert.deepEqual(Object.keys(P.CITIES).sort(), P.PROVINCES.map((p) => p.name).sort());
  for (const p of P.PROVINCES) {
    const list = P.getCities(p.name);
    assert.ok(list.includes(p.capital), `${p.capital} در ${p.name}`);
    assert.equal(new Set(list).size, list.length, `تکرار در ${p.name}`);
    for (const c of list) assert.doesNotMatch(c, /[()،a-z0-9يك]|^\s|\s$/i, c);
  }
  assert.ok(Object.values(P.CITIES).flat().length > 1200);
  assert.deepEqual(P.getCities(null), []);
  assert.deepEqual(P.getCities("ناشناخته"), []);
  assert.deepEqual(P.getCityProvinces("کاشان"), ["اصفهان"]);
});

test("formatAddress: یک خط با ارقام فارسی؛ شهرِ هم‌نام استان تکرار نمی‌شود", () => {
  assert.equal(
    P.formatAddress({ province: "اصفهان", city: "کاشان", street: " خیابان امیرکبیر ", plaque: "12", unit: "3", postalCode: "8713714568" }),
    "اصفهان، کاشان، خیابان امیرکبیر، پلاک ۱۲، واحد ۳، کد پستی ۸۷۱۳۷-۱۴۵۶۸",
  );
  assert.equal(P.formatAddress({ province: "تهران", city: "تهران", street: "میدان آزادی" }), "تهران، میدان آزادی");
  assert.equal(P.formatAddress(P.EMPTY_ADDRESS), "");
});

test("شناسهٔ صیادی: ۱۶ رقم با هر خطی، قالب چهارتایی", () => {
  assert.equal(P.isValidSayad("۱۲۳۴ ۵۶۷۸ ۹۰۱۲ ۳۴۵۶"), true);
  assert.equal(P.isValidSayad("123456789012345"), false);
  assert.equal(P.isValidSayad("0000000000000000"), false);
  assert.equal(P.formatSayad("1234567890123456"), "1234 5678 9012 3456");
});

test("کد اقتصادی: کد ملی، شناسهٔ ملی یا ۱۲ رقم قدیمی", () => {
  assert.equal(P.economicCodeType("0499370899"), "person");
  assert.equal(P.isValidEconomicCode("0499370899"), true);
  assert.equal(P.isValidEconomicCode("0499370898"), false);
  assert.equal(P.isValidEconomicCode("10380284790"), true);
  assert.equal(P.economicCodeType("411111111111"), "legacy");
  assert.equal(P.isValidEconomicCode("411111111111"), true);
  assert.equal(P.isValidEconomicCode("12345"), false);
});

test("شمارهٔ مالیاتی فاکتور: ۲۲ نویسه، حروف بزرگ و ارقام لاتین", () => {
  assert.equal(P.normalizeTaxId("a11 2b3-۴۵"), "A112B345");
  assert.equal(P.isValidTaxId("A11234567890123456789F"), true);
  assert.equal(P.isValidTaxId("a11234567890123456789f"), true);
  assert.equal(P.isValidTaxId("A1123456789012345678"), false);
});

test("ساعت کاری: باز بودن، بازهٔ شبانه، خطا و خلاصه", () => {
  const week = P.defaultWeekHours();
  // ۱۶ آبان ۱۴۰۵ شنبه است
  assert.equal(P.isOpenAt(week, new Date(2026, 10, 7, 10, 0)), true);
  assert.equal(P.isOpenAt(week, new Date(2026, 10, 7, 18, 0)), false);
  assert.equal(P.isOpenAt(week, new Date(2026, 10, 13, 10, 0)), false, "جمعه");
  const night = week.map(() => ({ open: true, ranges: [{ from: "22:00", to: "02:00" }] }));
  assert.equal(P.isOpenAt(night, new Date(2026, 10, 8, 1, 0)), true);
  assert.deepEqual(P.invalidRanges({ open: true, ranges: [{ from: "10:00", to: "09:00" }, { from: "12:00", to: "14:00" }, { from: "13:00", to: "15:00" }] }), [0, 1, 2]);
  assert.equal(P.summarizeHours(week), "شنبه تا چهارشنبه ۰۹:۰۰ تا ۱۷:۰۰؛ پنجشنبه ۰۹:۰۰ تا ۱۳:۰۰؛ جمعه تعطیل");
  assert.equal(P.summarizeHours(week, { locale: "en" }), "Saturday–Wednesday: 09:00–17:00; Thursday: 09:00–13:00; Friday: closed");
});

test("شناسهٔ قبض و پرداخت: رقم کنترل، نوع خدمت و مبلغ", () => {
  assert.equal(P.isValidBillId("7748317800142"), true);
  assert.equal(P.isValidBillId("7748317800143"), false);
  assert.equal(P.isValidBillId("۷۷۴۸۳۱۷۸۰۰۱۴۲"), true);
  assert.equal(P.billService("7748317800142"), "landline");
  assert.equal(P.isValidPaymentId("7748317800142", "1770160"), true);
  assert.equal(P.isValidPaymentId("7748317800142", "1770161"), false);
  assert.deepEqual(P.parseBill("7748317800142", "1770160"), { service: "landline", amount: 17000, year: 7, period: 1 });
  assert.equal(P.parseBill("1", "1770160"), null);
});

test("سال مالی و فصل شمسی", () => {
  const ymd = (d) => P.formatJalali(d, { digits: "latin" });
  const s = P.seasonRange(1405, 3);
  assert.equal(ymd(s.from), "1405/07/01");
  assert.equal(ymd(s.to), "1405/09/30");
  const fy = P.fiscalYearRange(1403);
  assert.equal(ymd(fy.from), "1403/01/01");
  assert.equal(ymd(fy.to), "1403/12/30");
  const fy4 = P.fiscalYearRange(1404, 4);
  assert.equal(ymd(fy4.from), "1404/04/01");
  assert.equal(ymd(fy4.to), "1405/03/31");
  assert.equal(P.fiscalYearOf(P.toGregorian(1405, 2, 1), 4), 1404);
  const presets = P.jalaliRangePresets(P.toGregorian(1405, 1, 10));
  const by = Object.fromEntries(presets.map((p) => [p.id, `${ymd(p.from)}-${ymd(p.to)}`]));
  assert.equal(by["last-month"], "1404/12/01-1404/12/29");
  assert.equal(by["last-season"], "1404/10/01-1404/12/29");
  assert.equal(by["this-fiscal-year"], "1405/01/01-1405/12/29");
  assert.equal(by["last-7"], "1405/01/04-1405/01/10");
});

test("جستجوی فارسی: یکدست‌سازی، فینگلیش و چیدمان اشتباه", () => {
  assert.ok(P.persianMatch("علي", "علی رضایی") > 0);
  assert.ok(P.persianMatch("كتاب", "کتاب‌ها") > 0);
  assert.ok(P.persianMatch("میخواهم", "می‌خواهم") > 0);
  assert.ok(P.persianMatch("mamad", "ممد") > 0);
  assert.ok(P.persianMatch("mohammad", "محمد حسینی") > 0);
  assert.ok(P.persianMatch("ali", "علی") > 0);
  assert.ok(P.persianMatch("khosro", "خسرو") > 0);
  assert.ok(P.persianMatch("fatemeh", "فاطمه") > 0);
  assert.ok(P.persianMatch("tehran", "تهران") > 0);
  assert.ok(P.persianMatch("hdvhk", "ایران") > 0);
  assert.equal(P.persianMatch("shiraz", "تبریز"), 0);
  assert.equal(P.persianMatch("zz", "تهران"), 0);
  assert.deepEqual(P.persianFilter(["کرج", "اصفهان", "تهران"], "تهر"), ["تهران"]);
  assert.deepEqual(P.persianFilter(["شیراز", "تهران", "شهرکرد"], "sh"), ["شیراز", "شهرکرد"]);
});

test("xlsx: فایل zip معتبر با برگهٔ راست‌به‌چپ و تاریخ شمسی", () => {
  const bytes = P.toXlsx(["نام", "مبلغ", "تاریخ"], [["علی", 1200, P.toGregorian(1405, 9, 11)], ["<x&y>", null, true]]);
  assert.equal(bytes[0], 0x50); assert.equal(bytes[1], 0x4b);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.includes('rightToLeft="1"'));
  assert.ok(text.includes("1405/09/11"));
  assert.ok(text.includes("<v>1200</v>"));
  assert.ok(text.includes("&lt;x&amp;y&gt;"));
  assert.ok(text.includes("xl/worksheets/sheet1.xml"));
});

test("جستجوی فارسی: تطبیق داخل واژه فقط با صامت اول یکسان", () => {
  assert.ok(P.persianMatch("mamad", "محمد") > 0);
  assert.equal(P.persianMatch("mamad", "خسرو احمدی"), 0);
});

test("پلاک: رنگ، نمایش حرف و حرف از کلید صفحه‌کلید", () => {
  assert.equal(P.plateColor("ت"), "yellow");
  assert.equal(P.plateColor("الف"), "red");
  assert.equal(P.plateColor("پ"), "green");
  assert.equal(P.plateColor("ش"), "khaki");
  assert.equal(P.plateColor("ز"), "blue");
  assert.equal(P.plateColor("ب"), "white");
  assert.equal(P.plateColor("ژ"), "white");
  assert.equal(P.plateLetterLabel("ه"), "هـ");
  assert.equal(P.plateLetterLabel("ب"), "ب");
  // فارسی، هم‌ارزهای عربی، و همان کلید روی صفحه‌کلید انگلیسی
  for (const [key, letter] of [["ب", "ب"], ["f", "ب"], ["F", "ب"], ["x", "ط"], ["ا", "الف"], ["آ", "الف"], ["ي", "ی"], ["ك", "ک"], ["ة", "ه"]]) {
    assert.equal(P.plateLetterFromKey(key), letter, key);
  }
  for (const key of ["1", "Enter", "ab", "؟", "ح"]) assert.equal(P.plateLetterFromKey(key), null, key);
});

test("نام بانک و اپراتور به فارسی و انگلیسی", () => {
  const bank = P.getBankByCard("603799");
  assert.equal(P.bankName(bank), "بانک ملی");
  assert.equal(P.bankName(bank, "en"), P.BANK_NAMES_EN[bank.slug]);
  assert.doesNotMatch(P.bankName(bank, "en"), /[\u0600-\u06FF]/);
  const op = P.getMobileOperator("0912");
  assert.equal(P.operatorName(op), "همراه اول");
  assert.equal(P.operatorName(op, "en"), "Hamrah-e Aval");
});

test("تعطیلات قمری: هر سال کامل است و روزها با فاصلهٔ واقعی ماه‌های قمری می‌خوانند", () => {
  const H = P.IRAN_LUNAR_HOLIDAYS, at = (y, id) => Object.entries(H[y]).filter(([, v]) => v === id).map(([k]) => P.toGregorian(y, ...k.split("-").map(Number)));
  assert.deepEqual(P.IRAN_LUNAR_HOLIDAY_YEARS, [1403, 1404, 1405, 1406]);
  const all = P.IRAN_LUNAR_HOLIDAY_YEARS.flatMap((y) => Object.entries(H[y]).map(([k, id]) => ({ y, k, id, date: P.toGregorian(y, ...k.split("-").map(Number)) }))).sort((a, b) => a.date - b.date);
  // «ماه-روز» قمری هر مناسبت؛ فاصلهٔ دو مناسبت پشت‌سرهم باید با ماه‌های ۲۹ یا ۳۰ روزه جور دربیاید
  const L = { fitr: [10, 1], fitr2: [10, 2], sadegh: [10, 25], ghorban: [12, 10], ghadir: [12, 18], tasua: [1, 9], ashura: [1, 10], arbaeen: [2, 20], rehlat: [2, 28], askari: [3, 8], milad: [3, 17], zahra: [6, 3], aliBirth: [7, 13], mabas: [7, 27], mahdi: [8, 15], aliMartyr: [9, 21] };
  const seq = all.filter((x) => x.id !== "reza"); // آخر صفر: ۲۹ یا ۳۰
  for (let i = 1; i < seq.length; i++) {
    const a = L[seq[i - 1].id], b = L[seq[i].id], months = (b[0] - a[0] + 12) % 12, gap = Math.round((seq[i].date - seq[i - 1].date) / 864e5), d = b[1] - a[1];
    assert.ok(gap >= months * 29 + d && gap <= months * 30 + d, `${seq[i - 1].y} ${seq[i - 1].id} ← ${seq[i].id}: ${gap} روز`);
  }
  for (const y of P.IRAN_LUNAR_HOLIDAY_YEARS) for (const [k] of Object.entries(H[y])) { const [m, d] = k.split("-").map(Number); assert.ok(P.isValidJalaliDate(y, m, d), `${y}-${k}`); }
  for (const id of [...Object.keys(L), "reza"]) for (const y of P.IRAN_LUNAR_HOLIDAY_YEARS) assert.ok(at(y, id).length >= 1, `${y}: ${id}`);
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 4, 4)), "عاشورای حسینی");
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 4, 4), { locale: "en" }), "Ashura");
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 3, 14)), "رحلت امام خمینی، عید غدیر خم");
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 4, 3), { lunar: false }), null);
  assert.equal(P.getIranHoliday(P.toGregorian(1405, 4, 4), { extra: { "4-4": "جابه‌جا" } }), "جابه‌جا");
});

test("getIranHolidays: همهٔ تعطیلات سال به ترتیب، ۳۰ اسفند فقط در سال کبیسه", () => {
  assert.equal(P.getIranHolidays(1405).length, 26);
  assert.equal(P.getIranHolidays(1406).length, 27);
  assert.equal(P.getIranHolidays(1403).at(-1).name, "تعطیل پایان سال");
  assert.equal(P.getIranHolidays(1404).at(-1).name, "ملی شدن صنعت نفت");
  assert.equal(P.getIranHolidays(1500).length, 10);
});
