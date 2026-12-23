"use client";

import { arr } from "./utils.js";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faVirtualList } from "@kashi-ui/persian";
import { applyMeasurements, buildOffsets, canMeasure, measureElement, scrollTarget, totalSize, visibleRange, type Measurement } from "./virtual.js";

export interface VirtualListHandle {
  /** اسکرول تا یک مورد */
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void;
}

export interface VirtualListProps<T> {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  /** کلید پایدار هر مورد @default index */
  getKey?: (item: T, index: number) => string | number;
  /** ارتفاع تخمینی هر مورد به پیکسل؛ ارتفاع واقعی بعد از نمایش و پیش از رنگ‌آمیزی اندازه گرفته می‌شود @default 48 */
  estimateSize?: number;
  /**
   * همهٔ موردها دقیقاً estimateSize بلندی دارند (سریع‌تر؛ بدون اندازه‌گیری).
   * اگر محتوای موردی بلندتر شود (مثلاً متن دوخطی)، فهرست خودش به حالت اندازه‌گیری برمی‌گردد تا ردیف‌ها روی هم نیفتند.
   */
  fixedSize?: boolean;
  /** موردهای اضافهٔ بالا و پایین پنجره @default 6 */
  overscan?: number;
  /** ارتفاع فهرست؛ پیش‌فرض متغیر --k-vlist-height */
  height?: string;
  /** وقتی به ۵ مورد مانده به آخر رسید (برای بارگذاری پیوسته)؛ برای هر طول فهرست یک بار */
  onEndReached?: () => void;
  /** فاصلهٔ بین موردها به پیکسل @default 0 */
  gap?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

function VirtualListInner<T>(
  { items: itemsProp, renderItem, getKey, estimateSize = 48, fixedSize, overscan = 6, height, onEndReached, gap = 0, label, className, style }: VirtualListProps<T>,
  ref: React.ForwardedRef<VirtualListHandle>,
) {
  const items = arr(itemsProp);
  const M = useMessages({ virtualList: faVirtualList });
  const { n } = useKashiLocale();
  const scroller = useRef<HTMLDivElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const sizes = useRef(new Map<string, number>());
  const [version, setVersion] = useState(0);
  const [view, setView] = useState({ top: 0, height: 0 });
  // fixedSize فقط تا وقتی که محتوا واقعاً در estimateSize جا می‌شود
  const [overflowed, setOverflowed] = useState(false);
  const fixed = !!fixedSize && !overflowed;
  const keyOf = useCallback((i: number) => String(getKey ? getKey(items[i], i) : i), [getKey, items]);

  // جای شروع هر مورد (جمع پیشوندی ارتفاع‌ها)
  const offsets = useMemo(
    () => buildOffsets(items.length, fixed ? () => estimateSize : (i) => sizes.current.get(keyOf(i)), estimateSize, gap),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items.length, version, estimateSize, fixed, gap, keyOf],
  );
  const total = totalSize(offsets, gap);
  const offsetsRef = useRef(offsets);
  offsetsRef.current = offsets;

