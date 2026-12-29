import { fromISODate } from "./jalali.js";
import type { XlsxCell } from "./xlsx.js";

/** چرا فایل خوانده نشد: xls قدیمی، قالب ناشناس یا خراب، خالی، یا بزرگ‌تر از سقف */
export type SheetErrorCode = "old-xls" | "format" | "empty" | "too-big";
export class SheetError extends Error {
  constructor(public code: SheetErrorCode, message: string = code) {
    super(message);
    this.name = "SheetError";
  }
}

export interface Sheet {
  /** نام برگه‌های فایل؛ برای CSV خالی */
  sheets: string[];
  /** برگهٔ خوانده‌شده */
  sheet: string;
  /** همهٔ ردیف‌ها، از جمله سرستون؛ ردیف‌های کاملاً خالی حذف می‌شوند */
  rows: XlsxCell[][];
}

export interface ReadSheetOptions {
  /** نام یا شمارهٔ برگه (از صفر) @default 0 */
  sheet?: string | number;
  /** سقف حجم بازشدهٔ هر بخش فایل به بایت؛ جلوی فایل فشردهٔ مخرب را می‌گیرد @default 200 مگابایت */
  maxBytes?: number;
}

const LIMIT = 200 * 1024 * 1024;
const ENTITY: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const text = (s: string) =>
  s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, hex, dec, name) => {
    if (name) return ENTITY[name] ?? m;
    const code = hex ? parseInt(hex, 16) : Number(dec);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  }).replace(/_x([\dA-F]{4})_/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const attr = (tag: string, name: string) => new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag)?.slice(1).find((x) => x !== undefined);
/** هر عنصر با این نام، با پیشوند فضای نام یا بدون آن: [تگ باز، محتوا] */
function* elements(xml: string, name: string): Generator<[string, string]> {
  const re = new RegExp(`<(?:[\\w.-]+:)?${name}(\\s[^>]*?)?(/>|>)`, "g"), close = new RegExp(`</(?:[\\w.-]+:)?${name}\\s*>`, "g");
  for (let m = re.exec(xml); m; m = re.exec(xml)) {
    if (m[2] === "/>") { yield [m[0], ""]; continue; }
    close.lastIndex = re.lastIndex;
    const c = close.exec(xml);
    if (!c) return;
    yield [m[0], xml.slice(re.lastIndex, c.index)];
    re.lastIndex = close.lastIndex;
  }
}
/** متن یک خانه یا رشتهٔ مشترک؛ تکه‌های رنگی به هم می‌چسبند و راهنمای تلفظ (rPh) کنار گذاشته می‌شود */
const runs = (xml: string) => { let s = ""; for (const [, t] of elements(xml.replace(/<(?:[\w.-]+:)?rPh[\s>][\s\S]*?<\/(?:[\w.-]+:)?rPh>/g, ""), "t")) s += text(t); return s; };

async function inflate(data: Uint8Array, max: number): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") throw new SheetError("format", "DecompressionStream is not available");
  const reader = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw" as CompressionFormat)).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) { await reader.cancel(); throw new SheetError("too-big"); }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let p = 0;
  for (const a of parts) { out.set(a, p); p += a.length; }
  return out;
}

