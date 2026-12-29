"use client";

import { forwardRef, useRef, useState, type ReactNode } from "react";
import { isValidTaxId, normalizeTaxId } from "@kashi-ui/persian";
import { Input, type InputProps } from "./Input.js";
import { useMessages } from "./KashiProvider.js";
import { useComposition } from "./useDigitsInput.js";
import { mergeRefs, useFormReset } from "./utils.js";
import { faInvalid } from "@kashi-ui/persian";

type Base = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "inputMode">;

export interface TaxIdInputProps extends Base {
  /** مقدار یکدست‌شده: ارقام لاتین و حروف بزرگ */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, valid: boolean) => void;
  invalidMessage?: ReactNode;
}

/**
 * شمارهٔ منحصربه‌فرد مالیاتی فاکتور (سامانهٔ مودیان): ۲۲ نویسه.
 * ارقام فارسی لاتین می‌شوند، حروف بزرگ و فاصله و خط تیره حذف؛ فقط شکل بررسی می‌شود.
 */
export const TaxIdInput = forwardRef<HTMLInputElement, TaxIdInputProps>(function TaxIdInput(
  { value, defaultValue = "", onValueChange, invalidMessage, error, name, onBlur, placeholder, ...rest },
  ref,
) {
  const M = useMessages({ invalid: faInvalid });
  invalidMessage ??= M.invalid.taxId;
  const [inner, setInner] = useState(() => normalizeTaxId(defaultValue).slice(0, 22));
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useFormReset(inputRef, () => { setInner(inner); setTouched(false); });
  const { draft, track } = useComposition(inputRef);
  const raw = value !== undefined ? normalizeTaxId(value).slice(0, 22) : inner;
  const showInvalid = raw.length > 0 && (touched || raw.length === 22) && !isValidTaxId(raw);
  return (
    <>
      <Input
        ref={mergeRefs(ref, inputRef)}
        type="text"
        variant="code"
        dir="ltr"
        placeholder={placeholder ?? "A1B2C3…"}
        value={draft ?? raw}
        onChange={(e) => {
          track(e);
          const next = normalizeTaxId(e.target.value).slice(0, 22);
          if (value === undefined) setInner(next);
          onValueChange?.(next, isValidTaxId(next));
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
