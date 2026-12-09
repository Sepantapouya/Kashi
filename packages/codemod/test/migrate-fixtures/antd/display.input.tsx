import { Tag, Avatar, Badge, Skeleton, Progress, Spin, Alert, Empty, Result, Divider, Typography } from "antd";

const { Title, Text } = Typography;

export function Display({ loading }: { loading: boolean }) {
  return (
    <>
      <Title level={3}>گزارش</Title>
      <Text type="secondary">به‌روز شده</Text>
      <Tag color="blue">جدید</Tag>
      <Tag closable onClose={() => console.log("x")}>فیلتر</Tag>
      <Avatar src="/a.png" size="large" alt="سارا" />
      <Badge count={5}>
        <span>پیام‌ها</span>
      </Badge>
      {loading ? <Skeleton active paragraph={{ rows: 3 }} /> : null}
      <Progress percent={70} status="exception" />
      <Progress type="circle" percent={30} />
      <Spin />
      <Alert type="warning" message="توجه" description="اشتراک رو به پایان است" showIcon closable />
      <Empty description="داده‌ای نیست" />
      <Result status="success" title="پرداخت شد" subTitle="کد پیگیری ۱۲۳" />
      <Divider>یا</Divider>
    </>
  );
}
