/**
 * هستهٔ مشترک اسکیماهای کاشی: یکدست‌سازی، اعتبارسنجی و پیام‌ها.
 * هیچ منطق اعتبارسنجی این‌جا نوشته نشده؛ همه از @kashi-ui/persian می‌آید و این فایل فقط آن‌ها را کنار هم می‌گذارد
 * تا آداپتور Zod و Yup رفتار یکسانی داشته باشند.
 */
import {
  getMessages, onlyDigits, toEnDigits, formatMoney, formatNumber, formatTime, parseTime, parseJalali, toISODate, formatJalali, normalizePersian,
  isValidNationalId, isValidLegalId, isValidMobile, normalizeMobile, isValidLandline, normalizeLandline, isValidCardNumber,
  isValidIban, ibanDigits, isValidPostalCode, isValidSayad, isValidEconomicCode, isValidTaxId, normalizeTaxId,
  isValidBillId, parseBill, isValidPlate, PLATE_LETTERS,
} from "@kashi-ui/persian";
import type { KashiLocale, BillInfo, Plate } from "@kashi-ui/persian";

export type { KashiLocale, BillInfo, Plate };

/** همهٔ پیام‌های خطای اسکیماها؛ پیش‌فرض‌ها همان متن‌های @kashi-ui/persian (فارسی یا انگلیسی) هستند */
export interface SchemaMessages {
  required: string;
  nationalId: string;
  legalId: string;
  mobile: string;
  landline: string;
  card: string;
  iban: string;
  postal: string;
  sayad: string;
  economicCode: string;
  taxId: string;
  billId: string;
  paymentId: string;
  plate: string;
  time: string;
  date: string;
  /** مقدار عددی/مبلغ با نویسه‌های نامعتبر */
  number: string;
  priceMin: (min: string) => string;
  priceMax: (max: string) => string;
  minLength: (n: string) => string;
  maxLength: (n: string) => string;
}

export interface SchemaConfig {
  /** زبان پیام‌ها @default "fa" */
  locale?: KashiLocale;
  /** عوض کردن هر پیام دلخواه */
  messages?: Partial<SchemaMessages>;
}

/** پیام‌های کامل برای یک زبان، به‌اضافهٔ پیام‌هایی که خودتان عوض کرده‌اید */
export function schemaMessages(locale: KashiLocale = "fa", overrides?: Partial<SchemaMessages>): SchemaMessages {
  const m = getMessages(locale);
  const i = m.invalid;
  const base: SchemaMessages = {
    required: m.form.required,
    nationalId: i.nationalId, legalId: i.legalId, mobile: i.mobile, landline: i.landline, card: i.card, iban: i.iban,
    postal: i.postal, sayad: i.sayad, economicCode: i.economicCode, taxId: i.taxId, billId: i.billId, paymentId: i.paymentId,
    plate: i.plate, time: i.time, date: m.datePicker.invalid, number: m.form.pattern,
    priceMin: i.priceMin, priceMax: i.priceMax, minLength: m.form.minLength, maxLength: m.form.maxLength,
  };
  if (!overrides) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(overrides)) if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  return out;
}

/** گزینه‌های مشترک هر اسکیما */
export interface FieldOptions extends SchemaConfig {
  /** پیام خطای «نامعتبر» برای همین فیلد (بر messages مقدم است) */
  message?: string;
  /** پیام خطای «خالی» برای همین فیلد */
  requiredMessage?: string;
}

/** پیام‌های نهایی یک فیلد: پیش‌فرض‌های سازنده (createSchemas) زیر گزینه‌های خود فیلد */
export function resolve(defaults: SchemaConfig | undefined, opts: FieldOptions | undefined): SchemaMessages {
  const locale = opts?.locale ?? defaults?.locale ?? "fa";
  const msgs = schemaMessages(locale, { ...defaults?.messages, ...opts?.messages });
  return opts?.requiredMessage ? { ...msgs, required: opts.requiredMessage } : msgs;
}

// ── رشته‌های ساده: «پذیرفتن نویسه‌ها ← اعتبارسنجی با persian ← یکدست‌سازی»

const D = "0-9۰-۹٠-٩";
const SEP = "\\s\\-\\u2010-\\u2014_.\\u200c";
const DIGITS = new RegExp(`^[${D}${SEP}]+$`);
const PHONE = new RegExp(`^\\+?[${D}${SEP}()]+$`);

export type StringFieldKey =
  | "nationalId" | "legalId" | "mobile" | "landline" | "card" | "iban" | "postal" | "sayad" | "economicCode" | "taxId" | "billId";

