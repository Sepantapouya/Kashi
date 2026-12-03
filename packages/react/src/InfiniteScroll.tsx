"use client";

import { Children, isValidElement, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faInfinite } from "@kashi-ui/persian";

export interface InfiniteScrollProps {
  children: ReactNode;
  /** هنوز موردی برای بارگذاری مانده است */
  hasMore: boolean;
  /** در حال بارگذاری صفحهٔ بعد */
  loading?: boolean;
  /** خطای آخرین بارگذاری؛ دکمهٔ «تلاش دوباره» نشان داده می‌شود */
  error?: ReactNode | boolean;
  /** بارگذاری صفحهٔ بعد؛ وقتی پایین فهرست دیده شود صدا زده می‌شود */
  onLoadMore: () => void;
  /** تعداد موردهای فعلی؛ برای اعلام «n مورد دیگر بارگذاری شد» به صفحه‌خوان */
  itemCount?: number;
  /** «auto» با رسیدن به پایین، «button» با دکمهٔ «نمایش بیشتر» (بهتر برای پاورقی و کیبورد) @default "auto" */
  mode?: "auto" | "button";
  /** فاصلهٔ پیش‌بارگذاری پیش از رسیدن به پایین @default "320px" */
  rootMargin?: string;
  /** ارتفاع بیشینه؛ با آن خود کامپوننت اسکرول می‌خورد (وگرنه صفحه) */
  maxHeight?: string;
  /** متن پایان فهرست؛ null برای پنهان */
  endMessage?: ReactNode;
  /** جای‌نگه‌دار هنگام بارگذاری؛ پیش‌فرض سه اسکلت */
  loader?: ReactNode;
  /** نقش فهرست: "feed" برای خبرخوان (فرزندان باید <article> باشند)؛ پیش‌فرض feed وقتی همهٔ فرزندان article‌اند، وگرنه بدون نقش */
  role?: "feed" | "list" | "none";
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * بارگذاری پیوسته: با رسیدن به پایین (IntersectionObserver) صفحهٔ بعد را می‌خواهد، یا با دکمهٔ «نمایش بیشتر».
 * aria-busy و اعلام تعداد موردهای تازه برای صفحه‌خوان، خطا با «تلاش دوباره»، و پیام پایان.
 */
export function InfiniteScroll({
  children, hasMore, loading, error, onLoadMore, itemCount, mode = "auto", rootMargin = "320px", maxHeight, endMessage, loader,
  role: roleProp, label, className, style,
}: InfiniteScrollProps) {
  const kids = Children.toArray(children);
  const role = roleProp ?? (kids.length > 0 && kids.every((c) => isValidElement(c) && c.type === "article") ? "feed" : "none");
  const M = useMessages({ infinite: faInfinite });
  const { n } = useKashiLocale();
  const L = M.infinite;
  const root = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const prevCount = useRef(itemCount);
  const [live, setLive] = useState("");
  const call = useRef(onLoadMore);
  call.current = onLoadMore;
  const blocked = !hasMore || loading || !!error;

  useEffect(() => {
    if (mode !== "auto" || blocked || typeof IntersectionObserver === "undefined") return;
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) call.current();
    }, { root: maxHeight ? root.current : null, rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [mode, blocked, rootMargin, maxHeight]);

  useEffect(() => {
    if (itemCount === undefined) return;
    const before = prevCount.current ?? 0;
    if (itemCount > before && before > 0) setLive(L.loaded(n(itemCount - before)));
    prevCount.current = itemCount;
  }, [itemCount]);

  return (
    <div
      ref={root}
      className={cx("k-infinite", maxHeight && "k-infinite--scroll", className)}
      style={maxHeight ? { maxBlockSize: maxHeight, ...style } : style}
      tabIndex={maxHeight ? 0 : undefined}
      role={maxHeight ? "region" : undefined}
      aria-label={maxHeight ? label : undefined}
    >
      <div className="k-infinite__items" role={role === "none" ? undefined : role} aria-label={role === "none" ? undefined : label} aria-busy={loading || undefined}>
        {children}
      </div>
      {loading && (loader ?? (
        <div className="k-infinite__loader" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="k-skeleton k-infinite__sk" />)}
        </div>
      ))}
      {loading && <span className="k-sr-only" role="status">{L.loading}</span>}
      {error && !loading && (
        <div className="k-infinite__error" role="alert">
          <span>{error === true ? L.error : error}</span>
          <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={() => call.current()}>{L.retry}</button>
        </div>
      )}
      {hasMore && !loading && !error && mode === "button" && (
        <div className="k-infinite__more">
          <button type="button" className="k-btn k-btn--secondary" onClick={() => call.current()}>{L.loadMore}</button>
        </div>
      )}
      {!hasMore && !loading && endMessage !== null && <p className="k-infinite__end">{endMessage ?? L.end}</p>}
      <div ref={sentinel} className="k-infinite__sentinel" aria-hidden="true" />
      <span className="k-sr-only" aria-live="polite">{live}</span>
    </div>
  );
}
