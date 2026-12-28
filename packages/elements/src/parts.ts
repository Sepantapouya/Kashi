// ابزارهای کوچک مشترک عنصرهایی که محتوای خود کاربر را در ساختار کاشی می‌چینند (نشان، کارت، هشدار، فهرست‌ها…).

import { fromISODate, toXlsx, type XlsxCell } from "@kashi-ui/persian";
import { esc } from "./base.js";

/** کلاس‌ها بدون مقدارهای خالی */
export const cx = (...list: (string | false | null | undefined)[]) => list.filter(Boolean).join(" ");

/** محتوای <template>؛ Vue و createElement فرزندان را به خود عنصر می‌دهند، نه به content */
export const templateNodes = (t: Element): Node => ((t as HTMLTemplateElement).content?.childNodes.length ? (t as HTMLTemplateElement).content : t);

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
export const hasContent = (nodes: Node[]) => nodes.some((n) => n.nodeType === 1 || said(n).trim());
/** متن گره؛ توضیح‌های HTML (نشانهٔ v-if و {#if}) متن نیستند، هرچند textContent دارند */
export const said = (n: Node): string => (n.nodeType === 8 ? "" : (n.textContent ?? ""));

/**
 * داده باید هم‌شکل fallback باشد: آرایه به‌جای آرایه، شیء به‌جای شیء.
 * items="-1" یا element.data = 5 پیش‌تر «x.map is not a function» می‌داد و کل عنصر خالی می‌ماند.
 */
export function shaped<T>(v: unknown, fallback: T): T {
  if (v === undefined || v === null) return fallback;
  // خانهٔ خالی فهرست (null در پاسخ سرور) کنار گذاشته می‌شود؛ پیش‌تر «Cannot read properties of null» کل عنصر را خالی می‌کرد
  if (Array.isArray(fallback)) return (Array.isArray(v) ? (v.some((x) => x == null) ? v.filter((x) => x != null) : v) : fallback) as T;
  if (fallback === null || typeof fallback === "object") return (typeof v === "object" && !Array.isArray(v) ? v : fallback) as T;
  return (typeof v === typeof fallback ? v : fallback) as T;
}

