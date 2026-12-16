import { Descriptions, Tag } from "antd";

export function Order({ order }: { order: { id: string; total: string } }) {
  return (
    <Descriptions title="سفارش" bordered column={2} size="small" layout="vertical" extra={<a href="/orders">همه</a>}>
      <Descriptions.Item label="شماره">{order.id}</Descriptions.Item>
      <Descriptions.Item label="وضعیت"><Tag color="green">پرداخت‌شده</Tag></Descriptions.Item>
      <Descriptions.Item label="مبلغ" span={2}>{order.total}</Descriptions.Item>
      <Descriptions.Item label="یادداشت" />
    </Descriptions>
  );
}

export function Items() {
  return <Descriptions items={[{ key: "a", label: "نام", children: "عطیه عبائیان" }, { key: "b", label: "نشانی", children: "تهران", span: "filled" }]} />;
}
