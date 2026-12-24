import { jalaliMonthLength, toGregorian, toISODate, toJalali } from "./jalali.js";

/**
 * تعطیلات رسمی ثابت تقویم خورشیدی، کلید «ماه-روز» شمسی.
 * تعطیلات قمری (عید فطر، عاشورا و…) هر سال جابه‌جا می‌شوند و در IRAN_LUNAR_HOLIDAYS سال‌به‌سال آمده‌اند.
 */
export const IRAN_FIXED_HOLIDAYS: Record<string, string> = {
  "1-1": "عید نوروز",
  "1-2": "عید نوروز",
  "1-3": "عید نوروز",
  "1-4": "عید نوروز",
  "1-12": "روز جمهوری اسلامی",
  "1-13": "روز طبیعت",
  "3-14": "رحلت امام خمینی",
  "3-15": "قیام ۱۵ خرداد",
  "11-22": "پیروزی انقلاب اسلامی",
  "12-29": "ملی شدن صنعت نفت",
  "12-30": "تعطیل پایان سال",
};

/** همان تعطیلات به انگلیسی، برای رابط انگلیسی */
export const IRAN_FIXED_HOLIDAYS_EN: Record<string, string> = {
  "1-1": "Nowruz",
  "1-2": "Nowruz",
  "1-3": "Nowruz",
  "1-4": "Nowruz",
  "1-12": "Islamic Republic Day",
  "1-13": "Nature Day",
  "3-14": "Death of Imam Khomeini",
  "3-15": "15 Khordad Uprising",
  "11-22": "Islamic Revolution Victory Day",
  "12-29": "Oil Nationalization Day",
  "12-30": "Year-end Holiday",
};

/**
 * تعطیلات رسمی قمری هر سال شمسی، از تقویم منتشرشدهٔ همان سال: سال ← «ماه-روز» شمسی ← شناسهٔ مناسبت.
 * با محاسبه به دست نمی‌آیند، چون آغاز ماه قمری به رؤیت هلال بسته است؛ هر سال یک ردیف به این جدول اضافه می‌شود.
 * اگر رؤیت هلال روزی را جابه‌جا کرد، همان روز را با extra بدهید.
 */
export const IRAN_LUNAR_HOLIDAYS: Record<number, Record<string, IranLunarHoliday>> = {
  1403: { "1-13": "aliMartyr", "1-22": "fitr", "1-23": "fitr2", "2-15": "sadegh", "3-28": "ghorban", "4-5": "ghadir", "4-25": "tasua", "4-26": "ashura", "6-4": "arbaeen", "6-12": "rehlat", "6-14": "reza", "6-22": "askari", "6-31": "milad", "9-15": "zahra", "10-25": "aliBirth", "11-9": "mabas", "11-26": "mahdi" },
  1404: { "1-2": "aliMartyr", "1-11": "fitr", "1-12": "fitr2", "2-4": "sadegh", "3-16": "ghorban", "3-24": "ghadir", "4-14": "tasua", "4-15": "ashura", "5-23": "arbaeen", "5-31": "rehlat", "6-2": "reza", "6-10": "askari", "6-19": "milad", "9-3": "zahra", "10-13": "aliBirth", "10-27": "mabas", "11-15": "mahdi", "12-20": "aliMartyr" },
  1405: { "1-1": "fitr", "1-2": "fitr2", "1-25": "sadegh", "3-6": "ghorban", "3-14": "ghadir", "4-3": "tasua", "4-4": "ashura", "5-13": "arbaeen", "5-21": "rehlat", "5-22": "reza", "5-30": "askari", "6-8": "milad", "8-22": "zahra", "10-2": "aliBirth", "10-16": "mabas", "11-4": "mahdi", "12-9": "aliMartyr", "12-19": "fitr", "12-20": "fitr2" },
  1406: { "1-14": "sadegh", "2-27": "ghorban", "3-4": "ghadir", "3-24": "tasua", "3-25": "ashura", "5-3": "arbaeen", "5-11": "rehlat", "5-12": "reza", "5-20": "askari", "5-29": "milad", "8-11": "zahra", "9-21": "aliBirth", "10-5": "mabas", "10-23": "mahdi", "11-28": "aliMartyr", "12-8": "fitr", "12-9": "fitr2" },
};

/** سال‌هایی که تعطیلات قمری‌شان در جدول هست؛ بیرون از این‌ها فقط تعطیلات ثابت و جمعه‌ها شناخته می‌شوند */
export const IRAN_LUNAR_HOLIDAY_YEARS: readonly number[] = Object.keys(IRAN_LUNAR_HOLIDAYS).map(Number);

