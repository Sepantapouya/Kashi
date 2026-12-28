import { bool, HTMLBase, afterParse, define, emit, esc, ICONS, uid, keepInView, placeSubmenu, unplaceTip, focusLeft } from "./base.js";
import { cx, numAttr, said } from "./parts.js";

const CHECK = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 10.5 3.2 3L15 7"/></svg>';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** گزینه‌های فعال همین منو؛ گزینه‌های زیرمنوها مال خودشان است */
const items = (menu: Element) => [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')].filter((el) => el.closest('[role="menu"]') === menu);
/** باز یا بسته کردن زیرمنوی یک گزینه */
const toggleSub = (item: HTMLElement, open: boolean, focus = false) => {
  const sub = item.nextElementSibling as HTMLElement;
  if (open && item.getAttribute("aria-disabled") !== "true") {
    if (sub.hidden) {
      sub.hidden = false;
      item.setAttribute("aria-expanded", "true");
      item.setAttribute("aria-controls", sub.id);
      placeSubmenu(item, sub);
    }
    if (focus) items(sub)[0]?.focus();
  } else if (!open && !sub.hidden) {
    for (const inner of sub.querySelectorAll<HTMLElement>('[aria-haspopup="menu"][aria-expanded="true"]')) toggleSub(inner, false);
    unplaceTip(sub);
    sub.hidden = true;
    item.setAttribute("aria-expanded", "false");
    item.removeAttribute("aria-controls");
  }
};

/**
 * همهٔ صفحه جز این عنصر را inert می‌کند (پنجرهٔ مودالی که <dialog> نیست) و تابع برگرداندن را می‌دهد.
 * ناحیه‌های aria-live و پردهٔ برگهٔ پایین دست نمی‌خورند.
 */
function inertOthers(el: HTMLElement): () => void {
  const off: Element[] = [];
  for (let at: Element | null = el; at?.parentElement && at !== document.body; at = at.parentElement) {
    for (const x of at.parentElement.children) {
      if (x === at || x.hasAttribute("inert") || x.matches("script, style, [aria-live], .k-popup-sheet-scrim")) continue;
      x.setAttribute("inert", "");
      off.push(x);
    }
  }
  return () => off.splice(0).forEach((x) => x.removeAttribute("inert"));
}

/** Tab داخل پنجرهٔ مودال می‌چرخد و به نوار مرورگر نمی‌رود */
function tabLoop(e: { key: string; shiftKey: boolean; preventDefault(): void }, box: HTMLElement | null) {
  if (e.key !== "Tab" || !box) return;
  const all = [...box.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((x) => x.getClientRects().length);
  const at = document.activeElement, edge = e.shiftKey ? all[0] : all[all.length - 1];
  if (all.length && at !== edge && at !== box) return;
  e.preventDefault();
  (e.shiftKey ? all[all.length - 1] : all[0])?.focus();
}

/**
 * منوی کشویی با الگوی Menu Button در WAI-ARIA. اولین فرزند دکمهٔ بازکننده است و بقیه گزینه‌ها:
 * <button> (با data-value، data-shortcut، data-tone="danger"، data-checked، disabled)، <a href>، <hr> برای جداکننده
 * و هر عنصر data-label برای عنوان گروه. ↑↓ حرکت، Home/End، پرش با حرف اول، Esc بستن.
 * زیرمنو: <div data-submenu="هم‌رسانی">گزینه‌ها</div>؛ کلید جهت به سمت زیرمنو (در RTL چپ) باز و جهت مخالف یا Esc همان را می‌بندد.
 */
export class KashiDropdownMenu extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "align", "side"];
  protected menu: HTMLUListElement | null = null;
  protected trigger: HTMLElement | null = null;
  /** کلاس اضافهٔ منو در عنصرهای برگرفته، مثل منوی دکمهٔ شناور */
  protected menuClass = "";
  private key = uid("kashi-menu");

  connectedCallback() {
    afterParse(() => this.isConnected && !this.menu && this.build());
  }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
    removeEventListener("scroll", this.onScroll, { capture: true });
    removeEventListener("resize", this.onScroll);
    for (const t of this.timers.values()) clearTimeout(t);
  }
  attributeChangedCallback() {
    if (this.menu) this.decorate();
  }

  get open() {
    return !!this.menu && !this.menu.hidden;
  }

  protected build() {
    const [trigger, ...rest] = [...this.children] as HTMLElement[];
    if (!trigger) return;
    this.classList.add("k-menu-anchor");
    this.trigger = trigger;
    trigger.id ||= `${this.key}-trigger`;
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    const menu = document.createElement("ul");
    menu.id = `${this.key}-menu`;
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    this.fill(menu, rest);
    this.append(menu);
    this.menu = menu;
    this.decorate();

    trigger.addEventListener("click", () => (this.open ? this.close(false) : this.show("first")));
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        this.show(e.key === "ArrowUp" ? "last" : "first");
      }
    });
    menu.addEventListener("keydown", (e) => this.onKey(e));
    menu.addEventListener("click", (e) => {
      const item = (e.target as Element).closest<HTMLElement>('[role^="menuitem"]');
      if (!item || item.getAttribute("aria-disabled") === "true" || item.hasAttribute("aria-haspopup")) return;
      if (item.getAttribute("role") === "menuitemcheckbox") {
        item.dataset.checked = String(item.dataset.checked !== "true");
        this.paintCheck(item);
      }
      emit(this, "kashi-select", { value: item.dataset.value ?? item.textContent?.trim() ?? "", checked: item.dataset.checked === undefined ? undefined : item.dataset.checked === "true" });
      if (item.getAttribute("role") === "menuitem") this.close(item.tagName !== "A");
    });
  }

  private fill(menu: HTMLElement, kids: HTMLElement[]) {
    for (const el of kids) {
      const li = document.createElement("li");
      const subLabel = el.dataset.submenu;
      if (subLabel !== undefined) {
        li.setAttribute("role", "none");
        const id = uid("kashi-sub");
        const kids = [...el.children] as HTMLElement[];
        const glyph = kids[0]?.getAttribute("slot") === "icon" ? kids.shift()! : null;
        glyph?.removeAttribute("slot");
        const item = document.createElement("button");
        item.type = "button";
        item.id = `${id}-item`;
        item.className = "k-menu__item";
        item.tabIndex = -1;
        item.setAttribute("role", "menuitem");
        item.setAttribute("aria-haspopup", "menu");
        item.setAttribute("aria-expanded", "false");
        if (el.hasAttribute("data-disabled")) item.setAttribute("aria-disabled", "true");
        item.innerHTML = `<span>${esc(subLabel)}</span>${ICONS.next.replace("<svg", '<svg class="k-menu__arrow"')}`;
        if (glyph) item.prepend(glyph);
        const sub = document.createElement("ul");
        sub.id = id;
        sub.className = "k-menu k-menu--sub";
        sub.setAttribute("role", "menu");
        sub.setAttribute("aria-labelledby", item.id);
        // لایهٔ بالایی (Popover API)؛ overflow منوی پدر زیرمنو را نمی‌برد
        sub.setAttribute("popover", "manual");
        sub.hidden = true;
        this.fill(sub, kids);
        li.append(item, sub);
        el.remove();
        this.wireSub(li, item, sub);
      } else if (el.tagName === "HR") {
        li.setAttribute("role", "separator");
        li.className = "k-menu__separator";
        el.remove();
      } else if (el.hasAttribute("data-label")) {
        li.setAttribute("role", "presentation");
        li.className = "k-menu__label";
        li.textContent = el.textContent;
        el.remove();
      } else {
        li.setAttribute("role", "none");
        const checkable = el.hasAttribute("data-checked");
        el.setAttribute("role", checkable ? "menuitemcheckbox" : "menuitem");
        el.tabIndex = -1;
        el.classList.add("k-menu__item");
        if (el.dataset.tone === "danger") el.classList.add("k-menu__item--danger");
        if (el instanceof HTMLButtonElement) {
          el.type = "button";
          // دکمهٔ غیرفعال فوکوس‌پذیر می‌ماند تا صفحه‌خوان آن را بخواند
          if (el.disabled) {
            el.disabled = false;
            el.setAttribute("aria-disabled", "true");
          }
        }
        // آیکون ابتدای گزینه بیرون از متن می‌ماند تا فاصله و رنگش مثل نسخهٔ React باشد
        const glyph = el.firstElementChild?.tagName.toLowerCase() === "svg" && !(el.firstChild instanceof Text && el.firstChild.data.trim()) ? el.firstElementChild : null;
        glyph?.remove();
        const text = el.innerHTML.trim();
        el.innerHTML = `${checkable ? `<span class="k-menu__check" aria-hidden="true"></span>` : ""}<span>${text}</span>${el.dataset.shortcut ? `<span class="k-menu__shortcut" aria-hidden="true">${esc(el.dataset.shortcut)}</span>` : ""}`;
        if (glyph) el.querySelector(":scope > span:not(.k-menu__check)")!.before(glyph);
        if (checkable) this.paintCheck(el);
        li.append(el);
      }
      menu.append(li);
    }
  }

  private timers = new Map<Element, ReturnType<typeof setTimeout>>();
  private wireSub(li: HTMLElement, item: HTMLElement, sub: HTMLElement) {
    const later = (fn: () => void, ms: number) => {
      clearTimeout(this.timers.get(li));
      this.timers.set(li, setTimeout(fn, ms));
    };
    const towards = (key: string) => {
      const rtl = getComputedStyle(item).direction === "rtl";
      return key === "ArrowLeft" ? (rtl ? 1 : -1) : key === "ArrowRight" ? (rtl ? -1 : 1) : 0;
    };
    li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") later(() => toggleSub(item, true), 120); });
    li.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") later(() => toggleSub(item, false), 220); });
    li.addEventListener("focusout", (e) => {
      if (focusLeft(li, (e as FocusEvent).relatedTarget)) toggleSub(item, false);
    });
    // detail صفر یعنی Enter یا Space؛ آن وقت فوکوس هم به زیرمنو می‌رود
    item.addEventListener("click", (e) => {
      clearTimeout(this.timers.get(li));
      toggleSub(item, true, e.detail === 0);
    });
    item.addEventListener("keydown", (e) => {
      if (towards(e.key) !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      toggleSub(item, true, true);
    });
    sub.addEventListener("keydown", (e) => {
      if (e.key === "Tab") return;
      e.stopPropagation();
      const back = () => {
        toggleSub(item, false);
        item.focus();
      };
      if (towards(e.key) === -1) {
        e.preventDefault();
        back();
      } else this.onKey(e, sub, back);
    });
  }

  private paintCheck(el: HTMLElement) {
    const on = el.dataset.checked === "true";
    el.setAttribute("aria-checked", String(on));
    el.querySelector(".k-menu__check")!.innerHTML = on ? CHECK : "";
  }

  /** لبه‌ای که منو به آن می‌چسبد */
  protected edge() {
    return this.getAttribute("align");
  }
  private decorate() {
    const label = this.getAttribute("label");
    this.menu!.className = cx("k-menu", this.edge() === "end" && "k-menu--end", this.getAttribute("side") === "top" && "k-menu--top", this.menuClass);
    if (label) {
      this.menu!.setAttribute("aria-label", label);
      this.menu!.removeAttribute("aria-labelledby");
    } else {
      this.menu!.setAttribute("aria-labelledby", this.trigger!.id);
      this.menu!.removeAttribute("aria-label");
    }
  }

  /** باز کردن منو و فوکوس روی اولین یا آخرین گزینه */
  show(focus: "first" | "last" = "first") {
    if (!this.isConnected || !this.menu) return;
    this.menu.hidden = false;
    keepInView(this.menu);
    this.trigger!.setAttribute("aria-expanded", "true");
    this.trigger!.setAttribute("aria-controls", this.menu.id);
    const list = items(this.menu);
    (focus === "last" ? list.at(-1) : list[0])?.focus();
    document.addEventListener("pointerdown", this.onOutside);
    addEventListener("scroll", this.onScroll, { capture: true, passive: true });
    addEventListener("resize", this.onScroll);
  }
  private onScroll = () => {
    for (const item of this.menu!.querySelectorAll<HTMLElement>('[aria-haspopup="menu"][aria-expanded="true"]')) placeSubmenu(item, item.nextElementSibling as HTMLElement);
  };

  /** بستن منو؛ با focusTrigger فوکوس به دکمهٔ بازکننده برمی‌گردد */
  close(focusTrigger = true) {
    if (!this.menu || this.menu.hidden) return;
    for (const item of this.menu.querySelectorAll<HTMLElement>('[aria-haspopup="menu"][aria-expanded="true"]')) toggleSub(item, false);
    this.menu.hidden = true;
    this.trigger!.setAttribute("aria-expanded", "false");
    this.trigger!.removeAttribute("aria-controls");
    document.removeEventListener("pointerdown", this.onOutside);
    removeEventListener("scroll", this.onScroll, { capture: true });
    removeEventListener("resize", this.onScroll);
    if (focusTrigger) this.trigger!.focus();
  }

  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.close(false);
  };

  private onKey(e: KeyboardEvent, menu: HTMLElement = this.menu!, back: () => void = () => this.close()) {
    const list = items(menu);
    const i = list.indexOf(document.activeElement as HTMLElement);
    const go = (j: number) => list[(j + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === "Escape") back();
    else if (e.key === "Tab") return this.close(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      // پرش با حرف اول
      const k = e.key.toLowerCase();
      const rest = [...list.slice(i + 1), ...list.slice(0, i + 1)];
      rest.find((el) => el.textContent?.trim().toLowerCase().startsWith(k))?.focus();
    } else return;
    e.preventDefault();
  }
}

