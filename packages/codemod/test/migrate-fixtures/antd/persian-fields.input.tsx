import { Form, Input } from "antd";

export function Identity() {
  return (
    <Form layout="vertical">
      <Form.Item label="کد ملی" name="nationalId" rules={[{ pattern: /^\d{10}$/, message: "کد ملی ۱۰ رقم است" }]}>
        <Input />
      </Form.Item>
      <Form.Item label="موبایل" name="mobile" rules={[{ pattern: /^09\d{9}$/ }]}>
        <Input />
      </Form.Item>
    </Form>
  );
}
