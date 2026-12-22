"use client";

import type { CSSProperties, ReactNode } from "react";
import { formatNumber, faCommon, faGauge } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { finite } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export interface GaugeProps {
  label: ReactNode;
  value: number;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** مرز هشدار؛ بدون آن وضعیت نمایش داده نمی‌شود. اگر از critical بزرگ‌تر باشد، «کم بودن» بد است (مثل شارژ باتری) */
  warning?: number;
  /** مرز بحرانی */
  critical?: number;
  /** «half» نیم‌دایره @default "arc" */
  shape?: "arc" | "half";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** قالب عدد وسط */
  format?: (n: number) => string;
  /** واحد زیر عدد، مثل «درجه» */
  unit?: string;
  /** رنگ کمان وقتی وضعیت عادی است (هر رنگ CSS) */
  color?: string;
  labels?: { ok?: string; warning?: string; critical?: string };
  className?: string;
}

/** نقطهٔ روی دایرهٔ به مرکز ۵۰٬۵۰؛ زاویه از پایین، ساعت‌گرد */
const at = (deg: number, r: number) => {
  const a = ((deg + 90) * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
};

/** سنجهٔ کمانی یک مقدار، مثل امتیاز اعتباری یا مصرف پردازنده؛ وضعیت با آیکون و متن هم گفته می‌شود، نه فقط رنگ */
export function Gauge({ label, value, min = 0, max = 100, warning, critical, shape = "arc", size = "md", format, unit, color, labels = {}, className }: GaugeProps) {
  const M = useMessages({ common: faCommon, gauge: faGauge });
  const { digits } = useKashiLocale();
  format ??= (x: number) => formatNumber(Math.round(x * 100) / 100, { digits });
  const span = max - min || 1;
  const v = Math.min(max, Math.max(min, finite(value)));
  const pct = ((v - min) / span) * 100;
  const low = warning !== undefined && critical !== undefined && critical < warning;
  const past = (t?: number) => t !== undefined && (low ? v <= t : v >= t);
  const status = past(critical) ? "critical" : past(warning) ? "warning" : "ok";
  const known = warning !== undefined || critical !== undefined;
  const text = labels[status] ?? M.gauge[status];
  const [from, to] = shape === "half" ? [90, 270] : [45, 315];
  const d = `M ${at(from, 44)} A 44 44 0 ${to - from > 180 ? 1 : 0} 1 ${at(to, 44)}`;
  const mark = (t: number) => {
    const deg = from + ((Math.min(max, Math.max(min, t)) - min) / span) * (to - from);
    return <path key={t} className="k-gauge__mark" d={`M ${at(deg, 39)} L ${at(deg, 49)}`} />;
  };
  const shown = format(v);
  return (
    <div className={cx("k-gauge", shape === "half" && "k-gauge--half", size !== "md" && `k-gauge--${size}`, className)} data-status={known ? status : undefined} style={color ? ({ "--k-gauge-color": color } as CSSProperties) : undefined}>
      <div
        className="k-gauge__dial"
        role="meter"
        aria-label={typeof label === "string" ? label : undefined}
        aria-valuenow={v}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={`${shown}${unit ? ` ${unit}` : ""}${known ? `${M.common.list}${text}` : ""}`}
      >
        <svg viewBox={shape === "half" ? "0 0 100 55" : "0 0 100 86"} aria-hidden="true">
          <path className="k-gauge__track" d={d} />
          <path className="k-gauge__fill" d={d} pathLength={100} data-empty={pct <= 0 ? "" : undefined} style={{ "--_v": pct.toFixed(2) } as CSSProperties} />
          {[warning, critical].filter((t): t is number => t !== undefined).map(mark)}
        </svg>
        <div className="k-gauge__center" aria-hidden="true">
          <span className="k-gauge__value">{shown}</span>
          {unit && <span className="k-gauge__unit">{unit}</span>}
        </div>
      </div>
      <span className="k-gauge__label">{label}</span>
      {known && (
        <p className="k-gauge__status" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={status === "ok" ? "m5 10.5 3.2 3L15 7" : "M10 3 2.5 16.5h15ZM10 8v4M10 14.5h.01"} /></svg>
          {text}
        </p>
      )}
    </div>
  );
}
