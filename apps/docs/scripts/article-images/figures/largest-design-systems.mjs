import { bars } from "../kit.mjs";

const row = (label, a, b, max) => {
  const bar = (v, text, color) => `<div style="display:flex;align-items:center;gap:12px"><i style="display:block;height:20px;border-radius:6px;background:${color};width:${Math.max((v / max) * 440, 4)}px"></i><b style="font-size:18px">${text}</b></div>`;
  return `<div style="display:grid;grid-template-columns:190px 1fr;align-items:center;gap:20px;padding:20px 26px;border:1px solid var(--k-border-secondary);border-radius:18px;background:var(--k-bg-primary)">
    <b style="font-size:19px">${label}</b><div style="display:grid;gap:10px">${bar(a[0], a[1], "#0b8077")}${bar(b[0], b[1], "#c2410c")}</div></div>`;
};
const key = (color, text) => `<span style="display:inline-flex;align-items:center;gap:8px;font-size:17px;font-weight:700"><i style="width:16px;height:16px;border-radius:5px;background:${color}"></i>${text}</span>`;

export const figures = [
  bars([
    { label: "Ant Design", value: 100.6, display: "۱۰۱", color: "#0b8077" },
    { label: "MUI", value: 99.5, display: "۱۰۰", color: "#0b8077" },
    { label: "Fluent", value: 20.5, display: "۲۰", color: "#2740ed" },
    { label: "Spectrum", value: 16.1, display: "۱۶", color: "#2740ed" },
    { label: "Carbon", value: 9.7, display: "۱۰", color: "#2740ed" },
    { label: "USWDS", value: 7.3, display: "۷", color: "#2740ed" },
  ], { unit: " هزار" }),
  `<div style="display:grid;gap:14px"><div style="display:flex;gap:28px">${key("#0b8077", "کاشی")}${key("#c2410c", "Farsi UI")}</div>
    ${row("کامپوننت مستند", [109, "۱۰۹"], [79, "۷۹"], 109)}
    ${row("بلوک آماده", [0, "ندارد"], [495, "حدود ۵۰۰"], 495)}
    ${row("ستارهٔ GitHub", [76, "۷۶"], [242, "۲۴۲"], 242)}
  </div>`,
];
