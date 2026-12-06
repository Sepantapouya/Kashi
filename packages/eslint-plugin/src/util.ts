import type { Rule } from "eslint";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { InlineDirection } from "@kashi-ui/persian";

export const DOCS = "https://kashi.sepantapouya.com/docs/lint/";

export type Locale = "fa" | "en" | "both";

/** تنظیم مشترک همهٔ قانون‌ها: settings.kashi در پیکربندی ESLint */
export interface KashiSettings {
  /** زبان پیام‌ها @default "both" */
  locale?: Locale;
  /** جهت اصلی پروژه؛ تعیین می‌کند margin-left کدام سمت منطقی است @default "rtl" */
  direction?: InlineDirection;
  tailwind?: {
    /** نسخهٔ Tailwind (مثل 3، "4.1"، "4.3")؛ بدون آن از tailwindcss نصب‌شده خوانده می‌شود */
    version?: string | number;
    /** پیشوند کلاس‌ها در Tailwind 3 (مثل "tw-") */
    prefix?: string;
  };
}

export function settings(context: Rule.RuleContext): KashiSettings {
  return ((context.settings as Record<string, unknown>)?.kashi as KashiSettings) ?? {};
}

/** پیام دوزبانه: [فارسی، انگلیسی] */
export type Bilingual = readonly [fa: string, en: string];

export function format(context: Rule.RuleContext, [fa, en]: Bilingual, data: Record<string, string> = {}): string {
  const fill = (s: string) => s.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => data[k] ?? "");
  const locale = settings(context).locale ?? "both";
  if (locale === "fa") return fill(fa);
  if (locale === "en") return fill(en);
  return `${fill(fa)} (${fill(en)})`;
}

/** meta.messages: هر پیام همان {{message}} است که format می‌سازد؛ متن دوزبانه در MESSAGES هر قانون است */
export function metaMessages<T extends string>(messages: Record<T, Bilingual>): Record<T, string> {
  return Object.fromEntries(Object.keys(messages).map((k) => [k, "{{message}}"])) as Record<T, string>;
}

export interface ReportArgs<T extends string> {
    node?: any;
  loc?: { start: { line: number; column: number }; end: { line: number; column: number } };
  messageId: T;
  data?: Record<string, string>;
  fix?: Rule.ReportFixer | null;
  suggest?: Rule.SuggestionReportDescriptor[];
}

export function reporter<T extends string>(context: Rule.RuleContext, messages: Record<T, Bilingual>) {
  return (descriptor: ReportArgs<T>) => {
    const { messageId, data, suggest, ...rest } = descriptor;
    const message = format(context, messages[messageId], data);
    if (suggest) {
      (rest as Record<string, unknown>).suggest = suggest.map((s) => {
        const id = (s as { messageId?: T }).messageId;
        return id && messages[id] ? { ...s, data: { ...s.data, message: format(context, messages[id], s.data as Record<string, string>) } } : s;
      });
    }
    context.report({ ...(rest as Rule.ReportDescriptor), messageId, data: { ...data, message } } as Rule.ReportDescriptor);
  };
}

/** نمایش نویسه‌های نامرئی در پیام */
export function visible(s: string): string {
  return s
    .replace(/‌/g, "[ZWNJ]")
    .replace(/​/g, "[ZWSP]")
    .replace(/ـ/g, "ـ")
    .replace(/[\u200E\u200F\u061C\u202A-\u202E\u2066-\u2069]/g, (c) => `[U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}]`)
    .replace(/^ +| +$/g, (m) => "␣".repeat(m.length));
}

const twCache = new Map<string, string | null>();
/** نسخهٔ tailwindcss نصب‌شده در پروژه (از cwd)، یا null */
export function installedTailwind(cwd: string): string | null {
  if (twCache.has(cwd)) return twCache.get(cwd)!;
  let v: string | null = null;
  try {
    const req = createRequire(join(cwd, "package.json"));
    v = JSON.parse(readFileSync(req.resolve("tailwindcss/package.json"), "utf8")).version;
  } catch {
    v = null;
  }
  twCache.set(cwd, v);
  return v;
}

/** نسخهٔ Tailwind به شکل [major, minor] */
export function tailwindVersion(context: Rule.RuleContext): [number, number] | null {
  const s = settings(context).tailwind?.version ?? installedTailwind(context.cwd ?? process.cwd());
  if (s === null || s === undefined) return null;
  const [maj, min] = String(s).split(".").map((n) => Number.parseInt(n, 10));
  // فقط نسخهٔ اصلی (مثل 4) یعنی تازه‌ترین نسخهٔ همان شاخه
  return Number.isFinite(maj) ? [maj, Number.isFinite(min) ? min : 99] : null;
}
