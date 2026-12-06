"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { isValidPlate, onlyDigits, PLATE_LETTERS, toFaDigits, type Plate } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"

const EMPTY: Plate = { first: "", letter: "", middle: "", region: "" }
const PARTS = [
  { key: "first", length: 2, label: "دو رقم اول" },
  { key: "middle", length: 3, label: "سه رقم وسط" },
  { key: "region", length: 2, label: "کد استان" },
] as const

type PlateInputProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: Plate
  defaultValue?: Plate
  onValueChange?: (plate: Plate, valid: boolean) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
  disabled?: boolean
  "aria-invalid"?: boolean
}

/** Iranian car plate (پلاک خودرو): ۱۲ ب ۳۴۵ ایران ۶۷, focus moves to the next part as you type */
function PlateInput({ value, defaultValue = EMPTY, onValueChange, digits = "fa", disabled, className, ...props }: PlateInputProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const plate = value ?? inner
  const refs = {
    first: React.useRef<HTMLInputElement>(null),
    middle: React.useRef<HTMLInputElement>(null),
    region: React.useRef<HTMLInputElement>(null),
    letter: React.useRef<HTMLSelectElement>(null),
  }
  const order = ["first", "letter", "middle", "region"] as const

  const update = (patch: Partial<Plate>) => {
    const next = { ...plate, ...patch }
    if (value === undefined) setInner(next)
    onValueChange?.(next, isValidPlate(next))
  }
  const focus = (key: (typeof order)[number] | undefined) => key && refs[key].current?.focus()
  const complete = order.every((k) => plate[k])
  const invalid = props["aria-invalid"] || (complete && !isValidPlate(plate))
  const show = (d: string) => (digits === "fa" ? toFaDigits(d) : d)

  const digitInput = ({ key, length, label }: (typeof PARTS)[number], small = false) => (
    <input
      key={key}
      ref={refs[key]}
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      disabled={disabled}
      maxLength={length}
      value={show(plate[key])}
      placeholder={show("0".repeat(length))}
      onChange={(e) => {
        const d = onlyDigits(e.target.value).slice(0, length)
        update({ [key]: d })
        if (d.length === length) focus(order[order.indexOf(key) + 1])
      }}
      onKeyDown={(e) => {
        if (e.key === "Backspace" && !plate[key]) focus(order[order.indexOf(key) - 1])
      }}
      style={{ width: `${length + 0.5}ch` }}
      className={cn("placeholder:text-muted-foreground/50 bg-transparent text-center font-semibold tabular-nums outline-none disabled:cursor-not-allowed", small ? "h-6 text-base leading-none" : "text-xl")}
    />
  )

  return (
    <div
      role="group"
      aria-label="پلاک خودرو"
      dir="ltr"
      data-slot="plate-input"
      aria-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      className={cn(
        "border-input bg-background dark:bg-input/30 inline-flex h-12 w-fit items-stretch overflow-hidden rounded-md border shadow-xs transition-[color,box-shadow]",
        "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        "aria-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <div aria-hidden className="bg-primary text-primary-foreground flex w-7 flex-col items-center justify-center text-[7px] leading-tight font-bold">
        <span>I.R.</span>
        <span>IRAN</span>
      </div>
      <div className="flex items-center gap-1 px-2">
        {digitInput(PARTS[0])}
        {/* a native select: the same in Radix and Base UI projects and the best picker on phones */}
        <select
          ref={refs.letter}
          aria-label="حرف پلاک"
          disabled={disabled}
          value={plate.letter}
          data-empty={!plate.letter || undefined}
          onChange={(e) => {
            update({ letter: e.target.value })
            if (e.target.value) focus("middle")
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") focus("first")
          }}
          className="hover:bg-accent focus-visible:bg-accent data-[empty]:text-muted-foreground/60 data-[empty]:text-sm h-8 min-w-11 cursor-pointer appearance-none rounded-sm bg-transparent px-1 text-center text-lg font-semibold outline-none disabled:cursor-not-allowed"
        >
          <option value="" disabled hidden>
            حرف
          </option>
          {PLATE_LETTERS.map((l) => (
            <option key={l} value={l} className="bg-[Canvas] text-[CanvasText]">
              {l}
            </option>
          ))}
        </select>
        {digitInput(PARTS[1])}
      </div>
      <div className="border-input flex flex-col items-center justify-center border-s px-2">
        <span aria-hidden className="text-muted-foreground text-[10px] leading-none">ایران</span>
        {digitInput(PARTS[2], true)}
      </div>
    </div>
  )
}

export { PlateInput, type Plate }
