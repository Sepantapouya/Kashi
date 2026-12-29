/**
 * منطق سازندهٔ فیلتر (FilterBuilder): نوع فیلدها، عملگرهای هر نوع، بررسی یک ردیف و خلاصهٔ فارسی.
 * مقدار فیلتر یک شیء سادهٔ JSON است (گروه‌های «و / یا» و شرط‌ها) و بدون تغییر به سرور فرستاده یا در نشانی صفحه نگه داشته می‌شود:
 *   { "combinator": "and", "rules": [{ "field": "status", "operator": "eq", "value": "active" }, { "field": "amount", "operator": "gt", "value": 10000000 }] }
 * @kashi-ui/react و @kashi-ui/elements هر دو از همین تابع‌ها استفاده می‌کنند تا نتیجه در همه‌جا یکی باشد.
 */
import { formatNumber, parseNumber } from "./digits.js";
import { formatJalali, fromISODate, toISODate } from "./jalali.js";
import { formatMoney } from "./money.js";
import { faFilter } from "./messages-fa.js";
import { normalizePersian } from "./text.js";

/** نوع داده‌ای فیلد: متن، عدد، مبلغ (تومان یا ریال)، تاریخ شمسی، یا انتخاب از فهرست */
export type FilterFieldType = "text" | "number" | "money" | "date" | "select";
export type FilterOperator =
  | "eq" | "neq" | "contains" | "notContains" | "startsWith" | "endsWith"
  | "gt" | "gte" | "lt" | "lte" | "between" | "before" | "after"
  | "in" | "notIn" | "empty" | "notEmpty";
export type FilterCombinator = "and" | "or";

export interface FilterFieldOption {
  value: string;
  label: string;
}

export interface FilterField {
  /** کلید فیلد در ردیف داده، مثل "status" */
  name: string;
  /** نام نمایشی، مثل «وضعیت» */
  label: string;
  type: FilterFieldType;
  /** گزینه‌ها برای نوع select */
  options?: FilterFieldOption[];
  /** فقط این عملگرها؛ پیش‌فرض همهٔ عملگرهای این نوع */
  operators?: FilterOperator[];
  /** واحد مبلغ برای نوع money @default "toman" */
  unit?: "toman" | "rial";
}

/**
 * مقدار شرط: متن، عدد، تاریخ میلادی «YYYY-MM-DD»، بازه [از، تا] برای between، یا فهرست برای in و notIn.
 * عملگرهای empty و notEmpty مقدار ندارند.
 */
export type FilterRuleValue = string | number | [string | number | null, string | number | null] | string[] | null;

export interface FilterRule {
  id?: string;
  field: string;
  operator: FilterOperator;
  value?: FilterRuleValue;
}

export interface FilterGroup {
  id?: string;
  combinator: FilterCombinator;
  rules: (FilterRule | FilterGroup)[];
}

/** عملگرهای هر نوع، به ترتیب نمایش */
export const FILTER_OPERATORS: Record<FilterFieldType, readonly FilterOperator[]> = {
  text: ["contains", "notContains", "eq", "neq", "startsWith", "endsWith", "empty", "notEmpty"],
  number: ["eq", "neq", "gt", "gte", "lt", "lte", "between", "empty", "notEmpty"],
  money: ["gt", "gte", "lt", "lte", "between", "eq", "neq", "empty", "notEmpty"],
  date: ["eq", "before", "after", "between", "empty", "notEmpty"],
  select: ["eq", "neq", "in", "notIn", "empty", "notEmpty"],
};

/** نماد کوتاه عملگرها برای خلاصهٔ فشرده: «مبلغ > ۱۰ میلیون تومان» */
export const FILTER_SYMBOLS: Partial<Record<FilterOperator, string>> = { eq: "=", neq: "≠", gt: ">", gte: "≥", lt: "<", lte: "≤", before: "<", after: ">" };

/** چند مقدار لازم است: ۰ (خالی)، ۱، ۲ (بازه) یا فهرست */
export function operatorArity(op: FilterOperator): 0 | 1 | 2 | "list" {
  if (op === "empty" || op === "notEmpty") return 0;
  if (op === "between") return 2;
  if (op === "in" || op === "notIn") return "list";
  return 1;
}

export const isFilterGroup = (item: FilterRule | FilterGroup): item is FilterGroup => Array.isArray((item as FilterGroup).rules);

/** عملگرهای مجاز یک فیلد */
export function operatorsFor(field: FilterField): FilterOperator[] {
  const all = FILTER_OPERATORS[field.type] ?? FILTER_OPERATORS.text;
  return field.operators?.length ? all.filter((o) => field.operators!.includes(o)) : [...all];
}

