"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { faCommon, faTransfer, persianMatch } from "@kashi-ui/persian";
import { highlight } from "./Combobox.js";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { useHeldFocus, arr, useFormReset } from "./utils.js";

export interface TransferItem {
  key: string;
  label: string;
  description?: string;
  disabled?: boolean;
  /** کلمه‌های اضافه برای جستجو */
  keywords?: string[];
}

export type TransferDirection = "toTarget" | "toSource";

export interface TransferListProps {
  items: TransferItem[];
  /** کلید موردهای فهرست دوم (مقصد)، به ترتیب */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[], moved: string[], direction: TransferDirection) => void;
  /** عنوان دو فهرست @default ["موجود", "انتخاب‌شده"] */
  titles?: [string, string];
  /** جستجو در هر فهرست @default true */
  searchable?: boolean;
  /** دکمه‌های «انتقال همه» @default false */
  showMoveAll?: boolean;
  /** ارتفاع هر فهرست، مثل "20rem" @default --k-transfer-height */
  height?: string;
  disabled?: boolean;
  /** محتوای سفارشی هر ردیف */
  renderItem?: (item: TransferItem, query: string) => ReactNode;
  /** متن فهرست خالی @default "موردی نیست." */
  emptyMessage?: ReactNode;
  /** با name، یک فیلد پنهان برای هر کلید فهرست مقصد */
  name?: string;
  id?: string;
  className?: string;
  /** نام کل کنترل برای صفحه‌خوان */
  "aria-label"?: string;
}

const Arrow = ({ double }: { double?: boolean }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {double ? <path d="m5 5 5 5-5 5M10 5l5 5-5 5" /> : <path d="m8 5 5 5-5 5" />}
  </svg>
);
const Back = ({ double }: { double?: boolean }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {double ? <path d="m15 5-5 5 5 5M10 5l-5 5 5 5" /> : <path d="m12 5-5 5 5 5" />}
  </svg>
);
const Check = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg>;
const SearchIcon = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.3 3.3" /></svg>;

interface Side {
  selected: Set<string>;
  active: string | null;
  anchor: string | null;
  query: string;
}
const fresh = (): Side => ({ selected: new Set(), active: null, anchor: null, query: "" });

/**
 * انتقال‌دهنده: دو فهرست با دکمه‌های انتقال؛ برای دسترسی‌های یک نقش، ستون‌های گزارش یا اعضای یک گروه.
 * هر فهرست یک listbox چندانتخابی است: ↑↓ حرکت، Space انتخاب، Shift+↑↓ انتخاب پشت‌سرهم، Ctrl+A همه، Enter انتقال؛
 * دوبار کلیک روی یک مورد آن را منتقل می‌کند. جستجوی هر فهرست «علي» و «علی» را یکی می‌داند.
 */
