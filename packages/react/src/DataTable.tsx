"use client";

import { arr } from "./utils.js";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { aggregate, formatNumber, groupRows, parseNumber, type PivotAggregate, type PivotField } from "@kashi-ui/persian";
import type { XlsxCell } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faGroup, faTable } from "@kashi-ui/persian";

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** محتوای خانه؛ پیش‌فرض row[key] */
  render?: (row: T) => ReactNode;
  /** مقدار برای مرتب‌سازی؛ پیش‌فرض row[key] */
  sortValue?: (row: T) => string | number;
  sortable?: boolean;
  /** عدد و مبلغ: چپ‌چین در RTL با ارقام هم‌عرض */
  numeric?: boolean;
  /** چینش خانه‌ها؛ numeric خودکار «end» است */
  align?: "start" | "center" | "end";
  width?: string;
  /** پنهان کردن ستون در صفحه‌های باریک */
  hideBelow?: "sm" | "md";
  /** کلاس خانه‌های این ستون */
  className?: string;
  /** ستون ثابت هنگام اسکرول افقی: «start» (کنار شروع جدول) یا «end» */
  pin?: "start" | "end";
  /** ویرایش داخل خانه (با onCellEdit در جدول)؛ تابع برای ردیف‌به‌ردیف */
  editable?: boolean | ((row: T) => boolean);
  /** نوع ویرایشگر @default "text" (برای ستون numeric «number») */
  editType?: "text" | "number";
  /** مقدار این ستون در خروجی اکسل؛ پیش‌فرض row[key] (تاریخ شمسی می‌شود) */
  exportValue?: (row: T) => XlsxCell;
  /** سرستون در اکسل وقتی header متن ساده نیست */
  exportHeader?: string;
  /** جمع این ستون در ردیف هر گروه (با groupBy): «sum»، «avg»… یا تابعی که خودش محتوا را می‌سازد */
  aggregate?: PivotAggregate | ((rows: T[]) => ReactNode);
}

export type SortState = { key: string; direction: "ascending" | "descending" } | null;

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  /** عنوان جدول (caption)؛ برای صفحه‌خوان ضروری است */
  caption: ReactNode;
  description?: ReactNode;
  /** پنهان کردن عنوان از دید (صفحه‌خوان همچنان می‌خواند) */
  hideCaption?: boolean;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  sort?: SortState;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** وقتی ردیفی نیست */
  empty?: ReactNode;
  compact?: boolean;
  /** ردیف‌های راه‌راه */
  striped?: boolean;
  /** سرستون هنگام اسکرول ثابت بماند؛ با maxHeight */
  stickyHeader?: boolean;
  /** بیشترین ارتفاع جدول (مثل "24rem")؛ بیشتر از آن اسکرول می‌خورد */
  maxHeight?: string;
  /** نمایش ردیف‌های اسکلت به‌جای داده */
  loading?: boolean | number;
  /** کلیک روی ردیف؛ برای ناوبری بهتر است در یک خانه لینک واقعی هم بگذارید */
  onRowClick?: (row: T) => void;
  /** محتوای پایین جدول، مثل صفحه‌بندی */
  footer?: ReactNode;
  /**
   * اسکرول مجازی برای هزاران ردیف: فقط ردیف‌های دیده‌شده ساخته می‌شوند.
   * ارتفاع از maxHeight (پیش‌فرض 28rem)؛ ردیف‌ها باید هم‌قد باشند. rowHeight تخمین اولیه است و بعد اندازه‌گیری می‌شود.
   */
  virtual?: boolean | { rowHeight?: number; overscan?: number };
  /** گروه‌بندی ردیف‌ها بر اساس یک ستون، یا { key, value, order } برای گروه دلخواه (مثل ماه شمسی تاریخ). گروه‌ها باز و بسته می‌شوند. */
  groupBy?: string | PivotField<T> | null;
  /** گروه‌ها از اول باز باشند @default true */
  defaultGroupsOpen?: boolean;
  /** نوشتهٔ هر گروه؛ پیش‌فرض مقدار گروه */
  renderGroup?: (value: string, rows: T[]) => ReactNode;
  /** ویرایش یک خانه ثبت شد (Enter یا خروج از خانه) */
  onCellEdit?: (row: T, key: string, value: string | number) => void;
  /** دکمهٔ «خروجی اکسل» کنار عنوان: xlsx راست‌به‌چپ با تاریخ شمسی، به ترتیب مرتب‌سازی فعلی */
  exportable?: boolean | { fileName?: string; sheetName?: string };
  labels?: { selectAll?: string; selectRow?: (row: T) => string; loading?: string };
  classNames?: { root?: string; table?: string; row?: string; cell?: string; header?: string; footer?: string };
  className?: string;
}

