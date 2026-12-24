"use client";

import { createContext, useContext, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx.js";
import { fitRow, useIsomorphicLayoutEffect } from "./utils.js";
import { DropdownMenu, MenuItem } from "./DropdownMenu.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faOverflow } from "@kashi-ui/persian";

interface Ctx { id: string; selected: string; select: (v: string) => void; orientation: "horizontal" | "vertical" }
const TabsCtx = createContext<Ctx | null>(null);
const useTabs = () => {
  const ctx = useContext(TabsCtx);
  if (!ctx) throw new Error("[kashi] Tab و TabPanel باید داخل <Tabs> باشند.");
  return ctx;
};

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** @default "line" */
  variant?: "line" | "pill" | "segmented" | "enclosed";
  /** زبانه‌ها تمام عرض را پر کنند */
  block?: boolean;
  /** «vertical»: زبانه‌ها در ستون کناری، مثل صفحهٔ تنظیمات @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** @default "md" */
  size?: "sm" | "md";
}

/** زبانه‌ها با الگوی Tabs در WAI-ARIA؛ کلیدهای جهت‌دار در راست‌به‌چپ برعکس عمل می‌کنند */
export function Tabs({ value, defaultValue = "", onChange, variant = "line", block, orientation = "horizontal", size = "md", className, children, ...rest }: TabsProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const selected = value !== undefined ? value : inner;
  return (
    <TabsCtx.Provider
      value={{
        id,
        selected,
        orientation,
        select: (v) => {
          if (value === undefined) setInner(v);
          onChange?.(v);
        },
      }}
    >
      <div
        className={cx("k-tabs", `k-tabs--${variant}`, block && "k-tabs--block", orientation === "vertical" && "k-tabs--vertical", size === "sm" && "k-tabs--sm", className)}
        data-orientation={orientation}
        {...rest}
      >
        {children}
      </div>
    </TabsCtx.Provider>
  );
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  /** نام فهرست برای صفحه‌خوان، مثل «تنظیمات حساب» */
  "aria-label": string;
  /**
   * وقتی زبانه‌ها جا نمی‌شوند: «scroll» افقی اسکرول می‌شوند، «menu» بقیه در منوی «بیشتر» می‌آیند (زبانهٔ فعال همیشه دیده می‌شود).
   * «menu» فقط برای زبانه‌های افقی است. @default "scroll"
   */
  overflow?: "scroll" | "menu";
}

/** aria-controls فهرستی با فاصله است؛ مقداری مثل «گزارش فروش» نباید شناسه را دو تکه کند */
const idPart = (value: string) => value.replace(/\s/g, "~");

interface HiddenTab { id: string; label: string; disabled: boolean }

