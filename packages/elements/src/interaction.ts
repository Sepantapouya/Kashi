import { bool, afterParse, define, emit, esc, fitRow, HTMLBase, keepInView, msg, num, placeTip, unplaceTip, uid, warnIfUnnamed, type TipPlacement, hostClass } from "./base.js";
import { jsonAttr, templateNodes, toList } from "./parts.js";

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([disabled])';

/** کنترل‌های یک نوار، بدون آن‌هایی که داخل منو یا پنجرهٔ باز هستند */
function rovingItems(root: Element, selector = FOCUSABLE): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (el) => !el.closest("[role=menu], [role=dialog], [role=listbox]") && !el.closest("[hidden]") && !el.closest("[role=toolbar]:not([data-expanded]) [data-overflow]") && el.getAttribute("aria-disabled") !== "true",
  );
}
function syncRoving(root: Element, current?: Element | null, selector = FOCUSABLE) {
  const list = rovingItems(root, selector);
  const active = current && list.includes(current as HTMLElement) ? current : (list.find((el) => el.getAttribute("tabindex") === "0") ?? list.find((el) => el.getAttribute("aria-pressed") === "true") ?? list[0]);
  for (const el of list) el.tabIndex = el === active ? 0 : -1;
}
/** کلیدهای جهت در نوار (الگوی roving tabindex)؛ در RTL «راست» یعنی قبلی */
function rovingKey(e: KeyboardEvent, root: HTMLElement, orientation: string, selector = FOCUSABLE, loop = true): boolean {
  const list = rovingItems(root, selector);
  const t = e.target as HTMLElement;
  const i = list.indexOf(t);
  if (i < 0) return false;
  if (((t.tagName === "INPUT" && (t as HTMLInputElement).type !== "checkbox" && (t as HTMLInputElement).type !== "radio") || t.tagName === "TEXTAREA") && /^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return false;
  const rtl = getComputedStyle(root).direction === "rtl";
  let step = 0;
  if (orientation !== "vertical") {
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

// ---------- Toggle ----------

/**
 * دکمهٔ تغییر وضعیت، مثل «پررنگ» در نوار ابزار: با هر کلیک روشن یا خاموش می‌شود و aria-pressed وضعیت را می‌گوید.
 * <kashi-toggle pressed label="پررنگ" icon-only>B</kashi-toggle>؛ رویداد kashi-change با { pressed }.
 */
export class KashiToggle extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["pressed", "size", "variant", "icon-only", "disabled", "label", "value"];
  private btn: HTMLButtonElement | null = null;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected || this.btn) return;
      const b = document.createElement("button");
      b.type = "button";
      b.append(...this.childNodes);
      b.addEventListener("click", () => {
        if (b.disabled) return;
        const group = this.closest("kashi-toggle-group") as KashiToggleGroup | null;
        if (group && this.getAttribute("value") !== null) group.toggleValue(this.getAttribute("value")!);
        else {
          this.pressed = !this.pressed;
          emit(this, "kashi-change", { pressed: this.pressed });
        }
      });
      this.append(b);
      this.btn = b;
      this.decorate();
    });
  }
  attributeChangedCallback() {
    if (this.btn) this.decorate();
  }
  /** گروه اندازه یا غیرفعال بودنش را عوض کرده است */
  refresh() {
    if (this.btn) this.decorate();
  }
  get pressed() {
    return this.hasAttribute("pressed");
  }
  set pressed(v: boolean) {
    this.toggleAttribute("pressed", !!v);
  }
  /** دکمهٔ درونی، برای فوکوس */
  get button() {
    return this.btn;
  }
  private decorate() {
    const b = this.btn!;
    const size = this.getAttribute("size") ?? (this.closest("kashi-toggle-group")?.getAttribute("size") || "md");
    b.className = ["k-toggle", size === "sm" && "k-toggle--sm", this.getAttribute("variant") === "outline" && "k-toggle--outline", this.hasAttribute("icon-only") && "k-toggle--icon"].filter(Boolean).join(" ");
    b.setAttribute("aria-pressed", String(this.pressed));
    b.disabled = this.hasAttribute("disabled") || !!this.closest("kashi-toggle-group[disabled]");
    const label = this.getAttribute("label");
    if (label) b.setAttribute("aria-label", label);
    else b.removeAttribute("aria-label");
    warnIfUnnamed(this, b);
    if (this.getAttribute("value") !== null) b.dataset.value = this.getAttribute("value")!;
  }
}

