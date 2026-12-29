// عنصرهای نمایشی: نشان، آواتار، جداکننده، اسکلت، کارت، حالت خالی، کارت شاخص، هشدار، سنجه، نوار پیشرفت، خط زمانی و مراحل.
// همان کلاس‌های k-* نسخهٔ React؛ محتوای خود کاربر یک بار در ساختار چیده می‌شود و تغییر ویژگی‌ها همان‌جا اعمال می‌شود.
import { formatNumber, formatRelative } from "@kashi-ui/persian";
import { afterParse, bool, define, digitsOf, emit, esc, HTMLBase, ICONS, lang, msg, num } from "./base.js";
import { cx, hasContent, icon, numAttr, takeSlot, toDate, toList, unslotted } from "./parts.js";

/** پایهٔ عنصرهایی که فرزندانشان را یک بار در ساختار کاشی می‌چینند */
abstract class Wrap extends HTMLBase {
  static slotted = true;
  static live = true;
  protected built = false;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.built) {
        this.built = true;
        this.build();
      }
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.built && old !== next) this.update();
  }
  protected abstract build(): void;
  protected abstract update(): void;
}

const X = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8"/></svg>';

// ---------- نشان ----------
/**
 * نشان کوچک وضعیت یا دسته: tone، variant (soft، solid، outline)، size، dot و square.
 * با removable دکمهٔ حذف می‌گیرد؛ رویداد kashi-remove قابل لغو است و بدون لغو خود نشان حذف می‌شود.
 */
export class KashiBadge extends Wrap {
  static observedAttributes = ["tone", "variant", "size", "dot", "pulse", "count", "max", "square", "removable", "remove-label"];
  private box!: HTMLSpanElement;
  private text!: HTMLSpanElement;
  protected build() {
    const iconEl = takeSlot(this, "icon")[0];
    this.box = document.createElement("span");
    if (iconEl) {
      const s = document.createElement("span");
      s.className = "k-badge__icon";
      s.setAttribute("aria-hidden", "true");
      s.append(iconEl);
      this.box.append(s);
    }
    this.text = document.createElement("span");
    this.text.style.display = "contents";
    this.text.append(...this.childNodes);
    this.box.append(this.text);
    this.append(this.box);
    // نام دکمهٔ حذف از متن نشان است و با عوض شدنش باید عوض شود
    if (typeof MutationObserver !== "undefined") new MutationObserver(() => bool(this, "removable") && this.update()).observe(this.text, { childList: true, subtree: true, characterData: true });
    this.box.addEventListener("click", (e) => {
      if (!(e.target as Element).closest(".k-badge__remove")) return;
      const ev = new CustomEvent("kashi-remove", { bubbles: true, cancelable: true, detail: { value: this.text.textContent?.trim() ?? "" } });
      if (this.dispatchEvent(ev)) this.remove();
    });
  }
  protected update() {
    const tone = this.getAttribute("tone") ?? "neutral";
    const variant = this.getAttribute("variant") ?? "soft";
    const size = this.getAttribute("size") ?? "md";
    const removable = bool(this, "removable");
    this.box.className = cx("k-badge", tone !== "neutral" && `k-badge--${tone}`, variant !== "soft" && `k-badge--${variant}`, size !== "md" && `k-badge--${size}`, bool(this, "square") && "k-badge--square", removable && "k-badge--removable");
    this.box.dataset.tone = tone;
    this.box.dataset.variant = variant;
    const pulse = bool(this, "pulse");
    this.box.querySelector(":scope > .k-badge__dot")?.remove();
    if (bool(this, "dot") || pulse) this.box.insertAdjacentHTML("afterbegin", `<span class="${cx("k-badge__dot", pulse && "k-badge__dot--pulse")}" aria-hidden="true"></span>`);
    this.box.querySelector(":scope > .k-badge__count")?.remove();
    if (this.hasAttribute("count")) {
      const count = numAttr(this, "count", 0), max = numAttr(this, "max", 99);
      this.text.insertAdjacentHTML("afterend", `<span class="k-badge__count">${count > max ? `${num(this, max)}+` : num(this, count)}</span>`);
    }
    const btn = this.box.querySelector<HTMLButtonElement>(":scope > .k-badge__remove");
    if (removable) {
      const text = this.text.textContent?.trim() ?? "";
      const label = this.getAttribute("remove-label") ?? (text ? msg().common.remove(text) : msg().common.removeShort);
      if (btn) btn.setAttribute("aria-label", label);
      else this.box.insertAdjacentHTML("beforeend", `<button type="button" class="k-badge__remove" aria-label="${esc(label)}">${X}</button>`);
    } else btn?.remove();
  }
}

// ---------- آواتار ----------
const TONES = ["brand", "info", "success", "warning", "error"] as const;
/** حروف اول دو کلمهٔ اول؛ با نیم‌فاصله تا حروف فارسی به هم نچسبند */
export const initials = (name: string, max = 2) => name.trim().split(/\s+/).slice(0, max).map((w) => [...w][0] ?? "").join("‌").toUpperCase();
/** رنگ ثابت از روی نام */
export function autoTone(name: string) {
  let h = 0;
  for (const ch of name.trim()) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return TONES[h % TONES.length];
}