export function TabList({ className, children, overflow = "scroll", ...rest }: TabListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLSpanElement>(null);
  const { orientation, selected } = useTabs();
  const { n } = useKashiLocale();
  const M = useMessages({ overflow: faOverflow });
  const collapse = overflow === "menu" && orientation === "horizontal";
  const [hidden, setHidden] = useState<HiddenTab[]>([]);
  const allTabs = () => [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])];
  const fit = () => {
    const list = ref.current;
    if (!collapse || !list || !bar.current || !moreRef.current) return;
    const tabs = allTabs();
    const s = getComputedStyle(list);
    const room = bar.current.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0);
    const out = room > 0 ? fitRow(tabs, room, parseFloat(s.columnGap) || 0, moreRef.current.offsetWidth, tabs.find((t) => t.getAttribute("aria-selected") === "true")) : [];
    const next = out.map((t) => ({ id: t.id, label: [...t.childNodes].filter((c) => !(c as Element).classList?.contains("k-tabs__count")).map((c) => c.textContent).join("").trim(), disabled: t.disabled }));
    setHidden((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  };
  // نشانگر زبانهٔ فعال که با تغییر زبانه می‌لغزد؛ تا اندازه‌گیری نشده، سبک ایستای CSS نمایش داده می‌شود
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const place = () => {
    const tab = ref.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    const next = tab ? { x: tab.offsetLeft, y: tab.offsetTop, w: tab.offsetWidth, h: tab.offsetHeight } : null;
    setBox((old) => (old?.x === next?.x && old?.y === next?.y && old?.w === next?.w && old?.h === next?.h ? old : next));
  };
  const latest = useRef(fit);
  latest.current = fit;
  // زبانه‌ای که فوکوس دارد؛ اگر بسته شود فوکوس به زبانهٔ کناری می‌رود، نه به اول صفحه
  const focused = useRef<{ el: HTMLElement; i: number } | null>(null);
  useIsomorphicLayoutEffect(() => {
    fit();
    place();
    const f = focused.current;
    if (!f || f.el.isConnected) return;
    focused.current = null;
    const tabs = allTabs().filter((t) => !t.disabled);
    if (document.activeElement === document.body) (tabs[f.i] ?? tabs[tabs.length - 1])?.focus();
  });
  useIsomorphicLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const measure = () => {
      latest.current();
      place();
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(bar.current ?? list);
    return () => ro.disconnect();
  }, [selected, collapse]);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = allTabs().filter((t) => !t.disabled);
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const rtl = getComputedStyle(ref.current!).direction === "rtl";
    const moves: Record<string, number> =
      orientation === "vertical"
        ? { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }
        : { ArrowLeft: rtl ? i + 1 : i - 1, ArrowRight: rtl ? i - 1 : i + 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = tabs[(moves[e.key] + tabs.length) % tabs.length];
    // زبانهٔ پنهان در «بیشتر» تا دیده نشود فوکوس نمی‌گیرد؛ پس از انتخاب، اندازه‌گیری دوباره جایش را نگه می‌دارد
    next.removeAttribute("data-overflow");
    next.focus();
    next.click(); // فعال‌سازی خودکار با فوکوس
  };
  const list = (
    <div
      ref={ref}
      role="tablist"
      aria-orientation={orientation}
      className={cx("k-tabs__list", className)}
      data-indicator={box ? "" : undefined}
      style={box ? ({ "--_ix": `${box.x}px`, "--_iy": `${box.y}px`, "--_iw": `${box.w}px`, "--_ih": `${box.h}px` } as React.CSSProperties) : undefined}
      onKeyDown={onKeyDown}
      {...rest}
      onFocus={(e) => {
        rest.onFocus?.(e);
        const i = allTabs().filter((t) => !t.disabled).indexOf(e.target as unknown as HTMLButtonElement);
        focused.current = i < 0 ? null : { el: e.target, i };
      }}
      onBlur={(e) => {
        rest.onBlur?.(e);
        focused.current = null;
      }}
    >
      {children}
      {box && <span className="k-tabs__indicator" aria-hidden="true" />}
    </div>
  );
  if (!collapse) return list;
  return (
    <div ref={bar} className="k-tabs__bar">
      {list}
      <span ref={moreRef} className="k-tabs__more" data-empty={hidden.length ? undefined : ""}>
        <DropdownMenu
          align="end"
          label={M.overflow.tabs(n(hidden.length))}
          trigger={
            <button type="button" className="k-tabs__tab">
              {M.overflow.more}
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
            </button>
          }
        >
          {hidden.map((t) => (
            <MenuItem key={t.id} disabled={t.disabled} onSelect={() => allTabs().find((el) => el.id === t.id)?.click()}>{t.label}</MenuItem>
          ))}
        </DropdownMenu>
      </span>
    </div>
  );
}

export interface TabProps extends Omit<HTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  disabled?: boolean;
  icon?: ReactNode;
  /** شمار کنار عنوان، مثل پیام‌های خوانده‌نشده */
  count?: number;
  /** زبانه بستنی می‌شود: ضربدر با ماوس و کلید Delete با صفحه‌کلید */
  onClose?: () => void;
}

export function Tab({ value, className, children, disabled, icon, count, onClose, onKeyDown, ...rest }: TabProps) {
  const { id, selected, select } = useTabs();
  const { n } = useKashiLocale();
  const on = selected === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${id}-tab-${idPart(value)}`}
      aria-selected={on}
      aria-controls={`${id}-panel-${idPart(value)}`}
      tabIndex={on ? 0 : -1}
      disabled={disabled}
      className={cx("k-tabs__tab", className)}
      onClick={() => select(value)}
      aria-keyshortcuts={onClose ? "Delete" : undefined}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (onClose && e.key === "Delete" && !e.defaultPrevented) { e.preventDefault(); onClose(); }
      }}
      {...rest}
    >
      {icon && <span className="k-tabs__icon" aria-hidden="true">{icon}</span>}
      {children}
      {count !== undefined && <span className="k-tabs__count">{n(count)}</span>}
      {/* دکمه داخل role="tab" مجاز نیست؛ ضربدر فقط برای ماوس و لمس است و صفحه‌کلید Delete دارد */}
      {onClose && <span className="k-tabs__close" aria-hidden="true" onClick={(e) => { e.stopPropagation(); onClose(); }}><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M6 6l8 8M14 6l-8 8" /></svg></span>}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  children: ReactNode;
}

export function TabPanel({ value, className, children, ...rest }: TabPanelProps) {
  const { id, selected } = useTabs();
  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${idPart(value)}`}
      aria-labelledby={`${id}-tab-${idPart(value)}`}
      hidden={selected !== value}
      tabIndex={0}
      className={cx("k-tabs__panel", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