/**
 * گروه دکمه‌های تغییر وضعیت با role="group": type="single" (حداکثر یکی، مثل چیدمان) یا "multiple" (مثل پررنگ و کج).
 * فرزندان <kashi-toggle value="…">؛ مقدار با value (برای multiple جدا با کاما). فقط یک دکمه در Tab است و کلیدهای جهت بینشان می‌روند.
 * رویداد kashi-change با { value } (رشته یا null در single، آرایه در multiple).
 */
export class KashiToggleGroup extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["type", "value", "label", "variant", "orientation", "size", "required", "disabled"];
  private ready = false;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.ready) {
        this.ready = true;
        this.addEventListener("keydown", (e) => {
          if (!this.parentElement?.closest("kashi-toolbar")) rovingKey(e, this, this.getAttribute("orientation") ?? "horizontal", "button.k-toggle:not([disabled])");
        });
        this.addEventListener("focusin", (e) => {
          if (!this.parentElement?.closest("kashi-toolbar") && (e.target as HTMLElement).matches("button.k-toggle")) syncRoving(this, e.target as Element, "button.k-toggle:not([disabled])");
        });
      }
      this.sync();
    });
  }
  attributeChangedCallback() {
    if (this.ready) this.sync();
  }
  get value(): string[] | string | null {
    const v = (this.getAttribute("value") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    return this.getAttribute("type") === "multiple" ? v : (v[0] ?? null);
  }
  set value(v: string[] | string | null) {
    const list = Array.isArray(v) ? v : v ? [v] : [];
    this.setAttribute("value", list.join(","));
  }
  /** کلیک روی یکی از دکمه‌ها */
  toggleValue(v: string) {
    const cur = (this.getAttribute("value") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    let next: string[];
    if (this.getAttribute("type") === "multiple") next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    else next = cur.includes(v) ? (this.hasAttribute("required") ? cur : []) : [v];
    this.setAttribute("value", next.join(","));
    emit(this, "kashi-change", { value: this.value });
  }
  private sync() {
    this.setAttribute("role", "group");
    const label = this.getAttribute("label");
    if (label) this.setAttribute("aria-label", label);
    else this.removeAttribute("aria-label");
    const vertical = this.getAttribute("orientation") === "vertical";
    if (vertical) this.setAttribute("aria-orientation", "vertical");
    else this.removeAttribute("aria-orientation");
    hostClass(this, ["k-toggle-group", this.getAttribute("variant") === "attached" && "k-toggle-group--attached", vertical && "k-toggle-group--vertical"].filter(Boolean).join(" "));
    const on = (this.getAttribute("value") ?? "").split(",").map((s) => s.trim());
    for (const t of this.querySelectorAll<KashiToggle>("kashi-toggle[value]")) t.pressed = on.includes(t.getAttribute("value")!);
    for (const t of this.querySelectorAll<KashiToggle>("kashi-toggle")) t.refresh?.();
    if (!this.parentElement?.closest("kashi-toolbar")) queueMicrotask(() => syncRoving(this, this.querySelector('button[aria-pressed="true"]'), "button.k-toggle:not([disabled])"));
  }
}

/** requestAnimationFrame با جایگزین برای محیط‌های بی‌رابط (SSR و تست) */
const nextFrame = (f: () => void): number => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(f) : (setTimeout(f, 0) as unknown as number));
const cancelFrame = (id: number) => (typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : clearTimeout(id));

// ---------- Toolbar ----------
const DOTS = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.6"/><circle cx="10" cy="10" r="1.6"/><circle cx="16" cy="10" r="1.6"/></svg>';

/**
 * نوار ابزار با role="toolbar": کل نوار یک توقف Tab است و کلیدهای جهت بین دکمه‌ها، kashi-toggle و فیلدها می‌روند
 * (در RTL «راست» یعنی قبلی؛ Home/End). label نام نوار است. فیلد متنی کلیدهای چپ و راست را برای خودش نگه می‌دارد.
 * گروه: <div class="k-toolbar__group" role="group">، جداکننده: <div class="k-toolbar__separator" role="separator">.
 * با overflow="menu" کنترل‌هایی که جا نمی‌شوند پشت دکمهٔ «بیشتر» می‌روند و با زدنش زیر نوار باز می‌شوند.
 */
