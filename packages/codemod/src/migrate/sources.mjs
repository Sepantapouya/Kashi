// کدام importها از MUI و Ant Design‌اند، و نام پیش‌فرض import تک‌کامپوننتی
export const MUI_SOURCES = /^@mui\/(material|lab|x-date-pickers|x-date-pickers-pro|x-data-grid|x-data-grid-pro|x-data-grid-premium|icons-material|system|styles|base)(\/|$)|^@material-ui\/(core|lab|pickers|icons)(\/|$)/;

export const muiMatch = {
  test: (s) => MUI_SOURCES.test(s),
  /** import Button from "@mui/material/Button" ← Button؛ "@mui/x-date-pickers/DatePicker" ← DatePicker */
  defaultName(source) {
    const m = /^@(?:mui|material-ui)\/[^/]+\/(.+)$/.exec(source);
    if (!m) return null;
    const last = m[1].split("/").filter((p) => !/^(index|node|legacy|modern|esm)$/.test(p)).at(-1);
    return /^[A-Z]/.test(last) ? last : null;
  },
};

export const ANTD_SOURCES = /^antd(\/|$)|^@ant-design\/(compatible|pro-components|pro-form|pro-table|pro-layout)(\/|$)/;
export const antdMatch = {
  test: (s) => ANTD_SOURCES.test(s),
  /** import Button from "antd/es/button" ← Button؛ "antd/lib/date-picker" ← DatePicker */
  defaultName(source) {
    const m = /^antd\/(?:es|lib)\/([a-z-]+)(?:\/|$)/.exec(source);
    if (!m) return null;
    return m[1].split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("").replace(/^Qrcode$/, "QRCode");
  },
};
