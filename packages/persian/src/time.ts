import { onlyDigits } from "./digits.js";

export interface Time {
  hours: number;
  minutes: number;
}

// «۲:۳۰ بعدازظهر»، «۵ ب.ظ» و «9 pm» ← بعد از ظهر؛ «۹ صبح» و «ق.ظ» ← پیش از ظهر. «شب» و «ظهر» با ساعتشان معنا می‌گیرند (NIGHT و NOON).
const PM = /ب[\s.\u200c]*ظ|بعد[\s\u200c]*از[\s\u200c]*ظهر|عصر|(?<![a-z])p\.?\s?m(?![a-z])\.?/i;
const AM = /ق[\s.\u200c]*ظ|(?:قبل|پیش)[\s\u200c]*از[\s\u200c]*ظهر|صبح|بامداد|(?<![a-z])a\.?\s?m(?![a-z])\.?/i;

// «۱۲ شب» نیمه‌شب است، «۷ شب» تا «۱۱ شب» بعد از ظهر و «۲ شب» همان ۰۲:۰۰؛ «۱ ظهر» تا «۳ ظهر» بعد از ظهر. پیش‌تر «۱۲ شب» ظهر خوانده می‌شد.
const NIGHT = /شب/;
const NOON = /ظهر/;

/** «۹:۵»، «0930»، «21:45» یا «۲:۳۰ بعدازظهر» → { hours, minutes }؛ نامعتبر → null */
export function parseTime(value: string): Time | null {
  const s = (value ?? "").trim();
  // متنی بدون هیچ رقمی (مثل «ساعت») زمان نیست؛ نباید «۰۰:۰۰» برگردد
  if (!onlyDigits(s)) return null;
  const parts = s.split(/[:٫.،,\s]/).map(onlyDigits).filter(Boolean);
  let h: number, m: number;
  if (parts.length >= 2) [h, m] = [Number(parts[0]), Number(parts[1])];
  else {
    const d = onlyDigits(s);
    if (d.length <= 2) [h, m] = [Number(d), 0];
    else [h, m] = [Number(d.slice(0, -2)), Number(d.slice(-2))];
  }
  // پیش‌تر «۲:۳۰ بعدازظهر» بی‌صدا ۰۲:۳۰ می‌شد: دوازده ساعت اشتباه
  const pm = PM.test(s), am = !pm && AM.test(s);
  if (pm || am) {
    if (h < 1 || h > 12) return null; // «۱۵ بعدازظهر» یا «۰ صبح» معنا ندارد
    h = pm ? (h % 12) + 12 : h % 12;
  } else if (NIGHT.test(s)) {
    if (h === 12) h = 0;
    else if (h >= 6 && h < 12) h += 12;
  } else if (NOON.test(s) && h >= 1 && h <= 3) h += 12;
  return h >= 0 && h < 24 && m >= 0 && m < 60 ? { hours: h, minutes: m } : null;
}

/** { 9, 5 } → "09:05" (ارقام لاتین؛ برای فارسی toFaDigits) */
export function formatTime({ hours, minutes }: Time): string {
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
