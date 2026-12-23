"use client";

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import { faResult } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export type ResultStatus = "success" | "error" | "info" | "warning" | "payment-success" | "payment-failed" | "404" | "403" | "500";

export interface ResultProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  status: ResultStatus;
  /** عنوان؛ پیش‌فرض متن فارسی همان وضعیت (مثلاً «پرداخت موفق») */
  title?: ReactNode;
  /** توضیح زیر عنوان؛ پیش‌فرض متن همان وضعیت. null یعنی بدون توضیح */
  description?: ReactNode | null;
  /** جزئیات، مثل DescriptionList کد رهگیری و مبلغ */
  details?: ReactNode;
  /** دکمه‌ها، مثل «بازگشت به فروشگاه» و «مشاهدهٔ سفارش» */
  actions?: ReactNode;
  /** متن کوچک پایین، مثل «پشتیبانی: ۰۲۱…» */
  extra?: ReactNode;
  /** آیکون سفارشی به‌جای آیکون وضعیت */
  icon?: ReactNode;
  /** سطح heading عنوان؛ برای کل صفحه ۱ */
  headingLevel?: 1 | 2 | 3 | 4;
  size?: "sm" | "md";
  /** با قاب و پس‌زمینه */
  card?: boolean;
  /** عنوان پس از نمایش فوکوس بگیرد تا صفحه‌خوان نتیجه را از اول بخواند (برای پایان یک فرایند در همان صفحه) */
  autoFocus?: boolean;
}

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICON: Record<ResultStatus, ReactNode> = {
  success: <path d="m6 12.5 4 4L18 8" />,
  "payment-success": <><rect x="3" y="6" width="18" height="12" rx="2.5" /><path d="M3 10h18" /><path d="m9.5 14.5 1.8 1.6 3.4-3.4" /></>,
  error: <path d="M7 7l10 10M17 7 7 17" />,
  "payment-failed": <><rect x="3" y="6" width="18" height="12" rx="2.5" /><path d="M3 10h18" /><path d="m10 13 4 4m0-4-4 4" /></>,
  info: <><path d="M12 11v6" /><path d="M12 7.5v.01" /></>,
  warning: <><path d="M12 7v6" /><path d="M12 16.5v.01" /></>,
  "404": <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></>,
  "403": <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  "500": <><path d="M12 8v5" /><path d="M12 16.5v.01" /><path d="M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></>,
};
const KEY = { success: "success", error: "error", info: "info", warning: "warning", "payment-success": "paymentSuccess", "payment-failed": "paymentFailed", "404": "notFound", "403": "forbidden", "500": "serverError" } as const;

/**
 * صفحهٔ نتیجه: پایان یک کار یا کل صفحه، مثل «پرداخت موفق» پس از بازگشت از درگاه بانک، «پرداخت ناموفق»،
 * ۴۰۴، ۴۰۳ یا ۵۰۰. عنوان heading واقعی است و پیام برای صفحه‌خوان اعلام می‌شود (role=status، یا alert برای خطا).
 * متن‌های پیش‌فرض فارسی‌اند؛ مثلاً «اگر مبلغی از حساب شما کم شده، تا ۷۲ ساعت آینده برمی‌گردد».
 */
export function Result({
  status, title, description, details, actions, extra, icon, headingLevel = 2, size = "md", card, autoFocus, className, ...rest
}: ResultProps) {
  const M = useMessages({ result: faResult });
  const { n } = useKashiLocale();
  if (!(status in KEY)) status = "info";
  const [defTitle, defDesc] = M.result[KEY[status]];
  const code = status === "404" || status === "403" || status === "500" ? status : null;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (autoFocus) heading.current?.focus();
  }, [autoFocus]);
  const H = `h${headingLevel}` as "h2";
  const desc = description === undefined ? defDesc : description;
  const bad = status === "error" || status === "payment-failed" || status === "500";
  return (
    <section className={cx("k-result", size === "sm" && "k-result--sm", card && "k-result--card", className)} data-status={status} {...rest}>
      {code ? (
        <p className="k-result__code" aria-hidden="true">{n(code)}</p>
      ) : (
        <div className="k-result__icon" aria-hidden="true">
          {icon ?? <svg viewBox="0 0 24 24" {...P}>{ICON[status]}</svg>}
        </div>
      )}
      <div role={bad ? "alert" : "status"} className="k-result__text" style={{ display: "contents" }}>
        <H ref={heading} className="k-result__title" tabIndex={autoFocus ? -1 : undefined}>
          {code && <span className="k-sr-only">{M.result.code(n(code))}: </span>}
          {title ?? defTitle}
        </H>
        {desc ? <p className="k-result__description">{desc}</p> : null}
      </div>
      {details && <div className="k-result__details">{details}</div>}
      {actions && <div className="k-result__actions">{actions}</div>}
      {extra && <div className="k-result__extra">{extra}</div>}
    </section>
  );
}
