// دکمه، گروه دکمه، کنترل تکه‌ای، مسیر صفحه و آکاردئون.
import { afterParse, bool, define, emit, esc, HTMLBase, msg, uid, warnIfUnnamed, radioArrows } from "./base.js";
import { cx } from "./parts.js";

// ---------- دکمه ----------
/** ویژگی‌هایی که مستقیم روی <button> یا <a> داخلی می‌روند */
const PASS = ["name", "value", "form", "target", "rel", "download", "aria-controls", "aria-expanded", "aria-haspopup", "aria-pressed", "aria-describedby", "title"];

/**
 * دکمهٔ کاشی: variant، size، shape، block، icon-only و loading (فوکوس می‌ماند ولی کلیک نمی‌گیرد).
 * یک <button> واقعی داخل عنصر است، پس type="submit" فرم را ارسال می‌کند؛ با href به <a> تبدیل می‌شود.
 */
export class KashiButton extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["variant", "size", "shape", "loading", "loading-label", "block", "icon-only", "disabled", "type", "href", "label", ...PASS];
  private el: HTMLElement | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.ensure();
      this.update();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (!this.el || old === next) return;
    this.ensure();
    this.update();
  }
  /** خود <button> یا <a> داخلی */
  get control() {
    return this.el;
  }
  focus(options?: FocusOptions) {
    this.el?.focus(options);
  }
  click() {
    this.el?.click();
  }

  private ensure() {
    const tag = this.hasAttribute("href") ? "A" : "BUTTON";
    if (this.el?.tagName === tag) return;
    const el = document.createElement(tag);
    el.append(...(this.el ? this.el.childNodes : this.childNodes));
    this.el?.remove();
    this.el = el;
    this.append(el);
    el.addEventListener("click", (e) => {
      if (el.getAttribute("aria-disabled") === "true") {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    });
  }

  private update() {
    const el = this.el!;
    const variant = this.getAttribute("variant") ?? "secondary";
    const size = this.getAttribute("size") ?? "md";
    const shape = this.getAttribute("shape") ?? "default";
    const loading = bool(this, "loading");
    const disabled = bool(this, "disabled");
    const native = el.tagName === "BUTTON";
    const inactive = loading || (!native && disabled);
    el.className = cx("k-btn", `k-btn--${variant}`, size !== "md" && `k-btn--${size}`, shape !== "default" && `k-btn--${shape}`, bool(this, "block") && "k-btn--block", bool(this, "icon-only") && "k-btn--icon");
    el.dataset.variant = variant;
    el.dataset.size = size;
    if (native) {
      const b = el as HTMLButtonElement;
      b.type = (this.getAttribute("type") as "submit" | "reset" | "button") ?? "button";
      b.disabled = disabled;
    } else {
      const href = this.getAttribute("href");
      if (href && !inactive) el.setAttribute("href", href);
      else el.removeAttribute("href");
    }
    for (const a of PASS) {
      const v = this.getAttribute(a);
      if (v === null) el.removeAttribute(a);
      else el.setAttribute(a, v);
    }
    const label = this.getAttribute("label");
    if (label) el.setAttribute("aria-label", label);
    else el.removeAttribute("aria-label");
    if (inactive) el.setAttribute("aria-disabled", "true");
    else el.removeAttribute("aria-disabled");
    if (loading) el.setAttribute("aria-busy", "true");
    else el.removeAttribute("aria-busy");
    const status = el.querySelector(":scope > [data-kashi-loading]");
    if (loading && !status) el.insertAdjacentHTML("beforeend", `<span class="k-sr-only" role="status" data-kashi-loading>${esc(this.getAttribute("loading-label") ?? msg().common.loading)}</span>`);
    else if (!loading) status?.remove();
    if (!loading) warnIfUnnamed(this, el);
  }
}

// ---------- گروه دکمه ----------
/**
 * دکمه‌های چسبیده به هم؛ فرزندان <button class="k-btn"> بومی‌اند. label نام گروه برای صفحه‌خوان.
 * با toggle="single" یا "multiple" دکمه‌ها aria-pressed می‌گیرند و kashi-change مقدار data-value دکمه‌های فشرده را می‌دهد.
 */
