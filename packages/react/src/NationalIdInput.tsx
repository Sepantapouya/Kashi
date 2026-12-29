"use client";

import { forwardRef, useState, type ReactNode } from "react";
import { isValidNationalId } from "@kashi-ui/persian";
import { Input, type InputProps } from "./Input.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { useDigitsInput } from "./useDigitsInput.js";
import { mergeRefs } from "./utils.js";
import { faInvalid } from "@kashi-ui/persian";

type Base = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "inputMode">;

export interface NationalIdInputProps extends Base {
  /** مقدار کنترل‌شده با ارقام لاتین، مثل "0013542419" */
  value?: string;
  defaultValue?: string;
  /** با هر تغییر: مقدار با ارقام لاتین و معتبر بودن آن */
  onValueChange?: (value: string, valid: boolean) => void;
  /** خط ارقام نمایشی @default "fa" */
  digits?: "fa" | "latin";
  /** @default "کد ملی معتبر نیست." */
  invalidMessage?: ReactNode;
}

/** فیلد کد ملی: ارقام فارسی و لاتین را می‌پذیرد، ۱۰ رقم را محدود و رقم کنترل را بررسی می‌کند. */
export const NationalIdInput = forwardRef<HTMLInputElement, NationalIdInputProps>(function NationalIdInput(
  { value, defaultValue = "", onValueChange, digits, invalidMessage, error, name, onBlur, placeholder, ...rest },
  ref,
) {
  const M = useMessages({ invalid: faInvalid });
  const { digits: D, locale } = useKashiLocale();
  digits ??= D;
  invalidMessage ??= M.invalid.nationalId;
  const [touched, setTouched] = useState(false);
  const { raw, shown, inputRef, handleChange } = useDigitsInput({ value, defaultValue, maxDigits: 10, format: (d) => d, digits, onReset: () => setTouched(false) });
  // خطا فقط پس از خروج از فیلد یا کامل شدن ۱۰ رقم نمایش داده می‌شود
  const showInvalid = raw.length > 0 && (touched || raw.length === 10) && !isValidNationalId(raw);

  return (
    <>
      <Input
        ref={mergeRefs(ref, inputRef)}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        placeholder={placeholder ?? (digits === "fa" ? "۰۰۰۰۰۰۰۰۰۰" : "0000000000")}
        value={shown}
        onChange={(e) => {
          const next = handleChange(e);
          onValueChange?.(next, isValidNationalId(next));
        }}
        onBlur={(e) => {
          setTouched(true);
          onBlur?.(e);
        }}
        error={error ?? (showInvalid ? invalidMessage : undefined)}
        {...rest}
      />
      {name && <input type="hidden" name={name} value={raw} />}
    </>
  );
});
