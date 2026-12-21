// صورتحساب رسمی و پیش‌فاکتور: همان نشانه‌گذاری k-invoice نسخهٔ React، آمادهٔ چاپ و PDF.
import { formatJalali, formatNumber, numberToWords } from "@kashi-ui/persian";
import { bool, define, digitsOf, esc, HTMLBase, lang, msg, num, headingTag } from "./base.js";
import { jsonAttr, toDate } from "./parts.js";

export interface InvoicePartyData {
  name: string;
  economicCode?: string;
  nationalId?: string;
  postalCode?: string;
  phone?: string;
  address?: string;
}
export interface InvoiceItemData {
  description: string;
  code?: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  discount?: number;
}
export interface InvoiceData {
  variant?: "official" | "proforma";
  number: string;
  /** Date یا YYYY-MM-DD */
  date: Date | string;
  validUntil?: Date | string;
  taxId?: string;
  seller: InvoicePartyData;
  buyer: InvoicePartyData;
  items: InvoiceItemData[];
  vatRate?: number;
  currency?: "rial" | "toman";
  notes?: string;
}

/** مبلغ ردیف به واحد کامل، مثل نسخهٔ React */
const lineTotal = (i: { quantity: number; unitPrice: number }) => Math.round(i.quantity * i.unitPrice);
const dt = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10)) : toDate(v));

/**
 * صورتحساب فروش (الگوی سامانهٔ مؤدیان) یا پیش‌فاکتور: داده از ویژگی data (JSON) یا element.data.
 * جمع، تخفیف، مالیات بر ارزش افزوده (vatRate، پیش‌فرض ۱۰)، مبلغ به حروف و جای مهر و امضا. signatures="false" و print-button="false".
 */
