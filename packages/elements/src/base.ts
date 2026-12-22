// پایهٔ مشترک وب کامپوننت‌ها: بدون Shadow DOM، تا کلاس‌های k-* از @kashi-ui/css و تم کاربر مستقیم اعمال شوند.
import {
  JALALI_MONTHS, JALALI_MONTHS_EN, WEEKDAYS, WEEKDAYS_EN, WEEKDAYS_SHORT, WEEKDAYS_SHORT_EN,
  faMessages, getMessages, toFaDigits, type KashiLocale, type KashiMessages, type KashiMessagesInput,
} from "@kashi-ui/persian";

/** در Node.js (رندر سمت سرور) HTMLElement وجود ندارد؛ import کردن پکیج نباید خطا بدهد */
const NativeBase: typeof HTMLElement =
  typeof HTMLElement === "undefined" ? (class {} as unknown as typeof HTMLElement) : HTMLElement;
/** عنصرهایی که هنگام وصل شدن، همهٔ فرزندانشان از قبل سر جایشان بوده‌اند یا یک بار ساخته شده‌اند */
const complete = new WeakSet<HTMLElement>();
export class HTMLBase extends NativeBase {
  constructor() {
    super();
    // در HTML آماده (یا innerHTML) مرورگر سازنده را وقتی صدا می‌زند که عنصر با فرزندانش در صفحه است؛ با createElement هنوز وصل نیست
    if (this.isConnected) complete.add(this);
  }
}

const BLOCK_TAGS: string[] = [];
const CONTENTS_TAGS: string[] = [];
const ALL_TAGS: string[] = [];
let sheet: CSSStyleSheet | null = null;
let style: HTMLStyleElement | null = null;

const FOCUS_EVENTS = ["blur", "focusout", "focus", "focusin", "change"] as const;
const swallow = (e: Event) => e.stopImmediatePropagation();
/** با این ویژگی‌ها متن فیلد عمداً عوض می‌شود؛ نوشتهٔ نیمه‌کارهٔ کاربر برگردانده نمی‌شود */
const SETS_TEXT = new Set(["value", "province", "digits"]);

/**
 * بیشتر عنصرها با عوض شدن یک ویژگی خودشان را از نو می‌سازند. اگر کاربر همان لحظه داخل عنصر باشد (فرمی که هنگام تایپ error را
 * عوض می‌کند، یا :hint در Vue)، فوکوس و نشانگر و نوشته‌اش باید بماند؛ بدون این با هر پیام خطا از فیلد بیرون می‌افتاد.
 */
function keepFocus(ctor: CustomElementConstructor) {
  const proto = ctor.prototype as { attributeChangedCallback?: (this: HTMLElement, name: string, old: string | null, next: string | null) => void };
  const changed = proto.attributeChangedCallback;
  if (!changed) return;
  proto.attributeChangedCallback = function (name, old, next) {
    const before = this.isConnected ? (document.activeElement as HTMLInputElement | null) : null;
    if (!before || before === (this as HTMLElement) || !this.contains(before)) return changed.call(this, name, old, next);
    const tag = before.tagName;
    const cls = before.classList[0];
    const at = [...this.getElementsByTagName(tag)].indexOf(before);
    const text = /^(INPUT|TEXTAREA)$/.test(tag) && !/^(checkbox|radio|range|color|file|button|submit)$/.test(before.type);
    const typed = before.value;
    let caret: [number | null, number | null] | null = null;
    if (text) try { caret = [before.selectionStart, before.selectionEnd]; } catch { /* email و number نشانگر ندارند */ }
    // برداشتن فیلد از صفحه blur می‌فرستد؛ کاربر جایی نرفته است، پس نه فیلد و نه فرم نباید آن را ببینند
    for (const e of FOCUS_EVENTS) document.addEventListener(e, swallow, true);
    try {
      changed.call(this, name, old, next);
      if (document.activeElement === before) return;
      const now = before.isConnected ? before : ((before.id && this.querySelector<HTMLInputElement>(`[id="${sel(before.id)}"]`)) || (this.getElementsByTagName(tag)[at] as HTMLInputElement | undefined));
      if (!now || !this.contains(now) || now.tagName !== tag || now.classList[0] !== cls) return;
      if (text && now !== before && now.value !== typed && !SETS_TEXT.has(name)) now.value = typed;
      now.focus({ preventScroll: true });
      if (caret && caret[0] !== null) try { now.setSelectionRange(caret[0], caret[1]); } catch { /* همان */ }
    } finally {
      for (const e of FOCUS_EVENTS) document.removeEventListener(e, swallow, true);
    }
  };
}

