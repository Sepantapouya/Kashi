"use client";

import { finite, radioArrows, useFormReset } from "./utils.js";
import { useId, useRef, useState } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faRating } from "@kashi-ui/persian";

export interface RatingProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** @default 5 */
  max?: number;
  /** فقط نمایش؛ مقدار اعشاری مثل ۴٫۵ نیم‌ستاره نشان می‌دهد */
  readOnly?: boolean;
  /** نمایش عدد کنار ستاره‌ها */
  showValue?: boolean;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** ستاره یا قلب @default "star" */
  icon?: "star" | "heart";
  /** کلیک دوباره روی همان امتیاز آن را پاک می‌کند (مقدار صفر) */
  clearable?: boolean;
  /** @default "امتیاز" */
  label?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  /** نام هر ستاره برای صفحه‌خوان @default (n, max) => «n از max» */
  starLabel?: (n: number, max: number) => string;
}

const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 20.5C6.6 16.6 3 13.3 3 9.2 3 6.4 5.1 4.4 7.7 4.4c1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.6 0 4.7 2 4.7 4.8 0 4.1-3.6 7.4-9 11.3Z" />
    <path className="k-rating__half" fill="none" d="M12 20.5C6.6 16.6 3 13.3 3 9.2 3 6.4 5.1 4.4 7.7 4.4c1.7 0 3.3.9 4.3 2.4Z" />
  </svg>
);
const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8z" />
    {/* نیمهٔ ابتدایی ستاره برای امتیاز اعشاری؛ در RTL سمت راست */}
    <path className="k-rating__half" fill="none" d="M12 2.8v14.3l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8z" />
  </svg>
);


/** امتیاز ستاره‌ای؛ قابل‌انتخاب با رادیوهای بومی (←→) یا فقط‌خواندنی */
export function Rating({
  value, defaultValue = 0, onChange, max = 5, readOnly, showValue, size = "md", label, name, disabled, className, icon = "star", clearable,
  starLabel,
}: RatingProps) {
  const M = useMessages({ common: faCommon, rating: faRating });
  const { n: N } = useKashiLocale();
  const fa = (x: number) => N(x).replace(".", M.common.decimal);
  label ??= M.rating.label;
  starLabel ??= (a: number, b: number) => M.common.of(fa(a), fa(b));
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const [hover, setHover] = useState<number | null>(null);
  const root = useRef<HTMLFieldSetElement>(null);
  useFormReset(root, () => setInner(inner));
  const current = finite(value ?? inner);
  const shown = hover ?? current;
  // max نامعتبر (Infinity، منفی، اعشاری، NaN) پیش‌تر «Invalid array length» می‌داد و کل صفحه را می‌انداخت
  max = Number.isFinite(max) && max >= 1 ? Math.min(Math.floor(max), 100) : 5;
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  const Mark = icon === "heart" ? Heart : Star;
  const cls = cx("k-rating", icon === "heart" && "k-rating--heart", size !== "md" && `k-rating--${size}`, className);

  if (readOnly) {
    return (
      <span className={cls} data-readonly="" role="img" aria-label={`${label}: ${starLabel(current, max)}`}>
        {stars.map((n) => (
          <span key={n} className="k-rating__star" data-filled={n <= Math.floor(current) ? "" : undefined} data-half={n === Math.ceil(current) && current % 1 >= 0.25 ? "" : undefined}>
            <Mark />
          </span>
        ))}
        {showValue && <span className="k-rating__value" aria-hidden="true">{fa(current)}</span>}
      </span>
    );
  }

  return (
    <fieldset ref={root} className={cls} onKeyDown={radioArrows} onPointerLeave={() => setHover(null)}>
      <legend className="k-sr-only">{label}</legend>
      {stars.map((n) => (
        <label key={n} className="k-rating__star" data-filled={n <= shown ? "" : undefined} onPointerEnter={() => !disabled && setHover(n)}>
          <input
            type="radio"
            className="k-sr-only"
            name={name ?? id}
            value={n}
            checked={current === n}
            disabled={disabled}
            aria-label={starLabel(n, max)}
            onClick={() => {
              if (!clearable || current !== n) return;
              if (value === undefined) setInner(0);
              setHover(null);
              onChange?.(0);
            }}
            onChange={() => {
              if (value === undefined) setInner(n);
              onChange?.(n);
            }}
          />
          <Mark />
        </label>
      ))}
      {showValue && <span className="k-rating__value" aria-hidden="true">{fa(current)}</span>}
    </fieldset>
  );
}
