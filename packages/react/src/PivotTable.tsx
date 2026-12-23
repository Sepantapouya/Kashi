"use client";

import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { faCommon, faGroup, faPivot, faTable, formatNumber, pivot, type PivotAggregate, type PivotField, type PivotMeasure, type PivotNode, type PivotOptions, type XlsxCell } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { arr } from "./utils.js";

export interface PivotColumn<T = Record<string, unknown>> extends PivotField<T> {
  label: string;
  /** «measure»: عددی که جمع زده می‌شود؛ «dimension»: چیزی که گروه می‌سازد @default "dimension" */
  kind?: "dimension" | "measure";
  /** نمایش مقدار؛ پیش‌فرض عدد با جداکنندهٔ هزارگان */
  format?: (value: number) => string;
}
/** چینش جدول: کلید فیلدها */
export interface PivotLayout<T = Record<string, unknown>> {
  rows: string[];
  columns?: string[];
  values: (string | PivotMeasure<T>)[];
}

export interface PivotTableProps<T = Record<string, unknown>> {
  /** ردیف‌های خام، مثل فهرست فاکتورها */
  data: T[];
  /** همهٔ فیلدهایی که گزارش می‌تواند با آن‌ها چیده شود */
  fields: PivotColumn<T>[];
  /** چینش کنترل‌شده؛ برای چینش آغازین defaultLayout */
  layout?: PivotLayout<T>;
  defaultLayout?: PivotLayout<T>;
  onLayoutChange?: (layout: PivotLayout<T>) => void;
  /** کاربر خودش سطر، ستون، مقدار و محاسبه را عوض کند */
  configurable?: boolean;
  /** عنوان جدول؛ برای صفحه‌خوان ضروری است */
  caption: ReactNode;
  hideCaption?: boolean;
  /** گروه‌ها از اول باز باشند @default true */
  defaultExpanded?: boolean;
  /** جمع سطرها و ستون‌ها @default true */
  totals?: boolean;
  /** دکمهٔ خروجی اکسل، با همهٔ سطرهای باز و بسته */
  exportable?: boolean | { fileName?: string; sheetName?: string };
  /** بیشترین ارتفاع جدول، مثل "28rem"؛ سرستون هنگام اسکرول می‌ماند */
  maxHeight?: string;
  className?: string;
}

const AGGREGATES: PivotAggregate[] = ["sum", "count", "avg", "min", "max", "distinct"];
const Chevron = () => <svg className="k-group-toggle__icon" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>;

