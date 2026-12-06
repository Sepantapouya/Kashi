"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { formatJalali } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { JalaliCalendar } from "@/components/ui/jalali-calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type JalaliDatePickerProps = Omit<React.ComponentProps<typeof JalaliCalendar>, "selected" | "onSelect" | "defaultValue"> & {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  /** @default "انتخاب تاریخ" */
  placeholder?: string
  /** Text on the button @default "long" (۱۶ آذر ۱۴۰۵) */
  format?: "numeric" | "long" | "full"
  disabledPicker?: boolean
  triggerClassName?: string
}

/** Jalali date picker: shadcn Button + Popover + JalaliCalendar */
function JalaliDatePicker({ value, defaultValue, onValueChange, placeholder = "انتخاب تاریخ", format = "long", digits, disabledPicker, triggerClassName, ...calendar }: JalaliDatePickerProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const date = value ?? inner
  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* className instead of asChild/render, so the same file works with Radix and Base UI */}
      <PopoverTrigger
        disabled={disabledPicker}
        data-empty={!date || undefined}
        className={cn(buttonVariants({ variant: "outline" }), "data-[empty]:text-muted-foreground w-[240px] justify-start text-start font-normal", triggerClassName)}
      >
        <CalendarIcon />
        {date ? formatJalali(date, { style: format, digits }) : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <JalaliCalendar
          {...calendar}
          digits={digits}
          selected={date}
          onSelect={(d) => {
            if (value === undefined) setInner(d)
            onValueChange?.(d)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { JalaliDatePicker }
