// نمونه‌های آمادهٔ زمین بازی مهاجرت
export type Lib = "mui" | "antd";
export interface Sample { id: string; label: string; code: string }

export const SAMPLES: Record<Lib, Sample[]> = {
  mui: [
    {
      id: "form",
      label: "فرم ثبت‌نام",
      code: `import { useState } from "react";
import { Button, TextField, Checkbox, FormControlLabel, Stack, Alert } from "@mui/material";

export function SignupForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  return (
    <Stack spacing={2}>
      <Alert severity="info">اطلاعات را کامل وارد کنید.</Alert>
      <TextField label="نام" value={name} onChange={(e) => setName(e.target.value)} required helperText="همان نام روی کارت ملی" />
      <TextField label="موبایل" inputProps={{ inputMode: "tel" }} />
      <FormControlLabel control={<Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} />} label="قوانین را می‌پذیرم" />
      <Button variant="contained" disabled={!agree} onClick={() => onSubmit(name)}>
        ثبت‌نام
      </Button>
    </Stack>
  );
}
`,
    },
    {
      id: "dialog",
      label: "دیالوگ و تب",
      code: `import { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import { Tabs, Tab, Chip } from "@mui/material";

export function Settings() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("profile");
  return (
    <>
      <Button variant="outlined" color="error" onClick={() => setOpen(true)}>حذف حساب</Button>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="تنظیمات">
        <Tab value="profile" label="پروفایل" />
        <Tab value="security" label="امنیت" />
      </Tabs>
      <Chip label="فعال" color="success" size="small" />
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>حساب حذف شود؟</DialogTitle>
        <DialogContent>این کار برگشت ندارد.</DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>انصراف</Button>
          <Button color="error" variant="contained">حذف</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
`,
    },
    {
      id: "theme",
      label: "تم و راست‌به‌چپ",
      code: `import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const theme = createTheme({
  direction: "rtl",
  palette: { primary: { main: "#0d9488" } },
  shape: { borderRadius: 10 },
});

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
`,
    },
  ],
  antd: [
    {
      id: "form",
      label: "فرم و انتخاب",
      code: `import { useState } from "react";
import { Button, Input, Select, Switch, Space, message } from "antd";

export function ProfileForm() {
  const [city, setCity] = useState<string>();
  const [news, setNews] = useState(true);
  return (
    <Space direction="vertical" size="middle">
      <Input placeholder="نام و نام خانوادگی" allowClear />
      <Select
        placeholder="شهر"
        value={city}
        onChange={setCity}
        options={[
          { value: "thr", label: "تهران" },
          { value: "isf", label: "اصفهان" },
        ]}
      />
      <Switch checked={news} onChange={setNews} />
      <Button type="primary" onClick={() => message.success("ذخیره شد")}>
        ذخیره
      </Button>
    </Space>
  );
}
`,
    },
    {
      id: "table",
      label: "جدول",
      code: `import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";

type Order = { id: number; customer: string; status: "paid" | "pending" };

const columns: ColumnsType<Order> = [
  { title: "مشتری", dataIndex: "customer", key: "customer" },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    render: (status) => <Tag color={status === "paid" ? "green" : "orange"}>{status === "paid" ? "پرداخت‌شده" : "در انتظار"}</Tag>,
  },
];

export function Orders({ data }: { data: Order[] }) {
  return <Table rowKey="id" columns={columns} dataSource={data} pagination={false} />;
}
`,
    },
    {
      id: "provider",
      label: "ConfigProvider فارسی",
      code: `import { ConfigProvider, DatePicker, Button } from "antd";
import fa_IR from "antd/locale/fa_IR";

export function App() {
  return (
    <ConfigProvider direction="rtl" locale={fa_IR} theme={{ token: { colorPrimary: "#0d9488", borderRadius: 8 } }}>
      <DatePicker placeholder="تاریخ تحویل" />
      <Button type="primary">ثبت</Button>
    </ConfigProvider>
  );
}
`,
    },
  ],
};