/** فهرست پایانی zip را می‌خواند؛ هر فایل فقط وقتی لازم شد باز می‌شود */
function unzip(b: Uint8Array, max: number): (name: string) => Promise<string | null> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let end = b.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new SheetError("format");
  const files = new Map<string, { at: number; size: number; method: number }>();
  const dec = new TextDecoder();
  let p = v.getUint32(end + 16, true);
  for (let i = 0, n = v.getUint16(end + 10, true); i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new SheetError("format");
    const name = v.getUint16(p + 28, true);
    files.set(dec.decode(b.subarray(p + 46, p + 46 + name)).replace(/\\/g, "/").replace(/^\//, "").toLowerCase(), { at: v.getUint32(p + 42, true), size: v.getUint32(p + 20, true), method: v.getUint16(p + 10, true) });
    p += 46 + name + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return async (name) => {
    const f = files.get(name.toLowerCase());
    if (!f) return null;
    const from = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = b.subarray(from, from + f.size);
    if (f.method !== 0 && f.method !== 8) throw new SheetError("format");
    if (f.method === 0 && raw.length > max) throw new SheetError("too-big");
    return dec.decode(f.method === 0 ? raw : await inflate(raw, max));
  };
}

const colIndex = (ref: string) => { let n = 0; for (const c of ref) { const k = c.charCodeAt(0) - 64; if (k < 1 || k > 26) break; n = n * 26 + k; } return n - 1; };
/** قالب‌های آمادهٔ تاریخ اکسل، یا قالب دستی که روز، ماه یا سال دارد */
const dateFormat = (id: number, code = "") => {
  const c = code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, "").replace(/general|red/gi, "");
  // «m» کنار ساعت و ثانیه دقیقه است: «h:mm» ساعت است، نه تاریخ
  return (id >= 14 && id <= 17) || id === 22 || (id >= 27 && id <= 36) || (id >= 50 && id <= 58) || /[yd]/i.test(c) || (/m/i.test(c) && !/[hs]/i.test(c));
};

/** سریال تاریخ اکسل ← تاریخ به وقت محلی. اکسل ۲۹ فوریهٔ ۱۹۰۰ را که وجود نداشت می‌شمارد. */
function serialDate(n: number, epoch1904: boolean): Date {
  const days = Math.floor(n) + (epoch1904 ? 1462 : n < 60 ? 1 : 0), seconds = Math.round((n - Math.floor(n)) * 86400);
  return new Date(1899, 11, 30 + days, 0, 0, seconds);
}

/**
 * فایل اکسل (xlsx) را در مرورگر یا Node می‌خواند، بدون وابستگی و بدون فرستادن فایل به سرور.
 * عدد، متن، بله/خیر و تاریخ با نوع خودشان برمی‌گردند؛ برای فرمول، آخرین نتیجهٔ ذخیره‌شده.
 */
export async function readXlsx(data: ArrayBuffer | Uint8Array, { sheet = 0, maxBytes = LIMIT }: ReadSheetOptions = {}): Promise<Sheet> {
  const b = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (b[0] === 0xd0 && b[1] === 0xcf) throw new SheetError("old-xls");
  if (b[0] !== 0x50 || b[1] !== 0x4b) throw new SheetError("format");
  try {
    const file = unzip(b, maxBytes);
    const book = await file("xl/workbook.xml");
    if (!book) throw new SheetError("format");
    const rels = new Map([...elements((await file("xl/_rels/workbook.xml.rels")) ?? "", "Relationship")].map(([t]) => [attr(t, "Id"), attr(t, "Target") ?? ""]));
    const list = [...elements(book, "sheet")].map(([t]) => ({ name: text(attr(t, "name") ?? ""), target: rels.get(attr(t, "r:id") ?? attr(t, "[\\w.-]+:id")) ?? "" }));
    const pick = typeof sheet === "number" ? list[sheet] : list.find((s) => s.name === sheet);
    if (!pick) throw new SheetError(list.length ? "empty" : "format");
    const xml = await file(pick.target.startsWith("/") ? pick.target.slice(1) : `xl/${pick.target}`);
    if (xml === null) throw new SheetError("format");
    const strings = [...elements((await file("xl/sharedStrings.xml")) ?? "", "si")].map(([, x]) => runs(x));
    const styles = (await file("xl/styles.xml")) ?? "";
    const codes = new Map([...elements(styles, "numFmt")].map(([t]) => [Number(attr(t, "numFmtId")), text(attr(t, "formatCode") ?? "")]));
    const isDate = [...elements([...elements(styles, "cellXfs")][0]?.[1] ?? "", "xf")].map(([t]) => { const id = Number(attr(t, "numFmtId") ?? 0); return dateFormat(id, codes.get(id)); });
    const epoch1904 = /^(1|true)$/.test(attr([...elements(book, "workbookPr")][0]?.[0] ?? "", "date1904") ?? "");
    const rows: XlsxCell[][] = [];
    for (const [, r] of elements(xml, "row")) {
      const row: XlsxCell[] = [];
      for (const [tag, body] of elements(r, "c")) {
        const ref = attr(tag, "r"), at = ref ? colIndex(ref) : row.length, type = attr(tag, "t") ?? "n";
        if (at < 0 || at > 16383) continue;
        const raw = [...elements(body, "v")][0]?.[1] ?? "";
        let value: XlsxCell = null;
        if (type === "s") value = strings[Number(raw)] ?? null;
        else if (type === "inlineStr") value = runs(body);
        else if (type === "str" || type === "e") value = text(raw);
        else if (type === "b") value = raw === "1";
        // تاریخ بی‌ساعت را new Date به وقت گرینویچ می‌خواند؛ غرب گرینویچ یک روز عقب می‌افتاد
        else if (type === "d") { const d = fromISODate(raw) ?? new Date(raw); value = Number.isNaN(d.getTime()) ? raw : d; }
        else if (raw !== "") { const n = Number(raw); value = !Number.isFinite(n) ? text(raw) : isDate[Number(attr(tag, "s") ?? 0)] && n >= 0 && n < 2958466 ? serialDate(n, epoch1904) : n; }
        while (row.length < at) row.push(null);
        row[at] = value === "" ? null : value;
      }
      if (row.some((x) => x !== null && String(x).trim() !== "")) rows.push(row);
    }
    if (!rows.length) throw new SheetError("empty");
    return { sheets: list.map((s) => s.name), sheet: pick.name, rows };
  } catch (e) {
    throw e instanceof SheetError ? e : new SheetError("format", e instanceof Error ? e.message : undefined);
  }
}

/** متن CSV یا متن جداشده با Tab (کپی از اکسل)؛ جداکننده («,» «;» «،» یا Tab) از خط اول شناخته می‌شود */
export function parseCsv(source: string, delimiter?: string): string[][] {
  const s = source.replace(/^\uFEFF/, "");
  if (!delimiter) {
    const count: Record<string, number> = { "\t": 0, ";": 0, ",": 0, "،": 0 };
    for (let i = 0, q = false; i < s.length && (q || s[i] !== "\n"); i++) { if (s[i] === '"') q = !q; else if (!q && s[i] in count) count[s[i]]++; }
    delimiter = Object.keys(count).reduce((a, b) => (count[b] > count[a] ? b : a));
    if (!count[delimiter]) delimiter = ",";
  }
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const endRow = () => { row.push(cell); cell = ""; if (row.some((x) => x.trim())) rows.push(row); row = []; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; endRow(); }
    else cell += c;
  }
  if (cell || row.length) endRow();
  return rows;
}

