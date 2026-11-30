import { frame, field, badge, icon } from "../kit.mjs";

const fa = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const row = (input, note) => `<div style="display:grid;grid-template-columns:1fr 40px 1fr;align-items:center;gap:12px">
  <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border:1px solid var(--k-border-secondary);border-radius:14px;background:var(--k-bg-elevated)">
    <span class="fx-mono" style="font-size:22px">${input}</span><small style="color:var(--k-text-tertiary);font-size:14px">${note}</small></div>
  <span style="display:grid;place-items:center;color:var(--k-text-quaternary)">${icon("arrow-left", 24)}</span>
  <span class="fx-mono" style="padding:14px 20px;border-radius:14px;background:color-mix(in srgb,var(--k-bg-brand) 16%,transparent);color:var(--k-text-brand);font-size:22px;font-weight:700;text-align:center">09123456789</span></div>`;

const split = (prefix, op, rest, opName, color, big) => `<div style="display:flex;align-items:center;gap:22px">
  <div dir="ltr" class="fx-mono" style="display:flex;gap:6px;font-size:${big ? 46 : 30}px;font-weight:800">
    <span style="color:var(--k-text-tertiary)">${fa(prefix)}</span>
    <span style="padding:0 10px;border-radius:12px;background:color-mix(in srgb,${color} 22%,transparent);color:${color}">${fa(op)}</span>
    <span>${fa(rest)}</span></div>
  <span style="font-size:${big ? 22 : 18}px;font-weight:800;color:${color}">${opName}</span></div>`;

export const figures = [
  frame(`<div style="display:grid;gap:14px">
    ${row("+98 912 345 6789", "از مخاطبان گوشی")}
    ${row("0098 912 345 6789", "با 00 به‌جای +")}
    ${row("98-912-345-6789", "با خط تیره")}
    ${row("912 345 6789", "بدون صفر اول")}
    ${row("۰۹۱۲ ۳۴۵ ۶۷۸۹", "ارقام فارسی")}
  </div>`, { label: "یکدست‌سازی" }),
  frame(`<div style="display:grid;gap:26px">
    ${split("09", "35", "123 4567", "ایرانسل", "#fbbf24", true)}
    <div style="height:1px;background:var(--k-border-secondary)"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      ${split("09", "12", "345 6789", "همراه اول", "#38bdf8")}
      ${split("09", "21", "345 6789", "رایتل", "#c084fc")}
    </div>
    <p class="fx-note" style="margin:0">${badge("راهنما، نه قطعی", "warning")} با ترابرد شماره، سیم‌کارت ۰۹۱۲ هم می‌تواند ایرانسل باشد. پیش‌شمارهٔ ناشناخته یعنی «بدون نام اپراتور»، نه «شمارهٔ نامعتبر».</p>
  </div>`, { label: "پیش‌شماره و اپراتور" }),
  `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
    ${frame(field("شماره موبایل", "", { placeholder: "۰۹۱۲ ۳۴۵ ۶۷۸۹", ltr: true }), { label: "پیش از تایپ" })}
    ${frame(`<div class="k-field"><label class="k-label">شماره موبایل</label><div class="k-input"><input class="k-input__control" dir="ltr" value="۰۹۳۵ ۱۲۳ ۴۵۶۷"><span class="k-input__addon"><span class="k-input__meta">ایرانسل</span></span></div></div>`, { label: "معتبر" })}
    ${frame(field("شماره موبایل", "۰۸۱۲ ۳۴۵ ۶۷۸۹", { error: "شماره موبایل معتبر نیست.", ltr: true }), { label: "نامعتبر" })}
  </div>`,
];
