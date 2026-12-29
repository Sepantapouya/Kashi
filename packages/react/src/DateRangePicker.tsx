"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { faDateRange, fiscalYearOf, fiscalYearRange, formatJalali, jalaliSeason, seasonRange, toFaDigits, toGregorian, toISODate, toJalali, type KashiMessages } from "@kashi-ui/persian";
import { Calendar, type CalendarLabels, type CalendarProps } from "./Calendar.js";
import { Field } from "./Field.js";
import { cx } from "./cx.js";
import { keepInView, validDate, focusLeft, useFormReset } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon } from "@kashi-ui/persian";

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DateRangePreset {
  label: string;
  /** بازه را بر اساس امروز می‌سازد */
  range: (today: Date) => { start: Date; end: Date };
}

const day = (d: Date, add = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + add);

/** میان‌برهای پیش‌فرض با ماه‌های شمسی، با متن‌های یک زبان */
const presetsFor = (m: KashiMessages["dateRange"], n: (v: number) => string): DateRangePreset[] => [
  { label: m.last7(n(7)), range: (t) => ({ start: day(t, -6), end: t }) },
  { label: m.last30(n(30)), range: (t) => ({ start: day(t, -29), end: t }) },
  {
    label: m.thisMonth,
    range: (t) => {
      const { jy, jm } = toJalali(t);
      return { start: toGregorian(jy, jm, 1), end: t };
    },
  },
  {
    label: m.lastMonth,
    range: (t) => {
      const { jy, jm } = toJalali(t);
      const [py, pm] = jm === 1 ? [jy - 1, 12] : [jy, jm - 1];
      return { start: toGregorian(py, pm, 1), end: day(toGregorian(jy, jm, 1), -1) };
    },
  },
];

const span = (r: { from: Date; to: Date }) => ({ start: r.from, end: r.to });

/**
 * میان‌برهای گزارش‌گیری: امروز، ۷ و ۳۰ روز، این ماه و ماه قبل، فصل جاری و قبلی، سال مالی جاری و قبلی.
 * startMonth ماه شروع سال مالی است (۱ = فروردین؛ برای سال مالی تیرماهی ۴).
 */
export function fiscalRangePresets(
  { messages = faDateRange, n = (v: number) => toFaDigits(v), startMonth = 1, today = new Date() }:
  { messages?: KashiMessages["dateRange"]; n?: (v: number) => string; startMonth?: number; today?: Date } = {},
): DateRangePreset[] {
  const fy = fiscalYearOf(today, startMonth);
  return [
    { label: messages.today, range: (t) => ({ start: day(t), end: day(t) }) },
    ...presetsFor(messages, n),
    { label: messages.thisSeason, range: (t) => { const { jy, season } = jalaliSeason(t); return span(seasonRange(jy, season)); } },
    {
      label: messages.lastSeason,
      range: (t) => { const { jy, season } = jalaliSeason(t); return span(season === 1 ? seasonRange(jy - 1, 4) : seasonRange(jy, season - 1)); },
    },
    { label: messages.fiscalYear(n(fy)), range: (t) => span(fiscalYearRange(fiscalYearOf(t, startMonth), startMonth)) },
    { label: messages.fiscalYear(n(fy - 1)), range: (t) => span(fiscalYearRange(fiscalYearOf(t, startMonth) - 1, startMonth)) },
  ];
}

/** میان‌برهای پیش‌فرض به فارسی؛ بدون presets، کامپوننت همین‌ها را به زبان KashiProvider نشان می‌دهد */
export const defaultRangePresets: DateRangePreset[] = presetsFor(faDateRange, (v) => toFaDigits(v));

export interface DateRangePickerProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** میان‌برهای کنار تقویم؛ [] برای حذف */
  presets?: DateRangePreset[];
  /**
   * میان‌برهای گزارش‌گیری: فصل جاری و قبلی و سال مالی جاری و قبلی هم اضافه می‌شوند.
   * عدد = ماه شروع سال مالی (پیش‌فرض ۱، فروردین). وقتی presets داده شود اثری ندارد.
   */
  fiscalPresets?: boolean | number;
  /** «امروز» برای میان‌برها (پیش‌فرض تاریخ دستگاه)؛ برای آزمون و نمایش ثابت */
  today?: Date;
  /** @default "fa" */
  digits?: "fa" | "latin";
  /** با name، دو فیلد پنهان name_start و name_end به شکل YYYY-MM-DD ساخته می‌شود */
  name?: string;
  disabled?: boolean;
  /** فقط‌خواندنی: مقدار دیده و با فرم ارسال می‌شود ولی عوض نمی‌شود */
  readOnly?: boolean;
  id?: string;
  className?: string;
  calendarLabels?: CalendarLabels;
  /** تعطیلات در تقویم؛ مثل Calendar */
  holidays?: CalendarProps["holidays"];
  labels?: { placeholder?: string; separator?: string; apply?: string; cancel?: string; presets?: string; pickEnd?: string };
}

/**
 * انتخاب بازهٔ تاریخ شمسی: کلیک اول شروع، کلیک دوم پایان؛ پیش از تأیید، بازه با حرکت موس پیش‌نمایش می‌شود.
 * تغییرها فقط با «تأیید» ثبت می‌شوند.
 */
