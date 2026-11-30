import { compare, frame, icon } from "../kit.mjs";

const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const RED = "#f87171";

/** قاب ساده‌ای شبیه گوشی */
const phone = (inner, { dir = "rtl" } = {}) => `<div style="width:340px;margin:0 auto;padding:14px;border-radius:40px;background:#16181d;border:1px solid var(--k-border-primary);box-shadow:0 30px 60px -30px #000">
  <div dir="${dir}" style="overflow:hidden;border-radius:28px;background:var(--k-bg-primary);min-height:440px">${inner}</div></div>`;

const appBar = (title, dir) => `<div dir="${dir}" style="display:flex;align-items:center;gap:14px;padding:18px 18px;border-bottom:1px solid var(--k-border-secondary)">
  <span style="color:var(--k-text-secondary)">${icon(dir === "rtl" ? "arrow-right" : "arrow-left", 22)}</span><b style="font-size:19px">${title}</b></div>`;

const item = (ic, title, sub, price, dir) => `<div dir="${dir}" style="display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid var(--k-border-secondary)">
  <span style="display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:color-mix(in srgb,var(--k-bg-brand) 14%,transparent);color:var(--k-text-brand)">${icon(ic, 22)}</span>
  <div style="flex:1;display:grid;gap:4px;text-align:${dir === "rtl" ? "right" : "left"}"><b style="font-size:16px">${title}</b><small style="color:var(--k-text-tertiary);font-size:13px">${sub}</small></div>
  <b style="font-size:15px">${price}</b></div>`;

const screen = (dir) => appBar("سبد خرید", dir) + item("headphones", "هدفون بی‌سیم", "۱ عدد", "۱٫۲ میلیون", dir) + item("package", "کابل شارژ", "۲ عدد", "۳۸۰ هزار", dir) + item("truck", "ارسال", "۳ روز کاری", "رایگان", dir);

const calendar = () => {
  const cells = [`<span></span>`];
  for (let d = 1; d <= 30; d++) {
    const fri = (d + 1) % 7 === 0, sel = d === 18;
    cells.push(`<span style="display:grid;place-items:center;height:40px;border-radius:10px;font-size:15px;font-weight:${sel || fri ? 800 : 500};${sel ? "background:var(--k-bg-brand);color:#fff" : fri ? `color:${RED}` : ""}">${fa(d)}</span>`);
  }
  return `<div style="padding:20px 16px">
    <small style="color:var(--k-text-tertiary);font-size:13px">تاریخ تحویل</small>
    <div style="font-size:22px;font-weight:800;margin:4px 0 16px">چهارشنبه ۱۸ آذر</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span style="color:var(--k-text-tertiary)">${icon("chevron-right", 18)}</span><b style="font-size:16px">آذر ۱۴۰۵</b><span style="color:var(--k-text-tertiary)">${icon("chevron-left", 18)}</span></div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center">
      ${["ش", "ی", "د", "س", "چ", "پ", "ج"].map((w, i) => `<small style="font-size:12px;font-weight:700;color:${i === 6 ? RED : "var(--k-text-tertiary)"};padding-bottom:6px">${w}</small>`).join("")}
      ${cells.join("")}
    </div>
    <div style="display:flex;justify-content:flex-end;gap:18px;margin-top:14px;font-weight:700;color:var(--k-text-brand)"><span>لغو</span><span>تأیید</span></div></div>`;
};

const fField = (label, value, { addon, hint, ok } = {}) => `<div style="display:grid;gap:6px">
  <label style="font-size:14px;font-weight:600">${label}</label>
  <div style="display:flex;align-items:center;gap:10px;height:48px;padding:0 14px;border-radius:12px;border:1px solid ${ok ? "var(--k-border-primary)" : "var(--k-border-secondary)"};background:var(--k-bg-elevated)">
    <span dir="ltr" style="flex:1;text-align:right;font-size:18px;font-weight:600;letter-spacing:.5px">${value}</span>${addon ?? ""}</div>
  ${hint ? `<small style="font-size:13px;color:var(--k-text-tertiary)">${hint}</small>` : ""}</div>`;

export const figures = [
  compare(phone(screen("ltr"), { dir: "ltr" }), phone(screen("rtl")), { badLabel: "بدون Locale فارسی", goodLabel: "Locale(\"fa\")" }),
  frame(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center">
    ${phone(calendar())}
    <div style="display:grid;gap:16px;font-size:17px;line-height:1.9">
      <div style="display:flex;gap:10px"><span style="color:var(--k-text-brand)">${icon("calendar", 22)}</span>هفته از شنبه شروع می‌شود</div>
      <div style="display:flex;gap:10px"><span style="color:${RED}">${icon("sun", 22)}</span>جمعه‌ها و تعطیلات رسمی قرمزند</div>
      <div style="display:flex;gap:10px"><span style="color:var(--k-text-brand)">${icon("code", 22)}</span><span>خروجی یک <span class="fx-mono">DateTime</span> میلادی است</span></div>
    </div></div>`, { label: "showJalaliDatePicker" }),
  frame(`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
    ${fField("کد ملی", "۰۰۱۳۵۴۲۴۱۹", { ok: true, addon: `<span style="color:var(--k-text-success)">${icon("check", 20)}</span>` })}
    ${fField("شماره موبایل", "۰۹۳۵ ۱۲۳ ۴۵۶۷", { ok: true, addon: `<small style="font-size:13px;color:var(--k-text-tertiary)">ایرانسل</small>` })}
    ${fField("مبلغ", "۱٬۲۵۰٬۰۰۰", { ok: true, addon: `<small style="font-size:13px;color:var(--k-text-tertiary)">تومان</small>`, hint: "یک میلیون و دویست و پنجاه هزار تومان" })}
  </div>`, { label: "NationalIdField · MobileField · PriceField" }),
];
