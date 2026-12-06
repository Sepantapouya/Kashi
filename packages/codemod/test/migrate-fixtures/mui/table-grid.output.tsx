import { type Column, DataTable } from "@kashi-ui/react";

type Row = { id: string; name: string; total: number };
const rows: Row[] = [{ id: "a", name: "سارا", total: 3 }];

const columns: Column<Row>[] = [
  { key: "name", header: "نام" },
  { key: "total", header: "جمع", numeric: true, sortable: false },
];

export function Tables() {
  return (
    <>
      <div className="k-table-wrap">
        <table className="k-table k-table--compact">
          <thead>
            <tr>
              <th>نام</th>
              <th style={{ textAlign: "right" }}>جمع</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td style={{ textAlign: "right" }}>{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* TODO(kashi-migrate): DataGrid صفحه‌بندی داخلی داشت؛ DataTable همهٔ ردیف‌ها را نشان می‌دهد؛ در صورت نیاز Pagination کاشی را اضافه کنید یا virtual بدهید */}
      {/* TODO(kashi-migrate): caption جدول را با عنوان واقعی عوض کنید (برای صفحه‌خوان) */}
      <DataTable rows={rows} columns={columns} selectable compact getRowId={(row) => String(row.id)} caption="جدول" hideCaption />
    </>
  );
}
