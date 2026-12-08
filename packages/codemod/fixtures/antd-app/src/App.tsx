import { useState } from "react";
import { Button, Modal, Tabs, Alert, Card, message } from "antd";
import { UsersTable } from "./UsersTable";
import { ProfileForm } from "./ProfileForm";

export function App() {
  const [open, setOpen] = useState(false);
  return (
    <Card title="پنل کاربران">
      <Alert type="info" message="نسخهٔ آزمایشی" showIcon />
      <Tabs
        items={[
          { key: "users", label: "کاربران", children: <UsersTable /> },
          { key: "profile", label: "پروفایل", children: <ProfileForm /> },
        ]}
      />
      <Button type="primary" onClick={() => setOpen(true)}>
        ذخیره
      </Button>
      <Modal
        title="ذخیرهٔ تغییرات"
        open={open}
        onOk={() => {
          message.success("ذخیره شد");
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      >
        تغییرات ذخیره شوند؟
      </Modal>
    </Card>
  );
}
