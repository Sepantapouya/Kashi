"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  JALALI_MONTHS, JALALI_MONTHS_EN, WEEKDAYS, WEEKDAYS_EN, WEEKDAYS_SHORT, WEEKDAYS_SHORT_EN,
  faMessages, getMessages, toFaDigits, type KashiLocale, type KashiMessages, type KashiMessagesInput,
} from "@kashi-ui/persian";

interface KashiContextValue {
  locale: KashiLocale;
  /** فقط وقتی KashiProvider هست (انگلیسی یا متن‌های عوض‌شده)؛ بدون آن هر کامپوننت متن فارسی خودش را دارد */
  messages?: KashiMessages;
  digits: "fa" | "latin";
}

// فرهنگ کامل متن‌ها در مقدار پیش‌فرض نیست تا کامپوننتی که فقط useMessages می‌خواهد همهٔ متن‌ها را در بسته نبرد
const KashiContext = createContext<KashiContextValue>({ locale: "fa", digits: "fa" });

export interface KashiProviderProps {
  /** زبان متن‌های داخلی کامپوننت‌ها، نام ماه‌ها و روزها @default "fa" */
  locale?: KashiLocale;
  /** عوض کردن هر متن دلخواه: { common: { close: "Dismiss" } } */
  messages?: KashiMessagesInput;
  /** ارقام پیش‌فرض کامپوننت‌ها؛ prop ‏digits هر کامپوننت بر این مقدم است @default "fa" برای فارسی، "latin" برای انگلیسی */
  digits?: "fa" | "latin";
  children: ReactNode;
}

/**
 * زبان کامپوننت‌های کاشی: بدون آن همه‌چیز فارسی است. با locale="en" برچسب دکمه‌ها، متن صفحه‌خوان،
 * پیام‌های خطا، نام ماه‌ها و ارقام انگلیسی می‌شوند. جهت صفحه (dir) را خودتان روی html بگذارید.
 */
export function KashiProvider({ locale = "fa", messages, digits, children }: KashiProviderProps) {
  const value = useMemo(
    () => ({ locale, messages: getMessages(locale, messages), digits: digits ?? (locale === "en" ? "latin" : "fa") }),
    [locale, messages, digits],
  );
  return <KashiContext.Provider value={value}>{children}</KashiContext.Provider>;
}

/** زبان، ارقام و نام‌های تقویم شمسی فعلی، بدون فرهنگ متن‌ها (کامپوننت‌ها متن را با useMessages می‌گیرند) */
export function useKashiLocale() {
  const ctx = useContext(KashiContext);
  const en = ctx.locale === "en";
  return {
    locale: ctx.locale,
    digits: ctx.digits,
    n: (v: number | string, digits = ctx.digits) => (digits === "fa" ? toFaDigits(String(v)) : String(v)),
    months: en ? JALALI_MONTHS_EN : JALALI_MONTHS,
    weekdays: en ? WEEKDAYS_EN : WEEKDAYS,
    weekdaysShort: en ? WEEKDAYS_SHORT_EN : WEEKDAYS_SHORT,
    /** نامی که getIranHoliday برای جمعه برمی‌گرداند */
    friday: en ? "Friday" : "جمعه",
  };
}

/**
 * متن‌های داخلی یک کامپوننت: بخش‌های فارسی‌ای که خود کامپوننت import کرده (مثلاً `useMessages({ table: faTable, common: faCommon })`).
 * با KashiProvider (انگلیسی یا متن‌های عوض‌شده) همان بخش‌ها از فرهنگ Provider می‌آیند. نتیجه همان شکل KashiMessages را دارد.
 */
export function useMessages<T extends Partial<KashiMessages>>(fa: T): T {
  const ctx = useContext(KashiContext);
  return (ctx.messages ?? fa) as T;
}

/** زبان، فرهنگ کامل متن‌ها و ارقام فعلی (useForm از آن استفاده می‌کند چون قاعده‌های کاربر به همهٔ متن‌ها دسترسی دارند)؛ n() عدد را با ارقام همان زبان می‌نویسد و months/weekdays نام‌های تقویم شمسی‌اند */
export function useKashi() {
  const ctx = useContext(KashiContext);
  return { ...useKashiLocale(), messages: ctx.messages ?? faMessages };
}
