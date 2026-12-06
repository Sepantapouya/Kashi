// متن‌هایی که قانون‌های نگارشی بررسی می‌کنند: رشته‌ها، template literalها، متن JSX، attributeهای متنی JSX،
// و (با vue-eslint-parser و svelte-eslint-parser) متن و attributeهای قالب Vue و Svelte.
// هر متن به شکل «بازهٔ خام در کد» برگردانده می‌شود تا اصلاح‌ها دقیقاً همان نویسه‌ها را عوض کنند.

import type { Rule, SourceCode } from "eslint";
import { lintPersianText, type LintPersianTextOptions, type PersianTextIssue } from "@kashi-ui/persian";

export type AnyNode = any;

export type SegmentKind = "string" | "template" | "jsx-text" | "jsx-attribute" | "vue-text" | "vue-attribute" | "svelte-text" | "svelte-attribute";

export interface Segment {
  node: AnyNode;
  kind: SegmentKind;
  /** جای شروع متن خام در کد */
  start: number;
  text: string;
}

/** attributeهایی که متن نیستند (نشانی، کلاس، شناسه، الگو…) */
const NON_TEXT_ATTRIBUTES = new Set([
  "key", "ref", "id", "class", "classname", "class:list", "style", "href", "src", "srcset", "to", "as", "type", "name", "rel", "target",
  "role", "htmlfor", "for", "method", "action", "pattern", "accept", "autocomplete", "inputmode", "lang", "dir", "xmlns", "viewbox",
  "d", "fill", "stroke", "transform", "points", "path", "width", "height", "slot", "is", "form", "list", "enctype", "media",
  "sizes", "poster", "download", "ping", "referrerpolicy", "loading", "decoding", "crossorigin", "integrity", "nonce", "tabindex",
  "v-bind", "v-model", "itemprop", "itemtype", "property", "http-equiv", "charset", "variant", "size", "color", "icon", "mode",
]);
const NON_TEXT_SUFFIX = /(classname|class|href|url|uri|src|id|key|pattern|path|icon|variant|color|size|mode|type|format|locale|dir|lang)$/i;

export function isTextAttribute(name: string, extraIgnored: readonly string[] = []): boolean {
  const n = name.toLowerCase();
  if (NON_TEXT_ATTRIBUTES.has(n) || n.startsWith("data-") || n.startsWith("on") && /^on[A-Z:-]/.test(name)) return false;
  if (n.includes(":") && !n.startsWith("aria")) return false; // v-bind:، on:click، xlink:href
  if (NON_TEXT_SUFFIX.test(name) && !/^(title|label|aria-.*)$/i.test(name)) return false;
  return !extraIgnored.some((x) => x.toLowerCase() === n);
}

/** عنصرهایی که محتوایشان متن نوشتاری نیست */
const CODE_ELEMENTS = new Set(["code", "pre", "kbd", "samp", "var", "script", "style", "textarea"]);

/** متدهایی که آرگومان رشته‌ای‌شان دادهٔ مقایسه است، نه متن (جدول تبدیل «ي»←«ی» باید «ي» بماند) */
const MATCHING_METHODS = new Set([
  "replace", "replaceAll", "split", "includes", "indexOf", "lastIndexOf", "startsWith", "endsWith", "match", "matchAll",
  "search", "test", "localeCompare", "has", "get", "delete", "at", "charCodeAt", "codePointAt", "normalize",
]);
const SKIP_TAGS = /^(css|sql|gql|graphql|keyframes|createGlobalStyle|injectGlobal|styled|tw|html\.raw|svg)$/;

function calleeName(node: AnyNode): string {
  if (!node) return "";
  if (node.type === "Identifier") return node.name;
  if (node.type === "MemberExpression") return `${calleeName(node.object)}.${node.property?.name ?? ""}`;
  if (node.type === "CallExpression") return calleeName(node.callee);
  return "";
}