export class KashiToolbar extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "orientation", "plain", "overflow"];
  private ready = false;
  private strip: HTMLDivElement | null = null;
  private more: HTMLButtonElement | null = null;
  private ro: ResizeObserver | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.ready) {
        this.ready = true;
        this.addEventListener("keydown", (e) => {
          if (e.defaultPrevented) return;
          if (e.key === "Escape" && this.hasAttribute("data-expanded")) {
            e.preventDefault();
            this.expand(false);
            this.more?.focus();
          } else rovingKey(e, this, this.getAttribute("orientation") ?? "horizontal");
        });
        this.addEventListener("focusin", (e) => {
          const t = e.target as HTMLElement;
          if (!t.closest("[role=menu], [role=dialog], [role=listbox]")) syncRoving(this, t);
        });
      }
      this.sync();
      // دکمه‌های kashi-toggle پس از ارتقا ساخته می‌شوند
      queueMicrotask(() => syncRoving(this));
    });
  }
  disconnectedCallback() {
    this.ro?.disconnect();
    this.ro = null;
    document.removeEventListener("pointerdown", this.onOutside);
  }
  attributeChangedCallback() {
    if (this.ready) this.sync();
  }

  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.expand(false);
  };
  private expand(open: boolean) {
    if (open && !this.isConnected) return;
    // جای نوار در صفحه می‌ماند تا محتوای زیرش نپرد
    if (open) this.style.setProperty("--_bar", `${this.offsetHeight}px`);
    this.toggleAttribute("data-expanded", open);
    this.more?.setAttribute("aria-expanded", String(open));
    if (open) document.addEventListener("pointerdown", this.onOutside);
    else document.removeEventListener("pointerdown", this.onOutside);
    syncRoving(this, document.activeElement);
  }
  private fit() {
    const { strip, more } = this;
    if (!strip || !more) return;
    const s = getComputedStyle(this);
    const room = this.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0);
    more.hidden = false;
    // پیش از چیده شدن صفحه اندازه‌ها صفرند؛ چیزی پنهان نمی‌شود
    const out = room > 0 ? fitRow([...strip.children] as HTMLElement[], room, parseFloat(getComputedStyle(strip).columnGap) || 0, more.offsetWidth) : [];
    more.hidden = !out.length;
    if (!out.length && this.hasAttribute("data-expanded")) this.expand(false);
    syncRoving(this, document.activeElement);
  }
  private collapse(on: boolean) {
    if (on && !this.strip) {
      this.strip = document.createElement("div");
      this.strip.className = "k-toolbar__strip";
      this.strip.append(...this.childNodes);
      this.more = document.createElement("button");
      this.more.type = "button";
      this.more.className = "k-btn k-btn--tertiary k-btn--sm k-btn--icon k-toolbar__more";
      this.more.setAttribute("aria-label", msg().overflow.tools);
      this.more.setAttribute("aria-expanded", "false");
      this.more.innerHTML = DOTS;
      this.more.hidden = true;
      this.more.addEventListener("click", () => this.expand(!this.hasAttribute("data-expanded")));
      this.append(this.strip, this.more);
    } else if (!on && this.strip) {
      this.expand(false);
      for (const el of this.strip.querySelectorAll("[data-overflow]")) el.removeAttribute("data-overflow");
      this.append(...this.strip.childNodes);
      this.strip.remove();
      this.more!.remove();
      this.strip = this.more = null;
      this.ro?.disconnect();
      this.ro = null;
    }
    if (!on) return;
    this.fit();
    if (!this.ro && typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.fit());
      this.ro.observe(this);
      // آیکون و kashi-toggle پس از ساخته شدن پهن‌تر می‌شوند
      for (const k of this.strip!.children) this.ro.observe(k);
    }
  }

  private sync() {
    this.setAttribute("role", "toolbar");
    const label = this.getAttribute("label");
    if (label) this.setAttribute("aria-label", label);
    else this.removeAttribute("aria-label");
    const o = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
    this.setAttribute("aria-orientation", o);
    const collapse = o === "horizontal" && this.getAttribute("overflow") === "menu";
    hostClass(this, ["k-toolbar", o === "vertical" && "k-toolbar--vertical", this.hasAttribute("plain") && "k-toolbar--plain", collapse && "k-toolbar--overflow"].filter(Boolean).join(" "));
    this.collapse(collapse);
    // جداکننده عمود بر جهت نوار است
    for (const sep of this.querySelectorAll(".k-toolbar__separator")) {
      sep.setAttribute("role", "separator");
      sep.setAttribute("aria-orientation", o === "vertical" ? "horizontal" : "vertical");
    }
  }
}

// ---------- Menubar ----------

