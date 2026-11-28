// بررسی خودکار کنتراست WCAG 2.2 برای هر دو تم. اگر جفتی رد شود بیلد شکست می‌خورد.
// قواعد در src/contrast.js هستند تا تم‌ساز سایت همان‌ها را برای رنگ برند کاربر اجرا کند.
import { checkContrast, CONTRAST_PAIRS, HIGH_CONTRAST_PAIRS, CHART_PAIRS } from "./src/contrast.js";

const { results } = checkContrast({ all: true });
const failed = results.filter((r) => !r.pass);
for (const r of failed) {
  const label = r.fg.startsWith("chart-") ? "dark chart" : `${r.theme}${r.high ? " high-contrast" : ""}`;
  console.error(`  ✗ ${label}: ${r.fg} on ${r.bg} = ${r.ratio.toFixed(2)} (min ${r.min})`);
}
if (failed.length) {
  console.error(`contrast: ${failed.length} pair(s) fail`);
  process.exit(1);
}
console.log(`contrast: ${CONTRAST_PAIRS.length * 2} pairs pass WCAG AA, ${HIGH_CONTRAST_PAIRS.length * 2} high-contrast pairs pass AAA, ${CHART_PAIRS.length} chart colors pass 3:1`);