/** جدول محوری: ردیف‌های خام را در سطر و ستون گروه می‌کند و جمع می‌زند، با گروه‌های بازشدنی و خروجی اکسل */
export function PivotTable<T extends Record<string, unknown> = Record<string, unknown>>({
  data: dataProp, fields: fieldsProp, layout, defaultLayout, onLayoutChange, configurable, caption, hideCaption, defaultExpanded = true, totals = true, exportable, maxHeight, className,
}: PivotTableProps<T>) {
  const data = arr(dataProp), fields = arr(fieldsProp);
  const M = useMessages({ common: faCommon, pivot: faPivot, group: faGroup, table: faTable });
  const { digits } = useKashiLocale();
  const id = useId();
  const dims = fields.filter((f) => f.kind !== "measure"), nums = fields.filter((f) => f.kind === "measure");
  const [inner, setInner] = useState<PivotLayout<T>>(() => defaultLayout ?? { rows: dims.slice(0, 1).map((f) => f.key), columns: dims.slice(1, 2).map((f) => f.key), values: nums.slice(0, 1).map((f) => f.key) });
  const now = layout ?? inner;
  // گروه‌هایی که برخلاف حالت آغازین‌اند
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(() => new Set());
  const field = (key: string) => fields.find((f) => f.key === key);

  const result = useMemo(() => {
    const dim = (k: string): PivotField<T> => field(k) ?? { key: k };
    const options: PivotOptions<T> = {
      rows: arr(now.rows).map(dim), columns: arr(now.columns).map(dim),
      values: arr(now.values).map((v) => { const m = typeof v === "string" ? { key: v } : v; return { ...m, value: m.value ?? field(m.key)?.value }; }),
    };
    return pivot(data, options);
  }, [data, fields, now]);

  const measures = result.measures;
  const measureName = (m: PivotMeasure<T>) => m.label ?? M.pivot.of(M.pivot.aggregates[m.aggregate ?? "sum"], field(m.key)?.label ?? m.key);
  const show = (v: number | null, i: number) => {
    if (v === null) return "";
    const m = measures[i % measures.length], counted = m.aggregate === "count" || m.aggregate === "distinct";
    return (!counted && field(m.key)?.format?.(v)) || formatNumber(Number.isInteger(v) ? v : Number(v.toFixed(2)), { digits });
  };
  const name = (s: string) => s || M.group.empty;

  const keyOf = (n: PivotNode<T>) => JSON.stringify(n.path);
  const isOpen = (n: PivotNode<T>) => flipped.has(keyOf(n)) !== defaultExpanded;
  const toggle = (n: PivotNode<T>) => setFlipped((old) => { const next = new Set(old), k = keyOf(n); if (!next.delete(k)) next.add(k); return next; });
  const flat: PivotNode<T>[] = [];
  (function walk(list: PivotNode<T>[]) { for (const n of list) { flat.push(n); if (n.children.length && isOpen(n)) walk(n.children); } })(result.nodes);
  const parents = useMemo(() => { const out: PivotNode<T>[] = []; (function walk(l: PivotNode<T>[]) { for (const n of l) if (n.children.length) { out.push(n); walk(n.children); } })(result.nodes); return out; }, [result]);
  const allOpen = parents.every(isOpen);

  // سرستون‌ها: یک ردیف برای هر سطح گروه، و یک ردیف نام مقدارها وقتی بیش از یکی است
  const depth = arr(now.columns).length, many = measures.length > 1 || !depth, headRows = depth + (many ? 1 : 0);
  const groups = (level: number) => {
    const out: { label: string; span: number }[] = [];
    let last = "";
    for (const c of result.columns) {
      const k = JSON.stringify(c.slice(0, level + 1));
      if (k === last) out[out.length - 1].span += measures.length;
      else out.push({ label: name(c[level]), span: measures.length });
      last = k;
    }
    return out;
  };
  const width = (result.columns.length + (totals || !depth ? 1 : 0)) * measures.length;
  const cells = (list: (number | null)[]) => list.slice(0, width);
  const isTotal = (i: number) => depth > 0 && i >= result.columns.length * measures.length;
  const corner = arr(now.rows).map((k) => field(k)?.label ?? k).join(M.common.list);

  const exportExcel = async () => {
    const { downloadXlsx } = await import("./xlsx.js");
    const o = typeof exportable === "object" ? exportable : {};
    const heads = [...result.columns.flatMap((c) => measures.map((m) => [...c.map(name), ...(many ? [measureName(m)] : [])].join(" - "))), ...(totals || !depth ? measures.map((m) => (depth ? [M.group.total, ...(many ? [measureName(m)] : [])].join(" - ") : measureName(m))) : [])];
    const rows: XlsxCell[][] = [], levels = arr(now.rows);
    (function walk(list: PivotNode<T>[]) { for (const n of list) { rows.push([...levels.map((_, i) => (i < n.path.length ? name(n.path[i]) : "")), ...cells(n.cells)]); walk(n.children); } })(result.nodes);
    if (totals) rows.push([M.group.total, ...levels.slice(1).map(() => ""), ...cells(result.total)]);
    downloadXlsx(o.fileName ?? "kashi-pivot", [...levels.map((k) => field(k)?.label ?? k), ...heads], rows, { sheetName: o.sheetName });
  };

  const change = (patch: Partial<PivotLayout<T>>) => {
    const next = { ...now, ...patch };
    if (!layout) setInner(next);
    setFlipped(new Set());
    onLayoutChange?.(next);
  };
  const first = measures[0];
  const pick = (label: string, value: string, options: { value: string; label: string }[], set: (v: string) => void) => (
    <label className="k-pivot__pick"><span>{label}</span>
      <span className="k-select k-select--sm"><select className="k-select__control" value={value} onChange={(e) => set(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></span>
    </label>
  );
  const none = { value: "", label: M.pivot.none }, opt = (f: PivotColumn<T>) => ({ value: f.key, label: f.label });
  const [r1 = "", r2 = ""] = arr(now.rows), c1 = arr(now.columns)[0] ?? "";

  return (
    <div className={cx("k-pivot", className)}>
      {configurable && (
        <div className="k-pivot__layout" role="group" aria-label={M.pivot.layout}>
          {/* فیلدی که جای دیگری هست با انتخاب دوباره، از آنجا برداشته می‌شود */}
          {pick(M.pivot.rows, r1, dims.map(opt), (v) => change({ rows: [v, ...(r2 && r2 !== v ? [r2] : [])], columns: c1 === v ? [] : now.columns }))}
          {pick(M.pivot.rows2, r2, [none, ...dims.filter((f) => f.key !== r1).map(opt)], (v) => change({ rows: v ? [r1, v] : [r1], columns: c1 === v ? [] : now.columns }))}
          {pick(M.pivot.columns, c1, [none, ...dims.filter((f) => f.key !== r1).map(opt)], (v) => change({ columns: v ? [v] : [], rows: r2 === v ? [r1] : now.rows }))}
          {first && nums.length > 1 && pick(M.pivot.value, first.key, nums.map(opt), (v) => change({ values: [{ key: v, aggregate: first.aggregate }] }))}
          {first && pick(M.pivot.aggregate, first.aggregate ?? "sum", AGGREGATES.map((a) => ({ value: a, label: M.pivot.aggregates[a] })), (v) => change({ values: [{ key: first.key, aggregate: v as PivotAggregate }] }))}
        </div>
      )}
      <div className={cx("k-table-wrap", maxHeight && "k-table-wrap--sticky")} role="region" aria-labelledby={`${id}-c`} tabIndex={0} style={maxHeight ? { maxBlockSize: maxHeight } : undefined}>
        <table className="k-table k-table--compact k-table--pinned k-pivot__table">
          <caption id={`${id}-c`} className={hideCaption && !exportable && !parents.length ? "k-sr-only" : undefined}>
            <span className={hideCaption ? "k-sr-only" : "k-table__caption-title"}>{caption}</span>
            <span className="k-pivot__tools">
              {parents.length > 0 && <button type="button" className="k-btn k-btn--tertiary k-btn--sm" onClick={() => setFlipped(allOpen === defaultExpanded ? new Set(parents.map(keyOf)) : new Set())}>{allOpen ? M.group.collapseAll : M.group.expandAll}</button>}
              {exportable && <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={exportExcel}>{M.table.exportExcel}</button>}
            </span>
          </caption>
          <thead>
            {Array.from({ length: headRows }, (_, level) => (
              <tr key={level}>
                {level === 0 && <th scope="col" rowSpan={headRows} className="k-table__pin k-table__pin--edge-start k-pivot__corner">{corner}</th>}
                {level < depth
                  ? groups(level).map((g, i) => <th key={i} scope={g.span > 1 ? "colgroup" : "col"} colSpan={g.span} className="k-table__num">{g.label}</th>)
                  : [...result.columns, ...(depth ? [] : [[]])].flatMap((_, c) => measures.map((m, i) => <th key={`${c}-${i}`} scope="col" className="k-table__num">{measureName(m)}</th>))}
                {depth > 0 && totals && level === 0 && <th scope={many ? "colgroup" : "col"} colSpan={measures.length} rowSpan={depth} className="k-table__num k-pivot__total">{M.group.total}</th>}
                {depth > 0 && totals && level === depth && measures.map((m, i) => <th key={`t${i}`} scope="col" className="k-table__num k-pivot__total">{measureName(m)}</th>)}
              </tr>
            ))}
          </thead>
          <tbody>
            {!flat.length && <tr className="k-table__empty"><td colSpan={width + 1}><p className="k-pivot__empty">{M.pivot.empty}</p></td></tr>}
            {flat.map((node) => {
              const open = isOpen(node), kids = node.children.length > 0;
              return (
                <tr key={keyOf(node)} data-level={node.level} data-group={kids ? "" : undefined}>
                  <th scope="row" className="k-table__pin k-table__pin--edge-start k-pivot__name" style={{ "--_level": node.level - 1 } as CSSProperties}>
                    {kids ? <button type="button" className="k-group-toggle" aria-expanded={open} onClick={() => toggle(node)}><Chevron />{name(node.label)}</button> : <span className="k-pivot__leaf">{name(node.label)}</span>}
                  </th>
                  {cells(node.cells).map((v, i) => <td key={i} className={cx("k-table__num", isTotal(i) && "k-pivot__total")}>{show(v, i)}</td>)}
                </tr>
              );
            })}
          </tbody>
          {totals && flat.length > 0 && (
            <tfoot><tr><th scope="row" className="k-table__pin k-table__pin--edge-start">{M.group.total}</th>{cells(result.total).map((v, i) => <td key={i} className={cx("k-table__num", isTotal(i) && "k-pivot__total")}>{show(v, i)}</td>)}</tr></tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
