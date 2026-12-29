"use client";

import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx.js";
import { rovingKeyDown, syncRoving } from "./roving.js";
import { fitRow, keepInView, useIsomorphicLayoutEffect, arr } from "./utils.js";
import { useMessages } from "./KashiProvider.js";
import { faOverflow } from "@kashi-ui/persian";

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /** نام نوار برای صفحه‌خوان، مثل «قالب‌بندی متن» (لازم) */
  "aria-label": string;
  orientation?: "horizontal" | "vertical";
  /** بدون قاب و پس‌زمینه، مثلاً داخل سرتیتر کارت */
  plain?: boolean;
  /** پس از آخرین کنترل به اولی برگردد */
  loop?: boolean;
  /**
   * وقتی کنترل‌ها جا نمی‌شوند: «wrap» به خط بعد می‌روند، «menu» آخری‌ها پشت دکمهٔ «بیشتر» پنهان می‌شوند و با زدنش زیر نوار باز می‌شوند.
   * «menu» فقط برای نوار افقی است. @default "wrap"
   */
  overflow?: "wrap" | "menu";
  children: ReactNode;
}

/**
 * نوار ابزار با role="toolbar" (الگوی APG): کل نوار یک توقف Tab است و کلیدهای جهت بین دکمه‌ها،
 * Toggle، ToggleGroup و فیلدها می‌روند (در RTL «راست» یعنی قبلی). Home و End اولی و آخری.
 * فیلد متنی داخل نوار کلیدهای چپ و راست را برای خودش نگه می‌دارد.
 */
export function Toolbar({ orientation = "horizontal", plain, loop = true, overflow = "wrap", className, style, children, onKeyDown, onFocus, ...rest }: ToolbarProps) {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const collapse = overflow === "menu" && orientation === "horizontal";
  const [hidden, setHidden] = useState(0);
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(0);
  const expanded = collapse && open && hidden > 0;

  const fit = () => {
    const el = root.current, row = strip.current, btn = more.current;
    if (!collapse || !el || !row || !btn) return;
    const s = getComputedStyle(el);
    const room = el.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0);
    const was = btn.hidden;
    btn.hidden = false;
    const width = btn.offsetWidth;
    btn.hidden = was;
    // در jsdom و پیش از چیده شدن صفحه اندازه‌ها صفرند؛ چیزی پنهان نمی‌شود
    setHidden(room > 0 ? fitRow([...row.children] as HTMLElement[], room, parseFloat(getComputedStyle(row).columnGap) || 0, width).length : 0);
  };
  const latest = useRef(fit);
  latest.current = fit;
  useIsomorphicLayoutEffect(() => { fit(); });
  useEffect(() => {
    if (!collapse || !root.current) return;
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => latest.current());
    ro.observe(root.current);
    return () => ro.disconnect();
  }, [collapse]);
  useEffect(() => syncRoving(root.current));
  useEffect(() => {
    if (!expanded) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [expanded]);

  return (
    <ToolbarOrientation.Provider value={orientation}>
    <div
      ref={root}
      role="toolbar"
      aria-orientation={orientation}
      className={cx("k-toolbar", orientation === "vertical" && "k-toolbar--vertical", plain && "k-toolbar--plain", collapse && "k-toolbar--overflow", className)}
      data-expanded={expanded ? "" : undefined}
      style={expanded ? ({ ...style, "--_bar": `${height}px` } as CSSProperties) : style}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        // گروه دکمه‌های داخل نوار پیمایش خودش را ندارد: نوار همه را یک‌جا می‌پیماید
        e.stopPropagation();
        if (expanded && e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
          more.current?.focus();
          return;
        }
        rovingKeyDown(e, root.current, { orientation, loop });
      }}
      onFocus={(e) => {
        onFocus?.(e);
        const t = e.target as HTMLElement;
        if (!t.closest("[role=menu], [role=dialog], [role=listbox]")) syncRoving(root.current, t);
      }}
      {...rest}
    >
      {collapse ? (
        <>
          <div ref={strip} className="k-toolbar__strip">{children}</div>
          <MoreButton ref={more} hidden={!hidden} open={expanded} onClick={() => { setHeight(root.current?.offsetHeight ?? 0); setOpen(!open); }} />
        </>
      ) : children}
    </div>
    </ToolbarOrientation.Provider>
  );
}

