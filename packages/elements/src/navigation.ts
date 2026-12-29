// نوار پیمایش پایین و فهرست ردیف‌ها. فرزندان جابه‌جا نمی‌شوند، پس v-for و {#each} و innerHTML هم ردیف کم و زیاد می‌کنند.
import { afterParse, bool, define, emit, esc, HTMLBase, ICONS, msg, num, svg, uid, hostClass } from "./base.js";
import { cx, isRtl, takeSlot, said } from "./parts.js";

const DOTS = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.6"/><circle cx="10" cy="10" r="1.6"/><circle cx="16" cy="10" r="1.6"/></svg>';
const TRASH = svg('<path d="M3.5 5.5h13M8 5.5V3.75h4V5.5M5 5.5l.75 11h8.5l.75-11M8.25 8.5v5M11.75 8.5v5"/>');

// ---------- نوار پیمایش پایین ----------
/**
 * سه تا پنج مقصد اصلی اپ در گوشی. هر فرزند یک مقصد است: <a href> یا <button> با یک <svg> و متن.
 * data-value شناسه، data-badge="۳" شمارنده (خالی: فقط نقطه)، disabled؛ <svg data-active> آیکون حالت فعال.
 * value مقصد فعال است؛ رویداد kashi-change با { value }.
 */
export class KashiNavigationBar extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["value", "labels", "fixed", "mobile-only", "label"];
  private list: HTMLUListElement | null = null;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.list) this.build();
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.list && old !== next) this.update();
  }
  /** شناسهٔ مقصد فعال */
  get value() {
    return this.getAttribute("value") ?? this.entries[0]?.dataset.value ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }
  private get entries() {
    return [...(this.list?.querySelectorAll<HTMLElement>(".k-navigation__item") ?? [])];
  }

  private build() {
    const list = document.createElement("ul");
    list.className = "k-navigation__list";
    ([...this.children] as HTMLElement[]).forEach((el, i) => {
      const current = el.hasAttribute("aria-current");
      const icon = document.createElement("span");
      icon.className = "k-navigation__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.append(...[...el.children].filter((c) => c.tagName.toLowerCase() === "svg" || c.getAttribute("slot") === "icon"));
      const text = el.textContent?.trim() ?? "";
      el.dataset.value ||= el.getAttribute("href") ?? String(i + 1);
      el.className = "k-navigation__item";
      el.innerHTML = `<span class="k-navigation__label">${esc(text)}</span>`;
      el.prepend(icon);
      if (el instanceof HTMLButtonElement) {
        el.type = "button";
        if (el.disabled) {
          el.disabled = false;
          el.setAttribute("aria-disabled", "true");
        }
      }
      if (current && !this.hasAttribute("value")) this.setAttribute("value", el.dataset.value);
      const li = document.createElement("li");
      li.append(el);
      list.append(li);
    });
    list.addEventListener("click", (e) => {
      const el = (e.target as Element).closest<HTMLElement>(".k-navigation__item");
      if (!el) return;
      if (el.getAttribute("aria-disabled") === "true") return e.preventDefault();
      this.value = el.dataset.value!;
      emit(this, "kashi-change", { value: el.dataset.value! });
    });
    // شمارنده را خود صفحه با data-badge عوض می‌کند
    if (typeof MutationObserver !== "undefined") new MutationObserver(() => this.update()).observe(list, { subtree: true, attributes: true, attributeFilter: ["data-badge"] });
    this.append(list);
    this.list = list;
  }

  private update() {
    const labels = this.getAttribute("labels");
    this.setAttribute("role", "navigation");
    this.setAttribute("aria-label", this.getAttribute("label") ?? msg().navigationBar.label);
    hostClass(this, cx("k-navigation", bool(this, "fixed") && "k-navigation--fixed", bool(this, "mobile-only") && "k-navigation--mobile", labels === "selected" && "k-navigation--labels-selected", labels === "never" && "k-navigation--labels-none"));
    const value = this.value;
    for (const el of this.entries) {
      const on = el.dataset.value === value;
      if (on) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
      const icon = el.querySelector(".k-navigation__icon")!;
      const filled = icon.querySelector<SVGElement>("[data-active]");
      if (filled) for (const s of icon.querySelectorAll<SVGElement>("svg")) s.style.display = (s === filled) === on ? "" : "none";
      el.querySelectorAll(".k-navigation__badge, .k-sr-only").forEach((x) => x.remove());
      const badge = el.dataset.badge;
      const count = Number(badge);
      if (badge === undefined || (badge !== "" && !(count > 0))) continue;
      icon.insertAdjacentHTML("beforeend", badge ? `<span class="k-navigation__badge">${count > 99 ? `${num(this, 99)}+` : num(this, count)}</span>` : '<span class="k-navigation__badge k-navigation__badge--dot"></span>');
      el.insertAdjacentHTML("beforeend", `<span class="k-sr-only">${esc(badge ? msg().navigationBar.badge(num(this, count)) : msg().navigationBar.dot)}</span>`);
    }
  }
}

