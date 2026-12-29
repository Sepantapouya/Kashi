// بردارهای تست مشترک برای پورت‌های سرور (ports/php، ports/python، ports/go).
// ورودی‌ها و خروجی‌ها از خود پیاده‌سازی TypeScript (dist) ساخته می‌شوند، پس هر پورتی که با این فایل
// سبز شود دقیقاً همان جواب فرانت کاشی را می‌دهد. test/vectors.test.mjs چک می‌کند فایل با کد TS هم‌خوان باشد.
//
//   node scripts/build-vectors.mjs          → test/vectors.json را می‌سازد
//   node scripts/build-vectors.mjs --check  → اگر فایل کهنه باشد خطا می‌دهد
//
// قرارداد هر مورد: [آرگومان‌ها, خروجی مورد انتظار]. تاریخ میلادی همیشه رشتهٔ «YYYY-MM-DD» است،
// تاریخ شمسی آرایهٔ [jy, jm, jd]، و خطا (RangeError در TS) به شکل {"error": "range"}.
process.env.TZ = "UTC";

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as P from "../dist/index.js";

const OUT = fileURLToPath(new URL("../test/vectors.json", import.meta.url));
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

// PRNG قطعی (mulberry32) تا فایل در هر اجرا یکسان باشد
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n, w = 2) => String(n).padStart(w, "0");
const iso = (d) => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const date = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  const out = new Date(2000, 0, 1);
  out.setFullYear(y, m - 1, d);
  return out;
};
const call = (fn) => {
  try {
    return fn();
  } catch (e) {
    if (e instanceof RangeError) return { error: "range" };
    throw e;
  }
};
const plain = (v) => (v === undefined ? null : v && typeof v === "object" && !Array.isArray(v) ? { ...v } : v);

