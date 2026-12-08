import { useState } from "react";
import { Avatar, Chip, Alert, AlertTitle, Skeleton, LinearProgress, CircularProgress, Pagination, Divider, Link } from "@mui/material";

export function Display({ loading }: { loading: boolean }) {
  const [page, setPage] = useState(1);
  return (
    <>
      <Avatar alt="علی" src="/a.png" sx={{ width: 56, height: 56 }} />
      <Chip label="جدید" color="success" variant="outlined" onDelete={() => {}} />
      <Alert severity="error" variant="filled">
        <AlertTitle>خطا</AlertTitle>
        پرداخت ناموفق بود.
      </Alert>
      {loading ? <Skeleton variant="circular" width={40} height={40} /> : null}
      <LinearProgress />
      <CircularProgress size={24} />
      <Pagination count={10} page={page} onChange={(e, p) => setPage(p)} color="primary" />
      <Divider>یا</Divider>
      <Link href="/help" underline="hover">راهنما</Link>
    </>
  );
}
