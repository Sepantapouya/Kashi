const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

/** ارقام لاتین را فارسی می‌کند: 1403 → ۱۴۰۳ */
export function toFaDigits(value: string | number): string {
  return String(value ?? "").replace(/\d/g, (d) => FA[Number(d)]);
}

/** ارقام فارسی و عربی را لاتین می‌کند: ۱۴۰۳ → 1403 */
export function toEnDigits(value: string): string {
  // مقدار هنوز نیامده (undefined از سرور) خالی است، نه خطا
  return String(value ?? "").replace(/[۰-۹٠-٩]/g, (d) => {
    const fa = FA.indexOf(d);
    return String(fa >= 0 ? fa : AR.indexOf(d));
  });
}

/** فقط ارقام (با هر خطی) را نگه می‌دارد و لاتین برمی‌گرداند */
export function onlyDigits(value: string): string {
  return toEnDigits(value).replace(/\D/g, "");
}

/**
 * ارقام یک شناسه را برمی گرداند، به شرطی که ورودی فقط رقم و فاصله و خط تیره باشد.
 * حرف وسط شماره یعنی ورودی خراب است و نباید بی صدا حذف شود؛ در این حالت null برمی گردد.
 */
export function identifierDigits(value: string): string | null {
  const en = toEnDigits(value);
  return /^[\d\s-]*$/.test(en) ? en.replace(/\D/g, "") : null;
}

export interface FormatNumberOptions {
  /** @default "fa" */
  digits?: "fa" | "latin";
}

/**
 * متن عددی را می‌خواند: ارقام فارسی و عربی، جداکنندهٔ هزارگان (٬ یا ,)، ممیز (٫ یا . یا یک «/» میان دو رقم، مثل ۱۲/۵) و علامت منفی (- یا −).
 * «۱٬۲۵۰٫۵» → 1250.5؛ متن بدون رقم → null
 */
export function parseNumber(value: string): number | null {
  const en = toEnDigits(value).trim();
  // «1.5e21» خروجی خود جاوااسکریپت برای عددهای خیلی بزرگ و خیلی کوچک است؛ حذف «e» آن را ۱٫۵۲۱ می‌کرد
  if (/^[-+]?(\d+\.?\d*|\.\d+)e[-+]?\d+$/i.test(en)) return Number.isFinite(Number(en)) ? Number(en) : null;
  const s = en.replace(/٫/g, ".").replace(/−/g, "-").replace(/^([^/.]*\d)\/(\d[^/.]*)$/, "$1.$2");
  const neg = /^\s*-/.test(s);
  const parts = s.replace(/[^\d.]/g, "").split(".");
  // بیش از یک نقطه یعنی نقطه جداکنندهٔ هزارگان است (1.250.000)
  const [int, frac] = parts.length > 2 ? [parts.join(""), ""] : [parts[0], parts[1] ?? ""];
  if (!int && !frac) return null;
  const n = Number(`${int || "0"}.${frac || "0"}`);
  return neg && n !== 0 ? -n : n;
}

/** عدد با جداکنندهٔ هزارگان فارسی (٬) و ممیز فارسی (٫): 1250000.5 → ۱٬۲۵۰٬۰۰۰٫۵ */
export function formatNumber(value: number | string, { digits = "fa" }: FormatNumberOptions = {}): string {
  const n = typeof value === "number" ? value : parseNumber(value);
  if (n === null || !Number.isFinite(n)) return "";
  // عددی که گرد می‌شود و صفر می‌ماند (0.0001-) علامت ندارد: «۰»، نه «-۰»
  const out = new Intl.NumberFormat("en-US").format(n).replace(/^-0$/, "0");
  return digits === "fa" ? toFaDigits(out).replace(/,/g, "٬").replace(/\./g, "٫") : out;
}
