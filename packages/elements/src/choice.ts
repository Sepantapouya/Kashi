// چک‌باکس، سوییچ، گروه رادیو و فهرست انتخاب.
// کنترل‌های بومی داخل عنصرند، پس name، required و ارسال فرم مثل HTML معمولی کار می‌کنند.
import { normalizePersian } from "@kashi-ui/persian";
import { afterParse, bool, define, emit, esc, fieldHTML, HTMLBase, msg, setMessages, uid, openAsSheet, radioArrows } from "./base.js";
import { cx, toList } from "./parts.js";

/** ویژگی‌هایی که روی input داخلی می‌روند */
const PASS = ["name", "value", "form", "aria-label", "aria-describedby"];

/** پایهٔ چک‌باکس و سوییچ */
abstract class CheckBase extends HTMLBase {
  static observedAttributes = ["label", "description", "checked", "disabled", "required", "readonly", "invalid", "size", "label-position", "variant", ...PASS];
  protected input: HTMLInputElement | null = null;
  private wrap: HTMLLabelElement | null = null;
  private initial: boolean | null = null;
  protected key = uid("kashi-check");
  protected abstract kind: "checkbox" | "switch";

  connectedCallback() {
    if (!this.input) this.build();
    this.update();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.input || old === next) return;
    if (n === "checked") this.input.checked = next !== null && next !== "false";
    else this.update();
  }
  get checked() {
    return this.input ? this.input.checked : (this.initial ?? bool(this, "checked"));
  }
  set checked(v: boolean) {
    this.initial = !!v;
    if (this.input) this.input.checked = !!v;
  }
  focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  private build() {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = this.key;
    if (this.kind === "switch") input.setAttribute("role", "switch");
    input.checked = this.initial ?? bool(this, "checked");
    input.addEventListener("click", (e) => {
      if (bool(this, "readonly") || bool(this, "loading")) e.preventDefault();
    });
    input.addEventListener("change", () => {
      this.removeAttribute("data-indeterminate");
      emit(this, "kashi-change", { checked: input.checked, value: input.value });
    });
    this.input = input;
    this.extra();
  }
  /** چیزهای خاص هر نوع پس از ساخت */
  protected extra() {}

  protected update() {
    const input = this.input!;
    const label = this.getAttribute("label");
    const desc = this.getAttribute("description");
    const size = this.getAttribute("size") ?? "md";
    input.className = this.kind === "switch"
      ? cx("k-switch", size !== "md" && `k-switch--${size}`, bool(this, "icons") && "k-switch--icons")
      : cx("k-checkbox", size === "lg" && "k-checkbox--lg");
    input.disabled = bool(this, "disabled");
    input.required = bool(this, "required");
    for (const a of PASS) {
      const v = this.getAttribute(a);
      if (v === null) input.removeAttribute(a);
      else input.setAttribute(a, v);
    }
    if (bool(this, "invalid")) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    if (bool(this, "readonly")) input.setAttribute("aria-readonly", "true");
    else input.removeAttribute("aria-readonly");
    if (bool(this, "loading")) input.setAttribute("aria-busy", "true");
    else input.removeAttribute("aria-busy");
    if (desc) input.setAttribute("aria-describedby", `${this.key}-desc`);
    if (!label && !desc) {
      this.wrap?.remove();
      this.wrap = null;
      if (input.parentElement !== this) this.prepend(input);
      return;
    }
    if (!this.wrap) {
      this.wrap = document.createElement("label");
      this.wrap.htmlFor = this.key;
      this.wrap.innerHTML = '<span class="k-check__text"><span class="k-check__label"></span><span class="k-check__description"></span></span>';
      this.wrap.prepend(input);
      this.prepend(this.wrap);
    }
    const w = this.wrap;
    w.className = cx("k-check", this.getAttribute("variant") === "card" && "k-check--card", this.getAttribute("label-position") === "start" && "k-check--start");
    w.toggleAttribute("data-readonly", bool(this, "readonly"));
    const l = w.querySelector<HTMLElement>(".k-check__label")!;
    l.textContent = label ?? "";
    l.hidden = !label;
    const d = w.querySelector<HTMLElement>(".k-check__description")!;
    d.id = `${this.key}-desc`;
    d.textContent = desc ?? "";
    d.hidden = !desc;
  }
}

