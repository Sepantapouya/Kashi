import { Badge, DescriptionList } from "@kashi-ui/react";

export function Order({ order }: { order: { id: string; total: string } }) {
  return (
    <DescriptionList title="سفارش" variant="bordered" columns={2} size="sm" layout="vertical" extra={<a href="/orders">همه</a>} items={[{ label: "شماره", value: order.id }, { label: "وضعیت", value: <Badge tone="success">پرداخت‌شده</Badge> }, { label: "مبلغ", value: order.total, span: 2 }, { label: "یادداشت" }]} />
  );
}

export function Items() {
  return <DescriptionList columns={3} items={[{ key: "a", label: "نام", value: "عطیه عبائیان" }, { key: "b", label: "نشانی", value: "تهران", span: "full" }]} />;
}
