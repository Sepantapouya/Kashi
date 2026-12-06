import { useState } from "react";
import { styled } from "@mui/material/styles";
import { makeStyles } from "@mui/styles";
import { Snackbar, Menu, MenuItem, Grid } from "@mui/material";
import { Button } from "@kashi-ui/react";

// TODO(kashi-migrate): styled (@mui/material/styles) خودکار تبدیل نشد. styled() را به CSS (فایل .css یا CSS Modules) با توکن‌های --k-* ببرید؛ کامپوننت پایه را با معادل کاشی عوض کنید.
const Title = styled("h2")(({ theme }) => ({ color: theme.palette.primary.main }));
// TODO(kashi-migrate): makeStyles (@mui/styles) خودکار تبدیل نشد. JSS (@mui/styles) را به CSS با توکن‌های --k-* ببرید.
const useStyles = makeStyles({ root: { padding: 8 } });

export function Legacy() {
  const classes = useStyles();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div className={`${classes.root} MuiBox-root`}>
      <Title>قدیمی</Title>
      {/* TODO(kashi-migrate): <Snackbar> معادل خودکار ندارد. اعلان موقت در کاشی دستوری است: یک بار <Toaster /> در ریشه و هر جا لازم است toast({ title, tone }) را صدا بزنید؛ state باز و بسته لازم نیست. */}
      <Snackbar open message="ذخیره شد" autoHideDuration={3000} />
      <Button onClick={(e) => setAnchor(e.currentTarget)} variant="tertiary">منو</Button>
      {/* TODO(kashi-migrate): <Menu> معادل خودکار ندارد. منوی کاشی DropdownMenu است با trigger={<Button>…</Button>} و MenuItem با onSelect؛ anchorEl و state باز بودن لازم نیست. */}
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => setAnchor(null)}>خروج</MenuItem>
      </Menu>
      {/* TODO(kashi-migrate): <Grid> معادل خودکار ندارد. Grid را با CSS grid بنویسید: style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: "var(--k-space-4)" }}. */}
      <Grid container spacing={2}>
        {/* TODO(kashi-migrate): <Grid> معادل خودکار ندارد. Grid را با CSS grid بنویسید: style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: "var(--k-space-4)" }}. */}
        <Grid item xs={6}>نیمه</Grid>
      </Grid>
    </div>
  );
}
