"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { faDateTime, formatJalali, toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { DatePicker } from "./DatePicker.js";
import { TimeInput } from "./TimeInput.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { validDate, useFormReset } from "./utils.js";

export interface DateTimePickerProps {
  /** عنوان کل (legend)، مثل «زمان نوبت» */
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  value?: Date | null;
  defaultValue?: Date | null;
  /** تاریخ و ساعت با هم؛ تا تاریخ انتخاب نشده null */
  onChange?: (value: Date | null) => void;
  /** ساعتی که پس از انتخاب تاریخ، اگر ساعت خالی باشد، گذاشته می‌شود ("HH:MM") */
  defaultTime?: string;
  /** کمینه و بیشینهٔ تاریخ */
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** کمینه و بیشینهٔ ساعت در هر روز، مثل ساعت کاری ("HH:MM") */
  minTime?: string;
  maxTime?: string;
  /** گام ساعت به دقیقه */
  step?: number;
  /** نام فیلد پنهان فرم (ISO 8601) */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  digits?: "fa" | "latin";
  /** برچسب دو فیلد */
  dateLabel?: string;
  timeLabel?: string;
  /** خلاصهٔ «۲۵ آذر ۱۴۰۵، ساعت ۱۰:۳۰» زیر فیلدها */
  showSummary?: boolean;
  className?: string;
}

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/**
 * تاریخ شمسی و ساعت با هم، برای نوبت‌دهی و رزرو: دو فیلد کنار هم زیر یک fieldset با legend
 * (DatePicker با تقویم و TimeInput با ↑↓ و گام دقیقه)؛ مقدار یک Date است. در ظرف باریک دو فیلد زیر هم می‌آیند.
 */
const pad = (n: number) => String(n).padStart(2, "0");
/** «2026-12-15T10:30» به ساعت محلی، مثل input[type=datetime-local] و kashi-date-time-picker */
const localISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function DateTimePicker({
  label, hint, error, value: valueProp, defaultValue = null, onChange, defaultTime = "09:00", min, max, isDateDisabled, minTime, maxTime,
  step = 15, name, required, disabled, digits, dateLabel, timeLabel, showSummary = true, className,
}: DateTimePickerProps) {
  const M = useMessages({ dateTime: faDateTime });
  const { locale, digits: ctxDigits } = useKashiLocale();
  const d = digits ?? ctxDigits;
  const id = useId();
  const controlled = valueProp !== undefined;
  const [inner, setInner] = useState<Date | null>(validDate(defaultValue));
  const value = controlled ? validDate(valueProp) : inner;
  const [date, setDate] = useState<Date | null>(value);
  const [time, setTime] = useState<string | null>(value ? hhmm(value) : null);
  const [needDate, setNeedDate] = useState(false);
  const root = useRef<HTMLFieldSetElement>(null);
  const resets = useFormReset(root, () => { setInner(inner); setDate(date); setTime(time); setNeedDate(false); });

  // همگام با مقدار کنترل‌شده
  useEffect(() => {
    if (!controlled) return;
    setDate(value);
    setTime(value ? hhmm(value) : null);
  }, [controlled, value?.getTime(), resets]);

  const combine = (day: Date | null, t: string | null): Date | null => {
    if (!day) return null;
    const [h, m] = (t ?? defaultTime).split(":").map(Number);
    const out = new Date(day);
    out.setHours(h || 0, m || 0, 0, 0);
    return out;
  };
  const emit = (day: Date | null, t: string | null) => {
    const next = combine(day, t);
    if (!controlled) setInner(next);
    onChange?.(next);
  };

  const summary = value
    ? M.dateTime.summary(formatJalali(value, { style: "long", locale, digits: d }), d === "fa" ? toFaDigits(hhmm(value)) : hhmm(value))
    : null;
  return (
    <fieldset ref={root} className={cx("k-datetime", className)} disabled={disabled} aria-describedby={[error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined}>
      {label && <legend className="k-datetime__legend">{label}{required && <span className="k-label__required" aria-hidden="true">*</span>}</legend>}
      <div className="k-datetime__row">
        <DatePicker
          label={dateLabel ?? M.dateTime.date}
          value={date}
          onChange={(day) => {
            setDate(day);
            setNeedDate(false);
            if (day && !time) setTime(defaultTime);
            emit(day, time ?? (day ? defaultTime : null));
          }}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          required={required}
          digits={digits}
          error={needDate ? M.dateTime.needDate : undefined}
        />
        <TimeInput
          label={timeLabel ?? M.dateTime.time}
          value={time}
          onChange={(t) => {
            setTime(t);
            if (!date && t) setNeedDate(true);
            emit(date, t);
          }}
          step={step}
          min={minTime}
          max={maxTime}
          required={required}
          digits={digits}
        />
      </div>
      {hint && !error && <p id={`${id}-hint`} className="k-hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="k-hint k-hint--error">{error}</p>}
      {showSummary && summary && <p className="k-datetime__summary" aria-live="polite">{summary}</p>}
      {name && <input type="hidden" name={name} value={value ? localISO(value) : ""} />}
    </fieldset>
  );
}
