// متن‌های فارسی هر فایل منبع، با جای دقیقشان؛ هر متن یک واحد ترجمه است (جمله با code و b داخلش، نه تکه‌تکه).
import ts from "typescript";

export const FA = /[؀-ۿ]/;
const LETTER = /[ؠ-يٮ-ۓ]/;
const INLINE = "code|b|strong|a|span|em|i|kbd|br|small|bdi|sup|sub|mark|u";

/**
 * تگ‌های درون جمله و عبارت‌های {…} با شماره جایگزین می‌شوند: <0>تازه</0> در {1}. ترجمه به کلاس و پیوند کاری ندارد، پس
 * عوض شدن آن‌ها در صفحهٔ فارسی ترجمه را کهنه نمی‌کند و خودش به انگلیسی می‌رسد.
 */
export function mask(text) {
  const tokens = [], open = [];
  let out = "", i = 0;
  while (i < text.length) {
    const tag = text[i] === "<" && /[A-Za-z/]/.test(text[i + 1] ?? "");
    const expr = text[i] === "{" || text.startsWith("${", i);
    if (!tag && !expr) { out += text[i++]; continue; }
    let j = i, depth = 0, quote = "";
    for (; j < text.length; j++) {
      const c = text[j];
      if (quote) { if (c === quote) quote = ""; continue; }
      if (c === '"' || c === "`" || (c === "'" && depth)) quote = c;
      else if (c === "{") depth++;
      else if (c === "}") { if (--depth === 0 && expr) break; }
      else if (c === ">" && tag && !depth && text[j - 1] !== "=") break;
    }
    if (j >= text.length) { out += text[i++]; continue; }
    const raw = text.slice(i, j + 1);
    i = j + 1;
    if (tag && raw[1] === "/") {
      const n = open.pop();
      const name = n === undefined ? "</>" : `</${n}>`;
      tokens.push([name, raw]);
      out += name;
    } else if (tag) {
      const n = tokens.filter(([t]) => !t.startsWith("</")).length;
      const self = raw.endsWith("/>") || /^<(br|img|input|wbr)\b/.test(raw);
      const name = self ? `<${n}/>` : `<${n}>`;
      if (!self) open.push(n);
      tokens.push([name, raw]);
      out += name;
    } else {
      const name = `{${tokens.filter(([t]) => !t.startsWith("</")).length}}`;
      tokens.push([name, raw]);
      out += name;
    }
  }
  return { key: out.replace(/\s+/g, " ").trim(), tokens };
}
/** ترجمه با همان تگ‌ها و عبارت‌های متن اصلی؛ جاافتادن یا تکرار هر کدام خطاست */
export function unmask(translation, tokens) {
  const left = new Map();
  for (const [name, raw] of tokens) left.set(name, [...(left.get(name) ?? []), raw]);
  const out = translation.replace(/<\/?\d*\/?>|\{\d+\}/g, (name) => {
    const raw = left.get(name)?.shift();
    if (raw === undefined) throw new Error(`unexpected ${name}`);
    return raw;
  });
  const missing = [...left].filter(([, r]) => r.length).map(([n]) => n);
  if (missing.length) throw new Error(`missing ${missing.join(" ")}`);
  return out;
}
export const key = (text) => mask(text).key;

/** متنی که فقط رقم و نشانه است ترجمه نمی‌خواهد */
export const digitsOnly = (text) => !LETTER.test(text);
export const latinDigits = (text) =>
  text.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٬/g, ",").replace(/٫/g, ".").replace(/٪/g, "%").replace(/،/g, ",").replace(/؛/g, ";").replace(/؟/g, "?");

class Out {
  constructor(src) { this.src = src; this.list = []; }
  add(start, end, kind) {
    const raw = this.src.slice(start, end);
    if (!FA.test(raw)) return;
    start += raw.length - raw.trimStart().length;
    end -= raw.length - raw.trimEnd().length;
    this.list.push({ start, end, kind, text: this.src.slice(start, end) });
  }
}

