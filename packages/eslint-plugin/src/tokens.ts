// منطق مشترک قانون‌های توکن (در ESLint و Stylelint همین فایل کپی نمی‌شود؛ stylelint-plugin آن را از این پکیج می‌گیرد)
import { KASHI_DATA } from "./generated/kashi-data.js";

export { KASHI_DATA };

const NAMES = new Set(KASHI_DATA.names);

export function isKnownToken(name: string): boolean {
  return NAMES.has(name);
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** نزدیک‌ترین نام توکن (برای غلط تایپی)، یا undefined */
export function closestToken(name: string): string | undefined {
  let best: string | undefined, bestD = Infinity;
  for (const n of KASHI_DATA.names) {
    const d = distance(name, n);
    if (d < bestD) [best, bestD] = [n, d];
  }
  return bestD <= Math.max(2, Math.floor(name.length / 5)) ? best : undefined;
}

/** توکن(های) کاشی برای یک رنگ hex (#abc یا #aabbcc)، یا [] */
export function tokensForColor(hex: string): string[] {
  let h = hex.toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(h)) h = "#" + [...h.slice(1)].map((c) => c + c).join("");
  // سفید و سیاه خالص عمداً ثابت‌اند (متن روی عکس، چاپ، سایه در color-mix) و نباید با تم عوض شوند
  if (h === "#ffffff" || h === "#000000") return [];
  return KASHI_DATA.colors[h] ?? [];
}

export type SizeKind = "space" | "radius" | "fontSize";
/** توکن کاشی برای یک اندازه (مثل 1rem یا 16px)، یا undefined */
export function tokenForSize(kind: SizeKind, value: string): string | undefined {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(value.trim());
  if (!m || Number(m[1]) <= 0) return undefined;
  // کمتر از ۴px (۰٫۲۵rem) خط مو و تنظیم ریز است، نه فاصله‌گذاری طراحی
  if (kind === "space" && (m[2] === "px" ? Number(m[1]) < 4 : Number(m[1]) < 0.25)) return undefined;
  return KASHI_DATA[kind][`${+Number(m[1]).toFixed(4)}${m[2]}`];
}

/** نوع اندازه بر اساس خاصیت CSS (kebab یا camel) */
export function sizeKindOf(prop: string): SizeKind | undefined {
  const p = prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  // inset/top/left مختصات جای‌گذاری‌اند، نه فاصله‌گذاری؛ توکن فاصله برایشان معنا ندارد
  if (/^(margin|padding|gap|row-gap|column-gap|scroll-margin|scroll-padding)(-|$)/.test(p)) return "space";
  if (/radius$/.test(p)) return "radius";
  if (p === "font-size") return "fontSize";
  return undefined;
}

export function isColorProperty(prop: string): boolean {
  const p = prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  return /^(color|background|background-color|border(-[a-z-]+)?-color|border(-(top|right|bottom|left|inline|block)(-start|-end)?)?|outline(-color)?|fill|stroke|caret-color|accent-color|text-decoration-color|column-rule-color|box-shadow|text-shadow|stop-color|flood-color|lighting-color|text-emphasis-color)$/.test(p);
}
