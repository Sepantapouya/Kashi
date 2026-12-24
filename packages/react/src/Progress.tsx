"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { Shamse } from "./StepMark.js";
import { cx } from "./cx.js";
import { finite } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon } from "@kashi-ui/persian";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** مقدار؛ بدون آن نوار «نامعین» است */
  value?: number;
  /** @default 100 */
  max?: number;
  /** برچسب بالای نوار؛ اگر نمی‌دهید aria-label بدهید */
  label?: ReactNode;
  /** نمایش درصد کنار برچسب */
  showValue?: boolean;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  tone?: "brand" | "success" | "warning" | "error";
  /** «circular»: حلقهٔ پیشرفت با درصد در وسط @default "linear" */
  variant?: "linear" | "circular";
  /** راه‌راه متحرک، برای کاری که همین حالا پیش می‌رود (فقط خطی) */
  striped?: boolean;
  /** نوار به این تعداد تکه بریده می‌شود، مثل «۳ از ۵ مرحله» (فقط خطی) */
  segments?: number;
}

export function Progress({ value, max = 100, label, showValue, size = "md", tone = "brand", variant = "linear", striped, segments, className, "aria-label": ariaLabel, ...rest }: ProgressProps) {
  const M = useMessages({ common: faCommon });
  const { n } = useKashiLocale();
  // max صفر (مثلاً «۰ از ۰ فایل») به‌جای «NaN٪» صفر درصد است
  if (value !== undefined) value = finite(value);
  const pct = value === undefined ? undefined : max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const text = pct === undefined ? undefined : M.common.percent(n(Math.round(pct)));
  if (variant === "circular") {
    const r = 16;
    const c = 2 * Math.PI * r;
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
        aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
        className={cx("k-progress-ring", size !== "md" && `k-progress-ring--${size}`, tone !== "brand" && `k-progress--${tone}`, pct === undefined && "k-progress-ring--indeterminate", className)}
        {...rest}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle className="k-progress-ring__track" cx="20" cy="20" r={r} />
          <circle className="k-progress-ring__bar" cx="20" cy="20" r={r} strokeDasharray={c} strokeDashoffset={pct === undefined ? c * 0.7 : c * (1 - pct / 100)} />
        </svg>
        {showValue && text && <span className="k-progress-ring__value" aria-hidden="true">{text}</span>}
      </div>
    );
  }
  const parts = Number.isFinite(segments) && segments! >= 2 ? Math.min(Math.floor(segments!), 50) : undefined;
  const bar = (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={text}
      aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
      className={cx("k-progress", size !== "md" && `k-progress--${size}`, tone !== "brand" && `k-progress--${tone}`, striped && "k-progress--striped", !!parts && "k-progress--segments", !label && className)}
      {...rest}
      style={parts ? ({ "--_n": parts, ...rest.style } as CSSProperties) : rest.style}
    >
      <div className="k-progress__bar" style={pct === undefined ? undefined : ({ "--k-value": `${pct}%` } as CSSProperties)} />
    </div>
  );
  if (!label) return bar;
  return (
    <div className={cx("k-progress-field", className)}>
      <div className="k-progress-field__head" aria-hidden="true">
        <span className="k-progress-field__label">{label}</span>
        {showValue && text && <span className="k-progress-field__value">{text}</span>}
      </div>
      {bar}
    </div>
  );
}

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** @default "در حال بارگذاری" */
  label?: string;
  size?: "sm" | "md" | "lg";
  /** حلقه، سه نقطه یا شمسهٔ کاشی @default "ring" */
  variant?: "ring" | "dots" | "star";
}

/** اسپینر با متن صفحه‌خوان */
export function Spinner({ label, size = "md", variant = "ring", className, ...rest }: SpinnerProps) {
  const M = useMessages({ common: faCommon });
  label ??= M.common.loading;
  return (
    <span role="status" className={className} {...rest}>
      <span className={cx("k-spinner", size !== "md" && `k-spinner--${size}`, variant !== "ring" && `k-spinner--${variant}`)} aria-hidden="true">{variant === "star" && <Shamse />}</span>
      <span className="k-sr-only">{label}</span>
    </span>
  );
}