/** تصویر یا حروف اول شخص؛ با status نشان آنلاین، و color="auto" رنگ ثابت از روی نام */
const PERSON = icon('<circle cx="10" cy="6.5" r="3.4"/><path d="M4.2 15.3c0-2.2 2.6-3.3 5.8-3.3s5.8 1.1 5.8 3.3-2.6 2.4-5.8 2.4-5.8-.2-5.8-2.4Z"/>', 1.5);

export class KashiAvatar extends HTMLBase {
  static observedAttributes = ["name", "src", "size", "square", "brand", "color", "status", "status-label"];
  private failed = false;
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next || !this.isConnected) return;
    if (n === "src") this.failed = false;
    this.render();
  }
  private render() {
    const name = (this.getAttribute("name") ?? "").trim();
    const size = this.getAttribute("size") ?? "md";
    const color = this.getAttribute("color");
    const tone = color === "auto" ? autoTone(name) : color ?? (bool(this, "brand") ? "brand" : "neutral");
    const status = this.getAttribute("status") as "online" | "offline" | "busy" | "away" | null;
    const statusText = status ? this.getAttribute("status-label") ?? msg().avatar[status] : null;
    const src = this.getAttribute("src");
    // بدون نام و تصویر: آیکون کاربر و نام عمومی برای صفحه‌خوان
    const who = name || msg().avatar.unknown;
    const label = statusText ? `${who}${msg().common.list}${statusText}` : who;
    const inner = src && !this.failed
      ? `<img class="k-avatar__image" src="${esc(src)}" alt="">`
      : !name ? `<span class="k-avatar__icon" aria-hidden="true">${PERSON}</span>`
      : `<span aria-hidden="true">${esc(initials(name, size === "xs" || size === "sm" ? 1 : 2))}</span>`;
    this.innerHTML = `<span role="img" aria-label="${esc(label)}" data-tone="${esc(tone)}" class="${cx("k-avatar", size !== "md" && `k-avatar--${esc(size)}`, bool(this, "square") && "k-avatar--square", tone !== "neutral" && `k-avatar--${esc(tone)}`)}">${inner}${status ? `<span class="k-avatar__status k-avatar__status--${esc(status)}" aria-hidden="true"></span>` : ""}</span>`;
    this.querySelector("img")?.addEventListener("error", () => {
      this.failed = true;
      this.render();
    }, { once: true });
  }
}

/** چند آواتار روی هم؛ با max بقیه به شکل «+۳» */
export class KashiAvatarGroup extends Wrap {
  static observedAttributes = ["max", "size", "more-label"];
  private box!: HTMLDivElement;
  protected build() {
    this.box = document.createElement("div");
    this.box.setAttribute("role", "group");
    this.box.className = "k-avatar-group";
    this.box.append(...this.childNodes);
    this.append(this.box);
  }
  protected update() {
    this.box.querySelector(":scope > [data-more]")?.remove();
    const items = [...this.box.children].filter((c) => c.tagName === "KASHI-AVATAR" || c.classList.contains("k-avatar")) as HTMLElement[];
    const max = numAttr(this, "max");
    items.forEach((it, i) => (it.hidden = !!max && i >= max));
    const extra = max ? Math.max(0, items.length - max) : 0;
    if (!extra) return;
    const size = this.getAttribute("size") ?? "md";
    const label = this.getAttribute("more-label")?.replace("{n}", num(this, extra)) ?? msg().avatar.more(num(this, extra));
    this.box.insertAdjacentHTML("beforeend", `<span data-more role="img" aria-label="${esc(label)}" class="${cx("k-avatar", size !== "md" && `k-avatar--${esc(size)}`)}"><span aria-hidden="true">+${num(this, extra)}</span></span>`);
  }
}

// ---------- جداکننده ----------
/** خط جداکننده، با label متن وسط (مثل «یا») و vertical برای ستون */
export class KashiDivider extends HTMLBase {
  static observedAttributes = ["label", "vertical", "variant", "align"];
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  private render() {
    const label = this.getAttribute("label");
    const vertical = bool(this, "vertical"), variant = this.getAttribute("variant"), align = this.getAttribute("align");
    this.innerHTML = `<div role="separator"${vertical ? ' aria-orientation="vertical"' : ""} class="${cx("k-divider", vertical && "k-divider--vertical", variant === "dashed" && "k-divider--dashed", (align === "start" || align === "end") && `k-divider--${align}`)}">${label ? `<span>${esc(label)}</span>` : variant === "star" ? '<span class="k-divider__star" aria-hidden="true"></span>' : ""}</div>`;
  }
}

// ---------- اسکلت ----------
const size = (v: string | null) => (v === null ? null : /^\d+(\.\d+)?$/.test(v) ? `${v}px` : v);
/** جای خالی هنگام بارگذاری؛ width، height، circle و lines. روی ظرف والد aria-busy="true" بگذارید */
export class KashiSkeleton extends HTMLBase {
  static observedAttributes = ["width", "height", "circle", "lines", "animation"];
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  private render() {
    const w = size(this.getAttribute("width"));
    const circle = bool(this, "circle");
    const h = size(this.getAttribute("height")) ?? (circle ? w : null);
    const style = [w && `--k-skeleton-width: ${w}`, h && `--k-skeleton-height: ${h}`].filter(Boolean).join("; ");
    const st = style ? ` style="${esc(style)}"` : "";
    const lines = numAttr(this, "lines", 0), anim = this.getAttribute("animation"), move = (anim === "pulse" || anim === "none") && `k-skeleton--${anim}`;
    this.innerHTML = lines > 0
      ? `<span class="k-skeleton-group" aria-hidden="true"${st}>${`<span class="${cx("k-skeleton k-skeleton--text", move)}"></span>`.repeat(Math.min(50, lines))}</span>`
      : `<span class="${cx("k-skeleton", circle && "k-skeleton--circle", move)}" aria-hidden="true"${st}></span>`;
  }
}

