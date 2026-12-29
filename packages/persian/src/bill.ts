import { onlyDigits } from "./digits.js";

/** نوع خدمت قبض، از رقم یکی‌مانده‌به‌آخر شناسهٔ قبض */
export type BillService = "water" | "electricity" | "gas" | "landline" | "mobile" | "municipality" | "tax" | "fine";

const SERVICES: Record<string, BillService> = {
  "1": "water", "2": "electricity", "3": "gas", "4": "landline",
  "5": "mobile", "6": "municipality", "8": "tax", "9": "fine",
};

/** نام فارسی و انگلیسی نوع قبض */
export const BILL_SERVICE_NAMES: Record<BillService, string> = {
  water: "آب", electricity: "برق", gas: "گاز", landline: "تلفن ثابت",
  mobile: "تلفن همراه", municipality: "عوارض شهرداری", tax: "مالیات", fine: "جریمهٔ رانندگی",
};
export const BILL_SERVICE_NAMES_EN: Record<BillService, string> = {
  water: "Water", electricity: "Electricity", gas: "Gas", landline: "Landline",
  mobile: "Mobile", municipality: "Municipality", tax: "Tax", fine: "Traffic fine",
};

/**
 * رقم کنترل استاندارد قبض‌ها (بانک مرکزی): ارقام از راست با وزن‌های ۲ تا ۷ (دوباره از ۲) ضرب و جمع می‌شوند؛
 * باقی‌ماندهٔ تقسیم بر ۱۱ اگر ۰ یا ۱ باشد رقم کنترل ۰ است، وگرنه ۱۱ منهای آن.
 */
function checkDigit(digits: string): number {
  let sum = 0;
  let w = 2;
  for (let i = digits.length - 1; i >= 0; i--) {
    sum += Number(digits[i]) * w;
    w = w === 7 ? 2 : w + 1;
  }
  const r = sum % 11;
  return r < 2 ? 0 : 11 - r;
}

const clean = (v: string) => onlyDigits(v).replace(/^0+/, "");

/** نوع قبض از روی شناسهٔ قبض؛ اگر شناسه معتبر نباشد null */
export function billService(billId: string): BillService | null {
  const d = clean(billId);
  if (d.length < 6 || d.length > 13) return null;
  return SERVICES[d[d.length - 2]] ?? null;
}

/** شناسهٔ قبض: ۶ تا ۱۳ رقم، رقم آخر کنترل و رقم یکی‌مانده‌به‌آخر نوع خدمت است */
export function isValidBillId(billId: string): boolean {
  const d = clean(billId);
  if (!/^\d{6,13}$/.test(d) || !billService(d)) return false;
  return checkDigit(d.slice(0, -1)) === Number(d[d.length - 1]);
}

export interface BillInfo {
  service: BillService;
  /** مبلغ به ریال (بخش اول شناسهٔ پرداخت × ۱۰۰۰) */
  amount: number;
  /** رقم آخر سال صدور، مثل 5 برای ۱۴۰۵ */
  year: number;
  /** شمارهٔ دوره (۱ تا ۹۹) */
  period: number;
}

/**
 * شناسهٔ پرداخت: ۶ تا ۱۳ رقم = مبلغ به هزار ریال + رقم سال + دو رقم دوره + دو رقم کنترل.
 * کنترل اول روی خود شناسهٔ پرداخت و کنترل دوم روی «شناسهٔ قبض + شناسهٔ پرداخت» حساب می‌شود،
 * پس شناسهٔ پرداخت فقط کنار شناسهٔ قبض خودش معتبر است.
 */
export function isValidPaymentId(billId: string, paymentId: string): boolean {
  return parseBill(billId, paymentId) !== null;
}

/** اطلاعات قبض از روی شناسهٔ قبض و شناسهٔ پرداخت؛ اگر یکی نامعتبر باشد null */
export function parseBill(billId: string, paymentId: string): BillInfo | null {
  const b = clean(billId);
  const p = clean(paymentId);
  if (!isValidBillId(b) || !/^\d{6,13}$/.test(p)) return null;
  if (checkDigit(p.slice(0, -2)) !== Number(p[p.length - 2])) return null;
  if (checkDigit(b + p.slice(0, -1)) !== Number(p[p.length - 1])) return null;
  // دوره از 1 تا 99 است و مبلغ صفر قبض واقعی نیست، حتی اگر رقم های کنترل درست باشند
  if (Number(p.slice(-4, -2)) === 0 || Number(p.slice(0, -5) || "0") === 0) return null;
  return {
    service: billService(b)!,
    amount: Number(p.slice(0, -5) || "0") * 1000,
    year: Number(p[p.length - 5]),
    period: Number(p.slice(-4, -2)),
  };
}
