"use client"

// Kashi for shadcn/ui — https://kashi.sepantapouya.com/docs/shadcn/
import * as React from "react"
import { BILL_SERVICE_NAMES, billService, formatMoney, isValidBillId, parseBill, type BillInfo } from "@kashi-ui/persian"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { useDigitField } from "@/hooks/use-digit-field"

export interface BillValue {
  billId: string
  paymentId: string
}

type BillInputProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: BillValue
  defaultValue?: BillValue
  /** info is null until both IDs are valid together */
  onValueChange?: (value: BillValue, info: BillInfo | null) => void
  /** @default "fa" */
  digits?: "fa" | "latin"
  disabled?: boolean
  /** Name prefix for form fields: name-bill-id and name-payment-id */
  name?: string
}

/** Utility bill (شناسهٔ قبض و پرداخت): checks both IDs and shows the service and amount */
function BillInput({ value, defaultValue = { billId: "", paymentId: "" }, onValueChange, digits = "fa", disabled, name, className, ...props }: BillInputProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const current = value ?? inner
  const ids = { bill: React.useId(), payment: React.useId(), status: React.useId() }
  const update = (patch: Partial<BillValue>) => {
    const next = { ...current, ...patch }
    if (value === undefined) setInner(next)
    onValueChange?.(next, parseBill(next.billId, next.paymentId))
  }
  const bill = useDigitField({ value: current.billId, digits, maxLength: 13, onValueChange: (billId) => update({ billId }) })
  const payment = useDigitField({ value: current.paymentId, digits, maxLength: 13, onValueChange: (paymentId) => update({ paymentId }) })

  const service = billService(current.billId)
  const billBad = current.billId.length >= 6 && !isValidBillId(current.billId)
  const info = parseBill(current.billId, current.paymentId)
  const paymentBad = !billBad && current.paymentId.length >= 6 && isValidBillId(current.billId) && !info
  const status = info
    ? `${BILL_SERVICE_NAMES[info.service]} · ${formatMoney(info.amount, { from: "rial", unit: "toman" })}`
    : billBad
      ? "شناسهٔ قبض درست نیست"
      : paymentBad
        ? "شناسهٔ پرداخت با این قبض نمی‌خواند"
        : service
          ? BILL_SERVICE_NAMES[service]
          : ""

  return (
    <div data-slot="bill-input" className={cn("grid gap-2", className)} {...props}>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label htmlFor={ids.bill} className="text-muted-foreground text-xs">شناسهٔ قبض</label>
          <Input id={ids.bill} name={name && `${name}-bill-id`} disabled={disabled} aria-invalid={billBad || undefined} aria-describedby={ids.status} {...bill.inputProps} />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={ids.payment} className="text-muted-foreground text-xs">شناسهٔ پرداخت</label>
          <Input id={ids.payment} name={name && `${name}-payment-id`} disabled={disabled} aria-invalid={paymentBad || undefined} aria-describedby={ids.status} {...payment.inputProps} />
        </div>
      </div>
      <p id={ids.status} aria-live="polite" className={cn("min-h-4 text-xs", billBad || paymentBad ? "text-destructive" : "text-muted-foreground", info && "text-foreground font-medium")}>
        {status}
      </p>
    </div>
  )
}

export { BillInput, type BillInfo }