export interface MenubarItemData {
  label: string;
  value?: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  tone?: "default" | "danger";
  href?: string;
}
export interface MenubarMenuData {
  label: string;
  items: (MenubarItemData | "separator")[];
  disabled?: boolean;
}

/**
 * نوار منو با role="menubar"، مثل «فایل / ویرایش / نما» (الگوی APG). منوها با element.menus یا ویژگی menus (JSON).
 * ← و → بین منوها (در RTL برعکس)، ↓ یا Enter باز می‌کند، ↑ از آخر؛ Esc می‌بندد و فوکوس را به عنوان برمی‌گرداند.
 * رویداد kashi-select با { menu, index, value, item }.
 */
export class KashiMenubar extends HTMLBase {
  static observedAttributes = ["menus", "label"];
  private data: MenubarMenuData[] | null = null;
  private openIndex: number | null = null;
  private active = 0;
  private key = uid("kashi-menubar");
  private built = false;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.built = true;
      this.render();
    });
  }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
  }
  attributeChangedCallback() {
    if (this.built) this.render();
  }
  get menus(): MenubarMenuData[] {
    return this.data ?? jsonAttr<MenubarMenuData[]>(this, "menus", []).filter((m) => m && typeof m === "object").map((m) => (Array.isArray(m.items) ? m : { ...m, items: [] }));
  }
  set menus(v: MenubarMenuData[]) {
    this.data = toList(v);
    if (this.built) this.render();
  }

  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.setOpen(null);
  };
  private triggers = () => [...this.querySelectorAll<HTMLElement>(".k-menubar__trigger")];
  private menuItems = (i: number) => [...(this.querySelector(`#${this.key}-m${i}`)?.querySelectorAll<HTMLElement>("[role^=menuitem]:not([aria-disabled=true])") ?? [])];
  private enabled = () => this.menus.map((m, i) => (m.disabled ? -1 : i)).filter((i) => i >= 0);
  private neighbour(i: number, step: number) {
    const en = this.enabled();
    return en[(en.indexOf(i) + step + en.length) % en.length];
  }
  private hstep(key: string) {
    const rtl = getComputedStyle(this).direction === "rtl";
    return key === "ArrowRight" ? (rtl ? -1 : 1) : key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
  }
  private setOpen(i: number | null, focus: "first" | "last" | null = null) {
    if (i !== null && !this.isConnected) return;
    this.openIndex = i;
    this.querySelectorAll<HTMLElement>("[role=menu]").forEach((m, j) => (m.hidden = j !== i));
    this.triggers().forEach((t, j) => {
      t.setAttribute("aria-expanded", String(j === i));
      if (j === i) t.setAttribute("aria-controls", `${this.key}-m${j}`);
      else t.removeAttribute("aria-controls");
    });
    document.removeEventListener("pointerdown", this.onOutside);
    if (i !== null) {
      document.addEventListener("pointerdown", this.onOutside);
      keepInView(this.querySelectorAll<HTMLElement>("[role=menu]")[i]);
      const list = this.menuItems(i);
      if (focus) (focus === "last" ? list[list.length - 1] : list[0])?.focus();
    }
  }
  private goTo(i: number, keepOpen: boolean) {
    this.active = i;
    this.triggers().forEach((t, j) => (t.tabIndex = j === i ? 0 : -1));
    this.triggers()[i]?.focus();
    this.setOpen(keepOpen ? i : null, keepOpen ? "first" : null);
  }

  private render() {
    const menus = this.menus;
    const label = this.getAttribute("label") ?? "";
    this.innerHTML = `<ul role="menubar" class="k-menubar" aria-label="${esc(label)}">${menus
      .map((m, i) => `<li role="none" class="k-menubar__item"><button type="button" role="menuitem" id="${this.key}-t${i}" class="k-menubar__trigger" aria-haspopup="menu" aria-expanded="false"${m.disabled ? ' aria-disabled="true"' : ""} tabindex="${i === this.active ? 0 : -1}" data-menu="${i}">${esc(m.label)}</button><ul role="menu" id="${this.key}-m${i}" aria-labelledby="${this.key}-t${i}" class="k-menu" hidden>${m.items
        .map((it, j) => {
          if (it === "separator") return `<li role="separator" class="k-menu__separator"></li>`;
          const cls = `k-menu__item${it.tone === "danger" ? " k-menu__item--danger" : ""}`;
          const inner = `${it.checked !== undefined ? `<span class="k-menu__check" aria-hidden="true">${it.checked ? '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 10.5 3.2 3L15 7"/></svg>' : ""}</span>` : ""}<span>${esc(it.label)}</span>${it.shortcut ? `<span class="k-menu__shortcut" aria-hidden="true">${esc(it.shortcut)}</span>` : ""}`;
          if (it.href && !it.disabled) return `<li role="none"><a role="menuitem" tabindex="-1" class="${cls}" href="${esc(it.href)}">${inner}</a></li>`;
          return `<li role="none"><button type="button" role="${it.checked === undefined ? "menuitem" : "menuitemcheckbox"}"${it.checked !== undefined ? ` aria-checked="${it.checked}"` : ""}${it.disabled ? ' aria-disabled="true"' : ""}${it.shortcut ? ` aria-keyshortcuts="${esc(it.shortcut.replace(/\s/g, ""))}"` : ""} tabindex="-1" class="${cls}" data-item="${i}-${j}">${inner}</button></li>`;
        })
        .join("")}</ul></li>`)
      .join("")}</ul>`;
    this.openIndex = null;

    this.triggers().forEach((t, i) => {
      t.addEventListener("click", () => {
        if (menus[i].disabled) return;
        this.active = i;
        this.setOpen(this.openIndex === i ? null : i);
      });
      t.addEventListener("pointerenter", () => {
        if (this.openIndex !== null && this.openIndex !== i && !menus[i].disabled) {
          this.active = i;
          this.setOpen(i);
        }
      });
      t.addEventListener("keydown", (e) => {
        const step = this.hstep(e.key);
        const en = this.enabled();
        if (step) this.goTo(this.neighbour(i, step), this.openIndex !== null);
        else if (e.key === "Home") this.goTo(en[0], false);
        else if (e.key === "End") this.goTo(en[en.length - 1], false);
        else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") this.setOpen(i, "first");
        else if (e.key === "ArrowUp") this.setOpen(i, "last");
        else if (e.key === "Escape") this.setOpen(null);
        else return;
        e.preventDefault();
      });
    });
    this.querySelectorAll<HTMLElement>("[role=menu]").forEach((menu, i) => {
      menu.addEventListener("keydown", (e) => {
        const list = this.menuItems(i);
        const at = list.indexOf(document.activeElement as HTMLElement);
        const step = this.hstep(e.key);
        if (e.key === "ArrowDown") list[(at + 1) % list.length]?.focus();
        else if (e.key === "ArrowUp") list[(at - 1 + list.length) % list.length]?.focus();
        else if (e.key === "Home") list[0]?.focus();
        else if (e.key === "End") list[list.length - 1]?.focus();
        else if (step) this.goTo(this.neighbour(i, step), true);
        else if (e.key === "Escape") this.goTo(i, false);
        else if (e.key === "Tab") {
          this.setOpen(null);
          return;
        } else if (e.key.length === 1 && /\S/.test(e.key)) {
          const k = e.key.toLowerCase();
          [...list.slice(at + 1), ...list.slice(0, at + 1)].find((el) => el.textContent?.trim().toLowerCase().startsWith(k))?.focus();
        } else return;
        e.preventDefault();
        e.stopPropagation();
      });
      menu.addEventListener("click", (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>("[data-item]");
        const a = (e.target as HTMLElement).closest("a[role=menuitem]");
        if (a) return this.setOpen(null);
        if (!b || b.getAttribute("aria-disabled") === "true") return;
        const [mi, ii] = b.dataset.item!.split("-").map(Number);
        const item = menus[mi].items[ii] as MenubarItemData;
        emit(this, "kashi-select", { menu: mi, index: ii, value: item.value ?? item.label, item });
        if (item.checked === undefined) this.goTo(mi, false);
      });
    });
  }
}

