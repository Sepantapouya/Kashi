"use client";

import { useId, type ElementType, type ReactNode } from "react";
import { faLink, faSiteFooter } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { arr, headingTag, type HeadingLevel } from "./utils.js";

export interface FooterLink {
  label: string;
  href: string;
  /** در صفحهٔ تازه باز می‌شود */
  external?: boolean;
}
export interface FooterColumn {
  title: string;
  links: FooterLink[];
}
export interface FooterSocial {
  /** نام شبکه؛ برای صفحه‌خوان */
  label: string;
  href: string;
  icon: ReactNode;
}

export interface SiteFooterProps {
  /** نشان یا نام سایت */
  brand?: ReactNode;
  description?: ReactNode;
  columns?: FooterColumn[];
  phone?: string;
  email?: string;
  address?: ReactNode;
  social?: FooterSocial[];
  /** نماد اعتماد و مجوزها */
  trust?: ReactNode;
  copyright?: ReactNode;
  /** پیوندهای خط آخر: قوانین، حریم خصوصی */
  legal?: FooterLink[];
  /** کامپوننت پیوند مسیریاب @default "a" */
  linkAs?: ElementType;
  /** سطح عنوان ستون‌ها @default 2 */
  headingLevel?: HeadingLevel;
  className?: string;
}

/** پایین سایت: معرفی، ستون پیوندها، راه‌های تماس، نماد اعتماد و خط حق نشر */
export function SiteFooter({ brand, description, columns, phone, email, address, social, trust, copyright, legal, linkAs: A = "a", headingLevel, className }: SiteFooterProps) {
  const { siteFooter: M, link: L } = useMessages({ siteFooter: faSiteFooter, link: faLink });
  const { n } = useKashiLocale();
  const id = useId();
  const Title = headingTag(headingLevel, 2);
  const cols = arr(columns), nets = arr(social), last = arr(legal);
  const link = (l: FooterLink, i: number) => (
    <li key={i}>
      {l.external ? <a className="k-footer__link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<span className="k-sr-only"> ({L.newTab})</span></a> : <A className="k-footer__link" href={l.href}>{l.label}</A>}
    </li>
  );
  return (
    <footer className={cx("k-footer", className)} aria-label={M.label}>
      <div className="k-footer__main">
        {(brand || description || nets.length > 0) && (
          <div className="k-footer__about">
            {brand && <div className="k-footer__brand">{brand}</div>}
            {description && <p className="k-footer__description">{description}</p>}
            {nets.length > 0 && <ul className="k-footer__social" role="list" aria-label={M.social}>{nets.map((s) => <li key={s.href}><a href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">{s.icon}</a></li>)}</ul>}
          </div>
        )}
        {cols.map((c, i) => (
          <nav key={i} className="k-footer__column" aria-labelledby={`${id}-${i}`}>
            <Title className="k-footer__title" id={`${id}-${i}`}>{c.title}</Title>
            <ul role="list">{arr(c.links).map(link)}</ul>
          </nav>
        ))}
        {(phone || email || address) && (
          <address className="k-footer__column k-footer__contact">
            <Title className="k-footer__title">{M.contact}</Title>
            <ul role="list">
              {phone && <li><span className="k-sr-only">{M.phone}: </span><a className="k-footer__link" href={`tel:${phone.replace(/[^\d+]/g, "")}`} dir="ltr">{n(phone)}</a></li>}
              {email && <li><span className="k-sr-only">{M.email}: </span><a className="k-footer__link" href={`mailto:${email}`} dir="ltr">{email}</a></li>}
              {address && <li className="k-footer__address"><span className="k-sr-only">{M.address}: </span>{address}</li>}
            </ul>
          </address>
        )}
        {trust && <div className="k-footer__trust">{trust}</div>}
      </div>
      {(copyright || last.length > 0) && (
        <div className="k-footer__end">
          {copyright && <p className="k-footer__copyright">{copyright}</p>}
          {last.length > 0 && <nav aria-label={M.legal}><ul className="k-footer__legal" role="list">{last.map(link)}</ul></nav>}
        </div>
      )}
    </footer>
  );
}
