import { Form, Upload, Menu, Row, Col } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { Input, Button } from "@kashi-ui/react";

export function Legacy() {
  // TODO(kashi-migrate): Form.useForm (antd) خودکار تبدیل نشد. فرم antd (Form و Form.Item با name و rules) state خودش را دارد. در کاشی: useForm({ initialValues, rules }) و برای هر فیلد {...form.field("name")}؛ برچسب و پیام خطا روی خود فیلد (label و error) است. قواعد آماده: rules.required، rules.nationalId، rules.mobile، … تا فرم کامل منتقل نشده، فیلدهای داخلش (Input، Select، Checkbox، Switch، Radio) کاشی شده‌اند و با Form.Item کار می‌کنند.
  const [form] = Form.useForm();
  // TODO(kashi-migrate): <Row> معادل خودکار ندارد. چیدمان را با CSS grid بنویسید: style={{ display: "grid", gridTemplateColumns: "repeat(24, 1fr)", gap }}.
  return (
    <Row gutter={16} className="ant-row-rtl">
      {/* TODO(kashi-migrate): <Col> معادل خودکار ندارد. همان راهنمای Row. */}
      <Col span={12}>
        {/* TODO(kashi-migrate): <Form> معادل خودکار ندارد. فرم antd (Form و Form.Item با name و rules) state خودش را دارد. در کاشی: useForm({ initialValues, rules }) و برای هر فیلد {...form.field("name")}؛ برچسب و پیام خطا روی خود فیلد (label و error) است. قواعد آماده: rules.required، rules.nationalId، rules.mobile، … تا فرم کامل منتقل نشده، فیلدهای داخلش (Input، Select، Checkbox، Switch، Radio) کاشی شده‌اند و با Form.Item کار می‌کنند. */}
        <Form form={form} onFinish={(v) => console.log(v)}>
          {/* TODO(kashi-migrate): <Form.Item> معادل خودکار ندارد. همان راهنمای Form. */}
          <Form.Item name="title" label="عنوان" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          {/* TODO(kashi-migrate): <Upload> معادل خودکار ندارد. FileUpload کاشی: accept، multiple، maxSize، maxFiles و uploader={(file, onProgress) => Promise}؛ برای فرم معمولی name بدهید. action و customRequest را به uploader ببرید. */}
          <Upload>
            <Button variant="secondary" iconStart={<UploadOutlined />}>بارگذاری</Button>
          </Upload>
          <Button type="submit" variant="primary">ثبت</Button>
        </Form>
      </Col>
      {/* TODO(kashi-migrate): <Col> معادل خودکار ندارد. همان راهنمای Row. */}
      <Col span={12}>
        {/* TODO(kashi-migrate): <Menu> معادل خودکار ندارد. منوی ناوبری: SideNav یا Navbar کاشی؛ منوی کشویی: DropdownMenu. */}
        <Menu items={[{ key: "a", label: "الف" }]} />
      </Col>
    </Row>
  );
}
