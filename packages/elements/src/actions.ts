// دکمهٔ دوبخشی، دکمهٔ شناور، پیوند و برچسب با توضیح
import { afterParse, bool, define, emit, esc, HTMLBase, ICONS, msg, svg, hostClass } from "./base.js";
import { cx, takeSlot } from "./parts.js";
import { KashiDropdownMenu } from "./menu.js";

const PLUS = svg('<path d="M10 4v12M4 10h12"/>', 1.9);
const DOWN = svg('<path d="m5 8 5 5 5-5"/>', 1.8);

// ---------- دکمهٔ دوبخشی ----------
/**
 * کار اصلی با یک کلیک (label) و حالت‌های دیگرش در منو؛ فرزندان همان گزینه‌های kashi-dropdown-menu هستند.
 * کار اصلی رویداد kashi-action می‌فرستد و گزینه‌ها kashi-select. <svg slot="icon"> آیکون کار اصلی است.
 */
export class KashiSplitButton extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "menu-label", "variant", "size", "disabled", "loading", "block", "side", "type"];
  private main: HTMLButtonElement | null = null;
  private more!: HTMLButtonElement;
  private menu!: HTMLElement;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.main) this.build();
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.main && old !== next) this.update();
  }
  private build() {
    const icon = takeSlot(this, "icon");
    const main = document.createElement("button");
    main.append(...icon, document.createElement("span"));
    main.addEventListener("click", (e) => {
      // در حال بارگذاری نه رویداد می‌فرستد و نه فرم را
      if (bool(this, "loading")) { e.preventDefault(); return; }
      emit(this, "kashi-action", { value: this.getAttribute("label") ?? "" });
    });
    this.more = document.createElement("button");
    this.more.type = "button";
    this.more.innerHTML = DOWN;
    this.menu = document.createElement("kashi-dropdown-menu");
    this.menu.setAttribute("align", "end");
    this.menu.append(this.more, ...this.children);
    this.main = main;
    this.replaceChildren(main, this.menu);
  }
  private update() {
    const main = this.main!;
    const size = this.getAttribute("size") ?? "md";
    const loading = bool(this, "loading");
    const disabled = bool(this, "disabled");
    const cls = cx("k-btn", `k-btn--${this.getAttribute("variant") ?? "primary"}`, size !== "md" && `k-btn--${size}`);
    this.setAttribute("role", "group");
    hostClass(this, cx("k-split", bool(this, "block") && "k-split--block"));
    main.className = cls;
    main.type = this.getAttribute("type") === "submit" ? "submit" : "button";
    main.disabled = disabled;
    main.querySelector(":scope > span:not([data-kashi-loading])")!.textContent = this.getAttribute("label") ?? "";
    // همان الگوی kashi-button: فوکوس می‌ماند، کلیک نمی‌گیرد و صفحه‌خوان «در حال بارگذاری» می‌شنود
    if (loading) main.setAttribute("aria-disabled", "true");
    else main.removeAttribute("aria-disabled");
    const status = main.querySelector(":scope > [data-kashi-loading]");
    if (loading && !status) main.insertAdjacentHTML("beforeend", `<span class="k-sr-only" role="status" data-kashi-loading>${esc(msg().common.loading)}</span>`);
    else if (!loading) status?.remove();
    if (loading) main.setAttribute("aria-busy", "true");
    else main.removeAttribute("aria-busy");
    this.more.className = `${cls} k-btn--icon`;
    this.more.disabled = disabled || loading;
    const name = this.getAttribute("menu-label") ?? msg().splitButton.more;
    this.more.setAttribute("aria-label", name);
    this.menu.setAttribute("label", name);
    this.menu.setAttribute("side", this.getAttribute("side") ?? "bottom");
  }
}

// ---------- دکمهٔ شناور ----------
/** کلاس و نام دکمهٔ شناور از روی ویژگی‌های عنصر */
function paintFab(host: Element, el: HTMLElement) {
  const variant = host.getAttribute("variant") ?? "primary", size = host.getAttribute("size") ?? "md", fixed = host.getAttribute("fixed");
  const label = host.getAttribute("label") ?? "", extended = bool(host, "extended");
  el.className = cx("k-fab", variant !== "primary" && `k-fab--${variant}`, size !== "md" && `k-fab--${size}`, extended && "k-fab--extended", fixed !== null && "k-fab--fixed", fixed === "start" && "k-fab--start");
  let text = el.querySelector<HTMLElement>(":scope > .k-fab__label");
  if (!extended) {
    text?.remove();
    el.setAttribute("aria-label", label);
    return;
  }
  if (!text) {
    text = document.createElement("span");
    text.className = "k-fab__label";
    el.append(text);
  }
  text.textContent = label;
  el.removeAttribute("aria-label");
}

