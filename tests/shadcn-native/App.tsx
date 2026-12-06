import * as React from "react"
import type { DateRange, Plate } from "@kashi-ui/persian"

import { BillInput } from "@/components/ui/bill-input"
import { JalaliDateRangePicker } from "@/components/ui/jalali-date-range-picker"
import { PostalCodeInput } from "@/components/ui/postal-code-input"
import { PriceInput } from "@/components/ui/price-input"

import { CardNumberInput } from "@/components/ui/card-number-input"
import { IbanInput } from "@/components/ui/iban-input"
import { JalaliCalendar } from "@/components/ui/jalali-calendar"
import { JalaliDatePicker } from "@/components/ui/jalali-date-picker"
import { MobileInput } from "@/components/ui/mobile-input"
import { NationalIdInput } from "@/components/ui/national-id-input"
import { PlateInput } from "@/components/ui/plate-input"
import { Button } from "@/components/ui/button"

function Row({ label, children, group }: { label: string; children: React.ReactNode; group?: boolean }) {
  // pickers open a popover, so they sit in a group rather than inside a <label>
  const Tag = group ? "div" : "label"
  return (
    <Tag className="grid gap-2">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </Tag>
  )
}

export function App() {
  const [state, setState] = React.useState<Record<string, unknown>>({})
  const set = (k: string) => (v: unknown, valid?: boolean) => setState((s) => ({ ...s, [k]: valid === undefined ? v : { v, valid } }))
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 6))
  return (
    <div dir="rtl" lang="fa" className="mx-auto grid min-h-svh max-w-3xl gap-8 p-8 md:grid-cols-2">
      <div className="grid content-start gap-5">
        <h1 className="text-xl font-semibold">کاشی برای shadcn/ui</h1>
        <Row label="کد ملی"><NationalIdInput onValueChange={set("nationalId")} /></Row>
        <Row label="شماره موبایل"><MobileInput onValueChange={set("mobile")} /></Row>
        <Row label="شماره کارت"><CardNumberInput onValueChange={set("card")} /></Row>
        <Row label="شماره شبا"><IbanInput onValueChange={set("iban")} /></Row>
        <Row label="پلاک خودرو" group><PlateInput onValueChange={(p: Plate, valid) => set("plate")(p, valid)} /></Row>
        <Row label="تاریخ تحویل" group><JalaliDatePicker onValueChange={(d) => set("date")(d.toLocaleDateString("en-CA"))} /></Row>
        <Row label="کد پستی"><PostalCodeInput onValueChange={set("postal")} /></Row>
        <Row label="مبلغ"><PriceInput onValueChange={set("price")} /></Row>
        <Row label="بازهٔ گزارش" group><JalaliDateRangePicker onValueChange={(r: DateRange) => set("range")([r.from.toLocaleDateString("en-CA"), r.to.toLocaleDateString("en-CA")])} /></Row>
        <div className="grid gap-2">
          <span className="text-sm font-medium">پرداخت قبض</span>
          <BillInput onValueChange={(v, info) => set("bill")({ ...v, info })} />
        </div>
        <Button>ثبت</Button>
      </div>
      <div className="grid content-start gap-5">
        <JalaliCalendar className="rounded-lg border" selected={date} onSelect={setDate} />
        <pre id="state" dir="ltr" className="bg-muted rounded-md p-3 text-xs">{JSON.stringify(state, null, 1)}</pre>
      </div>
    </div>
  )
}

export default App
