import { onlyDigits, parseNumber, toEnDigits } from "./digits.js";
import { isValidCardNumber } from "./card.js";
import { ibanDigits, isValidIban } from "./iban.js";
import { isValidJalaliDate, formatJalali, toGregorian } from "./jalali.js";
import { isValidLegalId } from "./legal-id.js";
import { isValidMobile, normalizeMobile } from "./mobile.js";
import { isValidNationalId } from "./national-id.js";
import { isValidPostalCode } from "./postal.js";
import { normalizeForSearch } from "./search.js";
import type { XlsxCell } from "./xlsx.js";

export type ImportFieldType = "text" | "number" | "date" | "nationalId" | "legalId" | "iban" | "mobile" | "card" | "postal" | "email" | "select";

export interface ImportField {
  key: string;
  label: string;
  /** @default "text" */
  type?: ImportFieldType;
  required?: boolean;
  /** مقدار تکراری در فایل خطاست، مثل کد ملی */
  unique?: boolean;
  /** نام‌های دیگر این ستون در فایل‌ها، برای وصل شدن خودکار */
  aliases?: readonly string[];
  /** گزینه‌های مجاز برای type="select" */
  options?: readonly (string | { value: string; label: string })[];
  /** کمینه و بیشینه برای type="number" */
  min?: number;
  max?: number;
  /** بررسی دلخواه پس از بررسی نوع؛ متن خطا یا null */
  validate?: (value: ImportValue, row: Record<string, ImportValue>) => string | null | undefined;
}

export type ImportValue = string | number | Date | null;
export type ImportErrorCode = "required" | "number" | "min" | "max" | "date" | "nationalId" | "legalId" | "iban" | "mobile" | "card" | "postal" | "email" | "select" | "duplicate" | "custom";
export interface ImportError {
  code: ImportErrorCode;
  /** متن خطای validate */
  message?: string;
  /** حد کمینه یا بیشینه، یا شمارهٔ ردیفی که همین مقدار را دارد (از صفر) */
  limit?: number;
}

export interface ImportRow {
  /** مقدارهای پاک‌شده: موبایل ۰۹…، شبا IR…، تاریخ Date، عدد number */
  values: Record<string, ImportValue>;
  errors: Record<string, ImportError>;
}

/** نام‌های رایج هر نوع ستون در فایل‌های فارسی و انگلیسی */
const NAMES: Partial<Record<ImportFieldType, string[]>> = {
  nationalId: ["کد ملی", "کدملی", "شماره ملی", "national id", "national code", "nid"],
  legalId: ["شناسه ملی", "legal id"],
  iban: ["شبا", "شماره شبا", "iban", "sheba"],
  mobile: ["موبایل", "شماره موبایل", "تلفن همراه", "شماره همراه", "همراه", "mobile", "cell", "phone"],
  card: ["شماره کارت", "کارت", "card number"],
  postal: ["کد پستی", "کدپستی", "postal code", "zip"],
  email: ["ایمیل", "پست الکترونیک", "email", "e-mail"],
};
// علامت فقط اول عدد و ممیز «/» فقط یک بار؛ وگرنه «10-20» عدد ۱۰۲۰ و «1405-02-10» عدد ۱۴۰۵۰۲۱۰ می‌شد
const NUMBER = /^[-+−]?\s*(?:[\d\s٬,٫.]+(?:\/\d+)?|(?:\d+\.?\d*|\.\d+)e[-+]?\d+)$/i;
const plain = (s: unknown) => normalizeForSearch(String(s ?? "")).replace(/[\s_\-.:*()/]+/g, "");

