// منطق خالص افزونه (بدون vscode) تا با node --test آزموده شود.

/** حروف فارسی و عربی (بدون ارقام، تا عدد فارسی در داده خطا نشود) */
const PERSIAN = /[ء-يٮ-ۓۺ-ۿﭐ-﷿ﹰ-﻿پچژگکی]/;
const IGNORE_FILE = /kashi-ignore-persian-file/;
const IGNORE_LINE = /kashi-ignore-persian/;

/** توضیح‌ها را با فاصله جایگزین می‌کند تا جای نویسه‌ها عوض نشود */
function stripComments(src) {
  let out = "";
  let i = 0;
  let quote = null;
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (quote) {
      out += c;
      if (c === "\\") { out += d ?? ""; i += 2; continue; }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") { quote = c; out += c; i++; continue; }
    if (c === "/" && d === "/") {
      while (i < src.length && src[i] !== "\n") { out += " "; i++; }
      continue;
    }
    if (c === "/" && d === "*") {
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) { out += src[i] === "\n" ? "\n" : " "; i++; }
      out += "  ";
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** بازه‌های محتوای رشته‌ها ("…"، '…' و `…`؛ بخش ${…} قالب جدا حساب می‌شود) */
function stringRanges(code) {
  const out = [];
  let i = 0;
  while (i < code.length) {
    const q = code[i];
    if (q !== '"' && q !== "'" && q !== "`") { i++; continue; }
    let j = i + 1;
    let start = j;
    while (j < code.length && code[j] !== q) {
      if (code[j] === "\\") { j += 2; continue; }
      if (q !== "`" && code[j] === "\n") break;
      if (q === "`" && code[j] === "$" && code[j + 1] === "{") {
        out.push([start, j]);
        let depth = 1;
        j += 2;
        while (j < code.length && depth) { if (code[j] === "{") depth++; else if (code[j] === "}") depth--; j++; }
        start = j;
        continue;
      }
      j++;
    }
    out.push([start, j]);
    i = j + 1;
  }
  return out;
}

/**
 * متن فارسی سخت‌کدشده در کد JS/TS/JSX: رشته‌ها ("…"، '…'، `…`) و متن بین تگ‌های JSX.
 * توضیح‌ها نادیده گرفته می‌شوند؛ «kashi-ignore-persian» در همان خط آن خط را، و «kashi-ignore-persian-file» کل فایل را.
 * @returns {{ start: number, end: number, text: string }[]}
 */
function findPersianText(src) {
  if (IGNORE_FILE.test(src)) return [];
  const code = stripComments(src);
  const hits = [];
  const lines = src.split("\n");
  const lineOf = (pos) => src.slice(0, pos).split("\n").length - 1;
  const push = (start, end) => {
    const text = src.slice(start, end);
    if (!PERSIAN.test(text)) return;
    if (IGNORE_LINE.test(lines[lineOf(start)] ?? "")) return;
    if (hits.some((h) => start < h.end && end > h.start)) return;
    hits.push({ start, end, text });
  };
  // رشته‌ها
  for (const [a, b] of stringRanges(code)) push(a, b);
  // متن JSX بین > و < (بدون { } که عبارت JS است)
  for (const m of code.matchAll(/>([^<>{}]+)</g)) {
    const raw = m[1];
    const lead = raw.length - raw.trimStart().length;
    const t = raw.trim();
    if (t) push(m.index + 1 + lead, m.index + 1 + lead + t.length);
  }
  return hits.sort((a, b) => a.start - b.start);
}

/**
 * آیا مکان‌نما داخل مقدار class یا className یا cx("…") است؟ واژهٔ نیمه‌تایپ‌شده را برمی‌گرداند.
 * @param {string} before متن خط تا مکان‌نما
 */
function classContext(before) {
  const m =
    before.match(/\b(?:class|className|classList|classNames?)\s*=\s*\{?\s*["'`]([^"'`]*)$/) ||
    cxArg(before) ||
    before.match(/classList\.(?:add|remove|toggle|contains)\(\s*["'`]([^"'`]*)$/) ||
    before.match(/:class\s*=\s*["'][^"']*["'`]([^"'`]*)$/);
  if (!m) return null;
  return { word: m[1].split(/\s+/).pop() ?? "" };
}

/** داخل رشتهٔ باز در cx("…", cond && "…")؟ تعداد گیومه‌ها پس از «cx(» باید فرد باشد */
function cxArg(before) {
  const m = before.match(/\b(?:cx|clsx|classnames|cn)\(([^)]*)$/);
  if (!m) return null;
  const quotes = (m[1].match(/["'`]/g) ?? []).length;
  if (quotes % 2 === 0) return null;
  return m[1].match(/["'`]([^"'`]*)$/);
}

/** آیا مکان‌نما بعد از var(--k… در CSS یا style است؟ */
function tokenContext(before) {
  const m = before.match(/var\(\s*(--[\w-]*)$/) || before.match(/(?:^|[\s:;{(,])(--k-[\w-]*)$/);
  return m ? { word: m[1] } : null;
}

module.exports = { PERSIAN, stripComments, stringRanges, findPersianText, classContext, tokenContext };
