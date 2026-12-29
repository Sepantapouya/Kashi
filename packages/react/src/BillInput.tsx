"use client";

import { forwardRef, useId, useState, type ReactNode } from "react";
import { billService, formatMoney, isValidBillId, parseBill, type BillInfo, type BillService } from "@kashi-ui/persian";
import { Input, type InputProps } from "./Input.js";
import { useDigitsInput } from "./useDigitsInput.js";
import { mergeRefs } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faBill, faInvalid } from "@kashi-ui/persian";

type Base = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "inputMode">;

export interface BillIdInputProps extends Base {
  /** ارقام لاتین، مثل "7748317800142" */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, valid: boolean, service: BillService | null) => void;
  /** نوع قبض (آب، برق، گاز…) کنار فیلد @default true */
  showService?: boolean;
  /** @default "fa" */
  digits?: "fa" | "latin";
  invalidMessage?: ReactNode;
}

/**
 * شناسهٔ قبض (۶ تا ۱۳ رقم): رقم کنترل استاندارد بانک مرکزی بررسی می‌شود و نوع قبض
 * (آب، برق، گاز، تلفن، شهرداری، مالیات، جریمه) از رقم یکی‌مانده‌به‌آخر کنار فیلد می‌آید.
 */
export const BillIdInput = forwardRef<HTMLInputElement, BillIdInputProps>(function BillIdInput(
  { value, defaultValue, onValueChange, showService = true, digits, invalidMessage, error, name, onBlur, placeholder, ...rest },
  ref,
) {
  const M = useMessages({ bill: faBill, invalid: faInvalid });
  const { digits: D } = useKashiLocale();
  digits ??= D;
  invalidMessage ??= M.invalid.billId;
  const { raw, shown, inputRef, handleChange } = useDigitsInput({ value, defaultValue, maxDigits: 13, format: (d) => d, digits, onReset: () => setTouched(false) });
  const [touched, setTouched] = useState(false);
  const valid = isValidBillId(raw);
  const service = valid ? billService(raw) : null;
  const metaId = useId();
  const showInvalid = raw.length > 0 && (touched || raw.length === 13) && !valid;
  return (
    <>
      <Input
        ref={mergeRefs(ref, inputRef)}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        placeholder={placeholder ?? (digits === "fa" ? "۰۰۰۰۰۰۰۰۰۰۰۰۰" : "0000000000000")}
        value={shown}
        onChange={(e) => {
          const next = handleChange(e);
          const ok = isValidBillId(next);
          onValueChange?.(next, ok, ok ? billService(next) : null);
        }}
        onBlur={(e) => {
          setTouched(true);
          onBlur?.(e);
        }}
        addonEnd={showService && service ? <span className="k-input__meta k-bill__service" data-service={service} id={metaId}>{M.bill.service[service]}</span> : undefined}
        aria-describedby={showService && service ? metaId : undefined}
        error={error ?? (showInvalid ? invalidMessage : undefined)}
        {...rest}
      />
      {name && <input type="hidden" name={name} value={raw} />}
    </>
  );
});

export interface PaymentIdInputProps extends Base {
  /** شناسهٔ قبضی که این شناسهٔ پرداخت مال آن است؛ رقم کنترل دوم به آن بسته است */
  billId: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, valid: boolean, info: BillInfo | null) => void;
  /** مبلغ قبض کنار فیلد @default true */
  showAmount?: boolean;
  /** واحد نمایش مبلغ @default "toman" */
  unit?: "rial" | "toman";
  /** @default "fa" */
  digits?: "fa" | "latin";
  invalidMessage?: ReactNode;
}

/**
 * شناسهٔ پرداخت قبض: هر دو رقم کنترل بررسی می‌شوند (دومی همراه شناسهٔ قبض) و مبلغ قبض کنار فیلد می‌آید.
 */
export const PaymentIdInput = forwardRef<HTMLInputElement, PaymentIdInputProps>(function PaymentIdInput(
  { billId = "", value, defaultValue, onValueChange, showAmount = true, unit = "toman", digits, invalidMessage, error, hint, name, onBlur, placeholder, ...rest },
  ref,
) {
  const M = useMessages({ bill: faBill, invalid: faInvalid });
  const { digits: D, locale } = useKashiLocale();
  digits ??= D;
  invalidMessage ??= M.invalid.paymentId;
  const { raw, shown, inputRef, handleChange } = useDigitsInput({ value, defaultValue, maxDigits: 13, format: (d) => d, digits, onReset: () => setTouched(false) });
  const [touched, setTouched] = useState(false);
  const billOk = isValidBillId(billId);
  const info = parseBill(billId, raw);
  const metaId = useId();
  const showInvalid = billOk && raw.length > 0 && (touched || raw.length === 13) && !info;
  const amount = info ? formatMoney(info.amount, { from: "rial", unit, locale, digits }) : "";
  return (
    <>
      <Input
        ref={mergeRefs(ref, inputRef)}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        placeholder={placeholder ?? (digits === "fa" ? "۰۰۰۰۰۰۰۰" : "00000000")}
        value={shown}
        onChange={(e) => {
          const next = handleChange(e);
          const parsed = parseBill(billId, next);
          onValueChange?.(next, !!parsed, parsed);
        }}
        onBlur={(e) => {
          setTouched(true);
          onBlur?.(e);
        }}
        addonEnd={showAmount && info ? <span className="k-input__meta k-bill__amount" id={metaId}>{amount}</span> : undefined}
        aria-describedby={showAmount && info ? metaId : undefined}
        hint={hint ?? (!billOk ? M.bill.needBill : undefined)}
        error={error ?? (showInvalid ? invalidMessage : undefined)}
        {...rest}
      />
      {name && <input type="hidden" name={name} value={raw} />}
    </>
  );
});
