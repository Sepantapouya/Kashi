import { Button, KashiProvider } from "@kashi-ui/react";
import { createTheme } from "@kashi-ui/tokens";
import "@kashi-ui/css";

const theme = createTheme({ brand: "#2563eb", radius: 3, fontFamily: "Vazirmatn" });

export function Root() {
  return (
    <KashiProvider>
      <style>{theme}</style>
      <Button variant="primary">شروع</Button>
    </KashiProvider>
  );
}