export class KashiInvoice extends HTMLBase {
  static observedAttributes = ["data", "signatures", "print-button", "heading-level"];
  private value: InvoiceData | null = null;

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "data") this.value = null;
    if (this.isConnected) this.render();
  }
  get data(): InvoiceData | null {
    const d = this.value ?? jsonAttr<InvoiceData | null>(this, "data", null);
    // پیش‌نویس فاکتور ممکن است هنوز فروشنده، خریدار یا ردیف نداشته باشد
    return d && { ...d, seller: d.seller ?? { name: "" }, buyer: d.buyer ?? { name: "" }, items: Array.isArray(d.items) ? d.items.filter(Boolean) : [] };
  }
  set data(v: InvoiceData | null) {
    this.value = v;
    if (this.isConnected) this.render();
  }

  /** جمع‌ها: جمع ردیف‌ها، تخفیف، مالیات و مبلغ قابل پرداخت */
  get totals() {
    const d = this.data;
    const items = d?.items ?? [];
    const subtotal = items.reduce((s, i) => s + lineTotal(i), 0);
    const discount = items.reduce((s, i) => s + (i.discount ?? 0), 0);
    const taxable = subtotal - discount;
    const vat = Math.round((taxable * (d?.vatRate ?? 10)) / 100);
    return { subtotal, discount, taxable, vat, payable: taxable + vat };
  }

  private render() {
    const d = this.data;
    if (!d) { this.innerHTML = ""; return; }
    const I = msg().invoice;
    const digits = digitsOf(this);
    const money = (v: number) => formatNumber(v, { digits });
    const date = (v: unknown) => { const x = dt(v); return x ? formatJalali(x, { locale: lang(), digits }) : ""; };
    const t = this.totals;
    const unit = (d.currency ?? "rial") === "rial" ? I.rial : I.toman;
    const hasDiscount = d.items.some((i) => i.discount);
    const row = (k: string, v: string | undefined, ltr = false, wide = false) => (v ? `<div${wide ? ' class="k-invoice__wide"' : ""}><dt>${esc(k)}</dt><dd${ltr ? ' class="k-invoice__num"' : ""}>${esc(ltr ? num(this, v) : v)}</dd></div>` : "");
    const party = (title: string, p: InvoicePartyData) => `<section class="k-invoice__party" aria-label="${esc(title)}"><${headingTag(this, 2, 1)} class="k-invoice__party-title">${esc(title)}</${headingTag(this, 2, 1)}><dl class="k-invoice__dl">${row(I.name, p.name)}${row(I.economicCode, p.economicCode, true)}${row(I.nationalId, p.nationalId, true)}${row(I.postal, p.postalCode, true)}${row(I.phone, p.phone, true)}${row(I.address, p.address, false, true)}</dl></section>`;
    const variant = d.variant ?? "official";
    const titleId = `${this.id || "kashi"}-invoice-title`;
    this.innerHTML = `<article class="k-invoice" data-variant="${variant}" aria-labelledby="${titleId}">
      <header class="k-invoice__head"><${headingTag(this, 2)} class="k-invoice__title" id="${titleId}">${esc(variant === "proforma" ? I.proforma : I.official)}</${headingTag(this, 2)}>
        <dl class="k-invoice__meta"><div><dt>${esc(I.number)}</dt><dd>${esc(num(this, d.number))}</dd></div><div><dt>${esc(I.date)}</dt><dd>${esc(date(d.date))}</dd></div>${variant === "proforma" && d.validUntil ? `<div><dt>${esc(I.validUntil)}</dt><dd>${esc(date(d.validUntil))}</dd></div>` : ""}${d.taxId ? `<div><dt>${esc(I.taxId)}</dt><dd dir="ltr" class="k-invoice__mono">${esc(d.taxId)}</dd></div>` : ""}</dl></header>
      <div class="k-invoice__parties">${party(I.seller, d.seller)}${party(I.buyer, d.buyer)}</div>
      <div class="k-invoice__table-wrap" role="region" tabindex="0" aria-label="${esc(I.description)}"><table class="k-invoice__table"><thead><tr><th scope="col" class="k-invoice__num-col">${esc(I.row)}</th><th scope="col">${esc(I.description)}</th><th scope="col" class="k-invoice__n">${esc(I.quantity)}</th><th scope="col" class="k-invoice__n">${esc(I.unitPrice)}</th>${hasDiscount ? `<th scope="col" class="k-invoice__n">${esc(I.discount)}</th>` : ""}<th scope="col" class="k-invoice__n">${esc(I.lineTotal)}</th></tr></thead><tbody>${d.items.map((it, i) => `<tr><td class="k-invoice__num-col">${num(this, i + 1)}</td><td>${esc(it.description)}${it.code ? `<span class="k-invoice__code" dir="ltr">${esc(num(this, it.code))}</span>` : ""}</td><td class="k-invoice__n">${money(it.quantity)}${it.unit ? `<span class="k-invoice__unit"> ${esc(it.unit)}</span>` : ""}</td><td class="k-invoice__n">${money(it.unitPrice)}</td>${hasDiscount ? `<td class="k-invoice__n">${it.discount ? money(it.discount) : "—"}</td>` : ""}<td class="k-invoice__n">${money(lineTotal(it) - (it.discount ?? 0))}</td></tr>`).join("")}</tbody></table></div>
      <div class="k-invoice__summary"><dl class="k-invoice__totals"><div><dt>${esc(I.subtotal)}</dt><dd>${money(t.subtotal)}</dd></div>${t.discount ? `<div><dt>${esc(I.totalDiscount)}</dt><dd>${money(t.discount)}</dd></div>` : ""}<div><dt>${esc(I.vat(num(this, d.vatRate ?? 10)))}</dt><dd>${money(t.vat)}</dd></div><div class="k-invoice__payable"><dt>${esc(I.payable)}</dt><dd>${money(t.payable)} <span class="k-invoice__cur">${esc(unit)}</span></dd></div></dl>${Math.abs(t.payable) < 1e15 ? `<p class="k-invoice__words">${esc(I.inWords(numberToWords(t.payable, { locale: lang() }), unit))}</p>` : ""}</div>
      ${d.notes ? `<section class="k-invoice__notes"><${headingTag(this, 2, 1)} class="k-invoice__party-title">${esc(I.notes)}</${headingTag(this, 2, 1)}><div>${esc(d.notes)}</div></section>` : ""}
      ${bool(this, "signatures", true) ? `<div class="k-invoice__signs"><div class="k-invoice__sign">${esc(I.sellerSign)}</div><div class="k-invoice__sign">${esc(I.buyerSign)}</div></div>` : ""}
      ${bool(this, "print-button", true) ? `<button type="button" class="k-btn k-btn--secondary k-btn--sm k-invoice__print"><svg viewBox="0 0 20 20" aria-hidden="true" width="16" height="16"><path d="M5.5 7.5V3h9v4.5M5.5 14H4a1.5 1.5 0 0 1-1.5-1.5v-3.5A1.5 1.5 0 0 1 4 7.5h12a1.5 1.5 0 0 1 1.5 1.5v3.5A1.5 1.5 0 0 1 16 14h-1.5M5.5 11.5h9V17h-9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>${esc(I.print)}</button>` : ""}
    </article>`;
    this.querySelector(".k-invoice__print")?.addEventListener("click", () => print());
  }
}

define("kashi-invoice", KashiInvoice, "block");
