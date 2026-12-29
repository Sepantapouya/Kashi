import {
  formatCardNumber, formatIban, formatLandline, formatMobile, formatNumber, formatPostalCode,
  bankName, getBankByCard, getBankByIban, getLandlineProvince, getMobileOperator, operatorName,
  isValidCardNumber, isValidIban, isValidLandline, isValidLegalId, isValidMobile, isValidNationalId, isValidPostalCode,
  normalizeLandline, normalizeMobile, numberToWords, onlyDigits, toFaDigits, type Bank,
  economicCodeType, formatSayad, isValidEconomicCode, isValidSayad, isValidTaxId, normalizeTaxId,
  billService, formatMoney, isValidBillId, parseBill,
} from "@kashi-ui/persian";
import { bool, define, emit, esc, fieldHTML, HTMLBase, lang, msg, num, setMessages, syncHidden, uid } from "./base.js";

const fa = (s: string) => toFaDigits(s);

/** موقعیت مکان‌نما پس از n رقم در متن قالب‌بندی‌شده */
function caretAfter(text: string, n: number): number {
  if (n === 0) return text.search(/[0-9۰-۹]/) === -1 ? text.length : text.search(/[0-9۰-۹]/);
  let seen = 0;
  for (let i = 0; i < text.length; i++) if (/[0-9۰-۹]/.test(text[i]) && ++seen === n) return i + 1;
  return text.length;
}

/** آنچه در انتهای فیلد نمایش داده می‌شود: نام اپراتور، استان، بانک یا واحد پول */
type Meta = { text: string; bank?: Bank; className?: string; service?: string } | null;

interface Kind {
  label: () => string;
  maxDigits: number;
  format: (raw: string) => string;
  normalize?: (digits: string) => string;
  /** معتبر بودن مقدار کامل */
  valid: (raw: string) => boolean;
  invalidMessage: () => string;
  placeholder: { fa: string; latin: string };
  digits: "fa" | "latin";
  type?: "text" | "tel";
  inputMode?: "numeric" | "tel" | "text";
  /** حروف لاتین هم مجازند و قالب افزوده ندارد (شمارهٔ مالیاتی) */
  alnum?: boolean;
  autocomplete?: string;
  meta?: (raw: string, host: Element) => Meta;
  /** مقداری که در فرم ارسال می‌شود */
  submit?: (raw: string) => string;
  /** اطلاعات اضافهٔ رویداد kashi-change */
  detail?: (raw: string) => Record<string, unknown>;
}

/**
 * پایهٔ فیلدهای عددی فارسی: ارقام فارسی و لاتین را می‌پذیرد، قالب می‌دهد، مکان‌نما را سر جایش نگه می‌دارد،
 * پس از خروج از فیلد یا کامل شدن مقدار، خطا را نشان می‌دهد و مقدار خام را با name در فرم می‌فرستد.
 */
export abstract class KashiDigitsInput extends HTMLBase {
  static observedAttributes = ["label", "hint", "error", "placeholder", "required", "disabled", "readonly", "digits", "invalid-message", "name", "value", "size", "aria-label", "show-meta", "bank-logo"];
  protected abstract kind: Kind;
  protected raw = "";
  private touched = false;
  /** مقدار با ویژگی value پیش از وصل شدن به صفحه گذاشته شده (مثلاً Vue) */
  private valueSet = false;
  private rendered = false;
  /** کیبورد هنوز متن را ثبت نکرده؛ بازنویسی فیلد در این حین رقم‌ها را تکرار می‌کند */
  private composing = false;
  private key = uid("kashi-in");
  protected input!: HTMLInputElement;
  private logoSlug: string | null = null;

