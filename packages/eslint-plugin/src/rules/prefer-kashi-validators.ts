import type { Rule } from "eslint";
import { DOCS, metaMessages, reporter } from "../util.js";
import type { AnyNode } from "../text.js";

/**
 * هر نوع اعتبارسنجی دستی و ابزار جایگزینش در @kashi-ui/persian و @kashi-ui/schemas.
 * test/sync.test.mjs بررسی می‌کند همهٔ این ابزارها واقعاً از @kashi-ui/persian صادر می‌شوند،
 * و هر اعتبارسنج تازهٔ isValid* در آن پکیج یا این‌جا آمده یا در فهرست UNCOVERED آن تست است.
 */
export const VALIDATORS = {
  mobile: { tool: "isValidMobile / normalizeMobile", schema: "iranMobile()", context: /mobile|cell|phone|tel|mob|موبایل|همراه/i },
  nationalId: { tool: "isValidNationalId", schema: "nationalId()", context: /national|melli|meli|code_?melli|nid|ssn|کدملی|کد_ملی/i },
  card: { tool: "isValidCardNumber", schema: "cardNumber()", context: /card|pan|کارت/i },
  iban: { tool: "isValidIban", schema: "iban()", context: /iban|sheba|shaba|شبا/i },
  postal: { tool: "isValidPostalCode", schema: "postalCode()", context: /postal|post_?code|zip|کدپستی|کد_پستی/i },
  landline: { tool: "isValidLandline", schema: "landline()", context: /landline|tel|phone|تلفن/i },
  legalId: { tool: "isValidLegalId", schema: "legalId()", context: /legal|shenase|شناسه_?ملی/i },
  sayad: { tool: "isValidSayad", schema: "sayad()", context: /sayad|cheque|check_?id|صیاد|چک/i },
} as const;

export const HELPERS = {
  toEnDigits: "toEnDigits",
  toFaDigits: "toFaDigits",
  normalizePersian: "normalizePersian",
} as const;

const MESSAGES = {
  validator: [
    "اعتبارسنجی دستی {{what}} با regex؛ regex رقم کنترل را نمی‌سنجد و ارقام فارسی را رد می‌کند. از {{tool}} در @kashi-ui/persian (یا {{schema}} در @kashi-ui/schemas) استفاده کنید",
    "Hand-written {{what}} regex; it doesn't verify the checksum and rejects Persian digits. Use {{tool}} from @kashi-ui/persian (or {{schema}} from @kashi-ui/schemas)",
  ],
  helper: [
    "تبدیل دستی {{what}}؛ {{tool}} از @kashi-ui/persian همین کار را با همهٔ حالت‌ها (ارقام عربی، «ى»، «ة»…) می‌کند",
    "Hand-written {{what}} conversion; {{tool}} from @kashi-ui/persian handles every case (Arabic digits, «ى», «ة»…)",
  ],
} as const;

const WHAT: Record<string, [string, string]> = {
  mobile: ["شمارهٔ موبایل", "mobile number"],
  nationalId: ["کد ملی", "national ID"],
  card: ["شمارهٔ کارت", "card number"],
  iban: ["شبا", "IBAN (Sheba)"],
  postal: ["کد پستی", "postal code"],
  landline: ["تلفن ثابت", "landline number"],
  legalId: ["شناسهٔ ملی", "legal ID"],
  sayad: ["شناسهٔ صیادی", "Sayad cheque ID"],
  toEnDigits: ["ارقام فارسی به لاتین", "Persian digits to Latin"],
  toFaDigits: ["ارقام لاتین به فارسی", "Latin digits to Persian"],
  normalizePersian: ["«ي/ك» عربی به فارسی", "Arabic Yeh/Kaf to Persian"],
};

/** الگوی regex را برای مقایسه یکدست می‌کند: [0-9] ← \d، [۰-۹0-9] ← \d */
function canon(pattern: string): string {
  return pattern
    .replace(/\[0-9\]|\[\\d\]|\[۰-۹0-9\]|\[0-9۰-۹\]|\[\\d۰-۹\]|\[۰-۹\\d\]/g, "\\d")
    .replace(/\\u06[fF]0-\\u06[fF]9/g, "۰-۹");
}

function nameNear(node: AnyNode): string {
  const names: string[] = [];
  for (let p = node.parent, depth = 0; p && depth < 6; p = p.parent, depth++) {
    if (p.type === "VariableDeclarator" && p.id.type === "Identifier") names.push(p.id.name);
    if ((p.type === "Property" || p.type === "PropertyDefinition") && p.key?.type === "Identifier") names.push(p.key.name);
    if (p.type === "AssignmentExpression" && p.left.type === "Identifier") names.push(p.left.name);
    if (p.type === "AssignmentExpression" && p.left.type === "MemberExpression" && p.left.property.type === "Identifier") names.push(p.left.property.name);
    if ((p.type === "FunctionDeclaration" || p.type === "FunctionExpression") && p.id) names.push(p.id.name);
    if (p.type === "JSXAttribute") names.push(String(p.name?.name ?? ""));
    if (p.type === "CallExpression") {
      // re.test(nationalId)
      for (const a of p.arguments) {
        if (a.type === "Identifier") names.push(a.name);
        if (a.type === "MemberExpression" && a.property.type === "Identifier") names.push(a.property.name);
      }
    }
  }
  return names.join(" ");
}

