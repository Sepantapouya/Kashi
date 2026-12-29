"use client";

import { forwardRef, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { faCascader, faCommon, persianMatch } from "@kashi-ui/persian";
import { highlight } from "./Combobox.js";
import { Field, describedBy } from "./Field.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { mergeRefs, arr, useFormReset } from "./utils.js";

export interface CascaderOption {
  value: string;
  label: string;
  /** زیرشاخه‌ها؛ برای بارگذاری تنبل خالی بگذارید و loadChildren بدهید */
  children?: CascaderOption[];
  /** گزینهٔ آخر است و زیرشاخه ندارد، حتی با loadChildren */
  isLeaf?: boolean;
  disabled?: boolean;
  /** کلمه‌های اضافه برای جستجو، مثل نام انگلیسی */
  keywords?: string[];
}

export interface CascaderProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  options: CascaderOption[];
  /** مسیر انتخاب‌شده، از ریشه: ["tehran", "tehran-city", "d1"] */
  value?: string[] | null;
  defaultValue?: string[] | null;
  onChange?: (value: string[] | null, path: CascaderOption[]) => void;
  /** بارگذاری زیرشاخه‌ها هنگام باز شدن یک گزینه (مثلاً از سرور)؛ path مسیر تا خود گزینه است */
  loadChildren?: (option: CascaderOption, path: CascaderOption[]) => Promise<CascaderOption[]>;
  /** هر سطح قابل انتخاب است، نه فقط آخرین سطح @default false */
  changeOnSelect?: boolean;
  /** جستجو در همهٔ سطح‌ها با تایپ @default true */
  searchable?: boolean;
  /** نام هر ستون برای صفحه‌خوان، مثل ["استان", "شهر", "منطقه"] @default «سطح ۱»، «سطح ۲»… */
  levelLabels?: string[];
  /** متن فیلد از روی مسیر @default نام‌ها با « / » */
  displayRender?: (labels: string[], path: CascaderOption[]) => string;
  placeholder?: string;
  /** @default "نتیجه‌ای پیدا نشد." */
  emptyMessage?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** با name، مسیر با «/» جدا شده در فرم ارسال می‌شود */
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
}

const Chevron = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>;
const Down = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 8 4 4 4-4" /></svg>;

const keyOf = (values: string[]) => values.join("\u0000");

/** زیرشاخه‌های یک گزینه: از خود گزینه یا از بارگذاری قبلی */
function kids(o: CascaderOption, loaded: Record<string, CascaderOption[]>, pathValues: string[]) {
  return o.children?.length ? arr(o.children) : loaded[keyOf(pathValues)];
}

/** مسیر گزینه‌ها برای مقدارها؛ تا جایی که پیدا شود */
export function resolveCascaderPath(options: CascaderOption[], values: string[], loaded: Record<string, CascaderOption[]> = {}): CascaderOption[] {
  const out: CascaderOption[] = [];
  let level: CascaderOption[] | undefined = options;
  for (let i = 0; i < values.length && level; i++) {
    const o: CascaderOption | undefined = level.find((x) => x.value === values[i]);
    if (!o) break;
    out.push(o);
    level = kids(o, loaded, values.slice(0, i + 1));
  }
  return out;
}

/**
 * انتخاب سلسله‌مراتبی در یک فیلد: استان ← شهر ← منطقه، یا دسته‌بندی کالا.
 * ستون‌ها کنار هم باز می‌شوند؛ با تایپ، در همهٔ سطح‌ها جستجو می‌شود («علي» و «علی» یکی‌اند) و مسیر کامل نشان داده می‌شود.
 * زیرشاخه‌ها می‌توانند با loadChildren از سرور بیایند. فوکوس همیشه در فیلد است (aria-activedescendant):
 * ↑↓ حرکت در ستون، ← (در RTL) رفتن به زیرشاخه، → برگشت به والد، Enter انتخاب، Esc بستن.
 */