/** کد نمونه (داخل ``` یا code={`…`}): رشته‌ها، متن JSX و توضیح‌های کد، خط به خط */
function code(out, start, end) {
  const src = out.src;
  let at = start;
  for (const line of src.slice(start, end).split("\n")) {
    if (FA.test(line)) {
      let rest = line;
      for (const m of line.matchAll(/"([^"]*)"|'([^']*)'/g)) {
        if (!FA.test(m[0])) continue;
        out.add(at + m.index + 1, at + m.index + m[0].length - 1, m[0][0]);
        rest = rest.slice(0, m.index) + " ".repeat(m[0].length) + rest.slice(m.index + m[0].length);
      }
      for (const m of rest.matchAll(/[^<>{}|]+/g)) {
        if (!FA.test(m[0])) continue;
        const comment = m[0].match(/^(.*?)(\/\/|\/\*|#|\*)\s*(?=.*[؀-ۿ])/);
        const skip = comment && !FA.test(comment[1]) ? comment[0].length : m[0].search(/[؀-ۿ]/) > 0 && /[=;(),]/.test(m[0].slice(0, m[0].search(/[؀-ۿ]/))) ? m[0].search(/[؀-ۿ«(]/) : 0;
        const tail = m[0].match(/\s*\*\/\s*$/)?.[0].length ?? 0;
        out.add(at + m.index + skip, at + m.index + m[0].length - tail, "text");
      }
    }
    at += line.length + 1;
  }
}

const INLINE_RE = new RegExp(`^(${INLINE}|Fragment)$`);
function script(out, offset, text, jsx = true) {
  const file = ts.createSourceFile(jsx ? "x.tsx" : "x.ts", text, ts.ScriptTarget.Latest, true, jsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const inlineOnly = (n) => {
    if (ts.isJsxText(n)) return true;
    if (ts.isJsxExpression(n)) return !n.expression || !/<|"|'|`/.test(n.getText(file)) || ts.isStringLiteral(n.expression);
    if (ts.isJsxSelfClosingElement(n)) return INLINE_RE.test(n.tagName.getText(file)) && !FA.test(n.attributes.getText(file));
    if (ts.isJsxElement(n)) return INLINE_RE.test(n.openingElement.tagName.getText(file)) && !FA.test(n.openingElement.attributes.getText(file)) && n.children.every(inlineOnly);
    return false;
  };
  const children = (kids) => {
    for (let i = 0; i < kids.length; ) {
      let j = i;
      while (j < kids.length && inlineOnly(kids[j])) j++;
      const group = kids.slice(i, j);
      if (group.some((k) => ts.isJsxText(k) && LETTER.test(k.text))) {
        // از اولین تا آخرین تکه‌ای که متن دارد؛ تگ‌های بی‌متن دو سر بیرون می‌مانند
        const has = (k) => FA.test(k.getFullText(file));
        const a = group.findIndex(has), b = group.findLastIndex(has);
        out.add(offset + group[a].getFullStart(), offset + group[b].getEnd(), "text");
      } else group.forEach(visit);
      if (j < kids.length) visit(kids[j]);
      i = j + 1;
    }
  };
  const visit = (n) => {
    if (ts.isJsxText(n)) return out.add(offset + n.getFullStart(), offset + n.getEnd(), "text");
    if (ts.isStringLiteralLike(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const raw = n.getText(file);
      if (!FA.test(raw)) return;
      const from = offset + n.getStart(file) + 1, to = offset + n.getEnd() - 1;
      if (raw[0] === "`" && raw.includes("\n")) return code(out, from, to);
      return out.add(from, to, raw[0]);
    }
    if (ts.isTemplateExpression(n)) {
      const raw = n.getText(file);
      const outer = n.head.text + n.templateSpans.map((s) => s.literal.text).join("");
      if (FA.test(outer) && !raw.includes("\n") && !/<(div|p|li|ul|section|svg)/.test(raw)) return out.add(offset + n.getStart(file) + 1, offset + n.getEnd() - 1, "`");
      if (FA.test(outer)) {
        for (const part of [n.head, ...n.templateSpans.map((s) => s.literal)]) code(out, offset + part.getStart(file) + 1, offset + part.getEnd() - (part.kind === ts.SyntaxKind.TemplateTail ? 1 : 2));
      }
      return n.templateSpans.forEach((s) => visit(s.expression));
    }
    if (ts.isJsxElement(n)) { visit(n.openingElement); return children([...n.children]); }
    if (ts.isJsxFragment(n)) return children([...n.children]);
    ts.forEachChild(n, visit);
  };
  visit(file);
}

/** گیومهٔ پایانی، با رد شدن از \\" */
function closeQuote(s, i) {
  for (let j = i + 1; j < s.length; j++) { if (s[j] === "\\") j++; else if (s[j] === s[i]) return j; }
  return -1;
}
/** انتهای {…} با درنظرگرفتن رشته، قالب و توضیح */
function closeBrace(s, i) {
  let depth = 0;
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === '"' || c === "'") {
      // آپاستروف داخل متن نشانه‌گذاری رشته نیست
      const j = closeQuote(s, i), nl = s.indexOf("\n", i + 1);
      if (j > 0 && (nl < 0 || j < nl)) i = j;
    } else if (c === "`") i = closeTick(s, i);
    else if (s.startsWith("/*", i)) i = s.indexOf("*/", i) + 1;
    else if (s.startsWith("//", i) && /[\s{;,)]/.test(s[i - 1])) i = s.indexOf("\n", i);
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  throw new Error("unclosed {");
}
function closeTick(s, i) {
  for (i++; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s.startsWith("${", i)) i = closeBrace(s, i + 1);
    else if (s[i] === "`") return i;
  }
  throw new Error("unclosed `");
}

/** نشانه‌گذاری Astro و JSX داخل MDX */
function markup(out, start, end) {
  const s = out.src;
  let runStart = null, runEnd = null, hasText = false;
  const flush = () => { if (runStart !== null && hasText) out.add(runStart, runEnd, "text"); runStart = null; hasText = false; };
  let i = start;
  while (i < end) {
    if (s.startsWith("<!--", i)) { flush(); i = s.indexOf("-->", i) + 3; continue; }
    if (s.startsWith("<!", i)) { flush(); i = s.indexOf(">", i) + 1; continue; }
    if (s[i] === "<" && /[A-Za-z/>]/.test(s[i + 1])) {
      const name = s.slice(i + 1).match(/^\/?([\w.:-]*)/)[1];
      let j = i + 1;
      const attrs = [];
      while (s[j] !== ">") {
        if (s[j] === '"' || s[j] === "'") { const k = s.indexOf(s[j], j + 1); attrs.push(["q", j + 1, k, s[j]]); j = k + 1; }
        else if (s[j] === "{") { const k = closeBrace(s, j); attrs.push(["e", j + 1, k]); j = k + 1; }
        else j++;
      }
      const tag = s.slice(i, j + 1);
      if (INLINE_RE.test(name) && !attrs.some(([, a, b]) => FA.test(s.slice(a, b))) && !/set:html/.test(tag)) {
        // تگ درون‌خطی بخشی از جمله است؛ فقط وقتی دو طرفش متن باشد نگه داشته می‌شود
        if (runStart === null) { if (tag[1] !== "/") { runStart = i; runEnd = j + 1; } } else runEnd = j + 1;
        i = j + 1;
        continue;
      }
      flush();
      for (const [t, a, b, q] of attrs) {
        if (t === "q") out.add(a, b, q);
        else if (s[a] === "`" && s.slice(a, b).includes("\n") && !s.slice(a, b).includes("${")) code(out, a + 1, b - 1);
        else expression(out, a, b);
      }
      if (/^(script|style)$/.test(name) && tag[1] !== "/" && !tag.endsWith("/>")) {
        const close = s.indexOf(`</${name}>`, j);
        if (name === "script") script(out, j + 1, s.slice(j + 1, close), false);
        i = close;
        continue;
      }
      i = j + 1;
      continue;
    }
    if (s[i] === "{") {
      const k = closeBrace(s, i);
      const inner = s.slice(i + 1, k);
      if (!FA.test(inner) && !/[<\n]/.test(inner)) { if (runStart === null) runStart = i; runEnd = k + 1; }
      else { flush(); if (!/^\s*\/\*/.test(inner)) expression(out, i + 1, k); }
      i = k + 1;
      continue;
    }
    let j = i;
    while (j < end && s[j] !== "{" && !(s[j] === "<" && /[A-Za-z/>!]/.test(s[j + 1]))) j++;
    const text = s.slice(i, j);
    if (text.trim()) {
      if (runStart === null) runStart = i;
      runEnd = j;
      if (LETTER.test(text)) hasText = true;
      else if (FA.test(text)) hasText = true;
    } else if (/\n\s*\n/.test(text)) flush();
    i = j;
  }
  flush();
}

/** عبارت داخل {}: رشته‌ها و قالب‌ها، و نشانه‌گذاری تو در تو مثل list.map((x) => <li>…</li>) */
function expression(out, start, end) {
  const s = out.src;
  let i = start;
  while (i < end) {
    const c = s[i];
    if (c === '"' || c === "'") { const k = closeQuote(s, i); if (k < 0) return; out.add(i + 1, k, c); i = k + 1; continue; }
    if (c === "`") {
      const k = closeTick(s, i);
      const raw = s.slice(i + 1, k);
      if (FA.test(raw)) { if (raw.includes("\n")) code(out, i + 1, k); else out.add(i + 1, k, "`"); }
      i = k + 1;
      continue;
    }
    if (s.startsWith("/*", i)) { const k = s.indexOf("*/", i); if (k < 0) return; i = k + 2; continue; }
    if (s.startsWith("//", i) && /[\s{;,)]/.test(s[i - 1])) { i = s.indexOf("\n", i); if (i < 0) return; continue; }
    if (c === "<" && /[A-Za-z>]/.test(s[i + 1]) && /[(&?:>{,[=]\s*$|^\s*$/.test(s.slice(start, i))) {
      const k = closeElement(s, i);
      markup(out, i, k);
      i = k;
      continue;
    }
    i++;
  }
}
const VOID = /^(br|img|input|meta|link|hr|source|path|circle|rect|col|wbr)$/;
function closeElement(s, i) {
  let depth = 0;
  while (i < s.length) {
    if (s.startsWith("<!--", i)) { i = s.indexOf("-->", i) + 3; continue; }
    if (s[i] === "{") { i = closeBrace(s, i) + 1; continue; }
    if (s[i] === "<" && /[A-Za-z/>]/.test(s[i + 1])) {
      const closing = s[i + 1] === "/";
      const name = s.slice(i + 1).match(/^\/?([\w.:-]*)/)[1];
      let j = i + 1;
      while (s[j] !== ">") j = s[j] === '"' || s[j] === "'" ? s.indexOf(s[j], j + 1) + 1 : s[j] === "{" ? closeBrace(s, j) + 1 : j + 1;
      const self = s[j - 1] === "/" || (!closing && VOID.test(name));
      i = j + 1;
      if (closing) depth--; else if (!self) depth++;
      if (depth === 0) return i;
      continue;
    }
    i++;
  }
  throw new Error("unclosed element");
}

function frontmatter(out) {
  const m = out.src.match(/^---\n([\s\S]*?)\n---\n?/);
  return m ? { start: 4, end: 4 + m[1].length, body: m[0].length } : { start: 0, end: 0, body: 0 };
}

function mdx(out) {
  const s = out.src;
  const fm = frontmatter(out);
  let at = fm.start;
  for (const line of s.slice(fm.start, fm.end).split("\n")) {
    const m = line.match(/^(\w+):\s*(["']?)(.*?)\2\s*$/);
    if (m && FA.test(line)) { const from = at + line.indexOf(m[3], m[1].length + 1); out.add(from, from + m[3].length, m[2] || "yaml"); }
    at += line.length + 1;
  }
  let i = fm.body;
  while (i < s.length) {
    let nl = s.indexOf("\n", i);
    if (nl < 0) nl = s.length;
    const line = s.slice(i, nl);
    const fence = line.match(/^\s*(```+|~~~+)/);
    if (fence) {
      // بلوک کد داخل فهرست شماره‌دار تورفتگی دارد
      const end = s.slice(nl).search(new RegExp(`\\n[ \\t]*${fence[1]}`));
      if (end < 0) throw new Error(`unclosed code fence: ${line.trim()}`);
      const close = nl + end;
      code(out, nl + 1, close);
      i = s.indexOf("\n", close + 1) + 1 || s.length;
      continue;
    }
    if (/^(import|export)\s/.test(line)) {
      let stop = s.indexOf("\n\n", i);
      if (stop < 0) stop = s.length;
      script(out, i, s.slice(i, stop));
      i = stop;
      continue;
    }
    if (/^\s*\{\/\*/.test(line)) { i = s.indexOf("*/}", i) + 3; continue; }
    const jsx = line.match(/^\s*<([A-Za-z])/);
    if (jsx) {
      const from = i + line.indexOf("<");
      // <details> و <summary> در MDX دور Markdown می‌نشینند؛ فقط همان خط نشانه‌گذاری است
      if (/[a-z]/.test(jsx[1])) { markup(out, from, nl); i = nl + 1; continue; }
      const k = closeElement(s, from);
      markup(out, from, k);
      i = k;
      continue;
    }
    if (FA.test(line)) {
      const mark = line.match(/^\s*(#{1,6}\s+|[-*]\s+(\[.\]\s+)?|\d+\.\s+|>\s*)*/)[0].length;
      out.add(i + mark, nl, "md");
    }
    i = nl + 1;
  }
}

export function segments(path, src) {
  const out = new Out(src);
  if (path.endsWith(".mdx")) mdx(out);
  else if (path.endsWith(".astro")) {
    const fm = frontmatter(out);
    if (fm.body) script(out, fm.start, src.slice(fm.start, fm.end));
    markup(out, fm.body, src.length);
  } else if (/\.(tsx?|mjs|js)$/.test(path)) script(out, 0, src, path.endsWith("x"));
  return out.list.sort((a, b) => a.start - b.start);
}
