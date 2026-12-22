import { useEffect, useLayoutEffect, useRef, type Ref, type RefCallback } from "react";

export { toFaDigits } from "@kashi-ui/persian";

/** چند ref را یکی می‌کند */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as { current: T | null }).current = node;
    }
  };
}

export function isDev(): boolean {
  return typeof process !== "undefined" && process.env.NODE_ENV !== "production";
}

/** useLayoutEffect در مرورگر، useEffect در سرور؛ تا در Next.js و رندر سمت سرور هشدار ندهد */
export const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const deprecations = new Set<string>();
/**
 * هشدار یک‌باره برای قابلیت منسوخ، فقط در حالت توسعه (سیاست تغییرات: /docs/versioning/).
 * deprecate("Button.kind", "prop ‏kind منسوخ است؛ از variant استفاده کنید. در ۲.۰ حذف می‌شود.")
 */
export function deprecate(id: string, message: string) {
  if (!isDev() || deprecations.has(id)) return;
  deprecations.add(id);
  console.warn(`[kashi] منسوخ: ${message}`);
}

/**
 * پنجرهٔ باز (منو، پاپ‌اور، تقویم) را افقی داخل صفحه نگه می‌دارد: در گوشی، پنجره‌ای که از لبهٔ دکمه‌اش شروع شود ممکن است
 * از آن سوی صفحه بیرون بزند. پیش از فوکوس صدا زده شود تا مرورگر صفحه را افقی اسکرول نکند.
 */
export function keepInView(el: HTMLElement | null | undefined) {
  if (!el) return;
  el.style.translate = "";
  const w = el.offsetWidth, W = document.documentElement.clientWidth || innerWidth, m = 8;
  if (!w || w > W) return;
  // وسط کادر و offsetWidth، چون انیمیشن باز شدن کادر را لحظه‌ای کوچک‌تر نشان می‌دهد
  const r = el.getBoundingClientRect(), left = (r.left + r.right - w) / 2;
  const dx = Math.max(Math.min(left, W - w - m), Math.min(m, (W - w) / 2)) - left;
  // اگر خود دکمه بیرون از دید است (داخل بخش اسکرول‌شونده)، پنجره هم با آن بیرون می‌ماند
  if (Math.abs(dx) >= 1 && Math.abs(dx) < w) el.style.translate = `${Math.round(dx)}px`;
}

export type TipPlacement = "top" | "bottom" | "start" | "end";

/**
 * راهنما را در لایهٔ بالایی مرورگر (Popover API) و با position: fixed کنار عنصر می‌گذارد تا overflow: hidden
 * هیچ والدی آن را نبرد. اگر سمت خواسته‌شده جا نداشته باشد، به سمت مقابل می‌رود و داخل صفحه می‌ماند.
 * در RTL «start» سمت راست است. مرورگر بدون Popover API همان position: fixed را می‌گیرد.
 */
export function placeTip(anchor: HTMLElement, tip: HTMLElement, placement: TipPlacement = "top") {
  const pop = tip as HTMLElement & { showPopover?: () => void };
  tip.setAttribute("data-placed", "");
  try {
    if (pop.showPopover && !tip.matches(":popover-open")) pop.showPopover();
  } catch { /* بدون پشتیبانی کامل Popover */ }
  const a = anchor.getBoundingClientRect();
  const t = tip.getBoundingClientRect();
  const rtl = getComputedStyle(anchor).direction === "rtl";
  const gap = 8, m = 8, W = document.documentElement.clientWidth || innerWidth, H = innerHeight;
  type Side = "top" | "bottom" | "left" | "right";
  let side: Side = placement === "top" || placement === "bottom" ? placement : (placement === "start") !== rtl ? "left" : "right";
  const room: Record<Side, number> = { top: a.top - gap - m, bottom: H - a.bottom - gap - m, left: a.left - gap - m, right: W - a.right - gap - m };
  const opposite: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };
  const need = side === "top" || side === "bottom" ? t.height : t.width;
  if (room[side] < need && room[opposite[side]] > room[side]) side = opposite[side];
  let x: number, y: number;
  if (side === "top" || side === "bottom") {
    x = Math.min(Math.max(a.left + a.width / 2 - t.width / 2, m), W - t.width - m);
    y = side === "top" ? a.top - gap - t.height : a.bottom + gap;
  } else {
    y = Math.min(Math.max(a.top + a.height / 2 - t.height / 2, m), H - t.height - m);
    x = side === "left" ? a.left - gap - t.width : a.right + gap;
  }
  tip.dataset.side = side;
  const px = (v: number) => `${Math.round(v)}px`;
  tip.style.setProperty("--_x", px(x));
  tip.style.setProperty("--_y", px(y));
  // پیکان رو به وسط عنصر، حتی وقتی راهنما برای ماندن در صفحه جابه‌جا شده است
  tip.style.setProperty("--_ax", px(Math.min(Math.max(a.left + a.width / 2 - x, 10), t.width - 10)));
  tip.style.setProperty("--_ay", px(Math.min(Math.max(a.top + a.height / 2 - y, 10), t.height - 10)));
}

export function unplaceTip(tip: HTMLElement) {
  const pop = tip as HTMLElement & { hidePopover?: () => void };
  try {
    if (pop.hidePopover && tip.matches(":popover-open")) pop.hidePopover();
  } catch { /* */ }
}

/** Date نامعتبر (new Date("")) یا بیرون از تقویم شمسی (۰۰۰۱-۰۱-۰۱ پیش‌فرض ‎.NET) را null می‌کند تا کامپوننت‌های تاریخ به‌جای خطا، خالی نشان داده شوند */
export const validDate = (d: Date | null | undefined): Date | null => (d instanceof Date && d.getFullYear() >= 562 && d.getFullYear() <= 3797 ? d : null);

/** عدد نامعتبر (۰/۰ یا بی‌نهایت) صفر می‌شود تا «NaN» به چیدمان و متن نرسد */
export const finite = (n: unknown): number => (Number.isFinite(Number(n)) ? Number(n) : 0);

/** سطح عنوان (h1 تا h6) برای کامپوننت‌هایی که عنوان می‌سازند (WCAG 1.3.1) */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** تگ عنوان: سطح داده‌شده یا پیش‌فرض، به‌اضافهٔ عمق (برای زیرعنوان‌ها)، محدود به h1 تا h6 */
export const headingTag = (level: number | undefined, fallback: HeadingLevel, depth = 0) =>
  `h${Math.min(6, Math.max(1, Math.round(level ?? fallback) + depth))}` as "h2";

/**
 * دکمهٔ «قبلی» یا «بعدی» که با رسیدن به مرز غیرفعال می‌شود فوکوس را گم می‌کند و کاربر صفحه‌کلید به اول صفحه پرت می‌شود.
 * این ref روی ظرف گذاشته می‌شود و در آن حالت فوکوس را به اولین عنصر selector می‌برد.
 */
export function useHeldFocus<T extends HTMLElement>(selector: string) {
  const root = useRef<T>(null);
  useIsomorphicLayoutEffect(() => {
    const held = document.activeElement as HTMLButtonElement | null;
    if (held?.disabled && root.current?.contains(held)) root.current.querySelector<HTMLElement>(selector)?.focus();
  });
  return root;
}