export const Cascader = forwardRef<HTMLInputElement, CascaderProps>(function Cascader(
  {
    label, hint, error, options: optionsProp, value, defaultValue = null, onChange, loadChildren, changeOnSelect = false, searchable = true,
    levelLabels, displayRender, placeholder, emptyMessage, required, disabled, readOnly, name, id, className, "aria-label": ariaLabel,
  },
  ref,
) {
  const options = arr(optionsProp);
  const M = useMessages({ cascader: faCascader, common: faCommon });
  const { n: N, locale } = useKashiLocale();
  // ویرگول صفحه‌خوان میان بخش‌های مسیر، به زبان رابط
  const comma = locale === "fa" ? "، " : ", ";
  placeholder ??= M.cascader.placeholder;
  emptyMessage ??= M.common.noResults;
  const autoId = useId();
  const inputId = id ?? autoId;
  const popupId = `${inputId}-popup`;
  const [inner, setInner] = useState<string[] | null>(defaultValue);
  const selected = value !== undefined ? value : inner;
  const [loaded, setLoaded] = useState<Record<string, CascaderOption[]>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [typing, setTyping] = useState(false);
  // مسیر بازشده در ستون‌ها و جای گزینهٔ فعال: [ستون، اندیس]
  const [expanded, setExpanded] = useState<string[]>([]);
  const [active, setActive] = useState<[number, number]>([0, -1]);
  const [resultIdx, setResultIdx] = useState(-1);
  const [announce, setAnnounce] = useState("");
  const [labelsCache, setLabelsCache] = useState<{ key: string; labels: string[] } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  useFormReset(wrap, () => { setInner(inner); setTyping(false); setQuery(""); setExpanded([]); setOpen(false); });

  const selectedPath = useMemo(() => (selected?.length ? resolveCascaderPath(options, selected, loaded) : []), [options, selected, loaded]);
  const labels = selected?.length ? (selectedPath.length === selected.length ? selectedPath.map((o) => o.label) : (labelsCache?.key === keyOf(selected) ? labelsCache.labels : selected)) : [];
  const display = labels.length ? (displayRender ? displayRender(labels, selectedPath) : labels.join(M.cascader.separator)) : "";

  const isLeaf = (o: CascaderOption, pathValues: string[]) => o.isLeaf === true || (!o.children?.length && !loadChildren) || (!!loaded[keyOf(pathValues)] && loaded[keyOf(pathValues)].length === 0 && !o.children?.length);

  // ستون‌ها: ریشه و زیرشاخه‌های هر گزینهٔ بازشده
  const columns: CascaderOption[][] = [options];
  for (let i = 0; i < expanded.length; i++) {
    const o = columns[i].find((x) => x.value === expanded[i]);
    const c = o && kids(o, loaded, expanded.slice(0, i + 1));
    if (!c?.length) break;
    columns.push(c);
  }

  // نتیجه‌های جستجو: همهٔ مسیرهای شناخته‌شده (ریشه و هرچه تا حالا بارگذاری شده)
  const results = useMemo(() => {
    if (!typing || !query.trim()) return [];
    const out: CascaderOption[][] = [];
    const walk = (level: CascaderOption[], path: CascaderOption[]) => {
      for (const o of level) {
        const p = [...path, o];
        const values = p.map((x) => x.value);
        const c = kids(o, loaded, values);
        // بدون زیرشاخهٔ شناخته‌شده و بدون loader برگ است؛ گزینه‌ای که زیرشاخه‌اش هنوز بارگذاری نشده نتیجهٔ نهایی نیست
        const leaf = o.isLeaf === true || (!c?.length && (!loadChildren || !!loaded[keyOf(values)]));
        if ((leaf || changeOnSelect) && p.some((x) => [x.label, ...(x.keywords ?? [])].some((t) => persianMatch(query, t) > 0))) out.push(p);
        if (c?.length && out.length < 200) walk(c, p);
      }
    };
    walk(options, []);
    return out.slice(0, 100);
  }, [typing, query, options, loaded, changeOnSelect, loadChildren]);
  const searching = typing && query.trim().length > 0;

  const optId = (col: number, i: number) => `${popupId}-${col}-${i}`;
  const resId = (i: number) => `${popupId}-r${i}`;

  useEffect(() => {
    const target = searching ? (resultIdx >= 0 ? resId(resultIdx) : null) : active[1] >= 0 ? optId(active[0], active[1]) : null;
    if (target) document.getElementById(target)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active, resultIdx, searching]);

  const commit = (path: CascaderOption[], close = true) => {
    const values = path.map((o) => o.value);
    if (value === undefined) setInner(values.length ? values : null);
    setLabelsCache({ key: keyOf(values), labels: path.map((o) => o.label) });
    onChange?.(values.length ? values : null, path);
    setAnnounce(values.length ? M.cascader.selected(path.map((o) => o.label).join(comma)) : "");
    setTyping(false);
    setQuery("");
    if (close) {
      setOpen(false);
      setExpanded(values.slice(0, -1));
    }
  };

  /** commitIfEmpty: اگر زیرشاخهٔ بارشده خالی بود، همین گزینه برگ است و انتخاب می‌شود */
  // پاسخ دیررس فقط وقتی فوکوس یا انتخاب را عوض می‌کند که کاربر هنوز روی همان گزینه باشد
  const job = useRef(0);
  useEffect(() => { if (!open) job.current++; }, [open]);
  const expand = async (col: number, o: CascaderOption, focusChild: boolean, commitIfEmpty = false) => {
    const mine = ++job.current;
    const values = [...expanded.slice(0, col), o.value];
    setExpanded(values);
    setActive([col, columns[col].indexOf(o)]);
    setFailed(null);
    if (o.children?.length || loaded[keyOf(values)] || !loadChildren || o.isLeaf) {
      if (focusChild && kids(o, loaded, values)?.length) setActive([col + 1, firstEnabled(kids(o, loaded, values)!)]);
      return;
    }
    const k = keyOf(values);
    setLoading(k);
    setAnnounce(M.cascader.loading);
    try {
      const path = resolveCascaderPath(options, values, loaded);
      const list = await loadChildren(o, path);
      setLoaded((prev) => ({ ...prev, [k]: list }));
      setAnnounce(M.common.results(N(list.length)));
      if (mine !== job.current) return;
      if (focusChild && list.length) setActive([col + 1, firstEnabled(list)]);
      if (commitIfEmpty && !list.length) commit(path);
    } catch {
      setFailed(k);
      setAnnounce(M.cascader.loadError);
    } finally {
      setLoading((cur) => (cur === k ? null : cur));
    }
  };
  const firstEnabled = (list: CascaderOption[]) => Math.max(0, list.findIndex((x) => !x.disabled));

  const openPopup = () => {
    if (disabled || readOnly) return;
    setOpen(true);
    const exp = selected?.slice(0, -1) ?? [];
    setExpanded(selectedPath.length === (selected?.length ?? 0) ? exp : []);
    if (selected?.length && selectedPath.length === selected.length) {
      const col = selected.length - 1;
      let level = options;
      for (let i = 0; i < col; i++) level = kids(level.find((x) => x.value === selected[i])!, loaded, selected.slice(0, i + 1)) ?? [];
      setActive([col, level.findIndex((x) => x.value === selected[col])]);
    } else setActive([0, firstEnabled(options)]);
  };

  const choose = (col: number, o: CascaderOption, viaKey: boolean) => {
    if (o.disabled) return;
    const values = [...expanded.slice(0, col), o.value];
    const path = resolveCascaderPath(options, values, loaded);
    if (isLeaf(o, values)) return commit(path);
    if (changeOnSelect && !viaKey) commit(path, false);
    if (changeOnSelect && viaKey) return commit(path);
    void expand(col, o, viaKey, !changeOnSelect);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const intoKey = rtl ? "ArrowLeft" : "ArrowRight";
    const backKey = rtl ? "ArrowRight" : "ArrowLeft";
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || (e.key === "Enter" && !e.nativeEvent.isComposing)) {
        e.preventDefault();
        openPopup();
      } else if (e.key === "Escape" && selected?.length) {
        e.preventDefault();
        commit([], true);
      }
      return;
    }
    if (searching) {
      const n = results.length;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (n) setResultIdx((i) => (e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n));
      } else if (e.key === "Enter" && resultIdx >= 0 && results[resultIdx]) {
        e.preventDefault();
        if (!results[resultIdx].some((o) => o.disabled)) commit(results[resultIdx]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setTyping(false);
        setQuery("");
      }
      return;
    }
    const [col, idx] = active;
    const list = columns[col] ?? [];
    const cur = list[idx];
    const step = (d: number) => {
      if (!list.length) return;
      let i = idx;
      for (let k = 0; k < list.length; k++) {
        i = (i + d + list.length) % list.length;
        if (!list[i].disabled) break;
      }
      job.current++;
      setActive([col, i]);
      // در ستون‌های جلوتر، مسیر بازشده تا همین ستون کوتاه می‌شود
      setExpanded((exp) => exp.slice(0, col));
    };
    if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
    else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const order = list.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
      if (order.length) setActive([col, e.key === "Home" ? order[0] : order[order.length - 1]]);
    } else if (e.key === intoKey && !query) {
      if (cur && !cur.disabled && !isLeaf(cur, [...expanded.slice(0, col), cur.value])) {
        e.preventDefault();
        void expand(col, cur, true);
      }
    } else if (e.key === backKey && !query) {
      if (col > 0) {
        e.preventDefault();
        job.current++;
        const parentIdx = (columns[col - 1] ?? []).findIndex((o) => o.value === expanded[col - 1]);
        setActive([col - 1, parentIdx]);
        setExpanded((exp) => exp.slice(0, col - 1));
      }
    } else if (e.key === "Enter") {
      if (cur) {
        e.preventDefault();
        choose(col, cur, true);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Tab") setOpen(false);
  };

  const activeId = !open ? undefined : searching ? (results[resultIdx] ? resId(resultIdx) : undefined) : active[1] >= 0 && columns[active[0]] ? optId(active[0], active[1]) : undefined;
  const levelName = (i: number) => levelLabels?.[i] ?? M.cascader.level(N(i + 1));

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required} className={className}>
      <div
        ref={wrap}
        className="k-combobox k-cascader"
        data-open={open ? "" : undefined}
        onBlur={(e) => {
          if (wrap.current?.contains(e.relatedTarget as Node)) return;
          setOpen(false);
          setTyping(false);
          setQuery("");
        }}
      >
        <div className="k-input" data-state={error ? "invalid" : undefined}>
          <input
            ref={mergeRefs(ref, input)}
            id={inputId}
            className="k-input__control"
            type="text"
            role="combobox"
            aria-haspopup="listbox"
            aria-autocomplete={searchable ? "list" : "none"}
            aria-expanded={open}
            aria-controls={popupId}
            aria-activedescendant={activeId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(inputId, hint, error)}
            aria-label={label ? undefined : ariaLabel}
            autoComplete="off"
            placeholder={placeholder}
            value={typing ? query : display}
            readOnly={readOnly || !searchable}
            required={required}
            disabled={disabled}
            onChange={(e) => {
              if (readOnly || !searchable) return;
              setQuery(e.target.value);
              setTyping(true);
              setOpen(true);
              setResultIdx(e.target.value.trim() ? 0 : -1);
            }}
            onKeyDown={onKeyDown}
            onClick={() => (open ? undefined : openPopup())}
          />
          <button type="button" tabIndex={-1} className="k-input__action k-combobox__toggle" aria-label={M.cascader.toggle} disabled={disabled}
            onClick={() => {
              if (open) setOpen(false);
              else {
                openPopup();
                input.current?.focus();
              }
            }}>
            <Down />
          </button>
        </div>
        <div id={popupId} className="k-cascader__popup" hidden={!open} onPointerDown={(e) => e.preventDefault() /* فوکوس در فیلد بماند */}>
          {searching ? (
            <ul role="listbox" className="k-cascader__results" aria-label={typeof label === "string" ? label : ariaLabel}>
              {results.length === 0 && <li role="presentation" className="k-cascader__empty">{emptyMessage}</li>}
              {results.map((p, i) => {
                const dis = p.some((o) => o.disabled);
                return (
                  <li key={keyOf(p.map((o) => o.value))} id={resId(i)} role="option" className="k-option" aria-selected={keyOf(p.map((o) => o.value)) === keyOf(selected ?? [])}
                    aria-disabled={dis || undefined} data-active={i === resultIdx ? "" : undefined}
                    onPointerMove={() => resultIdx !== i && setResultIdx(i)} onClick={() => !dis && commit(p)}>
                    <span className="k-option__body"><span>
                      {p.map((o, j) => (
                        <span key={o.value} className={j < p.length - 1 ? "k-cascader__path" : undefined}>
                          {highlight(o.label, query)}
                          {j < p.length - 1 && <span className="k-cascader__sep" aria-hidden="true">/</span>}
                          {j < p.length - 1 && <span className="k-sr-only">{comma}</span>}
                        </span>
                      ))}
                    </span></span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="k-cascader__columns">
              {columns.map((list, col) => {
                const parentKey = keyOf(expanded.slice(0, col));
                return (
                  <ul key={col === 0 ? "root" : parentKey} role="listbox" className="k-cascader__column" aria-label={levelName(col)}>
                    {list.map((o, i) => {
                      const values = [...expanded.slice(0, col), o.value];
                      const leaf = isLeaf(o, values);
                      const busy = loading === keyOf(values);
                      const isOpen = expanded[col] === o.value;
                      return (
                        <li key={o.value} id={optId(col, i)} role="option" className="k-option k-cascader__option"
                          aria-selected={selected?.[col] === o.value && keyOf(selected.slice(0, col)) === keyOf(expanded.slice(0, col))}
                          aria-disabled={o.disabled || undefined} aria-busy={busy || undefined}
                          data-active={active[0] === col && active[1] === i ? "" : undefined} data-expanded={isOpen && !leaf ? "" : undefined}
                          onPointerMove={() => (active[0] !== col || active[1] !== i) && setActive([col, i])}
                          onClick={() => choose(col, o, false)}>
                          <span className="k-option__body"><span>{o.label}</span></span>
                          {!leaf && <span className="k-sr-only">{`${comma}${M.cascader.hasChildren}`}</span>}
                          {busy && <span className="k-spinner k-spinner--sm" aria-hidden="true" />}
                          {!leaf && <span className="k-cascader__arrow" aria-hidden="true"><Chevron /></span>}
                        </li>
                      );
                    })}
                  </ul>
                );
              })}
              {failed && failed === keyOf(expanded) && (
                <ul role="listbox" className="k-cascader__column" aria-label={levelName(columns.length)}><li role="presentation" className="k-cascader__empty">{M.cascader.loadError}</li></ul>
              )}
              {loading && loading === keyOf(expanded) && (
                <ul role="listbox" className="k-cascader__column" aria-label={levelName(columns.length)} aria-busy="true">
                  {[0, 1, 2].map((k) => <li key={k} className="k-listbox__loading" role="presentation" />)}
                </ul>
              )}
            </div>
          )}
        </div>
        <span className="k-sr-only" aria-live="polite">{searching && open ? M.common.results(N(results.length)) : announce}</span>
        {name && <input type="hidden" name={name} value={selected?.join("/") ?? ""} />}
      </div>
    </Field>
  );
});