// ---------- کارت ----------
/**
 * کارت با heading و description؛ عنصر slot="media" تصویر بالای کارت، slot="actions" دکمه‌های سربرگ و slot="footer" پایین کارت.
 * بقیهٔ محتوا بدنهٔ کارت است. variant، padding، flat و interactive مثل React.
 */
export class KashiCard extends Wrap {
  static observedAttributes = ["heading", "description", "heading-level", "variant", "padding", "flat", "interactive", "selected", "disabled", "orientation", "loading"];
  private box!: HTMLElement;
  private header!: HTMLElement;
  protected build() {
    const media = takeSlot(this, "media");
    const actions = takeSlot(this, "actions");
    const footer = takeSlot(this, "footer");
    const body = unslotted(this);
    this.box = document.createElement("article");
    // Enter و Space هم به‌شکل کلیک می‌رسند، پس کیبورد هم متوقف می‌شود
    this.box.addEventListener("click", (e) => {
      if (!bool(this, "disabled")) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    for (const m of media) {
      m.classList.add("k-card__media");
      if (m instanceof HTMLImageElement && !m.style.aspectRatio) m.style.aspectRatio = "16 / 9";
      this.box.append(m);
    }
    this.header = document.createElement("header");
    this.header.innerHTML = `<div class="k-card__heading"></div>`;
    if (actions.length) {
      const a = document.createElement("div");
      a.className = "k-card__actions";
      a.append(...actions);
      this.header.append(a);
    }
    this.box.append(this.header);
    if (hasContent(body)) {
      const b = document.createElement("div");
      b.className = "k-card__body";
      b.append(...body);
      this.box.append(b);
    }
    if (footer.length) {
      const f = document.createElement("footer");
      f.className = "k-card__footer";
      f.append(...footer);
      this.box.append(f);
    }
    this.append(this.box);
  }
  protected update() {
    const variant = this.getAttribute("variant") ?? "outlined";
    const pad = this.getAttribute("padding") ?? "md";
    this.box.className = cx("k-card", bool(this, "flat") && "k-card--flat", bool(this, "interactive") && "k-card--interactive", variant !== "outlined" && `k-card--${variant}`, pad !== "md" && `k-card--pad-${pad}`, this.getAttribute("orientation") === "horizontal" && "k-card--horizontal");
    this.box.toggleAttribute("data-selected", bool(this, "selected"));
    if (bool(this, "disabled")) this.box.setAttribute("aria-disabled", "true");
    else this.box.removeAttribute("aria-disabled");
    if (bool(this, "loading")) this.box.setAttribute("aria-busy", "true");
    else this.box.removeAttribute("aria-busy");
    this.box.dataset.variant = variant;
    const heading = this.getAttribute("heading");
    const desc = this.getAttribute("description");
    const hasActions = !!this.header.querySelector(".k-card__actions");
    this.header.className = cx("k-card__header", hasActions && "k-card__header--actions");
    this.header.hidden = !heading && !desc && !hasActions;
    const level = Math.min(6, Math.max(1, numAttr(this, "heading-level", 3)));
    const holder = this.header.querySelector(".k-card__heading")!;
    holder.innerHTML = `${heading ? `<h${level} class="k-card__title">${esc(heading)}</h${level}>` : ""}${desc ? `<p class="k-card__description">${esc(desc)}</p>` : ""}`;
  }
}

// ---------- حالت خالی ----------
const P = (d: string) => icon(d, 1.5);
const EMPTY_ICONS: Record<string, string> = {
  noData: P('<path d="M7.25 2.75h5.5c3.6 0 4.5.9 4.5 4.5v5.5c0 3.6-.9 4.5-4.5 4.5h-5.5c-3.6 0-4.5-.9-4.5-4.5v-5.5c0-3.6.9-4.5 4.5-4.5Z"/><path d="M2.75 10.75h3.1c.55 0 1 .3 1.25.75l.5.95c.25.45.7.75 1.25.75h2.3c.55 0 1-.3 1.25-.75l.5-.95c.25-.45.7-.75 1.25-.75h3.1"/>'),
  noResults: P('<circle cx="9.1" cy="9.1" r="6.2"/><path d="m14.9 14.9 2.3 2.3M7.2 7.2l3.8 3.8M11 7.2l-3.8 3.8"/>'),
  error: P('<path d="M8.33 3.9c.74-1.3 2.6-1.3 3.34 0l5.6 9.75c.74 1.3-.2 2.85-1.67 2.85H4.4c-1.48 0-2.41-1.56-1.67-2.85Z"/><path d="M10 7.9v3.1M10 13.6v.01"/>'),
  offline: P('<path d="M2.75 7.6a10.5 10.5 0 0 1 14.5 0M5.2 10.3a7 7 0 0 1 9.6 0M7.7 12.95a3.5 3.5 0 0 1 4.6 0M10 15.75v.01"/><path d="m3 3 14 14"/>'),
  noAccess: P('<path d="M7.25 8.25h5.5c2.6 0 3.25.65 3.25 3.25v2.75c0 2.6-.65 3.25-3.25 3.25h-5.5C4.65 17.5 4 16.85 4 14.25V11.5c0-2.6.65-3.25 3.25-3.25Z"/><path d="M6.9 8.3V6.4a3.1 3.1 0 0 1 6.2 0v1.9M10 11.6v2.2"/>'),
  done: P('<circle cx="10" cy="10" r="7.25"/><path d="m6.75 10.1 2.2 2.2 4.3-4.5"/>'),
};
const PRESETS = ["noData", "noResults", "error", "offline", "noAccess", "done"] as const;
type Preset = (typeof PRESETS)[number];
/** «no-data» و «noData» هر دو پذیرفته می‌شوند */
const presetOf = (v: string | null): Preset | null => {
  if (!v) return null;
  const k = v.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  return (PRESETS as readonly string[]).includes(k) ? (k as Preset) : null;
};

/** حالت خالی: preset (no-data، no-results، error، offline، no-access، done) با متن آماده، یا heading و description دلخواه؛ slot="actions" دکمه‌ها */
export class KashiEmptyState extends Wrap {
  static observedAttributes = ["preset", "heading", "description", "size", "bordered"];
  private box!: HTMLDivElement;
  private customIcon: Element | null = null;
  private actions: HTMLDivElement | null = null;
  protected build() {
    this.customIcon = takeSlot(this, "icon")[0] ?? null;
    const actions = takeSlot(this, "actions");
    this.box = document.createElement("div");
    this.box.innerHTML = '<span class="k-empty__icon" aria-hidden="true"></span><p class="k-empty__title"></p><p class="k-empty__description"></p>';
    if (this.customIcon) this.box.firstElementChild!.append(this.customIcon);
    const rest = unslotted(this);
    if (actions.length || hasContent(rest)) {
      this.actions = document.createElement("div");
      this.actions.className = "k-empty__actions";
      this.actions.append(...actions, ...(hasContent(rest) ? rest : []));
      this.box.append(this.actions);
    }
    this.replaceChildren(this.box);
  }
  protected update() {
    const preset = presetOf(this.getAttribute("preset"));
    const size = this.getAttribute("size") ?? "md";
    const text = preset ? msg().empty[preset] : undefined;
    this.box.className = cx("k-empty", size !== "md" && `k-empty--${size}`, bool(this, "bordered") && "k-empty--bordered");
    if (preset) this.box.dataset.preset = preset;
    else delete this.box.dataset.preset;
    if (preset === "error" || preset === "offline") this.box.setAttribute("role", "status");
    else this.box.removeAttribute("role");
    const iconBox = this.box.querySelector<HTMLElement>(".k-empty__icon")!;
    if (!this.customIcon) iconBox.innerHTML = preset ? EMPTY_ICONS[preset] : "";
    iconBox.hidden = !iconBox.firstChild;
    const title = this.getAttribute("heading") ?? text?.[0] ?? "";
    const desc = this.getAttribute("description") ?? text?.[1] ?? "";
    const t = this.box.querySelector<HTMLElement>(".k-empty__title")!;
    const d = this.box.querySelector<HTMLElement>(".k-empty__description")!;
    t.textContent = title;
    t.hidden = !title;
    d.textContent = desc;
    d.hidden = !desc;
  }
}

// ---------- کارت شاخص ----------
const ARROW = (up: boolean) => icon(up ? '<path d="M10 15V5m0 0-4 4m4-4 4 4"/>' : '<path d="M10 5v10m0 0-4-4m4 4 4-4"/>', 1.8);
/**
 * کارت شاخص کلیدی (KPI): label، value، unit، change (درصد تغییر) و caption؛ invert-trend برای شاخص‌هایی که کاهششان خوب است.
 * slot="icon" آیکون و بقیهٔ محتوا (مثلاً kashi-sparkline) پایین کارت.
 */
export class KashiStatCard extends Wrap {
  static observedAttributes = ["label", "value", "unit", "change", "invert-trend", "caption", "loading", "up-label", "down-label", "flat-label", "variant", "size"];
  private box!: HTMLDivElement;
  protected build() {
    const ic = takeSlot(this, "icon")[0];
    const chart = unslotted(this);
    this.box = document.createElement("div");
    this.box.className = "k-stat";
    this.box.innerHTML = '<div class="k-stat__head"><p class="k-stat__label"></p></div><p class="k-stat__value"><span></span><span class="k-stat__unit"></span></p><div class="k-stat__foot"></div>';
    if (ic) {
      const s = document.createElement("span");
      s.className = "k-stat__icon";
      s.setAttribute("aria-hidden", "true");
      s.append(ic);
      this.box.firstElementChild!.prepend(s);
    }
    if (hasContent(chart)) {
      const c = document.createElement("div");
      c.className = "k-stat__chart";
      c.append(...chart);
      this.box.append(c);
    }
    this.replaceChildren(this.box);
  }
  protected update() {
    const M = msg();
    // اول گرد، بعد جهت: تغییر ۰٫۰۴ درصدی «بدون تغییر» است، نه «۰٪ افزایش»
    const given = numAttr(this, "change"), change = given === undefined ? undefined : Math.round(given * 10) / 10;
    this.box.querySelector(".k-stat__label")!.textContent = this.getAttribute("label") ?? "";
    const raw = this.getAttribute("value") ?? "";
    this.box.querySelector(".k-stat__value > span")!.textContent = /^-?[\d.,]+$/.test(raw) ? num(this, raw) : raw;
    const unit = this.box.querySelector<HTMLElement>(".k-stat__unit")!;
    unit.textContent = this.getAttribute("unit") ?? "";
    unit.hidden = !unit.textContent;
    const variant = this.getAttribute("variant");
    this.box.className = cx("k-stat", (variant === "tinted" || variant === "plain") && `k-stat--${variant}`, this.getAttribute("size") === "sm" && "k-stat--sm");
    if (bool(this, "loading")) this.box.setAttribute("aria-busy", "true");
    else this.box.removeAttribute("aria-busy");
    const dir = change === undefined ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";
    const good = dir === "flat" ? "flat" : (dir === "up") !== bool(this, "invert-trend") ? "up" : "down";
    const up = this.getAttribute("up-label") ?? M.stat.up, down = this.getAttribute("down-label") ?? M.stat.down, flat = this.getAttribute("flat-label") ?? M.stat.flat;
    const pct = change === undefined ? "" : M.common.percent(num(this, Math.abs(change)).replace(".", M.common.decimal));
    const caption = this.getAttribute("caption");
    const foot = this.box.querySelector<HTMLElement>(".k-stat__foot")!;
    foot.hidden = !dir && !caption;
    foot.innerHTML = `${dir ? `<span class="k-trend k-trend--${good}">${dir !== "flat" ? ARROW(dir === "up") : ""}<span aria-hidden="true">${esc(dir === "flat" ? flat : pct)}</span><span class="k-sr-only">${esc(dir === "flat" ? flat : `${pct} ${dir === "up" ? up : down}`)}</span></span>` : ""}${caption ? `<span>${esc(caption)}</span>` : ""}`;
  }
}

// ---------- هشدار ----------
const ALERT_ICON: Record<string, string> = { neutral: ICONS.info, brand: ICONS.info, info: ICONS.info, success: ICONS.success, warning: ICONS.warning, error: ICONS.error };
/**
 * پیام هشدار داخل صفحه: tone، heading و متن خود عنصر؛ slot="actions" دکمه‌ها و slot="icon" آیکون دلخواه (icon="false" بدون آیکون).
 * با dismissible دکمهٔ بستن؛ kashi-close قابل لغو است و بدون لغو عنصر پنهان می‌شود.
 */
export class KashiAlert extends Wrap {
  static observedAttributes = ["tone", "heading", "tinted", "layout", "size", "dismissible", "close-label", "icon"];
  private box!: HTMLDivElement;
  private customIcon: Element | null = null;
  protected build() {
    this.customIcon = takeSlot(this, "icon")[0] ?? null;
    const actions = takeSlot(this, "actions");
    const body = unslotted(this);
    this.box = document.createElement("div");
    this.box.innerHTML = '<span class="k-alert__icon" aria-hidden="true"></span><div class="k-alert__content"><p class="k-alert__title"></p></div>';
    const content = this.box.querySelector(".k-alert__content")!;
    if (hasContent(body)) {
      const d = document.createElement("div");
      d.className = "k-alert__description";
      d.append(...body);
      content.append(d);
    }
    if (actions.length) {
      const a = document.createElement("div");
      a.className = "k-alert__actions";
      a.append(...actions);
      content.append(a);
    }
    if (this.customIcon) this.box.firstElementChild!.append(this.customIcon);
    this.replaceChildren(this.box);
    this.box.addEventListener("click", (e) => {
      if ((e.target as Element).closest(".k-alert__close")) this.close();
    });
  }
  protected update() {
    const tone = this.getAttribute("tone") ?? "neutral";
    this.box.className = cx("k-alert", tone !== "neutral" && `k-alert--${tone}`, bool(this, "tinted") && "k-alert--tinted", this.getAttribute("layout") === "banner" && "k-alert--banner", this.getAttribute("size") === "sm" && "k-alert--sm");
    this.box.dataset.tone = tone;
    this.box.setAttribute("role", tone === "error" || tone === "warning" ? "alert" : "status");
    const ic = this.box.querySelector<HTMLElement>(".k-alert__icon")!;
    ic.hidden = this.getAttribute("icon") === "false";
    if (!this.customIcon) ic.innerHTML = ALERT_ICON[tone] ?? ICONS.info;
    const title = this.box.querySelector<HTMLElement>(".k-alert__title")!;
    title.textContent = this.getAttribute("heading") ?? "";
    title.hidden = !title.textContent;
    let btn = this.box.querySelector<HTMLButtonElement>(":scope > .k-alert__close");
    if (bool(this, "dismissible")) {
      if (!btn) {
        this.box.insertAdjacentHTML("beforeend", `<button type="button" class="k-btn k-btn--tertiary k-btn--icon k-btn--sm k-alert__close">${ICONS.close}</button>`);
        btn = this.box.querySelector<HTMLButtonElement>(":scope > .k-alert__close")!;
      }
      btn.setAttribute("aria-label", this.getAttribute("close-label") ?? msg().alert.close);
    } else btn?.remove();
  }
  /** بستن هشدار؛ با preventDefault روی kashi-close بسته نمی‌شود */
  close() {
    const ev = new CustomEvent("kashi-close", { bubbles: true, cancelable: true, detail: {} });
    if (this.dispatchEvent(ev)) this.hidden = true;
  }
}

// ---------- سنجه ----------
/**
 * سنجهٔ یک مقدار در برابر سقف (فضای ذخیره، سهمیه): label، value، max، warning (پیش‌فرض ۸۰٪) و critical (۹۵٪).
 * وضعیت با متن و آیکون هم گفته می‌شود، نه فقط رنگ. unit واحد کنار عددها.
 */
export class KashiMeter extends HTMLBase {
  static observedAttributes = ["label", "value", "max", "warning", "critical", "unit", "of", "ok-label", "warning-label", "critical-label", "digits"];
  private box: HTMLDivElement | null = null;
  connectedCallback() {
    if (!this.box) {
      this.box = document.createElement("div");
      this.box.className = "k-meter";
      this.box.innerHTML = '<div class="k-meter__head"><span class="k-meter__label"></span><span class="k-meter__value"></span></div><div class="k-meter__track" role="meter" aria-valuemin="0"><span class="k-meter__fill"></span><span class="k-meter__mark" aria-hidden="true"></span></div><p class="k-meter__status" aria-hidden="true"></p>';
      this.replaceChildren(this.box);
    }
    this.update();
  }
  attributeChangedCallback() {
    if (this.box) this.update();
  }
  private update() {
    const M = msg();
    // سهمیهٔ صفر یعنی «۰ از ۰»، نه «۰ از ۱۰۰»
    const max = Math.max(0, numAttr(this, "max", 100));
    const warning = numAttr(this, "warning", max * 0.8), critical = numAttr(this, "critical", max * 0.95);
    const v = Math.min(max, Math.max(0, numAttr(this, "value", 0)));
    const status = max > 0 && v >= critical ? "critical" : max > 0 && v >= warning ? "warning" : "ok";
    const pct = max > 0 ? Math.round((v / max) * 100) : 0;
    const text = this.getAttribute(`${status}-label`) ?? M.meter[status];
    const unit = this.getAttribute("unit");
    const fmt = (x: number) => `${formatNumber(Math.round(x * 100) / 100, { digits: digitsOf(this) })}${unit ? ` ${unit}` : ""}`;
    const of = this.getAttribute("of");
    const label = this.getAttribute("label") ?? "";
    const box = this.box!;
    box.dataset.status = status;
    box.querySelector(".k-meter__label")!.textContent = label;
    // «۷۰ از ۱۰۰» مثل نسخهٔ React؛ بدون ویژگی of، «از» از پیام‌های محلی
    box.querySelector(".k-meter__value")!.innerHTML = `${esc(fmt(v))} <span>${esc(of != null ? `${of} ${fmt(max)}` : msg().common.of("", fmt(max)).trim())}</span>`;
    const track = box.querySelector<HTMLElement>(".k-meter__track")!;
    track.setAttribute("aria-valuenow", String(v));
    track.setAttribute("aria-valuemax", String(max));
    track.setAttribute("aria-valuetext", `${of ? `${fmt(v)} ${of} ${fmt(max)}` : M.common.of(fmt(v), fmt(max))}${M.common.list}${M.common.percent(num(this, pct))}${M.common.list}${text}`);
    if (label) track.setAttribute("aria-label", label);
    else track.removeAttribute("aria-label");
    box.querySelector<HTMLElement>(".k-meter__fill")!.style.inlineSize = `${pct}%`;
    box.querySelector<HTMLElement>(".k-meter__mark")!.style.insetInlineStart = `${max > 0 ? (warning / max) * 100 : 0}%`;
    box.querySelector(".k-meter__status")!.innerHTML = `${icon(`<path d="${status === "ok" ? "m5 10.5 3.2 3L15 7" : "M10 3 2.5 16.5h15ZM10 8v4M10 14.5h.01"}"/>`, 1.8)}${esc(text)} · ${esc(M.common.percent(num(this, pct)))}`;
  }
}

// ---------- پیشرفت ----------
/** نوار یا حلقهٔ پیشرفت (variant="circular")؛ بدون value «نامعین». label، show-value، size و tone */
export class KashiProgress extends HTMLBase {
  static observedAttributes = ["value", "max", "label", "show-value", "size", "tone", "variant", "striped", "segments", "aria-label"];
  private kind = "";
  connectedCallback() {
    this.update();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.update();
  }
  private update() {
    const M = msg();
    const max = numAttr(this, "max", 100) || 100;
    const value = numAttr(this, "value");
    const pct = value === undefined ? undefined : Math.max(0, Math.min(100, (value / max) * 100));
    const text = pct === undefined ? undefined : M.common.percent(num(this, Math.round(pct)));
    const label = this.getAttribute("label");
    const size = this.getAttribute("size") ?? "md";
    const tone = this.getAttribute("tone") ?? "brand";
    const circular = this.getAttribute("variant") === "circular";
    const show = bool(this, "show-value");
    const kind = `${circular}-${!!label}`;
    if (kind !== this.kind) {
      this.kind = kind;
      this.innerHTML = circular
        ? '<div role="progressbar" aria-valuemin="0"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="k-progress-ring__track" cx="20" cy="20" r="16"/><circle class="k-progress-ring__bar" cx="20" cy="20" r="16"/></svg><span class="k-progress-ring__value" aria-hidden="true"></span></div>'
        : `${label ? '<div class="k-progress-field"><div class="k-progress-field__head" aria-hidden="true"><span class="k-progress-field__label"></span><span class="k-progress-field__value"></span></div>' : ""}<div role="progressbar" aria-valuemin="0"><div class="k-progress__bar"></div></div>${label ? "</div>" : ""}`;
    }
    const bar = this.querySelector<HTMLElement>('[role="progressbar"]')!;
    bar.setAttribute("aria-valuemax", String(max));
    for (const [k, v] of [["aria-valuenow", value === undefined ? null : String(value)], ["aria-valuetext", text ?? null], ["aria-label", this.getAttribute("aria-label") ?? label]] as const) {
      if (v === null) bar.removeAttribute(k);
      else bar.setAttribute(k, v);
    }
    if (circular) {
      const c = 2 * Math.PI * 16;
      bar.className = cx("k-progress-ring", size !== "md" && `k-progress-ring--${size}`, tone !== "brand" && `k-progress--${tone}`, pct === undefined && "k-progress-ring--indeterminate");
      const ring = bar.querySelector<SVGCircleElement>(".k-progress-ring__bar")!;
      ring.setAttribute("stroke-dasharray", String(c));
      ring.setAttribute("stroke-dashoffset", String(pct === undefined ? c * 0.7 : c * (1 - pct / 100)));
      const val = bar.querySelector<HTMLElement>(".k-progress-ring__value")!;
      val.textContent = show && text ? text : "";
      val.hidden = !val.textContent;
      return;
    }
    const parts = Math.min(50, Math.floor(numAttr(this, "segments", 0)));
    bar.className = cx("k-progress", size !== "md" && `k-progress--${size}`, tone !== "brand" && `k-progress--${tone}`, bool(this, "striped") && "k-progress--striped", parts >= 2 && "k-progress--segments");
    if (parts >= 2) bar.style.setProperty("--_n", String(parts));
    else bar.style.removeProperty("--_n");
    const fill = bar.querySelector<HTMLElement>(".k-progress__bar")!;
    if (pct === undefined) fill.style.removeProperty("--k-value");
    else fill.style.setProperty("--k-value", `${pct}%`);
    if (label) {
      this.querySelector(".k-progress-field__label")!.textContent = label;
      const v = this.querySelector<HTMLElement>(".k-progress-field__value")!;
      v.textContent = show && text ? text : "";
      v.hidden = !v.textContent;
    }
  }
}

// ---------- خط زمانی ----------
export interface TimelineItem {
  title: string;
  /** تاریخ ISO به شکل نسبی («۵ دقیقه پیش») یا هر متن دیگر */
  time?: string;
  tone?: "neutral" | "brand" | "success" | "warning" | "error";
  /** هنوز رخ نداده یا در راه است */
  pending?: boolean;
  /** متن کادر زیر عنوان */
  content?: string;
}
const DOT = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3" fill="currentColor"/></svg>';
const ISO = /^\d{4}-\d{2}-\d{2}([T ][\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

/**
 * خط زمانی رویدادها: هر فرزند با data-title یک رویداد است (data-time تاریخ ISO یا متن، data-tone رنگ، محتوای فرزند کادر زیر عنوان)،
 * یا با JavaScript: element.items = [{ title, time, tone, content }].
 */
export class KashiTimeline extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["digits", "variant"];
  private list: HTMLOListElement | null = null;
  private data: { item: TimelineItem; nodes: Node[] }[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.list) {
        if (!this.data.length) this.data = [...this.children].filter((c) => c.hasAttribute("data-title")).map((c) => {
          const el = c as HTMLElement;
          return { item: { title: el.dataset.title ?? "", time: el.dataset.time, tone: el.dataset.tone as TimelineItem["tone"], pending: el.hasAttribute("data-pending") }, nodes: [...el.childNodes] };
        });
        this.list = document.createElement("ol");
        this.list.className = "k-timeline";
        this.replaceChildren(this.list);
      }
      this.render();
      if (this.list.querySelector("time[data-iso]")) this.timer ??= setInterval(() => this.refreshTimes(), 60_000);
    });
  }
  disconnectedCallback() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
  attributeChangedCallback() {
    if (this.list) this.render();
  }
  get items(): TimelineItem[] {
    return this.data.map((d) => d.item);
  }
  set items(list: TimelineItem[]) {
    this.data = toList<TimelineItem>(list).map((item) => ({ item, nodes: [] }));
    if (this.list) this.render();
  }
  private timeText(t: string) {
    if (!ISO.test(t)) return t;
    const d = toDate(t);
    return d ? formatRelative(d, { locale: lang(), digits: digitsOf(this) }) : t;
  }
  private refreshTimes() {
    this.list?.querySelectorAll<HTMLTimeElement>("time[data-iso]").forEach((el) => (el.textContent = this.timeText(el.dateTime)));
  }
  private render() {
    const list = this.list!;
    const variant = this.getAttribute("variant");
    list.className = cx("k-timeline", (variant === "compact" || variant === "alternate") && `k-timeline--${variant}`);
    list.replaceChildren();
    for (const { item, nodes } of this.data) {
      const li = document.createElement("li");
      li.className = "k-timeline__item";
      if (item.tone && item.tone !== "neutral") li.dataset.tone = item.tone;
      li.toggleAttribute("data-pending", !!item.pending);
      const time = item.time ? (ISO.test(item.time) ? `<time class="k-timeline__time" data-iso datetime="${esc(item.time)}">${esc(this.timeText(item.time))}</time>` : `<span class="k-timeline__time">${esc(item.time)}</span>`) : "";
      li.innerHTML = `<span class="k-timeline__marker" aria-hidden="true">${DOT}</span><div class="k-timeline__body"><p class="k-timeline__title">${esc(item.title)}</p>${time}</div>`;
      if (hasContent(nodes) || item.content) {
        const c = document.createElement("div");
        c.className = "k-timeline__content";
        if (hasContent(nodes)) c.append(...nodes);
        else c.textContent = item.content!;
        li.querySelector(".k-timeline__body")!.append(c);
      }
      list.append(li);
    }
  }
}

