import { useState } from "react";
import { Popover } from "antd";
import { Button, Dialog, Drawer, Tooltip, MenuItem, MenuSeparator, DropdownMenu } from "@kashi-ui/react";

export function Overlays() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState(false);
  return (
    <>
      <Dialog title="حذف" open={open} onOpenChange={(open) => { if (!open) setOpen(false); }} footer={<><Button onClick={() => setOpen(false)}>نه</Button><Button variant="danger" onClick={() => setOpen(false)}>حذف کن</Button></>}>
        مطمئنید؟
      </Dialog>
      <Dialog title="اطلاعات" open={open} onOpenChange={(open) => { if (!open) setOpen(false); }} size="lg">
        جزئیات
      </Dialog>
      <Drawer title="فیلترها" side="start" open={side} onOpenChange={(open) => { if (!open) setSide(false); }}>
        محتوا
      </Drawer>
      <Tooltip content="کپی">
        <Button variant="secondary">کپی</Button>
      </Tooltip>
      {/* TODO(kashi-migrate): <Popover> تبدیل نشد: Popover در antd پیش‌فرض با hover باز می‌شود؛ Popover کاشی با کلیک */}
      <Popover content="توضیح بیشتر" title="راهنما">
        <Button variant="secondary">؟</Button>
      </Popover>
      <DropdownMenu trigger={<Button variant="secondary">عملیات</Button>}>
        <MenuItem key="edit" onSelect={() => console.log("edit")}>ویرایش</MenuItem>
        <MenuSeparator />
        <MenuItem key="del" onSelect={() => console.log("del")} tone="danger">حذف</MenuItem>
      </DropdownMenu>
    </>
  );
}
