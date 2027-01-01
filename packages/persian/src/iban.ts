import { toEnDigits } from "./digits.js";
import type { Bank } from "./card.js";

// کد سه‌رقمی بانک در شبا (رقم‌های ۵ تا ۷ پس از IR). فهرست ممکن است کامل نباشد.
// کد بانک های ادغام شده و منحل شده هم هست، چون شبای قدیمی هنوز در سندها و شماره های ذخیره شده دیده می شود.
// ملل با کد 075 فعال است. نور با کد 080 به بانک ملی منتقل و بعد منحل شد و توسعه با کد 051 منحل شده است.
const BANK_CODES: Record<string, Bank> = {
  "010": { name: "بانک مرکزی", slug: "markazi" },
  "011": { name: "بانک صنعت و معدن", slug: "bim" },
  "012": { name: "بانک ملت", slug: "mellat" },
  "013": { name: "بانک رفاه", slug: "refah" },
  "014": { name: "بانک مسکن", slug: "maskan" },
  "015": { name: "بانک سپه", slug: "sepah" },
  "016": { name: "بانک کشاورزی", slug: "keshavarzi" },
  "017": { name: "بانک ملی", slug: "melli" },
  "018": { name: "بانک تجارت", slug: "tejarat" },
  "019": { name: "بانک صادرات", slug: "saderat" },
  "020": { name: "بانک توسعه صادرات", slug: "edbi" },
  "021": { name: "پست بانک", slug: "postbank" },
  "022": { name: "بانک توسعه تعاون", slug: "tosee-taavon" },
  "051": { name: "موسسه اعتباری توسعه", slug: "tosee" },
  "052": { name: "بانک قوامین", slug: "ghavamin" },
  "053": { name: "بانک کارآفرین", slug: "karafarin" },
  "054": { name: "بانک پارسیان", slug: "parsian" },
  "055": { name: "بانک اقتصاد نوین", slug: "eghtesad-novin" },
  "056": { name: "بانک سامان", slug: "saman" },
  "057": { name: "بانک پاسارگاد", slug: "pasargad" },
  "058": { name: "بانک سرمایه", slug: "sarmayeh" },
  "059": { name: "بانک سینا", slug: "sina" },
  "060": { name: "بانک قرض‌الحسنه مهر ایران", slug: "mehr-iran" },
  "061": { name: "بانک شهر", slug: "shahr" },
  "062": { name: "بانک آینده", slug: "ayandeh" },
  "063": { name: "بانک انصار", slug: "ansar" },
  "064": { name: "بانک گردشگری", slug: "gardeshgari" },
  "065": { name: "بانک حکمت ایرانیان", slug: "hekmat" },
  "066": { name: "بانک دی", slug: "dey" },
  "069": { name: "بانک ایران زمین", slug: "iran-zamin" },
  "070": { name: "بانک قرض‌الحسنه رسالت", slug: "resalat" },
  "073": { name: "موسسه اعتباری کوثر", slug: "kosar" },
  "075": { name: "موسسه اعتباری ملل", slug: "melal" },
  "078": { name: "بانک خاورمیانه", slug: "khavarmianeh" },
  "079": { name: "بانک مهر اقتصاد", slug: "mehr-eghtesad" },
  "080": { name: "موسسه اعتباری نور", slug: "noor" },
  "095": { name: "بانک مشترک ایران و ونزوئلا", slug: "ivbb" },
};

/** ۲۴ رقم شبا بدون IR؛ «IR12 0170…» یا «۱۲۰۱۷۰…» را می‌پذیرد */
export function ibanDigits(value: string): string {
  return toEnDigits(value).toUpperCase().replace(/^\s*IR/, "").replace(/\D/g, "").slice(0, 24);
}

/** باقیماندهٔ تقسیم یک عدد بلند (به‌صورت رشته) بر ۹۷ */
function mod97(numeric: string): number {
  let r = 0;
  for (let i = 0; i < numeric.length; i += 7) r = Number(String(r) + numeric.slice(i, i + 7)) % 97;
  return r;
}

/** اعتبارسنجی شماره شبا (IBAN ایران): IR + ۲۴ رقم با رقم‌های کنترل ISO 13616 */
export function isValidIban(value: string): boolean {
  // نویسه‌های نامرئی (نیم‌فاصله، نشانه‌های جهت) همراه شبای کپی‌شده از صفحهٔ فارسی یا پیام‌رسان می‌آیند
  const raw = toEnDigits(value).toUpperCase().replace(/[\s\-\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "");
  const digits = raw.startsWith("IR") ? raw.slice(2) : raw;
  if (!/^\d{24}$/.test(digits)) return false;
  // I=18، R=27؛ دو حرف و رقم‌های کنترل به انتهای شماره منتقل می‌شوند
  return mod97(digits.slice(2) + "1827" + digits.slice(0, 2)) === 1;
}

/** نام بانک از روی شبا؛ اگر شناخته نشود null */
export function getBankByIban(value: string): Bank | null {
  const d = ibanDigits(value);
  return d.length >= 5 ? (BANK_CODES[d.slice(2, 5)] ?? null) : null;
}

/** IR + گروه‌های چهارتایی: IR06 0170 0000 … */
export function formatIban(value: string): string {
  const d = ibanDigits(value);
  return d ? `IR${d}`.replace(/(.{4})(?=.)/g, "$1 ") : "";
}
