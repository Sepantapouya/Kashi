"use client";

import { useId, type ReactNode } from "react";
import { formatJalali, formatNumber, numberToWords } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faInvoice } from "@kashi-ui/persian";
import { headingTag, type HeadingLevel, arr } from "./utils.js";

export interface InvoiceParty {
  name: string;
  /** کد اقتصادی (۱۰، ۱۱ یا ۱۲ رقم) */
  economicCode?: string;
  /** شناسهٔ ملی شرکت یا کد ملی شخص */
  nationalId?: string;
  postalCode?: string;
  phone?: string;
  address?: string;
}

export interface InvoiceItem {
  description: ReactNode;
  /** شناسهٔ کالا یا خدمت در سامانهٔ مؤدیان (اختیاری) */
  code?: string;
  quantity: number;
  /** واحد شمارش، مثل «عدد» یا «ساعت» */
  unit?: string;
  /** مبلغ واحد به واحد پول فاکتور */
  unitPrice: number;
  /** تخفیف این ردیف (مبلغ) */
  discount?: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discount: number;
  /** جمع پس از تخفیف (پایهٔ مالیات) */
  taxable: number;
  vat: number;
  payable: number;
}

/** مبلغ ردیف به واحد کامل: ۲٫۵ کیلو × ۳۳٬۳۳۳ ریال کسر ریال ندارد، و جمع ردیف‌ها با جمع کل و «به حروف» یکی می‌ماند */
const lineTotal = (i: InvoiceItem) => Math.round(i.quantity * i.unitPrice);

/** جمع‌های فاکتور: جمع ردیف‌ها، تخفیف، پایهٔ مالیات، مالیات بر ارزش افزوده (گرد به نزدیک‌ترین واحد) و مبلغ قابل پرداخت */
export function invoiceTotals(items: InvoiceItem[], vatRate = 10): InvoiceTotals {
  const subtotal = items.reduce((s, i) => s + lineTotal(i), 0);
  const discount = items.reduce((s, i) => s + (i.discount ?? 0), 0);
  const taxable = subtotal - discount;
  const vat = Math.round((taxable * vatRate) / 100);
  return { subtotal, discount, taxable, vat, payable: taxable + vat };
}

export interface InvoiceProps {
  /** «official» صورتحساب فروش (الگوی سامانهٔ مؤدیان) یا «proforma» پیش‌فاکتور @default "official" */
  variant?: "official" | "proforma";
  number: string;
  date: Date;
  /** فقط برای پیش‌فاکتور: تاریخ پایان اعتبار */
  validUntil?: Date;
  /** شمارهٔ مالیاتی ۲۲ نویسه‌ای که سامانهٔ مؤدیان می‌دهد */
  taxId?: string;
  seller: InvoiceParty;
  buyer: InvoiceParty;
  items: InvoiceItem[];
  /** نرخ مالیات و عوارض ارزش افزوده به درصد؛ نرخ سال جاری را خودتان بدهید @default 10 */
  vatRate?: number;
  /** واحد پول همهٔ مبلغ‌ها @default "rial" */
  currency?: "rial" | "toman";
  notes?: ReactNode;
  /** لوگو یا مهر فروشنده بالای فاکتور */
  logo?: ReactNode;
  /** سطح عنوان اصلی (۱ تا ۶)؛ با جای کامپوننت در ساختار عنوان‌های صفحه جور کنید (فروشنده، خریدار و توضیحات یک سطح پایین‌تر) @default 2 */
  headingLevel?: HeadingLevel;
  /** جای مهر و امضا @default true */
  signatures?: boolean;
  /** دکمهٔ «چاپ یا ذخیرهٔ PDF» (در چاپ دیده نمی‌شود) @default true */
  printButton?: boolean;
  /** محتوای اضافه پایین فاکتور، مثل QR پرداخت */
  footer?: ReactNode;
  className?: string;
}

/**
 * صورتحساب رسمی و پیش‌فاکتور: مشخصات فروشنده و خریدار با کد اقتصادی، ردیف‌ها با تخفیف، مالیات بر ارزش افزوده،
 * مبلغ به حروف و جای مهر و امضا. برای چاپ و PDF آماده است (‎@media print‎): «چاپ» مرورگر و «ذخیره به PDF».
 */