/** چک‌باکس با label و description؛ indeterminate برای «انتخاب همه»، readonly دیده و ارسال می‌شود ولی عوض نمی‌شود */
export class KashiCheckbox extends CheckBase {
  static observedAttributes = [...CheckBase.observedAttributes, "indeterminate"];
  protected kind = "checkbox" as const;
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    super.attributeChangedCallback(n, old, next);
    if (n === "indeterminate" && this.input) this.input.indeterminate = next !== null && next !== "false";
  }
  protected extra() {
    this.input!.indeterminate = bool(this, "indeterminate");
  }
  get indeterminate() {
    return this.input?.indeterminate ?? bool(this, "indeterminate");
  }
  set indeterminate(v: boolean) {
    this.toggleAttribute("indeterminate", !!v);
  }
}

/** سوییچ روشن و خاموش (role="switch")؛ size برای sm و lg */
export class KashiSwitch extends CheckBase {
  static observedAttributes = [...CheckBase.observedAttributes, "loading", "icons"];
  protected kind = "switch" as const;
}

// ---------- گروه رادیو ----------
/**
 * گروه رادیو با fieldset و legend؛ گزینه‌ها از فرزندان <option> (data-description، data-badge، data-meta).
 * variant: list، inline یا cards. value، name، hint، error، required، disabled و readonly.
 */
export class KashiRadioGroup extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "name", "value", "variant", "hint", "error", "required", "disabled", "readonly"];
  private box: HTMLFieldSetElement | null = null;
  private current: string | null = null;
  private key = uid("kashi-radio");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) this.build();
      this.update();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.box || old === next) return;
    if (n === "value") {
      this.current = next;
      this.paint();
    } else this.update();
  }
  get value() {
    return this.current ?? "";
  }
  set value(v: string) {
    this.current = v;
    if (this.box) this.paint();
  }
  focus(options?: FocusOptions) {
    (this.box?.querySelector<HTMLInputElement>("input:checked") ?? this.box?.querySelector<HTMLInputElement>("input:not(:disabled)"))?.focus(options);
  }
  private build() {
    const opts = [...this.querySelectorAll<HTMLOptionElement>(":scope > option")];
    if (this.current === null) this.current = this.getAttribute("value") ?? opts.find((o) => o.hasAttribute("selected"))?.value ?? null;
    const box = document.createElement("fieldset");
    // نقش radiogroup تا aria-required و aria-readonly مجاز باشند؛ نام از همان legend
    box.setAttribute("role", "radiogroup");
    box.addEventListener("keydown", radioArrows);
    box.setAttribute("aria-labelledby", `${this.key}-legend`);
    box.innerHTML = `<legend class="k-label" id="${this.key}-legend"></legend>`;
    opts.forEach((o, i) => {
      const id = `${this.key}-${i}`;
      const desc = o.dataset.description, badge = o.dataset.badge, meta = o.dataset.meta;
      const label = esc(o.textContent?.trim() ?? o.value);
      box.insertAdjacentHTML("beforeend", `<label class="k-check" for="${id}"><input type="radio" class="k-radio" id="${id}" value="${esc(o.value)}"${o.disabled ? " disabled data-off" : ""}${desc ? ` aria-describedby="${id}-desc"` : ""}><span class="k-check__text">${badge ? `<span class="k-check__head"><span class="k-check__label">${label}</span><span class="k-badge k-badge--brand k-badge--sm">${esc(badge)}</span></span>` : `<span class="k-check__label">${label}</span>`}${desc ? `<span class="k-check__description" id="${id}-desc">${esc(desc)}</span>` : ""}</span>${meta ? `<span class="k-check__meta">${esc(meta)}</span>` : ""}</label>`);
    });
    for (const o of opts) o.remove();
    box.addEventListener("click", (e) => {
      if (bool(this, "readonly") && (e.target as Element).closest("input")) e.preventDefault();
    });
    box.addEventListener("change", (e) => {
      const input = e.target as HTMLInputElement;
      if (bool(this, "readonly")) return this.paint();
      this.current = input.value;
      emit(this, "kashi-change", { value: input.value });
    });
    this.prepend(box);
    this.box = box;
  }
  private update() {
    const box = this.box!;
    const variant = this.getAttribute("variant") ?? "list";
    const error = this.getAttribute("error"), hint = this.getAttribute("hint");
    const ro = bool(this, "readonly");
    box.className = cx("k-radio-group", variant !== "list" && `k-radio-group--${variant}`);
    box.disabled = bool(this, "disabled");
    box.toggleAttribute("data-readonly", ro);
    for (const [k, on] of [["aria-readonly", ro], ["aria-required", bool(this, "required")], ["aria-invalid", !!error]] as const) {
      if (on) box.setAttribute(k, "true");
      else box.removeAttribute(k);
    }
    const legend = box.querySelector("legend")!;
    legend.innerHTML = `${esc(this.getAttribute("label") ?? "")}${bool(this, "required") ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}`;
    box.querySelectorAll(":scope > .k-hint").forEach((n) => n.remove());
    if (error) box.insertAdjacentHTML("beforeend", `<p class="k-hint k-hint--error" id="${this.key}-error">${esc(error)}</p>`);
    if (hint) box.insertAdjacentHTML("beforeend", `<p class="k-hint" id="${this.key}-hint">${esc(hint)}</p>`);
    const by = [error && `${this.key}-error`, hint && `${this.key}-hint`].filter(Boolean).join(" ");
    if (by) box.setAttribute("aria-describedby", by);
    else box.removeAttribute("aria-describedby");
    const name = this.getAttribute("name") ?? this.key;
    const inputs = [...box.querySelectorAll<HTMLInputElement>("input")];
    inputs.forEach((input, i) => {
      input.name = name;
      // required روی اولی کافی است؛ مرورگر کل گروه را بررسی می‌کند
      input.required = bool(this, "required") && i === 0;
      if (ro) input.setAttribute("aria-readonly", "true");
      else input.removeAttribute("aria-readonly");
      if (error) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });
    this.paint();
  }
  private paint() {
    for (const input of this.box!.querySelectorAll<HTMLInputElement>("input")) input.checked = input.value === this.current;
  }
}

