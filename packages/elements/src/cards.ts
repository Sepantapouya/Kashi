// نمایش‌های فارسی: کارت بانکی، رسید پرداخت و کاشی تاریخ شمسی.
import {
  bankName, formatCardNumber, formatIban, formatJalali, formatMoney, formatTime, getBankByCard, getIranHoliday, jalaliWeekday, numberToWords, onlyDigits,
  toISODate, toJalali, type Bank,
} from "@kashi-ui/persian";
import { afterParse, bool, calendarNames, define, digitsOf, emit, esc, HTMLBase, ICONS, lang, msg, num, uid, headingTag } from "./base.js";
import { copyText, cx, hasContent, icon, jsonAttr, toDate, unslotted } from "./parts.js";
import { toEnDigits } from "@kashi-ui/persian";

/** لوگوی بانک فقط هنگام نیاز بارگذاری می‌شود */
function loadLogo(bank: Bank | null | undefined, cb: (uri: string) => void) {
  if (!bank) return;
  import("@kashi-ui/bank-logos").then((m) => {
    const uri = m.bankLogoDataUri(bank.slug);
    if (uri) cb(uri);
  }).catch(() => {});
}

// ---------- کارت بانکی ----------
const COLORS: Record<string, string> = {
  mellat: "#b5172b", melli: "#0b3f7d", saderat: "#203b8c", tejarat: "#173c7a", sepah: "#0d56a0", pasargad: "#2a2418",
  saman: "#0a78b8", parsian: "#7f1c3c", keshavarzi: "#0d6b3a", maskan: "#d4600a", refah: "#0a5a94", "eghtesad-novin": "#5d2a86",
  ayandeh: "#5a3a26", shahr: "#b3232a", resalat: "#23853a", postbank: "#0a703a", dey: "#00676d", sina: "#1d4a92",
  karafarin: "#00877c", "mehr-iran": "#178e42", tosee: "#3b3f8f", gardeshgari: "#8a1f4c", "iran-zamin": "#6a1f7a", sarmayeh: "#2b2b6e",
};
const CHIP = '<svg class="k-bankcard__chip" viewBox="0 0 40 30" aria-hidden="true"><path d="M0 10H11Q14 10 14 7V0M0 20H11Q14 20 14 23V30M40 10H29Q26 10 26 7V0M40 20H29Q26 20 26 23V30M14 10H26V20H14ZM0 15H14M26 15H40"/></svg>';

/** کارت بانکی با رنگ و لوگوی بانک (از شش رقم اول)، شمارهٔ چهاررقمی، iban (شبا، زیر شمارهٔ کارت)، holder و expiry («08/05»)؛ masked ارقام میانی شمارهٔ کارت را می‌پوشاند؛ variant طرح کارت (tile، aurora، holo، metal، minimal، damavand، shamsa، geometric، banknote، poster، night، vertical) */
export class KashiBankCard extends HTMLBase {
  static observedAttributes = ["number", "iban", "holder", "expiry", "masked", "logo", "digits", "variant"];
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.isConnected && old !== next) this.render();
  }
  private render() {
    const M = msg(), locale = lang();
    const raw = onlyDigits(this.getAttribute("number") ?? "").slice(0, 16);
    const bank = getBankByCard(raw);
    const masked = bool(this, "masked");
    const shown = masked && raw.length === 16 ? `${raw.slice(0, 6)}******${raw.slice(12)}` : raw;
    const d = (s: string) => num(this, s);
    const exp = this.getAttribute("expiry");
    const holder = this.getAttribute("holder");
    const sheba = formatIban(this.getAttribute("iban") ?? "");
    const spoken = masked ? M.bankCard.endingIn(d(raw.slice(-4))) : d(formatCardNumber(raw));
    const color = bank ? COLORS[bank.slug] : undefined;
    const name = bank ? bankName(bank, locale) : M.bankCard.card;
    this.innerHTML = `<figure class="k-bankcard" data-variant="${esc(this.getAttribute("variant") || "tile")}"${color ? ` style="--k-bankcard-color: ${color}"` : ""} aria-label="${esc(`${bank ? M.bankCard.cardOf(name) : M.bankCard.card}${M.common.list}${spoken}`)}"><div class="k-bankcard__top"><span class="k-bankcard__bank">${esc(name)}</span>${CHIP}</div><div class="k-bankcard__number" dir="ltr" aria-hidden="true">${esc(d(shown.replace(/(.{4})(?=.)/g, "$1 ")))}</div>${sheba ? `<div class="k-bankcard__iban"><span class="k-sr-only">${esc(M.bankCard.iban)} </span><bdi dir="ltr">${esc(d(sheba))}</bdi></div>` : ""}<div class="k-bankcard__bottom"${holder || exp ? "" : ' aria-hidden="true"'}>${holder ? `<span class="k-bankcard__holder">${esc(holder)}</span>` : ""}${exp ? `<span class="k-bankcard__exp"><small>${esc(M.bankCard.expiry)}</small><span dir="ltr">${esc(d(exp))}</span></span>` : ""}</div></figure>`;
    if (this.getAttribute("logo") !== "false") {
      loadLogo(bank, (uri) => {
        const host = this.querySelector(".k-bankcard__bank");
        if (!host || host.querySelector("img") || getBankByCard(onlyDigits(this.getAttribute("number") ?? ""))?.slug !== bank?.slug) return;
        host.insertAdjacentHTML("afterbegin", `<img class="k-bankcard__logo" src="${uri}" alt="" width="28" height="28">`);
      });
    }
  }
}