let seq = 0;
/** شناسهٔ کوتاه برای شرط و گروه تازه (برای key و فوکوس؛ در بررسی ردیف‌ها نقشی ندارد) */
export const filterId = () => `f${(++seq).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** فیلتر خالی؛ همهٔ ردیف‌ها را می‌پذیرد */
export const emptyFilter = (combinator: FilterCombinator = "and"): FilterGroup => ({ id: filterId(), combinator, rules: [] });

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const cleanScalar = (v: unknown): string | number | null => (typeof v === "string" || (typeof v === "number" && Number.isFinite(v)) ? v : null);

/**
 * هر ورودی ناشناخته (JSON سرور، نشانی صفحه، ویژگی HTML) را به یک فیلتر سالم تبدیل می‌کند و هیچ‌وقت خطا نمی‌دهد:
 * مقدار بدشکل فیلتر خالی می‌شود، و شرط یا مقدار خراب کنار گذاشته می‌شود.
 * شناسهٔ شرط‌های بی‌شناسه از جایشان در درخت ساخته می‌شود تا رندر سرور و مرورگر یکی باشد (نه تصادفی).
 */
export function normalizeFilter(value: unknown, path = "k"): FilterGroup {
  const g = isObject(value) ? value : {};
  const rules: (FilterRule | FilterGroup)[] = [];
  (Array.isArray(g.rules) ? g.rules : []).forEach((r: unknown, i) => {
    const id = `${path}-${i}`;
    if (!isObject(r)) return;
    if (Array.isArray(r.rules)) rules.push(normalizeFilter(r, id));
    else if (typeof r.field === "string" && typeof r.operator === "string") {
      const rule = { ...r, id: typeof r.id === "string" ? r.id : id } as FilterRule;
      if ("value" in r) rule.value = (Array.isArray(r.value) ? r.value.map(cleanScalar) : cleanScalar(r.value)) as FilterRuleValue;
      rules.push(rule);
    }
  });
  return { ...g, id: typeof g.id === "string" ? g.id : path, combinator: g.combinator === "or" ? "or" : "and", rules };
}

/** شرط تازه برای یک فیلد، با اولین عملگر مجاز */
export function createFilterRule(field: FilterField): FilterRule {
  const operator = operatorsFor(field)[0];
  return { id: filterId(), field: field.name, operator, value: operatorArity(operator) === 2 ? [null, null] : operatorArity(operator) === "list" ? [] : null };
}

/** مقدار شرط هنگام عوض شدن عملگر به شکل تازه درمی‌آید: بازه ← [از، تا]، فهرست ← آرایه */
export function coerceRuleValue(value: FilterRuleValue | undefined, op: FilterOperator): FilterRuleValue {
  const arity = operatorArity(op);
  if (arity === 0) return null;
  if (arity === 2) return Array.isArray(value) && value.length === 2 ? (value as [string | number | null, string | number | null]) : [scalar(value), null];
  if (arity === "list") return Array.isArray(value) ? (value.filter((v) => v !== null && v !== "") as string[]).map(String) : value === null || value === undefined || value === "" ? [] : [String(value)];
  return scalar(value);
}
const scalar = (v: FilterRuleValue | undefined): string | number | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));

const blank = (v: unknown) => v === null || v === undefined || v === "" || (typeof v === "number" && Number.isNaN(v));

/** شرط کامل است اگر فیلدش وجود داشته باشد و مقدار لازمش پر باشد؛ شرط ناقص در بررسی ردیف‌ها نادیده گرفته می‌شود */
export function isFilterRuleComplete(rule: FilterRule, fields: readonly FilterField[]): boolean {
  const field = fields.find((f) => f.name === rule.field);
  if (!field || !operatorsFor(field).includes(rule.operator)) return false;
  const arity = operatorArity(rule.operator);
  if (arity === 0) return true;
  if (arity === 2) return Array.isArray(rule.value) && rule.value.length === 2 && (!blank(rule.value[0]) || !blank(rule.value[1]));
  if (arity === "list") return (coerceRuleValue(rule.value, rule.operator) as string[]).length > 0;
  // فقط فاصله هم هنوز مقدار نیست؛ «شامل نیست» با یک فاصله همهٔ ردیف‌ها را پنهان می‌کرد
  return !blank(rule.value) && !Array.isArray(rule.value) && (field.type !== "text" || norm(rule.value) !== "");
}

/** تعداد شرط‌ها (کامل یا ناقص) در همهٔ گروه‌ها */
export function countFilterRules(group: FilterGroup): number {
  return group.rules.reduce((n, r) => n + (isFilterGroup(r) ? countFilterRules(r) : 1), 0);
}

/** متن یکدست برای مقایسه: ي/ی، ك/ک، ارقام لاتین، حروف کوچک، نیم‌فاصله و فاصله‌های تکراری */
const norm = (v: unknown) => normalizePersian(String(v ?? ""), { digits: "latin" }).replace(/‌/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
const toNum = (v: unknown): number | null => (typeof v === "number" ? (Number.isFinite(v) ? v : null) : typeof v === "string" ? parseNumber(v) : null);
/** روز محلی «YYYY-MM-DD» از Date، رشتهٔ ISO یا زمان عددی */
function toDay(v: unknown): string | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : toISODate(v);
  if (typeof v === "number") return toISODate(new Date(v));
  if (typeof v === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return fromISODate(v) ? v : null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : toISODate(d);
  }
  return null;
}

function compare(type: FilterFieldType, a: unknown, b: unknown): number | null {
  if (type === "number" || type === "money") {
    const x = toNum(a), y = toNum(b);
    return x === null || y === null ? null : x - y;
  }
  if (type === "date") {
    const x = toDay(a), y = toDay(b);
    return x === null || y === null ? null : x < y ? -1 : x > y ? 1 : 0;
  }
  const x = norm(a), y = norm(b);
  return x.localeCompare(y, "fa");
}

function testRule(rule: FilterRule, field: FilterField, raw: unknown): boolean {
  const op = rule.operator;
  const isEmpty = blank(raw) || (Array.isArray(raw) && raw.length === 0);
  if (op === "empty") return isEmpty;
  if (op === "notEmpty") return !isEmpty;
  if (isEmpty) return op === "neq" || op === "notContains" || op === "notIn";
  const values = Array.isArray(raw) ? raw : [raw];
  const t = field.type;
  if (op === "in" || op === "notIn") {
    const list = (Array.isArray(rule.value) ? rule.value : [rule.value]).map((v) => norm(v));
    const hit = values.some((v) => list.includes(norm(v)));
    return op === "in" ? hit : !hit;
  }
  if (op === "between") {
    const [lo, hi] = Array.isArray(rule.value) ? rule.value : [rule.value, null];
    return values.some((v) => {
      const a = blank(lo) ? 0 : compare(t, v, lo);
      const b = blank(hi) ? 0 : compare(t, v, hi);
      return a !== null && b !== null && a >= 0 && b <= 0;
    });
  }
  const target = rule.value;
  const any = (fn: (v: unknown) => boolean) => values.some(fn);
  switch (op) {
    case "contains": return any((v) => norm(v).includes(norm(target)));
    case "notContains": return !any((v) => norm(v).includes(norm(target)));
    case "startsWith": return any((v) => norm(v).startsWith(norm(target)));
    case "endsWith": return any((v) => norm(v).endsWith(norm(target)));
    case "eq": return any((v) => compare(t, v, target) === 0);
    case "neq": return !any((v) => compare(t, v, target) === 0);
    case "gt": case "after": return any((v) => (compare(t, v, target) ?? 0) > 0);
    case "gte": return any((v) => (compare(t, v, target) ?? -1) >= 0);
    case "lt": case "before": return any((v) => (compare(t, v, target) ?? 0) < 0);
    case "lte": return any((v) => (compare(t, v, target) ?? 1) <= 0);
  }
  return true;
}

export interface MatchFilterOptions<T> {
  /** مقدار یک فیلد از ردیف؛ پیش‌فرض row[name] (با پشتیبانی از مسیر نقطه‌دار مثل "customer.city") */
  getValue?: (row: T, name: string) => unknown;
}

const byPath = (row: unknown, name: string): unknown => name.split(".").reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), row);

/**
 * آیا ردیف با فیلتر جور است؟ شرط‌های ناقص (بدون مقدار) و گروه‌های خالی نادیده گرفته می‌شوند تا جدول هنگام نوشتن شرط خالی نشود.
 *   rows.filter((row) => matchFilter(row, filter, fields))
 */
export function matchFilter<T>(row: T, group: FilterGroup, fields: readonly FilterField[], { getValue = byPath as (row: T, name: string) => unknown }: MatchFilterOptions<T> = {}): boolean {
  const results: boolean[] = [];
  for (const item of group.rules) {
    if (isFilterGroup(item)) {
      if (countActiveFilterRules(item, fields) === 0) continue;
      results.push(matchFilter(row, item, fields, { getValue }));
      continue;
    }
    if (!isFilterRuleComplete(item, fields)) continue;
    const field = fields.find((f) => f.name === item.field)!;
    results.push(testRule(item, field, getValue(row, field.name)));
  }
  if (!results.length) return true;
  return group.combinator === "or" ? results.some(Boolean) : results.every(Boolean);
}

/** تعداد شرط‌های کامل */
export function countActiveFilterRules(group: FilterGroup, fields: readonly FilterField[]): number {
  return group.rules.reduce((n, r) => n + (isFilterGroup(r) ? countActiveFilterRules(r, fields) : isFilterRuleComplete(r, fields) ? 1 : 0), 0);
}

export interface DescribeFilterOptions {
  /** متن‌ها؛ برای انگلیسی getMessages("en").filter @default متن فارسی */
  messages?: typeof faFilter;
  locale?: "fa" | "en";
  digits?: "fa" | "latin";
  /** نماد به‌جای نام عملگر: «مبلغ > ۱۰ میلیون تومان» @default false */
  symbols?: boolean;
  /** مبلغ خلاصه: «۱۰ میلیون تومان» به‌جای «۱۰٬۰۰۰٬۰۰۰ تومان» @default true */
  compactMoney?: boolean;
}

/** مقدار یک شرط به شکل خوانا: گزینه با نامش، تاریخ شمسی، مبلغ با واحد */
export function formatFilterValue(field: FilterField, value: string | number | null | undefined, { locale = "fa", digits = locale === "en" ? "latin" : "fa", compactMoney = true }: DescribeFilterOptions = {}): string {
  if (blank(value)) return "";
  if (field.type === "select") return field.options?.find((o) => o?.value === String(value))?.label ?? String(value);
  if (field.type === "date") {
    const d = fromISODate(String(value));
    return d ? formatJalali(d, { locale, digits }) : String(value);
  }
  if (field.type === "money") {
    const n = toNum(value);
    return n === null ? String(value) : formatMoney(n, { unit: field.unit ?? "toman", from: field.unit ?? "toman", compact: compactMoney, locale, digits });
  }
  if (field.type === "number") {
    const n = toNum(value);
    return n === null ? String(value) : formatNumber(n, { digits });
  }
  return locale === "en" ? `“${value}”` : `«${value}»`;
}

/**
 * خلاصهٔ فیلتر به زبان ساده: «وضعیت برابر فعال و مبلغ بیشتر از ۱۰ میلیون تومان».
 * گروه تودرتو داخل پرانتز می‌آید؛ شرط ناقص نوشته نمی‌شود. بدون شرط ← messages.none («بدون فیلتر»).
 */
export function describeFilter(group: FilterGroup, fields: readonly FilterField[], options: DescribeFilterOptions = {}): string {
  const M = options.messages ?? faFilter;
  const text = describeGroup(group, fields, options, M, true);
  return text || M.none;
}

function describeGroup(group: FilterGroup, fields: readonly FilterField[], o: DescribeFilterOptions, M: typeof faFilter, top: boolean): string {
  const parts: string[] = [];
  for (const item of group.rules) {
    if (isFilterGroup(item)) {
      const inner = describeGroup(item, fields, o, M, false);
      if (inner) parts.push(inner);
      continue;
    }
    if (!isFilterRuleComplete(item, fields)) continue;
    const field = fields.find((f) => f.name === item.field)!;
    const op = o.symbols && FILTER_SYMBOLS[item.operator] ? FILTER_SYMBOLS[item.operator]! : M.ops[item.operator];
    const arity = operatorArity(item.operator);
    const fmt = (v: unknown) => formatFilterValue(field, v as string | number | null, o);
    let value = "";
    if (arity === 1) value = fmt(item.value);
    else if (arity === 2) {
      const [lo, hi] = item.value as [unknown, unknown];
      value = blank(hi) ? `${M.from} ${fmt(lo)}` : blank(lo) ? `${M.to} ${fmt(hi)}` : `${fmt(lo)} ${M.and} ${fmt(hi)}`;
    } else if (arity === "list") value = (item.value as string[]).map(fmt).join(o.locale === "en" ? ", " : "، ");
    parts.push([field.label, op, value].filter(Boolean).join(" "));
  }
  if (!parts.length) return "";
  const joined = parts.join(` ${group.combinator === "or" ? M.or : M.and} `);
  return !top && parts.length > 1 ? `(${joined})` : joined;
}