/** آیا رشته در جایی است که متن نوشتاری نیست (import، کلید، مقایسه، regex…) */
function isDataPosition(node: AnyNode): boolean {
  let child = node;
  let parent = node.parent;
  // پرانتز و as و satisfies را رد کن
  while (parent && (parent.type === "TSAsExpression" || parent.type === "TSSatisfiesExpression" || parent.type === "TSNonNullExpression" || parent.type === "ChainExpression")) {
    child = parent;
    parent = parent.parent;
  }
  if (!parent) return false;
  switch (parent.type) {
    case "ImportDeclaration":
    case "ExportAllDeclaration":
    case "ExportNamedDeclaration":
    case "ImportExpression":
    case "TSExternalModuleReference":
    case "TSModuleDeclaration":
    case "ImportAttribute":
      return true;
    case "TSLiteralType":
      return parent.parent?.type === "TSImportType";
    case "ExpressionStatement":
      return !!parent.directive;
    case "Property":
      return parent.key === child && !parent.computed;
    case "PropertyDefinition":
    case "MethodDefinition":
    case "TSPropertySignature":
    case "TSEnumMember":
      return parent.key === child || parent.id === child;
    case "MemberExpression":
      return parent.property === child;
    case "BinaryExpression":
      return ["===", "==", "!==", "!=", "in", "instanceof"].includes(parent.operator);
    case "SwitchCase":
      return parent.test === child;
    case "CallExpression":
    case "NewExpression": {
      const name = calleeName(parent.callee);
      if (parent.callee === child) return false;
      if (name === "require" || name === "RegExp" || name.endsWith(".require") || name === "Symbol" || name === "Symbol.for") return true;
      const method = parent.callee?.type === "MemberExpression" ? parent.callee.property?.name : undefined;
      return !!method && MATCHING_METHODS.has(method);
    }
    case "TaggedTemplateExpression":
      return true;
  }
  return false;
}

function jsxName(node: AnyNode): string {
  if (!node) return "";
  if (node.type === "JSXIdentifier") return node.name;
  if (node.type === "JSXNamespacedName") return `${node.namespace.name}:${node.name.name}`;
  if (node.type === "JSXMemberExpression") return `${jsxName(node.object)}.${jsxName(node.property)}`;
  return "";
}

/** آیا متن JSX داخل عنصری است که نباید بررسی شود: <code>، <pre>، lang غیرفارسی، translate="no" */
function insideSkippedJsx(node: AnyNode): boolean {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type !== "JSXElement") continue;
    const open = p.openingElement;
    if (CODE_ELEMENTS.has(jsxName(open.name))) return true;
    for (const a of open.attributes ?? []) {
      if (a.type !== "JSXAttribute" || a.value?.type !== "Literal" || typeof a.value.value !== "string") continue;
      const n = jsxName(a.name);
      if (n === "lang") return !/^fa\b|^fa-|^fa$/i.test(a.value.value);
      if (n === "translate" && a.value.value === "no") return true;
    }
  }
  return false;
}

function insideSkippedVue(node: AnyNode): boolean {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type !== "VElement") continue;
    if (CODE_ELEMENTS.has(String(p.rawName ?? p.name).toLowerCase())) return true;
    for (const a of p.startTag?.attributes ?? []) {
      if (a.directive || !a.value) continue;
      if (a.key.name === "lang") return !/^fa(\b|-|$)/i.test(a.value.value);
      if (a.key.name === "translate" && a.value.value === "no") return true;
    }
  }
  return false;
}

function insideSkippedSvelte(node: AnyNode): boolean {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type !== "SvelteElement") continue;
    const name = p.name?.name ?? p.name?.value ?? "";
    if (CODE_ELEMENTS.has(String(name).toLowerCase())) return true;
    for (const a of p.startTag?.attributes ?? []) {
      if (a.type !== "SvelteAttribute" || a.value?.length !== 1 || a.value[0].type !== "SvelteLiteral") continue;
      if (a.key.name === "lang") return !/^fa(\b|-|$)/i.test(a.value[0].value);
      if (a.key.name === "translate" && a.value[0].value === "no") return true;
    }
  }
  return false;
}

export interface CollectOptions {
  /** attributeهای اضافه‌ای که متن نیستند */
  ignoreAttributes?: readonly string[];
}

