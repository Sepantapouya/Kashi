// چرخ انتخاب: عمومی، تاریخ شمسی و ساعت. همان الگوی React: هر ستون یک spinbutton
import { formatTime, fromISODate, jalaliMonthLength, parseTime, toGregorian, toISODate, toJalali } from "@kashi-ui/persian";
import { bool, calendarNames, define, emit, esc, HTMLBase, msg, num, syncHidden } from "./base.js";
import { jsonAttr, numAttr, reduced, toDate, toList } from "./parts.js";

export interface WheelOption {
  value: string;
  label: string;
}
export interface WheelColumn {
  /** شناسهٔ ستون در value */
  key: string;
  /** نام ستون برای صفحه‌خوان، مثل «ماه» */
  label: string;
  options: (WheelOption | string)[];
}
type Values = Record<string, string>;
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const two = (x: number) => String(x).padStart(2, "0");

abstract class Wheels extends HTMLBase {
  private box: HTMLDivElement | null = null;
  private timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  /** مقصد حرکت نرمِ خود چرخ؛ اگر دستگاه وسطش مکث کند، گزینهٔ میانی انتخاب کاربر حساب نمی‌شود */
  private aims = new WeakMap<HTMLElement, number>();
  private drawn = new WeakMap<HTMLElement, string>();
  private ro: ResizeObserver | null = null;
  protected between = "";
  protected latin = false;
  protected abstract cols(): WheelColumn[];
  protected abstract current(): Values;
  protected abstract picked(v: Values): void;
  protected abstract name(): string;

