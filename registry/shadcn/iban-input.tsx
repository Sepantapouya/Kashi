"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { getBankByIban, isValidIban } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { mergeRefs, useDigitField } from "@/hooks/use-digit-field"

type IbanInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "onValueChange" | "type"> & {
  /** "IR" + 24 digits, e.g. "IR820540102680020817909002" */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valid: boolean) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
  /** Shows the bank name @default true */
  showBank?: boolean
}

const strip = (v: string) => v.toUpperCase().replace(/^\s*IR/, "")

/** Iranian IBAN (شماره شبا): fixed IR prefix, 24 digits, ISO 13616 check, bank name */
function IbanInput({ value, defaultValue, onValueChange, digits, showBank = true, className, ref, ...props }: IbanInputProps) {
  const field = useDigitField({
    value: value === undefined ? undefined : strip(value),
    defaultValue: strip(defaultValue ?? ""),
    digits,
    maxLength: 24,
    normalize: strip,
    // IR12 3456 … → groups of 4 counted from IR
    format: (d) => (d.length <= 2 ? d : `${d.slice(0, 2)} ${d.slice(2).replace(/(\d{4})(?=\d)/g, "$1 ")}`),
    onValueChange: (v) => onValueChange?.(v ? `IR${v}` : "", isValidIban(`IR${v}`)),
  })
  const bank = showBank && field.digits.length >= 5 ? getBankByIban(field.digits) : null
  const invalid = field.digits.length === 24 && !isValidIban(`IR${field.digits}`)
  return (
    <div data-slot="iban-input" className="relative" dir="ltr">
      <span className="text-muted-foreground pointer-events-none absolute inset-y-0 start-3 flex items-center text-sm font-medium">IR</span>
      <Input
        placeholder={digits === "latin" ? "00 0000 0000 0000 0000 0000 00" : "۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰"}
        aria-invalid={invalid || props["aria-invalid"] || undefined}
        {...props}
        {...field.inputProps}
        ref={mergeRefs(ref, field.inputProps.ref)}
        className={cn("ps-9 tabular-nums", showBank && "pe-28", className)}
      />
      {bank && (
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs" aria-live="polite">
          {bank.name}
        </span>
      )}
    </div>
  )
}

export { IbanInput }