export class KashiButtonGroup extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "toggle"];
  private box: HTMLDivElement | null = null;
  /** مقداری که پیش از ساخته شدن داده شده (Vue و Svelte ویژگی‌ها را پیش از اتصال به صفحه می‌گذارند) */
  private pending: string[] | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) {
        this.box = document.createElement("div");
        this.box.setAttribute("role", "group");
        this.box.className = "k-btn-group";
        this.box.append(...this.childNodes);
        this.append(this.box);
        this.box.addEventListener("click", (e) => this.onClick(e));
        if (this.pending) this.press(this.pending);
      }
      this.update();
    });
  }
  attributeChangedCallback() {
    if (this.box) this.update();
  }
  private get buttons() {
    return [...this.box!.querySelectorAll<HTMLButtonElement>(":scope > .k-btn")];
  }
  /** data-value دکمه‌های فشرده؛ در حالت single یک رشته */
  get value(): string | string[] {
    const on = this.box ? this.buttons.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.value ?? b.textContent?.trim() ?? "") : [];
    return this.getAttribute("toggle") === "multiple" ? on : (on[0] ?? "");
  }
  set value(v: string | string[]) {
    this.pending = Array.isArray(v) ? v : [v];
    if (this.box) this.press(this.pending);
  }
  private press(list: string[]) {
    this.buttons.forEach((b) => b.setAttribute("aria-pressed", String(list.includes(b.dataset.value ?? b.textContent?.trim() ?? ""))));
  }
  private update() {
    const label = this.getAttribute("label");
    if (label) this.box!.setAttribute("aria-label", label);
    else this.box!.removeAttribute("aria-label");
    if (this.getAttribute("toggle")) for (const b of this.buttons) if (!b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", "false");
    if (!this.getAttribute("toggle")) for (const b of this.buttons) b.removeAttribute("aria-pressed");
  }
  private onClick(e: Event) {
    const mode = this.getAttribute("toggle");
    const b = (e.target as Element).closest<HTMLButtonElement>(".k-btn");
    if (!mode || !b || b.parentElement !== this.box || b.disabled) return;
    const on = b.getAttribute("aria-pressed") === "true";
    if (mode === "single") for (const x of this.buttons) x.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-pressed", String(!on));
    emit(this, "kashi-change", { value: this.value });
  }
}

// ---------- کنترل تکه‌ای ----------
/**
 * انتخاب یکی از چند گزینهٔ کوتاه روی رادیوهای بومی (پیمایش با کلیدهای جهت)؛ گزینه‌ها از فرزندان <option>.
 * value، name (برای فرم)، size="sm"، block، disabled و readonly. دستگیرهٔ انتخاب با تغییر گزینه می‌لغزد.
 */