const MoreButton = forwardRef<HTMLButtonElement, { hidden: boolean; open: boolean; onClick: () => void }>(function MoreButton({ hidden, open, onClick }, ref) {
  const M = useMessages({ overflow: faOverflow });
  return (
    <button ref={ref} type="button" className="k-btn k-btn--tertiary k-btn--sm k-btn--icon k-toolbar__more" aria-label={M.overflow.tools} aria-expanded={open} hidden={hidden} onClick={onClick}>
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="16" cy="10" r="1.6" /></svg>
    </button>
  );
});

const ToolbarOrientation = createContext<"horizontal" | "vertical">("horizontal");

/** گروهی از کنترل‌های مرتبط داخل نوار ابزار، با نام اختیاری */
export function ToolbarGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div role="group" className={cx("k-toolbar__group", className)} {...rest} />;
}

/** خط جداکننده بین گروه‌ها */
export function ToolbarSeparator({ className }: { className?: string }) {
  // جداکننده عمود بر جهت نوار است؛ پیش‌فرض role=separator افقی است
  const o = useContext(ToolbarOrientation);
  return <div role="separator" aria-orientation={o === "horizontal" ? "vertical" : "horizontal"} className={cx("k-toolbar__separator", className)} />;
}

/** فضای خالی که کنترل‌های بعدی را به انتهای نوار می‌برد */
export function ToolbarSpacer() {
  return <div className="k-toolbar__spacer" aria-hidden="true" />;
}

// ---------- نوار منو ----------

export interface MenubarItem {
  label: ReactNode;
  onSelect?: () => void;
  /** میان‌بر نمایشی، مثل "Ctrl+S" */
  shortcut?: string;
  disabled?: boolean;
  /** گزینهٔ تیک‌دار (menuitemcheckbox)؛ منو پس از انتخاب باز می‌ماند */
  checked?: boolean;
  tone?: "default" | "danger";
  href?: string;
  icon?: ReactNode;
}
export type MenubarEntry = MenubarItem | "separator";

export interface MenubarMenu {
  label: ReactNode;
  items: MenubarEntry[];
  disabled?: boolean;
}

export interface MenubarProps {
  menus: MenubarMenu[];
  /** نام نوار منو برای صفحه‌خوان، مثل «منوی ویرایشگر» */
  "aria-label": string;
  className?: string;
}

const isItem = (e: MenubarEntry): e is MenubarItem => e !== "separator";

/**
 * نوار منو با role="menubar"، مثل «فایل / ویرایش / نما» بالای ویرایشگرها (الگوی APG):
 * ← و → بین منوها (در RTL برعکس)، ↓ یا Enter منو را باز می‌کند و ↑ از آخر؛ وقتی منویی باز است، ← و →
 * منوی کناری را باز می‌کنند. Esc منو را می‌بندد و فوکوس را به عنوانش برمی‌گرداند؛ Tab از نوار بیرون می‌رود.
 */
