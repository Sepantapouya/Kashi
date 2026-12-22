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

/** زیرمنو کنار گزینه‌اش: سمت انتها (در RTL چپ)، اگر جا نبود سمت دیگر، و در گوشی روی منوی پدر و داخل صفحه */
export function placeSubmenu(item: HTMLElement, menu: HTMLElement) {
  const pop = menu as HTMLElement & { showPopover?: () => void };
  try {
    if (pop.showPopover && !menu.matches(":popover-open")) pop.showPopover();
  } catch { /* بدون پشتیبانی کامل Popover */ }
  const a = item.getBoundingClientRect();
  const w = menu.offsetWidth, h = menu.offsetHeight, m = 8;
  const W = document.documentElement.clientWidth || innerWidth, H = innerHeight;
  const left = a.left - w, right = a.right;
  const rtl = getComputedStyle(item).direction === "rtl";
  const fits = (x: number) => x >= m && x + w <= W - m;
  const [first, second] = rtl ? [left, right] : [right, left];
  const x = fits(first) ? first : fits(second) ? second : Math.min(Math.max(first, m), Math.max(m, W - w - m));
  // کنار منوی پدر، اولین گزینه هم‌تراز گزینهٔ بازکننده است؛ روی منوی پدر، زیر همان گزینه
  const y = fits(first) || fits(second) ? a.top - 7 : a.bottom + 2;
  menu.style.setProperty("--_x", `${Math.round(x)}px`);
  menu.style.setProperty("--_y", `${Math.round(Math.min(Math.max(y, m), Math.max(m, H - h - m)))}px`);
}

/**
 * سرریز یک ردیف (نوار ابزار یا زبانه‌ها): فرزندهایی که جا نمی‌شوند data-overflow می‌گیرند و CSS پنهانشان می‌کند.
 * keep همیشه دیده می‌شود (زبانهٔ فعال). خروجی، فرزندهای پنهان به ترتیب صفحه است.
 */
export function fitRow<T extends HTMLElement>(kids: T[], room: number, gap: number, moreWidth: number, keep?: Element | null): T[] {
  for (const k of kids) k.removeAttribute("data-overflow");
  const widths = kids.map((k) => {
    if (k.classList.contains("k-toolbar__spacer")) return 0;
    const s = getComputedStyle(k);
    return k.offsetWidth + (parseFloat(s.marginLeft) || 0) + (parseFloat(s.marginRight) || 0);
  });
  const total = widths.reduce((a, w) => a + w + gap, -gap);
  if (!kids.length || total <= room + 0.5) return [];
  const at = keep ? kids.indexOf(keep as T) : -1;
  let left = room - moreWidth - gap - (at >= 0 ? widths[at] + gap : 0);
  let full = false;
  const out: T[] = [];
  kids.forEach((k, i) => {
    if (i === at) return;
    if (!full && widths[i] <= left) left -= widths[i] + gap;
    else {
      full = true;
      out.push(k);
    }
  });
  // جداکنندهٔ بی‌همسایه در انتهای نوار نماند
  for (let i = kids.indexOf(out[0]) - 1; i >= 0 && kids[i].getAttribute("role") === "separator"; i--) out.unshift(kids[i]);
  for (const k of out) k.setAttribute("data-overflow", "");
  return out;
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

const FOCUSABLE = 'button:not(:disabled):not([tabindex="-1"]), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]';

/**
 * دکمه‌ای که با زدن خودش غیرفعال می‌شود («بعدی» در آخرین صفحه) یا از صفحه می‌رود («حذف این بازه») فوکوس را گم می‌کند و کاربر
 * صفحه‌کلید به اول صفحه پرت می‌شود. این ref روی ظرف گذاشته می‌شود و در آن حالت فوکوس را به selector، یا بدون آن به نزدیک‌ترین
 * کنترل فعال می‌برد. فقط در پی کلیک یا Enter خود کاربر؛ تغییر داده از بیرون فوکوس را نمی‌گیرد.
 */
export function useHeldFocus<T extends HTMLElement>(selector?: string) {
  const root = useRef<T>(null);
  /** دکمهٔ زده‌شده و ظرف‌هایش از نزدیک به دور؛ پس از حذف دکمه هنوز می‌دانیم کجا بود */
  const pressed = useRef<{ el: HTMLElement; parents: HTMLElement[] } | null>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    const onClick = () => {
      const active = document.activeElement as HTMLElement | null;
      if (!active || active === el || !el.contains(active)) return;
      const parents: HTMLElement[] = [];
      for (let p = active.parentElement; p; p = p === el ? null : p.parentElement) parents.push(p);
      pressed.current = { el: active, parents };
      clearTimeout(timer);
      timer = setTimeout(() => { pressed.current = null; });
    };
    el.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("click", onClick, true);
    };
  }, []);
  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    const active = document.activeElement as HTMLButtonElement | null;
    if (!el) return;
    const gone = pressed.current && !pressed.current.el.isConnected && (!active || active === document.body);
    if (!gone && !(active?.disabled && el.contains(active))) return;
    const parents: HTMLElement[] = gone ? pressed.current!.parents : [];
    if (!gone) for (let p = active!.parentElement; p; p = p === el ? null : p.parentElement) parents.push(p);
    pressed.current = null;
    const next = selector ? el.querySelector<HTMLElement>(selector) : null;
    if (next) return next.focus({ preventScroll: true });
    for (const p of parents) {
      const near = p.isConnected && p.querySelector<HTMLElement>(FOCUSABLE);
      if (near) return near.focus();
    }
  });
  return root;
}
