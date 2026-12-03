"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faVirtualList } from "@kashi-ui/persian";

export interface VirtualListHandle {
  /** اسکرول تا یک مورد */
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void;
}

export interface VirtualListProps<T> {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  /** کلید پایدار هر مورد @default index */
  getKey?: (item: T, index: number) => string | number;
  /** ارتفاع تخمینی هر مورد به پیکسل؛ ارتفاع واقعی بعد از نمایش اندازه گرفته می‌شود @default 48 */
  estimateSize?: number;
  /** همهٔ موردها هم‌قدند (سریع‌تر؛ بدون اندازه‌گیری) */
  fixedSize?: boolean;
  /** موردهای اضافهٔ بالا و پایین پنجره @default 6 */
  overscan?: number;
  /** ارتفاع فهرست؛ پیش‌فرض متغیر --k-vlist-height */
  height?: string;
  /** وقتی به ۵ مورد مانده به آخر رسید (برای بارگذاری پیوسته) */
  onEndReached?: () => void;
  /** فاصلهٔ بین موردها به پیکسل @default 0 */
  gap?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

function VirtualListInner<T>(
  { items, renderItem, getKey, estimateSize = 48, fixedSize, overscan = 6, height, onEndReached, gap = 0, label, className, style }: VirtualListProps<T>,
  ref: React.ForwardedRef<VirtualListHandle>,
) {
  const M = useMessages({ virtualList: faVirtualList });
  const { n } = useKashiLocale();
  const scroller = useRef<HTMLDivElement>(null);
  const sizes = useRef(new Map<string, number>());
  const [version, setVersion] = useState(0);
  const [view, setView] = useState({ top: 0, height: 0 });
  const keyOf = useCallback((i: number) => (getKey ? getKey(items[i], i) : i), [getKey, items]);

  // جای شروع هر مورد (جمع پیشوندی ارتفاع‌ها)
  const offsets = useMemo(() => {
    const out = new Float64Array(items.length + 1);
    for (let i = 0; i < items.length; i++) {
      const s = fixedSize ? estimateSize : (sizes.current.get(String(keyOf(i))) ?? estimateSize);
      out[i + 1] = out[i] + s + gap;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, version, estimateSize, fixedSize, gap, keyOf]);
  const total = Math.max(0, offsets[items.length] - gap);

  useIso(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const read = () => { frame = 0; setView({ top: el.scrollTop, height: el.clientHeight }); };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    el.addEventListener("scroll", on, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(on) : null;
    ro?.observe(el);
    return () => { el.removeEventListener("scroll", on); ro?.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  // جست‌وجوی دودویی اولین مورد دیده‌شده
  const find = (y: number) => {
    let lo = 0, hi = items.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (offsets[mid + 1] <= y) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const vh = view.height || 600;
  const first = Math.max(0, find(view.top) - overscan);
  const last = Math.min(items.length, find(view.top + vh) + 1 + overscan);

  useEffect(() => {
    if (onEndReached && items.length > 0 && last >= items.length - 5) onEndReached();
  }, [last, items.length]);

  // اندازه‌گیری موردهای ساخته‌شده
  const measured = useRef<ResizeObserver | null>(null);
  useEffect(() => {
    if (fixedSize || typeof ResizeObserver === "undefined") return;
    measured.current = new ResizeObserver((entries) => {
      let changed = false;
      for (const e of entries) {
        const el = e.target as HTMLElement;
        const k = el.dataset.key!;
        const h = el.offsetHeight;
        if (Math.abs((sizes.current.get(k) ?? -1) - h) > 0.5) { sizes.current.set(k, h); changed = true; }
      }
      if (changed) setVersion((v) => v + 1);
    });
    return () => measured.current?.disconnect();
  }, [fixedSize]);
  const measure = useCallback((el: HTMLElement | null) => { if (el) measured.current?.observe(el); }, []);

  useImperativeHandle(ref, () => ({
    scrollToIndex: (i, align = "start") => {
      const el = scroller.current;
      if (!el) return;
      const top = offsets[Math.max(0, Math.min(items.length - 1, i))];
      const h = offsets[i + 1] - top;
      el.scrollTo({ top: align === "start" ? top : align === "end" ? top - el.clientHeight + h : top - (el.clientHeight - h) / 2 });
    },
  }));

  const rows: ReactNode[] = [];
  for (let i = first; i < last; i++) {
    const key = keyOf(i);
    rows.push(
      <div
        key={key}
        ref={fixedSize ? undefined : measure}
        data-key={String(key)}
        className="k-vlist__item"
        role="listitem"
        aria-posinset={i + 1}
        aria-setsize={items.length}
        style={{ transform: `translateY(${offsets[i]}px)`, ...(fixedSize ? { blockSize: estimateSize } : {}) }}
      >
        {renderItem(items[i], i)}
      </div>,
    );
  }

  return (
    <div
      ref={scroller}
      className={cx("k-vlist", className)}
      style={{ ...(height ? { blockSize: height } : {}), ...style }}
      tabIndex={0}
      role="list"
      aria-label={label ?? M.virtualList.label(n(items.length))}
    >
      <div className="k-vlist__space" style={{ blockSize: total }}>{rows}</div>
    </div>
  );
}

/**
 * فهرست مجازی برای ده‌ها هزار مورد: فقط موردهای دیده‌شده ساخته می‌شوند و ارتفاع هر مورد خودکار اندازه گرفته می‌شود.
 * aria-setsize و aria-posinset برای صفحه‌خوان، scrollToIndex با ref، و onEndReached برای بارگذاری پیوسته.
 */
export const VirtualList = forwardRef(VirtualListInner) as <T>(
  props: VirtualListProps<T> & { ref?: React.Ref<VirtualListHandle> },
) => ReturnType<typeof VirtualListInner>;