export function classifyPattern(pattern: string, near: string): keyof typeof VALIDATORS | null {
  const p = canon(pattern);
  if (/IR\\d\{24\}|IR\[?\\d|\[Ii\]\[Rr\]/.test(p) && /24/.test(p)) return "iban";
  if (/(^|[^\d])0?9\\d\{9\}|09\\d\{9\}|\(\?:\\\+98\|0\)|\\\+98|\(\\\+98\||0098|\(0\|\\\+98\)|9\[0-9\]\{9\}|09\[0-9\]/.test(p)) return "mobile";
  if (/\\d\{16\}|\\d\{4\}[-\s\\s?\[\]]*[?]?\\d\{4\}[-\s\\s?\[\]]*[?]?\\d\{4\}/.test(p)) return VALIDATORS.card.context.test(near) ? "card" : null;
  const ten = /\\d\{10\}|\\d\{5\}-\?\\d\{5\}|\\d\{5\}\[-\s\]\?\\d\{5\}/.test(p);
  if (ten) {
    if (VALIDATORS.postal.context.test(near)) return "postal";
    if (VALIDATORS.nationalId.context.test(near)) return "nationalId";
  }
  if (/\\d\{11\}/.test(p)) {
    if (VALIDATORS.legalId.context.test(near)) return "legalId";
    if (VALIDATORS.landline.context.test(near)) return "landline";
  }
  if (/\\d\{16\}/.test(p) && VALIDATORS.sayad.context.test(near)) return "sayad";
  return null;
}

const PERSIAN_DIGIT_CLASS = /^\[(?:۰-۹|٠-٩|۰-۹٠-٩|٠-٩۰-۹|\\u06[fF]0-\\u06[fF]9|\\u0660-\\u0669)+\]$/;

export const preferKashiValidators: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Prefer @kashi-ui/persian validators and helpers over hand-written regexes for Iranian data",
      descriptionFa: "regex دستی برای موبایل، کد ملی، کارت، شبا، کد پستی… یا تبدیل دستی ارقام و «ي/ك» ← ابزار آمادهٔ @kashi-ui/persian (که رقم کنترل را هم می‌سنجد).",
      recommended: false,
      url: `${DOCS}#prefer-kashi-validators`,
    } as Rule.RuleMetaData["docs"],
    schema: [],
    messages: metaMessages(MESSAGES),
  },
  create(context) {
    const report = reporter(context, MESSAGES);
    const reported = new WeakSet<object>();
    const fa = (k: string) => WHAT[k][0];
    const en = (k: string) => WHAT[k][1];
    const validator = (node: AnyNode, pattern: string) => {
      const kind = classifyPattern(pattern, nameNear(node));
      if (!kind || reported.has(node)) return;
      reported.add(node);
      const v = VALIDATORS[kind];
      report({ node, messageId: "validator", data: { what: `${fa(kind)} / ${en(kind)}`, tool: v.tool, schema: v.schema } });
    };
    const helper = (node: AnyNode, kind: keyof typeof HELPERS) => {
      if (reported.has(node)) return;
      reported.add(node);
      report({ node, messageId: "helper", data: { what: `${fa(kind)} / ${en(kind)}`, tool: HELPERS[kind] } });
    };
    return {
      Literal(node: AnyNode) {
        if (node.regex) validator(node, node.regex.pattern);
      },
      "NewExpression, CallExpression"(node: AnyNode) {
        if (node.callee.type === "Identifier" && node.callee.name === "RegExp" && node.arguments[0]?.type === "Literal" && typeof node.arguments[0].value === "string") {
          validator(node, node.arguments[0].value);
          return;
        }
        // s.replace(/[۰-۹]/g, …) یا s.replace(/ي/g, "ی")
        const callee = node.callee;
        if (callee.type !== "MemberExpression" || !["replace", "replaceAll"].includes(callee.property?.name)) return;
        const first = node.arguments[0];
        const second = node.arguments[1];
        const pat = first?.regex ? first.regex.pattern : typeof first?.value === "string" ? first.value : null;
        if (pat === null) return;
        const secondText = second ? context.sourceCode.getText(second) : "";
        if (/^\[?[يىك]+\]?$|^\[?ي\]?$|^ك$/.test(pat)) return helper(node, "normalizePersian");
        if (PERSIAN_DIGIT_CLASS.test(pat)) return helper(node, "toEnDigits");
        if (/^(\\d|\[0-9\])$/.test(pat) && /۰|1776|0x6f0|06f0|\\u06f0/i.test(secondText)) return helper(node, "toFaDigits");
      },
    };
  },
};

/** همهٔ نام‌هایی که پیام‌ها پیشنهاد می‌دهند؛ test/sync.test.mjs بررسی می‌کند در @kashi-ui/persian و @kashi-ui/schemas هستند */
export const SUGGESTED_TOOLS = {
  persian: [...Object.values(VALIDATORS).flatMap((v) => v.tool.split(" / ")), ...Object.values(HELPERS)],
  schemas: Object.values(VALIDATORS).map((v) => v.schema.replace("()", "")),
};
