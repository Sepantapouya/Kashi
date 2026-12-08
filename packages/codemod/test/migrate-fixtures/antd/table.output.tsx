import { type Column, DataTable } from "@kashi-ui/react";

type Order = {
  key: string;
  title: string;
  amount: number;
};

const data: Order[] = [{ key: "1", title: "اشتراک", amount: 100 }];

export function Orders() {
  const columns: Column<Order>[] = [
    { key: "title", header: "عنوان" },
    { key: "amount", header: "مبلغ", align: "end", sortable: true, sortValue: (row) => row.amount, render: (row) => { const v = row.amount; return `${row.title}: ${v}`; } },
  ];
  // TODO(kashi-migrate): caption جدول را با عنوان واقعی عوض کنید (برای صفحه‌خوان)
  return <DataTable columns={columns} rows={data} getRowId={(row) => String(row.key)} caption="جدول" hideCaption />;
}
