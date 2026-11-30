import { frame, compare, field, btn, icon } from "../kit.mjs";

const fa = (d) => "۰۱۲۳۴۵۶۷۸۹"[d];
const box = (d) => `<span style="display:grid;place-items:center;width:74px;height:84px;border-radius:16px;font-size:38px;font-weight:800;background:var(--k-bg-elevated);border:1px solid var(--k-border-secondary)">${fa(d)}</span>`;
const rule = (ic, text) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:14px;background:var(--k-bg-elevated);border:1px solid var(--k-border-secondary);font-size:16px;line-height:1.8"><span style="color:var(--k-text-brand)">${icon(ic, 20)}</span>${text}</div>`;
const ph = (p) => `<div class="k-field"><label class="k-label" dir="ltr" style="text-align:left">${p}</label><div class="k-input"><input class="k-input__control" dir="ltr"></div></div>`;
const optional = (label, val) => `<div class="k-field"><label class="k-label">${label} <span style="color:var(--k-text-tertiary);font-weight:400">(اختیاری)</span></label><div class="k-input"><input class="k-input__control" value="${val}"></div></div>`;

export const figures = [
  frame(`<div dir="ltr" style="display:flex;justify-content:center;align-items:center;gap:8px">
      ${"11936".split("").map(box).join("")}
      <span style="font-size:40px;color:var(--k-text-quaternary);padding:0 6px">-</span>
      ${"53471".split("").map(box).join("")}
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">
      ${rule("close", "پنج رقم اول: بدون ۰ و ۲؛ رقم پنجم ۵ هم نیست")}
      ${rule("close", "پنج رقم دوم: بدون ۲")}
      ${rule("close", "چهار رقم اول همه یکسان نیستند")}
    </div>`, { label: "کد پستی ده‌رقمی" }),
  compare(
    frame(`${ph("Address line 1")}${ph("Address line 2")}<div class="fx-grid2">${ph("State / Province")}${ph("ZIP code")}</div>`),
    frame(`<div class="fx-grid2">${field("استان", "اصفهان")}${field("شهر", "کاشان")}</div>${field("نشانی", "خیابان امیرکبیر، کوچهٔ ۱۲")}<div class="fx-grid2">${field("پلاک", "۱۲")}${optional("واحد", "۳")}</div>${field("کد پستی", "۸۷۱۳۷-۱۴۵۶۸", { ltr: true })}`),
    { badLabel: "فرم نشانی خارجی", goodLabel: "فرم نشانی ایرانی" },
  ),
  frame(`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">${field("استان", "اصفهان")}${field("شهر", "کاشان", { hint: "فقط شهرهای استان اصفهان" })}${field("کد پستی", "۸۷۱۳۷-۱۴۵۶۸", { ltr: true, addon: `<span style="color:var(--k-text-success)">${icon("check", 18)}</span>` })}</div>
    ${field("نشانی", "خیابان امیرکبیر، کوچهٔ ۱۲")}
    <div style="display:grid;grid-template-columns:1fr 1fr 2fr;gap:16px;align-items:end">${field("پلاک", "۱۲")}${optional("واحد", "۳")}<div>${btn("ثبت نشانی", "primary", "check")}</div></div>
    <div style="display:flex;align-items:center;gap:10px;padding:16px 20px;border-radius:14px;background:color-mix(in srgb,var(--k-bg-brand) 12%,transparent);font-size:18px"><span style="color:var(--k-text-brand)">${icon("map-pin", 20)}</span>اصفهان، کاشان، خیابان امیرکبیر، کوچهٔ ۱۲، پلاک ۱۲، واحد ۳، کد پستی <bdi dir="ltr">۸۷۱۳۷-۱۴۵۶۸</bdi></div>`, { label: "نشانی تحویل" }),
];
