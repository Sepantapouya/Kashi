"use client";

import {
  Children, cloneElement, createContext, isValidElement, useContext, useEffect, useId, useRef, useState,
  type KeyboardEvent, type ReactElement, type ReactNode,
} from "react";
import { cx } from "./cx.js";
import { keepInView, placeSubmenu, unplaceTip, useIsomorphicLayoutEffect, focusLeft } from "./utils.js";

export const MenuCtx = createContext<{ close: (focusTrigger?: boolean) => void; open?: boolean } | null>(null);

export interface DropdownMenuProps {
  /** دکمه‌ای که منو را باز می‌کند */
  trigger: ReactElement;
  /** نام منو برای صفحه‌خوان؛ پیش‌فرض متن دکمه */
  label?: string;
  /** هم‌ترازی با لبهٔ ابتدا یا انتهای دکمه @default "start" */
  align?: "start" | "end";
  /** «top» برای دکمه‌ای که پایین صفحه است @default "bottom" */
  side?: "bottom" | "top";
  /** کلاس اضافه روی خود منو */
  className?: string;
  children: ReactNode;
}

/** گزینه‌های فعال همین منو؛ گزینه‌های زیرمنوها مال خودشان است */
export const items = (menu: HTMLElement | null) =>
  [...(menu?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? [])].filter((el) => el.closest('[role="menu"]') === menu);

/**
 * منوی کشویی با الگوی Menu Button در WAI-ARIA:
 * Enter، Space یا ↓ باز می‌کند و اولین گزینه را فوکوس می‌کند، ↑ آخرین را؛
 * ↑↓ و Home/End حرکت، حرف اول برای پرش، Esc بستن و برگشت به دکمه، Tab بستن.
 */
export function DropdownMenu({ trigger, label, align = "start", side = "bottom", className, children }: DropdownMenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const focusOnOpen = useRef<"first" | "last">("first");
  const triggerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);

  const close = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    keepInView(menuRef.current);
    const list = items(menuRef.current);
    (focusOnOpen.current === "last" ? list[list.length - 1] : list[0])?.focus();
    const onDown = (e: PointerEvent) => {
      if (!anchorRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const openWith = (where: "first" | "last") => {
    focusOnOpen.current = where;
    setOpen(true);
  };

  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>) => menuKeyDown(e, menuRef.current, close, () => setOpen(false));

  const t = isValidElement<Record<string, unknown>>(trigger)
    ? cloneElement(trigger, {
        ref: triggerRef,
        id: `${id}-trigger`,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": open ? `${id}-menu` : undefined,
        onClick: (e: unknown) => {
          (trigger.props.onClick as ((e: unknown) => void) | undefined)?.(e);
          if (open) close(false);
          else openWith("first");
        },
        onKeyDown: (e: KeyboardEvent) => {
          (trigger.props.onKeyDown as ((e: KeyboardEvent) => void) | undefined)?.(e);
          if (e.defaultPrevented) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openWith(e.key === "ArrowUp" ? "last" : "first");
          }
        },
      })
    : trigger;

  return (
    <span className="k-menu-anchor" ref={anchorRef}>
      {t}
      <MenuCtx.Provider value={{ close, open }}>
        <ul
          ref={menuRef}
          id={`${id}-menu`}
          role="menu"
          aria-label={label}
          aria-labelledby={label ? undefined : `${id}-trigger`}
          className={cx("k-menu", align === "end" && "k-menu--end", side === "top" && "k-menu--top", className)}
          hidden={!open}
          onKeyDown={onMenuKey}
        >
          {Children.map(children, (c) => c)}
        </ul>
      </MenuCtx.Provider>
    </span>
  );
}

/** پیمایش کیبورد مشترک منوها: ↑↓، Home/End، حرف اول، Esc و Tab */
export function menuKeyDown(e: KeyboardEvent<HTMLElement>, menu: HTMLElement | null, close: () => void, dismiss: () => void) {
  const list = items(menu);
  const i = list.indexOf(document.activeElement as HTMLElement);
  const go = (j: number) => list[(j + list.length) % list.length]?.focus();
  if (e.key === "ArrowDown") go(i + 1);
  else if (e.key === "ArrowUp") go(i - 1);
  else if (e.key === "Home") go(0);
  else if (e.key === "End") go(list.length - 1);
  else if (e.key === "Escape") close();
  else if (e.key === "Tab") return dismiss();
  else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    // پرش با حرف اول
    const k = e.key.toLowerCase();
    const start = i + 1;
    const hit = [...list.slice(start), ...list.slice(0, start)].find((el) => el.textContent?.trim().toLowerCase().startsWith(k));
    hit?.focus();
  } else return;
  e.preventDefault();
}

export interface MenuItemProps {
  onSelect?: () => void;
  icon?: ReactNode;
  /** میان‌بر نمایشی، مثل "Ctrl+D" */
  shortcut?: string;
  /** «danger» برای عملیات مخرب */
  tone?: "default" | "danger";
  disabled?: boolean;
  /** لینک به‌جای عمل */
  href?: string;
  /** گزینهٔ تیک‌دار (menuitemcheckbox)، مثل «نمایش ستون تاریخ»؛ منو پس از انتخاب باز می‌ماند */
  checked?: boolean;
  children: ReactNode;
}

