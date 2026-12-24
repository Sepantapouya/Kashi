"use client";

import type { CSSProperties } from "react";
import { cx } from "./cx.js";

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  /** شکل دایره، مثل جای آواتار */
  circle?: boolean;
  /** چند خط متن */
  lines?: number;
  /** «wave» نوری که رد می‌شود، «pulse» کم و زیاد شدن آرام، «none» ثابت @default "wave" */
  animation?: "wave" | "pulse" | "none";
  className?: string;
}

const size = (v?: string | number) => (typeof v === "number" ? `${v}px` : v);

/** جای خالی هنگام بارگذاری؛ تزئینی است — روی ظرف والد aria-busy="true" بگذارید */
export function Skeleton({ width, height, circle, lines, animation = "wave", className }: SkeletonProps) {
  const style = { "--k-skeleton-width": size(width), "--k-skeleton-height": size(height ?? (circle ? width : undefined)) } as CSSProperties;
  // lines نامعتبر (Infinity، NaN، منفی، اعشاری) پیش‌تر آرایهٔ بی‌پایان می‌ساخت یا «Invalid array length» می‌داد
  lines = Number.isFinite(lines) && lines! >= 1 ? Math.min(Math.floor(lines!), 50) : undefined;
  const move = animation !== "wave" && `k-skeleton--${animation}`;
  if (lines) {
    return (
      <span className={cx("k-skeleton-group", className)} aria-hidden="true" style={style}>
        {Array.from({ length: lines }, (_, i) => <span key={i} className={cx("k-skeleton k-skeleton--text", move)} />)}
      </span>
    );
  }
  return <span className={cx("k-skeleton", circle && "k-skeleton--circle", move, className)} aria-hidden="true" style={style} />;
}