export function buildVectors() {
  const R = rng(1405);
  const int = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
  const pick = (arr) => arr[int(0, arr.length - 1)];
  const digits = (n) => Array.from({ length: n }, () => int(0, 9)).join("");
  const FA = "۰۱۲۳۴۵۶۷۸۹", AR = "٠١٢٣٤٥٦٧٨٩";
  // نوشتن یک رشتهٔ رقمی به چند شکلی که کاربران واقعاً وارد می‌کنند
  const disguise = (s) => {
    switch (int(0, 5)) {
      case 0: return s;
      case 1: return [...s].map((c) => (/\d/.test(c) ? FA[c] : c)).join("");
      case 2: return [...s].map((c) => (/\d/.test(c) ? AR[c] : c)).join("");
      case 3: return s.replace(/(\d{4})(?=\d)/g, "$1 ");
      case 4: return s.replace(/(\d{3})(?=\d)/g, "$1-");
      default: return ` ${s}\u{a0}`;
    }
  };

  const cases = {};
  const add = (name, fn, argsList) => {
    cases[name] ??= [];
    for (const args of argsList) cases[name].push([args, plain(call(() => fn(...args)))]);
  };

  // ---------- ارقام ----------
  const digitStrings = [
    "", "1403", "۱۴۰۳", "٢٥", "۱۴۰۳ و ٢٥", "abc", "۰۹۱۲-۳۴۵ 67", "١٢٣abc۴۵۶", "x٠y۹z", "۱۲۳۴۵۶۷۸۹۰٠١٢٣٤٥٦٧٨٩",
    "०१ १२", "１２３", "𝟏𝟐", "²³", "−۵", "۱٫۵", "1,250,000", "تهران ۱۲", "\u{200c}۱\u{200c}۲",
  ];
  for (let i = 0; i < 40; i++) digitStrings.push(disguise(digits(int(1, 12))) + pick(["", " ریال", "-", "abc"]));
  add("toFaDigits", P.toFaDigits, digitStrings.map((s) => [s]));
  add("toEnDigits", P.toEnDigits, digitStrings.map((s) => [s]));
  add("onlyDigits", P.onlyDigits, digitStrings.map((s) => [s]));
  const nums = [0, 1, 12, 999, 1000, 1250000, -1, -1250, 1e15 - 1, 9007199254740991, -9007199254740991];
  for (let i = 0; i < 40; i++) nums.push(int(-1e9, 1e12));
  add("formatNumber", (n, d) => P.formatNumber(n, { digits: d }), nums.flatMap((n) => [[n, "fa"], [n, "latin"]]));

  // ---------- کد ملی ----------
  const nidCheck = (nine) => {
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(nine[i]) * (10 - i);
    const r = sum % 11;
    return r < 2 ? r : 11 - r;
  };
  const nids = ["0013542419", "۰۰۱۳۵۴۲۴۱۹", "001-354241-9", "0013542418", "1111111111", "0000000000", "12345", "", "00135424190", "abc", "001354241"];
  for (let d = 0; d <= 9; d++) nids.push(String(d).repeat(10));
  for (let i = 0; i < 150; i++) {
    const nine = digits(9);
    nids.push(disguise(nine + nidCheck(nine)));
    nids.push(disguise(nine + ((nidCheck(nine) + int(1, 9)) % 10)));
  }
  add("isValidNationalId", P.isValidNationalId, nids.map((s) => [s]));

  // ---------- شناسهٔ ملی، کد اقتصادی، شمارهٔ مالیاتی ----------
  const COEF = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];
  const legalCheck = (ten) => {
    const d = [...ten].map(Number);
    let sum = 0;
    for (let i = 0; i < 10; i++) sum += (d[i] + d[9] + 2) * COEF[i];
    return sum % 11 === 10 ? 0 : sum % 11;
  };
  const legal = ["10380284790", "۱۰۳۸۰۲۸۴۷۹۰", "10380284791", "10300000000", "1038028479", "00000000000", "103000000014", ""];
  for (let i = 0; i < 150; i++) {
    const ten = digits(10);
    legal.push(disguise(ten + legalCheck(ten)));
    legal.push(disguise(ten + ((legalCheck(ten) + int(1, 9)) % 10)));
  }
  legal.push("10300000000"[0] + "00" + "000000" + "1" + "0"); // بخش میانی صفر
  add("isValidLegalId", P.isValidLegalId, legal.map((s) => [s]));
  const eco = [...nids.slice(0, 40), ...legal.slice(0, 40), "123456789012", "000000000000", "۱۲۳۴۵۶۷۸۹۰۱۲", "1234567890123", "123"];
  add("economicCodeType", P.economicCodeType, eco.map((s) => [s]));
  add("isValidEconomicCode", P.isValidEconomicCode, eco.map((s) => [s]));
  // حرف‌هایی که toUpperCase در JS به حرف یا رقم لاتین تبدیل می‌کند (ß → SS، ı → I، ﬁ → FI …)
  const special = [];
  for (let cp = 0; cp < 0x110000; cp++) {
    if (cp >= 0xd800 && cp <= 0xdfff) continue;
    const c = String.fromCodePoint(cp);
    if (!/[a-zA-Z0-9]/.test(c) && /[A-Z0-9]/.test(c.toUpperCase())) special.push(c);
  }
  const alnum = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const taxIds = ["", "A1B2C3D4E5F6G7H8I9J0KL", "a1b2-c3d4-e5f6-g7h8-i9j0-kl", "۱۲۳۴ABCD۵۶۷۸EFGH۹۰۱۲IJ", "A1B2C3D4E5F6G7H8I9J0K", "A1B2C3D4E5F6G7H8I9J0KLM", "ÄÖÜ", "مالیات 123"];
  for (const c of special) taxIds.push(`a${c}9`, `${c.repeat(11)}`, `${"A".repeat(20)}${c}`);
  for (let i = 0; i < 60; i++) taxIds.push(Array.from({ length: int(20, 24) }, () => pick([...alnum, " ", "-", "۵", "ß"])).join(""));
  add("normalizeTaxId", P.normalizeTaxId, taxIds.map((s) => [s]));
  add("isValidTaxId", P.isValidTaxId, taxIds.map((s) => [s]));

  // ---------- کارت ----------
  const luhnCheck = (fifteen) => {
    for (let c = 0; c <= 9; c++) if (P.isValidCardNumber(fifteen + c)) return c;
    throw new Error("unreachable");
  };
  const bins = [];
  for (let b = 0; b < 1e6; b++) if (P.getBankByCard(pad(b, 6))) bins.push(pad(b, 6));
  const cards = ["4111 1111 1111 1111", "4111111111111112", "411111111111111", "۶۰۳۷۹۹۱۲۳۴", "6037 99", "6104 33", "1234 56", "6037", "", "0000000000000000", "60379912345678901"];
  for (const b of bins) cards.push(b, `${b}${digits(9)}`.replace(/^(.{15}).*/, (m, f) => f + luhnCheck(f)));
  for (let i = 0; i < 120; i++) {
    const f = pick(bins) + digits(9);
    cards.push(disguise(f + luhnCheck(f)), disguise(f + ((luhnCheck(f) + int(1, 9)) % 10)), disguise(digits(int(14, 18))));
  }
  add("isValidCardNumber", P.isValidCardNumber, cards.map((s) => [s]));
  add("getBankByCard", P.getBankByCard, cards.map((s) => [s]));
  add("formatCardNumber", P.formatCardNumber, cards.map((s) => [s]));

  // ---------- شبا ----------
  const mod97 = (s) => [...s].reduce((r, c) => (r * 10 + Number(c)) % 97, 0);
  const makeIban = (bban22) => `IR${pad(98 - mod97(bban22 + "182700"))}${bban22}`;
  const ibanBanks = [];
  for (let c = 0; c < 1000; c++) if (P.getBankByIban(`IR00${pad(c, 3)}`)) ibanBanks.push(pad(c, 3));
  const ibans = ["", "IR12", "IR", "ir", "IR062960000000100324200001", "IR 06 2960 0000 0010 0324 2000 01", "\u{200e}IR062960000000100324200001\u{200f}", "IR06\u{200c}2960000000100324200001", "\u{2066}IR062960000000100324200001\u{2069}", "XX062960000000100324200001", "062960000000100324200001"];
  for (const code of [...ibanBanks, "000", "999"]) {
    const iban = makeIban(code + digits(19));
    ibans.push(iban, iban.toLowerCase(), iban.slice(2), iban.slice(0, -1) + ((Number(iban.at(-1)) + 1) % 10));
  }
  for (let i = 0; i < 120; i++) {
    const iban = makeIban(pick(ibanBanks) + digits(19));
    const forms = [
      iban, iban.toLowerCase(), iban.replace(/(.{4})(?=.)/g, "$1 "), iban.replace(/(.{4})(?=.)/g, "$1-"), P.toFaDigits(iban),
      P.toFaDigits(iban.slice(2)), `\u{a0}${iban}\u{2003}`, `ı${iban.slice(1)}`, iban + "0", iban.slice(0, 25), `IR${digits(24)}`,
      iban.replace(/(.{4})(?=.)/g, "$1_"), `\t${iban}\n`,
    ];
    ibans.push(pick(forms));
  }
  add("isValidIban", P.isValidIban, ibans.map((s) => [s]));
  add("getBankByIban", P.getBankByIban, ibans.map((s) => [s]));
  add("formatIban", P.formatIban, ibans.map((s) => [s]));
  add("ibanDigits", P.ibanDigits, ibans.map((s) => [s]));

  // ---------- موبایل ----------
  const mobiles = ["09123456789", "9123456789", "+989123456789", "00989123456789", "989123456789", "۰۹۱۲۳۴۵۶۷۸۹", "+98 912 345 6789", "0912345678", "08123456789", "0912", "09", "", "98912345678", "0098", "912345678", "091234567890", "+98 0912 345 6789", "00980912 345 6789", "+98 (0)912 345 6789"];
  for (let p = 0; p <= 99; p++) mobiles.push(`09${pad(p)}${digits(7)}`);
  for (let i = 0; i < 120; i++) {
    const local = `9${digits(9)}`;
    mobiles.push(disguise(pick([`0${local}`, local, `+98${local}`, `0098${local}`, `98${local}`, `0${local.slice(0, int(1, 9))}`, `+98 ${local.slice(0, 3)} ${local.slice(3)}`])));
  }
  add("normalizeMobile", P.normalizeMobile, mobiles.map((s) => [s]));
  add("isValidMobile", P.isValidMobile, mobiles.map((s) => [s]));
  add("getMobileOperator", P.getMobileOperator, mobiles.map((s) => [s]));
  add("formatMobile", P.formatMobile, mobiles.map((s) => [s]));

  // ---------- کد پستی ----------
  const postals = ["1193653471", "۱۱۹۳۶-۵۳۴۷۱", "0193653471", "1111153471", "119365347", "", "11936534710", "1193623471", "1193553471", "1234567890"];
  for (let i = 0; i < 300; i++) postals.push(disguise(digits(int(9, 11))), disguise(Array.from({ length: 10 }, () => pick("13456789")).join("")));
  add("isValidPostalCode", P.isValidPostalCode, postals.map((s) => [s]));
  add("formatPostalCode", P.formatPostalCode, postals.map((s) => [s]));

  // ---------- تلفن ثابت ----------
  const lands = ["+98 21 8877 6655", "031", "۰۲۱۸۸", "02188776655", "02908776655", "02108776655", "2188776655", "00982188776655", "982188776655", "", "0", "9", "92188776655", "+98 021 8877 6655", "0098 021 8877 6655"];
  for (let a = 10; a <= 99; a++) lands.push(`0${a}${int(2, 9)}${digits(7)}`);
  for (let i = 0; i < 120; i++) {
    const local = `${pick(["21", "31", "51", "71", "11", "87", "29", "99"])}${digits(8)}`;
    lands.push(disguise(pick([`0${local}`, local, `+98${local}`, `0098${local}`, `98${local}`, `0${local.slice(0, int(1, 9))}`])));
  }
  add("normalizeLandline", P.normalizeLandline, lands.map((s) => [s]));
  add("getLandlineProvince", P.getLandlineProvince, lands.map((s) => [s]));
  add("isValidLandline", P.isValidLandline, lands.map((s) => [s]));
  add("formatLandline", P.formatLandline, lands.map((s) => [s]));

  // ---------- قبض ----------
  const billCheck = (d) => {
    let sum = 0, w = 2;
    for (let i = d.length - 1; i >= 0; i--) { sum += Number(d[i]) * w; w = w === 7 ? 2 : w + 1; }
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const bills = [];
  for (let i = 0; i < 150; i++) {
    const body = String(int(1, 9)) + digits(int(3, 10)) + int(0, 9);
    const bill = body + billCheck(body);
    const pay0 = String(int(1, 99999)) + int(0, 9) + pad(int(1, 99));
    const pay1 = pay0 + billCheck(pay0);
    const pay = pay1 + billCheck(bill + pay1);
    bills.push([bill, pay]);
    bills.push([pick([`000${bill}`, disguise(bill)]), disguise(pay)]);
    bills.push([bill, pay.slice(0, -1) + ((Number(pay.at(-1)) + 1) % 10)]);
    bills.push([bill.slice(0, -1) + ((Number(bill.at(-1)) + 1) % 10), pay]);
    bills.push([digits(int(4, 14)), digits(int(4, 14))]);
  }
  bills.push(["", ""], ["1234", "1234"], ["0", "0"], ["00000000000000", "12"]);
  add("isValidBillId", P.isValidBillId, bills.map(([b]) => [b]));
  add("billService", P.billService, bills.map(([b]) => [b]));
  add("isValidPaymentId", P.isValidPaymentId, bills);
  add("parseBill", P.parseBill, bills);

  // ---------- صیاد ----------
  const sayads = ["۱۲۳۴ ۵۶۷۸ ۹۰۱۲ ۳۴۵۶", "123456789012345", "0000000000000000", "", "12345678901234567"];
  for (let i = 0; i < 40; i++) sayads.push(disguise(digits(int(15, 17))));
  add("isValidSayad", P.isValidSayad, sayads.map((s) => [s]));
  add("formatSayad", P.formatSayad, sayads.map((s) => [s]));

  // ---------- پلاک ----------
  const plates = [["12", "ب", "345", "67"], ["۱۲", "ت", "۳۴۵", "۶۷"], ["02", "ب", "345", "67"], ["12", "x", "345", "67"], ["12", "ب", "045", "67"], ["12", "ب", "345", "07"], ["1", "ب", "345", "67"], ["", "", "", ""]];
  for (let i = 0; i < 80; i++) plates.push([disguise(digits(int(1, 3))), pick([...P.PLATE_LETTERS, "ك", "A", ""]), disguise(digits(int(2, 4))), digits(int(1, 3))]);
  for (let i = 0; i < 80; i++) plates.push([disguise(String(int(10, 99))), pick(P.PLATE_LETTERS), disguise(String(int(100, 999))), String(int(pick([0, 10]), 99))]);
  add("isValidPlate", (f, l, m, r) => P.isValidPlate({ first: f, letter: l, middle: m, region: r }), plates);
  add("plateType", P.plateType, [...P.PLATE_LETTERS, "A", ""].map((l) => [l]));

  // ---------- عدد به حروف ----------
  const words = [];
  for (let n = 0; n <= 1100; n++) words.push(n);
  for (const s of [3, 6, 9, 12]) for (const k of [1, 2, 10, 100, 101, 999]) words.push(k * 10 ** s, k * 10 ** s + 1);
  words.push(1e15 - 1, -1, -1000, -1250000, 1e15, -1e15, 123456789012345);
  for (let i = 0; i < 200; i++) words.push(int(-1e12, 1e12), int(0, 1e15 - 1));
  add("numberToWords", (n, locale) => P.numberToWords(n, { locale }), words.flatMap((n) => [[n, "fa"], [n, "en"]]));

  // ---------- متن ----------
  const texts = [
    "علي كريمي", "م\u{640}\u{640}\u{640}درسه", "كتاب\u{200c}\u{200c}ها  ي ١٢", "سلام\u{64c}", "  فاطمة الزهراء ", "می \u{200c} روم", "\u{a0}کتاب\u{2003}", "ق\u{64f}رآن",
    "abc  \t def", "line1\n\n  line2", "ي ى ك ة \u{640}", "۱۲۳ 456 ٧٨٩", "\u{feff}متن\u{feff}", "ها\u{200c}\u{200c}\u{200c}ی", "a\u{64b}\u{670}\u{65f}b", "",
  ];
  add("normalizePersian", (t, d) => P.normalizePersian(t, { digits: d ?? undefined }), texts.flatMap((t) => [[t, null], [t, "fa"], [t, "latin"]]));

  // ---------- تاریخ شمسی ----------
  const years = [];
  for (let jy = -61; jy <= 3177; jy++) years.push([jy, P.isLeapJalaliYear(jy), iso(P.toGregorian(jy, 1, 1))]);
  add("isLeapJalaliYear", P.isLeapJalaliYear, [[-62], [3178], [1403], [1404], [1399], [1408]]);
  add("jalaliMonthLength", P.jalaliMonthLength, [1403, 1404, 1300, 1500].flatMap((y) => Array.from({ length: 12 }, (_, i) => [y, i + 1])));
  const validity = [
    [1403, 12, 30], [1404, 12, 30], [1404, 12, 29], [1403, 0, 1], [1403, 13, 1], [1403, 7, 31], [1403, 6, 31], [1403, 1, 0], [1403, 1, 32],
    [-61, 1, 1], [-62, 1, 1], [3177, 12, 29], [3178, 1, 1], [0, 1, 1], [1, 1, 1], [1300, 1, 1], [1500, 12, 29], [1500, 12, 30],
  ];
  for (let i = 0; i < 300; i++) validity.push([int(1290, 1510), int(-1, 14), int(-1, 33)]);
  add("isValidJalaliDate", P.isValidJalaliDate, validity);
  // ۳۰۰۰ روز تصادفی در ۱۳۰۰ تا ۱۵۰۰؛ پورت‌ها علاوه بر این، همهٔ روزهای این بازه را از جدول سال‌ها می‌سازند
  const start = date(years.find(([y]) => y === 1300)[2]), end = date(years.find(([y]) => y === 1501)[2]);
  const span = Math.round((end - start) / 864e5);
  const days = [];
  for (let i = 0; i < 3000; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + int(0, span - 1));
    days.push(iso(d));
  }
  for (const [jy, , g] of years.filter((_, i) => i % 97 === 0)) days.push(g);
  days.push("0600-01-01", "1900-02-28", "1900-03-01", "2000-02-29", "2024-03-19", "2024-03-20", "2025-03-20", "2025-03-21", "3798-03-19");
  add("toJalali", (s) => { const j = P.toJalali(date(s)); return [j.jy, j.jm, j.jd]; }, days.map((s) => [s]));
  add("toJalali", (s) => { const j = P.toJalali(date(s)); return [j.jy, j.jm, j.jd]; }, [["0559-01-01"], ["4000-01-01"]]);
  add("jalaliWeekday", (s) => P.jalaliWeekday(date(s)), days.slice(0, 400).map((s) => [s]));
  const jdays = days.map((s) => { const j = P.toJalali(date(s)); return [j.jy, j.jm, j.jd]; });
  add("toGregorian", (y, m, d) => iso(P.toGregorian(y, m, d)), [...jdays, [1403, 12, 30], [1404, 1, 1], [-61, 1, 1], [3177, 12, 29]]);
  add("toGregorian", (y, m, d) => iso(P.toGregorian(y, m, d)), [[-62, 1, 1], [3178, 1, 1]]);
  const styles = [];
  for (let i = 0; i < 300; i++) styles.push([days[i], pick(["numeric", "long", "full"]), pick(["fa", "en"]), pick(["fa", "latin", null])]);
  add("formatJalali", (s, style, locale, dg) => P.formatJalali(date(s), { style, locale, ...(dg ? { digits: dg } : {}) }), styles);
  const parse = [
    "۱۴۰۳/۵/۱۲", "1403-05-12", "۱۴۰۳ ۰۵ ۱۲", "1404/12/30", "1403/12/30", "سلام", "", "1403/5", "14030512", "1403.5.12", " 1403 / 5 / 12 ",
    "\u{a0}1403/05/12\u{2003}", "1403/05/12/", "1403//05/12", "1403/005/12", "1403/5/123", "0000/01/01", "3178/01/01", "3177/12/29",
    "٠١٤٠٣/٥/١٢", "1403\t05\t12", "1403\u{200c}05\u{200c}12", "١٤٠٣-٠٥-١٢", "1403-5-12\n", "1403 -5- 12", "12/05/1403",
  ];
  for (let i = 0; i < 200; i++) {
    const [y, m, d] = [int(1290, 1510), int(0, 13), int(0, 32)];
    const sep = pick(["/", "-", ".", " ", " / "]);
    const s = `${y}${sep}${pick([String(m), pad(m)])}${sep}${pick([String(d), pad(d)])}`;
    parse.push(pick([s, P.toFaDigits(s), P.toFaDigits(s).replace(/۱/g, "١")]));
  }
  add("parseJalali", (s) => { const d = P.parseJalali(s); return d ? iso(d) : null; }, parse.map((s) => [s]));

  // جدول‌ها و پیام‌ها، تا نام‌های انگلیسی و متن خطاها هم در پورت‌ها یکی باشد
  const msgFa = P.getMessages("fa"), msgEn = P.getMessages("en");
  const keys = ["nationalId", "legalId", "economicCode", "taxId", "card", "iban", "mobile", "landline", "postal", "billId", "paymentId", "sayad", "plate"];
  const pickMsgs = (m) => ({ ...Object.fromEntries(keys.map((k) => [k, m.invalid[k]])), jalaliDate: m.datePicker.invalid });

  return {
    $comment: "Generated by packages/persian/scripts/build-vectors.mjs from the TypeScript implementation. Do not edit by hand. Each case is [args, expected]. Gregorian dates are \"YYYY-MM-DD\", Jalali dates [jy, jm, jd], a thrown RangeError is {\"error\": \"range\"}.",
    // no version here: the version PR bumps it, and the check would fail on every release (#73)
    source: pkg.name,
    data: {
      upperSpecial: Object.fromEntries(special.map((c) => [c, c.toUpperCase()])),
      // جدول‌های کامل، با پیمایش همهٔ پیشوندها (پورت‌ها باید دقیقاً همین‌ها را داشته باشند، نه بیشتر و نه کمتر)
      cardBins: Object.fromEntries(bins.map((b) => [b, { ...P.getBankByCard(b) }])),
      ibanBankCodes: Object.fromEntries(ibanBanks.map((c) => [c, { ...P.getBankByIban(`IR00${c}`) }])),
      mobilePrefixes: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [pad(i), P.getMobileOperator(`09${pad(i)}`)]).filter(([, o]) => o).map(([p, o]) => [p, { ...o }])),
      landlineAreas: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [pad(i), P.getLandlineProvince(`0${pad(i)}`)]).filter(([, n]) => n)),
      bankNamesEn: P.BANK_NAMES_EN,
      operatorNamesEn: P.OPERATOR_NAMES_EN,
      billServiceNames: P.BILL_SERVICE_NAMES,
      billServiceNamesEn: P.BILL_SERVICE_NAMES_EN,
      jalaliMonths: [...P.JALALI_MONTHS],
      jalaliMonthsEn: [...P.JALALI_MONTHS_EN],
      weekdays: [...P.WEEKDAYS],
      weekdaysEn: [...P.WEEKDAYS_EN],
      plateLetters: [...P.PLATE_LETTERS],
      provinces: P.PROVINCES,
      messages: { fa: pickMsgs(msgFa), en: pickMsgs(msgEn) },
    },
    // [سال شمسی, کبیسه, ۱ فروردین به میلادی] برای همهٔ سال‌های پشتیبانی‌شده (-61 تا 3177)
    jalaliYears: years,
    cases,
  };
}

