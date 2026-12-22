import type { KeyboardEvent } from "react";

const SELECTOR = 'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([disabled])';

/** کنترل‌های قابل‌فوکوس یک نوار (بدون آن‌هایی که داخل منو یا پنجرهٔ باز هستند) */
export function rovingItems(root: HTMLElement | null, selector = SELECTOR): HTMLElement[] {
  if (!root) return [];
  return [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (el) => !el.closest("[role=menu], [role=dialog], [role=listbox]") && !el.closest("[hidden]") && !el.closest("[role=toolbar]:not([data-expanded]) [data-overflow]") && el.getAttribute("aria-disabled") !== "true" && el.dataset.roving !== "skip",
  );
}

/** یک کنترل در Tab: بقیه tabindex=-1 می‌گیرند. current کنترل فعال است (یا اولی) */
export function syncRoving(root: HTMLElement | null, current?: HTMLElement | null, selector = SELECTOR) {
  const list = rovingItems(root, selector);
  const active = current && list.includes(current) ? current : (list.find((el) => el.getAttribute("tabindex") === "0") ?? list.find((el) => el.getAttribute("aria-pressed") === "true") ?? list[0]);
  for (const el of list) el.tabIndex = el === active ? 0 : -1;
}

/**
 * پیمایش با کلیدهای جهت در نوار ابزار و گروه دکمه‌ها (الگوی roving tabindex در APG).
 * در RTL «راست» یعنی قبلی؛ Home و End اولی و آخری. orientation عمودی ↑↓ را به‌کار می‌برد. true یعنی کلید مصرف شد.
 */
export function rovingKeyDown(e: KeyboardEvent<HTMLElement>, root: HTMLElement | null, { orientation = "horizontal", loop = true, selector = SELECTOR }: { orientation?: "horizontal" | "vertical"; loop?: boolean; selector?: string } = {}): boolean {
  const list = rovingItems(root, selector);
  const target = e.target as HTMLElement;
  const i = list.indexOf(target);
  if (i < 0) return false;
  // فیلد متنی کلیدهای چپ و راست را خودش لازم دارد
  if ((target instanceof HTMLInputElement && target.type !== "checkbox" && target.type !== "radio") || target instanceof HTMLTextAreaElement) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") return false;
  }
  const rtl = !!root && getComputedStyle(root).direction === "rtl";
  let step = 0;
  if (orientation === "horizontal") {
    if (e.key === "ArrowRight") step = rtl ? -1 : 1;
    else if (e.key === "ArrowLeft") step = rtl ? 1 : -1;
  } else if (e.key === "ArrowDown") step = 1;
  else if (e.key === "ArrowUp") step = -1;
  let j: number;
  if (step) {
    j = i + step;
    if (j < 0 || j >= list.length) {
      if (!loop) return true;
      j = (j + list.length) % list.length;
    }
  } else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = list.length - 1;
  else return false;
  e.preventDefault();
  for (const el of list) el.tabIndex = -1;
  list[j].tabIndex = 0;
  list[j].focus();
  return true;
}
