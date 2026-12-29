import { frame, tiles } from "../kit.mjs";

const W = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];
const fa = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const box = (d, w, last) => `<div style="display:grid;gap:12px;justify-items:center"><span style="display:grid;place-items:center;width:62px;height:72px;border-radius:14px;font-size:30px;font-weight:800;border:1px solid ${last ? "var(--k-border-brand)" : "var(--k-border-secondary)"};background:${last ? "var(--k-bg-brand-subtle)" : "var(--k-bg-secondary)"};color:${last ? "var(--k-text-brand)" : "inherit"}">${fa(d)}</span><small style="font-size:16px;color:${last ? "var(--k-text-brand)" : "var(--k-text-tertiary)"}">${last ? "کنترل" : `× ${fa(w)}`}</small></div>`;

export const figures = [
  frame(`<div dir="ltr" style="display:flex;justify-content:center;gap:10px;padding:32px 20px">${[..."10101234565"].map((d, i) => box(d, W[i], i === 10)).join("")}</div>`),
  tiles([
    { icon: "user", big: "۱۰ رقم", title: "کد ملی", text: "اشخاص حقیقی" },
    { icon: "building", big: "۱۱ رقم", title: "شناسهٔ ملی", text: "شرکت‌ها و مؤسسه‌ها" },
    { icon: "file", big: "۱۲ رقم", title: "کد اقتصادی قدیمی", text: "روی فاکتورهای قدیمی" },
  ]),
];
