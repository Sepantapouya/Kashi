// اسکیماهای Zod 4، Zod 3 و Yup با همان نمونه‌های test/persian.test.mjs در @kashi-ui/persian سنجیده می‌شوند.
// برای Zod 3، dist در پوشه‌ای موقت کپی می‌شود که «zod» در آن به نسخهٔ ۳ (zod-v3) اشاره می‌کند.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as z4 from "zod";
import * as yup from "yup";
import { getMessages, toFaDigits } from "@kashi-ui/persian";
import * as Z from "../dist/zod.js";
import * as Y from "../dist/yup.js";
import { schemaMessages } from "../dist/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// ── Zod 3: همان dist، با zod نسخهٔ ۳
const v3dir = join(here, ".zod3");
rmSync(v3dir, { recursive: true, force: true });
mkdirSync(join(v3dir, "node_modules"), { recursive: true });
cpSync(join(here, "../dist"), join(v3dir, "dist"), { recursive: true });
symlinkSync(dirname(require.resolve("zod-v3/package.json")), join(v3dir, "node_modules/zod"), "dir");
const z3 = await import(join(v3dir, "node_modules/zod/index.js")).catch(() => import(join(v3dir, "node_modules/zod/lib/index.mjs")));
const Z3 = await import(join(v3dir, "dist/zod.js"));
after(() => rmSync(v3dir, { recursive: true, force: true }));

test("Zod 3 واقعاً نسخهٔ ۳ است و Zod 4 نسخهٔ ۴", () => {
  assert.equal("_zod" in Z3.nationalId(), false); // اسکیمای Zod 3 فقط _def دارد
  assert.equal("_zod" in Z.nationalId(), true);
});

const fa = getMessages("fa");
const en = getMessages("en");

// هر آداپتور: سازنده‌ها + parse یکسان که { ok, value } یا { ok: false, message } برمی‌گرداند
const zodParse = (schema, v) => {
  const r = schema.safeParse(v);
  return r.success ? { ok: true, value: r.data } : { ok: false, message: r.error.issues[0].message, path: r.error.issues[0].path };
};
const yupParse = (schema, v) => {
  try {
    return { ok: true, value: schema.validateSync(v) };
  } catch (e) {
    return { ok: false, message: e.errors[0], path: e.path?.split(".") };
  }
};
const ADAPTERS = [
  { name: "zod 4", S: Z, parse: zodParse, obj: (shape) => z4.object(shape) },
  { name: "zod 3", S: Z3, parse: zodParse, obj: (shape) => (z3.z ?? z3).object(shape) },
  { name: "yup", S: Y, parse: yupParse, obj: (shape) => yup.object(shape) },
];

function makeIban(bban22) {
  const check = 98n - (BigInt(bban22 + "182700") % 97n);
  return "IR" + String(check).padStart(2, "0") + bban22;
}
const IBAN = makeIban("0170000000123456789001");
const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];

// [سازنده, ورودی‌های معتبر → خروجی, ورودی‌های نامعتبر, پیام]
const STRINGS = [
  ["nationalId", [["0013542419", "0013542419"], ["۰۰۱۳۵۴۲۴۱۹", "0013542419"], ["001-354241-9", "0013542419"], ["٠٠١٣٥٤٢٤١٩", "0013542419"]],
    ["0013542418", "1111111111", "12345", "abc0013542419"], fa.invalid.nationalId],
  ["legalId", [["10380284790", "10380284790"], ["۱۰۳۸۰۲۸۴۷۹۰", "10380284790"]], ["10380284791", "10300000000", "1038028479"], fa.invalid.legalId],
  ["iranMobile", ["09123456789", "+989123456789", "00989123456789", "989123456789", "9123456789", "۰۹۱۲ ۳۴۵ ۶۷۸۹", "0912-345-6789"].map((v) => [v, "09123456789"]),
    ["0912345678", "08123456789", "0912abc4567"], fa.invalid.mobile],
  ["landline", [["+98 21 8877 6655", "02188776655"], ["۰۲۱-۸۸۷۷۶۶۵۵", "02188776655"]], ["02908776655", "02108776655"], fa.invalid.landline],
  ["cardNumber", [["4111 1111 1111 1111", "4111111111111111"], [toFaDigits("4111-1111-1111-1111"), "4111111111111111"]],
    ["4111111111111112", "411111111111111"], fa.invalid.card],
  ["iban", [[IBAN, IBAN], [IBAN.toLowerCase(), IBAN], [toFaDigits(IBAN.slice(2)), IBAN], [IBAN.replace(/(.{4})/g, "$1 "), IBAN]],
    [IBAN.slice(0, -1) + ((Number(IBAN.at(-1)) + 1) % 10), "IR12", IBAN + "0"], fa.invalid.iban],
  ["postalCode", [["1193653471", "1193653471"], ["۱۱۹۳۶-۵۳۴۷۱", "1193653471"]], ["0193653471", "1111153471", "119365347"], fa.invalid.postal],
  ["sayad", [["۱۲۳۴ ۵۶۷۸ ۹۰۱۲ ۳۴۵۶", "1234567890123456"]], ["123456789012345", "0000000000000000"], fa.invalid.sayad],
  ["economicCode", [["0499370899", "0499370899"], ["10380284790", "10380284790"], ["411111111111", "411111111111"]],
    ["0499370898", "12345"], fa.invalid.economicCode],
  ["taxId", [["a1b2c3d4e5f6g7h8i9j0kl", "A1B2C3D4E5F6G7H8I9J0KL"], ["A1B2-C3D4-E5F6-G7H8-I9J0-K۱", "A1B2C3D4E5F6G7H8I9J0K1"]],
    ["a11 2b3-۴۵", "A1B2C3D4E5F6G7H8I9J0K!"], fa.invalid.taxId],
  ["billId", [["7748317800142", "7748317800142"], ["۷۷۴۸۳۱۷۸۰۰۱۴۲", "7748317800142"]], ["7748317800143", "1"], fa.invalid.billId],
];

