import { Table } from "antd";
import type { TableColumnsType } from "antd";

interface Order {
  key: string;
  title: string;
  amount: number;
}

const data: Order[] = [{ key: "1", title: "اشتراک", amount: 100 }];

export function Orders() {
  const columns: TableColumnsType<Order> = [
    { title: "عنوان", dataIndex: "title" },
    { title: "مبلغ", dataIndex: "amount", align: "right", sorter: (a, b) => a.amount - b.amount, render: (v: number, row) => `${row.title}: ${v}` },
  ];
  return <Table columns={columns} dataSource={data} pagination={false} />;
}