export interface StringField {
  /** کدام پیام برای خطای «نامعتبر» */
  message: keyof SchemaMessages;
  /** نویسه‌های مجاز ورودی؛ حروف و نشانه‌های بی‌ربط رد می‌شوند حتی اگر persian آن‌ها را نادیده بگیرد */
  allowed: RegExp;
  valid: (raw: string) => boolean;
  normalize: (raw: string) => string;
}

export const STRING_FIELDS: Record<StringFieldKey, StringField> = {
  nationalId: { message: "nationalId", allowed: DIGITS, valid: isValidNationalId, normalize: onlyDigits },
  legalId: { message: "legalId", allowed: DIGITS, valid: isValidLegalId, normalize: onlyDigits },
  mobile: { message: "mobile", allowed: PHONE, valid: isValidMobile, normalize: normalizeMobile },
  landline: { message: "landline", allowed: PHONE, valid: isValidLandline, normalize: normalizeLandline },
  card: { message: "card", allowed: DIGITS, valid: isValidCardNumber, normalize: onlyDigits },
  iban: { message: "iban", allowed: new RegExp(`^\\s*(IR)?[${D}${SEP}]+$`, "i"), valid: isValidIban, normalize: (v) => `IR${ibanDigits(v)}` },
  postal: { message: "postal", allowed: DIGITS, valid: isValidPostalCode, normalize: onlyDigits },
  sayad: { message: "sayad", allowed: DIGITS, valid: isValidSayad, normalize: onlyDigits },
  economicCode: { message: "economicCode", allowed: DIGITS, valid: isValidEconomicCode, normalize: onlyDigits },
  taxId: { message: "taxId", allowed: new RegExp(`^[A-Za-z${D}${SEP}]+$`), valid: isValidTaxId, normalize: normalizeTaxId },
  billId: { message: "billId", allowed: DIGITS, valid: isValidBillId, normalize: (v) => onlyDigits(v).replace(/^0+/, "") },
};

export type Check<T> = { ok: true; value: T } | { ok: false; message: string };

const isEmpty = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

export function checkString(key: StringFieldKey, input: unknown, msgs: SchemaMessages, message?: string): Check<string> {
  if (isEmpty(input)) return { ok: false, message: msgs.required };
  const f = STRING_FIELDS[key];
  const raw = typeof input === "number" && Number.isSafeInteger(input) ? String(input) : input;
  if (typeof raw !== "string" || !f.allowed.test(raw) || !f.valid(raw)) return { ok: false, message: message ?? (msgs[f.message] as string) };
  return { ok: true, value: f.normalize(raw) };
}

// ── تاریخ شمسی

export type JalaliOutput = "date" | "iso" | "jalali";
/** خروجی jalaliDate بسته به گزینهٔ output */
export type JalaliValue<O extends JalaliOutput> = O extends "date" ? Date : string;

export interface JalaliDateOptions<O extends JalaliOutput = "date"> extends FieldOptions {
  /**
   * شکل مقدار برگشتی:
   * "date" یک Date (نیمه‌شب به وقت محلی)، "iso" رشتهٔ میلادی YYYY-MM-DD (با toISODate، بدون خطای منطقهٔ زمانی)،
   * "jalali" رشتهٔ شمسی یکدست YYYY/MM/DD با ارقام لاتین. @default "date"
   */
  output?: O;
}

export function checkJalali(input: unknown, output: JalaliOutput, msgs: SchemaMessages, message?: string): Check<Date | string> {
  if (isEmpty(input)) return { ok: false, message: msgs.required };
  let d: Date | null = null;
  if (input instanceof Date) d = Number.isNaN(input.getTime()) ? null : input;
  else if (typeof input === "string") d = parseJalali(input);
  if (!d) return { ok: false, message: message ?? msgs.date };
  return { ok: true, value: output === "iso" ? toISODate(d) : output === "jalali" ? formatJalali(d, { digits: "latin" }) : d };
}

// ── ساعت

const DAY_PART = "(?:(?:ق|ب)\\.?\\s?ظ\\.?|(?:قبل|پیش|بعد)[\\s\\u200c]*از[\\s\\u200c]*ظهر|صبح|بامداد|ظهر|عصر|شب|[ap]\\.?m\\.?)?\\s*";