  connectedCallback() {
    this.render(true);
    // چرخ داخل زبانه یا پنجرهٔ بسته ارتفاع ندارد و مرورگر جای اسکرولش را نگه نمی‌دارد؛ با دیده شدن دوباره سر جایش می‌رود
    if (typeof ResizeObserver === "undefined") return;
    this.ro = new ResizeObserver(() => this.render(true));
    this.ro.observe(this.box!);
  }
  disconnectedCallback() {
    for (const t of this.timers.values()) clearTimeout(t);
    this.timers.clear();
    this.ro?.disconnect();
    this.ro = null;
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.box && old !== next) this.render();
  }

  /** ستون‌ها سر جایشان می‌مانند و فقط گزینه‌های عوض‌شده نوشته می‌شوند، تا چرخ وسط حرکت از نو ساخته نشود */
  protected render(first = false) {
    const cols = this.cols().filter((c) => c && Array.isArray(c.options)).map((c) => ({ ...c, options: c.options.map((o) => (typeof o === "object" ? o : { value: String(o), label: String(o) })) }));
    const now = this.current();
    const disabled = bool(this, "disabled");
    const sig = [...cols.map((c) => c.key), this.between].join();
    if (!this.box || this.box.dataset.cols !== sig) {
      this.box?.remove();
      this.box = document.createElement("div");
      this.box.className = "k-wheels";
      this.box.dataset.cols = sig;
      this.box.setAttribute("role", "group");
      this.box.innerHTML = cols.map((c, i) => `${i && this.between ? `<span class="k-wheels__separator" aria-hidden="true">${esc(this.between)}</span>` : ""}<div class="k-wheel" role="spinbutton" data-key="${esc(c.key)}" aria-valuemin="1"><div class="k-wheel__scroll" tabindex="-1" aria-hidden="true"></div></div>`).join("");
      this.prepend(this.box);
      this.ro?.disconnect();
      this.ro?.observe(this.box);
      for (const w of this.box.querySelectorAll<HTMLElement>(".k-wheel")) this.wire(w);
      first = true;
    }
    if (this.latin) this.box.dir = "ltr";
    else this.box.removeAttribute("dir");
    this.box.setAttribute("aria-label", this.name());
    if (disabled) this.box.setAttribute("aria-disabled", "true");
    else this.box.removeAttribute("aria-disabled");
    const visible = this.getAttribute("visible");
    if (visible === "3" || visible === "7") this.box.style.setProperty("--k-wheel-visible", visible);
    else this.box.style.removeProperty("--k-wheel-visible");
    this.box.querySelectorAll<HTMLElement>(".k-wheel").forEach((w, i) => {
      const { label, key, options } = cols[i];
      const s = w.firstElementChild as HTMLElement;
      const html = options.map((o) => `<div class="k-wheel__option" data-value="${esc(o.value)}">${esc(o.label)}</div>`).join("");
      if (this.drawn.get(w) !== html) {
        this.drawn.set(w, html);
        s.innerHTML = html;
      }
      const index = Math.max(0, options.findIndex((o) => o.value === now[key]));
      w.tabIndex = disabled ? -1 : 0;
      w.setAttribute("aria-label", label);
      if (disabled) w.setAttribute("aria-disabled", "true");
      else w.removeAttribute("aria-disabled");
      w.setAttribute("aria-valuemax", String(options.length));
      w.setAttribute("aria-valuenow", String(index + 1));
      w.setAttribute("aria-valuetext", options[index]?.label ?? "");
      [...s.children].forEach((o, j) => o.toggleAttribute("data-selected", j === index));
      const place = () => {
        const h = (s.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
        if (!h || Math.abs(s.scrollTop - index * h) <= 1) return;
        const calm = first || reduced();
        if (calm) this.aims.delete(w);
        else this.aims.set(w, index * h);
        s.scrollTo?.({ top: index * h, behavior: calm ? "auto" : "smooth" });
      };
      place();
      // CSS یا قلم ممکن است پس از عنصر برسد
      if (first && typeof requestAnimationFrame === "function") requestAnimationFrame(place);
    });
  }

  private pick(w: HTMLElement, i: number) {
    if (bool(this, "disabled")) return;
    const options = [...w.querySelectorAll<HTMLElement>(".k-wheel__option")];
    const next = options[Math.min(options.length - 1, Math.max(0, i))];
    if (!next) return;
    if (next.dataset.value !== options[Number(w.getAttribute("aria-valuenow")) - 1]?.dataset.value) this.picked({ ...this.current(), [w.dataset.key!]: next.dataset.value! });
    // حتی اگر مقدار پذیرفته نشود (min و max)، چرخ به مقدار واقعی برمی‌گردد
    this.render();
  }
  private wire(w: HTMLElement) {
    const s = w.firstElementChild as HTMLElement;
    w.addEventListener("keydown", (e) => {
      const i = Number(w.getAttribute("aria-valuenow")) - 1, last = s.children.length - 1;
      const moves: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, PageDown: i + 5, PageUp: i - 5, Home: 0, End: last };
      if (e.key in moves) this.pick(w, moves[e.key]);
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const all = [...this.box!.querySelectorAll<HTMLElement>(".k-wheel")];
        const rtl = getComputedStyle(w).direction === "rtl";
        all[all.indexOf(w) + ((e.key === "ArrowLeft") === rtl ? 1 : -1)]?.focus();
      } else return;
      e.preventDefault();
    });
    let held = false;
    const rest = () => {
      clearTimeout(this.timers.get(w));
      if (held) return;
      this.timers.set(w, setTimeout(() => {
        const h = (s.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0, to = this.aims.get(w);
        this.aims.delete(w);
        if (to !== undefined) {
          if (Math.abs(s.scrollTop - to) > 1) s.scrollTo?.({ top: to });
          return;
        }
        if (h) this.pick(w, Math.round(s.scrollTop / h));
      }, 110));
    };
    s.addEventListener("scroll", rest);
    for (const e of ["wheel", "pointerdown", "touchstart"]) s.addEventListener(e, () => this.aims.delete(w), { passive: true });
    // انگشتی که وسط چرخاندن مکث کرده هنوز انتخاب نکرده است
    s.addEventListener("touchstart", () => { held = true; clearTimeout(this.timers.get(w)); }, { passive: true });
    for (const e of ["touchend", "touchcancel"]) s.addEventListener(e, () => { held = false; rest(); });
    s.addEventListener("click", (e) => {
      const o = (e.target as Element).closest(".k-wheel__option");
      if (!o) return;
      this.pick(w, [...s.children].indexOf(o));
      w.focus({ preventScroll: true });
    });
  }
}

/** چرخ عمومی: element.columns یا ویژگی columns (JSON) با [{ key, label, options }] و value شیء { key: مقدار }؛ رویداد kashi-change با { value }. */
export class KashiWheelPicker extends Wheels {
  static observedAttributes = ["columns", "value", "label", "visible", "separator", "disabled", "ltr"];
  private data: WheelColumn[] | null = null;
  get columns(): WheelColumn[] {
    return this.data ?? jsonAttr<WheelColumn[]>(this, "columns", []);
  }
  set columns(v: WheelColumn[]) {
    this.data = toList(v);
    if (this.isConnected) this.render();
  }
  get value(): Values {
    return { ...jsonAttr<Values>(this, "value", {}) };
  }
  set value(v: Values) {
    this.setAttribute("value", JSON.stringify(v ?? {}));
  }
  protected cols() {
    return this.columns;
  }
  protected current() {
    return Object.fromEntries(Object.entries(this.value).map(([k, v]) => [k, String(v)]));
  }
  protected name() {
    return this.getAttribute("label") ?? "";
  }
  protected picked(v: Values) {
    this.value = v;
    emit(this, "kashi-change", { value: v });
  }
  protected render(first = false) {
    this.between = this.getAttribute("separator") ?? "";
    this.latin = bool(this, "ltr");
    super.render(first);
  }
}