// ---------- فهرست ----------
/** فهرست ردیف‌های kashi-list-item؛ header عنوان بالای فهرست و نامش برای صفحه‌خوان است. variant="card" قاب می‌دهد. */
export class KashiList extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["header", "label", "variant", "divided", "size"];
  private ready = false;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.ready = true;
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.ready && old !== next) this.update();
  }
  private update() {
    this.setAttribute("role", "list");
    hostClass(this, cx("k-list", this.getAttribute("variant") === "card" && "k-list--card", bool(this, "divided", true) && "k-list--divided", this.getAttribute("size") === "sm" && "k-list--sm"));
    const header = this.getAttribute("header");
    const name = this.getAttribute("label") ?? header;
    if (name) this.setAttribute("aria-label", name);
    else this.removeAttribute("aria-label");
    let head = this.querySelector<HTMLElement>(":scope > .k-list__header");
    if (!header) return head?.remove();
    if (!head) {
      head = document.createElement("div");
      head.className = "k-list__header";
      // نام فهرست همین متن است؛ دوباره خوانده نشود
      head.setAttribute("aria-hidden", "true");
      this.prepend(head);
    }
    head.textContent = header;
  }
}

/**
 * ردیف فهرست: متن ردیف داخل عنصر یا در heading، خط دوم description، و slot="leading" و slot="trailing".
 * با href پیوند و با interactive دکمه می‌شود (رویداد kashi-select). <button slot="action" data-value data-tone="danger|brand">
 * کارهایی‌اند که با کشیدن ردیف یا دکمهٔ «⋯» دیده می‌شوند (رویداد kashi-action با { value })؛ removable دکمهٔ «حذف» می‌گذارد:
 * رویداد kashi-remove قابل لغو است و بدون لغو، خود ردیف حذف می‌شود.
 */
