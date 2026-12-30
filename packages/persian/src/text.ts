import { toEnDigits, toFaDigits } from "./digits.js";

export interface NormalizeOptions {
  /** خط ارقام خروجی؛ undefined یعنی بدون تغییر */
  digits?: "fa" | "latin";
}

/**
 * یکدست‌سازی متن فارسی برای ذخیره و جستجو:
 * «ي» و «ى» عربی ← «ی»، «ك» ← «ک»، «ة» ← «ه»، حذف اعراب و کشیده (ـ)،
 * و جمع کردن فاصله‌ها و نیم‌فاصله‌های تکراری.
 */
export function normalizePersian(text: string, { digits }: NormalizeOptions = {}): string {
  let out = (text ?? "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[ً-ٰٟ]/g, "") // اعراب
    .replace(/ـ/g, "") // کشیده
    .replace(/‌{2,}/g, "‌")
    .replace(/[ \t]*‌[ \t]*/g, "‌")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
  if (digits === "fa") out = toFaDigits(toEnDigits(out));
  if (digits === "latin") out = toEnDigits(out);
  return out;
}

export interface FixPersianResult {
  text: string;
  /** نوع اصلاح‌ها با تعداد هر کدام */
  fixes: { arabic: number; zwnj: number; punctuation: number; digits: number; spacing: number };
  /** جمع همهٔ اصلاح‌ها */
  count: number;
}

const FA_LETTER = "[\\u0621-\\u063A\\u0641-\\u064A\\u067E\\u0686\\u0698\\u06A9\\u06AF\\u06CC]";

/**
 * عدد لاتین داخل متن فارسی با جداکنندهٔ فارسی: «1,500,000» ← «۱٬۵۰۰٬۰۰۰» و «2.5» ← «۲٫۵».
 * پیش‌تر «۱,۵۰۰,۰۰۰» با ویرگول انگلیسی می‌ماند. فقط وقتی معنا روشن است: گروه‌های سه‌رقمی یا یک ممیز؛
 * نشانی IP، «12,34»، تاریخ و ساعت دست نمی‌خورند.
 */
function faNumber(d: string): string {
  if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(d)) d = d.replace(/,/g, "٬").replace(".", "٫");
  else if (/^\d+\.\d+$/.test(d)) d = d.replace(".", "٫");
  return toFaDigits(d);
}

/**
 * ویرایش نگارشی متن فارسی و گزارش تعداد اصلاح‌ها:
 * «ي/ك» عربی، نیم‌فاصلهٔ «می/نمی» و «ها/های/تر/ترین»، ویرگول و علامت سؤال فارسی،
 * ارقام لاتین داخل متن فارسی و فاصلهٔ اضافهٔ پیش از علامت‌ها.
 */
export function fixPersianText(text: string, { digits = true }: { digits?: boolean } = {}): FixPersianResult {
  text ??= "";
  const fixes = { arabic: 0, zwnj: 0, punctuation: 0, digits: 0, spacing: 0 };
  const sub = (s: string, re: RegExp, to: string | ((...m: string[]) => string), key: keyof typeof fixes) =>
    s.replace(re, (...m) => {
      fixes[key]++;
      return typeof to === "string" ? to.replace(/\$(\d)/g, (_, i) => m[Number(i)] ?? "") : to(...(m as string[]));
    });
  const L = FA_LETTER;
  let out = text;
  out = sub(out, /[يى]/g, "ی", "arabic");
  out = sub(out, /ك/g, "ک", "arabic");
  out = sub(out, new RegExp(`(^|[\\s(«])(ن?می) (?=${L})`, "g"), "$1$2\u200c", "zwnj");
  out = sub(out, new RegExp(`(${L}\\s*),(?=\\s)`, "g"), "$1،", "punctuation");
  // «سلام,دنیا» (بی‌فاصله) هم ویرگول فارسی و یک فاصله می‌گیرد؛ پیش‌تر فقط با فاصلهٔ بعدش درست می‌شد
  out = sub(out, new RegExp(`(${L}),(?=${L})`, "g"), "$1، ", "punctuation");
  out = sub(out, new RegExp(`(${L}\\s*)\\?`, "g"), "$1؟", "punctuation");
  out = sub(out, new RegExp(`(${L}\\s*);`, "g"), "$1؛", "punctuation");
  out = sub(out, / +([،؛؟!.:])(?=\s|$)/g, "$1", "spacing");
  out = sub(out, / {2,}/g, " ", "spacing");
  // پس از علامت‌ها و فاصله‌ها، تا «کتاب ها,» و «کتاب  ها» هم در همان بار اول نیم‌فاصله بگیرند
  out = sub(out, new RegExp(`(${L}) (ها|های|هایی|هایم|هایت|هایش|تر|ترین)(?=$|[\\s.،؛؟!»)])`, "g"), "$1\u200c$2", "zwnj");
  if (digits) {
    // نشانی، ایمیل و کد لاتین («example.com/page2»، «a@b.ir»، «SKU_12») دست نمی‌خورد. متن در همین واژه‌ها بریده می‌شود،
    // نه این‌که با نویسهٔ خصوصی جایگزین شود: آن روش آیکن‌فونت‌های داخل متن و متن‌های خیلی بلند را خراب می‌کرد
    const number = new RegExp(`(${L}[\\s\\u200c]*)(\\d+(?:[/:.,٫٬-]\\d+)*)|(\\d+(?:[/:.,٫٬-]\\d+)*)(?=[\\s\\u200c]*${L})`, "g");
    out = out
      .split(/(\S*[A-Za-z@_#]\S*)/)
      // عدد با جداکننده (1403/05/12، 12:30) یکجا تبدیل می‌شود، نه تکه‌تکه
      .map((part, i) => (i % 2 ? part : sub(part, number, (m: string, pre?: string, d1?: string, d2?: string) => (pre ? pre + faNumber(d1!) : faNumber(d2!)), "digits")))
      .join("");
  }
  const count = Object.values(fixes).reduce((a, b) => a + b, 0);
  return { text: out, fixes, count };
}
