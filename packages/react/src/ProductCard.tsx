"use client";

import { useEffect, useRef, useState, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { faCommon, faProduct } from "@kashi-ui/persian";
import { Button } from "./Button.js";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { Money } from "./Money.js";
import { finite, headingTag, type HeadingLevel } from "./utils.js";

export interface ProductCardProps {
  title: string;
  /** صفحهٔ کالا؛ کل کارت با همین یک پیوند کلیک‌پذیر می‌شود */
  href?: string;
  /** نشانی عکس، یا هر عنصر مثل Image در Next.js */
  image?: ReactNode;
  /** @default "" (عنوان کالا همان‌جا خوانده می‌شود) */
  imageAlt?: string;
  /** نسبت عکس @default "1 / 1" */
  ratio?: string;
  /** قیمت نهایی به تومان؛ null یعنی «تماس بگیرید» */
  price: number | null;
  /** قیمت پیش از تخفیف؛ درصد تخفیف خودش حساب می‌شود */
  oldPrice?: number;
  /** واحد نمایش قیمت @default "toman" */
  unit?: "toman" | "rial";
  /** واحد عددهای price و oldPrice @default "toman" */
  from?: "toman" | "rial";
  rating?: number;
  reviews?: number;
  /** برچسب گوشهٔ عکس، مثل «تازه» */
  badge?: ReactNode;
  /** ۰ ناموجود؛ تا lowStock عدد مانده نوشته می‌شود */
  stock?: number;
  /** @default 3 */
  lowStock?: number;
  /** یک خط زیر عنوان: رنگ، وزن یا نام فروشنده */
  subtitle?: ReactNode;
  /** زیر قیمت، مثل «ارسال رایگان» */
  note?: ReactNode;
  /** «افزودن به سبد»؛ با Promise دکمه منتظر می‌ماند و نتیجه را می‌گوید */
  onAdd?: () => unknown;
  addLabel?: string;
  favorite?: boolean;
  onFavoriteChange?: (favorite: boolean) => void;
  /** «horizontal» عکس کنار متن، برای سبد و فهرست @default "vertical" */
  layout?: "vertical" | "horizontal";
  /** @default 3 */
  headingLevel?: HeadingLevel;
  /** کامپوننت پیوند مسیریاب @default "a" */
  as?: ElementType;
  className?: string;
}

const STAR = "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8z";

/** کارت کالا: عکس، قیمت با تخفیف، امتیاز، موجودی و افزودن به سبد؛ کل کارت یک پیوند است و دکمه‌ها جدا می‌مانند */
export function ProductCard({
  title, href, image, imageAlt = "", ratio = "1 / 1", price, oldPrice, unit = "toman", from = "toman", rating, reviews, badge, stock, lowStock = 3, subtitle, note,
  onAdd, addLabel, favorite, onFavoriteChange, layout = "vertical", headingLevel, as: LinkTag = "a", className,
}: ProductCardProps) {
  const { product: M, common } = useMessages({ product: faProduct, common: faCommon });
  const { n } = useKashiLocale();
  const Title = headingTag(headingLevel, 3);
  const [state, setState] = useState<"idle" | "adding" | "added" | "failed">("idle");
  const [liked, setLiked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; clearTimeout(timer.current); };
  }, []);
  const heart = favorite ?? liked, out = stock !== undefined && stock <= 0;
  // تخفیف کمتر از نیم درصد «۰٪» نوشته نمی‌شود و تخفیف ناقص هم «۱۰۰٪» نمی‌شود
  const percent = price !== null && oldPrice && oldPrice > price ? Math.min(price > 0 ? 99 : 100, Math.round((1 - price / oldPrice) * 100)) : 0;
  const score = rating !== undefined && Number.isFinite(rating) ? n(Math.round(rating * 10) / 10).replace(".", common.decimal) : null;
  const off = percent > 0 ? common.percent(n(percent)) : "";

  const add = async () => {
    if (state === "adding") return;
    clearTimeout(timer.current);
    setState("adding");
    try {
      await onAdd?.();
      if (!alive.current) return;
      setState("added");
      timer.current = setTimeout(() => setState("idle"), 2500);
    } catch {
      if (alive.current) setState("failed");
    }
  };
  return (
    <article className={cx("k-product", layout === "horizontal" && "k-product--horizontal", className)} data-out={out ? "" : undefined}>
      <div className="k-product__media" style={{ aspectRatio: ratio }}>
        {typeof image === "string" ? <img src={image} alt={imageAlt} loading="lazy" decoding="async" /> : image}
        {(off || badge) && <div className="k-product__badges">{off && <span className="k-product__off"><span aria-hidden="true">{off}</span><span className="k-sr-only">{M.off(off)}</span></span>}{badge && <span className="k-product__badge">{badge}</span>}</div>}
        {onFavoriteChange && (
          <button type="button" className="k-product__heart" aria-pressed={heart} aria-label={`${M.favorite}${common.list}${title}`} onClick={() => { setLiked(!heart); onFavoriteChange(!heart); }}>
            <svg viewBox="0 0 20 20" fill={heart ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" aria-hidden="true"><path d="M10 16.5S3.2 12.7 3.2 7.9A3.6 3.6 0 0 1 10 6.3a3.6 3.6 0 0 1 6.8 1.6c0 4.8-6.8 8.6-6.8 8.6Z" /></svg>
          </button>
        )}
      </div>
      <div className="k-product__body">
        <Title className="k-product__title">{href ? <LinkTag className="k-product__link" href={href}>{title}</LinkTag> : title}</Title>
        {subtitle && <p className="k-product__subtitle">{subtitle}</p>}
        {score && (
          <p className="k-product__rating">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={STAR} /></svg>
            <span aria-hidden="true">{score}</span><span className="k-sr-only">{M.rating(score, n(5))}</span>
            {!!finite(reviews) && <span className="k-product__reviews">{M.reviews(n(finite(reviews)))}</span>}
          </p>
        )}
        <div className="k-product__foot">
          <div className="k-product__price">
            {percent > 0 && <s className="k-product__was"><span className="k-sr-only">{M.was}: </span><Money value={oldPrice!} unit={unit} from={from} size="sm" words={false} /></s>}
            {price === null ? <span className="k-product__ask">{M.ask}</span> : <span className="k-product__now">{percent > 0 && <span className="k-sr-only">{M.now}: </span>}<Money value={price} unit={unit} from={from} words={false} /></span>}
          </div>
          {out ? <p className="k-product__stock" data-out="">{M.soldOut}</p> : stock !== undefined && stock <= lowStock ? <p className="k-product__stock">{M.low(n(stock))}</p> : null}
          {note && <p className="k-product__note">{note}</p>}
        </div>
        {onAdd && !out && (
          <Button className="k-product__add" variant="primary" size="sm" block loading={state === "adding"} loadingLabel={M.adding} data-copied={state === "added" ? "" : undefined} aria-label={`${addLabel ?? M.add}${common.list}${title}`} onClick={add}
            iconStart={state === "added" ? <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg> : undefined}>
            {state === "added" ? M.added : (addLabel ?? M.add)}
          </Button>
        )}
        <span className="k-sr-only" role="status">{state === "added" ? `${title}${common.list}${M.added}` : ""}</span>
        {state === "failed" && <p className="k-hint k-hint--error k-product__failed" role="alert">{M.failed}</p>}
      </div>
    </article>
  );
}

/** شبکهٔ کارت‌های کالا؛ تعداد ستون از پهنای جا می‌آید، نه از اندازهٔ صفحه */
export function ProductGrid({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("k-product-grid", className)} {...rest} />;
}