/** تاریخ شمسی با سه چرخ: value، min و max به‌صورت YYYY-MM-DD میلادی؛ name برای فرم. رویداد kashi-change با { value, date }. */
export class KashiDateWheelPicker extends Wheels {
  static observedAttributes = ["value", "min", "max", "name", "label", "visible", "disabled", "digits"];
  /** تاریخ میلادی YYYY-MM-DD؛ خالی تا کاربر انتخاب نکرده */
  get value() {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v ?? "");
  }
  private bounds() {
    const today = toJalali(new Date());
    return [toDate(this.getAttribute("min")) ?? toGregorian(today.jy - 100, 1, 1), toDate(this.getAttribute("max")) ?? toGregorian(today.jy + 10, 12, 29)];
  }
  private clamp(d: Date) {
    const [lo, hi] = this.bounds();
    return toISODate(d) < toISODate(lo) ? lo : toISODate(d) > toISODate(hi) ? hi : d;
  }
  protected name() {
    return this.getAttribute("label") ?? msg().wheel.date;
  }
  protected current(): Values {
    const j = toJalali(this.clamp(toDate(this.value) ?? new Date()));
    return { day: String(j.jd), month: String(j.jm), year: String(j.jy) };
  }
  protected cols() {
    const M = msg().wheel, c = this.current(), [lo, hi] = this.bounds();
    const opt = (x: number) => ({ value: String(x), label: num(this, x) });
    return [
      { key: "day", label: M.day, options: range(1, jalaliMonthLength(Number(c.year), Number(c.month))).map(opt) },
      { key: "month", label: M.month, options: calendarNames().months.map((m, i) => ({ value: String(i + 1), label: m })) },
      { key: "year", label: M.year, options: range(toJalali(lo).jy, toJalali(hi).jy).map(opt) },
    ];
  }
  protected picked(v: Values) {
    const jy = Number(v.year), jm = Number(v.month);
    // «۳۱» در ماه ۳۰ روزه به آخرین روز همان ماه می‌رود
    const date = this.clamp(toGregorian(jy, jm, Math.min(Number(v.day), jalaliMonthLength(jy, jm))));
    this.value = toISODate(date);
    emit(this, "kashi-change", { value: this.value, date });
  }
  protected render(first = false) {
    super.render(first);
    syncHidden(this, this.getAttribute("name"), toDate(this.value) ? this.value : "");
  }
}

/** ساعت ۲۴ساعته با دو چرخ: value به‌صورت HH:MM، step گام دقیقه‌ها و name برای فرم. رویداد kashi-change با { value }. */
export class KashiTimeWheelPicker extends Wheels {
  static observedAttributes = ["value", "step", "name", "label", "visible", "disabled", "digits"];
  protected between = ":";
  // مثل نوشتن «۱۴:۳۰»، ساعت چپ و دقیقه راست است
  protected latin = true;
  /** "HH:MM" با ارقام لاتین */
  get value() {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v ?? "");
  }
  private time() {
    return (this.value && parseTime(this.value)) || { hours: 0, minutes: 0 };
  }
  protected name() {
    return this.getAttribute("label") ?? msg().wheel.time;
  }
  protected current(): Values {
    const t = this.time();
    return { hour: String(t.hours), minute: String(t.minutes) };
  }
  protected cols() {
    const M = msg().wheel, now = this.time().minutes;
    const gap = Math.min(30, Math.max(1, Math.floor(numAttr(this, "step", 1)) || 1));
    const opt = (x: number) => ({ value: String(x), label: num(this, two(x)) });
    return [
      { key: "hour", label: M.hour, options: range(0, 23).map(opt) },
      { key: "minute", label: M.minute, options: range(0, 59).filter((m) => m % gap === 0 || m === now).map(opt) },
    ];
  }
  protected picked(v: Values) {
    this.value = formatTime({ hours: Number(v.hour), minutes: Number(v.minute) });
    emit(this, "kashi-change", { value: this.value });
  }
  protected render(first = false) {
    super.render(first);
    syncHidden(this, this.getAttribute("name"), this.value);
  }
}

define("kashi-wheel-picker", KashiWheelPicker);
define("kashi-date-wheel-picker", KashiDateWheelPicker);
define("kashi-time-wheel-picker", KashiTimeWheelPicker);