  connectedCallback() {
    if (!this.rendered && !this.valueSet) this.raw = this.clean(this.getAttribute("value") ?? "");
    // مقداری که فریم‌ورک پیش از ثبت عنصر روی ویژگی value گذاشته
    if (Object.prototype.hasOwnProperty.call(this, "value")) {
      const v = (this as { value?: unknown }).value;
      delete (this as { value?: unknown }).value;
      this.raw = this.clean(String(v ?? ""));
    }
    this.render();
  }

  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.rendered || old === next) return;
    if (name === "value") this.setRaw(this.clean(next ?? ""), false);
    else this.render();
  }

  /** مقداری که در فرم ارسال می‌شود (ارقام لاتین) */
  get value(): string {
    return this.kind.submit ? this.kind.submit(this.raw) : this.raw;
  }
  set value(v: string) {
    this.valueSet = true;
    this.setRaw(this.clean(String(v ?? "")), false);
  }
  /** آیا مقدار کامل و معتبر است */
  get valid(): boolean {
    return this.isValid();
  }
  protected isValid(): boolean {
    return this.kind.valid(this.raw);
  }
  focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  protected clean(text: string): string {
    const k = this.kind;
    if (k.alnum) return normalizeTaxId(text).slice(0, k.maxDigits);
    return (k.normalize ?? ((d: string) => d))(onlyDigits(text)).slice(0, k.maxDigits);
  }

  protected get digits(): "fa" | "latin" {
    const d = this.getAttribute("digits");
    return d === "fa" || d === "latin" ? d : lang() === "en" ? "latin" : this.kind.digits;
  }

  private shown(): string {
    const f = this.kind.format(this.raw);
    return this.digits === "fa" ? fa(f) : f;
  }

  private render() {
    const k = this.kind;
    const id = this.key;
    const ariaLabel = this.getAttribute("aria-label");
    const label = this.hasAttribute("label") ? this.getAttribute("label") : ariaLabel ? null : k.label();
    const size = this.getAttribute("size");
    const required = this.hasAttribute("required");
    const disabled = this.hasAttribute("disabled");
    const placeholder = this.getAttribute("placeholder") ?? k.placeholder[this.digits];
    const control = `<div class="k-input${size === "sm" || size === "lg" ? ` k-input--${size}` : ""}" data-size="${esc(size ?? "md")}"${disabled ? ' data-state="disabled"' : ""}><input id="${id}" class="k-input__control" type="${k.type ?? "text"}" inputmode="${k.inputMode ?? "numeric"}" autocomplete="${k.autocomplete ?? "off"}" dir="ltr" spellcheck="false" placeholder="${esc(placeholder)}"${required ? " required" : ""}${disabled ? " disabled" : ""}${this.hasAttribute("readonly") ? " readonly" : ""}${!label && ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ""}></div>`;
    this.querySelector(":scope > .k-field")?.remove();
    this.insertAdjacentHTML("afterbegin", fieldHTML({ id, label, required, control }));
    this.input = this.querySelector("input.k-input__control")!;
    this.composing = false;
    this.input.addEventListener("input", (e) => {
      this.composing = (e as InputEvent).isComposing === true;
      this.onInput();
    });
    this.input.addEventListener("compositionend", () => {
      this.composing = false;
      this.onInput();
    });
    this.input.addEventListener("blur", () => {
      this.touched = true;
      this.paint();
    });
    this.rendered = true;
    this.paint();
  }

  private onInput() {
    const el = this.input;
    const before = el.value.slice(0, el.selectionStart ?? el.value.length);
    const next = this.clean(el.value);
    const alnum = this.kind.alnum;
    const caret = Math.min((alnum ? this.clean(before) : onlyDigits(before)).length, next.length);
    this.setRaw(next, true);
    if (!this.composing && el.ownerDocument.activeElement === el) {
      const pos = alnum ? caret : caretAfter(el.value, caret);
      el.setSelectionRange(pos, pos);
    }
  }

  private setRaw(next: string, user: boolean) {
    const changed = next !== this.raw;
    this.raw = next;
    if (!this.rendered) return;
    this.paint();
    if (user && changed) emit(this, "kashi-change", { value: this.value, valid: this.isValid(), ...this.kind.detail?.(this.raw) });
  }

  /** پیام خطای فعلی؛ فیلد مبلغ آن را برای محدوده بازنویسی می‌کند */
  protected invalidText(touched: boolean): string | null {
    const show = this.raw.length > 0 && (touched || this.raw.length === this.kind.maxDigits) && !this.isValid();
    return show ? (this.getAttribute("invalid-message") ?? this.kind.invalidMessage()) : null;
  }
  protected hintText(): string | null {
    return this.getAttribute("hint");
  }

  private paint() {
    const el = this.input;
    const shown = this.shown();
    if (!this.composing && el.value !== shown) el.value = shown;
    const box = el.parentElement!;
    // نشان انتهای فیلد
    box.querySelector(":scope > .k-input__addon")?.remove();
    const meta = bool(this, "show-meta", true) ? this.kind.meta?.(this.raw, this) : null;
    const metaId = `${this.key}-meta`;
    if (meta) {
      const addon = document.createElement("span");
      addon.className = "k-input__addon";
      addon.innerHTML = meta.bank
        ? `<span class="k-bank" id="${metaId}">${esc(meta.text)}</span>`
        : `<span class="k-input__meta${meta.className ? ` ${meta.className}` : ""}"${meta.service ? ` data-service="${meta.service}"` : ""} id="${metaId}">${esc(meta.text)}</span>`;
      box.append(addon);
      if (meta.bank && bool(this, "bank-logo", true)) this.loadLogo(meta.bank, addon.firstElementChild as HTMLElement);
    }
    const error = this.getAttribute("error") || this.invalidText(this.touched);
    // اعتبارسنجی بومی فرم: فرم با مقدار نامعتبر ارسال نمی‌شود
    el.setCustomValidity(this.raw && !this.isValid() ? (this.invalidText(true) ?? "") : "");
    setMessages(this.querySelector(":scope > .k-field")!, el, this.key, error, this.hintText(), meta ? metaId : null);
    syncHidden(this, this.getAttribute("name"), this.raw ? this.value : "");
  }

  /** لوگوی بانک فقط هنگام نیاز بارگذاری می‌شود تا حجم اولیه کم بماند */
  private loadLogo(bank: Bank, badge: HTMLElement) {
    this.logoSlug = bank.slug;
    import("@kashi-ui/bank-logos")
      .then((m) => {
        const uri = m.bankLogoDataUri(bank.slug);
        if (!uri || this.logoSlug !== bank.slug || !badge.isConnected) return;
        const img = document.createElement("img");
        img.className = "k-bank__logo";
        img.src = uri;
        img.alt = "";
        img.width = img.height = 24;
        badge.prepend(img);
      })
      .catch(() => {});
  }
}