// ---------- فهرست انتخاب ----------
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** نام گروه (مثل optgroup) */
  group?: string;
}
const CHEVRON = '<svg class="k-select__chevron" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 8 4 4 4-4"/></svg>';
const CHECK = '<svg class="k-option__check" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8"/></svg>';
const norm = (s: string) => normalizePersian(s, { digits: "latin" }).replace(/‌/g, " ").toLowerCase();

/**
 * انتخاب از فهرست با ظاهر کاشی: فلش‌ها، Home/End، Enter، Escape و تایپ حرف اول؛ گزینه‌ها از <option> و <optgroup> یا element.options.
 * یک <select> بومی پنهان زیرش است تا name، required و ارسال فرم کار کنند. با native انتخاب‌گر خود سیستم.
 */
export class KashiSelect extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "hint", "error", "placeholder", "size", "required", "disabled", "readonly", "loading", "empty-message", "name", "value", "native", "aria-label"];
  private list: SelectOption[] | null = null;
  private current: string | null = null;
  private rendered = false;
  private key = uid("kashi-select");
  private isOpen = false;
  private active = -1;
  private typed = { text: "", at: 0 };
  private trigger: HTMLButtonElement | null = null;
  private listbox: HTMLUListElement | null = null;
  private nativeEl!: HTMLSelectElement;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.rendered) {
        if (this.list === null) this.list = this.readOptions();
        if (this.current === null) this.current = this.getAttribute("value") ?? this.startValue();
      }
      this.render();
    });
  }
  disconnectedCallback() {
    this.close(false);
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.rendered || old === next) return;
    if (n === "value") this.value = next ?? "";
    else if (n === "error" || n === "hint" || n === "placeholder") this.sync();
    else this.render();
  }
  get options(): SelectOption[] {
    return this.list ?? [];
  }
  set options(v: SelectOption[]) {
    this.list = toList(v);
    if (this.rendered) this.render();
  }
  get value() {
    return this.current ?? "";
  }
  set value(v: string) {
    this.current = String(v ?? "");
    if (this.rendered) this.sync();
  }
  focus(options?: FocusOptions) {
    (this.trigger ?? this.nativeEl)?.focus(options);
  }

  /** مقدار آغازین بدون ویژگی value */
  startValue() {
    return this.hasAttribute("placeholder") ? "" : (this.enabled()[0]?.value ?? "");
  }
  private readOptions(): SelectOption[] {
    const out: SelectOption[] = [];
    for (const el of this.querySelectorAll<HTMLOptionElement>(":scope > option, :scope > optgroup > option")) {
      if (el.value === "" && !el.textContent?.trim()) continue;
      const group = el.parentElement?.tagName === "OPTGROUP" ? el.parentElement.getAttribute("label") ?? undefined : undefined;
      out.push({ value: el.value, label: el.textContent?.trim() ?? el.value, disabled: el.disabled, group });
    }
    for (const el of [...this.querySelectorAll(":scope > option, :scope > optgroup")]) el.remove();
    return out;
  }
  private enabled() {
    return this.options.filter((o) => !o.disabled);
  }

  private render() {
    this.close(false);
    const id = this.key;
    const label = this.getAttribute("label");
    const ariaLabel = this.getAttribute("aria-label");
    const size = this.getAttribute("size") ?? "md";
    const required = bool(this, "required"), disabled = bool(this, "disabled"), readonly = bool(this, "readonly");
    const native = bool(this, "native");
    const placeholder = this.getAttribute("placeholder");
    const opts = this.options;
    let last: string | undefined;
    const optionTags = opts.map((o) => {
      const head = o.group !== last ? `${last !== undefined ? "</optgroup>" : ""}${o.group !== undefined ? `<optgroup label="${esc(o.group)}">` : ""}` : "";
      last = o.group;
      return `${head}<option value="${esc(o.value)}"${o.disabled ? " disabled" : ""}>${esc(o.label)}</option>`;
    }).join("") + (last !== undefined ? "</optgroup>" : "");
    const nameAttr = this.getAttribute("name") ? ` name="${esc(this.getAttribute("name"))}"` : "";
    let control: string;
    if (native) {
      control = `<div class="${cx("k-select", size !== "md" && `k-select--${esc(size)}`)}"><select id="${id}" class="k-select__control"${nameAttr}${required ? " required" : ""}${disabled ? " disabled" : ""}${!label && ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ""}>${placeholder !== null ? `<option value="" disabled>${esc(placeholder)}</option>` : ""}${optionTags}</select></div>`;
    } else {
      const listId = `${id}-list`;
      control = `<div class="${cx("k-select", "k-select--custom", size !== "md" && `k-select--${esc(size)}`)}"${readonly ? " data-readonly" : ""}${bool(this, "loading") ? ' aria-busy="true"' : ""}><button id="${id}" type="button" role="combobox" class="k-select__control" aria-haspopup="listbox" aria-expanded="false" aria-controls="${listId}"${required ? ' aria-required="true"' : ""}${readonly ? ' aria-readonly="true"' : ""}${disabled ? " disabled" : ""}${!label && ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ""}><span class="k-select__value"></span>${CHEVRON}</button><ul id="${listId}" role="listbox" aria-labelledby="${id}" class="k-listbox k-select__list" hidden tabindex="-1" popover="manual"></ul><select class="k-select__native" tabindex="-1" aria-hidden="true"${nameAttr}${required ? " required" : ""}${disabled ? " disabled" : ""}><option value=""></option>${opts.map((o) => `<option value="${esc(o.value)}"${o.disabled ? " disabled" : ""}>${esc(o.label)}</option>`).join("")}</select></div>`;
    }
    this.querySelector(":scope > .k-field")?.remove();
    this.insertAdjacentHTML("afterbegin", fieldHTML({ id, label, required, control }));
    this.nativeEl = this.querySelector<HTMLSelectElement>(native ? "select.k-select__control" : "select.k-select__native")!;
    this.trigger = native ? null : this.querySelector<HTMLButtonElement>("button.k-select__control");
    this.listbox = native ? null : this.querySelector<HTMLUListElement>(".k-select__list");
    this.nativeEl.addEventListener("change", () => {
      this.current = this.nativeEl.value;
      this.sync();
      emit(this, "kashi-change", { value: this.current });
    });
    if (this.trigger) {
      const t = this.trigger;
      this.nativeEl.addEventListener("focus", () => t.focus());
      this.nativeEl.addEventListener("invalid", () => t.focus());
      t.addEventListener("click", () => (this.isOpen ? this.close() : this.open()));
      t.addEventListener("keydown", (e) => this.onKey(e));
      t.addEventListener("blur", (e) => {
        if (!this.listbox?.contains(e.relatedTarget as Node)) this.close(false);
      });
      const lb = this.listbox!;
      lb.addEventListener("mousedown", (e) => e.preventDefault());
      lb.addEventListener("click", (e) => {
        const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
        if (!li || li.getAttribute("aria-disabled") === "true") return;
        this.choose(this.options[Number(li.dataset.index)].value);
        this.close();
      });
      lb.addEventListener("pointermove", (e) => {
        const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
        if (li && li.getAttribute("aria-disabled") !== "true") this.setActive(Number(li.dataset.index));
      });
    }
    this.rendered = true;
    this.sync();
  }

  private sync() {
    const opts = this.options;
    const sel = opts.find((o) => o.value === this.current);
    this.nativeEl.value = sel ? sel.value : "";
    if (this.trigger) {
      const v = this.trigger.querySelector<HTMLElement>(".k-select__value")!;
      v.textContent = sel ? sel.label : (this.getAttribute("placeholder") ?? " ");
      v.className = cx("k-select__value", !sel && "k-select__value--placeholder");
    }
    const control = (this.trigger ?? this.nativeEl) as HTMLElement;
    setMessages(this.querySelector(":scope > .k-field")!, control, this.key, this.getAttribute("error"), this.getAttribute("hint"));
    if (this.isOpen) this.renderList();
  }

  private choose(v: string) {
    if (v === this.current) return;
    this.current = v;
    this.sync();
    emit(this, "kashi-change", { value: v });
  }

  private renderList() {
    const lb = this.listbox!;
    const opts = this.options;
    const listId = `${this.key}-list`;
    let last: string | undefined;
    const rows = opts.map((o, i) => {
      const head = o.group && o.group !== last ? `<li role="presentation" class="k-listbox__group">${esc(o.group)}</li>` : "";
      last = o.group;
      const on = o.value === this.current;
      return `${head}<li id="${listId}-${i}" data-index="${i}" role="option" class="k-option" aria-selected="${on}"${o.disabled ? ' aria-disabled="true"' : ""}><span class="k-option__label">${esc(o.label)}</span>${on ? CHECK : ""}</li>`;
    });
    if (!opts.length && bool(this, "loading")) lb.setAttribute("aria-busy", "true");
    else lb.removeAttribute("aria-busy");
    if (!opts.length) rows.push(bool(this, "loading") ? '<li class="k-listbox__loading" role="presentation"></li>'.repeat(3) : `<li class="k-listbox__empty" role="option" aria-disabled="true" aria-selected="false">${esc(this.getAttribute("empty-message") ?? msg().common.noOptions)}</li>`);
    lb.innerHTML = rows.join("");
    this.setActive(this.active);
  }

  private setActive(i: number) {
    this.active = i;
    const lb = this.listbox!;
    lb.querySelector("[data-active]")?.removeAttribute("data-active");
    const li = i >= 0 ? lb.querySelector<HTMLElement>(`[data-index="${i}"]`) : null;
    if (li) {
      li.setAttribute("data-active", "");
      li.scrollIntoView?.({ block: "nearest" });
      if (this.isOpen) this.trigger!.setAttribute("aria-activedescendant", li.id);
    } else this.trigger!.removeAttribute("aria-activedescendant");
  }

  private open(at?: number) {
    if (!this.isConnected || bool(this, "disabled") || bool(this, "readonly") || !this.trigger) return;
    this.isOpen = true;
    const lb = this.listbox!;
    lb.hidden = false;
    this.trigger.setAttribute("aria-expanded", "true");
    // Safari دکمهٔ کلیک‌شده را فوکوس نمی‌کند و کلیدها به فهرست نمی‌رسیدند
    this.trigger.focus({ preventScroll: true });
    this.querySelector(".k-select")!.setAttribute("data-open", "");
    const sel = this.options.findIndex((o) => o.value === this.current);
    this.active = at ?? (sel >= 0 ? sel : this.step(-1, 1));
    this.renderList();
    try {
      const p = lb as HTMLElement & { showPopover?: () => void };
      if (p.showPopover && !lb.matches(":popover-open")) p.showPopover();
    } catch { /* بدون Popover API */ }
    document.addEventListener("pointerdown", this.onOutside);
    // در صفحهٔ باریک برگهٔ پایین صفحه با گزینه‌های بلندتر؛ لمس پس‌زمینه می‌بندد
    if (openAsSheet(lb, () => this.close())) return;
    this.place();
    addEventListener("resize", this.place);
    addEventListener("scroll", this.place, true);
  }

  close(focus = true) {
    if (!this.isOpen || !this.listbox) return;
    this.isOpen = false;
    const lb = this.listbox;
    try {
      const p = lb as HTMLElement & { hidePopover?: () => void };
      if (p.hidePopover && lb.matches(":popover-open")) p.hidePopover();
    } catch { /* */ }
    lb.hidden = true;
    this.trigger!.setAttribute("aria-expanded", "false");
    this.trigger!.removeAttribute("aria-activedescendant");
    this.querySelector(".k-select")?.removeAttribute("data-open");
    removeEventListener("resize", this.place);
    removeEventListener("scroll", this.place, true);
    document.removeEventListener("pointerdown", this.onOutside);
    if (focus) this.trigger!.focus();
  }

  /** فهرست در لایهٔ بالای صفحه و با position: fixed کنار فیلد؛ اگر پایین جا نیست، بالای فیلد */
  private place = () => {
    const t = this.trigger, lb = this.listbox;
    if (!t || !lb) return;
    const r = t.getBoundingClientRect();
    const need = Math.min(288, lb.scrollHeight + 8);
    const below = innerHeight - r.bottom;
    const up = below < need && r.top > below;
    lb.classList.toggle("k-select__list--up", up);
    Object.assign(lb.style, { position: "fixed", insetBlock: "auto", right: "auto", left: `${r.left}px`, width: `${r.width}px`, top: up ? "auto" : `${r.bottom + 6}px`, bottom: up ? `${innerHeight - r.top + 6}px` : "auto" });
  };

  private onOutside = (e: PointerEvent) => {
    const t = e.target as Node;
    if (!this.listbox?.contains(t) && !this.trigger?.contains(t)) this.close(false);
  };

  private step(from: number, dir: 1 | -1) {
    const opts = this.options;
    for (let i = from + dir; i >= 0 && i < opts.length; i += dir) if (!opts[i].disabled) return i;
    return from;
  }

  private typeahead(key: string) {
    const opts = this.options;
    if (!opts.length) return;
    const now = Date.now();
    this.typed.text = now - this.typed.at > 700 ? key : this.typed.text + key;
    this.typed.at = now;
    const q = norm(this.typed.text);
    const start = this.isOpen ? this.active : opts.findIndex((o) => o.value === this.current);
    // حرف اول از گزینهٔ بعدی می‌گردد، ولی «ته» پس از «ت» از همان گزینهٔ فعلی
    const from = this.typed.text.length > 1 ? start : start + 1;
    const order = [...opts.keys()].map((k) => (((k + from) % opts.length) + opts.length) % opts.length);
    const hit = order.find((i) => !opts[i].disabled && norm(opts[i].label).startsWith(q));
    if (hit === undefined) return;
    if (this.isOpen) this.setActive(hit);
    else this.choose(opts[hit].value);
  }

  private onKey(e: KeyboardEvent) {
    if (bool(this, "disabled") || bool(this, "readonly")) return;
    const k = e.key;
    const opts = this.options;
    const typing = k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!this.isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
        e.preventDefault();
        this.open();
      } else if (k === "Home" || k === "End") {
        e.preventDefault();
        this.open(k === "Home" ? this.step(-1, 1) : this.step(opts.length, -1));
      } else if (typing) this.typeahead(k);
      return;
    }
    if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      this.setActive(this.step(this.active, k === "ArrowDown" ? 1 : -1));
    } else if (k === "Home" || k === "PageUp") {
      e.preventDefault();
      this.setActive(this.step(-1, 1));
    } else if (k === "End" || k === "PageDown") {
      e.preventDefault();
      this.setActive(this.step(opts.length, -1));
    } else if (k === " " && this.typed.text && Date.now() - this.typed.at <= 700) {
      // فاصله وسط تایپ («سه شنبه») بخشی از جستجوست، نه انتخاب
      e.preventDefault();
      this.typeahead(k);
    } else if (k === "Enter" || k === " ") {
      e.preventDefault();
      const o = opts[this.active];
      if (o && !o.disabled) this.choose(o.value);
      this.close();
    } else if (k === "Escape") {
      e.preventDefault();
      this.close();
    } else if (k === "Tab") this.close(false);
    else if (typing) this.typeahead(k);
  }
}

define("kashi-checkbox", KashiCheckbox);
define("kashi-switch", KashiSwitch);
define("kashi-radio-group", KashiRadioGroup, "block");
define("kashi-select", KashiSelect, "block");
