import { toEnDigits } from "./digits.js";
import { fixKeyboardLayout, looksLikeWrongLayout } from "./keyboard.js";

/**
 * یکدست‌سازی برای مقایسه (نه برای نمایش): حروف کوچک، ارقام لاتین، «ي/ى» ← «ی»، «ك» ← «ک»، «ة/ۀ» ← «ه»،
 * «أ/إ/ٱ» ← «ا»، «ؤ» ← «و»، بدون اعراب و کشیده، و بدون نیم‌فاصله (پس «میخواهم» با «می‌خواهم» یکی است).
 */
export function normalizeForSearch(text: string): string {
  return toEnDigits(text)
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ةۀ]/g, "ه")
    .replace(/[أإٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[‌‍‎‏]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// نگاشت حروف فارسی به صامت لاتین؛ حروف هم‌صدا (ث س ص، ذ ز ض ظ، ت ط، ح ه، غ ق) یکی می‌شوند
const FA: Record<string, string> = {
  ب: "b", پ: "p", ت: "t", ث: "s", ج: "j", چ: "C", ح: "h", خ: "x", د: "d", ذ: "z", ر: "r", ز: "z", ژ: "J",
  س: "s", ش: "S", ص: "s", ض: "z", ط: "t", ظ: "z", غ: "q", ف: "f", ق: "q", ک: "k", گ: "g", ل: "l", م: "m",
  ن: "n", ه: "h", و: "v", ی: "y", ا: "", آ: "", ع: "", ء: "", ئ: "y",
};

/** اسکلت صامت یک واژهٔ فارسی: «محمد» ← mhmd، «ممد» ← mmd */
function faWord(w: string): string {
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    if (/[0-9]/.test(c)) { out += c; continue; }
    let m = FA[c];
    if (m === undefined) continue;
    // «و» و «ی» وسط و آخر واژه بیشتر صدادارند (u/o/i) تا صامت؛ «ه» آخر واژه هم صدای e است
    if ((c === "و" || c === "ی") && i > 0) m = "";
    if (c === "ه" && i === w.length - 1 && i > 0) m = "";
    out += m;
  }
  return out;
}

/** اسکلت صامت یک واژهٔ فینگلیش: «mamad» ← mmd، «khosro» ← xsr */
function latinWord(w: string): string {
  let s = w
    .replace(/kh/g, "x").replace(/gh/g, "q").replace(/sh/g, "S").replace(/ch/g, "C").replace(/zh/g, "J")
    .replace(/ph/g, "f").replace(/c/g, "k").replace(/w/g, "v").replace(/'/g, "")
    .replace(/(?<=[aeiou])h$/, "");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ("aeiou".includes(c)) continue;
    if ((c === "v" || c === "y") && i > 0) continue;
    if (/[a-zA-Z0-9]/.test(c)) out += c;
  }
  return out;
}

const collapse = (s: string) => s.replace(/(.)\1+/g, "$1");

/** اسکلت صامت متن، واژه‌به‌واژه، برای پیدا کردن «ممد» با «mamad» یا «علی» با «ali» */
export function searchSkeleton(text: string): string[] {
  return normalizeForSearch(text)
    .split(/[\s\-_.,،]+/)
    .filter(Boolean)
    .map((w) => collapse(/[a-z]/.test(w) ? latinWord(w) : faWord(w)));
}

function textScore(q: string, t: string): number {
  if (!q) return 1;
  if (t.startsWith(q)) return 4;
  if (t.includes(" " + q)) return 3;
  if (t.includes(q)) return 2;
  return 0;
}

function skeletonScore(q: string[], t: string[], typed: number): number {
  const qs = q.join("");
    if (!qs) return 0;
  // پرسش کوتاه یک‌صامتی («t»، «sh») فقط با شروع متن جور می‌شود تا فهرست شلوغ نشود
  if (qs.length === 1 && typed < 3) return t[0]?.startsWith(qs) ? 1.2 : 0;
  // واژه‌های پرسش به ترتیب، هرکدام پیشوند یکی از واژه‌های متن
  let ti = 0;
  let firstAt = -1;
  for (const w of q) {
    while (ti < t.length && !t[ti].startsWith(w)) ti++;
    if (ti === t.length) {
      // تطبیق داخل یک واژه، به شرط این‌که صامت اول هم یکی باشد («mamad» ← «محمد»، ولی نه «احمدی»)
      return q.length === 1 && t.some((w) => w[0] === qs[0] && w.includes(qs)) ? 0.8 : 0;
    }
    if (firstAt < 0) firstAt = ti;
    ti++;
  }
  return firstAt === 0 ? 1.6 : 1.3;
}

/**
 * امتیاز تطبیق پرسش با متن (۰ یعنی نه). ترتیب: شروع متن ۴، شروع یک واژه ۳، هر جای متن ۲،
 * بعد تطبیق آوایی فینگلیش و فارسی (۱٫۶ تا ۰٫۸). پرسشی که با چیدمان اشتباه صفحه‌کلید تایپ شده («hdvhk») هم پیدا می‌شود.
 */
export function persianMatch(query: string, text: string): number {
  const q = normalizeForSearch(query);
  if (!q) return 1;
  const t = normalizeForSearch(text);
  const direct = textScore(q, t);
  if (direct) return direct;
  if (looksLikeWrongLayout(query)) {
    const fixed = normalizeForSearch(fixKeyboardLayout(query, "fa"));
    const s = textScore(fixed, t);
    if (s) return s - 0.1;
  }
  return skeletonScore(searchSkeleton(q), searchSkeleton(t), q.replace(/\s/g, "").length);
}

/** فیلتر و مرتب‌سازی فهرست با persianMatch؛ بهترین‌ها اول، با حفظ ترتیب اصلی در امتیاز برابر */
export function persianFilter<T>(items: readonly T[], query: string, toText: (item: T) => string = String): T[] {
  if (!normalizeForSearch(query)) return items.slice();
  return items
    .map((item, i) => ({ item, i, s: persianMatch(query, toText(item)) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.item);
}

/**
 * جای پرسش در متن اصلی، برای برجسته کردن: [شروع، پایان) یا null.
 * مقایسه مثل normalizeForSearch است (اعراب، کشیده و نیم‌فاصله نادیده، ي/ی و ارقام یکی)،
 * ولی اندیس‌ها مال متن اصلی‌اند؛ پس در «مُحَمَّد رضا» برجستهٔ «رضا» روی خود «رضا» می‌افتد.
 */
export function matchRange(text: string, query: string): [number, number] | null {
  const q = normalizeForSearch(query);
  if (!q) return null;
  let norm = "";
  const from: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const n = /\s/.test(c) ? (norm === "" || norm.endsWith(" ") ? "" : " ") : normalizeForSearch(c);
    for (const ch of n) {
      norm += ch;
      from.push(i);
    }
  }
  const at = norm.indexOf(q);
  if (at < 0) return null;
  let end = from[at + q.length - 1] + 1;
  // اعراب و کشیدهٔ پس از حرف آخر هم جزو همان حرف‌اند
  while (end < text.length && !/[\s‌]/.test(text[end]) && normalizeForSearch(text[end]) === "") end++;
  return [from[at], end];
}
