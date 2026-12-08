import { createRoot } from "react-dom/client";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFnsJalali } from "@mui/x-date-pickers/AdapterDateFnsJalali";
import { App } from "./App";

const theme = createTheme({
  direction: "rtl",
  palette: { primary: { main: "#0d9488" } },
  shape: { borderRadius: 8 },
  typography: { fontFamily: "Vazirmatn, sans-serif" },
});

createRoot(document.getElementById("root")!).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <LocalizationProvider dateAdapter={AdapterDateFnsJalali}>
      <App />
    </LocalizationProvider>
  </ThemeProvider>,
);
