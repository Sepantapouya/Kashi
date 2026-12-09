import { Form, Input, Button, Upload, Menu, Row, Col } from "antd";
import { UploadOutlined } from "@ant-design/icons";

export function Legacy() {
  const [form] = Form.useForm();
  return (
    <Row gutter={16} className="ant-row-rtl">
      <Col span={12}>
        <Form form={form} onFinish={(v) => console.log(v)}>
          <Form.Item name="title" label="عنوان" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Upload>
            <Button icon={<UploadOutlined />}>بارگذاری</Button>
          </Upload>
          <Button htmlType="submit" type="primary">ثبت</Button>
        </Form>
      </Col>
      <Col span={12}>
        <Menu items={[{ key: "a", label: "الف" }]} />
      </Col>
    </Row>
  );
}
