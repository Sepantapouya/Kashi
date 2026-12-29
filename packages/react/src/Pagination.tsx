"use client";

import { useState, type ReactNode } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useHeldFocus } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faPagination } from "@kashi-ui/persian";
import { toEnDigits } from "@kashi-ui/persian";

/** بیشترین شمار صفحه‌های کنار صفحهٔ فعلی؛ سقف تعداد دکمه‌ها */
const MAX_SIBLINGS = 50;

/** صفحه‌هایی که نمایش داده می‌شوند؛ null یعنی «…» */
export function pageRange(page: number, total: number, siblings = 1): (number | null)[] {
  const out: (number | null)[] = [];
  // صفحهٔ بیرون از محدوده (مثلاً پس از فیلتر که تعداد صفحه‌ها کم شده) به نزدیک‌ترین صفحه می‌چسبد
  // ورودی نامعتبر (NaN، بی‌نهایت، اعشاری، منفی) صفحه را قفل نمی‌کند: total=Infinity پیش‌تر حلقهٔ بی‌پایان می‌ساخت
  total = Number.isFinite(total) && total >= 1 ? Math.floor(total) : 1;
  siblings = siblings === Infinity ? MAX_SIBLINGS : Number.isFinite(siblings) && siblings >= 0 ? Math.min(Math.floor(siblings), MAX_SIBLINGS) : 1;
  page = Number.isFinite(page) ? Math.round(page) : 1;
  page = Math.min(Math.max(1, page), total);
  const from = Math.max(2, page - siblings);
  const to = Math.min(total - 1, page + siblings);
  out.push(1);
  if (from > 2) out.push(from === 3 ? 2 : null);
  for (let p = from; p <= to; p++) out.push(p);
  if (to < total - 1) out.push(to === total - 2 ? total - 1 : null);
  if (total > 1) out.push(total);
  return out;
}

export interface PaginationProps {
  page: number;
  total: number;
  onChange?: (page: number) => void;
  /** برای صفحه‌بندی با لینک (بهتر برای SEO)؛ در این حالت onChange لازم نیست */
  getHref?: (page: number) => string;
  /** تعداد صفحه‌های کنار صفحهٔ فعلی @default 1 */
  siblings?: number;
  /** متن خلاصه، مثل «نمایش ۱ تا ۱۰ از ۹۷» */
  summary?: ReactNode;
  /** @default "fa" */
  digits?: "fa" | "latin";
  /** تعداد ردیف در هر صفحه؛ با onPageSizeChange فهرست انتخاب نمایش داده می‌شود */
  pageSize?: number;
  /** @default [10, 20, 50, 100] */
  pageSizes?: number[];
  onPageSizeChange?: (size: number) => void;
  /** فیلد «برو به صفحه» برای فهرست‌های طولانی */
  jumper?: boolean;
  /** «simple» فقط قبلی، «۳ از ۱۲» و بعدی؛ برای موبایل و کارت‌های باریک @default "pages" */
  variant?: "pages" | "simple";
  labels?: { nav?: string; prev?: string; next?: string; page?: (n: string) => string; perPage?: string; jump?: string };
  className?: string;
}

const Chevron = ({ dir }: { dir: "prev" | "next" }) => (
  <svg data-k-mirror="" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "prev" ? "m12 5-5 5 5 5" : "m8 5 5 5-5 5"} />
  </svg>
);

