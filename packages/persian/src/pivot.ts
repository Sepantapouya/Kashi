/** جمع، تعداد، میانگین، کمترین، بیشترین، یا تعداد مقدارهای متفاوت */
export type PivotAggregate = "sum" | "count" | "avg" | "min" | "max" | "distinct";

export interface PivotField<T = Record<string, unknown>> {
  key: string;
  label?: string;
  /** مقدار گروه؛ پیش‌فرض row[key]. مثل ماه شمسی یک تاریخ */
  value?: (row: T) => unknown;
  /** ترتیب دلخواه گروه‌ها، مثل نام ماه‌ها؛ بقیه با ترتیب الفبای فارسی پس از این‌ها می‌آیند */
  order?: readonly string[];
}
export interface PivotMeasure<T = Record<string, unknown>> {
  key: string;
  label?: string;
  /** @default "sum" */
  aggregate?: PivotAggregate;
  value?: (row: T) => unknown;
}
export interface PivotOptions<T = Record<string, unknown>> {
  /** گروه‌های سطر، از بیرون به درون */
  rows: readonly (string | PivotField<T>)[];
  /** گروه‌های ستون */
  columns?: readonly (string | PivotField<T>)[];
  values: readonly (string | PivotMeasure<T>)[];
}

export interface PivotNode<T = Record<string, unknown>> {
  /** مسیر گروه‌ها از بیرون به درون */
  path: string[];
  label: string;
  /** از ۱ */
  level: number;
  /** ستون‌ها × مقدارها، و در پایان جمع سطر (به تعداد مقدارها)؛ بدون داده null */
  cells: (number | null)[];
  children: PivotNode<T>[];
  /** ردیف‌های خام این گروه */
  items: T[];
}
export interface PivotResult<T = Record<string, unknown>> {
  /** مسیر هر ستون پایانی؛ بدون گروه ستون خالی است */
  columns: string[][];
  measures: PivotMeasure<T>[];
  nodes: PivotNode<T>[];
  /** جمع کل، به ترتیب همان cells */
  total: (number | null)[];
}

const toNumber = (v: unknown) => (typeof v === "number" ? v : v instanceof Date ? v.getTime() : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);

/** یک عدد از ردیف‌ها؛ خانهٔ خالی و نامعتبر شمرده نمی‌شود. «count» تعداد ردیف‌هاست. */
export function aggregate<T>(rows: readonly T[], kind: PivotAggregate, value: (row: T) => unknown): number | null {
  if (!rows.length) return null;
  if (kind === "count") return rows.length;
  if (kind === "distinct") return new Set(rows.map(value).filter((v) => v != null && v !== "").map(String)).size;
  let n = 0, sum = 0, min = Infinity, max = -Infinity;
  for (const r of rows) {
    const x = toNumber(value(r));
    if (!Number.isFinite(x)) continue;
    n++; sum += x; if (x < min) min = x; if (x > max) max = x;
  }
  if (!n) return null;
  // 0.1 + 0.2 نباید ۰٫۳۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۴ نشان دهد
  const clean = (x: number) => Number(x.toPrecision(15));
  return kind === "sum" ? clean(sum) : kind === "avg" ? clean(sum / n) : kind === "min" ? min : max;
}

/** ردیف‌ها را بر اساس یک فیلد گروه می‌کند، به ترتیب order و بعد الفبای فارسی (اعداد به ترتیب عددی)؛ گروه بی‌نام آخر است */
export function groupRows<T>(rows: readonly T[], field: string | PivotField<T>): { key: string; rows: T[] }[] {
  const f: PivotField<T> = typeof field === "string" ? { key: field } : field;
  const get = f.value ?? ((r: T) => (r as Record<string, unknown>)[f.key]);
  const map = new Map<string, T[]>();
  for (const r of rows) { const v = get(r), k = v == null ? "" : String(v), list = map.get(k); if (list) list.push(r); else map.set(k, [r]); }
  const rank = new Map(f.order?.map((o, i) => [o, i]));
  const at = (k: string) => (k === "" ? Infinity : rank.get(k) ?? rank.size);
  const sort = new Intl.Collator("fa", { numeric: true }).compare;
  return [...map].map(([key, list]) => ({ key, rows: list })).sort((a, b) => (at(a.key) === at(b.key) ? sort(a.key, b.key) : at(a.key) - at(b.key)));
}

/**
 * جدول محوری: ردیف‌های خام ← گروه‌های تودرتوی سطر در برابر گروه‌های ستون.
 * همهٔ جمع‌ها از ردیف‌های خام حساب می‌شوند، پس میانگین کل، میانگینِ میانگین‌ها نیست.
 */
export function pivot<T = Record<string, unknown>>(data: readonly T[], { rows, columns = [], values }: PivotOptions<T>): PivotResult<T> {
  const measures = values.map((v): PivotMeasure<T> => (typeof v === "string" ? { key: v } : v));
  const cols: string[][] = [];
  (function walk(list: readonly T[], depth: number, path: string[]) {
    if (depth === columns.length) { if (depth) cols.push(path); return; }
    for (const g of groupRows(list, columns[depth])) walk(g.rows, depth + 1, [...path, g.key]);
  })(data, 0, []);
  const keys = columns.map((c) => { const f = typeof c === "string" ? { key: c } as PivotField<T> : c; return (r: T) => { const v = f.value ? f.value(r) : (r as Record<string, unknown>)[f.key]; return v == null ? "" : String(v); }; });
  const index = new Map(cols.map((p, i) => [JSON.stringify(p), i]));
  const cellsOf = (list: readonly T[]) => {
    const parts: T[][] = cols.map(() => []);
    if (cols.length) for (const r of list) parts[index.get(JSON.stringify(keys.map((k) => k(r))))!].push(r);
    return [...parts, list].flatMap((p) => measures.map((m) => aggregate(p, m.aggregate ?? "sum", m.value ?? ((r: T) => (r as Record<string, unknown>)[m.key]))));
  };
  const build = (list: readonly T[], depth: number, path: string[]): PivotNode<T>[] =>
    depth === rows.length ? [] : groupRows(list, rows[depth]).map((g) => {
      const p = [...path, g.key];
      return { path: p, label: g.key, level: depth + 1, cells: cellsOf(g.rows), children: build(g.rows, depth + 1, p), items: g.rows };
    });
  return { columns: cols, measures, nodes: build(data, 0, []), total: cellsOf(data) };
}