// ---------- رسید پرداخت ----------
const RECEIPT_ICON = { success: ICONS.success, failed: ICONS.error, pending: ICONS.warning };
const COPY = icon('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>');
const CHECK = icon('<path d="m5 10.5 3.2 3L15 7"/>', 2);

/**
 * رسید پرداخت: status (success، failed، pending)، amount و unit با مبلغ به حروف، merchant، tracking-code با دکمهٔ کپی،
 * reference-id، card-number (پوشانده با لوگوی بانک) و date. rows='[["عنوان","مقدار"]]' ردیف‌های دیگر؛ محتوای خود عنصر دکمه‌های پایین.
 */
export class KashiReceipt extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["status", "amount", "unit", "heading", "description", "merchant", "tracking-code", "reference-id", "card-number", "date", "rows", "digits", "heading-level"];
  private actions: Node[] = [];
  private root: HTMLElement | null = null;
  private key = uid("kashi-receipt");
  private timer: ReturnType<typeof setTimeout> | undefined;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) {
        this.actions = unslotted(this);
        this.root = document.createElement("section");
        this.replaceChildren(this.root);
        this.root.addEventListener("click", async (e) => {
          const b = (e.target as Element).closest<HTMLButtonElement>("[data-copy]");
          if (!b || !(await copyText(this.getAttribute("tracking-code") ?? ""))) return;
          b.innerHTML = CHECK;
          b.setAttribute("aria-label", msg().copy.copied);
          clearTimeout(this.timer);
          this.timer = setTimeout(() => {
            b.innerHTML = COPY;
            b.setAttribute("aria-label", msg().receipt.copyTracking);
          }, 2000);
          emit(this, "kashi-copy", { value: this.getAttribute("tracking-code") });
        });
      }
      this.render();
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.root && old !== next) this.render();
  }
  private render() {
    const M = msg(), R = M.receipt, locale = lang(), digits = digitsOf(this);
    const status = (["success", "failed", "pending"].includes(this.getAttribute("status") ?? "") ? this.getAttribute("status") : "success") as keyof typeof RECEIPT_ICON;
    const amount = Number(this.getAttribute("amount") ?? 0) || 0;
    const unit = this.getAttribute("unit") === "rial" ? "rial" : "toman";
    const unitName = unit === "toman" ? M.money.toman : M.money.rial;
    const card = onlyDigits(this.getAttribute("card-number") ?? "");
    const bank = card ? getBankByCard(card) : null;
    const tracking = this.getAttribute("tracking-code");
    const ref = this.getAttribute("reference-id");
    const date = toDate(this.getAttribute("date"));
    const n = (s: string) => num(this, s);
    const rows: [string, string][] = [];
    const merchant = this.getAttribute("merchant");
    if (merchant) rows.push([esc(R.merchant), esc(merchant)]);
    if (tracking) rows.push([esc(R.tracking), `<span class="k-receipt__code"><span dir="ltr">${esc(n(tracking))}</span><button type="button" class="k-btn k-btn--tertiary k-btn--icon k-btn--xs" data-copy aria-label="${esc(R.copyTracking)}">${COPY}</button></span>`]);
    if (ref) rows.push([esc(R.reference), `<span dir="ltr">${esc(n(ref))}</span>`]);
    if (card) rows.push([esc(R.card), `<span class="k-receipt__card"><span dir="ltr" aria-label="${esc(`${bank ? bankName(bank, locale) : R.card} ${M.bankCard.endingIn(n(card.slice(-4)))}`)}">${esc(n(`${card.slice(0, 4)}-${card.slice(4, 6)}**-****-${card.slice(-4)}`))}</span></span>`]);
    if (date) rows.push([esc(R.date), esc(`${formatJalali(date, { style: "long", digits, locale })}${M.common.list}${R.at(n(formatTime({ hours: date.getHours(), minutes: date.getMinutes() })))}`)]);
    for (const [k, v] of jsonAttr<[string, string][]>(this, "rows", []).filter(Array.isArray)) rows.push([esc(k), esc(v)]);
    const root = this.root!;
    root.className = "k-receipt";
    root.dataset.status = status;
    root.setAttribute("aria-labelledby", `${this.key}-t`);
    const desc = this.getAttribute("description");
    root.innerHTML = `<div class="k-receipt__head"><span class="k-receipt__icon">${RECEIPT_ICON[status]}</span><${headingTag(this, 2)} class="k-receipt__title" id="${this.key}-t">${esc(this.getAttribute("heading") ?? R[status])}</${headingTag(this, 2)}>${desc ? `<p class="k-receipt__desc">${esc(desc)}</p>` : ""}<data value="${amount}" class="k-money k-money--xl k-receipt__amount"><span class="k-money__amount">${esc(formatMoney(amount, { unit, from: unit, digits, locale, showUnit: false }))}</span><span class="k-money__unit">${esc(unitName)}</span></data>${Math.abs(amount) < 1e15 ? `<p class="k-receipt__words">${esc(`${numberToWords(Math.round(amount), { locale })} ${unitName}`)}</p>` : ""}</div>${rows.length ? `<dl class="k-receipt__rows">${rows.map(([k, v]) => `<div class="k-receipt__row"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : ""}`;
    if (hasContent(this.actions)) {
      const a = document.createElement("div");
      a.className = "k-receipt__actions";
      a.append(...this.actions);
      root.append(a);
    }
    loadLogo(bank, (uri) => {
      const host = root.querySelector(".k-receipt__card");
      if (host && !host.querySelector("img")) host.insertAdjacentHTML("afterbegin", `<img src="${uri}" alt="" width="20" height="20">`);
    });
  }
}

// ---------- کاشی تاریخ ----------
const gregFa = new Intl.DateTimeFormat("fa-IR-u-ca-gregory-nu-arabext", { day: "numeric", month: "long", year: "numeric" });
const gregEn = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", year: "numeric" });
const parseDay = (v: string | null) => toDate(v);

/** کاشی تاریخ شمسی به شکل برگ تقویم: date (ISO)، مناسبت تعطیل رسمی (holidays="false" بدون آن)، معادل میلادی (gregorian="false") و size */
export class KashiDateTile extends HTMLBase {
  static observedAttributes = ["date", "holidays", "gregorian", "size", "digits"];
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.isConnected && old !== next) this.render();
  }
  private render() {
    const date = parseDay(this.getAttribute("date")) ?? new Date();
    const { jy, jm, jd } = toJalali(date);
    const { months, weekdays, friday } = calendarNames();
    const locale = lang();
    const holiday = this.getAttribute("holidays") !== "false" ? getIranHoliday(date, { locale }) : null;
    const occasion = holiday && holiday !== friday ? holiday : null;
    const size = this.getAttribute("size") ?? "md";
    const greg = this.getAttribute("gregorian") !== "false";
    let gtext = (locale === "en" ? gregEn : gregFa).format(date);
    if (locale !== "en" && digitsOf(this) === "latin") gtext = toEnDigits(gtext);
    this.innerHTML = `<time datetime="${toISODate(date)}" class="${cx("k-datetile", `k-datetile--${esc(size)}`)}"${holiday ? " data-holiday" : ""}><span class="k-datetile__head">${esc(months[jm - 1])} ${num(this, jy)}</span><span class="k-datetile__day">${num(this, jd)}</span><span class="k-datetile__weekday">${esc(weekdays[jalaliWeekday(date)])}</span>${occasion ? `<span class="k-datetile__occasion">${esc(occasion)}</span>` : ""}${greg ? `<span class="k-datetile__greg">${esc(gtext)}</span>` : ""}</time>`;
  }
}

define("kashi-bank-card", KashiBankCard, "block");
define("kashi-receipt", KashiReceipt, "block");
define("kashi-date-tile", KashiDateTile);
