import Button from "@mui/material/Button";
import { Button as KashiButton } from "@kashi-ui/react";

export function Actions({ busy, onSave }: { busy: boolean; onSave: () => void }) {
  return (
    <>
      <KashiButton onClick={onSave} variant="primary">ذخیره</KashiButton>
      <KashiButton size="lg" block variant="outline">بیشتر</KashiButton>
      <KashiButton href="/delete" variant="danger-secondary">حذف</KashiButton>
      <KashiButton disabled variant="tertiary">غیرفعال</KashiButton>
      <KashiButton loading={busy} variant="primary">ارسال</KashiButton>
      <KashiButton aria-label="بستن" size="sm" onClick={onSave} iconOnly variant="tertiary">×</KashiButton>
      {/* TODO(kashi-migrate): <Button> تبدیل نشد: color="warning": کاشی برای دکمه فقط برند، خنثی و خطر دارد */}
      <Button component="span" variant="contained" color="warning">هشدار</Button>
    </>
  );
}