// هر مورد در یک خط، تا diff فایل خوانا بماند
export function serialize(v) {
  const lines = ["{"];
  const top = Object.entries(v);
  top.forEach(([k, val], i) => {
    const comma = i < top.length - 1 ? "," : "";
    if (k === "jalaliYears") {
      lines.push(`  ${JSON.stringify(k)}: [`, val.map((r) => `    ${JSON.stringify(r)}`).join(",\n"), `  ]${comma}`);
    } else if (k === "cases") {
      lines.push(`  "cases": {`);
      const fns = Object.entries(val);
      fns.forEach(([fn, list], j) => {
        lines.push(`    ${JSON.stringify(fn)}: [`, list.map((c) => `      ${JSON.stringify(c)}`).join(",\n"), `    ]${j < fns.length - 1 ? "," : ""}`);
      });
      lines.push(`  }${comma}`);
    } else {
      lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(val)}${comma}`);
    }
  });
  lines.push("}");
  return lines.join("\n") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = serialize(buildVectors());
  if (process.argv.includes("--check")) {
    if (readFileSync(OUT, "utf8") !== text) {
      console.error("test/vectors.json is stale: run node scripts/build-vectors.mjs in packages/persian");
      process.exit(1);
    }
    console.log("vectors.json is up to date");
  } else {
    writeFileSync(OUT, text);
    const n = Object.values(JSON.parse(text).cases).reduce((a, b) => a + b.length, 0);
    console.log(`wrote ${OUT}: ${n} cases, ${(text.length / 1024).toFixed(0)} KB`);
  }
}