const LUNAR_FA = {
  sadegh: "شهادت امام جعفر صادق",
  ghorban: "عید قربان",
  ghadir: "عید غدیر خم",
  tasua: "تاسوعای حسینی",
  ashura: "عاشورای حسینی",
  arbaeen: "اربعین حسینی",
  rehlat: "رحلت رسول اکرم و شهادت امام حسن مجتبی",
  reza: "شهادت امام رضا",
  askari: "شهادت امام حسن عسکری",
  milad: "ولادت رسول اکرم و امام جعفر صادق",
  zahra: "شهادت حضرت فاطمهٔ زهرا",
  aliBirth: "ولادت امام علی و روز پدر",
  mabas: "مبعث رسول اکرم",
  mahdi: "ولادت حضرت قائم",
  aliMartyr: "شهادت امام علی",
  fitr: "عید فطر",
  fitr2: "تعطیل به مناسبت عید فطر",
};
export type IranLunarHoliday = keyof typeof LUNAR_FA;
const LUNAR_EN: Record<IranLunarHoliday, string> = {
  sadegh: "Martyrdom of Imam Sadiq",
  ghorban: "Eid al-Adha",
  ghadir: "Eid al-Ghadir",
  tasua: "Tasua",
  ashura: "Ashura",
  arbaeen: "Arbaeen",
  rehlat: "Death of the Prophet and Martyrdom of Imam Hasan",
  reza: "Martyrdom of Imam Reza",
  askari: "Martyrdom of Imam Hasan al-Askari",
  milad: "Birth of the Prophet and Imam Sadiq",
  zahra: "Martyrdom of Fatimah",
  aliBirth: "Birth of Imam Ali and Father's Day",
  mabas: "Mab'ath",
  mahdi: "Birth of Imam Mahdi",
  aliMartyr: "Martyrdom of Imam Ali",
  fitr: "Eid al-Fitr",
  fitr2: "Eid al-Fitr Holiday",
};

export interface HolidayOptions {
  /** تعطیلات اضافه، کلید تاریخ میلادی YYYY-MM-DD یا «ماه-روز» شمسی */
  extra?: Record<string, string>;
  /** تعطیلات قمری سال‌های IRAN_LUNAR_HOLIDAY_YEARS هم حساب شود @default true */
  lunar?: boolean;
  /** جمعه تعطیل حساب شود @default true */
  friday?: boolean;
  /** زبان نام تعطیلی؛ با "en" جمعه «Friday» است @default "fa" */
  locale?: "fa" | "en";
}

/** نام مناسبت یک روز شمسی؛ اگر دو مناسبت روی هم افتاده باشند هر دو */
function occasionOf(jy: number, md: string, lunar: boolean, locale: "fa" | "en"): string | null {
  const en = locale === "en", id = lunar ? IRAN_LUNAR_HOLIDAYS[jy]?.[md] : undefined;
  return [(en ? IRAN_FIXED_HOLIDAYS_EN : IRAN_FIXED_HOLIDAYS)[md], id && (en ? LUNAR_EN : LUNAR_FA)[id]].filter(Boolean).join(en ? ", " : "، ") || null;
}

/** نام تعطیلی آن روز یا null؛ جمعه‌ها «جمعه» */
export function getIranHoliday(date: Date, { extra = {}, lunar = true, friday = true, locale = "fa" }: HolidayOptions = {}): string | null {
  // تاریخ نامعتبر تعطیلی ندارد؛ پرتاب خطا تقویم و برنامه‌ریز را از کار می‌انداخت
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  // بیرون از تقویم هم همین‌طور: ۰۰۰۱-۰۱-۰۱ مقدار پیش‌فرض تاریخ در ‎.NET است و یعنی «ندارد»
  if (date.getFullYear() < 562 || date.getFullYear() > 3797) return null;
  const { jy, jm, jd } = toJalali(date);
  return extra[toISODate(date)] ?? extra[`${jm}-${jd}`] ?? occasionOf(jy, `${jm}-${jd}`, lunar, locale) ?? (friday && date.getDay() === 5 ? (locale === "en" ? "Friday" : "جمعه") : null);
}

/** همهٔ تعطیلات رسمی یک سال شمسی به ترتیب تاریخ، بدون جمعه‌های معمولی */
export function getIranHolidays(jy: number, { lunar = true, locale = "fa" }: Pick<HolidayOptions, "lunar" | "locale"> = {}): { date: Date; name: string }[] {
  const keys = new Set([...Object.keys(IRAN_FIXED_HOLIDAYS), ...(lunar ? Object.keys(IRAN_LUNAR_HOLIDAYS[jy] ?? {}) : [])]);
  return [...keys].map((k) => k.split("-").map(Number)).filter(([m, d]) => d <= jalaliMonthLength(jy, m)).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([m, d]) => ({ date: toGregorian(jy, m, d), name: occasionOf(jy, `${m}-${d}`, lunar, locale)! }));
}
