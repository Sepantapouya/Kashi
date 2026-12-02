"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx.js";
import { placeTip, unplaceTip, useIsomorphicLayoutEffect } from "./utils.js";

export interface TooltipProps {
  /** متن راهنما؛ فقط توضیح تکمیلی، نه اطلاعات ضروری */
  content: ReactNode;
  /** عنصر فوکوس‌پذیر، معمولاً یک دکمه */
  children: ReactElement;
  /** «start»/«end» کنار عنصر؛ در RTL «start» سمت راست است @default "top" */
  placement?: "top" | "bottom" | "start" | "end";
  /** تأخیر نمایش با hover بر حسب میلی‌ثانیه @default 300 */
  delay?: number;
  /** تأخیر بستن پس از خروج ماوس یا فوکوس، بر حسب میلی‌ثانیه @default 100 */
  closeDelay?: number;
  /** حالت کنترل‌شده؛ همراه با onOpenChange */
  open?: boolean;
  /** باز بودن اولیه در حالت کنترل‌نشده @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** راهنما نمایش داده نمی‌شود و aria-describedby هم وصل نمی‌شود */
  disabled?: boolean;
  /** میان‌بر کیبورد کنار متن، مثل "Ctrl+S" (با <kbd> و جهت چپ‌به‌راست) */
  shortcut?: string;
  /** عنوان راهنمای غنی (Material rich tooltip)؛ متن content زیر آن می‌آید */
  title?: ReactNode;
}

/**
 * راهنمای کوتاه طبق WCAG 1.4.13: با hover و فوکوس نمایش داده می‌شود، روی خودش هم hover پذیر است
 * و با Esc بسته می‌شود. با aria-describedby به عنصر متصل است.
 * در لایهٔ بالایی مرورگر نمایش داده می‌شود، پس overflow: hidden والدها (مثل کارت) آن را نمی‌برد،
 * و اگر سمت خواسته‌شده جا نداشته باشد به سمت مقابل می‌رود.
 */
export function Tooltip({
  content, children, placement = "top", delay = 300, closeDelay = 100,
  open: openProp, defaultOpen = false, onOpenChange, disabled = false, shortcut, title,
}: TooltipProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = !disabled && (controlled ? openProp : inner);
  const latest = useRef(open);
  latest.current = open;
  const setOpen = (next: boolean) => {
    if (next === latest.current) return;
    if (!controlled) setInner(next);
    onOpenChange?.(next);
  };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);

  const show = (wait: number) => {
    if (disabled) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), wait);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), closeDelay);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  useIsomorphicLayoutEffect(() => {
    const a = anchor.current, t = tip.current;
    if (!a || !t) return;
    if (!open) return unplaceTip(t);
    const place = () => placeTip(a, t, placement);
    place();
    addEventListener("scroll", place, { capture: true, passive: true });
    addEventListener("resize", place);
    return () => {
      removeEventListener("scroll", place, { capture: true });
      removeEventListener("resize", place);
      unplaceTip(t);
    };
  }, [open, placement, content]);

  const child = !disabled && isValidElement<{ "aria-describedby"?: string }>(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" "),
      })
    : children;

  return (
    <span
      ref={anchor}
      className="k-tooltip-anchor"
      onMouseEnter={() => show(delay)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
    >
      {child}
      <span
        ref={tip}
        // لایهٔ بالایی (Popover API)؛ والدِ دارای overflow یا transform راهنما را نمی‌برد
        {...({ popover: "manual" } as Record<string, string>)}
        role="tooltip"
        id={id} className={cx("k-tooltip", placement !== "top" && `k-tooltip--${placement}`, title != null && "k-tooltip--rich")} hidden={!open}>
        {title != null && <span className="k-tooltip__title">{title}</span>}
        {title != null ? <span className="k-tooltip__body">{content}</span> : content}
        {shortcut && <kbd className="k-tooltip__kbd" dir="ltr">{shortcut}</kbd>}
      </span>
    </span>
  );
}