/** کد ملی: ۱۰ رقم با بررسی رقم کنترل */
export class KashiNationalId extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput["national-id"],
    maxDigits: 10,
    format: (d) => d,
    valid: (d) => isValidNationalId(d),
    invalidMessage: () => msg().invalid.nationalId,
    placeholder: { fa: "۰۰۰۰۰۰۰۰۰۰", latin: "0000000000" },
    digits: "fa",
  };
}

/** شناسهٔ ملی شرکت‌ها: ۱۱ رقم با بررسی رقم کنترل */
export class KashiLegalId extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput["legal-id"],
    maxDigits: 11,
    format: (d) => d,
    valid: (d) => isValidLegalId(d),
    invalidMessage: () => msg().invalid.legalId,
    placeholder: { fa: "۰۰۰۰۰۰۰۰۰۰۰", latin: "00000000000" },
    digits: "fa",
  };
}

/** موبایل: +98 و 0098 را به 09 تبدیل می‌کند، گروه‌بندی و تشخیص اپراتور */
export class KashiMobile extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput.mobile,
    maxDigits: 11,
    normalize: normalizeMobile,
    format: formatMobile,
    valid: (d) => isValidMobile(d),
    invalidMessage: () => msg().invalid.mobile,
    placeholder: { fa: "۰۹۱۲ ۳۴۵ ۶۷۸۹", latin: "0912 345 6789" },
    digits: "fa",
    type: "tel",
    inputMode: "tel",
    autocomplete: "tel-national",
    meta: (d) => {
      const op = getMobileOperator(d);
      return op ? { text: operatorName(op, lang()) } : null;
    },
    detail: (d) => ({ operator: getMobileOperator(d)?.name ?? null }),
  };
}

/** تلفن ثابت با پیش‌شماره و نام استان */
export class KashiLandline extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput.landline,
    maxDigits: 11,
    normalize: normalizeLandline,
    format: formatLandline,
    valid: (d) => isValidLandline(d),
    invalidMessage: () => msg().invalid.landline,
    placeholder: { fa: "۰۲۱ ۸۸۷۷ ۶۶۵۵", latin: "021 8877 6655" },
    digits: "fa",
    type: "tel",
    inputMode: "tel",
    autocomplete: "tel-national",
    meta: (d) => {
      const p = getLandlineProvince(d);
      return p ? { text: p } : null;
    },
    detail: (d) => ({ province: getLandlineProvince(d) }),
  };
}

/** شمارهٔ کارت بانکی: گروه‌بندی چهارتایی، نام و لوگوی بانک، بررسی Luhn */
export class KashiCardNumber extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput.card,
    maxDigits: 16,
    format: formatCardNumber,
    valid: (d) => isValidCardNumber(d),
    invalidMessage: () => msg().invalid.card,
    placeholder: { fa: "۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰", latin: "0000 0000 0000 0000" },
    digits: "fa",
    autocomplete: "cc-number",
    meta: (d) => {
      const bank = getBankByCard(d);
      return bank ? { text: bankName(bank, lang()), bank } : null;
    },
    detail: (d) => ({ bank: getBankByCard(d)?.name ?? null }),
  };
}