// ---------- HoverCard ----------

/**
 * کارت پیش‌نمایش با نگه داشتن ماوس یا فوکوس روی یک پیوند یا نام کاربر. اولین فرزند عنصر باز کننده است
 * و <div slot="card"> (یا <template>) محتوای کارت. با تأخیر open-delay (پیش‌فرض ۵۰۰) باز می‌شود، تا رفتن ماوس روی کارت
 * باز می‌ماند و Esc می‌بندد. رویداد kashi-toggle با { open }.
 */
export class KashiHoverCard extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["placement", "open-delay", "close-delay", "disabled", "label"];
  private card: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private tapped = false;
  private key = uid("kashi-hovercard");

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected || this.card) return;
      this.classList.add("k-hovercard-anchor");
      const src = this.querySelector<HTMLElement>(':scope > [slot="card"], :scope > template');
      const card = document.createElement("div");
      card.className = "k-hovercard";
      card.id = this.key;
      card.setAttribute("role", "group");
      card.setAttribute("popover", "manual");
      card.hidden = true;
      if (src?.tagName === "TEMPLATE") card.append(...[...templateNodes(src).childNodes].map((n) => n.cloneNode(true)));
      else if (src) card.append(...src.childNodes);
      src?.remove();
      this.append(card);
      this.card = card;
      this.decorate();
      this.addEventListener("mouseenter", () => this.show(Number(this.getAttribute("open-delay") ?? 500)));
      this.addEventListener("mouseleave", () => this.hide());
      this.addEventListener("focusin", () => this.show(0));
      this.addEventListener("focusout", (e) => {
        if (!this.contains(e.relatedTarget as Node | null)) this.hide();
      });
      // تپ اول روی صفحه لمسی کارت را باز می کند و تپ دوم رفتار خود پیوند را انجام می دهد
      this.addEventListener("click", (e) => {
        if (this.hasAttribute("disabled") || !matchMedia("(hover: none)").matches || !card.hidden || card.contains(e.target as Node)) return;
        if (this.tapped) {
          this.tapped = false;
          return;
        }
        this.tapped = true;
        e.preventDefault();
        this.show(0);
      });
      document.addEventListener("pointerdown", this.onOutside);
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
    document.removeEventListener("pointerdown", this.onOutside);
    this.close();
  }
  private onOutside = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || this.contains(e.target as Node)) return;
    this.tapped = false;
    this.close();
  };
  attributeChangedCallback() {
    if (this.card) this.decorate();
  }
  private decorate() {
    const label = this.getAttribute("label");
    if (label) this.card!.setAttribute("aria-label", label);
    else this.card!.removeAttribute("aria-label");
  }
  private show(wait: number) {
    if (this.hasAttribute("disabled")) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.open(), wait);
  }
  private hide() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.close(), Number(this.getAttribute("close-delay") ?? 300));
  }
  private target = () => (this.firstElementChild !== this.card ? (this.firstElementChild as HTMLElement) : this);
  private place = () => placeTip(this.target(), this.card!, (this.getAttribute("placement") as TipPlacement) || "bottom");
  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      clearTimeout(this.timer);
      this.close();
    }
  };
  private open() {
    const c = this.card;
    if (!c || !c.hidden) return;
    this.tapped = false;
    c.hidden = false;
    const t = this.target();
    if (t !== this) t.setAttribute("aria-describedby", [t.getAttribute("aria-describedby"), this.key].filter(Boolean).join(" "));
    this.place();
    emit(this, "kashi-toggle", { open: true });
    document.addEventListener("keydown", this.onKey);
    addEventListener("scroll", this.place, { capture: true, passive: true });
    addEventListener("resize", this.place);
  }
  private close() {
    const c = this.card;
    if (!c || c.hidden) return;
    c.hidden = true;
    unplaceTip(c);
    const t = this.target();
    const rest = (t.getAttribute("aria-describedby") ?? "").split(" ").filter((x) => x && x !== this.key).join(" ");
    if (rest) t.setAttribute("aria-describedby", rest);
    else t.removeAttribute("aria-describedby");
    emit(this, "kashi-toggle", { open: false });
    document.removeEventListener("keydown", this.onKey);
    removeEventListener("scroll", this.place, { capture: true });
    removeEventListener("resize", this.place);
  }
}