/** ثبت عنصر، فقط در مرورگر و فقط یک بار (اگر پکیج دو بار بارگذاری شود خطا نمی‌دهد) */
export function define(tag: string, ctor: CustomElementConstructor, display: "block" | "inline" | "contents" = "inline") {
  if (typeof customElements === "undefined" || customElements.get(tag)) return;
  ALL_TAGS.push(tag);
  if (display === "block") BLOCK_TAGS.push(tag);
  if (display === "contents") CONTENTS_TAGS.push(tag);
  upgradeProperties(ctor);
  keepFocus(ctor);
  customElements.define(tag, ctor);
  if (typeof document === "undefined") return;
  // در Cascade Layer و با :where تا CSS خود کاربر همیشه برنده باشد
  const rules = [
    BLOCK_TAGS.length && `:where(${BLOCK_TAGS.join(",")}) { display: block; }`,
    CONTENTS_TAGS.length && `:where(${CONTENTS_TAGS.join(",")}) { display: contents; }`,
    // display بالا قاعدهٔ hidden مرورگر را از کار می‌اندازد؛ عنصر پنهان‌شده باید پنهان بماند
    `:where(${[...BLOCK_TAGS, ...CONTENTS_TAGS].join(",")})[hidden] { display: none; }`,
    // بخش‌های داخلی که با hidden پنهان می‌شوند، حتی اگر کلاس k-* آن‌ها display داشته باشد (important داخل لایه بر CSS بیرون لایه می‌چربد)
    `:where(${ALL_TAGS.join(",")}) [hidden]:not([hidden="until-found"]) { display: none !important; }`,
  ].filter(Boolean);
  const css = `@layer kashi.elements { ${rules.join(" ")} }`;
  // ترتیب لایه‌ها را اولین جایی تعیین می‌کند که نامشان می‌آید. این استایل باید بعد از CSS صفحه خوانده شود، وگرنه لایهٔ kashi
  // را جلوتر از «@layer reset, kashi;» خود کاربر ثبت می‌کند و رنگ لینک سایت روی دکمه‌های کاشی می‌نشیند.
  // adoptedStyleSheets همیشه پس از همهٔ <style> و <link>ها حساب می‌شود، هر وقت هم که آن‌ها برسند.
  if (!sheet && !style) {
    try {
      sheet = new CSSStyleSheet();
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    } catch {
      sheet = null;
      style = document.createElement("style");
      style.dataset.kashiElements = "";
      document.head.append(style);
    }
  }
  if (sheet) sheet.replaceSync(css);
  else style!.textContent = css;
}

/**
 * ویژگی‌هایی که پیش از ثبت عنصر با JavaScript گذاشته شده‌اند (مثلاً Vue، یا element.data پیش از بارگذاری تنبل)
 * روی خود نمونه می‌نشینند و setter کلاس را می‌پوشانند؛ پیش از اولین اتصال، از نمونه برداشته و دوباره از setter گذاشته می‌شوند.
 */