/** صفحه‌بندی با ارقام فارسی؛ صفحهٔ فعلی با aria-current="page" */
export function Pagination({
  page, total, onChange, getHref, siblings = 1, summary, digits, pageSize, pageSizes = [10, 20, 50, 100], onPageSizeChange, jumper, variant = "pages", labels = {}, className,
}: PaginationProps) {
  const M = useMessages({ common: faCommon, pagination: faPagination });
  const { digits: D } = useKashiLocale();
  digits ??= D;
  // همان پاک‌سازی pageRange: صفحهٔ فعلی، دکمه‌های قبلی/بعدی و aria-current با شماره‌های نمایش‌داده یکی باشند
  total = Number.isFinite(total) && total >= 1 ? Math.floor(total) : 1;
  page = Math.min(Math.max(1, Number.isFinite(page) ? Math.round(page) : 1), total);
  const n = (v: number) => (digits === "fa" ? toFaDigits(v) : String(v));
  const { nav = M.pagination.nav, prev = M.common.prev, next = M.common.next, page: pageLabel = (x: string) => M.pagination.page(x), perPage = M.pagination.perPage, jump = M.pagination.jump } = labels;
  const root = useHeldFocus<HTMLElement>('[aria-current="page"]');
  const [jumpText, setJumpText] = useState("");
  // تابع معمولی، نه کامپوننت: تا دکمه‌ها با هر رندر دوباره ساخته نشوند و فوکوس کیبورد حفظ شود
  const item = ({ to, children, current, disabled, aria, className: c }: { to: number; children: ReactNode; current?: boolean; disabled?: boolean; aria?: string; className: string }) =>
    getHref && !disabled ? (
      <a className={c} href={getHref(to)} aria-current={current ? "page" : undefined} aria-label={aria}>{children}</a>
    ) : (
      <button type="button" className={c} disabled={disabled} aria-current={current ? "page" : undefined} aria-label={aria} onClick={() => onChange?.(to)}>{children}</button>
    );
  return (
    <nav ref={root} className={cx("k-pagination", variant === "simple" && "k-pagination--simple", className)} aria-label={nav}>
      {item({ to: page - 1, disabled: page <= 1, className: "k-btn k-btn--secondary k-btn--sm", children: <><Chevron dir="prev" />{prev}</> })}
      {summary && <span className="k-pagination__summary">{summary}</span>}
      {variant === "simple" ? <span className="k-pagination__of" aria-current="page" tabIndex={-1}>{M.common.of(n(page), n(total))}</span> : <ul className="k-pagination__pages" role="list">
        {pageRange(page, total, siblings).map((p, i) => (
          <li key={i}>
            {p === null ? (
              <span className="k-pagination__ellipsis" aria-hidden="true">…</span>
            ) : (
              item({ to: p, current: p === page, aria: pageLabel(n(p)), className: "k-pagination__page", children: n(p) })
            )}
          </li>
        ))}
      </ul>}
      {item({ to: page + 1, disabled: page >= total, className: "k-btn k-btn--secondary k-btn--sm", children: <>{next}<Chevron dir="next" /></> })}
      {(onPageSizeChange || (jumper && onChange)) && (
        <div className="k-pagination__tools">
          {onPageSizeChange && (
            <label className="k-pagination__tool">
              <span className="k-select k-select--sm">
                <select className="k-select__control" value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
                  {(pageSize === undefined || pageSizes.includes(pageSize) ? pageSizes : [...pageSizes, pageSize].sort((a, b) => a - b)).map((sz) => <option key={sz} value={sz}>{n(sz)}</option>)}
                </select>
              </span>
              <span>{perPage}</span>
            </label>
          )}
          {jumper && onChange && (
            // form نیست: صفحه‌بندی داخل فرم کاربر، فرم تودرتو می‌ساخت و پریدن به صفحه، فرم او را هم ارسال می‌کرد
            <div
              className="k-pagination__tool"
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                const to = Number(toEnDigits(jumpText).replace(/\D/g, ""));
                if (to >= 1 && to <= total) onChange(to);
                setJumpText("");
              }}
            >
              <label className="k-pagination__tool">
                <span>{jump}</span>
                <span className="k-input k-input--sm k-pagination__jump"><input className="k-input__control" inputMode="numeric" enterKeyHint="go" dir="ltr" value={jumpText} placeholder={n(page)} aria-label={M.pagination.jumpRange(jump, n(1), n(total))} onChange={(e) => setJumpText(e.target.value)} /></span>
              </label>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
