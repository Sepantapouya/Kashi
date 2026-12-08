// @kashi-ui/eslint-plugin — لینتر نگارش فارسی و RTL برای ESLint 9 و 10 (flat config)
import type { ESLint, Linter, Rule } from "eslint";
import { createRequire } from "node:module";
import {
  noArabicChars,
  persianDigits,
  zwnj,
  noInvalidZwnj,
  punctuationSpacing,
  persianPunctuation,
  noKashida,
  noExtraDiacritics,
} from "./rules/text-rules.js";
import { noBidiControl } from "./rules/no-bidi-control.js";
import { htmlDirLang } from "./rules/html-dir-lang.js";
import { noPhysicalStyle } from "./rules/no-physical-style.js";
import { tailwindLogical } from "./rules/tailwind-logical.js";
import { directionalIcon } from "./rules/directional-icon.js";
import { preferKashiValidators } from "./rules/prefer-kashi-validators.js";
import { noUnknownToken, preferTokens } from "./rules/kashi-tokens.js";

export type { KashiSettings, Locale } from "./util.js";

const pkg = createRequire(import.meta.url)("../package.json") as { name: string; version: string };

export const rules = {
  "no-arabic-chars": noArabicChars,
  "persian-digits": persianDigits,
  zwnj,
  "no-invalid-zwnj": noInvalidZwnj,
  "punctuation-spacing": punctuationSpacing,
  "persian-punctuation": persianPunctuation,
  "no-kashida": noKashida,
  "no-extra-diacritics": noExtraDiacritics,
  "no-bidi-control": noBidiControl,
  "html-dir-lang": htmlDirLang,
  "no-physical-style": noPhysicalStyle,
  "tailwind-logical": tailwindLogical,
  "directional-icon": directionalIcon,
  "prefer-kashi-validators": preferKashiValidators,
  "prefer-tokens": preferTokens,
  "no-unknown-token": noUnknownToken,
} satisfies Record<string, Rule.RuleModule>;

export type RuleName = keyof typeof rules;

/** گروه هر قانون، برای مستندات و پیکربندی‌ها */
export const RULE_GROUPS: Record<RuleName, "text" | "rtl" | "kashi"> = {
  "no-arabic-chars": "text",
  "persian-digits": "text",
  zwnj: "text",
  "no-invalid-zwnj": "text",
  "punctuation-spacing": "text",
  "persian-punctuation": "text",
  "no-kashida": "text",
  "no-extra-diacritics": "text",
  "no-bidi-control": "text",
  "html-dir-lang": "rtl",
  "no-physical-style": "rtl",
  "tailwind-logical": "rtl",
  "directional-icon": "rtl",
  "prefer-kashi-validators": "kashi",
  "prefer-tokens": "kashi",
  "no-unknown-token": "kashi",
};

const plugin = {
  meta: { name: pkg.name, version: pkg.version, namespace: "kashi" },
  rules,
  configs: {} as Record<"recommended" | "strict" | "react" | "kashi" | "all", Linter.Config>,
} satisfies ESLint.Plugin;

const textRules: Linter.RulesRecord = {
  "kashi/no-arabic-chars": "warn",
  "kashi/persian-digits": "warn",
  "kashi/zwnj": "warn",
  "kashi/no-invalid-zwnj": "warn",
  "kashi/punctuation-spacing": "warn",
  "kashi/persian-punctuation": "warn",
  "kashi/no-kashida": "warn",
  "kashi/no-extra-diacritics": "warn",
  "kashi/no-bidi-control": "error",
};

const recommended: Linter.RulesRecord = {
  ...textRules,
  "kashi/html-dir-lang": "error",
  "kashi/no-physical-style": "warn",
};

const react: Linter.RulesRecord = {
  ...recommended,
  "kashi/tailwind-logical": "warn",
  "kashi/directional-icon": "warn",
};

const errors = (r: Linter.RulesRecord): Linter.RulesRecord =>
  Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Array.isArray(v) ? ["error", ...v.slice(1)] : "error"]));

plugin.configs.recommended = { name: "kashi/recommended", plugins: { kashi: plugin }, rules: recommended };
plugin.configs.react = { name: "kashi/react", plugins: { kashi: plugin }, rules: react };
plugin.configs.strict = {
  name: "kashi/strict",
  plugins: { kashi: plugin },
  rules: { ...errors(react), "kashi/no-extra-diacritics": ["error", { mode: "all" }] },
};
plugin.configs.kashi = {
  name: "kashi/kashi",
  plugins: { kashi: plugin },
  rules: { "kashi/prefer-kashi-validators": "warn", "kashi/prefer-tokens": "warn", "kashi/no-unknown-token": "error" },
};
plugin.configs.all = {
  name: "kashi/all",
  plugins: { kashi: plugin },
  rules: Object.fromEntries(Object.keys(rules).map((r) => [`kashi/${r}`, "error"])),
};

export const configs = plugin.configs;
export default plugin;
