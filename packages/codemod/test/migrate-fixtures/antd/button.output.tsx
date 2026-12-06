import { Button } from "antd";
import { Button as KashiButton } from "@kashi-ui/react";

export function Actions({ busy, onSave }: { busy: boolean; onSave: () => void }) {
  return (
    <>
      <KashiButton onClick={onSave} loading={busy} variant="primary">ذخیره</KashiButton>
      <KashiButton variant="secondary">انصراف</KashiButton>
      <KashiButton size="lg" block variant="secondary">افزودن</KashiButton>
      <KashiButton href="/help" variant="link">راهنما</KashiButton>
      <KashiButton size="sm" variant="tertiary">بیشتر</KashiButton>
      <KashiButton variant="danger">حذف</KashiButton>
      <KashiButton shape="pill" aria-label="بستن" variant="secondary">×</KashiButton>
      {/* TODO(kashi-migrate): <Button> تبدیل نشد: ghost (دکمهٔ شفاف روی زمینهٔ رنگی) معادل ندارد */}
      <Button type="primary" ghost>شفاف</Button>
    </>
  );
}
