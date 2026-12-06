"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { numberToWords } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { mergeRefs, useDigitField } from "@/hooks/use-digit-field"

type PriceInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "onValueChange" | "type"> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  /** Unit shown after the number and in the words line @default "toman" */
  unit?: "toman" | "rial"
  /** Shows the amount in Persian words under the field @default true */
  showWords?: boolean
  /** @default "fa" */
  digits?: "fa" | "latin"
  /** Largest number of digits @default 15 */
  maxDigits?: number
}

const UNIT = { toman: "تومان", rial: "ریال" }
const str = (n?: number | null) => (n === null || n === undefined ? "" : String(Math.trunc(n)))

/** Price field (مبلغ): thousands separators as you type, toman or rial, and the amount in words */
function PriceInput({ value, defaultValue, onValueChange, unit = "toman", showWords = true, digits = "fa", maxDigits = 15, className, ref, ...props }: PriceInputProps) {
  const words = React.useId()
  const field = useDigitField({
    value: value === undefined ? undefined : str(value),
    defaultValue: str(defaultValue),
    digits,
    maxLength: maxDigits,
    normalize: (t) => t.replace(/^[\s0۰٠]+(?=.)/, ""),
    format: (d) => d.replace(/\B(?=(\d{3})+(?!\d))/g, digits === "fa" ? "٬" : ","),
    onValueChange: (v) => onValueChange?.(v ? Number(v) : null),
  })
  const amount = field.digits ? Number(field.digits) : null
  return (
    <div data-slot="price-input" className="grid gap-1.5">
      <div className="relative" dir="ltr">
        <Input
          placeholder={digits === "fa" ? "۰" : "0"}
          aria-describedby={showWords ? words : undefined}
          {...props}
          {...field.inputProps}
          ref={mergeRefs(ref, field.inputProps.ref)}
          className={cn("pe-16 tabular-nums", className)}
        />
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm">{UNIT[unit]}</span>
      </div>
      {showWords && (
        <p id={words} className="text-muted-foreground min-h-4 text-xs" aria-live="polite">
          {amount ? `${numberToWords(amount)} ${UNIT[unit]}` : ""}
        </p>
      )}
    </div>
  )
}

export { PriceInput }
