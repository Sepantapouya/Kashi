// موتور سبک‌های آیکون بدون کاتالوگ: ~۲۰ کیلوبایت به‌جای چند مگابایت.
// هر import ایستا از "@kashi-ui/icons" یا "@kashi-ui/icons/react" در جزیره‌های کلاینتی کل ۱۵ هزار آیکون را به
// مرورگر می‌فرستد (و پهنای باند ورسل را تمام می‌کند)؛ صفحه‌های تک‌آیکون داده‌شان را از Astro به‌صورت prop بگیرند.
// render.js در exports پکیج نیست، پس از مسیر مونوریپو خوانده می‌شود.
// @ts-ignore — فایل JS بدون d.ts
import * as R from "../../../../packages/icons/dist/render.js";
import type { IconVariant } from "@kashi-ui/icons";

export const variants: readonly IconVariant[] = R.variants;
export const renderBody: (body: string, variant?: IconVariant, opts?: { uid?: string; sw?: number }) => string = R.renderBody;

/** همان خروجی iconSvg پکیج، برای یک آیکون که body آن را داریم */
export function svgFromBody(name: string, body: string, { size = 20, strokeWidth = 1.5, variant = "light" as IconVariant, idPrefix = "k" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-kashi-icon="${name}"${variant === "light" ? "" : ` data-variant="${variant}"`}>${renderBody(body, variant, { uid: idPrefix.replace(/[^a-zA-Z0-9_-]/g, ""), sw: strokeWidth })}</svg>`;
}
