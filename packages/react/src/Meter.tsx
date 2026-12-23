"use client";

import type { ReactNode } from "react";
import { formatNumber, toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { finite } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faMeter } from "@kashi-ui/persian";

export interface MeterProps {
  label: ReactNode;
  value: number;
  /** @default 100 */
  max?: number;
  /** از این مقدار به بعد هشدار (زرد) @default ۸۰٪ max */
  warning?: number;
  /** از این مقدار به بعد بحرانی (قرمز) @default ۹۵٪ max */
  critical?: number;
  /** قالب مقدار، مثل «۴٫۲ گیگابایت» */
  format?: (n: number) => string;
  className?: string;
  labels?: { ok?: string; warning?: string; critical?: string; of?: string };
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

/** سنجهٔ یک مقدار در برابر سقف، مثل فضای ذخیره یا سهمیهٔ پیامک؛ وضعیت با متن و آیکون، نه فقط رنگ */
export function Meter({ label, value, max = 100, warning = max * 0.8, critical = max * 0.95, format, className, labels = {} }: MeterProps) {
  if (max == null || !Number.isFinite(max)) max = 100;
  const M = useMessages({ common: faCommon, meter: faMeter });
  const { n, digits: D } = useKashiLocale();
  format ??= (x: number) => formatNumber(Math.round(x * 100) / 100, { digits: D });
  const { ok = M.meter.ok, warning: warnText = M.meter.warning, critical: critText = M.meter.critical, of } = labels;
  // سهمیهٔ صفر (max=0) پیش‌تر «NaN٪» می‌داد
  const share = (x: number) => (max > 0 ? Math.min(100, Math.max(0, finite((x / max) * 100))) : 0);
  const v = Math.min(max, Math.max(0, finite(value)));
  // بدون سقف، «۰ از ۰» پر نیست؛ وضعیت فقط وقتی معنا دارد که سقفی باشد
  const status = max > 0 && v >= critical ? "critical" : max > 0 && v >= warning ? "warning" : "ok";
  const pct = Math.round(share(v));
  const text = { ok, warning: warnText, critical: critText }[status];
  return (
    <div className={cx("k-meter", className)} data-status={status}>
      <div className="k-meter__head">
        <span className="k-meter__label">{label}</span>
        {/* «۷۰ از ۱۰۰»: بدون labels.of، «از» از پیام‌های محلی می‌آید (قبلاً خالی می‌ماند و «۷۰ ۱۰۰» دیده می‌شد) */}
        <span className="k-meter__value">{format(v)} <span>{of !== undefined ? `${of} ${format(max)}` : M.common.of("", format(max)).trim()}</span></span>
      </div>
      <div
        className="k-meter__track"
        role="meter"
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={`${of ? `${format(v)} ${of} ${format(max)}` : M.common.of(format(v), format(max))}${M.common.list}${M.common.percent(n(pct))}${M.common.list}${text}`}
        aria-label={typeof label === "string" ? label : undefined}
      >
        <span className="k-meter__fill" style={{ inlineSize: `${pct}%` }} />
        <span className="k-meter__mark" style={{ insetInlineStart: `${share(warning)}%` }} aria-hidden="true" />
      </div>
      <p className="k-meter__status" aria-hidden="true">
        <Icon d={status === "ok" ? "m5 10.5 3.2 3L15 7" : "M10 3 2.5 16.5h15ZM10 8v4M10 14.5h.01"} />
        {text} · {M.common.percent(n(pct))}
      </p>
    </div>
  );
}