// ---------- Result ----------

const RESULT_ICON: Record<string, string> = {
  success: '<path d="m6 12.5 4 4L18 8"/>',
  "payment-success": '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/><path d="m9.5 14.5 1.8 1.6 3.4-3.4"/>',
  error: '<path d="M7 7l10 10M17 7 7 17"/>',
  "payment-failed": '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/><path d="m10 13 4 4m0-4-4 4"/>',
  info: '<path d="M12 11v6"/><path d="M12 7.5v.01"/>',
  warning: '<path d="M12 7v6"/><path d="M12 16.5v.01"/>',
};
const RESULT_KEY = { success: "success", error: "error", info: "info", warning: "warning", "payment-success": "paymentSuccess", "payment-failed": "paymentFailed", "404": "notFound", "403": "forbidden", "500": "serverError" } as const;

/**
 * صفحهٔ نتیجه: «پرداخت موفق» پس از بازگشت از درگاه، «پرداخت ناموفق»، ۴۰۴، ۴۰۳، ۵۰۰، موفق، خطا، هشدار و اطلاع.
 * status لازم است؛ heading و description متن پیش‌فرض را عوض می‌کنند (description="" یعنی بدون توضیح).
 * فرزندان با slot="details"، slot="actions" و slot="extra" جای خود می‌نشینند. پیام با role=status (یا alert برای خطا) اعلام می‌شود.
 */
