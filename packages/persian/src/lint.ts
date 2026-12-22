// تشخیص اشتباه‌های نگارشی متن فارسی با جای دقیق هر اشتباه؛ پایهٔ لینترهای کاشی
// (@kashi-ui/eslint-plugin و @kashi-ui/stylelint-plugin). برخلاف fixPersianText که متن را یکجا
// اصلاح می‌کند، این‌جا هر اشتباه جدا با بازه و جایگزین پیشنهادی برمی‌گردد.

import { toEnDigits, toFaDigits } from "./digits.js";

/** نوع اشتباه */
export type PersianTextIssueType =
  /** «ي»، «ى» یا «ك» عربی، یا شکل‌های نمایشی عربی (U+FB50…U+FEFC) که از PDF کپی می‌شوند */
  | "arabic-char"
  /** رقم عربی (٤٥٦) یا رقم لاتین در متن فارسی (یا برعکس با digits: "latin") */
  | "digit"
  /** نیم‌فاصلهٔ جاافتاده: «می شود»، «کتاب ها»، «بزرگ تر»، «خسته ام» */
  | "missing-zwnj"
  /** فاصلهٔ صفرعرض (U+200B) به‌جای نیم‌فاصله بین حروف فارسی */
  | "zwsp"
  /** نیم‌فاصلهٔ تکراری یا بی‌جا (کنار فاصله، علامت، رقم یا حرف لاتین) */
  | "invalid-zwnj"
  /** فاصلهٔ اضافه پیش از «،» «؛» «؟» «!» «.» «:» «)» «»» یا پس از «(» «« */
  | "space-before-punctuation"
  /** فاصلهٔ جاافتاده پس از «،» «؛» «؟» «!» */
  | "missing-space-after-punctuation"
  /** «,» «?» «;» لاتین کنار متن فارسی */
  | "latin-punctuation"
  /** کشیده (ـ) بین حروف */
  | "kashida"
  /** اعراب تکراری، بی‌پایه یا (با diacritics: "all") اعراب غیرضروری */
  | "diacritic"
  /** نشانهٔ جهت (LRM، RLM، ALM) بی‌اثر بین دو حرف، یا تکراری */
  | "bidi-mark";

export interface PersianTextIssue {
  type: PersianTextIssueType;
  /** شروع بازه (اندیس در متن ورودی) */
  start: number;
  /** پایان بازه (بدون خودش) */
  end: number;
  /** متن اشتباه، همان text.slice(start, end) */
  found: string;
  /** جایگزین پیشنهادی بازه؛ رشتهٔ خالی یعنی حذف */
  replacement: string;
}

export interface LintPersianTextOptions {
  /**
   * ارقام: "fa" ارقام لاتین کنار متن فارسی و ارقام عربی را فارسی می‌کند (پیش‌فرض)،
   * "latin" ارقام فارسی و عربی را لاتین می‌کند، false ارقام را بررسی نمی‌کند (ارقام عربی همچنان گزارش می‌شوند).
   */
  digits?: "fa" | "latin" | false;
  /**
   * اعراب: "invalid" فقط اعراب تکراری و بی‌پایه (پیش‌فرض)، "all" هر اعرابی جز allowedDiacritics.
   */
  diacritics?: "invalid" | "all";
  /** اعرابی که با diacritics: "all" مجازند. پیش‌فرض: تنوین نصب «ً»، تشدید «ّ» و همزهٔ «ٔ» (خانهٔ، مثلاً، مکرّر) */
  allowedDiacritics?: string;
}

