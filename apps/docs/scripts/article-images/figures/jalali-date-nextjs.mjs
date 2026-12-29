import { frame, tiles, icon } from "../kit.mjs";

const side = (ic, where, zone, time, day, color) => `<div style="display:grid;gap:14px;justify-items:center;padding:28px 20px;border-radius:16px;background:var(--k-bg-secondary);text-align:center">
  <span style="color:${color}">${icon(ic, 34)}</span><b style="font-size:20px">${where}</b>
  <code class="fx-mono" dir="ltr" style="font-size:16px;color:var(--k-text-tertiary)">${zone} · ${time}</code>
  <b style="font-size:34px;color:${color}">${day}</b></div>`;

export const figures = [
  frame(`<div style="padding:26px;display:grid;gap:18px">
    <div style="text-align:center;font-size:18px;color:var(--k-text-secondary)">یک لحظهٔ مشترک: <code class="fx-mono" dir="ltr">2026-03-20T21:00:00Z</code></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">
      ${side("server", "سرور", "UTC", "21:00", "۲۹ اسفند ۱۴۰۴", "var(--k-text-error)")}
      ${side("laptop", "مرورگر کاربر", "Tehran", "00:30", "۱ فروردین ۱۴۰۵", "var(--k-text-success)")}
    </div></div>`),
  tiles([
    { icon: "database", title: "ذخیره به میلادی", text: "زمان کامل، با Z در پایان" },
    { icon: "clock", title: "روز به وقت تهران", text: "منطقهٔ زمانی را صریح بنویسید" },
    { icon: "calendar", title: "«امروز» در مرورگر", text: "بعد از بارگذاری صفحه" },
  ]),
];
