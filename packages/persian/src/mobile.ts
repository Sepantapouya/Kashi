import { onlyDigits } from "./digits.js";

export interface Operator {
  name: string;
  slug: "mci" | "irancell" | "rightel" | "shatel" | "aptel" | "samantel" | "ariantel" | "talia";
}

const MCI: Operator = { name: "همراه اول", slug: "mci" };
const IRANCELL: Operator = { name: "ایرانسل", slug: "irancell" };
const RIGHTEL: Operator = { name: "رایتل", slug: "rightel" };
const SHATEL: Operator = { name: "شاتل موبایل", slug: "shatel" };
const APTEL: Operator = { name: "آپتل", slug: "aptel" };
const SAMANTEL: Operator = { name: "سامانتل", slug: "samantel" };
const ARIANTEL: Operator = { name: "آرین تل", slug: "ariantel" };
const TALIA: Operator = { name: "تالیا", slug: "talia" };

/** نام انگلیسی اپراتورها؛ برای رابط انگلیسی */
export const OPERATOR_NAMES_EN: Record<Operator["slug"], string> = { mci: "Hamrah-e Aval", irancell: "Irancell", rightel: "RighTel", shatel: "Shatel Mobile", aptel: "Aptel", samantel: "Samantel", ariantel: "ArianTel", talia: "Talia" };
/** نام اپراتور به زبان رابط */
export const operatorName = (op: Operator, locale: "fa" | "en" = "fa") => (locale === "en" ? OPERATOR_NAMES_EN[op.slug] : op.name);

// پیش‌شماره‌ها پس از ۰۹؛ فهرست اپراتورهای اصلی، ممکن است کامل نباشد
const PREFIXES: Record<string, Operator> = {
  ...Object.fromEntries(["10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "90", "91", "92", "93", "94", "96"].map((p) => [p, MCI])),
  ...Object.fromEntries(["00", "01", "02", "03", "04", "05", "30", "33", "35", "36", "37", "38", "39", "41"].map((p) => [p, IRANCELL])),
  ...Object.fromEntries(["20", "21", "22", "23"].map((p) => [p, RIGHTEL])),
  "32": TALIA,
};

// اپراتورهای مجازی پیش شماره پنج رقمی دارند؛ 0998 و 0999 یک اپراتور واحد نیستند
const LONG_PREFIXES: Record<string, Operator> = {
  "9981": SHATEL,
  "9982": SHATEL,
  "9991": APTEL,
  "9998": ARIANTEL,
  "9999": SAMANTEL,
};

/**
 * شماره موبایل را به شکل استاندارد ۰۹xxxxxxxxx درمی‌آورد.
 * +98912…، 0098912…، 98912… و 912… پذیرفته می‌شوند. اگر ساختار درست نباشد، ارقام همان‌طور برمی‌گردند.
 */
export function normalizeMobile(value: string): string {
  let d = onlyDigits(value);
  if (d.startsWith("0098")) d = d[4] === "0" ? d.slice(4) : "0" + d.slice(4);
  // «+98 0912…» و «+98 (0)21…»: صفر پیش‌شماره کنار کد کشور هم مانده است؛ از رقم دوازدهم، تا هنگام تایپ هم به هم نریزد
  else if (d.startsWith("980") && d.length >= 12) d = d.slice(2);
  else if (d.startsWith("98") && d.length === 12) d = "0" + d.slice(2);
  else if (d.startsWith("9") && d.length === 10) d = "0" + d;
  return d;
}

/** شماره موبایل ایران: ۱۱ رقم که با ۰۹ شروع می‌شود */
export function isValidMobile(value: string): boolean {
  return /^09\d{9}$/.test(normalizeMobile(value));
}

/** اپراتور از روی پیش‌شماره؛ اگر شناخته نشود null */
export function getMobileOperator(value: string): Operator | null {
  const d = normalizeMobile(value);
  if (d.length < 4 || !d.startsWith("09")) return null;
  return LONG_PREFIXES[d.slice(2, 6)] ?? PREFIXES[d.slice(2, 4)] ?? null;
}

/** ۰۹۱۲ ۳۴۵ ۶۷۸۹ */
export function formatMobile(value: string): string {
  const d = normalizeMobile(value).slice(0, 11);
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 11)].filter(Boolean).join(" ");
}