function upgradeProperties(ctor: CustomElementConstructor) {
  const setters = new Set<string>();
  for (let p = ctor.prototype; p && p !== HTMLBase.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.set) setters.add(k);
  }
  const original = ctor.prototype.connectedCallback as (() => void) | undefined;
  ctor.prototype.connectedCallback = function (this: HTMLElement & Record<string, unknown>) {
    for (const k of setters) {
      if (!Object.prototype.hasOwnProperty.call(this, k)) continue;
      const v = this[k];
      delete this[k];
      this[k] = v;
    }
    if (!original) return;
    if (waiting.has(this)) return flush(this);
    if (!(ctor as { slotted?: boolean }).slotted || complete.has(this) || this.childNodes.length || document.readyState === "loading") {
      complete.add(this);
      return original.call(this);
    }
    complete.add(this);
    waitForChildren(this, ctor, original);
  };
}

/** عنصرهایی که منتظر فرزندانشان‌اند، با کاری که باید انجام شود */
const waiting = new WeakMap<HTMLElement, () => void>();
const flush = (el: HTMLElement) => waiting.get(el)?.();

/**
 * Angular (و هر کدی که اول عنصر خالی را به صفحه وصل می‌کند) فرزندان را پس از connectedCallback می‌گذارد؛
 * اگر همان لحظه ساخته شود، متن و بخش‌ها بیرون قالب می‌مانند. ساختن تا پایان همین کار (microtask) عقب می‌افتد، پیش از نقاشی صفحه.
 * فقط عنصرهایی که فرزند می‌گیرند (static slotted = true) صبر می‌کنند؛ بقیه مثل فیلدها همان لحظه ساخته می‌شوند.
 * اگر پیش از آن متد یا ویژگی عنصر خوانده شود (مثل dialog.show() یا querySelector)، همان موقع ساخته می‌شود.
 */
function waitForChildren(el: HTMLElement & Record<string, unknown>, ctor: CustomElementConstructor, build: () => void) {
  const shims: string[] = [];
  const run = () => {
    if (!waiting.delete(el)) return;
    for (const k of shims) delete el[k];
    if (el.isConnected) build.call(el);
    else complete.delete(el);
  };
  waiting.set(el, run);
  const shim = (k: string, set?: (v: unknown) => void) => {
    if (Object.prototype.hasOwnProperty.call(el, k)) return;
    shims.push(k);
    Object.defineProperty(el, k, {
      configurable: true,
      get() {
        run();
        return el[k];
      },
      set: set && ((v) => set.call(el, v)),
    });
  };
  for (let p = ctor.prototype; p && p !== HTMLBase.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) {
      if (k !== "constructor" && !k.endsWith("Callback") && (typeof d.value === "function" || d.get)) shim(k, d.set);
    }
  }
  // کدی که بلافاصله پس از append داخل عنصر را می‌خواند، مثل قبل قالب کامل را می‌بیند
  shim("querySelector");
  shim("querySelectorAll");
  queueMicrotask(run);
}

/**
 * فرزندان عنصر را پس از خوانده شدن کامل HTML در اختیار cb می‌گذارد.
 * اگر اسکریپت بدون type="module" در <head> باشد، عنصر پیش از فرزندانش به صفحه وصل می‌شود.
 */
export function afterParse(cb: () => void) {
  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", cb, { once: true });
  else cb();
}

// ---------- زبان ----------
type Digits = "fa" | "latin";
const LOCALE: { locale: KashiLocale; messages: KashiMessages; digits: Digits } = { locale: "fa", messages: faMessages, digits: "fa" };

/**
 * زبان متن‌های داخلی همهٔ عنصرها: setLocale("en") برچسب دکمه‌ها، متن صفحه‌خوان، پیام‌های خطا، نام ماه‌ها و ارقام را انگلیسی می‌کند.
 * پیش از ساخته شدن عنصرها صدا بزنید (بالای صفحه، بعد از import). با messages هر متنی را عوض کنید.
 */
