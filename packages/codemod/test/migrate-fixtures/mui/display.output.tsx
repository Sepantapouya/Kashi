import { useState } from "react";
import { Avatar } from "@mui/material";
import { Badge, Alert, Skeleton, Progress, Spinner, Pagination, Divider } from "@kashi-ui/react";

export function Display({ loading }: { loading: boolean }) {
  const [page, setPage] = useState(1);
  return (
    <>
      {/* TODO(kashi-migrate): <Avatar> تبدیل نشد: sx روی این کامپوننت جای معادلی در کاشی ندارد */}
      <Avatar alt="علی" src="/a.png" sx={{ width: 56, height: 56 }} />
      <Badge tone="success" variant="outline" onRemove={() => {}}>جدید</Badge>
      <Alert tone="error" tinted title="خطا">
        پرداخت ناموفق بود.
      </Alert>
      {loading ? <Skeleton width={40} height={40} circle /> : null}
      <Progress />
      <Spinner />
      <Pagination total={10} page={page} onChange={(page) => setPage(page)} />
      <Divider label="یا" />
      <a href="/help">راهنما</a>
    </>
  );
}
