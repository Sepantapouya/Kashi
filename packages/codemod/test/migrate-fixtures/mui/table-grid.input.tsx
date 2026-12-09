import { Table, TableHead, TableBody, TableRow, TableCell, TableContainer } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";

type Row = { id: string; name: string; total: number };
const rows: Row[] = [{ id: "a", name: "سارا", total: 3 }];

const columns: GridColDef<Row>[] = [
  { field: "name", headerName: "نام", flex: 1 },
  { field: "total", headerName: "جمع", type: "number", sortable: false },
];

export function Tables() {
  return (
    <>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>نام</TableCell>
              <TableCell align="right">جمع</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.name}</TableCell>
                <TableCell align="right">{r.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <DataGrid rows={rows} columns={columns} checkboxSelection density="compact" />
    </>
  );
}
