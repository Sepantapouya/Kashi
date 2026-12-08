import { useState } from "react";
import { Modal, Drawer, Tooltip, Popover, Dropdown, Button } from "antd";

export function Overlays() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState(false);
  return (
    <>
      <Modal title="حذف" open={open} onOk={() => setOpen(false)} onCancel={() => setOpen(false)} okText="حذف کن" cancelText="نه" okButtonProps={{ danger: true }}>
        مطمئنید؟
      </Modal>
      <Modal title="اطلاعات" open={open} footer={null} onCancel={() => setOpen(false)} width={800}>
        جزئیات
      </Modal>
      <Drawer title="فیلترها" placement="left" open={side} onClose={() => setSide(false)}>
        محتوا
      </Drawer>
      <Tooltip title="کپی" placement="top">
        <Button>کپی</Button>
      </Tooltip>
      <Popover content="توضیح بیشتر" title="راهنما">
        <Button>؟</Button>
      </Popover>
      <Dropdown menu={{ items: [{ key: "edit", label: "ویرایش" }, { type: "divider" }, { key: "del", label: "حذف", danger: true }], onClick: ({ key }) => console.log(key) }}>
        <Button>عملیات</Button>
      </Dropdown>
    </>
  );
}
