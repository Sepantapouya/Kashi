import { jalaliMonthLength, toGregorian, toJalali } from "./jalali.js";

/** بازهٔ تاریخ، هر دو سر شامل (نیمه‌شب به وقت محلی) */
export interface DateRange {
  from: Date;
  to: Date;
}

export type JalaliRangePresetId =
  | "today" | "last-7" | "last-30"
  | "this-month" | "last-month"
  | "this-season" | "last-season"
  | "this-fiscal-year" | "last-fiscal-year";

export interface JalaliRangePreset extends DateRange {
  id: JalaliRangePresetId;
}

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** فصل شمسی یک تاریخ: ۱ بهار، ۲ تابستان، ۳ پاییز، ۴ زمستان */
export function jalaliSeason(date: Date): { jy: number; season: 1 | 2 | 3 | 4 } {
  const { jy, jm } = toJalali(date);
  return { jy, season: (Math.ceil(jm / 3) as 1 | 2 | 3 | 4) };
}

/** بازهٔ یک فصل شمسی، مثلاً seasonRange(1405, 3) = ۱ مهر تا ۳۰ آذر ۱۴۰۵ */
export function seasonRange(jy: number, season: number): DateRange {
  const last = season * 3;
  return { from: toGregorian(jy, last - 2, 1), to: toGregorian(jy, last, jalaliMonthLength(jy, last)) };
}

/** بازهٔ یک ماه شمسی */
export function jalaliMonthRange(jy: number, jm: number): DateRange {
  return { from: toGregorian(jy, jm, 1), to: toGregorian(jy, jm, jalaliMonthLength(jy, jm)) };
}

/**
 * سال مالی: از اول ماه startMonth سال jy تا روز پیش از همان تاریخ در سال بعد.
 * پیش‌فرض ۱ (فروردین تا اسفند)، مثل بیشتر شرکت‌ها و سازمان امور مالیاتی.
 */
export function fiscalYearRange(jy: number, startMonth = 1): DateRange {
  const from = toGregorian(jy, startMonth, 1);
  const to = addDays(toGregorian(jy + 1, startMonth, 1), -1);
  return { from, to };
}

/** سال مالی‌ای که این تاریخ در آن است (با سال شروعش نام‌گذاری می‌شود) */
export function fiscalYearOf(date: Date, startMonth = 1): number {
  const { jy, jm } = toJalali(date);
  return jm >= startMonth ? jy : jy - 1;
}

/**
 * میان‌برهای آمادهٔ انتخاب بازه برای گزارش‌ها: امروز، ۷ و ۳۰ روز اخیر، ماه و فصل جاری و قبلی، سال مالی جاری و قبلی.
 * برچسب‌ها در پیام‌های کاشی هستند (messages.dateRange.presets).
 */
export function jalaliRangePresets(today: Date = new Date(), { fiscalStartMonth = 1 }: { fiscalStartMonth?: number } = {}): JalaliRangePreset[] {
  const t = day(today);
  const { jy, jm } = toJalali(t);
  const { season } = jalaliSeason(t);
  const prevMonth = jm === 1 ? { jy: jy - 1, jm: 12 } : { jy, jm: jm - 1 };
  const prevSeason = season === 1 ? { jy: jy - 1, s: 4 } : { jy, s: season - 1 };
  const fy = fiscalYearOf(t, fiscalStartMonth);
  return [
    { id: "today", from: t, to: t },
    { id: "last-7", from: addDays(t, -6), to: t },
    { id: "last-30", from: addDays(t, -29), to: t },
    { id: "this-month", ...jalaliMonthRange(jy, jm) },
    { id: "last-month", ...jalaliMonthRange(prevMonth.jy, prevMonth.jm) },
    { id: "this-season", ...seasonRange(jy, season) },
    { id: "last-season", ...seasonRange(prevSeason.jy, prevSeason.s) },
    { id: "this-fiscal-year", ...fiscalYearRange(fy, fiscalStartMonth) },
    { id: "last-fiscal-year", ...fiscalYearRange(fy - 1, fiscalStartMonth) },
  ];
}
