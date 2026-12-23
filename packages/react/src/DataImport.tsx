"use client";

import { useEffect, useId, useMemo, useRef, useState, type ClipboardEvent, type DragEvent, type ReactNode } from "react";
import {
  checkImportRows, faCommon, faDataImport, faInvalid, formatNumber, guessImportColumns, importErrorText, importSamples, importText, parseCsv,
  pickImportCells, readSheet, SheetError, splitSheet, type ImportField, type ImportValue, type Sheet, type XlsxCell,
} from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { Alert } from "./Alert.js";
import { Button } from "./Button.js";
import { Pagination } from "./Pagination.js";
import { Stepper } from "./Stepper.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { arr } from "./utils.js";

export interface DataImportProps {
  /** ستون‌هایی که برنامهٔ شما می‌خواهد */
  fields: ImportField[];
  /**
   * ثبت ردیف‌های درست، با مقدارهای پاک‌شده (موبایل ۰۹…، شبا IR…، تاریخ Date، عدد number).
   * اگر Promise بدهد تا پایانش «در حال ثبت» دیده می‌شود و خطایش پیام شکست می‌دهد.
   */
  onImport: (rows: Record<string, ImportValue>[]) => void | Promise<void>;
  /** ردیف‌های خطادار کنار گذاشته شوند؛ با false تا خطا هست ثبت نمی‌شود @default true */
  skipInvalid?: boolean;
  /** دکمهٔ «دانلود فایل نمونه» با سرستون‌های درست @default true */
  template?: boolean;
  /** نام فایل نمونه و فایل خطاها، بدون پسوند @default "kashi-import" */
  fileName?: string;
  /** تعداد ردیف در هر صفحهٔ بررسی @default 20 */
  pageSize?: number;
  /** فایل بزرگ‌تر از این پذیرفته نمی‌شود، به بایت @default 20 مگابایت */
  maxSize?: number;
  /** نام این بخش برای صفحه‌خوان @default "ورود داده از فایل" */
  label?: string;
  className?: string;
}

interface Row { id: number; cells: Record<string, XlsxCell> }

const UploadIcon = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11.5 2.5H5.5A1.5 1.5 0 0 0 4 4v12a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 16 16V7zM11.5 2.5V7H16M7 10.5h6M7 13.5h6M10 10.5v3" /></svg>;
const Trash = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.6 9.6a1.5 1.5 0 0 0 1.5 1.4h4.8a1.5 1.5 0 0 0 1.5-1.4l.6-9.6" /></svg>;

/** خانهٔ ویرایش: تا وقتی کاربر می‌نویسد متن دست‌نخورده می‌ماند و با مکث، Enter یا خروج بررسی می‌شود */
function Cell({ field, raw, label, error, errorId, onChange }: { field: ImportField; raw: XlsxCell; label: string; error?: string; errorId: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const text = draft ?? importText(raw);
  const save = (v: string | null) => { clearTimeout(timer.current); if (v !== null && v !== importText(raw)) onChange(v); };
  const aria = { "aria-label": label, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errorId : undefined, "aria-required": field.required || undefined } as const;
  if (field.type === "select") {
    const options = (field.options ?? []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
    const now = options.find((o) => o.value === text || o.label === text);
    return (
      <span className="k-select k-select--sm k-import__cell">
        <select className="k-select__control" {...aria} value={now?.value ?? text} onChange={(e) => onChange(e.target.value)}>
          {!now && <option value={text}>{text}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </span>
    );
  }
  return (
    <input
      className="k-input k-input--sm k-import__cell"
      {...aria}
      dir={!field.type || field.type === "text" ? "auto" : "ltr"}
      inputMode={field.type && !["text", "email", "iban", "date"].includes(field.type) ? "decimal" : undefined}
      value={text}
      onChange={(e) => { const v = e.target.value; setDraft(v); clearTimeout(timer.current); timer.current = setTimeout(() => save(v), 300); }}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(draft); } }}
      onBlur={() => { save(draft); setDraft(null); }}
    />
  );
}

/**
 * ورود داده از اکسل یا CSV در سه گام: فایل، وصل کردن ستون‌ها، و بررسی. کد ملی، شبا، موبایل و تاریخ شمسی همان‌جا سنجیده می‌شوند
 * و کاربر خطا را در همان خانه درست می‌کند. فایل در مرورگر خوانده می‌شود و به جایی فرستاده نمی‌شود.
 */
