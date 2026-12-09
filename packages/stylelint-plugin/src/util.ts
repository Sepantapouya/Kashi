import stylelint from "stylelint";
import type { Declaration, Node, Root, Rule as PostcssRule, AtRule } from "postcss";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const DOCS = "https://kashi.sepantapouya.com/docs/lint/";
export type Locale = "fa" | "en" | "both";
export type Bilingual = readonly [fa: string, en: string];

export function text(locale: Locale | undefined, [fa, en]: Bilingual, data: Record<string, string> = {}): string {
  const fill = (s: string) => s.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => data[k] ?? "");
  if (locale === "fa") return fill(fa);
  if (locale === "en") return fill(en);
  return `${fill(fa)} (${fill(en)})`;
}

export interface CommonOptions {
  /** زبان پیام‌ها @default "both" */
  locale?: Locale;
  /** جهت اصلی پروژه @default "rtl" */
  direction?: "rtl" | "ltr";
  /** selectorهایی که نادیده گرفته شوند (regex) */
  ignoreSelectors?: string[];
}

export const COMMON_SCHEMA = {
  locale: [(v: unknown) => v === "fa" || v === "en" || v === "both"],
  direction: [(v: unknown) => v === "rtl" || v === "ltr"],
  ignoreSelectors: [(v: unknown) => typeof v === "string"],
};

type StylelintRule = stylelint.Rule;

export interface KashiRuleSpec<O extends CommonOptions> {
  name: string;
  description: string;
  descriptionFa: string;
  fixable: boolean;
  messages: Record<string, Bilingual>;
  optionSchema?: Record<string, unknown[]>;
  run: (root: Root, ctx: RuleContext<O>) => void;
}

export interface RuleContext<O> {
  options: O;
  report: (args: { node: Node; messageId: string; data?: Record<string, string>; word?: string; index?: number; endIndex?: number; fix?: () => void }) => void;
  ignored: (node: Node) => boolean;
}

/** سازندهٔ قانون Stylelint با پیام دوزبانه و گزینه‌های مشترک */
export function createRule<O extends CommonOptions>(spec: KashiRuleSpec<O>): stylelint.Plugin {
  const ruleName = `kashi/${spec.name}`;
  const messages = stylelint.utils.ruleMessages(ruleName, {
    message: (msg: string) => msg,
  });
  const rule: StylelintRule = (primary, secondary) => (root, result) => {
    const valid = stylelint.utils.validateOptions(
      result,
      ruleName,
      { actual: primary, possible: [true] },
      { actual: secondary, possible: { ...COMMON_SCHEMA, ...spec.optionSchema }, optional: true },
    );
    if (!valid || !primary) return;
    const options = (secondary ?? {}) as O;
    const ignoreSelectors = (options.ignoreSelectors ?? []).map((s) => new RegExp(s));
    const ignored = (node: Node) => {
      for (let p: Node | undefined = node; p; p = p.parent as Node | undefined) {
        if (p.type === "rule" && ignoreSelectors.some((r) => r.test((p as PostcssRule).selector))) return true;
      }
      return false;
    };
    spec.run(root, {
      options,
      ignored,
      report: ({ node, messageId, data, word, index, endIndex, fix }) => {
        const message = messages.message(text(options.locale, spec.messages[messageId], data));
        stylelint.utils.report({
          result,
          ruleName,
          node,
          message,
          ...(word ? { word } : {}),
          ...(index !== undefined ? { index, endIndex: endIndex ?? index + 1 } : {}),
          ...(fix ? { fix } : {}),
        } as Parameters<typeof stylelint.utils.report>[0]);
      },
    });
  };
  rule.ruleName = ruleName;
  rule.messages = messages;
  rule.meta = { url: `${DOCS}#${spec.name}`, fixable: spec.fixable, ...({ description: spec.description, descriptionFa: spec.descriptionFa } as object) } as StylelintRule["meta"];
  return stylelint.createPlugin(ruleName, rule);
}

/** selectorهای همهٔ rule های بالادست (برای تشخیص :dir()، [dir] و مانند آن) */
export function ancestorSelectors(node: Node): string[] {
  const out: string[] = [];
  for (let p = node.parent as Node | undefined; p; p = p.parent as Node | undefined) {
    if (p.type === "rule") out.push((p as PostcssRule).selector);
    if (p.type === "atrule" && ["media", "supports", "container", "scope"].includes((p as AtRule).name)) out.push(`@${(p as AtRule).name} ${(p as AtRule).params}`);
  }
  return out;
}

