import { Box } from "@mui/material";

export function Layout() {
  return (
    <div style={{ width: "100%", marginInline: "auto", maxWidth: "900px", paddingInline: "var(--k-space-6)" }}>
      <div style={{ padding: "var(--k-space-4)", marginTop: "var(--k-space-2)", backgroundColor: "var(--k-bg-elevated)", borderRadius: "8px", color: "var(--k-text-secondary)", width: "50%" }}>
        <h1 style={{ marginBottom: "0.35em" }}>عنوان</h1>
        <p style={{ fontSize: "var(--k-text-sm)", color: "var(--k-text-secondary)" }}>متن</p>
      </div>
      {/* TODO(kashi-migrate): sx: حالت «&:hover» در style درون‌خطی ممکن نیست؛ با className و CSS بنویسید: "&:hover": { opacity: 0.8 } */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--k-space-2)" }}>
        {/* TODO(kashi-migrate): <Box> تبدیل نشد: sx.display: مقدار واکنش‌گرا (breakpoint) را با media query در CSS بنویسید */}
        <Box component="span" sx={{ display: { xs: "none", md: "block" } }}>پاسخ‌گرا</Box>
      </div>
    </div>
  );
}
