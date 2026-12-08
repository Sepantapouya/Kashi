// پیکربندی سخت‌گیر: همهٔ قانون‌های RTL و فارسی، همه خطا؛ extends: ["@kashi-ui/stylelint-plugin/strict"]
import plugins from "./index.js";

export const rules = {
  "kashi/use-logical-properties": true,
  "kashi/use-logical-values": true,
  "kashi/no-physical-transform": true,
  "kashi/no-root-direction": true,
  "kashi/tailwind-logical": true,
  "kashi/persian-text": true,
  "kashi/persian-typography": true,
} as const;

export default { plugins, rules };
