import { Button } from "antd";

export function Actions({ busy, onSave }: { busy: boolean; onSave: () => void }) {
  return (
    <>
      <Button type="primary" onClick={onSave} loading={busy}>ذخیره</Button>
      <Button>انصراف</Button>
      <Button type="dashed" size="large" block>افزودن</Button>
      <Button type="link" href="/help">راهنما</Button>
      <Button type="text" size="small">بیشتر</Button>
      <Button type="primary" danger>حذف</Button>
      <Button shape="circle" aria-label="بستن">×</Button>
      <Button type="primary" ghost>شفاف</Button>
    </>
  );
}
