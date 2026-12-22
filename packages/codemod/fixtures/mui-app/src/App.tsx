import { useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { Alert, Tabs, Tab, Chip, Avatar, LinearProgress } from "@mui/material";
import { ProfileForm } from "./ProfileForm";
import { OrdersGrid } from "./OrdersGrid";

export function App() {
  const [tab, setTab] = useState("profile");
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ p: 3, maxWidth: 720, mx: "auto" }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar src="/me.png" alt="عطیه عبائیان" />
        <Typography variant="h5">عطیه عبائیان</Typography>
        <Chip label="مدیر" color="primary" size="small" />
      </Stack>
      <Alert severity="info" sx={{ mt: 2 }}>
        پروفایل شما ۸۰٪ کامل است.
      </Alert>
      <LinearProgress variant="determinate" value={80} />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="بخش‌های حساب">
        <Tab value="profile" label="پروفایل" />
        <Tab value="orders" label="سفارش‌ها" />
      </Tabs>
      {tab === "profile" ? <ProfileForm /> : <OrdersGrid />}
      <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
        حذف حساب
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs">
        <DialogTitle>حذف حساب</DialogTitle>
        <DialogContent>این کار برگشت‌پذیر نیست.</DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>انصراف</Button>
          <Button variant="contained" color="error" onClick={() => setOpen(false)}>
            حذف
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