export class KashiSegmentedControl extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["value", "name", "size", "block", "disabled", "readonly", "label", "aria-label", "variant", "multiple"];
  private box: HTMLDivElement | null = null;
  /** مقدارهای انتخاب‌شده؛ بدون multiple همیشه یکی */
  private current: string[] = [];
  private ro: ResizeObserver | null = null;
  private key = uid("kashi-seg");
  private initial = "";
  /** مقدار آغازین بدون ویژگی value */
  startValue() {
    return this.initial;
  }
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) this.build();
      this.update();
      if (typeof ResizeObserver !== "undefined" && !this.ro) {
        this.ro = new ResizeObserver(() => this.measure());
        this.ro.observe(this.box!);
      }
    });
  }
  disconnectedCallback() {
    this.ro?.disconnect();
    this.ro = null;
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.box || old === next) return;
    if (n === "value") this.select(this.split(next ?? ""), false);
    else this.update();
  }
  private get many() {
    return bool(this, "multiple");
  }
  private split(v: string) {
    return this.many ? v.split(/[,،]/).map((s) => s.trim()).filter(Boolean) : [v];
  }
  /** مقدار گزینهٔ انتخاب‌شده؛ با multiple آرایهٔ مقدارها */
  get value(): string | string[] {
    return this.many ? [...this.current] : (this.current[0] ?? "");
  }
  set value(v: string | string[]) {
    if (this.box) this.select(Array.isArray(v) ? [...v] : this.split(String(v ?? "")), false);
    else this.setAttribute("value", String(v ?? ""));
  }
  private build() {
    const opts = [...this.querySelectorAll<HTMLOptionElement>(":scope > option")];
    const box = document.createElement("div");
    box.innerHTML = '<span class="k-segmented__indicator" aria-hidden="true"></span>';
    for (const o of opts) {
      const l = document.createElement("label");
      l.className = "k-segmented__item";
      const input = document.createElement("input");
      input.type = "radio";
      input.className = "k-sr-only";
      input.value = o.value;
      input.disabled = o.disabled;
      if (o.disabled) input.setAttribute("data-off", "");
      const al = o.getAttribute("aria-label");
      if (al) input.setAttribute("aria-label", al);
      l.append(input);
      // محتوای option فقط متن است؛ data-icon برای SVG دلخواه
      if (o.dataset.icon) l.insertAdjacentHTML("beforeend", o.dataset.icon);
      if (o.textContent?.trim()) l.append(o.textContent.trim());
      box.append(l);
    }
    for (const o of opts) o.remove();
    const given = this.getAttribute("value"), marked = opts.filter((o) => o.hasAttribute("selected")).map((o) => o.value);
    this.initial = this.many ? marked.join(",") : (marked[0] ?? opts.find((o) => !o.disabled)?.value ?? "");
    this.current = this.split(given ?? this.initial);
    box.addEventListener("change", (e) => {
      const input = e.target as HTMLInputElement;
      if (bool(this, "readonly")) {
        this.paint();
        return;
      }
      // به ترتیب گزینه‌ها، نه ترتیب کلیک
      this.select(this.many ? [...box.querySelectorAll<HTMLInputElement>("input:checked")].map((x) => x.value) : [input.value], true);
    });
    box.addEventListener("click", (e) => {
      if (bool(this, "readonly") && (e.target as Element).closest("input")) e.preventDefault();
    });
    this.append(box);
    box.addEventListener("keydown", radioArrows);
    this.box = box;
  }
  private select(v: string[], user: boolean) {
    this.current = v;
    this.paint();
    if (user) emit(this, "kashi-change", { value: this.value });
  }
  private update() {
    const box = this.box!;
    const size = this.getAttribute("size"), variant = this.getAttribute("variant");
    box.className = cx("k-segmented", (size === "sm" || size === "lg") && `k-segmented--${size}`, (variant === "brand" || variant === "outline") && `k-segmented--${variant}`, bool(this, "block") && "k-segmented--block");
    const label = this.getAttribute("label") ?? this.getAttribute("aria-label");
    if (label) box.setAttribute("aria-label", label);
    else box.removeAttribute("aria-label");
    const ro = bool(this, "readonly");
    box.toggleAttribute("data-readonly", ro);
    box.setAttribute("role", this.many ? "group" : "radiogroup");
    if (ro && !this.many) box.setAttribute("aria-readonly", "true");
    else box.removeAttribute("aria-readonly");
    const name = this.getAttribute("name") ?? this.key;
    const disabled = bool(this, "disabled");
    for (const input of box.querySelectorAll<HTMLInputElement>("input")) {
      input.name = name;
      input.type = this.many ? "checkbox" : "radio";
      if (disabled) input.disabled = true;
      else if (!input.hasAttribute("data-off")) input.disabled = false;
    }
    this.paint();
  }
  private paint() {
    for (const input of this.box!.querySelectorAll<HTMLInputElement>("input")) input.checked = this.current.includes(input.value);
    this.measure();
  }
  private measure() {
    const box = this.box;
    if (!box) return;
    // چند انتخاب هم‌زمان دستگیرهٔ لغزان ندارد؛ هر گزینه زمینهٔ خودش را می‌گیرد
    const item = !this.many && [...box.querySelectorAll<HTMLElement>(".k-segmented__item")].find((l) => l.querySelector<HTMLInputElement>("input")!.checked);
    if (!item || !item.offsetWidth) {
      box.removeAttribute("data-indicator");
      return;
    }
    box.style.setProperty("--_ix", `${item.offsetLeft}px`);
    box.style.setProperty("--_iw", `${item.offsetWidth}px`);
    box.setAttribute("data-indicator", "");
  }
}