/** شمارهٔ شبا: IR خودکار، گروه‌بندی، نام و لوگوی بانک و بررسی رقم‌های کنترل */
export class KashiIban extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput.iban,
    maxDigits: 24,
    format: (d) => formatIban(d),
    valid: (d) => isValidIban(d),
    invalidMessage: () => msg().invalid.iban,
    placeholder: { fa: "IR00 0000 0000 0000 0000 0000 00", latin: "IR00 0000 0000 0000 0000 0000 00" },
    digits: "latin",
    meta: (d) => {
      const bank = getBankByIban(d);
      return bank ? { text: bankName(bank, lang()), bank } : null;
    },
    submit: (d) => (d ? `IR${d}` : ""),
    detail: (d) => ({ bank: getBankByIban(d)?.name ?? null }),
  };
  protected clean(text: string): string {
    return super.clean(text.replace(/^\s*IR/i, ""));
  }
}

/** کد پستی ۱۰ رقمی با قالب ۱۲۳۴۵-۶۷۸۹۰ */
export class KashiPostalCode extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput.postal,
    maxDigits: 10,
    format: formatPostalCode,
    valid: (d) => isValidPostalCode(d),
    invalidMessage: () => msg().invalid.postal,
    placeholder: { fa: "۱۲۳۴۵-۶۷۸۹۰", latin: "12345-67890" },
    digits: "fa",
    autocomplete: "postal-code",
  };
}

/** مبلغ: جداکنندهٔ هزارگان، واحد پول و مبلغ به حروف زیر فیلد */
export class KashiPrice extends KashiDigitsInput {
  static observedAttributes = [...KashiDigitsInput.observedAttributes, "unit", "min", "max", "show-words"];
  protected kind: Kind = {
    label: () => msg().persianInput.price,
    maxDigits: 15,
    normalize: (d) => d.replace(/^0+(?=\d)/, ""),
    format: (d) => (d ? formatNumber(d, { digits: "latin" }).replace(/,/g, this.digits === "fa" ? "٬" : ",") : ""),
    valid: () => this.inRange(),
    invalidMessage: () => "",
    placeholder: { fa: "۰", latin: "0" },
    digits: "fa",
    meta: (_d, host) => {
      const unit = host.getAttribute("unit") ?? msg().money.toman;
      return unit ? { text: unit } : null;
    },
    detail: (d) => ({ value: d ? Number(d) : null }),
  };
  /** مبلغ به شکل عدد، یا null برای فیلد خالی */
  get valueAsNumber(): number | null {
    return this.raw ? Number(this.raw) : null;
  }
  private num(name: string): number | undefined {
    const v = this.getAttribute(name);
    return v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v);
  }
  private inRange(): boolean {
    if (!this.raw) return true;
    const n = Number(this.raw), min = this.num("min"), max = this.num("max");
    return !((min !== undefined && n < min) || (max !== undefined && n > max));
  }
  protected invalidText(touched: boolean): string | null {
    if (!touched || this.inRange()) return null;
    const custom = this.getAttribute("invalid-message");
    if (custom) return custom;
    const min = this.num("min"), max = this.num("max");
    const f = (n: number) => (this.digits === "fa" ? fa(formatNumber(n)) : formatNumber(n, { digits: "latin" }));
    const I = msg().invalid;
    return min !== undefined && max !== undefined ? I.priceRange(f(min), f(max)) : min !== undefined ? I.priceMin(f(min)) : I.priceMax(f(max!));
  }
  protected hintText(): string | null {
    if (this.raw && bool(this, "show-words", true)) {
      const unit = this.getAttribute("unit") ?? msg().money.toman;
      return `${numberToWords(Number(this.raw), { locale: lang() })}${unit ? ` ${unit}` : ""}`;
    }
    return this.getAttribute("hint");
  }
}

/** شناسهٔ صیادی چک: ۱۶ رقم در گروه‌های چهارتایی؛ رقم کنترل عمومی ندارد، فقط طول بررسی می‌شود */
export class KashiSayad extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput.sayad,
    maxDigits: 16,
    format: formatSayad,
    valid: (d) => isValidSayad(d),
    invalidMessage: () => msg().invalid.sayad,
    placeholder: { fa: "۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰", latin: "0000 0000 0000 0000" },
    digits: "fa",
  };
}