export class KashiResult extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["status", "heading", "description", "heading-level", "size", "card"];
  private slots: Record<string, Node[]> | null = null;
  private built = false;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.slots) {
        this.slots = { details: [], actions: [], extra: [] };
        for (const el of [...this.querySelectorAll<HTMLElement>(":scope > [slot]")]) {
          const s = el.getAttribute("slot")!;
          if (s in this.slots) {
            el.removeAttribute("slot");
            this.slots[s].push(el);
          }
        }
      }
      this.built = true;
      this.render();
    });
  }
  attributeChangedCallback() {
    if (this.built) this.render();
  }
  private render() {
    const status = (this.getAttribute("status") ?? "info") as keyof typeof RESULT_KEY;
    const R = msg().result;
    const [defTitle, defDesc] = R[RESULT_KEY[status] ?? "info"];
    const code = status === "404" || status === "403" || status === "500" ? status : null;
    const level = Math.min(4, Math.max(1, Number(this.getAttribute("heading-level")) || 2));
    const title = this.getAttribute("heading") ?? defTitle;
    const desc = this.hasAttribute("description") ? this.getAttribute("description") : defDesc;
    const bad = status === "error" || status === "payment-failed" || status === "500";
    const icon = code
      ? `<p class="k-result__code" aria-hidden="true">${esc(num(this, code))}</p>`
      : `<div class="k-result__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${RESULT_ICON[status] ?? RESULT_ICON.info}</svg></div>`;
    this.innerHTML = `<section class="k-result${this.getAttribute("size") === "sm" ? " k-result--sm" : ""}${this.hasAttribute("card") ? " k-result--card" : ""}" data-status="${esc(status)}">${icon}<div role="${bad ? "alert" : "status"}" style="display:contents"><h${level} class="k-result__title">${code ? `<span class="k-sr-only">${esc(R.code(num(this, code)))}: </span>` : ""}${esc(title)}</h${level}>${desc ? `<p class="k-result__description">${esc(desc)}</p>` : ""}</div></section>`;
    const sec = this.firstElementChild!;
    for (const s of ["details", "actions", "extra"] as const) {
      if (!this.slots![s].length) continue;
      const box = document.createElement("div");
      box.className = `k-result__${s}`;
      box.append(...this.slots![s]);
      sec.append(box);
    }
  }
}

// ---------- Table of contents ----------

const slugify = (s: string) => s.trim().toLowerCase().replace(/[\s‌]+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "") || "section";

/** متن سرتیتر بدون بخش‌های تزئینی (شماره، نشانهٔ پیوند) که از صفحه‌خوان هم پنهان‌اند */
const headingText = (h: Element) => {
  const c = h.cloneNode(true) as Element;
  c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
  return c.textContent?.trim() ?? "";
};

/**
 * فهرست مطالب با دنبال کردن اسکرول: پیوندهای واقعی به headingهای container (پیش‌فرض main، با headings="h2, h3").
 * اگر بخش‌ها داخل جعبهٔ اسکرول‌شونده‌اند، scroll-root را selector آن بدهید
 * یا element.items = [{ id, label, level }]. بخش دیده‌شده aria-current="location" می‌گیرد؛ offset ارتفاع سرتیتر ثابت است.
 * پرش نرم است مگر کاربر حرکت را کم کرده باشد. رویداد kashi-change با { id } وقتی بخش فعال عوض می‌شود.
 */