export function MenuItem({ onSelect, icon, shortcut, tone = "default", disabled, href, checked, children }: MenuItemProps) {
  const checkable = checked !== undefined;
  const ctx = useContext(MenuCtx);
  const cls = cx("k-menu__item", tone === "danger" && "k-menu__item--danger");
  const content = (
    <>
      {checkable && (
        <span className="k-menu__check" aria-hidden="true">
          {checked && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m5 10.5 3.2 3L15 7" /></svg>}
        </span>
      )}
      {icon}
      <span>{children}</span>
      {shortcut && <span className="k-menu__shortcut" aria-hidden="true">{shortcut}</span>}
    </>
  );
  const select = () => {
    if (disabled) return;
    onSelect?.();
    if (!checkable) ctx?.close();
  };
  return (
    <li role="none">
      {href && !disabled ? (
        <a role="menuitem" tabIndex={-1} className={cls} href={href} onClick={() => { onSelect?.(); ctx?.close(false); }}>{content}</a>
      ) : (
        <button type="button" role={checkable ? "menuitemcheckbox" : "menuitem"} aria-checked={checkable ? checked : undefined} tabIndex={-1} className={cls} aria-disabled={disabled || undefined} onClick={select}>{content}</button>
      )}
    </li>
  );
}

export const MenuSeparator = () => <li role="separator" className="k-menu__separator" />;
export const MenuLabel = ({ children }: { children: ReactNode }) => <li role="presentation" className="k-menu__label">{children}</li>;

export interface SubMenuProps {
  /** متن گزینه‌ای که زیرمنو را باز می‌کند */
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** MenuItem، MenuSeparator، MenuLabel یا SubMenu دیگر */
  children: ReactNode;
}

/**
 * زیرمنو داخل DropdownMenu یا ContextMenu (الگوی APG): Enter، Space یا کلید جهت به سمت زیرمنو (در RTL چپ) باز می‌کند،
 * جهت مخالف و Esc فقط همین زیرمنو را می‌بندند. با ماوس، hover بازش می‌کند؛ در صفحهٔ باریک روی منوی پدر می‌نشیند.
 */
export function SubMenu({ label, icon, disabled, children }: SubMenuProps) {
  const id = useId();
  const parent = useContext(MenuCtx);
  const [open, setOpen] = useState(false);
  const item = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const focusFirst = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // منوی پدر بسته شد: بار بعد زیرمنو باز نماند
  useEffect(() => { if (parent?.open === false) setOpen(false); }, [parent?.open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useIsomorphicLayoutEffect(() => {
    const a = item.current, m = menu.current;
    if (!open || !a || !m) return;
    const place = () => placeSubmenu(a, m);
    place();
    if (focusFirst.current) items(m)[0]?.focus();
    focusFirst.current = false;
    addEventListener("scroll", place, { capture: true, passive: true });
    addEventListener("resize", place);
    return () => {
      removeEventListener("scroll", place, { capture: true });
      removeEventListener("resize", place);
      unplaceTip(m);
    };
  }, [open]);

  const show = (focus: boolean) => {
    if (disabled) return;
    clearTimeout(timer.current);
    if (open) {
      if (focus) items(menu.current)[0]?.focus();
      return;
    }
    focusFirst.current = focus;
    setOpen(true);
  };
  const later = (fn: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };
  const towards = (key: string) => {
    const rtl = !!item.current && getComputedStyle(item.current).direction === "rtl";
    return key === "ArrowLeft" ? (rtl ? 1 : -1) : key === "ArrowRight" ? (rtl ? -1 : 1) : 0;
  };

  return (
    <li
      role="none"
      onPointerEnter={(e) => e.pointerType === "mouse" && later(() => show(false), 120)}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(() => setOpen(false), 220)}
      onBlur={(e) => {
        if (focusLeft(e.currentTarget, e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={item}
        type="button"
        role="menuitem"
        id={`${id}-item`}
        tabIndex={-1}
        className="k-menu__item"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-sub` : undefined}
        aria-disabled={disabled || undefined}
        // detail صفر یعنی Enter یا Space؛ آن وقت فوکوس هم به زیرمنو می‌رود
        onClick={(e) => show(e.detail === 0)}
        onKeyDown={(e) => {
          if (towards(e.key) !== 1) return;
          e.preventDefault();
          e.stopPropagation();
          show(true);
        }}
      >
        {icon}
        <span>{label}</span>
        <svg className="k-menu__arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-k-mirror=""><path d="m8 5 5 5-5 5" /></svg>
      </button>
      <ul
        ref={menu}
        // لایهٔ بالایی (Popover API)؛ overflow منوی پدر زیرمنو را نمی‌برد
        {...({ popover: "manual" } as Record<string, string>)}
        id={`${id}-sub`}
        role="menu"
        aria-labelledby={`${id}-item`}
        className="k-menu k-menu--sub"
        hidden={!open}
        onKeyDown={(e) => {
          if (e.key === "Tab") return;
          e.stopPropagation();
          const back = () => {
            setOpen(false);
            item.current?.focus();
          };
          if (towards(e.key) === -1) {
            e.preventDefault();
            back();
          } else menuKeyDown(e, menu.current, back, () => {});
        }}
      >
        {children}
      </ul>
    </li>
  );
}