for (const { name, S, parse, obj } of ADAPTERS) {
  test(`${name}: شناسه‌ها و شماره‌ها یکدست می‌شوند و نامعتبرها پیام کاشی می‌گیرند`, () => {
    for (const [builder, good, bad, message] of STRINGS) {
      const schema = S[builder]();
      for (const [input, out] of good) assert.deepEqual(parse(schema, input), { ok: true, value: out }, `${builder}(${input})`);
      for (const input of bad) assert.equal(parse(schema, input).message, message, `${builder}(${input})`);
      for (const empty of ["", "  ", undefined]) assert.equal(parse(schema, empty).message, fa.form.required, `${builder} خالی`);
    }
  });

  test(`${name}: تاریخ شمسی`, () => {
    const r = parse(S.jalaliDate(), "۱۴۰۳/۵/۱۲");
    assert.ok(r.ok && r.value instanceof Date);
    assert.deepEqual(ymd(r.value), [2024, 8, 2]);
    assert.deepEqual(ymd(parse(S.jalaliDate(), new Date(2024, 7, 2)).value), [2024, 8, 2]);
    assert.deepEqual(parse(S.jalaliDate({ output: "iso" }), "1403-05-12"), { ok: true, value: "2024-08-02" });
    assert.deepEqual(parse(S.jalaliDate({ output: "jalali" }), "۱۴۰۳ ۵ ۱۲"), { ok: true, value: "1403/05/12" });
    for (const bad of ["1404/12/30", "سلام", new Date(NaN)]) assert.equal(parse(S.jalaliDate(), bad).message, fa.datePicker.invalid);
    assert.equal(parse(S.jalaliDate(), "").message, fa.form.required);
  });

  test(`${name}: ساعت`, () => {
    assert.deepEqual(parse(S.time(), "۹:۵"), { ok: true, value: "09:05" });
    assert.deepEqual(parse(S.time(), "2145"), { ok: true, value: "21:45" });
    assert.deepEqual(parse(S.time(), "8"), { ok: true, value: "08:00" });
    assert.deepEqual(parse(S.time(), "۲:۳۰ بعدازظهر"), { ok: true, value: "14:30" });
    assert.deepEqual(parse(S.time(), "9 pm"), { ok: true, value: "21:00" });
    for (const bad of ["25:00", "ab", "12 abc", "عصر"]) assert.equal(parse(S.time(), bad).message, fa.invalid.time);
  });

  test(`${name}: مبلغ`, () => {
    assert.deepEqual(parse(S.price(), "۱٬۲۵۰٬۰۰۰"), { ok: true, value: 1250000 });
    assert.deepEqual(parse(S.price(), "1,250,000"), { ok: true, value: 1250000 });
    assert.deepEqual(parse(S.price(), 5000), { ok: true, value: 5000 });
    for (const bad of ["12a", -5, 1.5, "۱۲٫۵"]) assert.equal(parse(S.price(), bad).message, fa.form.pattern, String(bad));
    assert.equal(parse(S.price({ min: 1000 }), "5").message, "مبلغ باید حداقل ۱٬۰۰۰ تومان باشد.");
    assert.equal(parse(S.price({ max: 1000, unit: "rial" }), "5000").message, "مبلغ باید حداکثر ۱٬۰۰۰ ریال باشد.");
    assert.equal(parse(S.price({ max: 1000, locale: "en" }), "5000").message, "Amount must be at most 1,000 Toman.");
    assert.equal(parse(S.price({ min: 10, unit: false }), 1).message, "مبلغ باید حداقل ۱۰ باشد.");
  });

  test(`${name}: پلاک`, () => {
    const p = { first: "۱۲", letter: "ب", middle: "۳۴۵", region: "۶۷" };
    assert.deepEqual(parse(S.plate(), p), { ok: true, value: { first: "12", letter: "ب", middle: "345", region: "67" } });
    assert.equal(parse(S.plate(), { ...p, letter: "x" }).message, fa.invalid.plate);
    assert.equal(parse(S.plate(), { ...p, middle: "045" }).message, fa.invalid.plate);
    assert.equal(parse(S.plate(), { first: "", letter: "", middle: "", region: "" }).message, fa.form.required);
  });

  test(`${name}: قبض و شناسهٔ پرداخت`, () => {
    const form = obj({ bill: S.bill() });
    assert.deepEqual(parse(form, { bill: { billId: "۷۷۴۸۳۱۷۸۰۰۱۴۲", paymentId: "۱۷۷۰۱۶۰" } }), {
      ok: true, value: { bill: { billId: "7748317800142", paymentId: "1770160", service: "landline", amount: 17000, year: 7, period: 1 } },
    });
    const wrong = parse(form, { bill: { billId: "7748317800142", paymentId: "1770161" } });
    assert.equal(wrong.message, fa.invalid.paymentId);
    assert.deepEqual(wrong.path, ["bill", "paymentId"]);
    const badBill = parse(form, { bill: { billId: "7748317800143", paymentId: "1770160" } });
    assert.equal(badBill.message, fa.invalid.billId);
    assert.deepEqual(badBill.path, ["bill", "billId"]);
  });

  test(`${name}: متن فارسی`, () => {
    assert.deepEqual(parse(S.persianText(), "  علي   كريمي "), { ok: true, value: "علی کریمی" });
    assert.deepEqual(parse(S.persianText({ digits: "fa" }), "پلاک 12"), { ok: true, value: "پلاک ۱۲" });
    assert.equal(parse(S.persianText({ min: 5 }), "علی").message, "دست‌کم ۵ نویسه بنویسید.");
    assert.equal(parse(S.persianText({ max: 2, locale: "en" }), "علی").message, "Use 2 characters or fewer.");
  });

  test(`${name}: زبان و پیام‌ها قابل عوض کردن‌اند`, () => {
    const E = S.createSchemas({ locale: "en" });
    assert.equal(parse(E.nationalId(), "12").message, en.invalid.nationalId);
    assert.equal(parse(E.nationalId(), "").message, en.form.required);
    assert.equal(parse(E.jalaliDate(), "x").message, en.datePicker.invalid);
    const C = S.createSchemas({ messages: { required: "لازم است", mobile: "موبایل؟" } });
    assert.equal(parse(C.iranMobile(), "").message, "لازم است");
    assert.equal(parse(C.iranMobile(), "1").message, "موبایل؟");
    assert.equal(parse(C.nationalId({ locale: "en" }), "").message, "لازم است");
    assert.equal(parse(S.nationalId({ message: "کد ملی را درست بنویسید" }), "12").message, "کد ملی را درست بنویسید");
    assert.equal(parse(S.nationalId({ requiredMessage: "کد ملی لازم است" }), "").message, "کد ملی لازم است");
    assert.equal(parse(S.cardNumber({ messages: { card: "کارت؟" } }), "1").message, "کارت؟");
  });

  test(`${name}: داخل فرم، همهٔ خطاها با مسیر درست`, () => {
    const form = obj({ id: S.nationalId(), mobile: S.iranMobile() });
    assert.deepEqual(parse(form, { id: "۰۰۱۳۵۴۲۴۱۹", mobile: "۰۹۱۲ ۳۴۵ ۶۷۸۹" }), { ok: true, value: { id: "0013542419", mobile: "09123456789" } });
    const r = parse(form, { id: "۰۰۱۳۵۴۲۴۱۹", mobile: "123" });
    assert.equal(r.message, fa.invalid.mobile);
    assert.deepEqual(r.path, ["mobile"]);
  });
}