export class KashiToc extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["container", "headings", "heading", "offset", "scroll-root", "sticky", "plain"];
  private list: { id: string; label: string; level: number }[] | null = null;
  private given = false;
  private active: string | null = null;
  private frame = 0;
  private built = false;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.built = true;
      if (!this.given) this.scan();
      this.render();
      addEventListener("scroll", this.update, { passive: true, capture: true });
      addEventListener("resize", this.update);
      this.update();
    });
  }
  disconnectedCallback() {
    cancelFrame(this.frame);
    removeEventListener("scroll", this.update, { capture: true });
    removeEventListener("resize", this.update);
  }
  attributeChangedCallback(name: string) {
    if (!this.built) return;
    if ((name === "container" || name === "headings") && !this.given) this.scan();
    this.render();
  }
  get items() {
    return this.list ?? [];
  }
  set items(v: { id: string; label: string; level?: number }[]) {
    this.given = true;
    this.list = toList<{ id: string; label: string; level?: number }>(v).map((x) => ({ ...x, level: x.level ?? 1 }));
    if (this.built) this.render();
  }
  private scan() {
    const sel = this.getAttribute("container");
    const valid = (s: string | null) => {
      try {
        return s ? (document.createDocumentFragment().querySelector(s), s) : null;
      } catch {
        console.warn(`[kashi] kashi-toc: سلکتور «${s}» معتبر نیست`);
        return null;
      }
    };
    const inside = valid(sel);
    const root = (inside ? document.querySelector(inside) : null) ?? document.querySelector("main") ?? document.body;
    const hs = valid(this.getAttribute("headings")) ?? "h2, h3";
    const base = Number(hs.trim()[1] ?? 2);
    this.list = [...root.querySelectorAll<HTMLElement>(hs)]
      .filter((h) => !h.closest("[data-toc-skip]") && !this.contains(h))
      .map((h) => {
        if (!h.id) {
          let id = slugify(h.textContent ?? "");
          for (let i = 2; document.getElementById(id); i++) id = `${slugify(h.textContent ?? "")}-${i}`;
          h.id = id;
        }
        return { id: h.id, label: headingText(h), level: Math.min(3, Math.max(1, Number(h.tagName[1]) - base + 1)) };
      });
  }
  private gap = () => Number(this.getAttribute("offset")) || 0;
  private box = () => (this.getAttribute("scroll-root") ? document.querySelector<HTMLElement>(this.getAttribute("scroll-root")!) : null);
  private render() {
    const list = this.list ?? [];
    const T = msg().toc;
    const heading = this.getAttribute("heading") ?? T.label;
    if (!list.length) {
      this.innerHTML = "";
      return;
    }
    const sticky = bool(this, "sticky");
    this.innerHTML = `<nav class="k-toc${sticky ? " k-toc--sticky" : ""}${this.hasAttribute("plain") ? " k-toc--plain" : ""}" aria-label="${esc(heading || T.label)}"${sticky && this.gap() ? ` style="--k-toc-top:${this.gap() + 16}px"` : ""}>${heading ? `<p class="k-toc__title" aria-hidden="true">${esc(heading)}</p>` : ""}<ul class="k-toc__list">${list
      .map((it) => `<li><a href="#${esc(it.id)}" class="k-toc__link" data-level="${it.level}"${it.id === this.active ? ' aria-current="location"' : ""}>${esc(it.label)}</a></li>`)
      .join("")}</ul></nav>`;
    this.querySelectorAll<HTMLAnchorElement>(".k-toc__link").forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = decodeURIComponent(a.hash.slice(1));
        const el = document.getElementById(id);
        if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        const b = this.box();
        if (b) b.scrollTo({ top: el.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - this.gap(), behavior: reduce ? "auto" : "smooth" });
        else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - this.gap(), behavior: reduce ? "auto" : "smooth" });
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
        history.replaceState(null, "", `#${id}`);
        this.setActive(id);
      }),
    );
  }
  private setActive(id: string | null) {
    if (id === this.active) return;
    this.active = id;
    this.querySelectorAll<HTMLAnchorElement>(".k-toc__link").forEach((a) => {
      if (decodeURIComponent(a.hash.slice(1)) === id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    emit(this, "kashi-change", { id });
  }
  private update = () => {
    cancelFrame(this.frame);
    this.frame = nextFrame(() => {
      const list = this.list ?? [];
      if (!list.length) return;
      const b = this.box();
      const line = (b ? b.getBoundingClientRect().top : 0) + this.gap() + 8;
      let cur: string | null = null;
      for (const it of list) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top - line <= 0) cur = it.id;
      }
      const atEnd = b ? b.scrollTop + b.clientHeight >= b.scrollHeight - 2 : innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd && (b ? b.scrollTop > 0 : window.scrollY > 0)) cur = list[list.length - 1].id;
      this.setActive(cur ?? list[0].id);
    });
  };
}

define("kashi-toggle", KashiToggle);
define("kashi-toggle-group", KashiToggleGroup);
define("kashi-toolbar", KashiToolbar, "block");
define("kashi-menubar", KashiMenubar, "block");
define("kashi-hover-card", KashiHoverCard);
define("kashi-result", KashiResult, "block");
define("kashi-toc", KashiToc, "block");
