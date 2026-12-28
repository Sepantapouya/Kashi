"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { finite } from "./utils.js";
import { faCommon } from "@kashi-ui/persian";

export type BadgeTone = "neutral" | "brand" | "error" | "warning" | "success" | "info";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** @default "neutral" */
  tone?: BadgeTone;
  /** «soft» پس‌زمینهٔ کم‌رنگ، «solid» پررنگ، «outline» فقط حاشیه @default "soft" */
  variant?: "soft" | "solid" | "outline";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** نقطهٔ رنگی ابتدای متن */
  dot?: boolean;
  /** نقطه آرام می‌تپد، برای وضعیت زنده مثل «آنلاین» یا «در حال پخش» (همراه dot) */
  pulse?: boolean;
  /** شمارنده با رقم‌های زبان صفحه؛ بعد از متن می‌آید و بیشتر از max به شکل «۹۹+» نوشته می‌شود */
  count?: number;
  /** بزرگ‌ترین عددی که کامل نوشته می‌شود (همراه count) @default 99 */
  max?: number;
  /** آیکون ابتدای متن */
  icon?: ReactNode;
  /** گوشهٔ کم به‌جای گرد */
  square?: boolean;
  /** با دادن این تابع، دکمهٔ حذف نمایش داده می‌شود (مثل برچسب‌های فیلتر) */
  onRemove?: () => void;
  /** @default (متن) => «حذف {متن}» */
  removeLabel?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = "neutral", variant = "soft", size = "md", dot = false, pulse = false, count, max = 99, icon, square = false, onRemove, removeLabel, className, children, ...rest },
  ref,
) {
  const M = useMessages({ common: faCommon });
  const { n } = useKashiLocale();
  const total = finite(count);
  const label = removeLabel ?? (typeof children === "string" ? M.common.remove(children) : M.common.removeShort);
  return (
    <span
      ref={ref}
      data-tone={tone}
      data-variant={variant}
      className={cx(
        "k-badge",
        tone !== "neutral" && `k-badge--${tone}`,
        variant !== "soft" && `k-badge--${variant}`,
        size !== "md" && `k-badge--${size}`,
        square && "k-badge--square",
        onRemove && "k-badge--removable",
        className,
      )}
      {...rest}
    >
      {(dot || pulse) && <span className={cx("k-badge__dot", pulse && "k-badge__dot--pulse")} aria-hidden="true" />}
      {icon && <span className="k-badge__icon" aria-hidden="true">{icon}</span>}
      {children}
      {count != null && <span className="k-badge__count">{total > max ? `${n(max)}+` : n(total)}</span>}
      {onRemove && (
        <button type="button" className="k-badge__remove" aria-label={label} onClick={onRemove}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8" /></svg>
        </button>
      )}
    </span>
  );
});
