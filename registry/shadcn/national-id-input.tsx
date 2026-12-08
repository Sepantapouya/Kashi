"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { isValidNationalId } from "@kashi-ui/persian"

import { Input } from "@/components/ui/input"
import { mergeRefs, useDigitField } from "@/hooks/use-digit-field"

type NationalIdInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "onValueChange" | "type"> & {
  /** 10 Latin digits */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valid: boolean) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
}

/** Iranian national ID (کد ملی): 10 digits with check digit; marked invalid once all 10 are typed */
function NationalIdInput({ value, defaultValue, onValueChange, digits, ref, ...props }: NationalIdInputProps) {
  const field = useDigitField({
    value,
    defaultValue,
    digits,
    maxLength: 10,
    format: (d) => d.replace(/^(\d{3})(\d{1,6})?(\d)?$/, (_, a, b, c) => [a, b, c].filter(Boolean).join("-")),
    onValueChange: (v) => onValueChange?.(v, isValidNationalId(v)),
  })
  const invalid = field.digits.length === 10 && !isValidNationalId(field.digits)
  return (
    <Input
      data-slot="national-id-input"
      placeholder={digits === "latin" ? "000-000000-0" : "۰۰۰-۰۰۰۰۰۰-۰"}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      {...props}
      {...field.inputProps}
      ref={mergeRefs(ref, field.inputProps.ref)}
      className={props.className}
    />
  )
}

export { NationalIdInput }
