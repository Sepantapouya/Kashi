"use client";

import { useId, useState, type ReactNode } from "react";
import { faCommon, faSources, safeUrl, siteName } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { Tooltip } from "./Tooltip.js";
import { arr, finite, useHeldFocus } from "./utils.js";

export interface Source {
  id?: string;
  title: string;
  /** نشانی http یا نسبی؛ نشانی ناامن (javascript:) پیوند نمی‌شود */
  url?: string;
  /** تکه‌ای از متن منبع */
  snippet?: ReactNode;
  /** نام سایت یا سند @default دامنهٔ url */
  site?: string;
  /** تاریخ یا هر متن کوتاه، مثل «۱۲ آذر ۱۴۰۵» */
  meta?: ReactNode;
}

export interface SourcesProps {
  items: Source[];
  /** بیش از این تعداد پشت دکمهٔ «n منبع دیگر» می‌رود @default 4 */
  max?: number;
  /** «cards» کنار هم، «list» زیر هم با تکهٔ متن، «chips» یک خط کوچک @default "cards" */
  layout?: "cards" | "list" | "chips";
  /** @default "منابع" */
  label?: string;
  /** پیشوند شناسهٔ هر منبع تا Citation با href="#…" به آن برود، مثل "s" برای s-1 */
  idPrefix?: string;
  className?: string;
}

/** منابع پاسخ دستیار با شماره، سایت و عنوان؛ شماره‌ها همان شماره‌های Citation داخل متن‌اند */
export function Sources({ items: itemsProp, max = 4, layout = "cards", label, idPrefix, className }: SourcesProps) {
  const M = useMessages({ sources: faSources }).sources;
  const { n } = useKashiLocale();
  const id = useId();
  const root = useHeldFocus<HTMLElement>();
  const [all, setAll] = useState(false);
  const items = arr(itemsProp);
  if (!items.length) return null;
  // دکمه‌ای که فقط یک منبع را پنهان کند جای همان منبع را می‌گیرد
  const cut = items.length > max + 1;
  const shown = cut && !all ? items.slice(0, Math.max(1, max)) : items;
  return (
    <section ref={root} className={cx("k-sources", className)} data-layout={layout} aria-labelledby={`${id}-t`}>
      <p className="k-sources__label" id={`${id}-t`}>{label ?? M.label} <span className="k-sources__count">{n(items.length)}</span></p>
      <ol className="k-sources__list" role="list" id={`${id}-l`}>
        {shown.map((s, i) => {
          const href = safeUrl(s.url), site = s.site ?? siteName(s.url);
          const body = (
            <>
              <span className="k-sources__head"><span className="k-sources__n">{n(i + 1)}</span>{site && <bdi className="k-sources__site">{site}</bdi>}{s.meta && <span className="k-sources__meta">{s.meta}</span>}</span>
              <span className="k-sources__title" dir="auto">{s.title}</span>
            </>
          );
          return (
            <li key={s.id ?? i} id={idPrefix ? `${idPrefix}-${i + 1}` : undefined} className="k-sources__item" tabIndex={idPrefix ? -1 : undefined}>
              {href ? <a className="k-sources__link" href={href} target={/^https?:/i.test(href) ? "_blank" : undefined} rel="noopener noreferrer nofollow">{body}</a> : <div className="k-sources__link">{body}</div>}
              {layout === "list" && s.snippet && <p className="k-sources__snippet" dir="auto">{s.snippet}</p>}
            </li>
          );
        })}
      </ol>
      {cut && (
        <button type="button" className="k-btn k-btn--tertiary k-btn--sm k-sources__more" aria-expanded={all} aria-controls={`${id}-l`} onClick={() => setAll(!all)}>
          {all ? M.less : M.more(n(items.length - shown.length))}
        </button>
      )}
    </section>
  );
}

export interface CitationProps {
  /** شمارهٔ منبع، از ۱ */
  index: number;
  source?: Source;
  /** مقصد دلخواه، مثل "#s-1" برای رفتن به همان منبع در فهرست @default نشانی منبع */
  href?: string;
  className?: string;
}

/** شمارهٔ منبع داخل متن پاسخ؛ با hover و فوکوس عنوان منبع را نشان می‌دهد */
export function Citation({ index, source, href, className }: CitationProps) {
  const { sources: M, common } = useMessages({ sources: faSources, common: faCommon });
  const { n } = useKashiLocale();
  const num = n(finite(index) || 1); // شماره‌ای که نرسیده «undefined» نوشته نمی‌شود
  const to = safeUrl(href ?? source?.url), title = source?.title ?? "", site = source?.site ?? siteName(source?.url);
  const label = title ? M.source(num, title) : M.source(num, site || num);
  const out = !!to && /^https?:/i.test(to);
  const mark = to
    ? <a className={cx("k-cite", className)} href={to} target={out ? "_blank" : undefined} rel={out ? "noopener noreferrer nofollow" : undefined} aria-label={label}>{num}</a>
    : <button type="button" className={cx("k-cite", className)} aria-label={label}>{num}</button>;
  return title ? <Tooltip content={site ? `${title}${common.list}${site}` : title}>{mark}</Tooltip> : mark;
}
