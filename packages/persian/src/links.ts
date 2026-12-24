// نشانی‌هایی که از بیرون می‌آیند (پاسخ مدل زبانی، داده‌ی فروشنده): پیش از گذاشتن در href بررسی می‌شوند.

/**
 * نشانی اگر برای href امن باشد همان را برمی‌گرداند، وگرنه undefined. فقط http، https، mailto، tel و نشانی نسبی قبول است؛
 * «javascript:» و «data:» حتی با فاصله و نویسهٔ کنترلی وسطشان رد می‌شوند.
 */
export function safeUrl(url: string | null | undefined): string | undefined {
  if (typeof url !== "string") return undefined;
  // مرورگر نویسه‌های کنترلی و فاصلهٔ ابتدای نشانی را نادیده می‌گیرد: «java\nscript:» همان javascript: است
  const clean = url.replace(/[\u0000-\u0020\u007f-\u009f\u200e\u200f]/g, "");
  if (!clean) return undefined;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(clean)?.[1].toLowerCase();
  return !scheme || ["http", "https", "mailto", "tel"].includes(scheme) ? url.trim() : undefined;
}

/** نام سایت از نشانی، بدون www؛ برای نشانی نسبی یا نادرست رشتهٔ خالی */
export function siteName(url: string | null | undefined): string {
  const host = /^\s*https?:\/\/(?:[^/?#@]*@)?([^/?#:]+)/i.exec(url ?? "")?.[1] ?? "";
  return host.replace(/^www\./i, "").toLowerCase();
}
