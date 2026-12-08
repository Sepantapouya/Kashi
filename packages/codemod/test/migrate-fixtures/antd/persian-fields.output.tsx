import { Form } from "antd";
import { Input } from "@kashi-ui/react";

export function Identity() {
  // TODO(kashi-migrate): <Form> معادل خودکار ندارد. فرم antd (Form و Form.Item با name و rules) state خودش را دارد. در کاشی: useForm({ initialValues, rules }) و برای هر فیلد {...form.field("name")}؛ برچسب و پیام خطا روی خود فیلد (label و error) است. قواعد آماده: rules.required، rules.nationalId، rules.mobile، … تا فرم کامل منتقل نشده، فیلدهای داخلش (Input، Select، Checkbox، Switch، Radio) کاشی شده‌اند و با Form.Item کار می‌کنند.
  return (
    <Form layout="vertical">
      {/* TODO(kashi-migrate): <Form.Item> معادل خودکار ندارد. همان راهنمای Form. */}
      <Form.Item label="کد ملی" name="nationalId" rules={[{ pattern: /^\d{10}$/, message: "کد ملی ۱۰ رقم است" }]}>
        <Input />
      </Form.Item>
      {/* TODO(kashi-migrate): <Form.Item> معادل خودکار ندارد. همان راهنمای Form. */}
      <Form.Item label="موبایل" name="mobile" rules={[{ pattern: /^09\d{9}$/ }]}>
        <Input />
      </Form.Item>
    </Form>
  );
}
