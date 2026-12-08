// پیکربندی پیشنهادی: extends: ["@kashi-ui/stylelint-plugin/config"]
import plugins from "./index.js";

export const rules = {
  "kashi/use-logical-properties": true,
  "kashi/use-logical-values": true,
  "kashi/no-physical-transform": [true, { severity: "warning" }],
  "kashi/no-root-direction": true,
  "kashi/tailwind-logical": true,
  "kashi/persian-text": [true, { severity: "warning" }],
} as const;

export default { plugins, rules };