export function setLocale(locale: KashiLocale, { messages, digits }: { messages?: KashiMessagesInput; digits?: Digits } = {}) {
  LOCALE.locale = locale;
  LOCALE.messages = getMessages(locale, messages);
  LOCALE.digits = digits ?? (locale === "en" ? "latin" : "fa");
}
/** ارقام پیش‌فرض زبان فعلی */
export const localeDigits = () => LOCALE.digits;
/** فرهنگ متن‌های فعلی */
export const msg = () => LOCALE.messages;
/** زبان فعلی */
export const lang = () => LOCALE.locale;
/** ارقام عنصر: ویژگی digits، وگرنه پیش‌فرض زبان */
export const digitsOf = (el: Element): Digits => {
  const a = el.getAttribute("digits");
  return a === "latin" || a === "fa" ? a : LOCALE.digits;
};
/** عدد با ارقام همان عنصر */
export const num = (el: Element, v: number | string) => (digitsOf(el) === "fa" ? toFaDigits(String(v)) : String(v));
/** نام ماه‌ها و روزهای شمسی به زبان فعلی */
export const calendarNames = () => {
  const en = LOCALE.locale === "en";
  return { months: en ? JALALI_MONTHS_EN : JALALI_MONTHS, weekdays: en ? WEEKDAYS_EN : WEEKDAYS, weekdaysShort: en ? WEEKDAYS_SHORT_EN : WEEKDAYS_SHORT, friday: en ? "Friday" : "جمعه" };
};

