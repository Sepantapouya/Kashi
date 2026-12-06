import { createRoot } from "react-dom/client";
import { ConfigProvider } from "antd";
import fa_IR from "antd/locale/fa_IR";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <ConfigProvider direction="rtl" locale={fa_IR} theme={{ token: { colorPrimary: "#7c3aed", borderRadius: 8, fontFamily: "Vazirmatn, sans-serif" } }}>
    <App />
  </ConfigProvider>,
);