/** یک ردیف دیدنی: ردیف داده، یا سر یک گروه */
type Entry<T> = { row: T; group?: undefined; rows?: undefined } | { group: string; rows: T[]; row?: undefined };

const empty = (v: unknown) => v == null || v === "" || (typeof v === "number" && Number.isNaN(v));

/**
 * مقایسهٔ دو خانه برای مرتب‌سازی: تاریخ با زمانش، عدد با عدد، متن با ترتیب فارسی و ارقام به‌صورت عدد
 * («ردیف ۲» پیش از «ردیف ۱۰»)؛ خانهٔ خالی در هر دو جهت آخر می‌آید.
 */
function compareCells(x: unknown, y: unknown, dir: 1 | -1 = 1): number {
  if (empty(x) || empty(y)) return empty(x) ? (empty(y) ? 0 : 1) : -1;
  const a = x instanceof Date ? x.getTime() : x;
  const b = y instanceof Date ? y.getTime() : y;
  if (typeof a === "number" && typeof b === "number") return (a - b) * dir;
  return String(a).localeCompare(String(b), "fa", { numeric: true }) * dir;
}

/** جدول داده با مرتب‌سازی (aria-sort)، انتخاب ردیف‌ها و حالت خالی */
export function DataTable<T extends Record<string, unknown>>({
  columns: columnsProp, rows: rowsProp, getRowId, caption, description, hideCaption, selectable, selected, onSelectedChange,
  sort, defaultSort = null, onSortChange, empty, compact, striped, stickyHeader, maxHeight, loading, onRowClick, footer, virtual,
  groupBy, defaultGroupsOpen = true, renderGroup, onCellEdit, exportable, labels = {}, classNames = {}, className,
}: DataTableProps<T>) {
  const columns = arr(columnsProp);
  const rows = arr(rowsProp);
  const id = useId();
  const [innerSort, setInnerSort] = useState<SortState>(defaultSort);
  const [innerSel, setInnerSel] = useState<string[]>([]);
  const activeSort = sort !== undefined ? sort : innerSort;
  const sel = selected ?? innerSel;
  const allRef = useRef<HTMLInputElement>(null);

  const sorted = useMemo(() => {
    if (!activeSort) return rows;
    const col = columns.find((c) => c.key === activeSort.key);
    const val = (r: T) => (col?.sortValue ? col.sortValue(r) : (r[activeSort.key] as unknown));
    const dir = activeSort.direction === "ascending" ? 1 : -1;
    return [...rows].sort((a, b) => compareCells(val(a), val(b), dir));
  }, [rows, activeSort, columns]);

  // ---- گروه‌بندی: ردیف‌های گروه و داده یک فهرست صاف می‌شوند تا اسکرول مجازی هم با آن کار کند
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(() => new Set());
  const groups = useMemo(() => (groupBy ? groupRows(sorted, groupBy) : null), [sorted, groupBy]);
  const isOpen = (key: string) => flipped.has(key) !== defaultGroupsOpen;
  const entries = useMemo<Entry<T>[]>(
    () => (groups ? groups.flatMap((g): Entry<T>[] => [{ group: g.key, rows: g.rows }, ...(isOpen(g.key) ? g.rows.map((row) => ({ row })) : [])]) : sorted.map((row) => ({ row }))),
    [groups, sorted, flipped, defaultGroupsOpen],
  );

  const setSort = (key: string) => {
    const next: SortState =
      activeSort?.key === key && activeSort.direction === "ascending" ? { key, direction: "descending" } : { key, direction: "ascending" };
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };
  const setSel = (ids: string[]) => {
    if (selected === undefined) setInnerSel(ids);
    onSelectedChange?.(ids);
  };

  const ids = rows.map(getRowId);
  const all = ids.length > 0 && ids.every((x) => sel.includes(x));
  const some = !all && ids.some((x) => sel.includes(x));
  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = some;
  }, [some]);

  const M = useMessages({ common: faCommon, table: faTable, group: faGroup });
  const { digits, n } = useKashiLocale();
  const { selectAll = M.table.selectAll, selectRow = () => M.table.selectRow, loading: loadingLabel = M.common.loading } = labels;
  const loadingRows = loading === true ? 5 : typeof loading === "number" ? loading : 0;
  const cellCls = (c: Column<T>) =>
    cx(c.numeric && "k-table__num", c.align && !c.numeric && `k-table__align-${c.align}`, c.hideBelow && `k-table__hide-${c.hideBelow}`, c.className, classNames.cell) || undefined;
  const colCount = columns.length + (selectable ? 1 : 0);

  // ---- ستون‌های ثابت: جای هر ستون از پهنای واقعی ستون‌های پیش از آن
  const heads = useRef(new Map<string, HTMLTableCellElement | null>());
  const checkHead = useRef<HTMLTableCellElement>(null);
  const hasPin = columns.some((c) => c.pin);
  const pinStart = columns.some((c) => c.pin === "start");
  const [pinOff, setPinOff] = useState<Record<string, number>>({});
  const measurePins = useCallback(() => {
    if (!hasPin) return;
    const next: Record<string, number> = {};
    let acc = selectable && pinStart ? (checkHead.current?.offsetWidth ?? 0) : 0;
    for (const c of columns) if (c.pin === "start") { next[c.key] = acc; acc += heads.current.get(c.key)?.offsetWidth ?? 0; }
    acc = 0;
    for (const c of [...columns].reverse()) if (c.pin === "end") { next[c.key] = acc; acc += heads.current.get(c.key)?.offsetWidth ?? 0; }
    setPinOff((old) => (Object.keys(next).every((k) => old[k] === next[k]) && Object.keys(old).length === Object.keys(next).length ? old : next));
  }, [hasPin, pinStart, selectable, columns]);
  const lastStart = [...columns].reverse().find((c) => c.pin === "start")?.key;
  const firstEnd = columns.find((c) => c.pin === "end")?.key;
  const pinStyle = (c: Column<T>) => (c.pin ? { [c.pin === "start" ? "insetInlineStart" : "insetInlineEnd"]: pinOff[c.key] ?? 0 } : undefined);
  const pinCls = (c: Column<T>) => c.pin && cx("k-table__pin", (c.key === lastStart || c.key === firstEnd) && `k-table__pin--edge-${c.pin}`);

  // ---- ویرایش داخل خانه
  const [editing, setEditing] = useState<{ row: string; key: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [live, setLive] = useState("");
  const refocus = useRef<string | null>(null);
  const cellRefs = useRef(new Map<string, HTMLDivElement | null>());
  const canEdit = (c: Column<T>, r: T) => !!onCellEdit && (typeof c.editable === "function" ? c.editable(r) : !!c.editable);
  const startEdit = (rid: string, c: Column<T>, r: T) => {
    const v = c.sortValue ? c.sortValue(r) : r[c.key];
    setDraft(v == null ? "" : String(v));
    setEditing({ row: rid, key: c.key });
  };
  const finishEdit = (r: T, c: Column<T>, save: boolean, focus = true) => {
    if (!editing) return;
    // با کلیک روی جای دیگر، فوکوس همان‌جا بماند و به خانه برنگردد
    if (focus) refocus.current = `${editing.row}:${editing.key}`;
    setEditing(null);
    if (!save) return;
    const type = c.editType ?? (c.numeric ? "number" : "text");
    // «۱٬۲۵۰٫۵» و «-۳» عدد می‌شوند؛ متنی که جز رقم و جداکننده چیزی دارد همان متن می‌ماند
    const n = type === "number" && /^(?!.*\/.*\/)\s*[-−]?[\s\d۰-۹٠-٩٬,٫./]+$/.test(draft) ? parseNumber(draft) : null;
    const value = n !== null && Number.isFinite(n) ? n : type === "number" ? draft.trim() : draft;
    onCellEdit?.(r, c.key, value);
    setLive(M.table.saved);
  };
  useEffect(() => {
    if (!editing && refocus.current) { cellRefs.current.get(refocus.current)?.focus(); refocus.current = null; }
  }, [editing]);
  const hintId = `${id}-edit-hint`;

  const exportExcel = async () => {
    const { downloadXlsx } = await import("./xlsx.js");
    const opts = typeof exportable === "object" ? exportable : {};
    const header = columns.map((c) => c.exportHeader ?? (typeof c.header === "string" || typeof c.header === "number" ? String(c.header) : c.key));
    const data = sorted.map((r) => columns.map((c) => {
      const v = c.exportValue ? c.exportValue(r) : r[c.key];
      return v == null || typeof v === "string" || typeof v === "number" || typeof v === "boolean" || v instanceof Date ? (v as XlsxCell) : String(v);
    }));
    downloadXlsx(opts.fileName ?? "kashi-table", header, data, { sheetName: opts.sheetName });
  };

  // ---- اسکرول مجازی
  const vOpts = virtual ? (typeof virtual === "object" ? virtual : {}) : null;
  const wrap = useRef<HTMLDivElement>(null);
  const [rowH, setRowH] = useState(vOpts?.rowHeight ?? (compact ? 41 : 53));
  const [view, setView] = useState({ top: 0, height: 0, head: 0 });
  const overscan = vOpts?.overscan ?? 6;
  useEffect(() => {
    const w = wrap.current;
    if (!vOpts || !w) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      setView({ top: w.scrollTop, height: w.clientHeight, head: w.querySelector("thead")?.offsetHeight ?? 0 });
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    w.addEventListener("scroll", on, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(on) : null;
    ro?.observe(w);
    return () => { w.removeEventListener("scroll", on); ro?.disconnect(); cancelAnimationFrame(frame); };
  }, [!!vOpts]);
  const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
  useIso(() => { measurePins(); });
  useEffect(() => {
    const t = wrap.current?.querySelector("table");
    if (!hasPin || !t || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measurePins());
    ro.observe(t);
    return () => ro.disconnect();
  }, [hasPin, measurePins]);
  useIso(() => {
    // ارتفاع واقعی ردیف را از اولین ردیف ساخته‌شده بخوان
    if (!vOpts || vOpts.rowHeight) return;
    const tr = wrap.current?.querySelector<HTMLElement>("tbody tr[data-row]");
    if (tr && Math.abs(tr.offsetHeight - rowH) > 0.5) setRowH(tr.offsetHeight);
  });
  const win = vOpts && entries.length > 0
    ? (() => {
        const first = Math.max(0, Math.floor((view.top - view.head) / rowH) - overscan);
        const count = Math.ceil((view.height || 600) / rowH) + overscan * 2;
        const last = Math.min(entries.length, first + count);
        return { first, last, before: first * rowH, after: (entries.length - last) * rowH };
      })()
    : null;
  const visible = win ? entries.slice(win.first, win.last) : entries;
  const groupCell = (c: Column<T>, list: T[]) => {
    if (!c.aggregate) return null;
    if (typeof c.aggregate === "function") return c.aggregate(list);
    const v = aggregate(list, c.aggregate, (r) => (c.sortValue ? c.sortValue(r) : r[c.key]));
    return v === null ? null : formatNumber(Number.isInteger(v) ? v : Number(v.toFixed(2)), { digits });
  };
  const spacer = (h: number, key: string) => h > 0 && <tr key={key} className="k-table__spacer" aria-hidden="true"><td colSpan={colCount} style={{ blockSize: h, padding: 0, border: 0 }} /></tr>;

  return (
    <div
      ref={wrap}
      className={cx("k-table-wrap", (stickyHeader || vOpts) && "k-table-wrap--sticky", vOpts && "k-table-wrap--virtual", className, classNames.root)}
      role="region"
      aria-labelledby={`${id}-caption`}
      aria-busy={loadingRows > 0 || undefined}
      tabIndex={0}
      style={maxHeight || vOpts ? { maxBlockSize: maxHeight ?? "28rem" } : undefined}
    >
      <table
        className={cx("k-table", hasPin && "k-table--pinned", compact && "k-table--compact", striped && "k-table--striped", onRowClick && "k-table--clickable", classNames.table)}
        aria-rowcount={vOpts ? entries.length + 1 : undefined}
      >
        <caption id={`${id}-caption`} className={hideCaption ? "k-sr-only" : undefined}>
          <span className="k-table__caption-title">{caption}</span>
          {exportable && (
            <button type="button" className="k-btn k-btn--secondary k-btn--sm k-table__export" onClick={exportExcel}>
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 13.5V16h12v-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {M.table.exportExcel}
            </button>
          )}
          {description && <span className="k-table__caption-desc">{description}</span>}
        </caption>
        <thead>
          <tr aria-rowindex={vOpts ? 1 : undefined}>
            {selectable && (
              <th scope="col" ref={checkHead} className={cx("k-table__check", pinStart && "k-table__pin")} style={pinStart ? { insetInlineStart: 0 } : undefined}>
                <input ref={allRef} type="checkbox" className="k-checkbox" aria-label={selectAll} checked={all} onChange={() => setSel(all ? sel.filter((x) => !ids.includes(x)) : [...new Set([...sel, ...ids])])} />
              </th>
            )}
            {columns.map((c) => {
              const s = activeSort && activeSort.key === c.key ? activeSort.direction : undefined;
              return (
                <th key={c.key} ref={(el) => { heads.current.set(c.key, el); }} scope="col" aria-sort={c.sortable ? (s ?? "none") : undefined} className={cx(cellCls(c), pinCls(c), classNames.header) || undefined} style={c.width || c.pin ? { inlineSize: c.width, ...pinStyle(c) } : undefined}>
                  {c.sortable ? <button type="button" className="k-table__sort" onClick={() => setSort(c.key)}>{c.header}</button> : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loadingRows > 0 ? (
            Array.from({ length: loadingRows }, (_, i) => (
              <tr key={`sk-${i}`} aria-hidden="true">
                {selectable && <td className="k-table__check"><span className="k-skeleton" style={{ inlineSize: "1.125rem", blockSize: "1.125rem" }} /></td>}
                {columns.map((c) => (
                  <td key={c.key} className={cellCls(c)}><span className="k-skeleton" style={{ inlineSize: `${50 + ((i * 17 + c.key.length * 11) % 40)}%` }} /></td>
                ))}
              </tr>
            ))
          ) : sorted.length === 0 ? (
            <tr className="k-table__empty"><td colSpan={colCount}>{
              // متن ساده همان فاصله و ترازِ پیام پیش‌فرض را می‌گیرد؛ EmptyState یا عنصر دیگر خودش فاصله دارد
              empty == null || typeof empty === "string" || typeof empty === "number"
                // eslint-disable-next-line kashi/prefer-tokens -- فاصلهٔ ثابت عمدی است و نباید با تراکم (density) عوض شود
                ? <p style={{ padding: "2rem", margin: 0, textAlign: "center" }}>{empty ?? M.table.empty}</p>
                : empty
            }</td></tr>
          ) : (
            <>
            {win && spacer(win.before, "sp-top")}
            {visible.map((entry, vi) => {
              const index = (win?.first ?? 0) + vi;
              if (entry.rows) {
                const { group, rows: list } = entry, open = isOpen(group), text = group || M.group.empty;
                const gids = selectable ? list.map(getRowId) : [], picked = gids.filter((x) => sel.includes(x)).length;
                return (
                  <tr key={`group:${group}`} data-row={vOpts ? "" : undefined} aria-rowindex={vOpts ? index + 2 : undefined} className="k-table__group">
                    {selectable && (
                      <td className={cx("k-table__check", pinStart && "k-table__pin")} style={pinStart ? { insetInlineStart: 0 } : undefined}>
                        <input type="checkbox" className="k-checkbox" aria-label={M.table.selectNamed(text)} checked={picked > 0 && picked === gids.length}
                          ref={(el) => { if (el) el.indeterminate = picked > 0 && picked < gids.length; }}
                          onChange={() => setSel(picked === gids.length ? sel.filter((x) => !gids.includes(x)) : [...new Set([...sel, ...gids])])} />
                      </td>
                    )}
                    {columns.map((c, ci) => (ci === 0 ? (
                      <th key={c.key} scope="row" className={cx("k-table__group-name", pinCls(c))} style={pinStyle(c)}>
                        <button type="button" className="k-group-toggle" aria-expanded={open} onClick={() => setFlipped((old) => { const next = new Set(old); if (!next.delete(group)) next.add(group); return next; })}>
                          <svg className="k-group-toggle__icon" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>
                          {renderGroup ? renderGroup(group, list) : text}
                          <span className="k-table__group-count">{M.group.count(n(list.length))}</span>
                        </button>
                      </th>
                    ) : <td key={c.key} className={cx(cellCls(c), pinCls(c)) || undefined} style={pinStyle(c)}>{groupCell(c, list)}</td>))}
                  </tr>
                );
              }
              const r = entry.row;
              const rid = getRowId(r);
              const on = sel.includes(rid);
              return (
                <tr
                  key={rid}
                  data-row={vOpts ? "" : undefined}
                  aria-rowindex={vOpts ? index + 2 : undefined}
                  className={cx(striped && vOpts && index % 2 === 1 && "k-table__row--odd", classNames.row) || undefined}
                  aria-selected={selectable ? on : undefined}
                  onClick={onRowClick ? (e) => {
                    // کلیک روی چک‌باکس، دکمه یا لینک داخل ردیف را ردیف نگیرد
                    if ((e.target as HTMLElement).closest("a, button, input, label, select, textarea, [role=button]")) return;
                    onRowClick(r);
                  } : undefined}
                >
                  {selectable && (
                    <td className={cx("k-table__check", pinStart && "k-table__pin")} style={pinStart ? { insetInlineStart: 0 } : undefined}>
                      <input type="checkbox" className="k-checkbox" aria-label={selectRow(r)} checked={on} onChange={() => setSel(on ? sel.filter((x) => x !== rid) : [...sel, rid])} />
                    </td>
                  )}
                  {columns.map((c) => {
                    const content = c.render ? c.render(r) : Number.isNaN(r[c.key]) ? null : (r[c.key] as ReactNode);
                    const editHere = canEdit(c, r);
                    const isEditing = editing !== null && editing.row === rid && editing.key === c.key;
                    const ck = `${rid}:${c.key}`;
                    return (
                      <td key={c.key} className={cx(cellCls(c), pinCls(c), editHere && "k-table__cell--editable") || undefined} style={pinStyle(c)}>
                        {isEditing ? (
                          <input
                            className="k-input k-table__editor"
                            autoFocus
                            dir={c.numeric ? "ltr" : undefined}
                            inputMode={(c.editType ?? (c.numeric ? "number" : "text")) === "number" ? "decimal" : undefined}
                            aria-label={M.table.edit(typeof c.header === "string" ? c.header : c.key, String(r[columns[0].key] ?? rid))}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onFocus={(e) => e.currentTarget.select()}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") { e.preventDefault(); finishEdit(r, c, true); }
                              else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finishEdit(r, c, false); }
                            }}
                            onBlur={() => finishEdit(r, c, true, false)}
                          />
                        ) : editHere ? (
                          <div
                            ref={(el) => { cellRefs.current.set(ck, el); }}
                            className="k-table__editable"
                            role="button"
                            tabIndex={0}
                            aria-describedby={hintId}
                            onDoubleClick={() => startEdit(rid, c, r)}
                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); startEdit(rid, c, r); } }}
                          >
                            {content}
                          </div>
                        ) : content}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {win && spacer(win.after, "sp-bottom")}
            </>
          )}
        </tbody>
      </table>
      {loadingRows > 0 && <span className="k-sr-only" role="status">{loadingLabel}</span>}
      {onCellEdit && <span className="k-sr-only" id={hintId}>{M.table.editHint}</span>}
      {onCellEdit && <span className="k-sr-only" aria-live="polite">{live}</span>}
      {footer && <div className={cx("k-table__footer", classNames.footer)}>{footer}</div>}
    </div>
  );
}