export function DateRangePicker({
  label, hint, error, value, defaultValue = { start: null, end: null }, onChange, min, max, isDateDisabled, holidays,
  presets, fiscalPresets, today: todayGiven, digits, name, disabled, readOnly, id, className, calendarLabels, labels = {},
}: DateRangePickerProps) {
  const todayProp = validDate(todayGiven) ?? undefined;
  const M = useMessages({ common: faCommon, dateRange: faDateRange });
  const { digits: D, locale, n: N } = useKashiLocale();
  digits ??= D;
  presets ??= fiscalPresets
    ? fiscalRangePresets({ messages: M.dateRange, n: N, startMonth: typeof fiscalPresets === "number" ? fiscalPresets : 1, today: todayProp ?? new Date() })
    : presetsFor(M.dateRange, N);
  const autoId = useId();
  const triggerId = id ?? autoId;
  const popoverId = `${triggerId}-popover`;
  const {
    placeholder = M.dateRange.placeholder, separator = M.common.range, apply = M.common.confirm, cancel = M.common.cancel,
    presets: presetsLabel = M.dateRange.presets, pickEnd = M.dateRange.pickEnd,
  } = labels;
  const [inner, setInner] = useState<DateRange>(defaultValue ?? { start: null, end: null });
  const raw = value ?? inner;
  const current = { start: validDate(raw.start), end: validDate(raw.end) };
  const [draft, setDraft] = useState<DateRange>(current);
  const [open, setOpen] = useState(false);
  // با انتخاب میان‌بر، تقویم دوباره ساخته می‌شود تا به ماه آن بازه برود
  const [nav, setNav] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useFormReset(wrap, () => setInner(inner));

  const fmt = (d: Date) => formatJalali(d, { digits, locale });
  const text = current.start && current.end ? `${fmt(current.start)}${separator}${fmt(current.end)}` : null;

  const close = (focus = true) => {
    setOpen(false);
    if (focus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    setDraft(current);
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const pick = (d: Date) => {
    // کلیک اول یا کلیک پس از بازهٔ کامل: شروع تازه؛ کلیک دوم پایان (اگر قبل از شروع بود، جابه‌جا می‌شوند)
    if (!draft.start || draft.end) setDraft({ start: d, end: null });
    else setDraft(d < draft.start ? { start: d, end: draft.start } : { start: draft.start, end: d });
  };

  const commit = (r: DateRange) => {
    if (value === undefined) setInner(r);
    onChange?.(r);
    close();
  };

  const today = day(todayProp ?? new Date());
  const activePreset = presets.findIndex((p) => {
    const r = p.range(today);
    return draft.start?.getTime() === r.start.getTime() && draft.end?.getTime() === r.end.getTime();
  });

  return (
    <Field id={triggerId} label={label} hint={hint} error={error} className={className}>
      <div className="k-datepicker k-daterange" ref={wrap} data-readonly={readOnly || undefined}>
        <div className="k-select">
          <button
            ref={trigger}
            id={triggerId}
            type="button"
            className="k-select__control k-daterange__trigger"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? popoverId : undefined}
            aria-invalid={error ? true : undefined}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            data-placeholder={text ? undefined : ""}
            onClick={() => !readOnly && setOpen((o) => !o)}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4.5" width="14" height="12.5" rx="2" /><path d="M3 8.5h14M7 3v3M13 3v3" />
            </svg>
            <span>{text ?? placeholder}</span>
          </button>
        </div>
        {name && (
          <>
            <input type="hidden" name={`${name}_start`} value={current.start ? toISODate(current.start) : ""} />
            <input type="hidden" name={`${name}_end`} value={current.end ? toISODate(current.end) : ""} />
          </>
        )}
        {open && (
          <div
            ref={keepInView}
            id={popoverId}
            role="dialog"
            aria-label={typeof label === "string" ? label : placeholder}
            className="k-datepicker__popover k-daterange__popover"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                close();
              }
            }}
            onBlur={(e) => {
              if (focusLeft(wrap.current, e.relatedTarget)) setOpen(false);
            }}
          >
            {presets.length > 0 && (
              <ul className="k-daterange__presets" role="list" aria-label={presetsLabel}>
                {presets.map((p, i) => (
                  <li key={p.label}>
                    <button type="button" className="k-daterange__preset" aria-pressed={i === activePreset} onClick={() => {
                      setDraft(p.range(today));
                      setNav((n) => n + 1);
                    }}>
                      {p.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="k-daterange__main">
              <Calendar
                key={nav}
                range={draft}
                value={draft.end ?? draft.start}
                onChange={pick}
                min={min}
                max={max}
                isDateDisabled={isDateDisabled}
            holidays={holidays}
                digits={digits}
                labels={calendarLabels}
                autoFocus
              />
              <div className="k-daterange__footer">
                <span className="k-daterange__summary" aria-live="polite">
                  {draft.start && draft.end ? `${fmt(draft.start)}${separator}${fmt(draft.end)}` : draft.start ? pickEnd : ""}
                </span>
                <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={() => close()}>{cancel}</button>
                <button type="button" className={cx("k-btn k-btn--primary k-btn--sm")} disabled={!draft.start || !draft.end} onClick={() => commit(draft)}>{apply}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Field>
  );
}
