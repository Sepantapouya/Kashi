"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { isValidPostalCode } from "@kashi-ui/persian"

import { Input } from "@/components/ui/input"
import { mergeRefs, useDigitField } from "@/hooks/use-digit-field"

type PostalCodeInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "onValueChange" | "type"> & {
  /** 10 Latin digits */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valid: boolean) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
}

/** Iranian postal code (کد پستی): 10 digits shown as ۱۲۳۴۵-۶۷۸۹۰, validated once complete */
function PostalCodeInput({ value, defaultValue, onValueChange, digits, ref, ...props }: PostalCodeInputProps) {
  const field = useDigitField({
    value,
    defaultValue,
    digits,
    maxLength: 10,
    format: (d) => (d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d),
    onValueChange: (v) => onValueChange?.(v, isValidPostalCode(v)),
  })
  const invalid = field.digits.length === 10 && !isValidPostalCode(field.digits)
  return (
    <Input
      placeholder={digits === "latin" ? "00000-00000" : "۰۰۰۰۰-۰۰۰۰۰"}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      {...props}
      {...field.inputProps}
      autoComplete="postal-code"
      ref={mergeRefs(ref, field.inputProps.ref)}
    />
  )
}

export { PostalCodeInput }
