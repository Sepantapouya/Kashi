import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import rtlPlugin from "stylis-plugin-rtl";
import { prefixer } from "stylis";
import { Button } from "@mui/material";

const cacheRtl = createCache({ key: "muirtl", stylisPlugins: [prefixer, rtlPlugin] });

const theme = createTheme({
  direction: "rtl",
  palette: { mode: "dark", primary: { main: "#2563eb" } },
  shape: { borderRadius: 12 },
  typography: { fontFamily: "Vazirmatn" },
});

export function Root() {
  return (
    <CacheProvider value={cacheRtl}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Button variant="contained">شروع</Button>
      </ThemeProvider>
    </CacheProvider>
  );
}