export function Invoice({
  variant = "official", number, date, validUntil, taxId, seller, buyer, items: itemsProp, vatRate = 10, currency = "rial",
  notes, logo, signatures = true, printButton = true, footer, headingLevel, className,
}: InvoiceProps) {
  const items = arr(itemsProp);
  const H = headingTag(headingLevel, 2);
  const H2 = headingTag(headingLevel, 2, 1);
  const M = useMessages({ invoice: faInvoice });
  const { locale, digits, n } = useKashiLocale();
  const I = M.invoice;
  const t = invoiceTotals(items, vatRate);
  const money = (v: number) => formatNumber(v, { digits });
  const dateText = (d: Date) => formatJalali(d, { locale, digits });
  const unitName = currency === "rial" ? I.rial : I.toman;
  const hasDiscount = items.some((i) => i.discount);
  const titleId = useId();

  // پیش‌نویس ممکن است هنوز فروشنده یا خریدار نداشته باشد
  const party = (title: string, p: InvoiceParty = { name: "" }) => (
    <section className="k-invoice__party" aria-label={title}>
      <H2 className="k-invoice__party-title">{title}</H2>
      <dl className="k-invoice__dl">
        <div><dt>{I.name}</dt><dd>{p.name}</dd></div>
        {p.economicCode && <div><dt>{I.economicCode}</dt><dd className="k-invoice__num">{n(p.economicCode)}</dd></div>}
        {p.nationalId && <div><dt>{I.nationalId}</dt><dd className="k-invoice__num">{n(p.nationalId)}</dd></div>}
        {p.postalCode && <div><dt>{I.postal}</dt><dd className="k-invoice__num">{n(p.postalCode)}</dd></div>}
        {p.phone && <div><dt>{I.phone}</dt><dd className="k-invoice__num">{n(p.phone)}</dd></div>}
        {p.address && <div className="k-invoice__wide"><dt>{I.address}</dt><dd>{p.address}</dd></div>}
      </dl>
    </section>
  );

  return (
    <article className={cx("k-invoice", className)} data-variant={variant} aria-labelledby={titleId}>
      <header className="k-invoice__head">
        {logo && <div className="k-invoice__logo">{logo}</div>}
        <H className="k-invoice__title" id={titleId}>{variant === "proforma" ? I.proforma : I.official}</H>
        <dl className="k-invoice__meta">
          <div><dt>{I.number}</dt><dd>{n(number ?? "")}</dd></div>
          <div><dt>{I.date}</dt><dd>{dateText(date)}</dd></div>
          {variant === "proforma" && validUntil && <div><dt>{I.validUntil}</dt><dd>{dateText(validUntil)}</dd></div>}
          {taxId && <div><dt>{I.taxId}</dt><dd dir="ltr" className="k-invoice__mono">{taxId}</dd></div>}
        </dl>
      </header>

      <div className="k-invoice__parties">
        {party(I.seller, seller ?? undefined)}
        {party(I.buyer, buyer ?? undefined)}
      </div>

      <div className="k-invoice__table-wrap" role="region" tabIndex={0} aria-label={I.description}>
        <table className="k-invoice__table">
          <thead>
            <tr>
              <th scope="col" className="k-invoice__num-col">{I.row}</th>
              <th scope="col">{I.description}</th>
              <th scope="col" className="k-invoice__n">{I.quantity}</th>
              <th scope="col" className="k-invoice__n">{I.unitPrice}</th>
              {hasDiscount && <th scope="col" className="k-invoice__n">{I.discount}</th>}
              <th scope="col" className="k-invoice__n">{I.lineTotal}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}>
                <td className="k-invoice__num-col">{n(i + 1)}</td>
                <td>
                  {it.description}
                  {it.code && <span className="k-invoice__code" dir="ltr">{n(it.code)}</span>}
                </td>
                <td className="k-invoice__n">{money(it.quantity)}{it.unit && <span className="k-invoice__unit"> {it.unit}</span>}</td>
                <td className="k-invoice__n">{money(it.unitPrice)}</td>
                {hasDiscount && <td className="k-invoice__n">{it.discount ? money(it.discount) : "—"}</td>}
                <td className="k-invoice__n">{money(lineTotal(it) - (it.discount ?? 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="k-invoice__summary">
        <dl className="k-invoice__totals">
          <div><dt>{I.subtotal}</dt><dd>{money(t.subtotal)}</dd></div>
          {t.discount > 0 && <div><dt>{I.totalDiscount}</dt><dd>{money(t.discount)}</dd></div>}
          <div><dt>{I.vat(n(vatRate))}</dt><dd>{money(t.vat)}</dd></div>
          <div className="k-invoice__payable"><dt>{I.payable}</dt><dd>{money(t.payable)} <span className="k-invoice__cur">{unitName}</span></dd></div>
        </dl>
        {Math.abs(t.payable) < 1e15 && <p className="k-invoice__words">{I.inWords(numberToWords(t.payable, { locale }), unitName)}</p>}
      </div>

      {notes && <section className="k-invoice__notes"><H2 className="k-invoice__party-title">{I.notes}</H2><div>{notes}</div></section>}

      {signatures && (
        <div className="k-invoice__signs">
          <div className="k-invoice__sign">{I.sellerSign}</div>
          <div className="k-invoice__sign">{I.buyerSign}</div>
        </div>
      )}
      {footer && <footer className="k-invoice__footer">{footer}</footer>}
      {printButton && (
        <button type="button" className="k-btn k-btn--secondary k-btn--sm k-invoice__print" onClick={() => window.print()}>
          <svg viewBox="0 0 20 20" aria-hidden="true" width="16" height="16"><path d="M5.5 7.5V3h9v4.5M5.5 14H4a1.5 1.5 0 0 1-1.5-1.5v-3.5A1.5 1.5 0 0 1 4 7.5h12a1.5 1.5 0 0 1 1.5 1.5v3.5A1.5 1.5 0 0 1 16 14h-1.5M5.5 11.5h9V17h-9z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          {I.print}
        </button>
      )}
    </article>
  );
}
