// @kashi-ui/stylelint-plugin — قانون‌های RTL و فارسی کاشی برای Stylelint 16 تا 18
import { useLogicalProperties, useLogicalValues, noPhysicalTransform, noRootDirection, tailwindLogical } from "./rules/rtl.js";
import { persianText, persianTypography, useTokens, noUnknownToken } from "./rules/other.js";

/** همهٔ قانون‌ها؛ در پیکربندی Stylelint: plugins: ["@kashi-ui/stylelint-plugin"] */
const plugins = [
  useLogicalProperties,
  useLogicalValues,
  noPhysicalTransform,
  noRootDirection,
  tailwindLogical,
  persianText,
  persianTypography,
  useTokens,
  noUnknownToken,
];

/** گروه هر قانون، برای مستندات و تست هم‌خوانی */
export const RULE_GROUPS: Record<string, "rtl" | "text" | "kashi"> = {
  "kashi/use-logical-properties": "rtl",
  "kashi/use-logical-values": "rtl",
  "kashi/no-physical-transform": "rtl",
  "kashi/no-root-direction": "rtl",
  "kashi/tailwind-logical": "rtl",
  "kashi/persian-text": "text",
  "kashi/persian-typography": "text",
  "kashi/use-tokens": "kashi",
  "kashi/no-unknown-token": "kashi",
};

export const ruleNames: string[] = plugins.map((p) => (p as unknown as { ruleName: string }).ruleName);
export default plugins;
