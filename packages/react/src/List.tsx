"use client";

import { Children, useEffect, useId, useRef, useState, type ElementType, type HTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useHeldFocus, arr } from "./utils.js";
import { useMessages } from "./KashiProvider.js";
import { faCommon, faList } from "@kashi-ui/persian";

export interface ListProps extends Omit<HTMLAttributes<HTMLUListElement>, "title"> {
  /** عنوان بالای فهرست؛ نام فهرست برای صفحه‌خوان هم هست */
  header?: ReactNode;
  /** «card» قاب و گوشهٔ گرد @default "plain" */
  variant?: "plain" | "card";
  /** خط بین ردیف‌ها @default true */
  divided?: boolean;
  /** @default "md" */
  size?: "sm" | "md";
  /** ListItem ها */
  children: ReactNode;
}

/** فهرست ردیف‌های یک تا سه‌خطی، مثل صفحهٔ تنظیمات یا فهرست گفت‌وگوها؛ ul واقعی، پس صفحه‌خوان تعداد را می‌گوید */
export function List({ header, variant = "plain", divided = true, size = "md", className, children, ...rest }: ListProps) {
  const id = useId();
  // ردیف حذف‌شده فوکوس را با خود نبرد
  const root = useHeldFocus<HTMLUListElement>();
  const list = (
    // Safari با list-style: none نقش فهرست را برمی‌دارد؛ role آن را نگه می‌دارد
    <ul ref={root} role="list" aria-labelledby={header ? `${id}-h` : undefined} className={cx("k-list", variant === "card" && "k-list--card", divided && "k-list--divided", size === "sm" && "k-list--sm", className)} {...rest}>
      {children}
    </ul>
  );
  if (!header) return list;
  return <div><div className="k-list__header" id={`${id}-h`}>{header}</div>{list}</div>;
}

export interface ListAction {
  label: string;
  icon?: ReactNode;
  /** @default "neutral" */
  tone?: "neutral" | "brand" | "danger";
  onSelect: () => void;
}

export interface ListItemProps {
  title: ReactNode;
  /** خط دوم (و سوم) */
  description?: ReactNode;
  /** آیکون، آواتار یا تصویر ابتدای ردیف */
  leading?: ReactNode;
  /** متن، نشان یا کنترل انتهای ردیف، مثل Switch */
  trailing?: ReactNode;
  /** کل ردیف پیوند می‌شود و فلش می‌گیرد */
  href?: string;
  /** کل ردیف دکمه می‌شود */
  onClick?: () => void;
  /** کامپوننت پیوند مسیریاب، مثل Link در Next.js */
  linkAs?: ElementType;
  /** فلش انتهای ردیف @default برای href روشن */
  chevron?: boolean;
  /** ردیف انتخاب‌شده */
  selected?: boolean;
  disabled?: boolean;
  /** کارهایی که با کشیدن ردیف (یا دکمهٔ «⋯») دیده می‌شوند */
  actions?: ListAction[];
  /** میان‌بر: دکمهٔ قرمز «حذف» به انتهای actions اضافه می‌شود */
  onDelete?: () => void;
  className?: string;
}

const Dots = <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="16" cy="10" r="1.6" /></svg>;
const Trash = <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 5.5h13M8 5.5V3.75h4V5.5M5 5.5l.75 11h8.5l.75-11M8.25 8.5v5M11.75 8.5v5" /></svg>;

/**
 * ردیف فهرست. با actions یا onDelete می‌شود ردیف را کشید تا دکمه‌ها پیدا شوند؛ دکمهٔ «⋯» همان کار را بدون کشیدن می‌کند
 * (WCAG 2.5.7) و با کیبورد و صفحه‌خوان هم در دسترس است.
 */