// ---------- مسیر صفحه ----------
/**
 * مسیر صفحه از فرزندان <a href> (و آخری صفحهٔ فعلی، معمولاً <span>). با max-items وسط مسیر به «…» جمع می‌شود.
 * data-icon-only روی یک پیوند (مثل «خانه» با آیکون) متن را فقط برای صفحه‌خوان نگه می‌دارد. separator="slash" برای «/» و "dot" برای نقطه؛ variant="contained" داخل یک نوار.
 */
export class KashiBreadcrumb extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["max-items", "separator", "label", "expand-label", "variant"];
  private nav: HTMLElement | null = null;
  private items: HTMLElement[] = [];
  private expanded = false;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.nav) this.build();
      this.update();
    });
  }
  attributeChangedCallback() {
    if (this.nav) this.update();
  }
  private build() {
    this.items = [...this.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
    for (const el of this.items) {
      const iconOnly = el.hasAttribute("data-icon-only");
      el.classList.add("k-breadcrumb__link");
      if (iconOnly) el.classList.add("k-breadcrumb__link--icon");
      const text = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent?.trim());
      const label = text.map((n) => n.textContent!.trim()).join(" ");
      if (text.length) {
        const s = document.createElement("span");
        s.className = iconOnly ? "k-sr-only" : "k-breadcrumb__text";
        s.textContent = label;
        text[0].replaceWith(s);
        for (const n of text.slice(1)) n.remove();
        if (!iconOnly && !el.title) el.title = label;
      }
    }
    this.nav = document.createElement("nav");
    this.nav.innerHTML = "<ol></ol>";
    this.replaceChildren(this.nav);
    this.nav.addEventListener("click", (e) => {
      if (!(e.target as Element).closest("[data-expand]")) return;
      this.expanded = true;
      this.update();
      this.nav!.querySelectorAll<HTMLElement>(".k-breadcrumb__link")[1]?.focus();
    });
  }
  private update() {
    const nav = this.nav!;
    const sep = this.getAttribute("separator");
    nav.className = cx("k-breadcrumb", (sep === "slash" || sep === "dot") && `k-breadcrumb--${sep}`, this.getAttribute("variant") === "contained" && "k-breadcrumb--contained");
    nav.setAttribute("aria-label", this.getAttribute("label") ?? msg().breadcrumb.label);
    const max = Number(this.getAttribute("max-items")) || 0;
    const items = this.items;
    const collapse = !this.expanded && max >= 2 && items.length > max;
    const visible: (HTMLElement | "…")[] = collapse ? [items[0], "…", ...items.slice(items.length - (max - 1))] : items;
    items.forEach((el, i) => {
      if (i === items.length - 1) el.setAttribute("aria-current", "page");
      else if (el.getAttribute("aria-current") === "page") el.removeAttribute("aria-current");
    });
    const ol = nav.querySelector("ol")!;
    ol.replaceChildren(...visible.map((it) => {
      const li = document.createElement("li");
      if (it === "…") li.innerHTML = `<button type="button" class="k-breadcrumb__link" data-expand aria-label="${esc(this.getAttribute("expand-label") ?? msg().breadcrumb.expand)}">…</button>`;
      else li.append(it);
      return li;
    }));
  }
}