/** فهرست از مقدار JavaScript: آرایه یا هر iterable؛ عدد، شیء یا null فهرست خالی (پیش‌تر «is not iterable» می‌داد) */
export function toList<T>(v: unknown): T[] {
  // خانه‌های null و undefined هم کنار می‌روند
  return v && typeof v === "object" && Symbol.iterator in v ? [...(v as Iterable<T>)].filter((x) => x != null) : [];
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
  // تاریخ بیرون از تقویم شمسی هم «ندارد» است: ۰۰۰۱-۰۱-۰۱ پیش‌فرض ‎.NET
  if (v instanceof Date) return v.getFullYear() >= 562 && v.getFullYear() <= 3797 ? v : null;
  if (typeof v !== "string" && typeof v !== "number") return null;
  // «2026-03-21» همان روز به وقت کاربر است؛ new Date آن را نیمه‌شب UTC می‌گیرد و در آمریکا یک روز عقب می‌افتد
  return toDate((typeof v === "string" && fromISODate(v.trim())) || new Date(v));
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

// ---------- منوی جایگزین کشیدن (WCAG 2.5.7) ----------
export interface MoveAction {
  label: string;
  run: () => void;
  disabled?: boolean;
  /** منو پس از انتخاب باز می‌ماند (قدم‌های پشت‌سرهم) */
  keepOpen?: boolean;
}
let openMove: { anchor: HTMLElement; close: (focus: boolean) => void } | null = null;

/**
 * منویی که با کلیک یا لمس دستگیره (بدون کشیدن) باز می‌شود و همان کار کشیدن را با دکمه انجام می‌دهد؛ مثل MoveMenu در React.
 * در لایهٔ بالایی مرورگر (popover) و با position: fixed کنار دستگیره می‌نشیند. کلیک دوباره روی همان دستگیره، Escape،
 * Tab یا کلیک بیرون می‌بندد؛ با اسکرول همراه دستگیره می‌ماند. actions تابع است تا پس از هر قدم (keepOpen) گزینه‌ها دوباره ساخته شوند.
 */
export function moveMenu(host: HTMLElement, anchor: HTMLElement, label: string, actions: () => MoveAction[]) {
  if (openMove?.anchor === anchor) return openMove.close(false);
  openMove?.close(false);
  if (!anchor.isConnected) return;
  const ul = document.createElement("ul") as HTMLUListElement & { showPopover?: () => void };
  ul.className = "k-menu k-menu--context k-move-menu";
  ul.setAttribute("role", "menu");
  ul.setAttribute("aria-label", label);
  ul.setAttribute("popover", "manual");
  let list: MoveAction[] = [];
  // aria-expanded فقط روی دستگیره‌ای که aria-haspopup دارد (روی role="separator" مجاز نیست)
  const popup = anchor.hasAttribute("aria-haspopup");
  const buttons = () => [...ul.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  const enabled = () => buttons().filter((b) => b.getAttribute("aria-disabled") !== "true");
  const paint = () => {
    const at = buttons().indexOf(document.activeElement as HTMLButtonElement);
    list = actions();
    ul.replaceChildren(...list.map((a, i) => {
      const li = document.createElement("li");
      li.setAttribute("role", "none");
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.tabIndex = -1;
      b.className = "k-menu__item";
      b.dataset.i = String(i);
      if (a.disabled) b.setAttribute("aria-disabled", "true");
      const s = document.createElement("span");
      s.textContent = a.label;
      b.append(s);
      li.append(b);
      return li;
    }));
    if (at >= 0) buttons()[Math.min(at, buttons().length - 1)]?.focus({ preventScroll: true });
  };
  const place = () => {
    const r = anchor.getBoundingClientRect();
    const W = document.documentElement.clientWidth || innerWidth, H = document.documentElement.clientHeight || innerHeight, m = 8;
    const w = ul.offsetWidth, h = ul.offsetHeight;
    const x = Math.max(m, Math.min(isRtl(anchor) ? r.right - w : r.left, W - w - m));
    let y = r.bottom + 4;
    if (y + h > H - m && r.top - h - 4 > m) y = r.top - h - 4;
    ul.style.setProperty("--_x", `${Math.round(x)}px`);
    ul.style.setProperty("--_y", `${Math.round(y)}px`);
  };
  const close = (focus: boolean) => {
    if (openMove?.close !== close) return;
    openMove = null;
    document.removeEventListener("pointerdown", down, true);
    window.removeEventListener("scroll", scroll, true);
    window.removeEventListener("resize", scroll);
    ul.remove();
    if (popup) anchor.setAttribute("aria-expanded", "false");
    if (focus && anchor.isConnected) anchor.focus();
  };
  const down = (e: PointerEvent) => {
    const t = e.target as Node;
    if (!ul.contains(t) && !anchor.contains(t)) close(false);
  };
  // با اسکرول صفحه یا ظرف، منو همراه دستگیره جابه‌جا می‌شود
  const scroll = () => place();
  ul.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[role="menuitem"]');
    const a = b && list[Number(b.dataset.i)];
    if (!a || a.disabled) return;
    a.run();
    if (a.keepOpen && openMove?.close === close) paint();
    else close(true);
  });
  ul.addEventListener("keydown", (e) => {
    e.stopPropagation();
    const items = enabled();
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const go = (j: number) => items[(j + items.length) % items.length]?.focus();
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Escape") close(true);
    else if (e.key === "Tab") return close(false);
    else return;
    e.preventDefault();
  });
  openMove = { anchor, close };
  paint();
  host.append(ul);
  try { ul.showPopover?.(); } catch { /* بدون Popover API همان fixed */ }
  if (popup) anchor.setAttribute("aria-expanded", "true");
  place();
  enabled()[0]?.focus({ preventScroll: true });
  document.addEventListener("pointerdown", down, true);
  window.addEventListener("scroll", scroll, true);
  window.addEventListener("resize", scroll);
}
/** منوی باز (اگر هست) بسته می‌شود؛ مثلاً وقتی کشیدن واقعی شروع شد */
export const closeMoveMenu = () => openMove?.close(false);

/** ساخت فایل اکسل و دانلود آن */
export function saveXlsx(fileName: string, header: string[], rows: XlsxCell[][], sheetName?: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([toXlsx(header, rows, { sheetName }) as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  a.download = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** نشان دستیار کاشی، همان Shamse در React */
export const shamse = (cls = "") => `<svg class="k-shamse${cls ? ` ${cls}` : ""}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="4.75" y="4.75" width="10.5" height="10.5" rx="1.25"/><rect x="4.75" y="4.75" width="10.5" height="10.5" rx="1.25"/></svg>`;
/** لایهٔ گلیچ روی متن، همان Glitch در React */
export const glitch = (text: string) => `<span class="k-glitch" data-text="${esc(text)}" aria-hidden="true"></span>`;
