"use client";

import { useId, type HTMLAttributes, type ReactNode } from "react";
import { faPricing } from "@kashi-ui/persian";
import { Button } from "./Button.js";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";
import { Money } from "./Money.js";
import { arr, headingTag, type HeadingLevel } from "./utils.js";

export interface PricingFeature {
  text: ReactNode;
  /** false: در این طرح نیست @default true */
  included?: boolean;
}

export interface PricingCardProps {
  name: string;
  description?: ReactNode;
  /** به تومان؛ ۰ «رایگان» و null «تماس بگیرید» */
  price: number | null;
  /** پیش از تخفیف */
  oldPrice?: number;
  /** کنار قیمت، مثل «ماهانه» یا «برای هر کاربر» */
  period?: ReactNode;
  /** زیر قیمت، مثل «پرداخت سالانه» */
  priceNote?: ReactNode;
  /** واحد نمایش @default "toman" */
  unit?: "toman" | "rial";
  /** واحد عددها @default "toman" */
  from?: "toman" | "rial";
  features?: (string | PricingFeature)[];
  /** طرح پیشنهادی؛ حاشیه و نشان می‌گیرد */
  featured?: boolean;
  /** متن نشان @default "پیشنهاد ما" وقتی featured است */
  badge?: ReactNode;
  /** طرح فعلی کاربر؛ دکمه غیرفعال می‌شود */
  current?: boolean;
  onSelect?: () => void;
  href?: string;
  actionLabel?: string;
  /** به‌جای دکمهٔ آماده */
  action?: ReactNode;
  /** @default 3 */
  headingLevel?: HeadingLevel;
  className?: string;
}

/** کارت یک طرح اشتراک: نام، قیمت، امکانات و دکمهٔ انتخاب */
export function PricingCard({
  name, description, price, oldPrice, period, priceNote, unit = "toman", from = "toman", features, featured, badge, current, onSelect, href, actionLabel, action, headingLevel, className,
}: PricingCardProps) {
  const M = useMessages({ pricing: faPricing }).pricing;
  const id = useId();
  const Title = headingTag(headingLevel, 3);
  const mark = badge ?? (featured ? M.featured : null);
  const list = arr(features);
  const label = current ? M.current : (actionLabel ?? (price === null ? M.ask : M.select));
  return (
    <article className={cx("k-pricing", className)} data-featured={featured ? "" : undefined} aria-labelledby={`${id}-n`}>
      <header className="k-pricing__head">
        <div className="k-pricing__top"><Title className="k-pricing__name" id={`${id}-n`}>{name}</Title>{mark && <span className="k-pricing__badge">{mark}</span>}</div>
        {description && <p className="k-pricing__description">{description}</p>}
      </header>
      <div className="k-pricing__price">
        {!!oldPrice && price !== null && oldPrice > price && <s className="k-pricing__was"><span className="k-sr-only">{M.was}: </span><Money value={oldPrice} unit={unit} from={from} size="sm" words={false} /></s>}
        <p className="k-pricing__now">
          {price === null || price === 0 ? <strong>{price === null ? M.ask : M.free}</strong> : <Money value={price} unit={unit} from={from} size="xl" words={false} />}
          {period && !!price && <span className="k-pricing__period">{period}</span>}
        </p>
        {priceNote && <p className="k-pricing__note">{priceNote}</p>}
      </div>
      {action ?? ((onSelect || href || current) && <Button block variant={featured && !current ? "primary" : "secondary"} disabled={current} href={current ? undefined : href} aria-label={`${label}: ${name}`} onClick={onSelect}>{label}</Button>)}
      {list.length > 0 && (
        <ul className="k-pricing__features" role="list" aria-label={M.features(name)}>
          {list.map((f, i) => {
            const { text, included = true } = typeof f === "string" ? { text: f } : f;
            return (
              <li key={i} data-off={included ? undefined : ""}>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={included ? "m5 10.5 3.2 3L15 7" : "M6 10h8"} /></svg>
                <span>{text}{!included && <span className="k-sr-only"> ({M.excluded})</span>}</span>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

/** چند طرح کنار هم؛ دکمه‌ها و فهرست امکانات در یک خط می‌نشینند */
export function PricingGrid({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("k-pricing-grid", className)} {...rest} />;
}