export function ListItem({ title, description, leading, trailing, href, onClick, linkAs, chevron = !!href, selected, disabled, actions: actionsProp = [], onDelete, className }: ListItemProps) {
  const actions = arr(actionsProp);
  const M = useMessages({ list: faList, common: faCommon });
  const id = useId();
  const [open, setOpen] = useState(false);
  const item = useRef<HTMLLIElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; from: number; dx: number; on: boolean } | null>(null);
  /** کلیک پس از کشیدن، ردیف را باز نکند */
  const swallow = useRef(false);
  const all: ListAction[] = onDelete ? [...actions, { label: M.common.removeShort, icon: Trash, tone: "danger", onSelect: onDelete }] : actions;
  const swipe = all.length > 0 && !disabled;

  const width = () => panel.current?.offsetWidth ?? 0;
  const setX = (v: number) => item.current?.style.setProperty("--_x", `${v}px`);
  useEffect(() => { setX(open ? width() : 0); }, [open, all.length]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => { if (!item.current?.contains(e.target as Node)) setOpen(false); };
    // پس از کشیدن، فوکوس داخل ردیف نیست (در Safari پس از کلیک هم)؛ Esc باز هم باید ردیف را ببندد
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) close(document.activeElement === document.body || !!item.current?.contains(document.activeElement)); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const down = (e: PointerEvent) => {
    swallow.current = false;
    if (!swipe || e.button !== 0 || (e.target as Element).closest("input, select, textarea, [role=slider], [role=switch]")) return;
    drag.current = { x: e.clientX, y: e.clientY, from: open ? width() : 0, dx: 0, on: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return void (drag.current = null);
      if (Math.abs(dx) < 8) return;
      d.on = true;
      row.current?.setPointerCapture?.(e.pointerId);
      item.current?.setAttribute("data-dragging", "");
    }
    const rtl = getComputedStyle(item.current!).direction === "rtl";
    const max = width();
    const x = d.from + (rtl ? dx : -dx);
    // بیشتر از پهنای دکمه‌ها سفت می‌شود
    d.dx = Math.max(0, x > max ? max + (x - max) * 0.2 : x);
    setX(d.dx);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    swallow.current = true;
    item.current?.removeAttribute("data-dragging");
    const next = d.dx > width() / 2;
    settle();
    setX(next ? width() : 0);
    setOpen(next);
  };
  // تا پایان برگشتن ردیف، دکمه‌های پشتش دیده شوند
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const settle = () => {
    item.current?.setAttribute("data-settling", "");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => item.current?.removeAttribute("data-settling"), 340);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = (focus: boolean) => {
    settle();
    setOpen(false);
    if (focus) more.current?.focus();
  };

  const main = (
    <>
      {leading != null && <span className="k-list__leading">{leading}</span>}
      <span className="k-list__text">
        <span className="k-list__title" id={`${id}-t`}>{title}</span>
        {description != null && <span className="k-list__description">{description}</span>}
      </span>
    </>
  );
  const A = linkAs ?? "a";
  const shared = { className: "k-list__main", "aria-current": selected ? ("true" as const) : undefined };
  return (
    <li
      ref={item}
      className={cx("k-list__item", className)}
      data-swipe={swipe ? "" : undefined}
      data-open={open ? "" : undefined}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.stopPropagation();
          close(true);
        }
      }}
    >
      <div
        ref={row}
        className="k-list__row"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDragStart={(e) => swipe && e.preventDefault()}
        onClickCapture={(e) => {
          // پس از لمس، کلیکی نمی‌آید؛ Enter بعدی (detail صفر) نباید خورده شود
          if (!swallow.current || e.detail === 0) return;
          swallow.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {href && !disabled ? (
          <A href={href} onClick={onClick} {...shared}>{main}</A>
        ) : onClick || href ? (
          <button type="button" aria-disabled={disabled || undefined} onClick={() => !disabled && onClick?.()} {...shared}>{main}</button>
        ) : (
          <div {...shared} aria-disabled={disabled || undefined}>{main}</div>
        )}
        {(trailing != null || chevron) && (
          <span className="k-list__trailing">
            {trailing}
            {chevron && <svg className="k-list__chevron" data-k-mirror="" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>}
          </span>
        )}
        {swipe && (
          <button ref={more} type="button" className="k-list__more" aria-expanded={open} aria-controls={`${id}-a`} aria-label={typeof title === "string" ? M.list.actionsFor(title) : M.list.actions} onClick={() => (open ? close(false) : setOpen(true))}>{Dots}</button>
        )}
      </div>
      {swipe && (
        // بعد از ردیف در صفحه است تا Tab از «⋯» به دکمه‌ها برود؛ visibility: hidden تا باز نشده فوکوس نمی‌گیرند
        <div ref={panel} id={`${id}-a`} className="k-list__actions" role="group" aria-labelledby={`${id}-t`}>
          {Children.toArray(all.map((a) => (
            <button type="button" className={cx("k-list__action", a.tone && a.tone !== "neutral" && `k-list__action--${a.tone}`)} onClick={() => { close(true); a.onSelect(); }}>
              {a.icon}
              {a.label}
            </button>
          )))}
        </div>
      )}
    </li>
  );
}