export function TransferList({
  items: itemsProp, value, defaultValue = [], onChange, titles, searchable = true, showMoveAll = false, height, disabled, renderItem,
  emptyMessage, name, id, className, "aria-label": ariaLabel,
}: TransferListProps) {
  const items = arr(itemsProp);
  const M = useMessages({ transfer: faTransfer, common: faCommon });
  const root = useHeldFocus<HTMLDivElement>();
  const { n: N } = useKashiLocale();
  const sourceTitle = titles?.[0] ?? M.transfer.source, targetTitle = titles?.[1] ?? M.transfer.target;
  emptyMessage ??= M.transfer.empty;
  const auto = useId();
  const base = id ?? auto;
  const [inner, setInner] = useState(() => arr(defaultValue));
  const target = value ?? inner;
  const [sides, setSides] = useState<[Side, Side]>(() => [fresh(), fresh()]);
  const [announce, setAnnounce] = useState("");
  useFormReset(root, () => { setInner(inner); setSides([fresh(), fresh()]); });

  const byKey = useMemo(() => new Map(items.map((i) => [i.key, i])), [items]);
  const lists: [TransferItem[], TransferItem[]] = useMemo(() => {
    const t = new Set(target);
    return [items.filter((i) => !t.has(i.key)), target.map((k) => byKey.get(k)).filter(Boolean) as TransferItem[]];
  }, [items, target, byKey]);

  const visible = (s: 0 | 1) => {
    const q = sides[s].query;
    return q.trim() ? lists[s].filter((i) => [i.label, i.description ?? "", ...(i.keywords ?? [])].some((t) => persianMatch(q, t) > 0)) : lists[s];
  };
  const vis: [TransferItem[], TransferItem[]] = [visible(0), visible(1)];

  const update = (s: 0 | 1, patch: Partial<Side>) => setSides((prev) => {
    const next: [Side, Side] = [prev[0], prev[1]];
    next[s] = { ...prev[s], ...patch };
    return next;
  });

  const move = (from: 0 | 1, keys: string[]) => {
    const movable = keys.filter((k) => !byKey.get(k)?.disabled && lists[from].some((i) => i.key === k));
    if (!movable.length || disabled) return;
    const next = from === 0 ? [...target, ...movable] : target.filter((k) => !movable.includes(k));
    if (value === undefined) setInner(next);
    onChange?.(next, movable, from === 0 ? "toTarget" : "toSource");
    const title = from === 0 ? targetTitle : sourceTitle;
    setAnnounce(M.transfer.moved(N(movable.length), title));
    update(from, { selected: new Set(), anchor: null, active: null });
  };

  const toggle = (s: 0 | 1, key: string) => {
    const it = byKey.get(key);
    if (!it || it.disabled || disabled) return;
    const sel = new Set(sides[s].selected);
    sel.has(key) ? sel.delete(key) : sel.add(key);
    update(s, { selected: sel, anchor: key, active: key });
  };

  const selectRange = (s: 0 | 1, from: string, to: string) => {
    const list = vis[s];
    const a = list.findIndex((i) => i.key === from), b = list.findIndex((i) => i.key === to);
    if (a < 0 || b < 0) return;
    const [lo, hi] = a < b ? [a, b] : [b, a];
    const sel = new Set(sides[s].selected);
    for (const it of list.slice(lo, hi + 1)) if (!it.disabled) sel.add(it.key);
    update(s, { selected: sel, active: to });
  };

  const onKey = (s: 0 | 1) => (e: KeyboardEvent<HTMLUListElement>) => {
    const list = vis[s];
    if (!list.length) return;
    const side = sides[s];
    const i = Math.max(0, list.findIndex((x) => x.key === side.active));
    const go = (j: number) => {
      const k = list[Math.max(0, Math.min(list.length - 1, j))].key;
      if (e.shiftKey) selectRange(s, side.anchor ?? side.active ?? k, k);
      else update(s, { active: k });
    };
    let handled = true;
    if (e.key === "ArrowDown") go(side.active ? i + 1 : 0);
    else if (e.key === "ArrowUp") go(side.active ? i - 1 : 0);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === " ") toggle(s, list[i].key);
    else if ((e.key === "a" || e.key === "A" || e.key === "ش") && (e.ctrlKey || e.metaKey)) update(s, { selected: new Set(list.filter((x) => !x.disabled).map((x) => x.key)) });
    else if (e.key === "Enter") move(s, side.selected.size ? [...side.selected] : side.active ? [side.active] : []);
    else handled = false;
    if (handled) e.preventDefault();
  };

  const panel = (s: 0 | 1) => {
    const title = s === 0 ? sourceTitle : targetTitle;
    const titleId = `${base}-t${s}`;
    const listId = `${base}-l${s}`;
    const list = vis[s];
    const side = sides[s];
    const enabled = list.filter((i) => !i.disabled);
    const chosen = enabled.filter((i) => side.selected.has(i.key)).length;
    return (
      <section className="k-transfer__panel" aria-labelledby={titleId}>
        <header className="k-transfer__header">
          <SelectAll
            checked={enabled.length > 0 && chosen === enabled.length}
            indeterminate={chosen > 0 && chosen < enabled.length}
            disabled={disabled || enabled.length === 0}
            label={M.transfer.selectAll(title)}
            onChange={(on) => update(s, { selected: on ? new Set([...side.selected, ...enabled.map((i) => i.key)]) : new Set([...side.selected].filter((k) => !enabled.some((i) => i.key === k))) })}
          />
          <h3 id={titleId} className="k-transfer__title">{title}</h3>
          <span className="k-transfer__count">{side.selected.size ? M.transfer.count(N(side.selected.size), N(lists[s].length)) : M.transfer.total(N(lists[s].length))}</span>
        </header>
        {searchable && (
          <div className="k-transfer__search">
            <div className="k-input k-input--sm">
              <span className="k-input__addon"><SearchIcon /></span>
              <input className="k-input__control" type="search" aria-label={M.transfer.search(title)} aria-controls={listId} value={side.query} disabled={disabled}
                onChange={(e) => update(s, { query: e.target.value })} />
            </div>
          </div>
        )}
        <ul id={listId} role="listbox" aria-multiselectable="true" aria-labelledby={titleId} aria-describedby={`${base}-help`} tabIndex={disabled ? -1 : 0}
          aria-activedescendant={side.active && list.some((i) => i.key === side.active) ? `${listId}-${side.active}` : undefined}
          aria-disabled={disabled || undefined}
          className="k-transfer__list" style={height ? ({ "--k-transfer-height": height } as CSSProperties) : undefined}
          onKeyDown={disabled ? undefined : onKey(s)}
          onFocus={(e) => e.target === e.currentTarget && !side.active && list[0] && update(s, { active: list[0].key })}>
          {list.length === 0 && <li role="presentation" className="k-transfer__empty">{side.query ? M.common.noResults : emptyMessage}</li>}
          {list.map((it) => {
            const on = side.selected.has(it.key);
            return (
              <li key={it.key} id={`${listId}-${it.key}`} role="option" className="k-option k-transfer__item" aria-selected={on} aria-disabled={it.disabled || disabled || undefined}
                data-active={side.active === it.key ? "" : undefined}
                onClick={(e) => {
                  if (it.disabled || disabled) return;
                  if (e.shiftKey && side.anchor) selectRange(s, side.anchor, it.key);
                  else toggle(s, it.key);
                }}
                onDoubleClick={() => move(s, [it.key])}>
                <span className="k-multiselect__box" aria-hidden="true">{on && <Check />}</span>
                {renderItem ? renderItem(it, side.query) : (
                  <span className="k-option__body">
                    <span>{highlight(it.label, side.query)}</span>
                    {it.description && <span className="k-option__desc">{it.description}</span>}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  };

  return (
    <div ref={root} id={id} className={cx("k-transfer", className)} role={ariaLabel ? "group" : undefined} aria-label={ariaLabel}>
      <div className="k-transfer__body">
      {panel(0)}
      <div className="k-transfer__actions">
        {showMoveAll && (
          <button type="button" className="k-btn k-btn--outline k-btn--sm k-btn--icon" aria-label={M.transfer.moveAllTo(targetTitle)} disabled={disabled || !lists[0].some((i) => !i.disabled)}
            onClick={() => move(0, lists[0].map((i) => i.key))}><Arrow double /></button>
        )}
        <button type="button" className="k-btn k-btn--outline k-btn--sm k-btn--icon" aria-label={M.transfer.moveTo(targetTitle)} disabled={disabled || sides[0].selected.size === 0}
          onClick={() => move(0, [...sides[0].selected])}><Arrow /></button>
        <button type="button" className="k-btn k-btn--outline k-btn--sm k-btn--icon" aria-label={M.transfer.moveTo(sourceTitle)} disabled={disabled || sides[1].selected.size === 0}
          onClick={() => move(1, [...sides[1].selected])}><Back /></button>
        {showMoveAll && (
          <button type="button" className="k-btn k-btn--outline k-btn--sm k-btn--icon" aria-label={M.transfer.moveAllTo(sourceTitle)} disabled={disabled || !lists[1].some((i) => !i.disabled)}
            onClick={() => move(1, lists[1].map((i) => i.key))}><Back double /></button>
        )}
      </div>
      {panel(1)}
      </div>
      <span id={`${base}-help`} className="k-sr-only">{M.transfer.instructions}</span>
      <span className="k-sr-only" aria-live="polite">{announce}</span>
      {name && target.map((k) => <input key={k} type="hidden" name={name} value={k} />)}
    </div>
  );
}

function SelectAll({ checked, indeterminate, disabled, label, onChange }: { checked: boolean; indeterminate: boolean; disabled?: boolean; label: string; onChange: (on: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return <input ref={ref} type="checkbox" className="k-checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />;
}
