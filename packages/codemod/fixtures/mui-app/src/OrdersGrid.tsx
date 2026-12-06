import { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import Pagination from "@mui/material/Pagination";

interface Order {
  id: number;
  title: string;
  amount: number;
}

const columns: GridColDef<Order>[] = [
  { field: "title", headerName: "عنوان", flex: 1 },
  { field: "amount", headerName: "مبلغ", type: "number", width: 140 },
];

const orders: Order[] = [
  { id: 1, title: "اشتراک سالانه", amount: 1200000 },
  { id: 2, title: "افزونه", amount: 350000 },
];

export function OrdersGrid() {
  const [page, setPage] = useState(1);
  return (
    <>
      <DataGrid rows={orders} columns={columns} hideFooter aria-label="سفارش‌ها" />
      <Pagination count={3} page={page} onChange={(_, p) => setPage(p)} />
    </>
  );
}