// ---------- مراحل ----------
export interface Step {
  title: string;
  description?: string;
  error?: boolean;
  optional?: boolean;
}
const CHECK = icon('<path d="m5 10.5 3.2 3L15 7"/>', 2.2);
/**
 * مراحل یک فرایند: current شمارهٔ مرحلهٔ فعلی از صفر. هر فرزند <li> یک مرحله است (data-description توضیح)،
 * یا steps='[{"title":"…"}]'؛ data-error و data-optional هم دارد. variant="bar" نوار باریک؛ با clickable مرحله‌های انجام‌شده دکمه می‌شوند و رویداد kashi-step با { index } می‌فرستند. orientation="vertical" برای ستون.
 */
export class KashiStepper extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["current", "orientation", "label", "steps", "complete-label", "current-label", "variant", "clickable", "digits"];
  private list: HTMLOListElement | null = null;
  private data: Step[] = [];
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.list) {
        if (!this.data.length && !this.hasAttribute("steps")) {
          this.data = [...this.children].filter((c) => c.tagName === "LI").map((c) => ({ title: c.textContent?.trim() ?? "", description: (c as HTMLElement).dataset.description, error: c.hasAttribute("data-error"), optional: c.hasAttribute("data-optional") }));
        }
        this.list = document.createElement("ol");
        this.list.addEventListener("click", (e) => {
          const b = (e.target as Element).closest<HTMLElement>("[data-step]");
          if (b) emit(this, "kashi-step", { index: Number(b.dataset.step) });
        });
        this.replaceChildren(this.list);
      }
      this.render();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.list || old === next) return;
    if (n === "steps") this.data = [];
    this.render();
  }
  get steps(): Step[] {
    return this.data.length ? this.data : this.parsed();
  }
  set steps(v: Step[]) {
    this.data = toList(v);
    if (this.list) this.render();
  }
  /** شمارهٔ مرحلهٔ فعلی از صفر */
  get current() {
    return numAttr(this, "current", 0);
  }
  set current(v: number) {
    this.setAttribute("current", String(v));
  }
  private parsed(): Step[] {
    try {
      const v = JSON.parse(this.getAttribute("steps") ?? "[]");
      return toList<Step | string>(v).map((s) => (typeof s === "object" ? s : { title: String(s) }));
    } catch {
      return [];
    }
  }
  private render() {
    const M = msg();
    const list = this.list!;
    const steps = this.steps;
    const current = this.current;
    list.className = cx("k-steps", this.getAttribute("orientation") === "vertical" && "k-steps--vertical", this.getAttribute("variant") === "bar" && "k-steps--bar");
    list.setAttribute("aria-label", this.getAttribute("label") ?? M.stepper.label);
    const complete = this.getAttribute("complete-label") ?? M.stepper.complete;
    const currentLabel = this.getAttribute("current-label") ?? M.stepper.current;
    list.innerHTML = steps.map((s, i) => {
      const status = i < current ? "complete" : i === current ? "current" : "upcoming";
      const state = s.error ? M.stepper.error : status === "complete" ? complete : status === "current" ? currentLabel : "";
      const title = `${esc(s.title)}${s.optional ? `<span class="k-steps__optional"> (${esc(M.common.optional)})</span>` : ""}${state ? `<span class="k-sr-only">${esc(`${M.common.list}${state}`)}</span>` : ""}`;
      return `<li class="k-steps__step" data-status="${status}"${s.error ? ' data-error=""' : ""}${status === "current" ? ' aria-current="step"' : ""}><span class="k-steps__marker" aria-hidden="true">${s.error ? "!" : status === "complete" ? CHECK : num(this, i + 1)}</span>${status === "complete" && bool(this, "clickable") ? `<button type="button" class="k-steps__title k-steps__go" data-step="${i}">${title}</button>` : `<span class="k-steps__title">${title}</span>`}${s.description ? `<span class="k-steps__description">${esc(s.description)}</span>` : ""}</li>`;
    }).join("");
  }
}

define("kashi-badge", KashiBadge);
define("kashi-avatar", KashiAvatar);
define("kashi-avatar-group", KashiAvatarGroup);
define("kashi-divider", KashiDivider, "contents");
define("kashi-skeleton", KashiSkeleton);
define("kashi-card", KashiCard, "block");
define("kashi-empty-state", KashiEmptyState, "block");
define("kashi-stat-card", KashiStatCard, "block");
define("kashi-alert", KashiAlert, "block");
define("kashi-meter", KashiMeter, "block");
define("kashi-progress", KashiProgress, "block");
define("kashi-timeline", KashiTimeline, "block");
define("kashi-stepper", KashiStepper, "block");
