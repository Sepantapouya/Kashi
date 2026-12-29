"use client";

import { forwardRef, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { formatJalali, parseJalali, toISODate } from "@kashi-ui/persian";
import { Calendar, sameDay, type CalendarLabels, type CalendarProps } from "./Calendar.js";
import { Input, type InputProps } from "./Input.js";
import { keepInView, mergeRefs, useIsomorphicLayoutEffect, validDate, focusLeft, useFormReset } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faDatePicker } from "@kashi-ui/persian";

type Base = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "addonEnd" | "min" | "max">;

const dayOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export interface DatePickerProps extends Base {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** @default "fa" */
  digits?: "fa" | "latin";
  yearRange?: [number, number];
  /** @default "این تاریخ معتبر نیست؛ آن را به شکل ۱۴۰۳/۰۵/۱۲ وارد کنید." */
  invalidMessage?: ReactNode;
  /** نام دکمهٔ باز کردن تقویم @default "انتخاب تاریخ از تقویم" */
  openLabel?: string;
  /** @default "امروز" */
  todayLabel?: string;
  calendarLabels?: CalendarLabels;
  /** تعطیلات در تقویم؛ مثل Calendar */
  holidays?: CalendarProps["holidays"];
}

/**
 * انتخاب تاریخ شمسی: تایپ مستقیم (۱۴۰۳/۰۵/۱۲) یا انتخاب از تقویم.
 * با name، مقدار میلادی به شکل YYYY-MM-DD در فرم ارسال می‌شود.
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  {
    value, defaultValue = null, onChange, min, max, isDateDisabled, holidays, digits, yearRange,
    invalidMessage, openLabel,
    todayLabel, calendarLabels, error, name, onBlur, onKeyDown, placeholder, readOnly, ...rest
  },
  ref,
) {
  const M = useMessages({ common: faCommon, datePicker: faDatePicker });
  const { digits: D, locale } = useKashiLocale();
  digits ??= D;
  invalidMessage ??= M.datePicker.invalid;
  openLabel ??= M.datePicker.open;
  todayLabel ??= M.common.today;
  const id = useId();
  const popoverId = `${id}-calendar`;
  const [inner, setInner] = useState<Date | null>(defaultValue);
  const selected = validDate(value !== undefined ? value : inner);
  const fmt = (d: Date | null) => (d ? formatJalali(d, { digits }) : "");
  const [text, setText] = useState(() => fmt(selected));
  const [invalid, setInvalid] = useState(false);
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const resets = useFormReset(wrap, () => setInner(inner));

  // همگام‌سازی متن با مقدار کنترل‌شده
  useEffect(() => {
    setText(fmt(selected));
    setInvalid(false);
  }, [selected?.getTime(), digits, resets]);

  // تقویم درست زیر کادر فیلد باز می‌شود (نه زیر متن راهنما)
  useIsomorphicLayoutEffect(() => {
    if (!open || !wrap.current) return;
    const box = wrap.current.querySelector(".k-input") as HTMLElement | null;
    if (box) setTop(box.offsetTop + box.offsetHeight + 6);
  }, [open]);

  // بستن با کلیک بیرون
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // مرز با روز سنجیده می‌شود، مثل خود تقویم: با min={new Date()} نوشتن تاریخ امروز خطا می‌داد
  const outOfRange = (d: Date) => {
    const lo = validDate(min), hi = validDate(max);
    return (!!lo && d < dayOf(lo)) || (!!hi && d > dayOf(hi)) || !!isDateDisabled?.(d);
  };
  const commit = (d: Date | null) => {
    if (value === undefined) setInner(d);
    setText(fmt(d));
    setInvalid(false);
    if (!sameDay(d, selected) || (d === null) !== (selected === null)) onChange?.(d);
  };

  /** متن تایپ‌شده را ثبت می‌کند؛ با بیرون رفتن از فیلد و با Enter، تا فرم با مقدار قبلی ارسال نشود */
  const settle = (typed: string) => {
    const t = typed.trim();
    if (!t) return commit(null);
    const d = parseJalali(t);
    if (d && !outOfRange(d)) commit(d);
    else setInvalid(true);
  };

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div className="k-datepicker" ref={wrap}>
      <Input
        ref={mergeRefs(ref, inputRef)}
        type="text"
        dir="ltr"
        autoComplete="off"
        placeholder={placeholder ?? (digits === "fa" ? "۱۴۰۳/۰۱/۰۱" : "1403/01/01")}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={(e) => {
          settle(e.target.value);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !readOnly) settle(e.currentTarget.value);
          onKeyDown?.(e);
        }}
        error={error ?? (invalid ? invalidMessage : undefined)}
        readOnly={readOnly}
        addonEnd={readOnly ? undefined :
          <button
            ref={button}
            type="button"
            className="k-btn k-btn--tertiary k-btn--icon k-btn--sm k-datepicker__toggle"
            aria-label={selected ? `${openLabel}${M.common.list}${formatJalali(selected, { style: "full", digits, locale })}` : openLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? popoverId : undefined}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4.5" width="14" height="12.5" rx="2" /><path d="M3 8.5h14M7 3v3M13 3v3" />
            </svg>
          </button>
        }
        {...rest}
      />
      {name && <input type="hidden" name={name} value={selected ? toISODate(selected) : ""} />}

      {open && (
        <div
          ref={keepInView}
          id={popoverId}
          className="k-datepicker__popover"
          role="dialog"
          aria-label={openLabel}
          style={{ insetBlockStart: top }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
          onBlur={(e) => {
            // اگر فوکوس (با Tab) از تقویم و کل فیلد بیرون رفت، ببند؛ کلیک بیرون را pointerdown می‌گیرد
            if (focusLeft(wrap.current, e.relatedTarget)) setOpen(false);
          }}
        >
          <Calendar
            value={selected}
            onChange={(d) => {
              commit(d);
              close();
            }}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            holidays={holidays}
            digits={digits}
            yearRange={yearRange}
            labels={calendarLabels}
            autoFocus
            footer={
              <button
                type="button"
                className="k-btn k-btn--link"
                disabled={outOfRange(dayOf(new Date()))}
                onClick={() => {
                  commit(dayOf(new Date()));
                  close();
                }}
              >
                {todayLabel}
              </button>
            }
          />
        </div>
      )}
    </div>
  );
});
