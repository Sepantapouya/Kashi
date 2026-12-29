"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { getMobileOperator, isValidMobile, normalizeMobile } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { mergeRefs, useDigitField } from "@/hooks/use-digit-field"

type MobileInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "onValueChange" | "type"> & {
  /** "09121234567" */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valid: boolean) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
  /** Shows the operator (همراه اول، ایرانسل، رایتل) @default true */
  showOperator?: boolean
}

/** Iranian mobile number: accepts +98, 0098 and 912…, stores 09xxxxxxxxx */
function MobileInput({ value, defaultValue, onValueChange, digits, showOperator = true, className, ref, ...props }: MobileInputProps) {
  const field = useDigitField({
    value,
    defaultValue,
    digits,
    maxLength: 11,
    normalize: normalizeMobile,
    format: (d) => d.replace(/^(\d{4})(\d{1,3})?(\d{1,4})?$/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" ")),
    onValueChange: (v) => onValueChange?.(v, isValidMobile(v)),
  })
  const operator = showOperator && field.digits.length >= 4 ? getMobileOperator(field.digits) : null
  const invalid = field.digits.length === 11 && !isValidMobile(field.digits)
  return (
    <div data-slot="mobile-input" className="relative" dir="ltr">
      <Input
        type="tel"
        placeholder={digits === "latin" ? "0912 345 6789" : "۰۹۱۲ ۳۴۵ ۶۷۸۹"}
        {...props}
        aria-invalid={invalid || props["aria-invalid"] || undefined}
        {...field.inputProps}
        autoComplete="tel-national"
        ref={mergeRefs(ref, field.inputProps.ref)}
        className={cn(showOperator && "pe-24", className)}
      />
      {operator && (
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs" aria-live="polite">
          {operator.name}
        </span>
      )}
    </div>
  )
}

export { MobileInput }
