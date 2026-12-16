// ابزارهای کوچک مشترک عنصرهایی که محتوای خود کاربر را در ساختار کاشی می‌چینند (نشان، کارت، هشدار، فهرست‌ها…).

/** کلاس‌ها بدون مقدارهای خالی */
export const cx = (...list: (string | false | null | undefined)[]) => list.filter(Boolean).join(" ");

/** فرزندان مستقیم با slot داده‌شده را از جایشان برمی‌دارد؛ slot هم برداشته می‌شود چون Shadow DOM نداریم */
export function takeSlot(host: Element, name: string): Element[] {
  const out = [...host.children].filter((c) => c.getAttribute("slot") === name);
  for (const el of out) {
    el.removeAttribute("slot");
    el.remove();
  }
  return out;
}

/** بقیهٔ فرزندان (بدون slot)، شامل متن */
export function unslotted(host: Element): Node[] {
  return [...host.childNodes].filter((n) => !(n instanceof Element && n.hasAttribute("slot")));
}

/** فرزند معنادار دارد؛ فاصلهٔ خالی حساب نمی‌شود */
export const hasContent = (nodes: Node[]) => nodes.some((n) => n.nodeType === 1 || n.textContent?.trim());

/**
 * داده باید هم‌شکل fallback باشد: آرایه به‌جای آرایه، شیء به‌جای شیء.
 * items="-1" یا element.data = 5 پیش‌تر «x.map is not a function» می‌داد و کل عنصر خالی می‌ماند.
 */
export function shaped<T>(v: unknown, fallback: T): T {
  if (v === undefined || v === null) return fallback;
  if (Array.isArray(fallback)) return (Array.isArray(v) ? v : fallback) as T;
  if (fallback === null || typeof fallback === "object") return (typeof v === "object" && !Array.isArray(v) ? v : fallback) as T;
  return (typeof v === typeof fallback ? v : fallback) as T;
}

/** فهرست از مقدار JavaScript: آرایه یا هر iterable؛ عدد، شیء یا null فهرست خالی (پیش‌تر «is not iterable» می‌داد) */
export function toList<T>(v: unknown): T[] {
  if (Array.isArray(v)) return [...v] as T[];
  if (v && typeof v === "object" && Symbol.iterator in v) return [...(v as Iterable<T>)];
  return [];
}

/** ویژگی JSON؛ اگر نامعتبر بود یا شکلش با fallback نمی‌خواند، fallback */
export function jsonAttr<T>(el: Element, name: string, fallback: T): T {
  const v = el.getAttribute(name);
  if (!v) return fallback;
  let parsed: unknown;
  try {
    parsed = JSON.parse(v);
  } catch {
    parsed = undefined;
  }
  const out = shaped(parsed, fallback);
  if (out === fallback) console.warn(`[kashi] ${el.tagName.toLowerCase()}: ویژگی ${name} JSON معتبر نیست`);
  return out;
}

/** عدد از ویژگی؛ خالی یا نامعتبر یعنی fallback */
export function numAttr(el: Element, name: string, fallback: number): number;
export function numAttr(el: Element, name: string, fallback?: number): number | undefined;
export function numAttr(el: Element, name: string, fallback?: number) {
  const v = el.getAttribute(name);
  if (v === null || v.trim() === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isRtl = (el: Element | null) => !!el && getComputedStyle(el).direction === "rtl";

/** تاریخ از رشتهٔ ISO یا Date */
export function toDate(v: unknown): Date | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v !== "string" && typeof v !== "number") return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const icon = (body: string, width = 1.7) =>
  `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const GRIP = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${[6, 10, 14].map((y) => `<circle cx="7.5" cy="${y}" r="1.3"/><circle cx="12.5" cy="${y}" r="1.3"/>`).join("")}</svg>`;

/**
 * حرکت نرم موارد پس از جابه‌جایی (FLIP): پیش از تغییر DOM جای موارد را بگیرید (measure) و بعد play را صدا بزنید.
 * موردی که دستی کشیده می‌شود ([data-dragging]) حرکت نمی‌گیرد.
 */
export function flip(items: HTMLElement[]) {
  const before = new Map(items.map((it) => [it, it.getBoundingClientRect()]));
  return () => {
    if (reduced()) return;
    for (const [it, prev] of before) {
      if (!it.isConnected || it.hasAttribute("data-dragging")) continue;
      it.style.transition = "none";
      it.style.translate = "";
      const r = it.getBoundingClientRect();
      const dx = prev.left - r.left, dy = prev.top - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
        it.style.transition = "";
        continue;
      }
      it.style.translate = `${dx}px ${dy}px`;
      void it.offsetWidth;
      it.style.transition = "";
      it.style.translate = "";
    }
  };
}

/** کپی در کلیپ‌بورد؛ true یعنی موفق */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * باز و بسته کردن <dialog> بومی با انیمیشن خروج (data-closing)؛ با «کاهش حرکت» فوراً بسته می‌شود.
 * done پس از بسته شدن واقعی صدا زده می‌شود.
 */
export function closeAnimated(d: HTMLDialogElement, returnValue?: string) {
  if (!d.open || d.hasAttribute("data-closing")) return;
  const finish = () => {
    clearTimeout(t);
    if (d.open) d.close(returnValue);
    d.removeAttribute("data-closing");
  };
  if (reduced()) {
    d.close(returnValue);
    return;
  }
  d.setAttribute("data-closing", "");
  const t = setTimeout(finish, 320);
  d.addEventListener("animationend", function end(e: AnimationEvent) {
    if (e.target !== d || e.pseudoElement) return;
    d.removeEventListener("animationend", end);
    finish();
  });
}
