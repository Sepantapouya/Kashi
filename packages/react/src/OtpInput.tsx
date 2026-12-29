"use client";

import { forwardRef, useId, useRef, useState, type ReactNode } from "react";
import { onlyDigits, toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { Field, describedBy } from "./Field.js";
import { mergeRefs, useFormReset } from "./utils.js";
import { useKashiLocale } from "./KashiProvider.js";
import { useComposition } from "./useDigitsInput.js";

/** بیشترین شمار خانه‌های کد */
const MAX_LENGTH = 12;

export interface OtpInputProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** تعداد رقم @default 6 */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  /** وقتی همهٔ رقم‌ها وارد شد */
  onComplete?: (code: string) => void;
  /** @default "fa" */
  digits?: "fa" | "latin";
  /** خط فاصله بعد از این تعداد رقم، مثلاً 3 برای ۱۲۳-۴۵۶ */
  groupAfter?: number;
  size?: "sm" | "md";
  disabled?: boolean;
  /** فقط‌خواندنی: مقدار دیده و با فرم ارسال می‌شود ولی عوض نمی‌شود */
  readOnly?: boolean;
  autoFocus?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

/**
 * کد تأیید یک‌بارمصرف: یک input واقعی (نه شش input جدا)، پس چسباندن، پاک کردن،
 * صفحه‌خوان و پر شدن خودکار کد پیامکی (autocomplete="one-time-code") بی‌نقص کار می‌کنند.
 */
export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput(
  { label, hint, error, length = 6, value, defaultValue = "", onChange, onComplete, digits, groupAfter, size = "md", disabled, readOnly, autoFocus, name, id, className },
  ref,
) {
  const { digits: D } = useKashiLocale();
  digits ??= D;
  // length نامعتبر (Infinity، NaN، صفر، اعشاری) پیش‌تر خانه‌های بی‌پایان می‌ساخت و حافظه را پر می‌کرد
  length = Number.isInteger(length) && length >= 1 ? Math.min(length, MAX_LENGTH) : 6;
  const autoId = useId();
  const inputId = id ?? autoId;
  const [inner, setInner] = useState(() => onlyDigits(defaultValue).slice(0, length));
  const code = value !== undefined ? onlyDigits(value).slice(0, length) : inner;
  const [caret, setCaret] = useState(code.length);
  const inputRef = useRef<HTMLInputElement>(null);
  useFormReset(inputRef, () => { setInner(inner); setCaret(caret); });
  const { draft, track } = useComposition(inputRef);
  const d = (c: string) => (digits === "fa" ? toFaDigits(c) : c);
  const active = Math.min(caret, length - 1);

  const sync = () => setCaret(Math.min(inputRef.current?.selectionStart ?? code.length, length));

  const apply = (raw: string) => {
    const next = onlyDigits(raw).slice(0, length);
    if (value === undefined) setInner(next);
    onChange?.(next);
    setCaret(next.length);
    if (next.length === length && next !== code) onComplete?.(next);
  };

  return (
    <Field id={inputId} label={label} hint={hint} error={error} className={className}>
      <div className={cx("k-otp", size === "sm" && "k-otp--sm", !!error && "k-otp--invalid")} onClick={() => inputRef.current?.focus()}>
        <input
          ref={mergeRefs(ref, inputRef)}
          id={inputId}
          className="k-otp__input"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d*"
          maxLength={length * 2 /* ارقام فارسی و فاصله‌های چسبانده‌شده */}
          value={draft ?? code}
          disabled={disabled}
          readOnly={readOnly}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(inputId, hint, error)}
          onChange={(e) => {
            track(e);
            apply(e.target.value);
          }}
          onPaste={(e) => {
            // متن پیامک («کد تأیید شما: ۴۸۲۹۱۵») از maxLength بلندتر است و مرورگر پیش از onChange کوتاهش می‌کند؛
            // پس ارقام را خودمان از متن کامل برمی‌داریم
            if (readOnly || disabled) return;
            const digits = onlyDigits(e.clipboardData.getData("text"));
            if (!digits) return;
            e.preventDefault();
            apply(digits);
          }}
          onSelect={sync}
          onKeyUp={sync}
          onFocus={sync}
        />
        {Array.from({ length }, (_, i) => (
          <span key={i} style={{ display: "contents" }}>
            {!!groupAfter && i === groupAfter && <span className="k-otp__sep" aria-hidden="true" />}
            <span className="k-otp__slot" aria-hidden="true" data-filled={code[i] ? "" : undefined} data-active={i === active ? "" : undefined}>
              {code[i] ? d(code[i]) : ""}
            </span>
          </span>
        ))}
      </div>
      {name && <input type="hidden" name={name} value={code} />}
    </Field>
  );
});
