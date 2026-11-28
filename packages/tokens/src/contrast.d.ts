
/** [توکن متن یا حاشیه، توکن پس‌زمینه، حداقل نسبت] */
export type ContrastPair = [string, string, number];
export declare const CONTRAST_PAIRS: ContrastPair[];
export declare const HIGH_CONTRAST_PAIRS: ContrastPair[];
export declare const CHART_PAIRS: ContrastPair[];

export interface ContrastResult {
  theme: "dark" | "light";
  /** حالت کنتراست بالا (AAA) */
  high: boolean;
  fg: string;
  bg: string;
  min: number;
  /** نسبت، رو به پایین تا دو رقم اعشار */
  ratio: number;
  pass: boolean;
  /** رنگ نهایی متن و پس‌زمینه (رنگ‌های شفاف روی زمینه ترکیب شده‌اند) */
  fgColor: string;
  bgColor: string;
}

/** طیف ۱۱ پله‌ای برند به hex؛ همان رنگ‌هایی که createTheme با color-mix در CSS می‌سازد */
export declare function brandHexScale(color: string): Record<number, string>;
/** نسبت کنتراست WCAG دو رنگ */
export declare function contrastRatio(a: string | number[], b: string | number[]): number;
/**
 * کنتراست جفت‌های توکن در تم تیره و روشن (و کنتراست بالا).
 * بدون brand: رنگ پیش‌فرض کاشی. پیش‌فرض فقط جفت‌هایی که به برند مربوط‌اند؛ all: true همه.
 */
export declare function checkContrast(options?: { brand?: string; all?: boolean }): {
  results: ContrastResult[];
  /** همهٔ جفت‌های AA قبول‌اند */
  pass: boolean;
  /** همهٔ جفت‌های کنتراست بالا (AAA) قبول‌اند */
  highPass: boolean;
};
/** نزدیک‌ترین رنگ (همان رنگ‌مایه، روشنایی دیگر) که همهٔ جفت‌های AA برند را رد می‌کند؛ ممکن نباشد null */
export declare function suggestBrand(color: string): string | null;
