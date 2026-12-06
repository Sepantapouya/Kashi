import { toast, Button } from "@kashi-ui/react";

export function Save() {
  const onSave = () => {
    toast({ title: "ذخیره شد", tone: "success" });
    toast({ title: "خطا", duration: 5000, tone: "error" });
    toast({ title: "به‌روزرسانی", description: "نسخهٔ تازه آمد", tone: "info" });
  };
  return <Button onClick={onSave} variant="secondary">ذخیره</Button>;
}