export function DataImport({ fields: fieldsProp, onImport, skipInvalid = true, template = true, fileName = "kashi-import", pageSize = 20, maxSize = 20 * 1024 * 1024, label, className }: DataImportProps) {
  const fields = arr(fieldsProp);
  const M = useMessages({ common: faCommon, dataImport: faDataImport, invalid: faInvalid });
  const T = M.dataImport;
  const { n, digits } = useKashiLocale();
  const num = (v: number) => formatNumber(v, { digits });
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const file = useRef<{ name: string; blob: Blob | null }>({ name: "", blob: null });
  const job = useRef(0);

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [header, setHeader] = useState(true);
  const [mapping, setMapping] = useState<Record<string, number>>({});
  const [rows, setRows] = useState<Row[]>([]);
  /** ردیف‌هایی که هنگام روشن شدن فیلتر خطا داشتند؛ ردیف درست‌شده تا عوض شدن فیلتر سر جایش می‌ماند */
  const [filter, setFilter] = useState<Set<number> | null>(null);
  const [page, setPage] = useState(1);
  const [saved, setSaved] = useState(0);

  const { headers, body } = useMemo(() => splitSheet(sheet?.rows ?? [], header), [sheet, header]);
  const checked = useMemo(() => checkImportRows(fields, rows.map((r) => r.cells)), [fields, rows]);
  const isBad = (i: number) => Object.keys(checked[i].errors).length > 0;
  const good = checked.filter((_, i) => !isBad(i));
  const bad = rows.length - good.length;

  // گام تازه: فوکوس به ابتدای همان بخش می‌رود، نه به اول صفحه
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) root.current?.querySelector<HTMLElement>("[data-step]")?.focus({ preventScroll: true });
    moved.current = false;
  }, [step]);
  const go = (s: 0 | 1 | 2 | 3) => { moved.current = true; setProblem(""); setStep(s); };

  const accept = (s: Sheet, head = true) => {
    setSheet(s);
    setHeader(head);
    setMapping(guessImportColumns(splitSheet(s.rows, head).headers, fields));
    go(1);
  };
  const load = async (name: string, blob: Blob, which?: string) => {
    const mine = ++job.current;
    setBusy(true);
    setProblem("");
    try {
      if (blob.size > maxSize) throw new SheetError("too-big");
      const s = await readSheet(blob, { sheet: which });
      if (mine !== job.current) return;
      file.current = { name, blob };
      accept(s);
    } catch (e) {
      if (mine === job.current) setProblem(T.fileErrors[e instanceof SheetError ? e.code : "format"]);
    } finally {
      if (mine === job.current) setBusy(false);
    }
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) void load(f.name, f);
  };
  const onPaste = (e: ClipboardEvent) => {
    if (step !== 0) return;
    const f = e.clipboardData.files[0], text = e.clipboardData.getData("text/plain");
    if (!text.trim()) { if (f) { e.preventDefault(); void load(f.name, f); } return; }
    // ردیف‌های کپی‌شده از اکسل با Tab جدا می‌شوند
    if (!/[\t\n]/.test(text.trim())) return;
    e.preventDefault();
    file.current = { name: "", blob: null };
    accept({ sheets: [], sheet: "", rows: parseCsv(text, "\t").filter((r) => r.some((c) => c.trim())) });
  };

  const missing = fields.filter((f) => f.required && !(mapping[f.key] >= 0));
  const review = () => {
    const next = pickImportCells(body, fields, mapping).map((cells, i) => ({ id: i, cells }));
    const errs = checkImportRows(fields, next.map((r) => r.cells));
    const wrong = next.filter((_, i) => Object.keys(errs[i].errors).length);
    setRows(next);
    setFilter(wrong.length ? new Set(wrong.map((r) => r.id)) : null);
    setPage(1);
    go(2);
  };
  const save = async () => {
    setBusy(true);
    setProblem("");
    try {
      await onImport(good.map((r) => r.values));
      setSaved(good.length);
      go(3);
    } catch { setProblem(T.failed); } finally { setBusy(false); }
  };
  const errorText = (i: number, f: ImportField) => {
    const e = checked[i].errors[f.key];
    return e && importErrorText(e, f, { dataImport: T, invalid: M.invalid, list: M.common.list }, num, (k) => n(rows[k].id + 1));
  };
  const download = async (name: string, head: string[], data: XlsxCell[][]) => {
    const { downloadXlsx } = await import("./xlsx.js");
    downloadXlsx(name, head, data);
  };
  const downloadErrors = () => download(`${fileName}-errors`, [...fields.map((f) => f.label), T.errorColumn],
    rows.flatMap((r, i) => (isBad(i) ? [[...fields.map((f) => r.cells[f.key]), fields.map((f) => { const e = errorText(i, f); return e && `${f.label}: ${e}`; }).filter(Boolean).join(" ")]] : [])));

  const shown = rows.map((r, i) => ({ r, i })).filter(({ r }) => !filter || filter.has(r.id));
  const pages = Math.max(1, Math.ceil(shown.length / pageSize)), at = Math.min(page, pages);
  const columnName = (c: number) => (headers[c] != null && importText(headers[c]) ? importText(headers[c]) : T.columnN(n(c + 1)));

  let view: ReactNode;
  if (step === 0) view = (
    <div
      className="k-dropzone k-import__drop" data-step="" tabIndex={-1} data-dragging={dragging ? "" : undefined} aria-busy={busy || undefined}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }}
      onDrop={onDrop}
    >
      <span className="k-dropzone__icon">{busy ? <span className="k-spinner k-spinner--sm" aria-hidden="true" /> : <UploadIcon />}</span>
      <span className="k-dropzone__title"><button type="button" className="k-dropzone__browse" disabled={busy} onClick={() => input.current?.click()}>{T.browse}</button> {T.drop}</span>
      <span className="k-dropzone__hint">{busy ? T.reading : T.hint}</span>
      <input ref={input} type="file" tabIndex={-1} aria-label={T.browse} accept=".xlsx,.csv,.tsv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void load(f.name, f); }} />
      {template && <Button size="sm" className="k-import__template" onClick={() => download(fileName, fields.map((f) => f.label), [])}>{T.template}</Button>}
    </div>
  );
  else if (step === 1) view = (
    <div className="k-import__panel" data-step="" tabIndex={-1} aria-label={T.steps[1]} role="group">
      <div className="k-import__bar">
        <span className="k-import__file">{T.fileInfo(`\u2068${file.current.name || T.steps[0]}\u2069`, num(body.length))}</span>
        {(sheet?.sheets.length ?? 0) > 1 && (
          <label className="k-import__sheet">{T.sheet}
            <span className="k-select k-select--sm"><select className="k-select__control" value={sheet!.sheet} disabled={busy} onChange={(e) => file.current.blob && void load(file.current.name, file.current.blob, e.target.value)}>{sheet!.sheets.map((s) => <option key={s}>{s}</option>)}</select></span>
          </label>
        )}
        <label className="k-check"><input type="checkbox" className="k-checkbox" checked={header} onChange={(e) => { setHeader(e.target.checked); setMapping(guessImportColumns(splitSheet(sheet!.rows, e.target.checked).headers, fields)); }} /><span className="k-check__label">{T.header}</span></label>
      </div>
      <ul className="k-import__map" role="list">
        {fields.map((f) => {
          const col = mapping[f.key] ?? -1, need = f.required && col < 0;
          return (
            <li key={f.key} className="k-import__field" data-missing={need ? "" : undefined}>
              <label className="k-label" htmlFor={`${id}-${f.key}`}>{f.label}{f.required && <span className="k-label__required" aria-hidden="true">*</span>}</label>
              <span className="k-select">
                <select id={`${id}-${f.key}`} className="k-select__control" value={col} aria-required={f.required || undefined} aria-invalid={need || undefined} aria-describedby={col >= 0 ? `${id}-${f.key}-s` : undefined} onChange={(e) => setMapping({ ...mapping, [f.key]: Number(e.target.value) })}>
                  <option value={-1}>{T.unmapped}</option>
                  {headers.map((_, c) => <option key={c} value={c}>{columnName(c)}</option>)}
                </select>
              </span>
              <span className="k-import__sample" id={`${id}-${f.key}-s`}>{col >= 0 && importSamples(body, col).map((s, i) => <bdi key={i}>{s}</bdi>)}</span>
            </li>
          );
        })}
      </ul>
      {missing.length > 0 && <p className="k-hint k-hint--error" role="status">{T.needed(missing.map((f) => f.label).join(M.common.list))}</p>}
      <div className="k-import__actions">
        <Button variant="primary" disabled={missing.length > 0 || !body.length} onClick={review}>{T.review}</Button>
        <Button onClick={() => go(0)}>{T.change}</Button>
      </div>
    </div>
  );
  else if (step === 2) view = (
    <div className="k-import__panel" data-step="" tabIndex={-1} aria-label={T.steps[2]} role="group">
      <div className="k-import__bar">
        <span className="k-import__counts" role="status">
          <span className="k-badge k-badge--success">{T.ready(num(good.length))}</span>
          {bad > 0 ? <span className="k-badge k-badge--error">{T.bad(num(bad))}</span> : rows.length > 0 && <span>{T.allGood}</span>}
        </span>
        {(bad > 0 || filter) && <label className="k-check"><input type="checkbox" className="k-checkbox" checked={!!filter} onChange={(e) => { setFilter(e.target.checked ? new Set(rows.filter((_, i) => isBad(i)).map((r) => r.id)) : null); setPage(1); }} /><span className="k-check__label">{T.onlyErrors}</span></label>}
        {bad > 0 && <Button size="sm" onClick={downloadErrors}>{T.downloadErrors}</Button>}
      </div>
      {shown.length === 0 ? <p className="k-import__none">{rows.length ? T.allGood : T.noRows}</p> : (
        <div className="k-table-wrap" role="region" aria-label={T.review} tabIndex={0}>
          <table className="k-table k-table--compact k-import__table">
            <thead><tr><th scope="col">{T.row}</th>{fields.map((f) => <th key={f.key} scope="col">{f.label}</th>)}<th><span className="k-sr-only">{M.common.removeShort}</span></th></tr></thead>
            <tbody>
              {shown.slice((at - 1) * pageSize, at * pageSize).map(({ r, i }) => {
                const no = n(r.id + 1);
                return (
                  <tr key={r.id} data-bad={isBad(i) ? "" : undefined}>
                    <th scope="row" className="k-import__no">{no}</th>
                    {fields.map((f) => {
                      const error = errorText(i, f), eid = `${id}-${r.id}-${f.key}-e`;
                      return (
                        <td key={f.key}>
                          <Cell field={f} raw={r.cells[f.key]} label={T.cell(f.label, no)} error={error} errorId={eid} onChange={(v) => setRows((old) => old.map((x) => (x.id === r.id ? { ...x, cells: { ...x.cells, [f.key]: v } } : x)))} />
                          {error && <span className="k-hint k-hint--error k-import__error" id={eid}>{error}</span>}
                        </td>
                      );
                    })}
                    <td><Button size="sm" variant="tertiary" iconOnly aria-label={T.removeRow(no)} onClick={() => { root.current?.querySelector<HTMLElement>("[data-step]")?.focus({ preventScroll: true }); setRows((old) => old.filter((x) => x.id !== r.id)); }}><Trash /></Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && <Pagination page={at} total={pages} onChange={setPage} />}
      <div className="k-import__actions">
        <Button variant="primary" loading={busy} loadingLabel={T.importing} disabled={!good.length || (!skipInvalid && bad > 0)} onClick={save}>{T.submit(num(good.length))}</Button>
        <Button disabled={busy} onClick={() => go(1)}>{T.back}</Button>
        {skipInvalid && bad > 0 && good.length > 0 && <span className="k-hint">{T.skipped(num(bad))}</span>}
      </div>
    </div>
  );
  else view = (
    <div className="k-import__done" data-step="" tabIndex={-1} role="group" aria-label={T.done(num(saved))}>
      <span className="k-import__tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m5.5 12.5 4.2 4.2L18.5 8" pathLength={1} /></svg></span>
      <p>{T.done(num(saved))}</p>
      <Button onClick={() => { setSheet(null); setRows([]); go(0); }}>{T.again}</Button>
    </div>
  );

  return (
    <section ref={root} className={cx("k-import", className)} aria-label={label ?? T.label} onPaste={onPaste}>
      <Stepper steps={T.steps.map((title) => ({ title }))} current={step} />
      {problem && <Alert tone="error" role="alert">{problem}</Alert>}
      {view}
    </section>
  );
}
