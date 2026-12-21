// اعتبارسنجی initData مینی‌اپ تلگرام و بله در سرور.
// با Web Crypto نوشته شده تا در Node 18+، Deno، Bun، Cloudflare Workers و Vercel Edge یکسان کار کند.
import type { MiniAppUser } from "./index.js";

export interface ValidInitData {
  user: MiniAppUser | null;
  /** زمان امضا (ثانیهٔ یونیکس) */
  authDate: number;
  queryId: string | null;
  startParam: string | null;
  chatType: string | null;
  chatInstance: string | null;
  /** همهٔ فیلدهای خام، به‌جز hash */
  fields: Record<string, string>;
}

export type InitDataProblem = "missing" | "no-hash" | "bad-hash" | "expired" | "bad-date";

export class InitDataError extends Error {
  constructor(public code: InitDataProblem, message: string) {
    super(message);
    this.name = "InitDataError";
  }
}

export interface ValidateOptions {
  /** بیشترین عمر initData به ثانیه؛ 0 یعنی بدون بررسی @default 86400 (یک روز) */
  maxAge?: number;
  /** برای تست؛ میلی‌ثانیه @default Date.now() */
  now?: number;
}

const enc = new TextEncoder();
async function subtle(): Promise<SubtleCrypto> {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.subtle) return c.subtle;
  // Node 18 بدون crypto سراسری
  const nodeCrypto = (await import("node:crypto" as string)) as { webcrypto: Crypto };
  return nodeCrypto.webcrypto.subtle;
}
async function hmac(key: Uint8Array<ArrayBuffer>, data: string) {
  const s = await subtle();
  const k = await s.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await s.sign("HMAC", k, enc.encode(data))) as Uint8Array<ArrayBuffer>;
}
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
/** مقایسه با زمان ثابت تا از زمان پاسخ نشود hash را حدس زد */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** hash درست برای این initData و توکن ربات؛ همان الگوریتم تلگرام و بله */
export async function signInitData(fields: Record<string, string>, botToken: string) {
  const check = Object.keys(fields).filter((k) => k !== "hash").sort().map((k) => `${k}=${fields[k]}`).join("\n");
  const secret = await hmac(enc.encode("WebAppData"), botToken);
  return hex(await hmac(secret, check));
}

/**
 * initData را که مینی‌اپ فرستاده (miniApp.initData) با توکن ربات بررسی می‌کند و داده‌های امضاشده را برمی‌گرداند.
 * اگر امضا درست نباشد یا قدیمی باشد InitDataError می‌دهد. فقط به خروجی همین تابع اعتماد کنید، نه به initDataUnsafe.
 *
 * الگوریتم (تلگرام و بله): secret = HMAC-SHA256(کلید "WebAppData"، توکن ربات)؛
 * hash = hex(HMAC-SHA256(کلید secret، فیلدها به‌جز hash، مرتب الفبایی، key=value با \n)).
 */
export async function validateInitData(initData: string, botToken: string, { maxAge = 86400, now = Date.now() }: ValidateOptions = {}): Promise<ValidInitData> {
  if (!initData || !botToken) throw new InitDataError("missing", "initData یا توکن ربات خالی است");
  const params = new URLSearchParams(initData);
  const fields: Record<string, string> = {};
  for (const [k, v] of params) fields[k] = v;
  const hash = fields.hash;
  if (!hash) throw new InitDataError("no-hash", "initData فیلد hash ندارد");
  if (!same(await signInitData(fields, botToken), hash.toLowerCase())) throw new InitDataError("bad-hash", "امضای initData با توکن ربات نمی‌خواند");
  delete fields.hash;
  const authDate = Number(fields.auth_date);
  if (!Number.isFinite(authDate) || authDate <= 0) throw new InitDataError("bad-date", "auth_date نامعتبر است");
  if (maxAge > 0 && now / 1000 - authDate > maxAge) throw new InitDataError("expired", "initData قدیمی است");
  let user: MiniAppUser | null = null;
  try { user = fields.user ? (JSON.parse(fields.user) as MiniAppUser) : null; } catch { user = null; }
  return {
    user,
    authDate,
    queryId: fields.query_id ?? null,
    startParam: fields.start_param ?? null,
    chatType: fields.chat_type ?? null,
    chatInstance: fields.chat_instance ?? null,
    fields,
  };
}
