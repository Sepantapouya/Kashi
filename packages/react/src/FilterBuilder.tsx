"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  coerceRuleValue, createFilterRule, describeFilter, emptyFilter, faCommon, faFilter, faMoney, filterId, fromISODate, isFilterGroup, operatorArity,
  operatorsFor, parseNumber, toISODate, type FilterField, type FilterGroup, type FilterRule, type FilterRuleValue,
} from "@kashi-ui/persian";
import { Button } from "./Button.js";
import { DatePicker } from "./DatePicker.js";
import { Input } from "./Input.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { ChipGroup } from "./ChipGroup.js";
import { PriceInput } from "./PriceInput.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { Select } from "./Select.js";
import { cx } from "./cx.js";

export type { FilterField, FilterGroup, FilterRule, FilterOperator, FilterFieldType, FilterCombinator, FilterRuleValue } from "@kashi-ui/persian";
export { matchFilter, describeFilter, emptyFilter } from "@kashi-ui/persian";

export interface FilterBuilderProps {
  /** فیلدهای قابل فیلتر با نوعشان: text، number، money، date (شمسی) یا select */
  fields: FilterField[];
  value?: FilterGroup;
  defaultValue?: FilterGroup;
  /** مقدار تازه، یک شیء سادهٔ JSON؛ با matchFilter ردیف‌ها را فیلتر کنید یا آن را به سرور بفرستید */
  onChange?: (value: FilterGroup) => void;
  /** بیشترین عمق گروه‌ها؛ ۱ یعنی بدون گروه تودرتو @default 2 */
  maxDepth?: number;
  /** خلاصهٔ فارسی زیر شرط‌ها: «وضعیت برابر فعال و مبلغ بیشتر از ۱۰ میلیون تومان» @default true */
  showSummary?: boolean;
  /** خلاصه با نماد (= ، > ، ≤) به‌جای نام عملگر @default false */
  symbols?: boolean;
  disabled?: boolean;
  /** با name، مقدار به‌صورت JSON در یک فیلد پنهان ارسال می‌شود */
  name?: string;
  /** نام کل سازنده برای صفحه‌خوان @default «فیلتر» */
  "aria-label"?: string;
  id?: string;
  className?: string;
}

const Plus = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M10 4.5v11M4.5 10h11" /></svg>;
const Trash = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6h12M8 6V4.5h4V6M6 6l.7 9.2a1.5 1.5 0 0 0 1.5 1.3h3.6a1.5 1.5 0 0 0 1.5-1.3L14 6" />
  </svg>
);

/** شناسهٔ همهٔ شرط‌ها و گروه‌ها (برای مقدار JSONی که از سرور آمده و id ندارد) */
/** شناسهٔ شرط‌های بی‌شناسه از جایشان در درخت ساخته می‌شود تا رندر سرور و مرورگر یکی باشد (نه تصادفی) */
function withIds(g: FilterGroup, path = "k"): FilterGroup {
  return { ...g, id: g.id ?? path, rules: g.rules.map((r, i) => (isFilterGroup(r) ? withIds(r, `${path}-${i}`) : { ...r, id: r.id ?? `${path}-${i}` })) };
}
function mapGroup(g: FilterGroup, id: string, fn: (g: FilterGroup) => FilterGroup): FilterGroup {
  if (g.id === id) return fn(g);
  return { ...g, rules: g.rules.map((r) => (isFilterGroup(r) ? mapGroup(r, id, fn) : r)) };
}

/**
 * سازندهٔ فیلتر: شرط‌هایی مثل «وضعیت = فعال و مبلغ > ۱۰ میلیون» با گروه‌های «و / یا».
 * هر فیلد نوع دارد (متن، عدد، مبلغ، تاریخ شمسی، انتخاب) و عملگرهای همان نوع را نشان می‌دهد.
 * مقدار یک شیء سادهٔ JSON است؛ matchFilter از @kashi-ui/persian (یا همین پکیج) ردیف‌های DataTable را با آن فیلتر می‌کند.
 */
