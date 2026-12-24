"use client";

import { arr } from "./utils.js";
import { useState, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale } from "./KashiProvider.js";

export interface ChipOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  /** تعداد نتیجه‌ها کنار برچسب */
  count?: number;
  disabled?: boolean;
}

export interface ChipGroupProps {
  options: ChipOption[];
  /** مقدارهای انتخاب‌شده */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** فقط یک انتخاب؛ کلیک دوباره انتخاب را برمی‌دارد */
  single?: boolean;
  /** فقط‌خواندنی: انتخاب‌ها دیده می‌شوند ولی عوض نمی‌شوند */
  readOnly?: boolean;
  /** «solid» چیپ روشن پررنگ می‌شود @default "soft" */
  variant?: "soft" | "solid";
  /** @default "md" */
  size?: "sm" | "md";
  "aria-label"?: string;
  className?: string;
}

const Check = () => (
  <svg className="k-chip__check" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg>
);

/** چیپ‌های فیلتر روشن و خاموش‌شونده، مثل دسته‌بندی‌ها یا وضعیت سفارش */
export function ChipGroup({ options: optionsProp, value, defaultValue = [], onChange, single, readOnly, variant = "soft", size = "md", "aria-label": ariaLabel, className }: ChipGroupProps) {
  const options = arr(optionsProp);
  const { n } = useKashiLocale();
  const [inner, setInner] = useState(() => arr(defaultValue));
  const current = value ?? inner;
  const toggle = (v: string) => {
    if (readOnly) return;
    const on = current.includes(v);
    const next = single ? (on ? [] : [v]) : on ? current.filter((x) => x !== v) : [...current, v];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return (
    <div role="group" aria-label={ariaLabel} aria-readonly={readOnly || undefined} data-readonly={readOnly || undefined} className={cx("k-chips", variant === "solid" && "k-chips--solid", size === "sm" && "k-chips--sm", className)}>
      {options.map((o) => (
        <button key={o.value} type="button" className="k-chip" aria-pressed={current.includes(o.value)} disabled={o.disabled} onClick={() => toggle(o.value)}>
          <Check />
          {o.icon}
          {o.label}
          {o.count !== undefined && <span className="k-chip__count">{n(o.count)}</span>}
        </button>
      ))}
    </div>
  );
}
