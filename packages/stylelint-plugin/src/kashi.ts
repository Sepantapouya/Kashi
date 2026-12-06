// برای پروژه‌هایی که از کاشی استفاده می‌کنند، کنار config یا strict: extends: [".../config", ".../kashi"]
import plugins from "./index.js";

export const rules = {
  "kashi/use-tokens": [true, { severity: "warning" }],
  "kashi/no-unknown-token": true,
} as const;

export default { plugins, rules };