export function FilterBuilder({
  fields, value, defaultValue, onChange, maxDepth = 2, showSummary = true, symbols = false, disabled, name, id, className, "aria-label": ariaLabel,
}: FilterBuilderProps) {
  const M = useMessages({ filter: faFilter, common: faCommon, money: faMoney });
  const { n: N, locale, digits } = useKashiLocale();
  const auto = useId();
  const base = id ?? auto;
  const [inner, setInner] = useState<FilterGroup>(() => withIds(defaultValue ?? { combinator: "and", rules: [] }));
  const controlled = useMemo(() => (value ? withIds(value) : null), [value]);
  const group = controlled ?? inner;
  const [announce, setAnnounce] = useState("");
  const focusNext = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    root.current?.querySelector<HTMLElement>(target)?.focus();
  });

  const set = (next: FilterGroup) => {
    if (!value) setInner(next);
    onChange?.(next);
  };
  const fieldOf = (r: FilterRule) => fields.find((f) => f.name === r.field) ?? fields[0];
  const patchRule = (gid: string, rid: string, patch: Partial<FilterRule>) =>
    set(mapGroup(group, gid, (g) => ({ ...g, rules: g.rules.map((r) => (!isFilterGroup(r) && r.id === rid ? { ...r, ...patch } : r)) })));

  const addRule = (gid: string) => {
    if (!fields.length) return;
    const rule = createFilterRule(fields[0]);
    set(mapGroup(group, gid, (g) => ({ ...g, rules: [...g.rules, rule] })));
    focusNext.current = `[data-rule="${rule.id}"] .k-filter__field select`;
    setAnnounce(M.filter.added);
  };
  const addGroup = (gid: string) => {
    if (!fields.length) return;
    const rule = createFilterRule(fields[0]);
    const g: FilterGroup = { id: filterId(), combinator: "and", rules: [rule] };
    set(mapGroup(group, gid, (x) => ({ ...x, rules: [...x.rules, g] })));
    focusNext.current = `[data-rule="${rule.id}"] .k-filter__field select`;
    setAnnounce(M.filter.added);
  };
  const remove = (gid: string, itemId: string, label: string) => {
    set(mapGroup(group, gid, (g) => ({ ...g, rules: g.rules.filter((r) => r.id !== itemId) })));
    focusNext.current = `[data-group="${gid}"] > .k-filter__actions button`;
    setAnnounce(M.filter.removed(label));
  };

  // ———— ویرایشگر مقدار بر اساس نوع فیلد و عملگر
  const editor = (gid: string, r: FilterRule, f: FilterField, labelBase: string): ReactNode => {
    const arity = operatorArity(r.operator);
    if (arity === 0) return null;
    const set1 = (v: FilterRuleValue) => patchRule(gid, r.id!, { value: v });
    if (arity === "list") {
      return (
        <ChipGroup aria-label={labelBase} options={(f.options ?? []).map((o) => ({ value: o.value, label: o.label }))}
          value={Array.isArray(r.value) ? (r.value as string[]) : []} onChange={(v) => set1(v)} readOnly={disabled} />
      );
    }
    const one = (v: string | number | null | undefined, onV: (x: string | number | null) => void, aria: string) => {
      if (f.type === "select")
        return <Select native aria-label={aria} placeholder={M.filter.pick} options={f.options ?? []} value={v === null || v === undefined ? "" : String(v)} disabled={disabled} onChange={(e) => onV(e.target.value || null)} />;
      if (f.type === "date")
        return <DatePicker aria-label={aria} value={typeof v === "string" ? fromISODate(v) : null} disabled={disabled} onChange={(d) => onV(d ? toISODate(d) : null)} />;
      if (f.type === "money")
        return <PriceInput aria-label={aria} value={typeof v === "number" ? v : v ? parseNumber(String(v)) : null} unit={f.unit === "rial" ? M.money.rial : M.money.toman} showWords={false} disabled={disabled} onValueChange={(n) => onV(n)} />;
      if (f.type === "number") return <NumberText aria-label={aria} value={v} disabled={disabled} onValue={onV} />;
      return <Input aria-label={aria} value={v === null || v === undefined ? "" : String(v)} disabled={disabled} onChange={(e) => onV(e.target.value)} />;
    };
    if (arity === 2) {
      const [lo, hi] = Array.isArray(r.value) ? (r.value as [string | number | null, string | number | null]) : [null, null];
      return (
        <>
          {one(lo, (x) => set1([x, hi]), `${labelBase} ${M.filter.from}`)}
          <span className="k-filter__and" aria-hidden="true">{M.filter.and}</span>
          {one(hi, (x) => set1([lo, x]), `${labelBase} ${M.filter.to}`)}
        </>
      );
    }
    return one(Array.isArray(r.value) ? null : (r.value as string | number | null), (x) => set1(x), labelBase);
  };

  let ruleNo = 0;
  let groupNo = 0;
  const renderGroup = (g: FilterGroup, depth: number, parentId: string | null): ReactNode => {
    const gno = depth === 0 ? 0 : ++groupNo;
    const groupLabel = depth === 0 ? (ariaLabel ?? M.filter.label) : M.filter.group(N(gno));
    return (
      <div className="k-filter__group" role="group" aria-label={groupLabel} data-depth={depth} data-group={g.id}>
        {(g.rules.length > 1 || depth > 0) && (
          <div className="k-filter__head">
            <SegmentedControl size="sm" aria-label={`${M.filter.combinator}${depth ? ` (${groupLabel})` : ""}`} disabled={disabled}
              options={[{ value: "and", label: M.filter.all }, { value: "or", label: M.filter.any }]} value={g.combinator}
              onChange={(c) => set(mapGroup(group, g.id!, (x) => ({ ...x, combinator: c as FilterGroup["combinator"] })))} />
          </div>
        )}
        {g.rules.length === 0 && depth === 0 && <p className="k-filter__empty">{M.filter.empty}</p>}
        {g.rules.length > 0 && (
          <ul className="k-filter__rules">
            {g.rules.map((r, i) => {
              const join = <span className="k-filter__join" data-first={i === 0 ? "" : undefined} aria-hidden="true">{g.combinator === "or" ? M.filter.or : M.filter.and}</span>;
              if (isFilterGroup(r)) {
                const inner = renderGroup(r, depth + 1, g.id!);
                return <li key={r.id} className="k-filter__rule k-filter__rule--group">{join}{inner}</li>;
              }
              const no = ++ruleNo;
              const f = fieldOf(r);
              const ruleLabel = M.filter.rule(N(no));
              return (
                <li key={r.id} className="k-filter__rule" data-rule={r.id}>
                  {join}
                  <div className="k-filter__controls" role="group" aria-label={ruleLabel}>
                    <Select native className="k-filter__field" aria-label={M.filter.field} options={fields.map((x) => ({ value: x.name, label: x.label }))} value={f.name} disabled={disabled}
                      onChange={(e) => {
                        const nf = fields.find((x) => x.name === e.target.value)!;
                        const fresh = createFilterRule(nf);
                        patchRule(g.id!, r.id!, { field: nf.name, operator: fresh.operator, value: fresh.value });
                      }} />
                    <Select native className="k-filter__operator" aria-label={M.filter.operator} options={operatorsFor(f).map((o) => ({ value: o, label: M.filter.ops[o] }))} value={r.operator} disabled={disabled}
                      onChange={(e) => {
                        const op = e.target.value as FilterRule["operator"];
                        patchRule(g.id!, r.id!, { operator: op, value: coerceRuleValue(r.value, op) });
                      }} />
                    <div className="k-filter__value">{editor(g.id!, r, f, M.filter.value)}</div>
                  </div>
                  <button type="button" className="k-filter__remove" aria-label={M.filter.remove(ruleLabel)} disabled={disabled} onClick={() => remove(g.id!, r.id!, ruleLabel)}><Trash /></button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="k-filter__actions">
          <Button variant="tertiary" size="sm" iconStart={<Plus />} disabled={disabled || !fields.length} onClick={() => addRule(g.id!)}>{M.filter.addRule}</Button>
          {depth < maxDepth - 1 && <Button variant="tertiary" size="sm" iconStart={<Plus />} disabled={disabled || !fields.length} onClick={() => addGroup(g.id!)}>{M.filter.addGroup}</Button>}
          {depth > 0 && parentId && (
            <Button variant="tertiary" size="sm" iconStart={<Trash />} disabled={disabled} onClick={() => remove(parentId, g.id!, groupLabel)}>{M.filter.remove(groupLabel)}</Button>
          )}
          {depth === 0 && g.rules.length > 0 && (
            <Button variant="tertiary" size="sm" disabled={disabled} onClick={() => { set({ ...g, rules: [] }); setAnnounce(M.filter.cleared); focusNext.current = `[data-group="${g.id}"] > .k-filter__actions button`; }}>{M.filter.clear}</Button>
          )}
        </div>
      </div>
    );
  };

  const summaryId = `${base}-summary`;
  const summary = describeFilter(group, fields, { messages: M.filter, locale, digits, symbols });
  return (
    <div ref={root} id={id} className={cx("k-filter", className)} aria-describedby={showSummary ? summaryId : undefined}>
      {renderGroup(group, 0, null)}
      {showSummary && <p id={summaryId} className="k-filter__summary">{summary}</p>}
      <span className="k-sr-only" aria-live="polite">{announce}</span>
      {name && <input type="hidden" name={name} value={JSON.stringify(group)} />}
    </div>
  );
}

/** فیلد عددی با ارقام فارسی و جداکننده؛ متن تایپ‌شده نگه داشته و عدد گزارش می‌شود */
function NumberText({ value, onValue, disabled, "aria-label": aria }: { value: string | number | null | undefined; onValue: (v: number | null) => void; disabled?: boolean; "aria-label": string }) {
  const [text, setText] = useState(value === null || value === undefined ? "" : String(value));
  useEffect(() => {
    const n = parseNumber(text);
    if ((value ?? null) !== n) setText(value === null || value === undefined ? "" : String(value));
  }, [value]);
  return (
    <Input aria-label={aria} inputMode="decimal" value={text} disabled={disabled}
      onChange={(e) => {
        setText(e.target.value);
        onValue(parseNumber(e.target.value));
      }} />
  );
}