export class KashiListItem extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["value", "heading", "description", "href", "interactive", "chevron", "selected", "disabled", "removable"];
  private key = uid("kashi-item");
  private row: HTMLDivElement | null = null;
  private titleEl!: HTMLSpanElement;
  private lead: Element[] = [];
  private trail: Element[] = [];
  private actions: Element[] = [];
  private body: Node[] = [];
  private more: HTMLButtonElement | null = null;
  private panel: HTMLDivElement | null = null;
  private drag: { x: number; y: number; from: number; dx: number; on: boolean } | null = null;
  private swallow = false;
  /** مقداری که پیش از ساخته شدن داده شده (Vue و Svelte ویژگی‌ها را پیش از اتصال به صفحه می‌گذارند) */
  private wantOpen = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      const first = !this.row;
      if (first) this.build();
      this.update();
      if (first && this.wantOpen) this.reveal(true);
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
    document.removeEventListener("pointerdown", this.onOutside);
    document.removeEventListener("keydown", this.onEscape);
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.row && old !== next) this.update();
  }

  /** دکمه‌های پشت ردیف دیده می‌شوند */
  get open() {
    return this.hasAttribute("data-open");
  }
  set open(v: boolean) {
    this.wantOpen = !!v;
    if (this.row) this.reveal(!!v);
  }

  private build() {
    this.lead = takeSlot(this, "leading");
    this.trail = takeSlot(this, "trailing");
    this.actions = takeSlot(this, "action");
    this.body = [...this.childNodes].filter((n) => n.nodeType === 1 || said(n).trim());
    this.titleEl = document.createElement("span");
    this.titleEl.className = "k-list__title";
    this.titleEl.id = `${this.key}-t`;
    this.titleEl.append(...this.body);
    const row = document.createElement("div");
    row.className = "k-list__row";
    this.row = row;
    this.replaceChildren(row);
    row.addEventListener("pointerdown", (e) => this.down(e));
    row.addEventListener("pointermove", (e) => this.move(e));
    row.addEventListener("pointerup", () => this.up());
    row.addEventListener("pointercancel", () => this.up());
    row.addEventListener("dragstart", (e) => this.panel && e.preventDefault());
    // کلیک پس از کشیدن، ردیف را باز نکند
    row.addEventListener("click", (e) => {
      // پس از لمس، کلیکی نمی‌آید؛ Enter بعدی (detail صفر) نباید خورده شود
      if (!this.swallow || e.detail === 0) return;
      this.swallow = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    this.addEventListener("keydown", (e) => {
      if (!this.open || e.key !== "Escape") return;
      e.stopPropagation();
      this.reveal(false);
      this.more?.focus();
    });
  }

  private update() {
    const row = this.row!;
    const M = msg();
    const disabled = bool(this, "disabled");
    const href = this.getAttribute("href");
    const heading = this.getAttribute("heading");
    const description = this.getAttribute("description");
    if (heading !== null) this.titleEl.textContent = heading;
    const title = this.titleEl.textContent?.trim() ?? "";
    this.setAttribute("role", "listitem");
    this.classList.add("k-list__item");

    const main = document.createElement(href && !disabled ? "a" : href || bool(this, "interactive") ? "button" : "div");
    main.className = "k-list__main";
    if (main instanceof HTMLAnchorElement) main.setAttribute("href", href!);
    if (main.tagName === "BUTTON") main.setAttribute("type", "button");
    if (disabled) main.setAttribute("aria-disabled", "true");
    if (bool(this, "selected")) main.setAttribute("aria-current", "true");
    if (main.tagName !== "DIV") main.addEventListener("click", () => { if (!disabled) emit(this, "kashi-select", { value: this.getAttribute("value") ?? title }); });
    if (this.lead.length) {
      const lead = document.createElement("span");
      lead.className = "k-list__leading";
      lead.append(...this.lead);
      main.append(lead);
    }
    const text = document.createElement("span");
    text.className = "k-list__text";
    text.append(this.titleEl);
    if (description) text.insertAdjacentHTML("beforeend", `<span class="k-list__description">${esc(description)}</span>`);
    main.append(text);
    // عوض شدن selected یا heading ردیف را از نو می‌سازد؛ فوکوس کاربر نباید گم شود
    const held = document.activeElement;
    const back = held && row.contains(held) ? (held.classList.contains("k-list__main") ? ".k-list__main" : held === this.more ? ".k-list__more" : null) : null;
    if (back) queueMicrotask(() => {
      if (!this.contains(document.activeElement)) row.querySelector<HTMLElement>(`a${back}, button${back}`)?.focus();
    });
    row.replaceChildren(main);

    const chevron = bool(this, "chevron", !!href);
    if (this.trail.length || chevron) {
      const trail = document.createElement("span");
      trail.className = "k-list__trailing";
      trail.append(...this.trail);
      if (chevron) trail.insertAdjacentHTML("beforeend", ICONS.next.replace("<svg", '<svg class="k-list__chevron"'));
      row.append(trail);
    }

    this.panel?.remove();
    this.panel = this.more = null;
    const removable = bool(this, "removable");
    const swipe = !disabled && (this.actions.length > 0 || removable);
    this.toggleAttribute("data-swipe", swipe);
    if (!swipe) return void this.removeAttribute("data-open");
    this.more = document.createElement("button");
    this.more.type = "button";
    this.more.className = "k-list__more";
    this.more.setAttribute("aria-controls", `${this.key}-a`);
    this.more.setAttribute("aria-expanded", String(this.open));
    this.more.setAttribute("aria-label", title ? M.list.actionsFor(title) : M.list.actions);
    this.more.innerHTML = DOTS;
    this.more.addEventListener("click", () => this.reveal(!this.open));
    row.append(this.more);
    // بعد از ردیف در صفحه است تا Tab از «⋯» به دکمه‌ها برود؛ visibility: hidden تا باز نشده فوکوس نمی‌گیرند
    const panel = document.createElement("div");
    panel.id = `${this.key}-a`;
    panel.className = "k-list__actions";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-labelledby", this.titleEl.id);
    for (const a of this.actions as HTMLElement[]) {
      const tone = a.dataset.tone;
      a.className = cx("k-list__action", tone && tone !== "neutral" && `k-list__action--${tone}`);
      a.setAttribute("type", "button");
      a.onclick = () => {
        this.reveal(false);
        this.more?.focus();
        emit(this, "kashi-action", { value: a.dataset.value ?? a.textContent?.trim() ?? "" });
      };
      panel.append(a);
    }
    if (removable) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "k-list__action k-list__action--danger";
      del.innerHTML = `${TRASH}${esc(M.common.removeShort)}`;
      del.addEventListener("click", () => this.removeRow());
      panel.append(del);
    }
    this.append(panel);
    this.panel = panel;
  }

  private removeRow() {
    this.reveal(false);
    const focused = this.contains(document.activeElement);
    // ردیف حذف‌شده فوکوس را با خود نبرد
    const near = (this.nextElementSibling ?? this.previousElementSibling) as HTMLElement | null;
    const go = this.dispatchEvent(new CustomEvent("kashi-remove", { detail: { value: this.getAttribute("value") ?? this.titleEl.textContent?.trim() ?? "" }, bubbles: true, composed: true, cancelable: true }));
    if (go) this.remove();
    if (focused) queueMicrotask(() => {
      if (this.isConnected) this.more?.focus();
      else near?.querySelector<HTMLElement>("a.k-list__main, button.k-list__main, .k-list__more")?.focus();
    });
  }

  private setX(v: number) {
    this.style.setProperty("--_x", `${v}px`);
  }
  private reveal(open: boolean) {
    if (!this.panel || (open && !this.isConnected)) return;
    // تا پایان برگشتن ردیف، دکمه‌های پشتش دیده شوند
    this.setAttribute("data-settling", "");
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.removeAttribute("data-settling"), 340);
    this.setX(open ? this.panel.offsetWidth : 0);
    this.toggleAttribute("data-open", open);
    this.more?.setAttribute("aria-expanded", String(open));
    document.removeEventListener("keydown", this.onEscape);
    if (open) {
      document.addEventListener("pointerdown", this.onOutside);
      document.addEventListener("keydown", this.onEscape);
    } else document.removeEventListener("pointerdown", this.onOutside);
  }
  // پس از کشیدن، فوکوس داخل ردیف نیست (در Safari پس از کلیک هم)؛ Esc باز هم باید ردیف را ببندد
  private onEscape = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    this.reveal(false);
    if (document.activeElement === document.body) this.more?.focus();
  };
  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.reveal(false);
  };

  private down(e: PointerEvent) {
    this.swallow = false;
    if (!this.panel || e.button !== 0 || (e.target as Element).closest("input, select, textarea, [role=slider], [role=switch]")) return;
    this.drag = { x: e.clientX, y: e.clientY, from: this.open ? this.panel.offsetWidth : 0, dx: 0, on: false };
  }
  private move(e: PointerEvent) {
    const d = this.drag;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return void (this.drag = null);
      if (Math.abs(dx) < 8) return;
      d.on = true;
      this.row!.setPointerCapture?.(e.pointerId);
      this.setAttribute("data-dragging", "");
    }
    const max = this.panel!.offsetWidth;
    const x = d.from + (isRtl(this) ? dx : -dx);
    // بیشتر از پهنای دکمه‌ها سفت می‌شود
    d.dx = Math.max(0, x > max ? max + (x - max) * 0.2 : x);
    this.setX(d.dx);
  }
  private up() {
    const d = this.drag;
    this.drag = null;
    if (!d?.on) return;
    this.swallow = true;
    this.removeAttribute("data-dragging");
    this.reveal(d.dx > this.panel!.offsetWidth / 2);
  }
}

define("kashi-navigation-bar", KashiNavigationBar, "block");
define("kashi-list", KashiList, "block");
define("kashi-list-item", KashiListItem, "block");
