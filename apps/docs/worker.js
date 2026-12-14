// پروکسی کاشی آکادمی روی Cloudflare؛ همان rewriteهای vercel.json.
// /academy و /academy/* و /_next/* از skills.sepantapouya.com خوانده می‌شوند؛ بقیهٔ سایت فایل ایستاست.
const UPSTREAM = "https://skills.sepantapouya.com";

export function isProxied(pathname) {
  return pathname === "/academy" || pathname.startsWith("/academy/") || pathname.startsWith("/_next/");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!isProxied(url.pathname)) return env.ASSETS.fetch(request);
    const path = url.pathname === "/academy" ? "/academy/" : url.pathname;
    const upstream = await fetch(new Request(new URL(path + url.search, UPSTREAM), request), { redirect: "manual" });
    const res = new Response(upstream.body, upstream);
    // صفحه‌های آکادمی شخصی‌اند (ورود و خرید)؛ نه CDN و نه مرورگر نباید کش کنند
    if (url.pathname.startsWith("/academy")) res.headers.set("Cache-Control", "private, no-store");
    return res;
  },
};