/** حروف خط عربی‌فارسی (بدون ارقام، اعراب و کشیده) */
const L = "\\u0620-\\u063A\\u0641-\\u064A\\u066E\\u066F\\u0671-\\u06D3\\u06D5\\u06EE\\u06EF\\u06FA-\\u06FC\\u06FF";
/** اعراب */
const D = "\\u064B-\\u065F\\u0670";
const ZWNJ = "\u200C";
const KASHIDA = "\u0640";
const isLetter = (c: string | undefined) => !!c && new RegExp(`[${L}]`).test(c);
const isDiacritic = (c: string | undefined) => !!c && new RegExp(`[${D}]`).test(c);
const LATIN_LETTER = /[A-Za-z]/;
const PERSIAN_WORD = new RegExp(`[${L}][${D}${KASHIDA}${ZWNJ}]*[${L}]`);
const DEFAULT_ALLOWED_DIACRITICS = "\u064B\u0651\u0654";

/** آیا متن «متن فارسی» است: دست‌کم یک کلمهٔ دوحرفی با خط فارسی. یک «ي» تنها (داده، جدول تبدیل) متن نیست. */
export function hasPersianText(text: string): boolean {
  return PERSIAN_WORD.test(text);
}

/** بازه‌هایی که دست نمی‌خورند: نشانی وب، ایمیل، مسیر، جای‌نگهدار ({name}، %s، ${x})، تگ HTML، `کد` و «نقل‌قول لاتین» */
function protectedRanges(text: string): [number, number][] {
  const out: [number, number][] = [];
  const res = [
    /\b[a-z][a-z0-9+.-]*:\/\/[^\s"'<>«»]+/gi,
    /\bwww\.[^\s"'<>«»]+/gi,
    /\b(?:mailto|tel|sms|data|javascript):[^\s"'<>«»]+/gi,
    /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
    /(?:^|(?<=[\s("'«]))\.{0,2}\/[^\s"'<>«»،؛]*/g,
    /\{\{[^{}]*\}\}|\{[^{}\s]*\}|\$\{[^}]*\}|%(?:\d+\$)?[sdifoOjc]/g,
    /<\/?[A-Za-z][^<>]*>/g,
    /`[^`]*`/g,
    /&(?:#\d+|#x[\da-f]+|[a-z]+);/gi,
    // نقل‌قول بی‌حرف فارسی: «0, 50, 100»، «Ctrl+S»، «?»؛ مقدار لفظی است، نه متن فارسی
    /«[^«»\u0600-\u06FF]*»/g,
  ];
  for (const re of res) for (const m of text.matchAll(re)) out.push([m.index!, m.index! + m[0].length]);
  return out;
}

const STOP_AFTER_MI = new Set(["و", "به", "که", "از", "را", "با", "در", "تا", "یا", "هم"]);
/** صفت‌های رایجی که «تر» جدا پس از آن‌ها حتماً پسوند تفضیلی است */
const COMPARATIVE_BASES = new Set(
  "بیش کم بزرگ کوچک زیاد سریع کند مهم ساده راحت سخت آسان بلند کوتاه پایین بالا دور نزدیک جدید تازه قدیمی ارزان گران سبک سنگین قوی ضعیف روشن تیره خوب بد پیش دقیق بهینه امن کامل واضح شفاف پررنگ کمرنگ پهن باریک ضخیم نازک گرم سرد عمیق مناسب زیبا خوانا تمیز".split(" "),
);
const NO_EZAFE_SUFFIX = new Set(["که", "نه", "چه", "به", "ته"]);
const FA_PUNCT_BEFORE = "،؛؟!:.»)\\]";

function wordBefore(text: string, end: number): string {
  const m = new RegExp(`[${L}${D}${KASHIDA}${ZWNJ}]+$`).exec(text.slice(0, end));
  return m ? m[0] : "";
}
function wordAfter(text: string, start: number): string {
  const m = new RegExp(`^[${L}${D}${KASHIDA}${ZWNJ}]+`).exec(text.slice(start));
  return m ? m[0] : "";
}
const letters = (w: string) => w.replace(new RegExp(`[^${L}]`, "g"), "");

/** نگاشت شکل‌های نمایشی و حروف عربی به حرف فارسی */
function persianLetter(ch: string): string {
  return ch
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک");
}


const CONNECTORS = new Set(["و", "یا", "تا", "الی", "-", "–", "—", "/", "،", "از"]);
const NUMBER_TOKEN = /^[(«"'[]*[+\u2212-]?[0-9\u06F0-\u06F9][0-9\u06F0-\u06F9.,/:\u066B\u066C\u2013-]*[)»"'\]،؛.:!؟%٪]*$/;
const CODE_CHAR = /[#_=\\$@&|~^*+<>{}[\]`]/;

/**
 * ارقام لاتین در متن فارسی. عددها با پیونددهنده‌هایشان («۲ تا ۵»، «3 و 4») یک زنجیره‌اند و با هم تصمیم می‌گیرند:
 * زنجیره‌ای که کنار کلمهٔ لاتین است («Tailwind 3 و 4»، «Next.js 15») یا کنار هیچ کلمهٔ فارسی‌ای نیست
 * (داده، مثل «1 یا 16/9») یا عمداً هر دو خط را کنار هم آورده («۱۴۰۵/۸/۱۶ یا 1405-08-16») دست نمی‌خورد.
 * شماره‌های چندنقطه‌ای (1.4.11، 1.1.1.1) و تاریخ ISO (2026-11-01) هم شناسه‌اند، نه عدد متن.
 */
function lintLatinDigits(text: string, add: (start: number, end: number, rep: string) => void): void {
  const tokens = [...text.matchAll(/[^\s\u00A0]+/g)].map((t) => ({ s: t[0], at: t.index! }));
  const persianLetter = new RegExp(`[${L}]`);
  const kind = (t: { s: string } | undefined): "none" | "num" | "conn" | "latin" | "persian" | "other" => {
    if (!t) return "none";
    // «+98»، «#12»، «a_1» کد یا شناسه‌اند
    if (LATIN_LETTER.test(t.s) || CODE_CHAR.test(t.s)) return "latin";
    if (NUMBER_TOKEN.test(t.s)) return "num";
    if (CONNECTORS.has(t.s)) return "conn";
    if (persianLetter.test(t.s)) return "persian";
    return "other";
  };
  const kinds = tokens.map(kind);
  const isId = (s: string) => /[0-9]+(\.[0-9]+){2,}/.test(s) || /(^|[^0-9])[0-9]{4}-[0-9]{2}-[0-9]{2}($|[^0-9])/.test(s);
  const convert = (t: { s: string; at: number }) => {
    if (isId(t.s)) return;
    for (const d of t.s.matchAll(/[0-9]+/g)) add(t.at + d.index!, t.at + d.index! + d[0].length, toFaDigits(d[0]));
  };
  for (let k = 0; k < tokens.length; k++) {
    // کلمهٔ فارسی چسبیده به رقم: «سال1403»
    if (kinds[k] === "persian" && /[0-9]/.test(tokens[k].s)) {
      convert(tokens[k]);
      continue;
    }
    if (kinds[k] !== "num") continue;
    // زنجیره: عدد (پیونددهنده عدد)*
    let j = k;
    while (kinds[j + 1] === "conn" && kinds[j + 2] === "num") j += 2;
    const chain = tokens.slice(k, j + 1).filter((_, i) => i % 2 === 0);
    const left = kinds[k - 1], right = kinds[j + 1];
    // «+98 و 0098»: آن سوی پیونددهنده هم حساب است
    const farLeft = left === "conn" ? kinds[k - 2] : left, farRight = right === "conn" ? kinds[j + 2] : right;
    k = j;
    if (farLeft === "latin" || farRight === "latin") continue;
    if (!(left === "persian" || left === "conn" || right === "persian" || right === "conn")) continue;
    const latinDigits = chain.some((t) => /[0-9]/.test(t.s)), persianDigits = chain.some((t) => /[\u06F0-\u06F9]/.test(t.s));
    if (latinDigits && persianDigits) continue;
    chain.forEach(convert);
  }
}

/**
 * اشتباه‌های نگارشی یک متن فارسی را با جای دقیقشان برمی‌گرداند (مرتب بر اساس جا).
 * متنی که هیچ کلمهٔ فارسی ندارد بی‌اشکال است. نشانی وب، ایمیل، مسیر، جای‌نگهدارها ({name}، %s)،
 * تگ‌های HTML و `کد` دست نمی‌خورند.
 *
 * lintPersianText("كتاب ها") // [{ type: "arabic-char", start: 0, end: 1, found: "ك", replacement: "ک" }, { type: "missing-zwnj", … }]
 */
export function lintPersianText(text: string, options: LintPersianTextOptions = {}): PersianTextIssue[] {
  if (!hasPersianText(text)) return [];
  const { digits = "fa", diacritics = "invalid", allowedDiacritics = DEFAULT_ALLOWED_DIACRITICS } = options;
  const issues: PersianTextIssue[] = [];
  const guard = protectedRanges(text);
  const add = (type: PersianTextIssueType, start: number, end: number, replacement: string) => {
    if (guard.some(([a, b]) => start < b && end > a) || guard.some(([a, b]) => start === end && start > a && start < b)) return;
    issues.push({ type, start, end, found: text.slice(start, end), replacement });
  };

  // ۱. حروف عربی و شکل‌های نمایشی
  for (const m of text.matchAll(/[يىك]/g)) {
    const i = m.index!;
    const near = (j: number, step: number) => {
      while (isDiacritic(text[j]) || text[j] === KASHIDA) j += step;
      return text[j];
    };
    if (isLetter(near(i - 1, -1)) || isLetter(near(i + 1, 1))) add("arabic-char", i, i + 1, persianLetter(m[0]));
  }
  // ﷼ (ریال) نماد پول است و عمداً نوشته می‌شود
  for (const m of text.matchAll(/[\uFB50-\uFDFB\uFDFD-\uFDFF\uFE70-\uFEFC]+/g)) {
    add("arabic-char", m.index!, m.index! + m[0].length, persianLetter(m[0]));
  }

  // ۲. ارقام
  for (const m of text.matchAll(/[\u0660-\u0669]+/g)) {
    add("digit", m.index!, m.index! + m[0].length, digits === "latin" ? toEnDigits(m[0]) : toFaDigits(toEnDigits(m[0])));
  }
  if (digits === "latin") {
    for (const m of text.matchAll(/[\u06F0-\u06F9]+/g)) add("digit", m.index!, m.index! + m[0].length, toEnDigits(m[0]));
  } else if (digits === "fa") {
    lintLatinDigits(text, (start, end, rep) => add("digit", start, end, rep));
  }

  // ۳. نیم‌فاصلهٔ جاافتاده
  for (const m of text.matchAll(new RegExp(`(?<![${L}${D}${ZWNJ}${KASHIDA}])(ن?می)([ \\t]+)(?=[${L}])`, "g"))) {
    const next = letters(wordAfter(text, m.index! + m[0].length));
    if (next.length < 2 || STOP_AFTER_MI.has(next)) continue;
    add("missing-zwnj", m.index! + m[1].length, m.index! + m[0].length, ZWNJ);
  }
  // «هایم/هایت/هایش» و «تر» تنها مبهم‌اند («کپ هایت»، «پسماند تر» یعنی خیس)؛ «تر» فقط پس از صفت‌های رایج
  const suffixes = "ها|های|هایی|هایمان|هایتان|هایشان|ترین|تر|تری";
  for (const m of text.matchAll(new RegExp(`(?<=[${L}][${D}]*)([ \\t]+)(${suffixes})(?![${L}${D}${ZWNJ}${KASHIDA}])`, "g"))) {
    const prev = letters(wordBefore(text, m.index!));
    if (prev.length < 2 || STOP_AFTER_MI.has(prev)) continue;
    if ((m[2] === "تر" || m[2] === "تری") && !COMPARATIVE_BASES.has(prev)) continue;
    add("missing-zwnj", m.index!, m.index! + m[1].length, ZWNJ);
  }
  for (const m of text.matchAll(new RegExp(`(?<=ه[${D}]*)([ \\t]+)(ای|ام|ات|اش|ایم|اید|اند|ایی)(?![${L}${D}${ZWNJ}${KASHIDA}])`, "g"))) {
    const prev = letters(wordBefore(text, m.index!));
    if (prev.length < 2 || NO_EZAFE_SUFFIX.has(prev)) continue;
    add("missing-zwnj", m.index!, m.index! + m[1].length, ZWNJ);
  }
  for (const m of text.matchAll(new RegExp(`(?<=[${L}][${D}]*)\\u200B+(?=[${L}])`, "g"))) {
    add("zwsp", m.index!, m.index! + m[0].length, ZWNJ);
  }

  // ۴. نیم‌فاصلهٔ بی‌جا: تکراری، یا کنار چیزی جز حرف فارسی (لبهٔ متن مجاز است: "‌ها" در الحاق رشته‌ها)
  for (const m of text.matchAll(/\u200C+/g)) {
    const i = m.index!, j = i + m[0].length;
    const before = text[i - 1], after = text[j];
    const okBefore = before === undefined || isLetter(before) || isDiacritic(before) || before === KASHIDA;
    const okAfter = after === undefined || isLetter(after) || isDiacritic(after);
    if (!okBefore || !okAfter) add("invalid-zwnj", i, j, "");
    else if (m[0].length > 1) add("invalid-zwnj", i + 1, j, "");
  }

  // ۵. فاصله و علامت‌ها
  const prevOk = `[${L}${D}\\u06F0-\\u06F9»)]`;
  for (const m of text.matchAll(new RegExp(`(?<=${prevOk})([ \\t]+)([${FA_PUNCT_BEFORE}])`, "g"))) {
    const p = m[2], after = text[m.index! + m[0].length];
    if ((p === "." || p === ":") && (after === "." || (after !== undefined && /[A-Za-z0-9/\\]/.test(after)))) continue;
    // «!important» کد است، نه علامت تعجب
    if (p === "!" && after !== undefined && /[A-Za-z]/.test(after)) continue;
    add("space-before-punctuation", m.index!, m.index! + m[1].length, "");
  }
  for (const m of text.matchAll(new RegExp(`([«(\\[])([ \\t]+)(?=[${L}\\u06F0-\\u06F9])`, "g"))) {
    add("space-before-punctuation", m.index! + 1, m.index! + m[0].length, "");
  }
  // رشتهٔ بلند بدون هیچ فاصله‌ای نثر نیست (جدول حروف صفحه‌کلید، داده)
  const prose = /\s/.test(text) || text.length <= 30;
  for (const m of prose ? text.matchAll(new RegExp(`(?<=[${L}${D}\\u06F0-\\u06F9»)])([،؛؟!])(?=[${L}«(])`, "g")) : []) {
    add("missing-space-after-punctuation", m.index! + 1, m.index! + 1, " ");
  }

  // ۶. علامت‌های لاتین کنار متن فارسی
  const looksLikeCss = /[a-z-]+\s*:\s*[^;]*;/i.test(text);
  for (const m of text.matchAll(new RegExp(`(?<=[${L}${D}][ \\t]*)([,?;])`, "g"))) {
    const p = m[1], i = m.index!, after = text[i + 1];
    if (p === "," && !(after === undefined || /[ \t\n]/.test(after) || isLetter(after))) continue;
    if (p === "?" && after !== undefined && /[=&\w]/.test(after)) continue;
    if (p === ";" && (looksLikeCss || !(after === undefined || /[ \t\n]/.test(after) || isLetter(after)))) continue;
    // جملهٔ لاتین با یک واژهٔ فارسی در میانش: «Arabic ي/ك, missing ZWNJ»
    const next = /^[ \t]*([A-Za-z]|$)/.test(text.slice(i + 1));
    const prev = /[A-Za-z][\w)'"”]*[ \t]+[^ \t]*$/.test(text.slice(Math.max(0, i - 40), i));
    if (next && prev) continue;
    add("latin-punctuation", i, i + 1, p === "," ? "،" : p === "?" ? "؟" : "؛");
  }

  // ۷. کشیده پس از حرف (کشیدهٔ آغاز کلمه نشانهٔ پسوند است: «ـها»)
  for (const m of text.matchAll(new RegExp(`(?<=[${L}][${D}]*)\\u0640+(?![${D}])`, "g"))) {
    add("kashida", m.index!, m.index! + m[0].length, "");
  }

  // ۸. اعراب
  for (const m of text.matchAll(new RegExp(`[${D}]`, "g"))) {
    const i = m.index!, c = m[0], before = text[i - 1];
    if (before === c) add("diacritic", i, i + 1, "");
    else if (!(isLetter(before) || isDiacritic(before) || before === KASHIDA)) add("diacritic", i, i + 1, "");
    else if (diacritics === "all" && !allowedDiacritics.includes(c)) add("diacritic", i, i + 1, "");
  }

  // ۹. نشانهٔ جهت بی‌اثر: بین دو حرف (حرف‌ها خودشان جهت دارند) یا تکراری
  for (const m of text.matchAll(/[\u200E\u200F\u061C]+/g)) {
    const i = m.index!, j = i + m[0].length;
    const strong = (c: string | undefined) => !!c && (isLetter(c) || LATIN_LETTER.test(c));
    if (strong(text[i - 1]) && strong(text[j])) add("bidi-mark", i, j, "");
    else if (m[0].length > 1) add("bidi-mark", i + 1, j, "");
  }

  issues.sort((a, b) => a.start - b.start || a.end - b.end);
  return issues;
}

/** نوع نویسهٔ کنترل جهت */
export type BidiControlKind = "mark" | "embedding" | "override" | "isolate" | "pop";

export interface BidiControl {
  index: number;
  char: string;
  /** نام کوتاه یونیکد: LRM، RLM، ALM، LRE، RLE، PDF، LRO، RLO، LRI، RLI، FSI، PDI */
  name: string;
  kind: BidiControlKind;
  /** شکل escape برای رشتهٔ JS، مثل \u202E */
  escape: string;
}

const BIDI: Record<string, [string, BidiControlKind]> = {
  "\u200E": ["LRM", "mark"], "\u200F": ["RLM", "mark"], "\u061C": ["ALM", "mark"],
  "\u202A": ["LRE", "embedding"], "\u202B": ["RLE", "embedding"], "\u202C": ["PDF", "pop"],
  "\u202D": ["LRO", "override"], "\u202E": ["RLO", "override"],
  "\u2066": ["LRI", "isolate"], "\u2067": ["RLI", "isolate"], "\u2068": ["FSI", "isolate"], "\u2069": ["PDI", "pop"],
};

/**
 * همهٔ نویسه‌های نامرئی کنترل جهت در متن (برای پیدا کردن «Trojan Source» در کد، و نشانه‌های جهت جامانده از کپی).
 */
export function findBidiControls(text: string): BidiControl[] {
  const out: BidiControl[] = [];
  for (const m of (text ?? "").matchAll(/[\u200E\u200F\u061C\u202A-\u202E\u2066-\u2069]/g)) {
    const [name, kind] = BIDI[m[0]];
    out.push({ index: m.index!, char: m[0], name, kind, escape: "\\u" + m[0].charCodeAt(0).toString(16).toUpperCase().padStart(4, "0") });
  }
  return out;
}
