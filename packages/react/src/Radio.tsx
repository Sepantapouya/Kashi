"use client";

import { createContext, forwardRef, useContext, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";
import { isDev, radioArrows, useFormReset } from "./utils.js";

interface Ctx { name: string; value: string | undefined; setValue: (v: string) => void; invalid?: boolean; disabled?: boolean; readOnly?: boolean }
const RadioCtx = createContext<Ctx | null>(null);

export interface RadioGroupProps {
  /** عنوان گروه (legend) */
  label: ReactNode;
  /** نام فیلد فرم؛ پیش‌فرض خودکار */
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** «list» (پیش‌فرض)، «inline» افقی، «cards» کارت‌های قابل‌انتخاب */
  variant?: "list" | "inline" | "cards";
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** فقط‌خواندنی: گزینهٔ انتخاب‌شده دیده و با فرم ارسال می‌شود ولی عوض نمی‌شود */
  readOnly?: boolean;
  className?: string;
  children: ReactNode;
}

/** گروه رادیو با fieldset و legend؛ پیمایش با کلیدهای جهت‌دار را مرورگر انجام می‌دهد */
export function RadioGroup({
  label, name, value, defaultValue, onChange, variant = "list", hint, error, required, disabled, readOnly, className, children,
}: RadioGroupProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const root = useRef<HTMLFieldSetElement>(null);
  useFormReset(root, () => setInner(inner));
  const current = value !== undefined ? value : inner;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset
      ref={root}
      className={cx("k-radio-group", variant !== "list" && `k-radio-group--${variant}`, className)}
      onKeyDown={radioArrows}
      aria-describedby={describedBy}
      aria-required={required || undefined}
      aria-invalid={error ? true : undefined}
      aria-readonly={readOnly || undefined}
      data-readonly={readOnly || undefined}
      disabled={disabled}
    >
      <legend className="k-label">
        {label}
        {required && <span className="k-label__required" aria-hidden="true">*</span>}
      </legend>
      <RadioCtx.Provider
        value={{
          name: name ?? id,
          value: current,
          invalid: !!error,
          disabled,
          readOnly,
          setValue: (v) => {
            if (readOnly) return;
            if (value === undefined) setInner(v);
            onChange?.(v);
          },
        }}
      >
        {children}
      </RadioCtx.Provider>
      {error && <p className="k-hint k-hint--error" id={`${id}-error`}>{error}</p>}
      {hint && <p className="k-hint" id={`${id}-hint`}>{hint}</p>}
    </fieldset>
  );
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  /** نشان کنار عنوان، مثل «پیشنهادی»؛ متن ساده به نشان برند تبدیل می‌شود. بیشتر برای variant="cards" */
  badge?: ReactNode;
  /** قیمت یا اطلاعات کوتاه در انتهای کارت، مثل «۴۹۰ هزار تومان / سال». بیشتر برای variant="cards" */
  meta?: ReactNode;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({ value, label, description, badge, meta, id, className, disabled, name, ...rest }, ref) {
  const ctx = useContext(RadioCtx);
  // بدون name مشترک، مرورگر رادیوها را یک گروه نمی‌داند و چند گزینه هم‌زمان انتخاب می‌شود
  if (!ctx && !name && isDev()) {
    console.warn("[kashi] <Radio> باید داخل <RadioGroup> باشد یا name داشته باشد؛ وگرنه چند گزینه هم‌زمان قابل‌انتخاب است.");
  }
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label className={cx("k-check", className)} htmlFor={inputId} data-readonly={ctx?.readOnly || undefined}>
      <input
        ref={ref}
        type="radio"
        className="k-radio"
        id={inputId}
        name={ctx?.name ?? name}
        value={value}
        checked={ctx ? ctx.value === value : undefined}
        onChange={() => ctx?.setValue(value)}
        disabled={disabled}
        aria-readonly={ctx?.readOnly || undefined}
        // خطای گروه روی هر دایره هم دیده شود (حلقهٔ قرمز در CSS با aria-invalid)
        aria-invalid={ctx?.invalid || undefined}
        aria-describedby={description ? `${inputId}-desc` : undefined}
        {...rest}
      />
      <span className="k-check__text">
        {badge != null && badge !== false ? (
          <span className="k-check__head">
            <span className="k-check__label">{label}</span>
            {typeof badge === "string" ? <span className="k-badge k-badge--brand k-badge--sm">{badge}</span> : badge}
          </span>
        ) : (
          <span className="k-check__label">{label}</span>
        )}
        {description && <span className="k-check__description" id={`${inputId}-desc`}>{description}</span>}
      </span>
      {meta != null && meta !== false && <span className="k-check__meta">{meta}</span>}
    </label>
  );
});
