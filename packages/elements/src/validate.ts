// اعتبارسنجی فرم با پیام‌های فارسی؛ همتای useForm در React برای HTML ساده.
import {
  isValidCardNumber, isValidIban, isValidLandline, isValidLegalId, isValidMobile, isValidNationalId, isValidPostalCode, toEnDigits,
} from "@kashi-ui/persian";
import { afterParse, define, esc, HTMLBase, ICONS, msg, num } from "./base.js";

type Values = Record<string, unknown>;
/** قاعده: مقدار و همهٔ مقدارها را می‌گیرد و اگر درست نبود پیام خطا برمی‌گرداند */
export type FormRule = (value: unknown, values: Values, arg?: string) => string | null;

const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && v.length === 0);
const str = (v: unknown) => toEnDigits(String(v ?? "")).trim();
const len = (v: unknown) => [...String(v ?? "")].length;
const check = (ok: (v: unknown, values: Values, arg?: string) => boolean, message: (arg?: string) => string): FormRule =>
  (v, values, arg) => (isEmpty(v) || ok(v, values, arg) ? null : message(arg));
const n = (a?: string) => num(document.documentElement, Number(a) || 0);

/** قاعده‌های آماده؛ با data-rules="required nationalId minLength:3 match:password" روی هر فیلد */
export const RULES: Record<string, FormRule> = {
  required: (v) => (isEmpty(typeof v === "string" ? v.trim() : v) ? msg().form.required : null),
  minLength: check((v, _, a) => len(v) >= Number(a), (a) => msg().form.minLength(n(a))),
  maxLength: check((v, _, a) => len(v) <= Number(a), (a) => msg().form.maxLength(n(a))),
  min: check((v, _, a) => Number(str(v)) >= Number(a), (a) => msg().form.min(n(a))),
  max: check((v, _, a) => Number(str(v)) <= Number(a), (a) => msg().form.max(n(a))),
  pattern: check((v, _, a) => new RegExp(`^(?:${a})$`).test(String(v)), () => msg().form.pattern),
  email: check((v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(str(v)), () => msg().form.email),
  nationalId: check((v) => isValidNationalId(str(v)), () => msg().invalid.nationalId),
  legalId: check((v) => isValidLegalId(str(v)), () => msg().invalid.legalId),
  mobile: check((v) => isValidMobile(str(v)), () => msg().invalid.mobile),
  landline: check((v) => isValidLandline(str(v)), () => msg().invalid.landline),
  card: check((v) => isValidCardNumber(str(v)), () => msg().invalid.card),
  iban: check((v) => isValidIban(str(v)), () => msg().invalid.iban),
  postalCode: check((v) => isValidPostalCode(str(v)), () => msg().invalid.postal),
  match: check((v, values, a) => v === values[a ?? ""], () => msg().form.match),
};

/** کنترل‌هایی که ویژگی error دارند */
const HAS_ERROR = /^KASHI-(?!CHECKBOX$|SWITCH$)/;
const isCheck = (el: Element) => el.tagName === "KASHI-CHECKBOX" || el.tagName === "KASHI-SWITCH" || (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio"));

/**
 * اعتبارسنجی فرم با پیام‌های فارسی (و انگلیسی با setLocale): یک <form> داخلش بگذارید و روی هر فیلد data-rules بنویسید،
 * مثل data-rules="required nationalId" یا "required minLength:8" یا "match:password"؛ data-message پیام دلخواه است.
 * هنگام ارسال، خلاصهٔ خطاها بالای فرم می‌آید و اولین فیلد نادرست فوکوس می‌گیرد؛ خطاها مستقیم در ویژگی error فیلدهای کاشی می‌نشینند.
 * فرم درست kashi-submit (قابل لغو، detail.values) می‌فرستد و بعد مثل همیشه ارسال می‌شود.
 */
export class KashiForm extends HTMLBase {
  static on = ["summary"];
  static slotted = true;
  static live = true;
  static observedAttributes = ["validate-on", "summary"];
  private form: HTMLFormElement | null = null;
  private errors = new Map<HTMLElement, string>();
  private submitted = 0;
  private extra: Record<string, FormRule> = {};
  private descriptions = new WeakMap<Element, string | null>();
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected || this.form) return;
      this.form = this.querySelector("form");
      if (!this.form) {
        this.form = document.createElement("form");
        this.form.append(...this.childNodes);
        this.append(this.form);
      }
      this.form.noValidate = true;
      this.form.addEventListener("submit", this.onSubmit);
      this.form.addEventListener("reset", () => setTimeout(() => this.clear(), 0));
      this.form.addEventListener("focusout", (e) => {
        const f = this.fieldOf(e.target as Element);
        if (!f || f.contains(e.relatedTarget as Node)) return;
        if ((this.getAttribute("validate-on") ?? "blur") === "blur") this.check(f);
      });
      const onChange = (e: Event) => {
        const f = this.fieldOf(e.target as Element);
        if (!f) return;
        const mode = this.getAttribute("validate-on") ?? "blur";
        if (mode === "change" || this.errors.has(f) || (this.submitted > 0 && mode !== "submit")) this.check(f);
      };
      this.form.addEventListener("input", onChange);
      this.form.addEventListener("change", onChange);
      this.form.addEventListener("kashi-change", onChange);
    });
  }

  /** قاعدهٔ دلخواه: form.addRule("username", (v) => v === "admin" ? "این نام گرفته شده" : null) */
  addRule(name: string, rule: FormRule) {
    this.extra[name] = rule;
  }
  /** مقدار همهٔ فیلدهای دارای name */
  get values(): Values {
    const out: Values = {};
    if (!this.form) return out;
    for (const [k, v] of new FormData(this.form)) out[k] = out[k] === undefined ? v : ([] as unknown[]).concat(out[k], v);
    for (const f of this.fields) {
      const name = f.getAttribute("name");
      if (name) out[name] = this.valueOf(f);
    }
    return out;
  }
  /** همهٔ فیلدها را بررسی می‌کند؛ true یعنی بدون خطا */
  validate(): boolean {
    for (const f of this.fields) this.check(f);
    this.paintSummary();
    return this.errors.size === 0;
  }
  /** خطای دلخواه، مثلاً از سرور؛ undefined پاکش می‌کند */
  setError(name: string, message?: string) {
    const f = this.fields.find((x) => x.getAttribute("name") === name);
    if (f) this.show(f, message ?? null);
    this.paintSummary();
  }
  /** پاک کردن خطاها و خلاصه */
  clear() {
    for (const f of [...this.errors.keys()]) this.show(f, null);
    this.submitted = 0;
    this.paintSummary();
  }

  private get fields(): HTMLElement[] {
    return this.form ? [...this.form.querySelectorAll<HTMLElement>("[data-rules]")] : [];
  }
  private fieldOf(el: Element | null) {
    return el?.closest<HTMLElement>("[data-rules]") ?? null;
  }
  private valueOf(f: HTMLElement): unknown {
    if (isCheck(f)) return (f as HTMLInputElement).checked;
    const v = (f as unknown as { value?: unknown }).value;
    if (v !== undefined) return v;
    return f.querySelector<HTMLInputElement>("input, select, textarea")?.value ?? "";
  }
  private run(f: HTMLElement, values: Values): string | null {
    const name = f.getAttribute("name") ?? "";
    for (const token of (f.dataset.rules ?? "").split(/\s+/).filter(Boolean)) {
      const i = token.indexOf(":");
      const key = i < 0 ? token : token.slice(0, i);
      const arg = i < 0 ? undefined : token.slice(i + 1);
      const rule = RULES[key];
      const m = rule ? rule(this.valueOf(f), values, arg) : null;
      if (m) return f.dataset.message ?? m;
    }
    return this.extra[name]?.(this.valueOf(f), values) ?? null;
  }
  private check(f: HTMLElement) {
    this.show(f, this.run(f, this.values));
    if (this.submitted) this.paintSummary();
  }
  private show(f: HTMLElement, error: string | null) {
    if (error) this.errors.set(f, error);
    else this.errors.delete(f);
    if (HAS_ERROR.test(f.tagName)) {
      if (error) f.setAttribute("error", error);
      else f.removeAttribute("error");
      return;
    }
    if (f.tagName === "KASHI-CHECKBOX" || f.tagName === "KASHI-SWITCH") {
      // چک‌باکس ویژگی error ندارد: حالت invalid و متن خطا در description، مثل React
      if (!this.descriptions.has(f)) this.descriptions.set(f, f.getAttribute("description"));
      f.toggleAttribute("invalid", !!error);
      const orig = this.descriptions.get(f);
      if (error) f.setAttribute("description", error);
      else if (orig) f.setAttribute("description", orig);
      else f.removeAttribute("description");
      return;
    }
    // input بومی: aria-invalid و یک خط خطا بعد از فیلد
    const id = `${f.id || (f.id = `kashi-f-${Math.random().toString(36).slice(2, 8)}`)}-error`;
    const next = f.nextElementSibling;
    const hint = next?.id === id ? next : null;
    if (error) {
      f.setAttribute("aria-invalid", "true");
      f.setAttribute("aria-describedby", id);
      if (hint) hint.textContent = error;
      else f.insertAdjacentHTML("afterend", `<p class="k-hint k-hint--error" id="${id}">${esc(error)}</p>`);
    } else {
      f.removeAttribute("aria-invalid");
      if (f.getAttribute("aria-describedby") === id) f.removeAttribute("aria-describedby");
      hint?.remove();
    }
  }
  private paintSummary() {
    if (!this.form) return;
    let box = this.form.querySelector<HTMLElement>(":scope > [data-kashi-summary]");
    const count = this.errors.size;
    if (this.getAttribute("summary") === "false" || !this.submitted || !count) {
      box?.remove();
      return;
    }
    if (!box) {
      this.form.insertAdjacentHTML("afterbegin", `<div class="k-alert k-alert--error" role="alert" data-tone="error" data-kashi-summary><span class="k-alert__icon" aria-hidden="true">${ICONS.error}</span><div class="k-alert__content"><p class="k-alert__title"></p></div></div>`);
      box = this.form.querySelector<HTMLElement>(":scope > [data-kashi-summary]")!;
    }
    box.querySelector(".k-alert__title")!.textContent = msg().form.summary(num(this, count));
  }
  private onSubmit = (e: SubmitEvent) => {
    this.submitted++;
    if (!this.validate()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const first = this.fields.find((f) => this.errors.has(f));
      (first as HTMLElement & { focus(): void } | undefined)?.focus();
      return;
    }
    const ev = new CustomEvent("kashi-submit", { bubbles: true, cancelable: true, detail: { values: this.values, form: this.form } });
    if (!this.dispatchEvent(ev)) e.preventDefault();
  };
}

define("kashi-form", KashiForm, "block");
