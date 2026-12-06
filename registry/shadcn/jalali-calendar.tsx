"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { getIranHoliday, JALALI_MONTHS, jalaliMonthLength, jalaliWeekday, toFaDigits, toGregorian, toJalali, WEEKDAYS, WEEKDAYS_SHORT } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

type Month = { jy: number; jm: number }

type JalaliCalendarProps = Omit<React.ComponentProps<"div">, "onSelect" | "defaultValue"> & {
  selected?: Date
  onSelect?: (date: Date) => void
  /** Highlights a range: both ends like selected days, the days between with accent */
  range?: { from?: Date; to?: Date }
  /** Month shown first; defaults to the selected date or today */
  defaultMonth?: Date
  disabled?: (date: Date) => boolean
  /** Marks Fridays and fixed official holidays (نوروز، ۱۳ فروردین…) @default true */
  holidays?: boolean
  /** @default "fa" */
  digits?: "fa" | "latin"
}

const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const shiftMonth = ({ jy, jm }: Month, n: number): Month => {
  const i = jy * 12 + jm - 1 + n
  return { jy: Math.floor(i / 12), jm: (i % 12) + 1 }
}

/** Jalali (شمسی) month calendar with the shadcn Calendar look; week starts on Saturday, RTL arrow keys */
function JalaliCalendar({ selected, onSelect, range, defaultMonth, disabled, holidays = true, digits = "fa", className, ...props }: JalaliCalendarProps) {
  const today = React.useMemo(() => new Date(), [])
  const start = toJalali(defaultMonth ?? selected ?? range?.from ?? today)
  const picked = (d: Date) => sameDay(d, selected) || sameDay(d, range?.from) || sameDay(d, range?.to)
  const between = (d: Date) => !!range?.from && !!range?.to && d > range.from && d < range.to
  const [month, setMonth] = React.useState<Month>({ jy: start.jy, jm: start.jm })
  const [focused, setFocused] = React.useState<Date>(selected ?? today)
  const grid = React.useRef<HTMLDivElement>(null)
  const keyboard = React.useRef(false)
  const num = (n: number) => (digits === "fa" ? toFaDigits(n) : String(n))

  const first = toGregorian(month.jy, month.jm, 1)
  const length = jalaliMonthLength(month.jy, month.jm)
  const days = Array.from({ length }, (_, i) => addDays(first, i))
  const weeks: (Date | null)[][] = []
  let row: (Date | null)[] = Array(jalaliWeekday(first)).fill(null)
  for (const d of days) {
    row.push(d)
    if (row.length === 7) (weeks.push(row), (row = []))
  }
  if (row.length) weeks.push([...row, ...Array(7 - row.length).fill(null)])

  // the focused day always belongs to the shown month
  const inMonth = (d: Date) => {
    const j = toJalali(d)
    return j.jy === month.jy && j.jm === month.jm
  }
  const tabDay = inMonth(focused) ? focused : selected && inMonth(selected) ? selected : first

  React.useEffect(() => {
    if (!keyboard.current) return
    grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus()
    keyboard.current = false
  }, [focused, month])

  const moveFocus = (d: Date) => {
    keyboard.current = true
    setFocused(d)
    const j = toJalali(d)
    if (j.jy !== month.jy || j.jm !== month.jm) setMonth({ jy: j.jy, jm: j.jm })
  }
  const onKeyDown = (e: React.KeyboardEvent, d: Date) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl"
    const step: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }
    if (e.key in step) moveFocus(addDays(d, step[e.key]))
    else if (e.key === "Home") moveFocus(addDays(d, -jalaliWeekday(d)))
    else if (e.key === "End") moveFocus(addDays(d, 6 - jalaliWeekday(d)))
    else if (e.key === "PageUp" || e.key === "PageDown") {
      const j = toJalali(d)
      const m = shiftMonth(j, e.key === "PageUp" ? -1 : 1)
      moveFocus(toGregorian(m.jy, m.jm, Math.min(j.jd, jalaliMonthLength(m.jy, m.jm))))
    } else return
    e.preventDefault()
  }

  const nav = cn(buttonVariants({ variant: "outline" }), "size-7 bg-transparent p-0 opacity-60 hover:opacity-100")
  return (
    <div data-slot="jalali-calendar" dir="rtl" className={cn("bg-background w-fit p-3", className)} {...props}>
      <div className="relative flex h-7 items-center justify-center">
        <button type="button" className={cn(nav, "absolute start-0")} aria-label="ماه قبل" onClick={() => setMonth(shiftMonth(month, -1))}>
          <ChevronRightIcon className="size-4" />
        </button>
        <div className="text-sm font-medium" aria-live="polite">
          {JALALI_MONTHS[month.jm - 1]} {num(month.jy)}
        </div>
        <button type="button" className={cn(nav, "absolute end-0")} aria-label="ماه بعد" onClick={() => setMonth(shiftMonth(month, 1))}>
          <ChevronLeftIcon className="size-4" />
        </button>
      </div>
      <div role="grid" ref={grid} aria-label={`${JALALI_MONTHS[month.jm - 1]} ${num(month.jy)}`} className="mt-4">
        <div role="row" className="flex">
          {WEEKDAYS_SHORT.map((w, i) => (
            <div key={w} role="columnheader" aria-label={WEEKDAYS[i]} className="text-muted-foreground w-8 text-center text-[0.8rem] font-normal">
              {w}
            </div>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} role="row" className="mt-2 flex">
            {week.map((d, di) =>
              d ? (
                <div
                  key={di}
                  role="gridcell"
                  aria-selected={picked(d) || between(d)}
                  className={cn("size-8 p-0 text-center text-sm", between(d) && "bg-accent first:rounded-s-md last:rounded-e-md")}
                >
                  {(() => {
                    const holiday = holidays ? getIranHoliday(d) : null
                    const off = disabled?.(d) ?? false
                    return (
                      <button
                        type="button"
                        tabIndex={sameDay(d, tabDay) ? 0 : -1}
                        disabled={off}
                        title={holiday && holiday !== "جمعه" ? holiday : undefined}
                        data-selected={picked(d) || undefined}
                        data-today={(sameDay(d, today) && !picked(d)) || undefined}
                        onClick={() => {
                          setFocused(d)
                          onSelect?.(d)
                        }}
                        onKeyDown={(e) => onKeyDown(e, d)}
                        className={cn(
                          buttonVariants({ variant: "ghost" }),
                          "size-8 p-0 font-normal tabular-nums",
                          holiday && "text-destructive",
                          between(d) && "hover:bg-background/60 rounded-none",
                          "data-[today]:bg-accent data-[today]:text-accent-foreground",
                          "data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary data-[selected]:hover:text-primary-foreground",
                          "disabled:text-muted-foreground disabled:opacity-50",
                        )}
                      >
                        {num(toJalali(d).jd)}
                      </button>
                    )
                  })()}
                </div>
              ) : (
                <div key={di} role="gridcell" className="size-8" />
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export { JalaliCalendar }