export function checkTime(input: unknown, msgs: SchemaMessages, message?: string): Check<string> {
  if (isEmpty(input)) return { ok: false, message: msgs.required };
  // فقط رقم، جداکننده و بخش روز («۲:۳۰ بعدازظهر»)، همان که TimeInput می‌پذیرد
  const t = typeof input === "string" && new RegExp(`^[${D}:٫.،,\\s]+${DAY_PART}$`, "i").test(input) ? parseTime(input) : null;
  return t ? { ok: true, value: formatTime(t) } : { ok: false, message: message ?? msgs.time };
}

// ── مبلغ

export interface PriceOptions extends FieldOptions {
  min?: number;
  max?: number;
  /** واحدی که در پیام حداقل/حداکثر نوشته می‌شود؛ false یعنی بدون واحد @default "toman" */
  unit?: "toman" | "rial" | false;
}

export function checkPrice(input: unknown, opts: PriceOptions | undefined, msgs: SchemaMessages): Check<number> {
  if (isEmpty(input)) return { ok: false, message: msgs.required };
  let n: number;
  if (typeof input === "number") n = input;
  else if (typeof input === "string" && new RegExp(`^\\s*[${D}][${D},٬،'\\s]*$`).test(input)) n = Number(onlyDigits(input));
  else n = NaN;
  if (!Number.isSafeInteger(n) || n < 0) return { ok: false, message: opts?.message ?? msgs.number };
  const locale = opts?.locale ?? "fa";
  const unit = opts?.unit ?? "toman";
  const fmt = (v: number) => formatMoney(v, { locale, unit: unit || "toman", from: unit || "toman", showUnit: unit !== false });
  if (opts?.min !== undefined && n < opts.min) return { ok: false, message: msgs.priceMin(fmt(opts.min)) };
  if (opts?.max !== undefined && n > opts.max) return { ok: false, message: msgs.priceMax(fmt(opts.max)) };
  return { ok: true, value: n };
}

// ── متن فارسی

export interface PersianTextOptions extends FieldOptions {
  min?: number;
  max?: number;
  /** ارقام خروجی؛ پیش‌فرض بدون تغییر */
  digits?: "fa" | "latin";
}

export function checkText(input: unknown, opts: PersianTextOptions | undefined, msgs: SchemaMessages): Check<string> {
  if (isEmpty(input)) return { ok: false, message: msgs.required };
  if (typeof input !== "string") return { ok: false, message: opts?.message ?? msgs.required };
  const text = normalizePersian(input, { digits: opts?.digits });
  const n = (v: number) => formatNumber(v, { digits: (opts?.locale ?? "fa") === "fa" ? "fa" : "latin" });
  if (opts?.min !== undefined && [...text].length < opts.min) return { ok: false, message: msgs.minLength(n(opts.min)) };
  if (opts?.max !== undefined && [...text].length > opts.max) return { ok: false, message: msgs.maxLength(n(opts.max)) };
  return { ok: true, value: text };
}

// ── پلاک

export function checkPlate(input: unknown, msgs: SchemaMessages, message?: string): Check<Plate> {
  if (input === undefined || input === null) return { ok: false, message: msgs.required };
  const p = input as Partial<Record<keyof Plate, unknown>>;
  const parts = [p.first, p.letter, p.middle, p.region];
  if (parts.every(isEmpty)) return { ok: false, message: msgs.required };
  if (!parts.every((x) => typeof x === "string") || !isValidPlate(p as Partial<Plate>)) return { ok: false, message: message ?? msgs.plate };
  return { ok: true, value: { first: onlyDigits(p.first as string), letter: p.letter as string, middle: onlyDigits(p.middle as string), region: onlyDigits(p.region as string) } };
}

// ── قبض: شناسهٔ قبض + شناسهٔ پرداخت

/** خروجی bill(): دو شناسهٔ یکدست‌شده به‌اضافهٔ اطلاعات خوانده‌شده از قبض */
export interface BillValue extends BillInfo {
  billId: string;
  paymentId: string;
}

export function checkPaymentId(billId: string, paymentInput: unknown, msgs: SchemaMessages, message?: string): Check<BillValue> {
  if (isEmpty(paymentInput)) return { ok: false, message: msgs.required };
  const raw = typeof paymentInput === "string" ? paymentInput : "";
  const info = DIGITS.test(raw) ? parseBill(billId, raw) : null;
  if (!info) return { ok: false, message: message ?? msgs.paymentId };
  return { ok: true, value: { billId, paymentId: onlyDigits(raw).replace(/^0+/, ""), ...info } };
}

export { PLATE_LETTERS, toEnDigits };