/** آیا قاعده خودش جهت را مدیریت می‌کند: :dir()، [dir=…]، .rtl/.ltr */
export function isDirectionAware(node: Node): boolean {
  return ancestorSelectors(node).some((s) => /:dir\(|\[dir\b|\.(rtl|ltr)\b|:-moz-locale-dir|\[data-dir/.test(s));
}

/** آیا selector عمداً سمت فیزیکی را نام می‌برد: [data-side="left"]، .tooltip--right، .placement-left */
export function namesPhysicalSide(node: Node, side?: string): boolean {
  const re = side ? new RegExp(`(^|[^a-z])${side}([^a-z]|$)`, "i") : /(^|[^a-z])(left|right)([^a-z]|$)/i;
  return ancestorSelectors(node).some((s) => re.test(s.replace(/\/\*[\s\S]*?\*\//g, "")));
}

export function inKeyframes(node: Node): AtRule | undefined {
  for (let p = node.parent as Node | undefined; p; p = p.parent as Node | undefined) {
    if (p.type === "atrule" && /keyframes$/i.test((p as AtRule).name)) return p as AtRule;
  }
  return undefined;
}

/** خواهر و برادرهای یک declaration در همان قاعده */
export function siblingDecls(decl: Declaration): Declaration[] {
  return (decl.parent?.nodes ?? []).filter((n): n is Declaration => n.type === "decl");
}

/** آیا این قاعده با left: 50% (یا inset: … 50%) + translate(-50%) وسط‌چین است (به جهت ربطی ندارد) */
export function isCentering(decl: Declaration): boolean {
  const sib = siblingDecls(decl);
  const left =
    sib.some((d) => /^(left|right|inset-inline-start|inset-inline-end)$/i.test(d.prop) && d.value.trim() === "50%") ||
    sib.some((d) => {
      if (!/^inset$/i.test(d.prop)) return false;
      const v = d.value.trim().split(/\s+/);
      return (v.length === 4 && (v[1] === "50%" || v[3] === "50%")) || ((v.length === 2 || v.length === 3) && v[1] === "50%");
    });
  const tx = sib.some((d) => (/^transform$/i.test(d.prop) && /translate(?:x|3d)?\(\s*-50%/i.test(d.value)) || (/^translate$/i.test(d.prop) && /^\s*-50%/.test(d.value)));
  return left && tx;
}

/** عنصری که جهتش در همین قاعده یا قاعدهٔ بالادست ثابت شده (direction: ltr، مثل بلوک کد): سمت فیزیکی همان سمت منطقی است */
export function hasFixedDirection(node: Node): boolean {
  for (let p = node.parent as Node | undefined; p; p = p.parent as Node | undefined) {
    if (p.type === "rule" && ((p as PostcssRule).nodes ?? []).some((n) => n.type === "decl" && /^direction$/i.test(n.prop) && /^(ltr|rtl)\b/i.test(n.value.trim()))) return true;
  }
  return false;
}

/** selector لاتین یا کد (همیشه چپ‌به‌راست): pre، code، kbd، .k-code__pre، :lang(en)، [dir=ltr]، ورودی عددی */
export const LTR_CONTEXT =
  /(^|[^a-z])(code|pre|kbd|samp|mono|monospace|latin|english|ltr)([^a-z]|$)|:lang\((?!fa)|\[lang[|^~*]?=["']?(?!fa)|:dir\(ltr\)|\[dir=["']?ltr|\[inputmode=["']?(numeric|tel|decimal)|\[type=["']?(number|tel)/i;

export function inLtrContext(node: Node): boolean {
  return ancestorSelectors(node).some((s) => LTR_CONTEXT.test(s));
}

/** selector بدون قید جهت: «[dir="ltr"] .toc a» ← «.toc a» */
export function stripDirection(selector: string): string {
  return selector
    .replace(/:dir\([^)]*\)|\[dir[^\]]*\]|\.(rtl|ltr)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** offset شروع value در متن declaration (برای index گزارش) */
export function valueOffset(decl: Declaration): number {
  return decl.prop.length + (decl.raws.between ?? ":").length;
}

const twCache = new Map<string, [number, number] | null>();
export function tailwindVersion(setting: string | number | undefined, cwd: string = process.cwd()): [number, number] | null {
  let s: string | null = setting !== undefined ? String(setting) : null;
  if (s === null) {
    if (twCache.has(cwd)) return twCache.get(cwd)!;
    try {
      s = JSON.parse(readFileSync(createRequire(join(cwd, "package.json")).resolve("tailwindcss/package.json"), "utf8")).version;
    } catch {
      s = null;
    }
  }
  const [maj, min] = (s ?? "").split(".").map((n) => Number.parseInt(n, 10));
  const v: [number, number] | null = Number.isFinite(maj) ? [maj, Number.isFinite(min) ? min : 99] : null;
  if (setting === undefined) twCache.set(cwd, v);
  return v;
}
