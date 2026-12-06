"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { getBankByCard, isValidCardNumber } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { mergeRefs, useDigitField } from "@/hooks/use-digit-field"

type CardNumberInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "onValueChange" | "type"> & {
  /** 16 Latin digits */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valid: boolean) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
  /** Shows the bank name from the first 6 digits @default true */
  showBank?: boolean
}

/** Iranian bank card number (شماره کارت): 16 digits in groups of 4, Luhn check, bank name */
function CardNumberInput({ value, defaultValue, onValueChange, digits, showBank = true, className, ref, ...props }: CardNumberInputProps) {
  const field = useDigitField({
    value,
    defaultValue,
    digits,
    maxLength: 16,
    format: (d) => d.replace(/(\d{4})(?=\d)/g, "$1 "),
    onValueChange: (v) => onValueChange?.(v, isValidCardNumber(v)),
  })
  const bank = showBank && field.digits.length >= 6 ? getBankByCard(field.digits) : null
  const invalid = field.digits.length === 16 && !isValidCardNumber(field.digits)
  return (
    <div data-slot="card-number-input" className="relative" dir="ltr">
      <Input
        placeholder={digits === "latin" ? "0000 0000 0000 0000" : "۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰"}
        aria-invalid={invalid || props["aria-invalid"] || undefined}
        {...props}
        {...field.inputProps}
        autoComplete="cc-number"
        ref={mergeRefs(ref, field.inputProps.ref)}
        className={cn("tabular-nums", showBank && "pe-28", className)}
      />
      {bank && (
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs" aria-live="polite">
          {bank.name}
        </span>
      )}
    </div>
  )
}

export { CardNumberInput }