// ---------- آکاردئون ----------
/**
 * آکاردئون روی <details> بومی: فرزندان <details><summary>عنوان</summary>…</details>، یا هر عنصر با data-title.
 * type="single" باز شدن هر بخش بقیه را می‌بندد؛ flush بدون پس‌زمینه، variant="outlined" همه در یک قاب و indicator="plus" به‌علاوه و منها. data-open بخش را باز شروع می‌کند.
 */
export class KashiAccordion extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["type", "flush", "size", "variant", "indicator"];
  private box: HTMLDivElement | null = null;
  private key = uid("k-acc");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) this.build();
      this.update();
    });
  }
  attributeChangedCallback() {
    if (this.box) this.update();
  }
  private get details() {
    return [...this.box!.querySelectorAll<HTMLDetailsElement>(":scope > details")];
  }
  private build() {
    const box = document.createElement("div");
    for (const child of [...this.children]) {
      let d: HTMLDetailsElement;
      if (child.tagName === "DETAILS") d = child as HTMLDetailsElement;
      else if (child.hasAttribute("data-title")) {
        d = document.createElement("details");
        d.innerHTML = "<summary></summary>";
        const sum = d.querySelector("summary")!;
        const desc = child.getAttribute("data-description");
        if (desc) {
          sum.innerHTML = `<span class="k-accordion__head"><span class="k-accordion__titles"><span class="k-accordion__title"></span><span class="k-accordion__description"></span></span></span>`;
          sum.querySelector(".k-accordion__title")!.textContent = child.getAttribute("data-title");
          sum.querySelector(".k-accordion__description")!.textContent = desc;
        } else sum.textContent = child.getAttribute("data-title");
        d.open = child.hasAttribute("data-open");
        if (child.hasAttribute("data-disabled")) d.setAttribute("data-disabled", "");
        if (child.hasAttribute("data-value")) d.dataset.value = child.getAttribute("data-value")!;
        const body = document.createElement("div");
        body.append(...child.childNodes);
        d.append(body);
      } else continue;
      d.classList.add("k-accordion__item");
      const summary = d.querySelector<HTMLElement>(":scope > summary");
      summary?.classList.add("k-accordion__trigger");
      if (d.hasAttribute("data-disabled") && summary) {
        d.classList.add("k-accordion__item--disabled");
        summary.setAttribute("aria-disabled", "true");
        summary.tabIndex = -1;
        summary.addEventListener("click", (e) => e.preventDefault());
      }
      const rest = [...d.childNodes].filter((n) => n !== summary);
      const content = rest.length === 1 && rest[0] instanceof HTMLElement && rest[0].classList.contains("k-accordion__content") ? rest[0] : null;
      if (!content) {
        const c = document.createElement("div");
        c.className = "k-accordion__content";
        c.append(...rest);
        d.append(c);
      }
      box.append(d);
    }
    this.replaceChildren(box);
    this.box = box;
    // رویداد toggle بالا نمی‌رود؛ با capture گرفته می‌شود
    box.addEventListener("toggle", (e) => {
      const d = e.target as HTMLDetailsElement;
      if (d.parentElement !== box) return;
      if (d.open && this.getAttribute("type") === "single") for (const x of this.details) if (x !== d && x.open) x.open = false;
      emit(this, "kashi-toggle", { index: this.details.indexOf(d), value: d.dataset.value, open: d.open });
    }, true);
  }
  private update() {
    this.box!.className = cx("k-accordion", bool(this, "flush") && "k-accordion--flush", this.getAttribute("variant") === "outlined" && "k-accordion--outlined", this.getAttribute("indicator") === "plus" && "k-accordion--plus", this.getAttribute("size") === "sm" && "k-accordion--sm");
    const single = this.getAttribute("type") === "single";
    for (const d of this.details) {
      if (single) d.setAttribute("name", this.key);
      else d.removeAttribute("name");
    }
  }
}

define("kashi-button", KashiButton);
define("kashi-button-group", KashiButtonGroup);
define("kashi-segmented-control", KashiSegmentedControl);
define("kashi-breadcrumb", KashiBreadcrumb, "block");
define("kashi-accordion", KashiAccordion, "block");