/** ستون هر فیلد را از روی سرستون‌ها حدس می‌زند: کلید فیلد ← شمارهٔ ستون یا ‎-1‎. هر ستون فقط به یک فیلد می‌رسد. */
export function guessImportColumns(headers: readonly XlsxCell[], fields: readonly ImportField[]): Record<string, number> {
  const heads = headers.map(plain), used = new Set<number>(), out: Record<string, number> = {};
  const names = fields.map((f) => [f.label, f.key, ...(f.aliases ?? []), ...(NAMES[f.type ?? "text"] ?? [])].map(plain).filter(Boolean));
  for (const f of fields) out[f.key] = -1;
  // اول نام‌های یکسان، بعد نامی که بخشی از سرستون است؛ وگرنه «نام» ستون «نام خانوادگی» را می‌گرفت
  for (const same of [true, false]) fields.forEach((f, i) => {
    if (out[f.key] >= 0) return;
    const at = names[i].reduce((hit, n) => (hit >= 0 ? hit : heads.findIndex((h, c) => !used.has(c) && !!h && (same ? h === n : n.length > 2 && h.includes(n)))), -1);
    if (at >= 0) { out[f.key] = at; used.add(at); }
  });
  return out;
}

/** «۱۴۰۵/۰۲/۱۰»، «14050210»، «2026-04-30» یا تاریخ خود اکسل */
function readDate(raw: XlsxCell): Date | null {
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  const s = toEnDigits(String(raw ?? "").trim()), m = /^(\d{4})\s*[/\-.\s]\s*(\d{1,2})\s*[/\-.\s]\s*(\d{1,2})(?:[T\s].*)?$/.exec(s) ?? /^(\d{4})(\d{2})(\d{2})$/.exec(s);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 1700) return y >= 1200 && isValidJalaliDate(y, mo, d) ? toGregorian(y, mo, d) : null;
  const g = new Date(y, mo - 1, d);
  return g.getMonth() === mo - 1 && g.getDate() === d ? g : null;
}

/** متنی که در خانهٔ ویرایش دیده می‌شود */
export function importText(raw: XlsxCell, digits: "fa" | "latin" = "latin"): string {
  if (raw == null) return "";
  if (raw instanceof Date) return formatJalali(raw, { digits });
  return typeof raw === "number" && Number.isInteger(raw) && Math.abs(raw) < 1e21 ? raw.toFixed(0) : String(raw).trim();
}

/**
 * یک خانه را بررسی و پاک می‌کند. اکسل صفر اول شماره‌ها را حذف می‌کند (۰۰۱۲۳۴۵۶۷۹ ← ۱۲۳۴۵۶۷۹)؛
 * برای کد ملی و موبایل صفرها برمی‌گردند و بعد رقم کنترل سنجیده می‌شود.
 */
export function checkImportCell(field: ImportField, raw: XlsxCell): { value: ImportValue; error: ImportError | null } {
  const type = field.type ?? "text", s = importText(raw), bad = (code: ImportErrorCode, limit?: number) => ({ value: s, error: { code, ...(limit === undefined ? {} : { limit }) } });
  if (!s) return { value: null, error: field.required ? { code: "required" } : null };
  const ok = (value: ImportValue) => ({ value, error: null });
  switch (type) {
    case "number": {
      const n = typeof raw === "number" ? raw : NUMBER.test(toEnDigits(s)) ? parseNumber(s) : null;
      if (n === null || !Number.isFinite(n)) return bad("number");
      if (field.min !== undefined && n < field.min) return bad("min", field.min);
      if (field.max !== undefined && n > field.max) return bad("max", field.max);
      return ok(n);
    }
    case "date": { const d = readDate(raw); return d ? ok(d) : bad("date"); }
    case "nationalId": {
      const d = onlyDigits(s), id = d.length >= 8 && d.length < 10 ? d.padStart(10, "0") : d;
      return isValidNationalId(id) ? ok(id) : bad(type);
    }
    case "legalId": return isValidLegalId(s) ? ok(onlyDigits(s)) : bad(type);
    case "iban": return isValidIban(s) ? ok(`IR${ibanDigits(s)}`) : bad(type);
    case "mobile": return isValidMobile(s) ? ok(normalizeMobile(s)) : bad(type);
    case "card": return isValidCardNumber(s) ? ok(onlyDigits(s)) : bad(type);
    case "postal": return isValidPostalCode(s) ? ok(onlyDigits(s)) : bad(type);
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? ok(s.toLowerCase()) : bad(type);
    case "select": {
      const list = field.options?.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
      // اول خود متن، بعد شکل ساده‌شده‌اش: «1.5» نباید گزینهٔ «15» را بگیرد
      const hit = list?.find((o) => o.label === s || o.value === s) ?? list?.find((o) => plain(o.label) === plain(s) || plain(o.value) === plain(s));
      return hit ? ok(hit.value) : bad(type);
    }
    default: return ok(s);
  }
}

