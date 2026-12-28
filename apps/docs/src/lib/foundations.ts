// کمکی‌های صفحه‌های پایه (رنگ، تایپوگرافی، فاصله، حرکت). همهٔ عددها از @kashi-ui/tokens می‌آیند، هیچ‌کدام دستی نیست.
import { toFaDigits } from "@kashi-ui/persian";
export const digits = (en: boolean) => (v: number | string) =>
  en ? String(v) : toFaDigits(String(v)).replace(/(?<=[۰-۹])\.(?=[۰-۹])/g, "٫");
/** پیکسلِ یک مقدار rem، calc(…rem * …) یا px */
export const px = (v: string) => {
  const m = v.match(/(-?[\d.]+)(rem|px)/);
  return m ? Math.round(+m[1] * (m[2] === "rem" ? 16 : 1) * 100) / 100 : 0;
};
/** نام پله‌ای که توکن معنایی به آن اشاره می‌کند: var(--k-shab-50) → shab-50 و سفیدِ ۷٫۵٪ → shab-0 · 7.5% */
export const alias = (v: string, palette: Record<string, Record<string, string>>) => {
  const ref = v.match(/^var\(--k-([a-z]+-\d+)\)$/);
  if (ref) return ref[1];
  const mix = v.match(/var\(--k-([a-z]+-\d+)\) ([\d.]+)%/);
  if (mix) return `${mix[1]} · ${mix[2]}%`;
  const rgb = v.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
  if (!rgb) return v;
  const hex = "#" + [1, 2, 3].map((i) => (+rgb[i]).toString(16).padStart(2, "0")).join("");
  for (const [name, scale] of Object.entries(palette)) for (const [step, h] of Object.entries(scale)) if (h.toLowerCase() === hex) return `${name}-${step} · ${Math.round(+rgb[4] * 1000) / 10}%`;
  return `${hex} · ${+rgb[4] * 100}%`;
};
