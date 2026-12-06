"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
// Shared logic for Persian digit fields (national ID, card number, IBAN, mobile):
// accepts Persian, Arabic and Latin digits, stores Latin digits, shows Persian or Latin digits,
// and keeps the caret in place when the formatted text changes (e.g. spaces in a card number).
import * as React from "react"
import { onlyDigits, toFaDigits } from "@kashi-ui/persian"

export interface DigitFieldOptions {
  /** Latin digits only, e.g. "0012345678" */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Maximum number of digits */
  maxLength: number
  /** Adds separators to Latin digits, e.g. "6037 9911 …" */
  format?: (digits: string) => string
  /** Digits shown in the field @default "fa" */
  digits?: "fa" | "latin"
  /** Runs on the raw text before the digits are taken out (e.g. "+98912…" → "0912…") */
  normalize?: (text: string) => string
}

export function useDigitField({ value, defaultValue = "", onValueChange, maxLength, format = (d) => d, digits = "fa", normalize }: DigitFieldOptions) {
  const [inner, setInner] = React.useState(() => onlyDigits(defaultValue).slice(0, maxLength))
  const current = value !== undefined ? onlyDigits(value).slice(0, maxLength) : inner
  const ref = React.useRef<HTMLInputElement>(null)
  // number of digits before the caret, restored after the next render
  const caret = React.useRef<number | null>(null)

  const show = (d: string) => (digits === "fa" ? toFaDigits(format(d)) : format(d))
  const text = show(current)

  React.useLayoutEffect(() => {
    const el = ref.current
    if (caret.current === null || !el || document.activeElement !== el) return
    let seen = 0
    let pos = 0
    while (pos < text.length && seen < caret.current) {
      if (/[0-9۰-۹]/.test(text[pos])) seen++
      pos++
    }
    el.setSelectionRange(pos, pos)
    caret.current = null
  }, [text])

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    const raw = normalize ? normalize(el.value) : el.value
    let next = onlyDigits(raw).slice(0, maxLength)
    let before = onlyDigits(el.value.slice(0, el.selectionStart ?? el.value.length)).length
    // Backspace on a separator ("6037 |9911"): delete the digit before it instead
    if (next === current && el.value.length < text.length && before > 0) {
      next = current.slice(0, before - 1) + current.slice(before)
      before--
    }
    caret.current = before
    if (next === current) {
      // nothing to change (a letter, or a full field): put the text and caret back
      const pos = Math.min(text.length, Math.max(0, (el.selectionStart ?? 0) - (el.value.length - text.length)))
      el.value = text
      el.setSelectionRange(pos, pos)
      caret.current = null
      return
    }
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  return {
    digits: current,
    inputProps: {
      ref,
      value: text,
      onChange,
      inputMode: "numeric" as const,
      autoComplete: "off",
      dir: "ltr" as const,
      spellCheck: false,
    },
  }
}

/** Combines a forwarded ref with the field's own ref */
export function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const r of refs) {
      if (typeof r === "function") r(node)
      else if (r) (r as React.MutableRefObject<T | null>).current = node
    }
  }
}