/** همهٔ ردیف‌ها را می‌سنجد؛ cells[ردیف][کلید فیلد] مقدار خام است. تکراری‌ها و validate پس از بررسی نوع. */
export function checkImportRows(fields: readonly ImportField[], cells: readonly Record<string, XlsxCell>[]): ImportRow[] {
  const seen = new Map(fields.filter((f) => f.unique).map((f) => [f.key, new Map<string, number>()]));
  return cells.map((c, i) => {
    const row: ImportRow = { values: {}, errors: {} };
    for (const f of fields) {
      const { value, error } = checkImportCell(f, c[f.key]);
      row.values[f.key] = value;
      if (error) { row.errors[f.key] = error; continue; }
      const map = seen.get(f.key);
      if (!map || value === null) continue;
      const id = value instanceof Date ? String(value.getTime()) : String(value), first = map.get(id);
      if (first === undefined) map.set(id, i);
      else row.errors[f.key] = { code: "duplicate", limit: first };
    }
    for (const f of fields) if (f.validate && !row.errors[f.key]) {
      const message = f.validate(row.values[f.key], row.values);
      if (message) row.errors[f.key] = { code: "custom", message };
    }
    return row;
  });
}

/** سرستون‌ها و ردیف‌های داده؛ بدون سرستون، همهٔ ردیف‌ها داده‌اند */
export function splitSheet(rows: readonly XlsxCell[][], header = true): { headers: XlsxCell[]; body: XlsxCell[][] } {
  const width = rows.reduce((w, r) => Math.max(w, r.length), 0);
  const top = header ? rows[0] ?? [] : [];
  return { headers: Array.from({ length: width }, (_, i) => top[i] ?? null), body: rows.slice(header ? 1 : 0) };
}

/** خانه‌های هر فیلد با وصل بودن ستون‌ها: mapping[کلید فیلد] شمارهٔ ستون است */
export function pickImportCells(body: readonly XlsxCell[][], fields: readonly ImportField[], mapping: Record<string, number>): Record<string, XlsxCell>[] {
  return body.map((r) => Object.fromEntries(fields.map((f) => [f.key, mapping[f.key] >= 0 ? r[mapping[f.key]] ?? null : null])));
}

/** چند نمونه از یک ستون، برای کنار انتخاب ستون */
export function importSamples(body: readonly XlsxCell[][], column: number, count = 3): string[] {
  const out: string[] = [];
  for (const r of body) { const t = importText(r[column]); if (t && !out.includes(t)) out.push(t); if (out.length === count) break; }
  return out;
}

/** متن خطای یک خانه به زبان کامپوننت؛ rowName شمارهٔ ردیف تکراری را به نوشتهٔ دیدنی تبدیل می‌کند */
export function importErrorText(
  e: ImportError, field: ImportField,
  M: { dataImport: { errors: { required: string; number: string; min: (n: string) => string; max: (n: string) => string; date: string; email: string; select: (names: string) => string; duplicate: (row: string) => string } }; invalid: Record<"nationalId" | "legalId" | "iban" | "mobile" | "card" | "postal", string>; list: string },
  format: (n: number) => string, rowName: (index: number) => string,
): string {
  const T = M.dataImport.errors;
  switch (e.code) {
    case "custom": return e.message ?? "";
    case "min": return T.min(format(e.limit ?? 0));
    case "max": return T.max(format(e.limit ?? 0));
    case "select": return T.select((field.options ?? []).map((o) => (typeof o === "string" ? o : o.label)).join(M.list));
    case "duplicate": return T.duplicate(rowName(e.limit ?? 0));
    case "required": case "number": case "date": case "email": return T[e.code];
    default: return M.invalid[e.code];
  }
}
