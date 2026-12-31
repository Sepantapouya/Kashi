"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx.js";
import { placeTip, unplaceTip, useIsomorphicLayoutEffect, type TipPlacement } from "./utils.js";

export interface HoverCardProps {
  /** عنصری که کارت برایش باز می‌شود؛ معمولاً پیوند یا نام کاربر. خودش باید قابل‌فوکوس باشد */
  children: ReactElement;
  /** محتوای کارت */
  content: ReactNode;
  /** تأخیر باز شدن با ماوس (میلی‌ثانیه)؛ برای اینکه با رد شدن ماوس نپرد */
  openDelay?: number;
  /** تأخیر بسته شدن، تا ماوس به خود کارت برسد */
  closeDelay?: number;
  placement?: TipPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** نام کارت برای صفحه‌خوان؛ پیش‌فرض متن عنصر */
  "aria-label"?: string;
  className?: string;
}

/**
 * کارت پیش‌نمایش با نگه داشتن ماوس یا فوکوس روی یک پیوند یا نام کاربر، مثل پیش‌نمایش پروفایل.
 * با تأخیر باز می‌شود، تا رفتن ماوس روی خود کارت باز می‌ماند و Esc می‌بندد (WCAG 1.4.13).
 * کارت در لایهٔ بالایی است و کنار عنصر جا می‌گیرد؛ اگر جا نباشد به سمت مقابل می‌رود.
 * محتوای کارت فقط تکمیلی است: هر کاری که در کارت هست باید با کلیک روی خود پیوند هم ممکن باشد.
 * کارت داخل همان <span> است تا تم و متغیرهای CSS را به ارث ببرد؛ اگر پیوند داخل <p> است، محتوا را با <span> بسازید
 * (کلاس‌های k-hovercard__* روی span هم بلوکی‌اند).
 */
export function HoverCard({
  children, content, openDelay = 500, closeDelay = 300, placement = "bottom", open: openProp, defaultOpen = false, onOpenChange, disabled,
  "aria-label": ariaLabel, className,
}: HoverCardProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = !disabled && (controlled ? openProp : inner);
  const latest = useRef(open);
  latest.current = open;
  const setOpen = (next: boolean) => {
    if (next) tapped.current = false;
    if (next === latest.current) return;
    if (!controlled) setInner(next);
    onOpenChange?.(next);
  };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // اگر والد open را ثابت بسته نگه دارد کارت باز نمی شود؛ تپ اول را یاد نگه می داریم تا تپ دوم به پیوند برسد
  const tapped = useRef(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      clearTimeout(timer.current);
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  // روی صفحه لمسی هاور نیست: تپ بیرون کارت آن را می بندد
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      if (!anchor.current?.contains(e.target as Node)) {
        tapped.current = false;
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);
  // کارت فقط در مرورگر ساخته می‌شود: پیوند معمولاً داخل یک <p> است و HTML سرور با محتوای بلوکی کارت به‌هم می‌ریزد
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useIsomorphicLayoutEffect(() => {
    const a = anchor.current, c = card.current;
    if (!a || !c) return;
    if (!open) {
      c.removeAttribute("data-placed");
      return unplaceTip(c);
    }
    const target = (a.firstElementChild as HTMLElement | null) ?? a;
    const place = () => placeTip(target, c, placement);
    place();
    addEventListener("scroll", place, { capture: true, passive: true });
    addEventListener("resize", place);
    return () => {
      removeEventListener("scroll", place, { capture: true });
      removeEventListener("resize", place);
      unplaceTip(c);
    };
  }, [open, placement, content, mounted]);

  const child = isValidElement<{ "aria-describedby"?: string; "aria-expanded"?: boolean }>(children) && !disabled
    ? cloneElement(children, { "aria-describedby": [children.props["aria-describedby"], open ? id : null].filter(Boolean).join(" ") || undefined })
    : children;

  return (
    <span
      ref={anchor}
      className="k-hovercard-anchor"
      onClick={(e) => {
        // تپ اول روی صفحه لمسی کارت را باز می کند و تپ دوم رفتار خود پیوند را انجام می دهد
        if (!disabled && matchMedia("(hover: none)").matches && !open && !card.current?.contains(e.target as Node)) {
          if (tapped.current) {
            tapped.current = false;
            return;
          }
          tapped.current = true;
          e.preventDefault();
          show(0);
        }
      }}
      onMouseEnter={() => show(openDelay)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        if (!next || !anchor.current?.contains(next)) hide();
      }}
    >
      {child}
      {mounted && (
        <span
          ref={card}
          id={id}
          {...({ popover: "manual" } as Record<string, string>)}
          role="group"
          aria-label={ariaLabel}
          className={cx("k-hovercard", className)}
          hidden={!open}
        >
          {content}
        </span>
      )}
    </span>
  );
}
