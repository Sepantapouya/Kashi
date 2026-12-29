"use client";

import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useIsomorphicLayoutEffect, arr, radioArrows, useFormReset } from "./utils.js";

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** نام دسترس‌پذیر وقتی label فقط آیکون است */
  "aria-label"?: string;
}

interface SegmentedBase {
  options: SegmentedOption[];
  /** نام گروه برای صفحه‌خوان (الزامی اگر برچسب دیداری ندارد) */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  name?: string;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** «brand» گزینهٔ انتخاب‌شده به رنگ برند، «outline» ریل با حاشیه @default "soft" */
  variant?: "soft" | "brand" | "outline";
  /** فقط آیکون دیده می‌شود؛ label برای صفحه‌خوان و راهنمای ماوس می‌ماند */
  iconOnly?: boolean;
  /** تمام‌عرض با بخش‌های هم‌اندازه */
  block?: boolean;
  disabled?: boolean;
  /** فقط‌خواندنی: انتخاب‌ها دیده می‌شوند ولی عوض نمی‌شوند */
  readOnly?: boolean;
  className?: string;
}

export interface SegmentedControlProps extends SegmentedBase {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

/** چندانتخابی: هر گزینه یک چک‌باکس مستقل است و هیچ‌کدام هم می‌تواند انتخاب نباشد */
export interface SegmentedMultipleProps extends SegmentedBase {
  multiple: true;
  value?: string[];
  /** @default [] */
  defaultValue?: string[];
  /** مقدارها به ترتیب گزینه‌ها */
  onChange?: (value: string[]) => void;
}

/**
 * انتخاب یکی از چند گزینهٔ کوتاه، مثل «فهرست / جدول / کارت»؛ روی رادیوی بومی با پیمایش ↑↓←→
 * با multiple چند گزینه هم‌زمان، روی چک‌باکس بومی: Tab بین گزینه‌ها و Space برای روشن و خاموش.
 */
export function SegmentedControl({
  options: optionsProp, multiple, value, defaultValue, onChange, name, size = "md", variant = "soft", iconOnly, block, disabled, readOnly, className,
  "aria-label": ariaLabel, "aria-labelledby": labelledBy,
}: SegmentedControlProps | SegmentedMultipleProps) {
  const options = arr(optionsProp);
  const autoName = useId();
  const [inner, setInner] = useState<string | string[] | undefined>(defaultValue ?? (multiple ? [] : options.find((o) => !o.disabled)?.value));
  const current = value ?? inner;
  const on = (v: string) => (multiple ? Array.isArray(current) && current.includes(v) : current === v);
  const pick = (v: string) => {
    const next = multiple ? options.filter((o) => on(o.value) !== (o.value === v)).map((o) => o.value) : v;
    if (value === undefined) setInner(next);
    (onChange as ((x: string | string[]) => void) | undefined)?.(next);
  };
  // ریزتعامل: دستگیرهٔ انتخاب با تغییر گزینه می‌لغزد؛ تا اندازه‌گیری نشده، سبک ایستای CSS نمایش داده می‌شود
  const ref = useRef<HTMLDivElement>(null);
  useFormReset(ref, () => setInner(inner));
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // چند انتخاب هم‌زمان دستگیرهٔ لغزان ندارد؛ هر گزینه زمینهٔ خودش را می‌گیرد
    if (multiple) return setBox(null);
    const measure = () => {
      const item = el.querySelector<HTMLElement>(".k-segmented__item:has(:checked)");
      setBox(item ? { x: item.offsetLeft, w: item.offsetWidth } : null);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [current, multiple]);
  return (
    <div
      ref={ref}
      role={multiple ? "group" : "radiogroup"}
      onKeyDown={multiple ? undefined : radioArrows}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-readonly={(!multiple && readOnly) || undefined}
      data-readonly={readOnly || undefined}
      className={cx("k-segmented", size !== "md" && `k-segmented--${size}`, variant !== "soft" && `k-segmented--${variant}`, iconOnly && "k-segmented--icons", block && "k-segmented--block", className)}
      data-indicator={box ? "" : undefined}
      style={box ? ({ "--_ix": `${box.x}px`, "--_iw": `${box.w}px` } as CSSProperties) : undefined}
    >
      {box && <span className="k-segmented__indicator" aria-hidden="true" />}
      {options.map((o) => (
        <label key={o.value} className="k-segmented__item" title={iconOnly && o.icon && typeof o.label === "string" ? o.label : undefined}>
          <input
            type={multiple ? "checkbox" : "radio"}
            className="k-sr-only"
            name={name ?? autoName}
            value={o.value}
            checked={on(o.value)}
            disabled={disabled || o.disabled}
            aria-label={o["aria-label"]}
            onChange={() => {
              if (!readOnly) pick(o.value);
            }}
          />
          {o.icon}
          {iconOnly && o.icon ? <span className="k-sr-only">{o.label}</span> : o.label}
        </label>
      ))}
    </div>
  );
}
