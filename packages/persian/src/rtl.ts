// معادل منطقیِ خاصیت‌ها، مقدارها و کلاس‌های فیزیکی CSS و Tailwind؛ پایهٔ قانون‌های RTL لینترهای کاشی.
//
// جهت (dir) تعیین می‌کند «چپ» کدام سمت منطقی است. پیش‌فرض rtl است: در صفحهٔ راست‌به‌چپ margin-left
// سمت «پایان» خط است، پس جایگزینی که ظاهر فعلی صفحه را عوض نمی‌کند margin-inline-end است، نه start.
// پروژه‌ای که اول چپ‌به‌راست نوشته شده dir: "ltr" بدهد.

export type InlineDirection = "rtl" | "ltr";

const side = (physical: "left" | "right", dir: InlineDirection) =>
  (physical === "left") === (dir === "ltr") ? "start" : "end";

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

/**
 * معادل منطقی یک خاصیت فیزیکی CSS، یا undefined اگر خاصیت فیزیکی نیست. هم kebab-case (CSS) و هم
 * camelCase (style در JSX) را می‌پذیرد و به همان شکل برمی‌گرداند. پیشوند -webkit- و مانند آن را نگه می‌دارد.
 *
 * logicalProperty("margin-left") // "margin-inline-end"
 * logicalProperty("paddingRight", "ltr") // "paddingInlineEnd"
 * logicalProperty("border-top-left-radius") // "border-start-end-radius"
 */
export function logicalProperty(prop: string, dir: InlineDirection = "rtl"): string | undefined {
  const isCamel = !prop.includes("-") && /[A-Z]/.test(prop);
  const k = isCamel ? kebab(prop) : prop.toLowerCase();
  const vendor = /^-(webkit|moz|ms|o)-/.exec(k)?.[0] ?? "";
  const p = k.slice(vendor.length);
  let out: string | undefined;
  let m: RegExpExecArray | null;
  if ((m = /^(margin|padding|scroll-margin|scroll-padding)-(left|right)$/.exec(p))) out = `${m[1]}-inline-${side(m[2] as "left", dir)}`;
  else if ((m = /^border-(left|right)(-width|-style|-color)?$/.exec(p))) out = `border-inline-${side(m[1] as "left", dir)}${m[2] ?? ""}`;
  else if ((m = /^(left|right)$/.exec(p))) out = `inset-inline-${side(m[1] as "left", dir)}`;
  else if ((m = /^border-(top|bottom)-(left|right)-radius$/.exec(p))) out = `border-${m[1] === "top" ? "start" : "end"}-${side(m[2] as "left", dir)}-radius`;
  if (!out) return undefined;
  out = vendor + out;
  return isCamel ? camel(out) : out;
}

/**
 * مقدار منطقی برای text-align، float و clear (left/right)، یا undefined.
 *
 * logicalValue("text-align", "right") // "start"
 * logicalValue("float", "left") // "inline-end"
 */
export function logicalValue(prop: string, value: string, dir: InlineDirection = "rtl"): string | undefined {
  const p = kebab(prop).toLowerCase();
  const v = value.trim().toLowerCase();
  if (v !== "left" && v !== "right") return undefined;
  if (p === "text-align" || p === "text-align-last") return side(v, dir);
  if (p === "float" || p === "clear") return `inline-${side(v, dir)}`;
  return undefined;
}

/** خاصیت‌هایی که logicalValue برایشان مقدار منطقی دارد */
export const LOGICAL_VALUE_PROPERTIES = ["text-align", "text-align-last", "float", "clear"] as const;

export interface LogicalClassOptions {
  /** @default "rtl" */
  dir?: InlineDirection;
  /**
   * نام کلاس جای افقی: "inset-s" (Tailwind 4.2 به بعد؛ start-* در 4.3 حذف شد) یا "start" (Tailwind 3.3 تا 4.2).
   * @default "inset-s"
   */
  inset?: "inset-s" | "start";
  /** پیشوند کلاس‌ها در Tailwind 3 (مثل "tw-")؛ پیشوند Tailwind 4 (tw:) خودش یک variant است و لازم نیست */
  prefix?: string;
}

/** variantها (md:hover:) و !important را از اسم کلاس جدا می‌کند؛ دونقطهٔ داخل [] و () شمرده نمی‌شود */
export function splitTailwindClass(cls: string): { variants: string; important: "" | "prefix" | "suffix"; negative: boolean; base: string } {
  let depth = 0, cut = 0;
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) cut = i + 1;
  }
  const variants = cls.slice(0, cut);
  let rest = cls.slice(cut);
  let important: "" | "prefix" | "suffix" = "";
  if (rest.startsWith("!")) { important = "prefix"; rest = rest.slice(1); }
  else if (rest.endsWith("!")) { important = "suffix"; rest = rest.slice(0, -1); }
  const negative = rest.startsWith("-");
  if (negative) rest = rest.slice(1);
  return { variants, important, negative, base: rest };
}

/**
 * کلاس منطقی Tailwind به‌جای کلاس فیزیکی، یا undefined اگر کلاس فیزیکی نیست. variantها، منفی و ! حفظ می‌شوند.
 *
 * logicalTailwindClass("md:-ml-4") // "md:-me-4"
 * logicalTailwindClass("text-right") // "text-start"
 * logicalTailwindClass("left-0", { inset: "start" }) // "end-0"
 */
export function logicalTailwindClass(cls: string, { dir = "rtl", inset = "inset-s", prefix = "" }: LogicalClassOptions = {}): string | undefined {
  const { variants, important, negative, base: full } = splitTailwindClass(cls);
  if (prefix && !full.startsWith(prefix)) return undefined;
  const base = full.slice(prefix.length);
  const s = (p: string) => (side(p === "l" || p === "left" ? "left" : "right", dir) === "start" ? "s" : "e");
  const ins = (p: string) => (inset === "inset-s" ? `inset-${s(p)}` : side(p === "l" || p === "left" ? "left" : "right", dir));
  let out: string | undefined;
  let m: RegExpExecArray | null;
  if ((m = /^(m|p|scroll-m|scroll-p)([lr])-(.+)$/.exec(base))) out = `${m[1]}${s(m[2])}-${m[3]}`;
  else if ((m = /^(left|right)-(.+)$/.exec(base))) out = `${ins(m[1])}-${m[2]}`;
  else if ((m = /^rounded-([lr])(-.+)?$/.exec(base))) out = `rounded-${s(m[1])}${m[2] ?? ""}`;
  else if ((m = /^rounded-([tb])([lr])(-.+)?$/.exec(base))) out = `rounded-${m[1] === "t" ? "s" : "e"}${s(m[2])}${m[3] ?? ""}`;
  else if ((m = /^border-([lr])(-.+)?$/.exec(base))) out = `border-${s(m[1])}${m[2] ?? ""}`;
  else if ((m = /^text-(left|right)$/.exec(base))) out = `text-${side(m[1] as "left", dir)}`;
  else if ((m = /^(float|clear)-(left|right)$/.exec(base))) out = `${m[1]}-${side(m[2] as "left", dir)}`;
  if (!out) return undefined;
  return `${variants}${important === "prefix" ? "!" : ""}${negative ? "-" : ""}${prefix}${out}${important === "suffix" ? "!" : ""}`;
}
