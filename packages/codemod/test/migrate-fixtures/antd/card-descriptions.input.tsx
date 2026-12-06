import { Card, Descriptions, Button, Space } from "antd";

export function Profile() {
  return (
    <Card title="پروفایل" extra={<Button type="link">ویرایش</Button>} size="small">
      <Descriptions column={1}>
        <Descriptions.Item label="نام">سارا</Descriptions.Item>
        <Descriptions.Item label="شهر">تهران</Descriptions.Item>
      </Descriptions>
      <Space>
        <Button>یک</Button>
        <Button>دو</Button>
      </Space>
    </Card>
  );
}
