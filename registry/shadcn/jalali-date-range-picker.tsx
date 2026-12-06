"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { formatJalali, jalaliRangePresets, type DateRange, type JalaliRangePresetId } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { JalaliCalendar } from "@/components/ui/jalali-calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const PRESET_LABELS: Record<JalaliRangePresetId, string> = {
  today: "امروز",
  "last-7": "۷ روز اخیر",
  "last-30": "۳۰ روز اخیر",
  "this-month": "این ماه",
  "last-month": "ماه قبل",
  "this-season": "این فصل",
  "last-season": "فصل قبل",
  "this-fiscal-year": "سال مالی جاری",
  "last-fiscal-year": "سال مالی قبل",
}

type JalaliDateRangePickerProps = {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange) => void
  /** Shortcuts beside the calendar; false hides them @default all nine */
  presets?: JalaliRangePresetId[] | false
  /** First month of the fiscal year (1 = Farvardin) @default 1 */
  fiscalStartMonth?: number
  disabled?: (date: Date) => boolean
  /** @default "fa" */
  digits?: "fa" | "latin"
  /** @default "انتخاب بازهٔ تاریخ" */
  placeholder?: string
  className?: string
}

/** Jalali date range picker for reports: two clicks on the calendar, or a preset (this month, last season, fiscal year…) */
function JalaliDateRangePicker({ value, defaultValue, onValueChange, presets, fiscalStartMonth = 1, disabled, digits, placeholder = "انتخاب بازهٔ تاریخ", className }: JalaliDateRangePickerProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  // first click of a new range, before the second one
  const [start, setStart] = React.useState<Date | null>(null)
  const range = value ?? inner
  const list = React.useMemo(() => {
    const all = jalaliRangePresets(new Date(), { fiscalStartMonth })
    return presets === false ? [] : presets ? all.filter((p) => presets.includes(p.id)) : all
  }, [presets, fiscalStartMonth])

  const commit = (r: DateRange) => {
    if (value === undefined) setInner(r)
    onValueChange?.(r)
    setStart(null)
    setOpen(false)
  }
  const pick = (d: Date) => {
    if (!start) return setStart(d)
    commit(d < start ? { from: d, to: start } : { from: start, to: d })
  }
  const fmt = (d: Date) => formatJalali(d, { style: "long", digits })
  const label = range ? (range.from.getTime() === range.to.getTime() ? fmt(range.from) : `${fmt(range.from)} تا ${fmt(range.to)}`) : placeholder

  return (
    <Popover
      open={open}
      onOpenChange={(o: boolean) => {
        setOpen(o)
        if (!o) setStart(null)
      }}
    >
      <PopoverTrigger
        data-empty={!range || undefined}
        className={cn(buttonVariants({ variant: "outline" }), "data-[empty]:text-muted-foreground min-w-[260px] justify-start text-start font-normal", className)}
      >
        <CalendarIcon />
        <span className="truncate">{label}</span>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto flex-col p-0 sm:flex-row" align="start">
        {list.length > 0 && (
          <div dir="rtl" className="flex flex-wrap gap-1 border-b p-2 sm:w-36 sm:flex-col sm:flex-nowrap sm:border-e sm:border-b-0">
            {list.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => commit({ from: p.from, to: p.to })}
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "justify-start font-normal")}
              >
                {PRESET_LABELS[p.id]}
              </button>
            ))}
          </div>
        )}
        <div>
          <JalaliCalendar disabled={disabled} digits={digits} range={start ? { from: start } : range} onSelect={pick} />
          <p className="text-muted-foreground px-3 pb-3 text-xs" dir="rtl" aria-live="polite">
            {start ? "روز پایان را انتخاب کنید" : "روز شروع را انتخاب کنید"}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { JalaliDateRangePicker, type DateRange }