/** مهم‌ترین کار صفحه در گوشی: label نام کار است و با extended کنار آیکون دیده می‌شود. آیکون فرزند عنصر است (پیش‌فرض «+»). */
export class KashiFab extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["label", "extended", "variant", "size", "fixed", "href", "disabled"];
  private el: HTMLElement | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.el && old !== next) this.update();
  }
  focus(options?: FocusOptions) {
    this.el?.focus(options);
  }
  private update() {
    const href = this.getAttribute("href"), disabled = bool(this, "disabled");
    const tag = href && !disabled ? "A" : "BUTTON";
    if (this.el?.tagName !== tag) {
      const el = document.createElement(tag);
      const icon = this.el ? [...this.el.children].filter((c) => !c.classList.contains("k-fab__label")) : [...this.children];
      if (icon.length) el.append(...icon);
      else el.innerHTML = PLUS;
      this.el = el;
      this.replaceChildren(el);
    }
    const el = this.el!;
    if (tag === "A") el.setAttribute("href", href!);
    else {
      (el as HTMLButtonElement).type = "button";
      (el as HTMLButtonElement).disabled = disabled;
    }
    paintFab(this, el);
  }
}

/** دکمهٔ شناوری که چند کار را بالای خودش باز می‌کند؛ فرزندان گزینه‌های منو هستند و <svg slot="icon"> آیکون دکمه است. رویداد kashi-select. */
export class KashiFabMenu extends KashiDropdownMenu {
  static slotted = true;
  static observedAttributes = ["label", "extended", "variant", "size", "fixed", "align"];
  protected menuClass = "k-menu--top k-fab-menu";
  protected edge() {
    return this.getAttribute("align") ?? (this.getAttribute("fixed") === "start" ? "start" : "end");
  }
  protected build() {
    const fab = document.createElement("button");
    fab.type = "button";
    fab.dataset.rotate = "";
    const icon = takeSlot(this, "icon");
    if (icon.length) fab.append(...icon);
    else fab.innerHTML = PLUS;
    this.prepend(fab);
    paintFab(this, fab);
    super.build();
  }
  attributeChangedCallback() {
    if (this.trigger) paintFab(this, this.trigger);
    super.attributeChangedCallback();
  }
}

// ---------- پیوند ----------
/** پیوند با سبک کاشی: variant برابر inline، subtle یا standalone؛ external صفحهٔ تازه باز می‌کند و به صفحه‌خوان خبر می‌دهد. */
export class KashiLink extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["href", "variant", "size", "external", "disabled", "target", "rel", "download"];
  private a: HTMLAnchorElement | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.a) {
        this.a = document.createElement("a");
        this.a.append(...this.childNodes);
        this.append(this.a);
      }
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.a && old !== next) this.update();
  }
  private update() {
    const a = this.a!;
    const variant = this.getAttribute("variant") ?? "inline", size = this.getAttribute("size");
    const external = bool(this, "external"), disabled = bool(this, "disabled");
    const set = (n: string, v: string | null) => (v === null ? a.removeAttribute(n) : a.setAttribute(n, v));
    a.className = cx("k-link", variant !== "inline" && `k-link--${variant}`, size && `k-link--${size}`);
    set("href", disabled ? null : this.getAttribute("href"));
    set("role", disabled ? "link" : null);
    set("aria-disabled", disabled ? "true" : null);
    set("target", this.getAttribute("target") ?? (external ? "_blank" : null));
    set("rel", this.getAttribute("rel") ?? (external ? "noopener noreferrer" : null));
    set("download", this.getAttribute("download"));
    a.querySelectorAll(":scope > [data-external]").forEach((x) => x.remove());
    if (external) {
      a.insertAdjacentHTML("beforeend", `${svg('<path d="M11 4h5v5M16 4l-7.5 7.5M8 5H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3"/>', 1.8, true).replace("<svg", "<svg data-external")}<span class="k-sr-only" data-external> (${esc(msg().link.newTab)})</span>`);
    }
  }
}

// ---------- برچسب با توضیح ----------
/** برچسب فیلد (label و for) با دکمهٔ «i»؛ فرزندان توضیحی‌اند که با کلیک باز می‌شود و می‌تواند پیوند داشته باشد. */
export class KashiInfoLabel extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["label", "for", "required", "placement", "info-label"];
  private text: HTMLElement | null = null;
  private pop!: HTMLElement;
  private btn!: HTMLButtonElement;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.pop) {
        this.btn = document.createElement("button");
        this.btn.type = "button";
        this.btn.className = "k-info-label__button";
        this.btn.innerHTML = ICONS.info;
        this.pop = document.createElement("kashi-popover");
        this.pop.append(this.btn, ...this.childNodes);
        this.replaceChildren(this.pop);
      }
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.pop && old !== next) this.update();
  }
  private update() {
    const label = this.getAttribute("label") ?? "", target = this.getAttribute("for");
    const name = this.getAttribute("info-label") ?? (label ? msg().infoLabel.about(label) : msg().infoLabel.more);
    this.classList.add("k-info-label");
    this.text?.remove();
    this.text = document.createElement(target ? "label" : "span");
    this.text.className = "k-label";
    if (target) this.text.setAttribute("for", target);
    this.text.innerHTML = `${esc(label)}${bool(this, "required") ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}`;
    this.prepend(this.text);
    this.btn.setAttribute("aria-label", name);
    this.pop.setAttribute("label", name);
    this.pop.setAttribute("placement", this.getAttribute("placement") ?? "bottom-start");
  }
}

define("kashi-split-button", KashiSplitButton);
define("kashi-fab", KashiFab);
define("kashi-fab-menu", KashiFabMenu);
define("kashi-link", KashiLink);
define("kashi-info-label", KashiInfoLabel);
