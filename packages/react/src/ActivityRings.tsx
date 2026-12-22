"use client";

import type { CSSProperties, ReactNode } from "react";
import { formatNumber, faActivityRings } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { finite, arr } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export interface ActivityRing {
  label: string;
  value: number;
  /** هدف @default 100 */
  max?: number;
  /** هر رنگ CSS؛ پیش‌فرض به‌ترتیب رنگ‌های نمودار */
  color?: string;
  /** قالب عددها، مثل `(n) => `${n} لیوان`` */
  format?: (n: number) => string;
}

export interface ActivityRingsProps {
  /** یک تا چهار هدف؛ اولی بیرونی‌ترین حلقه */
  rings: ActivityRing[];
  /** نام فهرست برای صفحه‌خوان @default "پیشرفت" */
  "aria-label"?: string;
  /** عدد یا آیکون وسط */
  children?: ReactNode;
  /** «hidden» راهنما فقط برای صفحه‌خوان @default "side" */
  legend?: "side" | "bottom" | "hidden";
  /** قطر، هر طول CSS */
  size?: string;
  className?: string;
}

const COLORS = ["var(--k-chart-1)", "var(--k-chart-2)", "var(--k-chart-3)", "var(--k-chart-4)"];

/** حلقه‌های هم‌مرکز پیشرفت برای دو تا چهار هدف هم‌زمان؛ مقدارها در راهنما به‌صورت متن هم هستند */
export function ActivityRings({ rings: ringsProp, "aria-label": ariaLabel, children, legend = "side", size, className }: ActivityRingsProps) {
  const rings = arr(ringsProp);
  const M = useMessages({ activityRings: faActivityRings });
  const { digits } = useKashiLocale();
  const w = rings.length > 3 ? 8 : 10;
  return (
    <div className={cx("k-rings", legend === "bottom" && "k-rings--stacked", className)}>
      <div className="k-rings__chart" aria-hidden="true" style={size ? ({ "--k-activity-size": size } as CSSProperties) : undefined}>
        <svg viewBox="0 0 100 100">
          {rings.map((r, i) => {
            const radius = 50 - w / 2 - i * (w + 2);
            const max = finite(r.max ?? 100) || 1;
            const pct = Math.min(100, Math.max(0, (finite(r.value) / max) * 100));
            return (
              <g key={i} style={{ "--_c": r.color ?? COLORS[i % 4] } as CSSProperties} strokeWidth={w}>
                <circle className="k-rings__track" cx="50" cy="50" r={radius} />
                <circle className="k-rings__fill" cx="50" cy="50" r={radius} pathLength={100} data-empty={pct <= 0 ? "" : undefined} style={{ "--_v": pct.toFixed(2) } as CSSProperties} />
              </g>
            );
          })}
        </svg>
        {children != null && <div className="k-rings__center">{children}</div>}
      </div>
      <ul className={cx("k-rings__legend", legend === "hidden" && "k-sr-only")} role="list" aria-label={ariaLabel ?? M.activityRings.label}>
        {rings.map((r, i) => {
          const f = r.format ?? ((x: number) => formatNumber(Math.round(x * 100) / 100, { digits }));
          return (
            <li key={i} className="k-rings__item">
              <span className="k-rings__dot" aria-hidden="true" style={{ "--_c": r.color ?? COLORS[i % 4] } as CSSProperties} />
              <span className="k-rings__label">{r.label}</span>
              <span className="k-rings__value">{M.activityRings.of(f(finite(r.value)), f(finite(r.max ?? 100)))}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
