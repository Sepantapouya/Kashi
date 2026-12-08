import { Button, KashiProvider } from "@kashi-ui/react";
import { createTheme } from "@kashi-ui/tokens";
import "@kashi-ui/css";

export function Root() {
  return (
    <KashiProvider>
      <style>{createTheme({ brand: "#16a34a", radius: 0.67, fontFamily: "Vazirmatn" })}</style>
      <Button variant="primary">شروع</Button>
    </KashiProvider>
  );
}
