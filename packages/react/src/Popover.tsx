"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx.js";
import { finite, keepInView, focusLeft, inertOthers, tabLoop } from "./utils.js";

export interface PopoverProps {
  /** دکمه‌ای که پنجره را باز می‌کند */
  trigger: ReactElement;
  title?: ReactNode;
  children: ReactNode;
  open?: boolean;
  /** باز بودن در شروع، بدون کنترل از بیرون @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** @default "bottom-start" */
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  /** فاصله از دکمه به پیکسل @default 8 */
  offset?: number;
  /** تا باز است بقیهٔ صفحه در دسترس نیست و Tab داخل پنجره می‌چرخد؛ برای کاری که باید تمام یا لغو شود @default false */
  modal?: boolean;
  /** نام پنجره اگر title ندارد */
  "aria-label"?: string;
  className?: string;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * پنجرهٔ شناور کنار یک دکمه؛ برای فرم کوتاه، فیلتر یا توضیح.
 * فوکوس به داخل می‌رود، Esc و کلیک بیرون می‌بندد و فوکوس به دکمه برمی‌گردد.
 */
export function Popover({ trigger, title, children, open, defaultOpen = false, onOpenChange, placement = "bottom-start", offset, modal = false, "aria-label": ariaLabel, className }: PopoverProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const back = useRef(false);

  const set = (v: boolean, focusTrigger = false) => {
    if (open === undefined) setInner(v);
    onOpenChange?.(v);
    // در حالت مودال دکمه تا بسته شدن inert است؛ فوکوس پس از آزاد شدن صفحه برمی‌گردد
    if (!v && focusTrigger) modal ? (back.current = true) : triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    const p = panel.current;
    keepInView(p);
    (p?.querySelector<HTMLElement>(FOCUSABLE) ?? p)?.focus();
    const release = modal && p ? inertOthers(p) : null;
    const onDown = (e: PointerEvent) => {
      if (!(modal ? p : anchor.current)?.contains(e.target as Node)) set(false, modal);
    };
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      release?.();
      if (back.current) triggerRef.current?.focus();
      back.current = false;
    };
  }, [isOpen, modal]);

  const t = isValidElement<Record<string, unknown>>(trigger)
    ? cloneElement(trigger, {
        ref: triggerRef,
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? `${id}-panel` : undefined,
        onClick: (e: unknown) => {
          (trigger.props.onClick as ((e: unknown) => void) | undefined)?.(e);
          set(!isOpen);
        },
      })
    : trigger;

  const [side, align] = (placement ?? "bottom-start").split("-");
  return (
    <span className="k-popover-anchor" ref={anchor}>
      {t}
      <div
        ref={panel}
        id={`${id}-panel`}
        role="dialog"
        aria-modal={modal || undefined}
        aria-labelledby={title ? `${id}-title` : undefined}
        aria-label={title ? undefined : ariaLabel}
        tabIndex={-1}
        hidden={!isOpen}
        className={cx("k-popover", side === "top" && "k-popover--top", align === "end" && "k-popover--end", className)}
        style={offset === undefined ? undefined : ({ "--k-popover-offset": `${finite(offset)}px` } as CSSProperties)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            set(false, true);
          }
          if (modal) tabLoop(e, panel.current);
        }}
        onBlur={(e) => {
          if (focusLeft(anchor.current, e.relatedTarget)) set(false);
        }}
      >
        {title && <p className="k-popover__title" id={`${id}-title`}>{title}</p>}
        <div className="k-popover__body">{children}</div>
      </div>
    </span>
  );
}