export function Menubar({ menus: menusProp, "aria-label": label, className }: MenubarProps) {
  const menus = arr(menusProp).map((m) => (arr(m.items) === m.items ? m : { ...m, items: arr(m.items) }));
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const focusIn = useRef<"first" | "last" | null>(null);
  const bar = useRef<HTMLUListElement>(null);
  const triggers = () => [...(bar.current?.querySelectorAll<HTMLElement>(":scope > li > .k-menubar__trigger") ?? [])];
  const menuItems = (i: number) => [...(bar.current?.querySelectorAll<HTMLElement>(`#${CSS_ID(id)}-m${i} [role^=menuitem]:not([aria-disabled=true])`) ?? [])];

  // منوی آخر نوار در صفحهٔ باریک از لبه بیرون می‌زد
  useIsomorphicLayoutEffect(() => {
    if (open !== null) keepInView(bar.current?.querySelector<HTMLElement>(`#${CSS_ID(id)}-m${open}`));
  }, [open]);
  useEffect(() => {
    if (open === null) return;
    const list = menuItems(open);
    if (focusIn.current) (focusIn.current === "last" ? list[list.length - 1] : list[0])?.focus();
    focusIn.current = null;
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const enabled = menus.map((m, i) => (m.disabled ? -1 : i)).filter((i) => i >= 0);
  const rtl = () => !!bar.current && getComputedStyle(bar.current).direction === "rtl";
  const neighbour = (i: number, step: number) => {
    const at = enabled.indexOf(i);
    return enabled[(at + step + enabled.length) % enabled.length];
  };
  const goTo = (i: number, keepOpen: boolean) => {
    setActive(i);
    triggers()[i]?.focus();
    if (keepOpen) {
      focusIn.current = "first";
      setOpen(i);
    } else setOpen(null);
  };
  const horizontalStep = (key: string) => (key === "ArrowRight" ? (rtl() ? -1 : 1) : key === "ArrowLeft" ? (rtl() ? 1 : -1) : 0);

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = horizontalStep(e.key);
    if (step) goTo(neighbour(i, step), open !== null);
    else if (e.key === "Home") goTo(enabled[0], false);
    else if (e.key === "End") goTo(enabled[enabled.length - 1], false);
    else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      focusIn.current = "first";
      setOpen(i);
    } else if (e.key === "ArrowUp") {
      focusIn.current = "last";
      setOpen(i);
    } else if (e.key === "Escape") setOpen(null);
    else return;
    e.preventDefault();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>, i: number) => {
    const list = menuItems(i);
    const at = list.indexOf(document.activeElement as HTMLElement);
    const step = horizontalStep(e.key);
    if (e.key === "ArrowDown") list[(at + 1) % list.length]?.focus();
    else if (e.key === "ArrowUp") list[(at - 1 + list.length) % list.length]?.focus();
    else if (e.key === "Home") list[0]?.focus();
    else if (e.key === "End") list[list.length - 1]?.focus();
    else if (step) goTo(neighbour(i, step), true);
    else if (e.key === "Escape") goTo(i, false);
    else if (e.key === "Tab") {
      setOpen(null);
      return;
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      const rest = [...list.slice(at + 1), ...list.slice(0, at + 1)];
      rest.find((el) => el.textContent?.trim().toLowerCase().startsWith(k))?.focus();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const select = (i: number, it: MenubarItem) => {
    if (it.disabled) return;
    it.onSelect?.();
    if (it.checked === undefined) goTo(i, false);
  };

  return (
    <ul ref={bar} role="menubar" aria-label={label} className={cx("k-menubar", className)}>
      {menus.map((m, i) => (
        <li key={i} role="none" className="k-menubar__item">
          <button
            type="button"
            role="menuitem"
            id={`${id}-t${i}`}
            className="k-menubar__trigger"
            aria-haspopup="menu"
            aria-expanded={open === i}
            aria-controls={open === i ? `${id}-m${i}` : undefined}
            aria-disabled={m.disabled || undefined}
            tabIndex={i === active ? 0 : -1}
            onClick={() => {
              if (m.disabled) return;
              setActive(i);
              setOpen(open === i ? null : i);
            }}
            onPointerEnter={() => {
              if (open !== null && open !== i && !m.disabled) {
                setActive(i);
                setOpen(i);
              }
            }}
            onKeyDown={(e) => onTriggerKey(e, i)}
          >
            {m.label}
          </button>
          <ul role="menu" id={`${id}-m${i}`} aria-labelledby={`${id}-t${i}`} className="k-menu" hidden={open !== i} onKeyDown={(e) => onMenuKey(e, i)}>
            {m.items.map((it, j) =>
              isItem(it) ? (
                <li role="none" key={j}>
                  {it.href && !it.disabled ? (
                    <a role="menuitem" tabIndex={-1} className={cx("k-menu__item", it.tone === "danger" && "k-menu__item--danger")} href={it.href} onClick={() => { it.onSelect?.(); setOpen(null); }}>
                      {it.icon}
                      <span>{it.label}</span>
                      {it.shortcut && <span className="k-menu__shortcut" aria-hidden="true">{it.shortcut}</span>}
                    </a>
                  ) : (
                    <button
                      type="button"
                      role={it.checked === undefined ? "menuitem" : "menuitemcheckbox"}
                      aria-checked={it.checked}
                      aria-disabled={it.disabled || undefined}
                      aria-keyshortcuts={it.shortcut?.replace(/\s/g, "")}
                      tabIndex={-1}
                      className={cx("k-menu__item", it.tone === "danger" && "k-menu__item--danger")}
                      onClick={() => select(i, it)}
                    >
                      {it.checked !== undefined && (
                        <span className="k-menu__check" aria-hidden="true">
                          {it.checked && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m5 10.5 3.2 3L15 7" /></svg>}
                        </span>
                      )}
                      {it.icon}
                      <span>{it.label}</span>
                      {it.shortcut && <span className="k-menu__shortcut" aria-hidden="true">{it.shortcut}</span>}
                    </button>
                  )}
                </li>
              ) : (
                <li role="separator" key={j} className="k-menu__separator" />
              ),
            )}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** useId در React شامل «:» است؛ برای querySelector باید فرار داده شود */
const CSS_ID = (s: string) => s.replace(/[^\w-]/g, (c) => `\\${c}`);