let counter = 0;
/** شناسهٔ یکتا برای اتصال برچسب، راهنما و خطا */
export const uid = (prefix: string) => `${prefix}-${(++counter).toString(36)}`;

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** متن امن برای قرار دادن در HTML */
export const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);
/** مقدار امن داخل انتخاب‌گر ویژگی ["..."]؛ CSS.escape در محیط‌های بدون CSS (SSR، happy-dom قدیمی) نیست */
export const sel = (value: unknown) => String(value ?? "").replace(/["\\]/g, "\\$&");

/** ویژگی بولی: حضورش یعنی true، مگر «false» */
export const bool = (el: Element, name: string, fallback = false) => {
  const v = el.getAttribute(name);
  return v === null ? fallback : v !== "false";
};

/** پس از ساختن دوبارهٔ محتوا، فوکوس را به اولین عنصر فعالِ این انتخابگرها برمی‌گرداند تا کاربر صفحه‌کلید به اول صفحه پرت نشود */
export function returnFocus(root: Element, ...selectors: string[]) {
  for (const s of selectors) {
    const el = root.querySelector<HTMLElement>(s);
    if (el && !(el as HTMLButtonElement).disabled) return el.focus();
  }
}

/** رویداد سفارشی که بالا می‌رود و از مرز عناصر هم رد می‌شود */
export function emit<T>(el: Element, type: string, detail: T) {
  el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

export const svg = (body: string, strokeWidth = 1.7, mirror = false) =>
  `<svg${mirror ? ' data-k-mirror=""' : ""} viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  close: svg('<path d="m5 5 10 10M15 5 5 15"/>'),
  info: svg('<circle cx="10" cy="10" r="7.5"/><path d="M10 13.5V9.5M10 6.5h.01"/>'),
  success: svg('<circle cx="10" cy="10" r="7.5"/><path d="m6.75 10 2.25 2.25 4.25-4.5"/>'),
  warning: svg('<path d="M8.6 3.4 2.4 14a1.6 1.6 0 0 0 1.4 2.4h12.4a1.6 1.6 0 0 0 1.4-2.4L11.4 3.4a1.6 1.6 0 0 0-2.8 0Z"/><path d="M10 7.5v3.25M10 13.5h.01"/>'),
  error: svg('<circle cx="10" cy="10" r="7.5"/><path d="M10 6.5v4M10 13.5h.01"/>'),
  copy: svg('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>'),
  check: svg('<path d="m5 10.5 3.2 3L15 7"/>', 2),
  calendar: svg('<rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 3v3M13 3v3"/>'),
  prev: svg('<path d="m12 5-5 5 5 5"/>', 1.7, true),
  next: svg('<path d="m8 5 5 5-5 5"/>', 1.7, true),
};

export interface FieldOptions {
  id: string;
  label?: string | null;
  required?: boolean;
  optional?: string | null;
  /** کادر کنترل، مثل <div class="k-input">…</div> */
  control: string;
}

/** قالب مشترک برچسب + کنترل؛ ردیف راهنما و خطا را setMessages می‌سازد */
export function fieldHTML({ id, label, required, optional, control }: FieldOptions): string {
  const labelRow = label
    ? `<div class="k-field__label-row"><label class="k-label" for="${id}">${esc(label)}${required ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}${optional ? `<span class="k-label__optional">${esc(optional)}</span>` : ""}</label></div>`
    : "";
  return `<div class="k-field">${labelRow}${control}</div>`;
}

/**
 * خطا و راهنمای زیر فیلد را به‌روز می‌کند و aria-invalid و aria-describedby کنترل را با آن‌ها همگام نگه می‌دارد.
 * extra شناسه‌های دیگری است که کنترل را توصیف می‌کنند، مثل نام بانک.
 */
export function setMessages(field: Element, control: HTMLElement, id: string, error: string | null, hint: string | null, extra?: string | null) {
  field.querySelector(":scope > .k-field__hint-row")?.remove();
  if (error) field.setAttribute("data-invalid", "");
  else field.removeAttribute("data-invalid");
  if (error || hint) {
    const row = document.createElement("div");
    row.className = "k-field__hint-row";
    row.innerHTML = `<div class="k-field__hints">${error ? `<p class="k-hint k-hint--error" id="${id}-error">${esc(error)}</p>` : ""}${hint ? `<p class="k-hint" id="${id}-hint">${esc(hint)}</p>` : ""}</div>`;
    field.append(row);
  }
  const by = [extra, error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ");
  if (by) control.setAttribute("aria-describedby", by);
  else control.removeAttribute("aria-describedby");
  if (error) control.setAttribute("aria-invalid", "true");
  else control.removeAttribute("aria-invalid");
  const box = control.closest(".k-input, .k-select, .k-otp");
  if (box?.classList.contains("k-input")) {
    if (error) box.setAttribute("data-state", "invalid");
    else if (box.getAttribute("data-state") === "invalid") box.removeAttribute("data-state");
  }
}

/** فیلد پنهان برای ارسال مقدار خام در فرم HTML معمولی */
export function syncHidden(host: Element, name: string | null, value: string) {
  let hidden = host.querySelector<HTMLInputElement>(":scope > input[type=hidden][data-kashi-value]");
  if (!name) {
    hidden?.remove();
    return;
  }
  if (!hidden) {
    hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.dataset.kashiValue = "";
    host.append(hidden);
  }
  hidden.name = name;
  hidden.value = value;
}

/** پنجره واقعاً modal است؛ dialog بازی که در صفحه جابه‌جا شده open می‌ماند ولی دیگر روی صفحه نیست */
export function isModal(d: HTMLDialogElement) {
  if (!d.open) return false;
  try {
    return d.matches(":modal");
  } catch {
    return true;
  }
}
/** showModal که پس از جابه‌جا شدن عنصر در صفحه هم کار می‌کند (پیش‌تر InvalidStateError می‌داد و پنجره دیگر باز نمی‌شد) */
export function showModal(d: HTMLDialogElement) {
  if (isModal(d) || !d.isConnected) return;
  d.removeAttribute("open");
  d.showModal?.();
}

/**
 * پنجرهٔ باز (منو، پاپ‌اور، تقویم) را افقی داخل صفحه نگه می‌دارد: در گوشی، پنجره‌ای که از لبهٔ دکمه‌اش شروع شود ممکن است
 * از آن سوی صفحه بیرون بزند. پیش از فوکوس صدا زده شود تا مرورگر صفحه را افقی اسکرول نکند.
 */
export function keepInView(el: HTMLElement | null | undefined) {
  if (!el) return;
  // در صفحهٔ باریک برگهٔ پایین صفحه می‌شود و جابه‌جایی افقی لازم نیست
  if (openAsSheet(el)) return;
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

/** عرضی که پنجره‌های بازشونده در آن به‌شکل برگهٔ پایین صفحه باز می‌شوند */
export const SHEET_QUERY = "(max-width: 40rem)";

/** آیا این پنجره باید برگه شود؟ data-k-sheet="never" یا "always" روی هر والد، وگرنه عرض صفحه */
export function sheetMode(el: Element): boolean {
  const pref = el.closest("[data-k-sheet]")?.getAttribute("data-k-sheet");
  if (pref === "never") return false;
  if (pref === "always") return true;
  return typeof matchMedia === "function" && matchMedia(SHEET_QUERY).matches;
}

type PopEl = HTMLElement & { showPopover?: () => void; hidePopover?: () => void };
const sheetWatch = new WeakMap<HTMLElement, MutationObserver>();
const sheetDismiss = new WeakMap<HTMLElement, (() => void) | undefined>();

// پردهٔ پشت برگه: عنصری واقعی در لایهٔ بالا که لمس را می‌گیرد. ::backdrop پاپ‌اور لمس را به صفحهٔ زیر رد می‌کند
// و ممکن بود دکمه یا پیوندی را زیرش بزند. لمس پرده برگه را می‌بندد و فوکوس به فیلد برمی‌گردد
let scrim: PopEl | null = null;
let scrimFor: HTMLElement | null = null;
let scrimWatch: MutationObserver | null = null;

function dismissSheet(el: HTMLElement) {
  const dismiss = sheetDismiss.get(el);
  if (dismiss) dismiss();
  else el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
}

function hideScrim() {
  scrimWatch?.disconnect();
  scrimWatch = null;
  scrimFor = null;
  try { if (scrim?.matches(":popover-open")) scrim.hidePopover?.(); } catch { /* */ }
}

function showScrim(el: PopEl) {
  if (typeof HTMLElement.prototype.showPopover !== "function") return;
  if (!scrim) {
    scrim = document.createElement("div") as PopEl;
    scrim.className = "k-popup-sheet-scrim";
    scrim.setAttribute("popover", "manual");
    scrim.setAttribute("aria-hidden", "true");
    // فوکوس جابه‌جا نشود و بستن «کلیک بیرون» خود کامپوننت‌ها (که فوکوس را برنمی‌گرداند) اجرا نشود
    scrim.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); });
    scrim.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (scrimFor) dismissSheet(scrimFor);
    });
  }
  if (!scrim.isConnected) document.body.append(scrim);
  scrimFor = el;
  try {
    if (!scrim.matches(":popover-open")) scrim.showPopover?.();
    // برگه باید بالای پرده باشد و لایهٔ بالا به ترتیب باز شدن است
    if (el.matches(":popover-open")) el.hidePopover?.();
    el.showPopover?.();
  } catch { /* */ }
  // برگه‌ای که از صفحه برداشته شود (پنجرهٔ شرطی React) رویدادی نمی‌دهد؛ تا باز است صفحه را می‌پاییم
  scrimWatch?.disconnect();
  scrimWatch = new MutationObserver(() => {
    if (scrimFor && (!scrimFor.isConnected || scrimFor.hidden || !scrimFor.matches(":popover-open"))) hideScrim();
  });
  scrimWatch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "popover"] });
}

function syncSheet(el: PopEl) {
  try {
    if (el.hidden) {
      if (el.matches(":popover-open")) el.hidePopover?.();
      if (scrimFor === el) hideScrim();
    } else if (typeof el.showPopover === "function") showScrim(el);
  } catch { /* مرورگر بدون Popover API: همان position: fixed */ }
}

/**
 * در صفحهٔ باریک، پنجرهٔ بازشونده (فهرست Select، تقویم، ساعت، منو…) را برگهٔ پایین صفحه می‌کند: لایهٔ بالا، پهنای کامل،
 * پردهٔ تیره که با لمس می‌بندد و گزینه‌های بلندتر برای انگشت. اگر برگه شد true برمی‌گرداند.
 * onDismiss برای لمس پرده؛ پیش‌فرض یک Escape روی خود پنجره است که پنجره‌های کاشی با آن بسته می‌شوند و فوکوس برمی‌گردد.
 */
export function openAsSheet(el: HTMLElement | null | undefined, onDismiss?: () => void): boolean {
  if (!el || !el.isConnected) return false;
  if (!sheetMode(el)) { closeSheet(el); return false; }
  if (!el.hasAttribute("data-kashi-sheet")) {
    el.setAttribute("data-kashi-sheet", "");
    if (!el.hasAttribute("popover")) { el.setAttribute("popover", "manual"); el.setAttribute("data-kashi-sheet-popover", ""); }
    // پنجره‌هایی که با hidden باز و بسته می‌شوند
    const mo = new MutationObserver(() => syncSheet(el));
    mo.observe(el, { attributes: true, attributeFilter: ["hidden"] });
    sheetWatch.set(el, mo);
  }
  sheetDismiss.set(el, onDismiss);
  syncSheet(el);
  return true;
}

/** حالت برگه را برمی‌دارد (مثلاً وقتی صفحه پهن شد) */
export function closeSheet(el: HTMLElement | null | undefined) {
  if (!el?.hasAttribute("data-kashi-sheet")) return;
  sheetWatch.get(el)?.disconnect();
  sheetWatch.delete(el);
  if (scrimFor === el) hideScrim();
  el.removeAttribute("data-kashi-sheet");
  if (el.hasAttribute("data-kashi-sheet-popover")) {
    try { if (el.matches(":popover-open")) (el as PopEl).hidePopover?.(); } catch { /* */ }
    el.removeAttribute("popover");
    el.removeAttribute("data-kashi-sheet-popover");
  }
}

/** تگ عنوان از ویژگی heading-level (۱ تا ۶) یا پیش‌فرض، به‌اضافهٔ عمق برای زیرعنوان‌ها (WCAG 1.3.1) */
export const headingTag = (el: Element, fallback: number, depth = 0) => {
  const v = parseInt(el.getAttribute("heading-level") ?? "", 10);
  return `h${Math.min(6, Math.max(1, (Number.isFinite(v) ? v : fallback) + depth))}`;
};

const unnamedWarned = new WeakSet<Element>();
/**
 * دکمهٔ فقط‌آیکون بدون نام برای صفحه‌خوان بی‌نام است (WCAG 1.1.1 و 4.1.2)؛ یک بار برای هر عنصر هشدار می‌دهد،
 * مثل هشدار <Button iconOnly> در React. نام از label، aria-label، aria-labelledby، title، متن (حتی k-sr-only) یا alt تصویر می‌آید.
 */
export function warnIfUnnamed(host: Element, inner: Element) {
  if (!host.hasAttribute("icon-only") || unnamedWarned.has(host)) return;
  if (["aria-label", "aria-labelledby", "title"].some((a) => inner.getAttribute(a)?.trim())) return;
  const text = (n: Node): string =>
    n.nodeType === 3 ? n.textContent ?? "" : n.nodeType === 1 && (n as Element).getAttribute("aria-hidden") !== "true" ? [...n.childNodes].map(text).join("") : "";
  if (text(inner).trim() || inner.querySelector('img[alt]:not([alt=""]), [role="img"][aria-label]')) return;
  unnamedWarned.add(host);
  console.warn(`[kashi] <${host.tagName.toLowerCase()} icon-only> بدون label برای صفحه‌خوان‌ها بی‌نام است؛ ویژگی label="…" بگذارید.`);
}

/** برای عنصرهایی که عنوان را یک بار می‌سازند: با تغییر heading-level، تگ عنوان‌ها را با همان ویژگی‌ها و فرزندان عوض می‌کند */
export function retagHeadings(host: Element, selector: string, fallback: number, depth = 0) {
  const t = headingTag(host, fallback, depth);
  for (const h of host.querySelectorAll(selector)) {
    if (h.tagName.toLowerCase() === t) continue;
    const n = document.createElement(t);
    for (const a of h.attributes) n.setAttribute(a.name, a.value);
    n.append(...h.childNodes);
    h.replaceWith(n);
  }
}
