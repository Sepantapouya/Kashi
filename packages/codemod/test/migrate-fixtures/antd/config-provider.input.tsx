import { ConfigProvider, App as AntApp, theme } from "antd";
import faIR from "antd/locale/fa_IR";
import { Button } from "antd";

export function Root() {
  return (
    <ConfigProvider direction="rtl" locale={faIR} theme={{ algorithm: theme.darkAlgorithm, token: { colorPrimary: "#16a34a", borderRadius: 4, fontFamily: "Vazirmatn" } }}>
      <AntApp>
        <Button type="primary">شروع</Button>
      </AntApp>
    </ConfigProvider>
  );
}