test("zod: optional() رشتهٔ خالی را undefined می‌کند", () => {
  for (const S of [Z, Z3]) {
    const s = S.optional(S.landline());
    assert.deepEqual(zodParse(s, ""), { ok: true, value: undefined });
    assert.deepEqual(zodParse(s, undefined), { ok: true, value: undefined });
    assert.deepEqual(zodParse(s, "۰۲۱ ۸۸۷۷ ۶۶۵۵"), { ok: true, value: "02188776655" });
    assert.equal(zodParse(s, "123").message, fa.invalid.landline);
  }
});

test("yup: ‎.optional()‎ و ‎.nullable()‎ فیلد خالی را می‌پذیرد و isValid کار می‌کند", async () => {
  const s = Y.landline().optional();
  assert.deepEqual(yupParse(s, ""), { ok: true, value: undefined });
  assert.deepEqual(yupParse(s, "۰۲۱ ۸۸۷۷ ۶۶۵۵"), { ok: true, value: "02188776655" });
  assert.equal(yupParse(s, "123").message, fa.invalid.landline);
  assert.equal(await Y.nationalId().isValid("۰۰۱۳۵۴۲۴۱۹"), true);
  assert.equal(await Y.nationalId().isValid("0013542418"), false);
  // validate (ناهمگام) هم همان مقدار را می‌دهد
  assert.equal(await Y.iranMobile().validate("+98 912 345 6789"), "09123456789");
});

test("schemaMessages: پیام‌ها همان متن‌های @kashi-ui/persian‌اند", () => {
  const m = schemaMessages();
  assert.equal(m.nationalId, fa.invalid.nationalId);
  assert.equal(m.required, fa.form.required);
  assert.equal(schemaMessages("en").iban, en.invalid.iban);
  assert.equal(schemaMessages("fa", { iban: "x" }).iban, "x");
});