/**
 * پنجرهٔ کوچک غیرمدال کنار یک دکمه؛ اولین فرزند دکمهٔ بازکننده است و بقیه محتوای پنجره.
 * فوکوس به اولین عنصر قابل فوکوس داخل آن می‌رود، Esc می‌بندد و فوکوس را به دکمه برمی‌گرداند.
 */
export class KashiPopover extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["heading", "placement", "label", "open", "offset", "modal"];
  private panel: HTMLDivElement | null = null;
  private trigger: HTMLElement | null = null;
  private key = uid("kashi-pop");
  /** مقداری که پیش از ساخته شدن داده شده (Vue و Svelte ویژگی‌ها را پیش از اتصال به صفحه می‌گذارند) */
  private wantOpen = false;
  /** بقیهٔ صفحه را از inert درمی‌آورد (با modal) */
  private release: (() => void) | null = null;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected || this.panel) return;
      this.build();
      if (this.wantOpen || bool(this, "open")) this.show();
    });
  }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
    this.release?.();
    this.release = null;
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.panel || old === next) return;
    if (n === "open") this.open = bool(this, "open");
    else this.decorate();
  }

  get open() {
    return !!this.panel && !this.panel.hidden;
  }
  set open(v: boolean) {
    this.wantOpen = !!v;
    if (v) this.show();
    else this.close(false);
  }

  private build() {
    const [trigger, ...rest] = [...this.childNodes].filter((n) => n.nodeType === 1 || said(n).trim()) as HTMLElement[];
    if (!trigger) return;
    this.classList.add("k-popover-anchor");
    this.trigger = trigger;
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    const panel = document.createElement("div");
    panel.id = `${this.key}-panel`;
    panel.setAttribute("role", "dialog");
    panel.tabIndex = -1;
    panel.hidden = true;
    panel.innerHTML = `<p class="k-popover__title" id="${this.key}-title"></p><div class="k-popover__body"></div>`;
    panel.querySelector(".k-popover__body")!.append(...rest);
    this.append(panel);
    this.panel = panel;
    this.decorate();
    trigger.addEventListener("click", () => (this.open ? this.close(false) : this.show()));
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        this.close(true);
      }
      if (bool(this, "modal")) tabLoop(e, panel);
    });
    panel.addEventListener("focusout", (e) => {
      if (focusLeft(this, (e as FocusEvent).relatedTarget)) this.close(false);
    });
  }

  private decorate() {
    const p = this.panel!;
    const [side, align] = (this.getAttribute("placement") ?? "bottom-start").split("-");
    p.className = ["k-popover", side === "top" && "k-popover--top", align === "end" && "k-popover--end"].filter(Boolean).join(" ");
    if (this.hasAttribute("offset")) p.style.setProperty("--k-popover-offset", `${numAttr(this, "offset", 8)}px`);
    else p.style.removeProperty("--k-popover-offset");
    if (bool(this, "modal")) p.setAttribute("aria-modal", "true");
    else p.removeAttribute("aria-modal");
    const heading = this.getAttribute("heading");
    const title = p.querySelector<HTMLElement>(".k-popover__title")!;
    title.textContent = heading ?? "";
    title.hidden = !heading;
    if (heading) {
      p.setAttribute("aria-labelledby", title.id);
      p.removeAttribute("aria-label");
    } else {
      p.removeAttribute("aria-labelledby");
      p.setAttribute("aria-label", this.getAttribute("label") ?? "");
    }
  }

  show() {
    if (!this.isConnected || !this.panel || this.open) return;
    this.panel.hidden = false;
    keepInView(this.panel);
    this.trigger!.setAttribute("aria-expanded", "true");
    this.trigger!.setAttribute("aria-controls", this.panel.id);
    (this.panel.querySelector<HTMLElement>(`.k-popover__body :is(${FOCUSABLE})`) ?? this.panel).focus();
    if (bool(this, "modal")) this.release = inertOthers(this.panel);
    document.addEventListener("pointerdown", this.onOutside);
    emit(this, "kashi-open", {});
  }

  close(focusTrigger = true) {
    if (!this.panel || this.panel.hidden) return;
    this.panel.hidden = true;
    // دکمه تا وقتی صفحه inert است فوکوس نمی‌گیرد
    this.release?.();
    this.release = null;
    this.trigger!.setAttribute("aria-expanded", "false");
    this.trigger!.removeAttribute("aria-controls");
    document.removeEventListener("pointerdown", this.onOutside);
    if (focusTrigger) this.trigger!.focus();
    emit(this, "kashi-close", {});
  }

  private onOutside = (e: PointerEvent) => {
    const modal = bool(this, "modal");
    if (!(modal ? this.panel! : this).contains(e.target as Node)) this.close(modal);
  };
}

define("kashi-dropdown-menu", KashiDropdownMenu);
define("kashi-popover", KashiPopover);