  useIso(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const read = () => { frame = 0; setView((v) => (v.top === el.scrollTop && v.height === el.clientHeight ? v : { top: el.scrollTop, height: el.clientHeight })); };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    el.addEventListener("scroll", on, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(on) : null;
    ro?.observe(el);
    return () => { el.removeEventListener("scroll", on); ro?.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const { first, last } = visibleRange(offsets, view.top, view.height || 600, overscan);

  const endFired = useRef(-1);
  const endCb = useRef(onEndReached);
  endCb.current = onEndReached;
  useEffect(() => {
    if (endCb.current && items.length > 0 && last >= items.length - 5 && endFired.current !== items.length) {
      endFired.current = items.length;
      endCb.current();
    }
  }, [last, items.length]);

  // scrollToIndex پیش از اندازه‌گیری با تخمین کار می‌کند؛ بعد از اندازه‌گیری دوباره به همان مورد می‌رود
  const pending = useRef<{ index: number; align: "start" | "center" | "end" } | null>(null);
  const goTo = useCallback((p: { index: number; align: "start" | "center" | "end" }, o: Float64Array) => {
    const el = scroller.current;
    if (!el) return;
    const top = scrollTarget(o, p.index, p.align, el.clientHeight, gap);
    if (top !== null) el.scrollTop = top;
  }, [gap]);

  // اندازه‌گیری ردیف‌های ساخته‌شده. در layout effect، پس setVersion پیش از رنگ‌آمیزی دوباره می‌چیند:
  // هیچ فریمی نیست که ردیفی بلندتر از تخمین روی ردیف بعدی کشیده شود.
  const measureRows = useCallback(() => {
    const el = scroller.current, sp = space.current;
    if (!el || !sp || !canMeasure(el)) return;
    const o = offsetsRef.current;
    const rows = sp.children as HTMLCollectionOf<HTMLElement>;
    if (fixedSize && !overflowed) {
      // راه سریع: فقط بررسی که محتوا از ارتفاع ثابت بیرون نزده باشد
      for (const row of rows) if (row.scrollHeight > estimateSize + 1) { setOverflowed(true); return; }
      return;
    }
    const list: Measurement<string>[] = [];
    for (const row of rows) list.push({ key: row.dataset.key!, index: Number(row.dataset.index), size: measureElement(row) });
    const { changed, scrollDelta } = applyMeasurements(sizes.current, list, o, el.scrollTop, estimateSize);
    if (!changed) { pending.current = null; return; }
    const next = buildOffsets(items.length, (i) => sizes.current.get(keyOf(i)), estimateSize, gap);
    offsetsRef.current = next;
    // ارتفاع فضا پیش از جابه‌جایی اسکرول، تا مرورگر scrollTop تازه را به ارتفاع قدیمی محدود نکند
    sp.style.blockSize = `${totalSize(next, gap)}px`;
    // جای تازه همین حالا روی DOM؛ اگر اندازه‌گیری از ResizeObserver آمده و React رندر را به فریم بعد بیندازد،
    // باز هم فریمی نیست که ردیف‌ها روی هم کشیده شوند. رندر بعدی همین مقدارها را می‌نویسد.
    for (const row of rows) row.style.transform = `translateY(${next[Number(row.dataset.index)]}px)`;
    if (pending.current) goTo(pending.current, next);
    else if (scrollDelta) el.scrollTop += scrollDelta;
    setView({ top: el.scrollTop, height: el.clientHeight });
    setVersion((v) => v + 1);
  }, [fixedSize, overflowed, estimateSize, items.length, keyOf, gap, goTo]);
  const measureRef = useRef(measureRows);
  measureRef.current = measureRows;

  // ResizeObserver برای تغییرهای بعدی (بار شدن تصویر، تغییر عرض، باز شدن متن)
  const ro = useRef<ResizeObserver | null>(null);
  const observed = useRef(new Set<Element>());
  useIso(() => {
    if (typeof ResizeObserver === "undefined") return;
    const r = new ResizeObserver(() => measureRef.current());
    ro.current = r;
    const seen = observed.current;
    return () => { r.disconnect(); ro.current = null; seen.clear(); };
  }, []);

  useIso(() => {
    measureRows();
    const r = ro.current, sp = space.current;
    if (!r || !sp) return;
    for (const node of observed.current) if (node.parentNode !== sp) { r.unobserve(node); observed.current.delete(node); }
    for (const row of sp.children) if (!observed.current.has(row)) { r.observe(row); observed.current.add(row); }
  });

  useImperativeHandle(ref, () => ({
    scrollToIndex: (i, align = "start") => {
      if (!items.length || !Number.isFinite(i)) return;
      pending.current = { index: i, align };
      goTo(pending.current, offsetsRef.current);
    },
  }), [items.length, goTo]);

  const rows: ReactNode[] = [];
  for (let i = first; i < last; i++) {
    const key = keyOf(i);
    rows.push(
      <div
        key={key}
        data-key={key}
        data-index={i}
        className="k-vlist__item"
        role="listitem"
        aria-posinset={i + 1}
        aria-setsize={items.length}
        style={{ transform: `translateY(${offsets[i]}px)`, ...(fixed ? { blockSize: estimateSize } : {}) }}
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
      <div ref={space} className="k-vlist__space" style={{ blockSize: total }}>{rows}</div>
    </div>
  );
}

/**
 * فهرست مجازی برای ده‌ها هزار مورد: فقط موردهای دیده‌شده ساخته می‌شوند و ارتفاع هر مورد پیش از رنگ‌آمیزی اندازه گرفته می‌شود،
 * پس ردیف بلند (متن چندخطی) هرگز روی ردیف بعدی نمی‌افتد و اسکرول با اندازه‌گیری نمی‌پرد.
 * aria-setsize و aria-posinset برای صفحه‌خوان، scrollToIndex با ref، و onEndReached برای بارگذاری پیوسته.
 */
export const VirtualList = forwardRef(VirtualListInner) as <T>(
  props: VirtualListProps<T> & { ref?: React.Ref<VirtualListHandle> },
) => ReturnType<typeof VirtualListInner>;
