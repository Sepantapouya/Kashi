"use client";

import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { formatNumber } from "@kashi-ui/persian";
import { arr, useFormReset } from "./utils.js";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faSlider } from "@kashi-ui/persian";

type Val = number | [number, number];
/** نوع مقدار فقط از value/defaultValue حدس زده شود، نه از onChange؛ وگرنه setState (که تابع هم می‌پذیرد) خطای نوع می‌دهد. با همهٔ نسخه‌های TypeScript کار می‌کند */
type NoInferVal<T> = [T][T extends unknown ? 0 : never];

export interface SliderProps<V extends Val = Val> {
  label?: ReactNode;
  /** یک عدد، یا [از، تا] برای بازه */
  value?: V;
  defaultValue?: V;
  onChange?: (value: NoInferVal<V>) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /** نمایش مقدار کنار برچسب @default true */
  showValue?: boolean;
  /** قالب نمایش؛ پیش‌فرض ارقام فارسی با جداکنندهٔ هزارگان */
  format?: (n: number) => string;
  /** برچسب‌های زیر نوار، مثل [0, 50, 100] */
  marks?: number[];
  disabled?: boolean;
  /** فقط‌خواندنی: مقدار دیده و با فرم ارسال می‌شود ولی عوض نمی‌شود */
  readOnly?: boolean;
  name?: string;
  className?: string;
  labels?: { from?: string; to?: string; separator?: string };
}

/** اسلایدر روی <input type="range"> بومی؛ با آرایهٔ دوتایی، بازه با دو دستگیره */
export function Slider<V extends Val>({
  label, value, defaultValue, onChange, min = 0, max = 100, step = 1, showValue = true,
  format, marks, disabled, readOnly, name, className, labels = {},
}: SliderProps<V>) {
  // مرز بی‌نهایت بازه نمی‌سازد؛ مثل نبودنش است
  if (!Number.isFinite(min)) min = 0;
  if (!Number.isFinite(max)) max = 100;
  const id = useId();
  const isRange = Array.isArray(value ?? defaultValue);
  const [inner, setInner] = useState<Val>(defaultValue ?? (isRange ? [min, max] : min));
  const root = useRef<HTMLDivElement>(null);
  useFormReset(root, () => setInner(inner));
  const current = (value ?? inner) as Val;
  // مقدار NaN (مثلاً از parseFloat روی رشتهٔ خالی) نوار را «NaN%» و ورودی را خالی می‌کرد
  const fin = (n: number, fallback: number) => (Number.isFinite(n) ? n : fallback);
  const [lo, hi] = Array.isArray(current) ? [fin(current[0], min), fin(current[1], max)] : [min, fin(current, min)];
  // min برابر max نوار را NaN می‌کرد و مقدار بیرون از بازه نوار را از ریل بیرون می‌برد
  const pct = (n: number) => {
    const p = ((n - min) / (max - min)) * 100;
    return `${max > min && Number.isFinite(p) ? Math.max(0, Math.min(100, p)) : 0}%`;
  };
  const M = useMessages({ common: faCommon, slider: faSlider });
  const { digits: D } = useKashiLocale();
  format ??= (x: number) => formatNumber(x, { digits: D });
  const { from = M.slider.from, to = M.slider.to, separator = M.common.range } = labels;

  const set = (next: Val) => {
    if (value === undefined) setInner(next);
    onChange?.(next as V);
  };

  const fill = { "--_from": isRange ? pct(lo) : "0%", "--_to": pct(hi) } as CSSProperties;
  const labelId = `${id}-label`;
  const input = (which: "lo" | "hi") => {
    const v = which === "lo" ? lo : hi;
    return (
      <input
        type="range"
        className="k-slider__input"
        min={min}
        max={max}
        step={step}
        value={v}
        disabled={disabled}
        aria-readonly={readOnly || undefined}
        name={name ? (isRange ? `${name}_${which === "lo" ? "min" : "max"}` : name) : undefined}
        aria-labelledby={isRange ? undefined : label ? labelId : undefined}
        aria-label={isRange ? `${which === "lo" ? from : to}${typeof label === "string" ? ` ${label}` : ""}` : undefined}
        aria-valuetext={format(v)}
        onChange={(e) => {
          if (readOnly) return;
          const n = Number(e.target.value);
          // دستگیره‌ها از روی هم رد نمی‌شوند
          if (!isRange) set(n);
          else set(which === "lo" ? [Math.min(n, hi), hi] : [lo, Math.max(n, lo)]);
        }}
      />
    );
  };

  return (
    <div ref={root} className={cx("k-slider", className)} data-range={isRange ? "" : undefined} data-readonly={readOnly || undefined}>
      {(label || showValue) && (
        <div className="k-slider__head">
          {label && <span className="k-label" id={labelId}>{label}</span>}
          {showValue && <span className="k-slider__value" aria-hidden="true">{isRange ? `${format(lo)}${separator}${format(hi)}` : format(hi)}</span>}
        </div>
      )}
      <div className="k-slider__track" style={fill}>
        <span className="k-slider__fill" aria-hidden="true" />
        {isRange && input("lo")}
        {input("hi")}
      </div>
      {marks && (
        <div className="k-slider__marks" aria-hidden="true">
          {arr(marks).map((m) => <span key={m}>{format(m)}</span>)}
        </div>
      )}
    </div>
  );
}
