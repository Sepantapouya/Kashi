"use client";

import { useReducer, useRef, useState, type ChangeEvent, type RefObject } from "react";
import { onlyDigits } from "@kashi-ui/persian";
import { useIsomorphicLayoutEffect, useFormReset } from "./utils.js";

export interface DigitsInputOptions {
  value?: string;
  defaultValue?: string;
  /** حداکثر تعداد رقم */
  maxDigits: number;
  /** متن نمایشی از روی ارقام خام (با ارقام لاتین) */
  format: (raw: string) => string;
  /** پیش‌پردازش ارقام، مثلاً تبدیل +98 به 0 */
  normalize?: (digits: string) => string;
  /** خط ارقام نمایشی */
  digits: "fa" | "latin";
  /** با پاک شدن فرم، پس از برگشتن مقدار */
  onReset?: () => void;
}

const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (s: string) => s.replace(/\d/g, (d) => FA[Number(d)]);

/** موقعیت مکان‌نما پس از n رقم در متن قالب‌بندی‌شده */
function caretAfter(text: string, n: number): number {
  if (n === 0) return text.search(/[0-9۰-۹]/) === -1 ? text.length : text.search(/[0-9۰-۹]/);
  let seen = 0;
  for (let i = 0; i < text.length; i++) if (/[0-9۰-۹]/.test(text[i]) && ++seen === n) return i + 1;
  return text.length;
}

/**
 * بعضی کیبوردها (به‌خصوص روی موبایل) متن را پیش از ثبت، مرحله‌به‌مرحله می‌فرستند. اگر فیلد در همین حین بازنویسی شود،
 * کیبورد هر مرحله را دوباره اضافه می‌کند و «۰۹۱۲» می‌شود «۰۰۹۰۹۱۰۹۱۲». تا پایان این مرحله متن خام کاربر نشان داده می‌شود.
 */
export function useComposition(inputRef: RefObject<HTMLInputElement | null>) {
  const [draft, setDraft] = useState<string | null>(null);
  useIsomorphicLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const done = () => setDraft(null);
    el.addEventListener("compositionend", done);
    el.addEventListener("blur", done);
    return () => {
      el.removeEventListener("compositionend", done);
      el.removeEventListener("blur", done);
    };
  }, []);
  const track = (e: ChangeEvent<HTMLInputElement>) => setDraft((e.nativeEvent as InputEvent).isComposing ? e.target.value : null);
  return { draft, track };
}

/**
 * منطق مشترک فیلدهای عددی قالب‌بندی‌شده (کارت، شبا، موبایل، مبلغ):
 * ارقام فارسی و لاتین را می‌پذیرد، بقیه را حذف می‌کند و مکان‌نما را پس از قالب‌بندی سر جایش نگه می‌دارد.
 */
export function useDigitsInput({ value, defaultValue = "", maxDigits, format, normalize = (d) => d, digits, onReset }: DigitsInputOptions) {
  const clean = (input: string) => normalize(onlyDigits(input)).slice(0, maxDigits);
  const [inner, setInner] = useState(() => clean(defaultValue));
  const raw = value !== undefined ? clean(value) : inner;
  const formatted = format(raw);
  const inputRef = useRef<HTMLInputElement>(null);
  const { draft, track } = useComposition(inputRef);
  useFormReset(inputRef, () => { setInner(inner); onReset?.(); });
  const shown = draft ?? (digits === "fa" ? fa(formatted) : formatted);
  const caret = useRef<number | null>(null);
  // وقتی فقط جداکننده پاک می‌شود ارقام همان‌اند و React رسم نمی‌کند؛ بدون این رسم، مکان‌نما به ته فیلد می‌پرد
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  useIsomorphicLayoutEffect(() => {
    if (draft === null && caret.current !== null && inputRef.current === document.activeElement) {
      const pos = caretAfter(shown, caret.current);
      inputRef.current?.setSelectionRange(pos, pos);
      caret.current = null;
    }
  });

  /** ارقام خام جدید را برمی‌گرداند؛ حالت داخلی را هم به‌روز می‌کند */
  const handleChange = (e: ChangeEvent<HTMLInputElement>): string => {
    const el = e.target;
    track(e);
    const before = el.value.slice(0, el.selectionStart ?? el.value.length);
    const next = clean(el.value);
    caret.current = Math.min(onlyDigits(before).length, next.length);
    if (value === undefined) setInner(next);
    redraw();
    return next;
  };

  return { raw, shown, inputRef, handleChange };
}