/** بایت‌های یک فایل متنی: UTF-8، UTF-16 با BOM، یا Windows-1256 که اکسل فارسی برای CSV می‌نویسد */
export function decodeText(b: Uint8Array): string {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder("utf-16le").decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder("utf-16be").decode(b);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1256").decode(b); }
}

/** فایل xlsx، csv یا txt را از روی محتوایش (نه پسوند) می‌خواند */
export async function readSheet(file: Blob, options: ReadSheetOptions = {}): Promise<Sheet> {
  if (file.size > (options.maxBytes ?? LIMIT)) throw new SheetError("too-big");
  const b = new Uint8Array(await file.arrayBuffer());
  if ((b[0] === 0x50 && b[1] === 0x4b) || (b[0] === 0xd0 && b[1] === 0xcf)) return readXlsx(b, options);
  // UTF-16 بایت صفر دارد؛ بقیهٔ فایل‌هایی که بایت صفر دارند (عکس، PDF) متن نیستند
  if (!(b[0] === 0xff && b[1] === 0xfe) && !(b[0] === 0xfe && b[1] === 0xff) && (b.subarray(0, 4096).includes(0) || (b[0] === 0x25 && b[1] === 0x50))) throw new SheetError("format");
  const rows = parseCsv(decodeText(b));
  if (!rows.length) throw new SheetError("empty");
  return { sheets: [], sheet: "", rows };
}
