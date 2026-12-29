import { frame, compare, icon } from "../kit.mjs";

const cell = (t, s = "") => `<span style="padding:12px 16px;border-inline-start:1px solid var(--k-border-secondary);border-top:1px solid var(--k-border-secondary);${s}">${t}</span>`;
const n = (t) => `<bdi dir="ltr" style="font-family:var(--k-font-mono)">${t}</bdi>`;
const head = "background:var(--k-bg-secondary);color:var(--k-text-tertiary);text-align:center;padding:8px";
const rows = [["نام", "موبایل", "مبلغ (تومان)", "تاریخ"], ["زهرا کریمی", "09123456789", "1250000", "1405/01/01"], ["علی مرادی", "09351112233", "480000", "1405/01/02"], ["سارا احمدی", "09017654321", "2300000", "1405/01/05"]];
const sheet = `<div style="display:grid;grid-template-columns:52px 1.2fr 1.3fr 1.2fr 1.1fr;font-size:17px">
  ${cell("", head)}${["A", "B", "C", "D"].map((c) => cell(c, head)).join("")}
  ${rows.map((r, i) => cell(["۱", "۲", "۳", "۴"][i], head) + r.map((c, j) => cell(i && j ? n(c) : i ? c : `<b>${c}</b>`)).join("")).join("")}</div>
  <div style="padding:12px 18px;border-top:1px solid var(--k-border-secondary);font-size:15px;color:var(--k-text-brand);display:flex;gap:8px;align-items:center">${icon("table", 18)}<b>سفارش‌ها</b></div>`;
const mini = (name, phone, dir) => `<div dir="${dir}" style="display:grid;gap:10px;font-size:18px"><div style="display:flex;justify-content:space-between"><b>نام</b><b>موبایل</b></div><div style="display:flex;justify-content:space-between"><span>${name}</span>${n(phone)}</div></div>`;

export const figures = [
  frame(sheet),
  compare(mini("زهرا کریمی", "9123456789", "ltr"), mini("زهرا کریمی", "09123456789", "rtl"), { badLabel: "CSV", goodLabel: "xlsx" }),
];