/** کد اقتصادی: کد ملی (۱۰)، شناسهٔ ملی (۱۱) یا کد قدیمی (۱۲ رقم)، با نوع کنار فیلد */
export class KashiEconomicCode extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput["economic-code"],
    maxDigits: 12,
    format: (d) => d,
    valid: (d) => isValidEconomicCode(d),
    invalidMessage: () => msg().invalid.economicCode,
    placeholder: { fa: "۰۰۰۰۰۰۰۰۰۰۰", latin: "00000000000" },
    digits: "fa",
    meta: (d) => {
      const t = economicCodeType(d);
      return t && isValidEconomicCode(d) ? { text: msg().taxCode[t] } : null;
    },
    detail: (d) => ({ type: economicCodeType(d) }),
  };
}

/** شمارهٔ منحصربه‌فرد مالیاتی فاکتور (سامانهٔ مودیان): ۲۲ نویسهٔ لاتین؛ حروف بزرگ و ارقام فارسی لاتین می‌شوند */
export class KashiTaxId extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput["tax-id"],
    maxDigits: 22,
    format: (d) => d,
    valid: (d) => isValidTaxId(d),
    invalidMessage: () => msg().invalid.taxId,
    placeholder: { fa: "A1B2C3…", latin: "A1B2C3…" },
    digits: "latin",
    inputMode: "text",
    alnum: true,
  };
}

/** شناسهٔ قبض: ۶ تا ۱۳ رقم با رقم کنترل استاندارد؛ نوع قبض (آب، برق، گاز…) کنار فیلد */
export class KashiBillId extends KashiDigitsInput {
  protected kind: Kind = {
    label: () => msg().persianInput["bill-id"],
    maxDigits: 13,
    format: (d) => d,
    normalize: (d) => d.replace(/^0+/, ""),
    valid: (d) => isValidBillId(d),
    invalidMessage: () => msg().invalid.billId,
    placeholder: { fa: "۰۰۰۰۰۰۰۰۰۰۰۰۰", latin: "0000000000000" },
    digits: "fa",
    meta: (d) => {
      const s = isValidBillId(d) ? billService(d) : null;
      return s ? { text: msg().bill.service[s], className: "k-bill__service", service: s } : null;
    },
    detail: (d) => ({ service: isValidBillId(d) ? billService(d) : null }),
  };
}

/**
 * شناسهٔ پرداخت قبض: هر دو رقم کنترل بررسی می‌شوند (دومی با ویژگی bill-id) و مبلغ کنار فیلد می‌آید.
 * unit="rial" یا "toman" (پیش‌فرض) واحد نمایش مبلغ است.
 */
export class KashiPaymentId extends KashiDigitsInput {
  static observedAttributes = [...KashiDigitsInput.observedAttributes, "bill-id", "unit"];
  protected kind: Kind = {
    label: () => msg().persianInput["payment-id"],
    maxDigits: 13,
    format: (d) => d,
    normalize: (d) => d.replace(/^0+/, ""),
    valid: (d) => parseBill(this.getAttribute("bill-id") ?? "", d) !== null,
    invalidMessage: () => msg().invalid.paymentId,
    placeholder: { fa: "۰۰۰۰۰۰۰۰", latin: "00000000" },
    digits: "fa",
    meta: (d, host) => {
      const info = parseBill(host.getAttribute("bill-id") ?? "", d);
      if (!info) return null;
      const unit = host.getAttribute("unit") === "rial" ? "rial" : "toman";
      return { text: formatMoney(info.amount, { from: "rial", unit, locale: lang(), digits: this.digits }), className: "k-bill__amount" };
    },
    detail: (d) => ({ info: parseBill(this.getAttribute("bill-id") ?? "", d) }),
  };
  protected invalidText(touched: boolean): string | null {
    // تا شناسهٔ قبض معتبر نیامده، خطای شناسهٔ پرداخت نشان نده
    if (!isValidBillId(this.getAttribute("bill-id") ?? "")) return null;
    return super.invalidText(touched);
  }
  protected hintText(): string | null {
    return this.getAttribute("hint") ?? (isValidBillId(this.getAttribute("bill-id") ?? "") ? null : msg().bill.needBill);
  }
}

define("kashi-national-id", KashiNationalId, "block");
define("kashi-sayad", KashiSayad, "block");
define("kashi-bill-id", KashiBillId, "block");
define("kashi-payment-id", KashiPaymentId, "block");
define("kashi-economic-code", KashiEconomicCode, "block");
define("kashi-tax-id", KashiTaxId, "block");
define("kashi-legal-id", KashiLegalId, "block");
define("kashi-mobile", KashiMobile, "block");
define("kashi-landline", KashiLandline, "block");
define("kashi-card-number", KashiCardNumber, "block");
define("kashi-iban", KashiIban, "block");
define("kashi-postal-code", KashiPostalCode, "block");
define("kashi-price", KashiPrice, "block");
