import { message, notification, Button } from "antd";

export function Save() {
  const onSave = () => {
    message.success("ذخیره شد");
    message.error({ content: "خطا", duration: 5 });
    notification.info({ message: "به‌روزرسانی", description: "نسخهٔ تازه آمد" });
  };
  return <Button onClick={onSave}>ذخیره</Button>;
}