/** برای هر متن فارسی‌دار فایل onSegment را صدا می‌زند */
export function textVisitors(context: Rule.RuleContext, options: CollectOptions, onSegment: (s: Segment) => void): Rule.RuleListener {
  const source = context.sourceCode as SourceCode;
  const text = source.text;
  const PERSIAN = /[؀-ۿﭐ-﷿ﹰ-ﻼ]/;
  const emit = (node: AnyNode, kind: SegmentKind, start: number, end: number) => {
    if (end <= start) return;
    const raw = text.slice(start, end);
    if (PERSIAN.test(raw)) onSegment({ node, kind, start, text: raw });
  };
  const attrOk = (name: string) => isTextAttribute(name, options.ignoreAttributes);

  const literalInJsxAttr = (node: AnyNode): string | null => {
    let p = node.parent;
    if (p?.type === "JSXExpressionContainer") p = p.parent;
    return p?.type === "JSXAttribute" ? jsxName(p.name) : null;
  };

  const listener: Rule.RuleListener = {
    Literal(node: AnyNode) {
      if (typeof node.value !== "string") return;
      const attr = literalInJsxAttr(node);
      if (attr !== null) {
        if (!attrOk(attr) || insideSkippedJsx(node.parent)) return;
        emit(node, "jsx-attribute", node.range[0] + 1, node.range[1] - 1);
        return;
      }
      if (isDataPosition(node)) return;
      emit(node, "string", node.range[0] + 1, node.range[1] - 1);
    },
    TemplateLiteral(node: AnyNode) {
      const parent = node.parent;
      if (parent?.type === "TaggedTemplateExpression") {
        const tag = calleeName(parent.tag);
        if (tag === "String.raw" || SKIP_TAGS.test(tag) || /^styled\b/.test(tag) || /\b(css|sql|gql|graphql)$/.test(tag)) return;
      } else if (isDataPosition(node)) return;
      const attr = literalInJsxAttr(node);
      if (attr !== null && (!attrOk(attr) || insideSkippedJsx(node.parent))) return;
      for (const q of node.quasis) {
        const start = q.range[0] + 1;
        const end = q.range[1] - (q.tail ? 1 : 2);
        emit(q, "template", start, end);
      }
    },
    JSXText(node: AnyNode) {
      if (insideSkippedJsx(node)) return;
      emit(node, "jsx-text", node.range[0], node.range[1]);
    },
  } as Rule.RuleListener;

  // قالب Vue
  const services = source.parserServices as AnyNode;
  if (services?.defineTemplateBodyVisitor) {
    return services.defineTemplateBodyVisitor(
      {
        VText(node: AnyNode) {
          if (insideSkippedVue(node)) return;
          emit(node, "vue-text", node.range[0], node.range[1]);
        },
        VLiteral(node: AnyNode) {
          const attr = node.parent;
          if (attr?.type !== "VAttribute" || attr.directive || !attrOk(attr.key.name) || insideSkippedVue(attr.parent)) return;
          emit(node, "vue-attribute", node.range[0] + 1, node.range[1] - 1);
        },
        // رشته‌های داخل {{ }} و :prop
        Literal: listener.Literal,
        TemplateLiteral: listener.TemplateLiteral,
      },
      listener,
    );
  }

  // Svelte
  (listener as AnyNode).SvelteText = (node: AnyNode) => {
    if (insideSkippedSvelte(node)) return;
    emit(node, "svelte-text", node.range[0], node.range[1]);
  };
  (listener as AnyNode).SvelteLiteral = (node: AnyNode) => {
    const attr = node.parent;
    if (attr?.type !== "SvelteAttribute" || !attrOk(attr.key.name) || insideSkippedSvelte(attr.parent)) return;
    emit(node, "svelte-attribute", node.range[0], node.range[1]);
  };
  return listener;
}

// نتیجهٔ lintPersianText برای هر متن یک بار حساب می‌شود، حتی اگر ده قانون آن را بخواهند
const cache = new WeakMap<object, Map<string, PersianTextIssue[]>>();
export function issuesOf(segment: Segment, options: LintPersianTextOptions): PersianTextIssue[] {
  const key = JSON.stringify(options);
  let byOpts = cache.get(segment.node);
  if (!byOpts) cache.set(segment.node, (byOpts = new Map()));
  const k = `${segment.start}:${key}`;
  let issues = byOpts.get(k);
  if (!issues) {
    issues = lintPersianText(segment.text, options);
    byOpts.set(k, issues);
  }
  return issues;
}
