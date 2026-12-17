// تابع‌های @kashi-ui/persian با زبان پیش‌فرض انگلیسی، فقط برای کد صفحه‌های انگلیسی سایت
import * as k from "@kashi-ui/persian";
export * from "@kashi-ui/persian";
const en = (fn) => (value, options = {}) => fn(value, { locale: "en", digits: "latin", ...options });
export const toFaDigits = (v) => String(v).replace(/٫/g, ".").replace(/٬/g, ",");
export const formatNumber = (v, o = {}) => k.formatNumber(v, { digits: "latin", ...o });
export const formatPlate = (v, o = {}) => k.formatPlate(v, { digits: "latin", ...o });
export const formatJalali = en(k.formatJalali);
export const formatMoney = en(k.formatMoney);
export const formatRelative = en(k.formatRelative);
export const numberToWords = en(k.numberToWords);
export const summarizeHours = en(k.summarizeHours);
export const getIranHoliday = en(k.getIranHoliday);
export const JALALI_MONTHS = k.JALALI_MONTHS_EN;
export const WEEKDAYS = k.WEEKDAYS_EN;
export const WEEKDAYS_SHORT = k.WEEKDAYS_SHORT_EN;
