import { Badge, Alert } from "antd";
import { Badge as KashiBadge, Avatar, Skeleton, Progress, Spinner, EmptyState, Divider } from "@kashi-ui/react";

export function Display({ loading }: { loading: boolean }) {
  return (
    <>
      <h3>گزارش</h3>
      <span style={{ color: "var(--k-text-secondary)" }}>به‌روز شده</span>
      <KashiBadge tone="info">جدید</KashiBadge>
      <KashiBadge onRemove={() => console.log("x")}>فیلتر</KashiBadge>
      <Avatar src="/a.png" size="md" name="سارا" />
      {/* TODO(kashi-migrate): <Badge> معادل خودکار ندارد. Badge در antd عدد روی عنصر است؛ Badge کاشی برچسب مستقل است. Avatar کاشی status دارد؛ برای شمارش Badge را کنار آیکون بگذارید. */}
      <Badge count={5}>
        <span>پیام‌ها</span>
      </Badge>
      {loading ? <Skeleton lines={4} /> : null}
      <Progress value={70} tone="error" showValue />
      <Progress variant="circular" value={30} showValue />
      <Spinner />
      {/* TODO(kashi-migrate): <Alert> تبدیل نشد: Alert بستنی بدون onClose (antd خودش پنهانش می‌کرد) */}
      <Alert type="warning" message="توجه" description="اشتراک رو به پایان است" showIcon closable />
      <EmptyState description="داده‌ای نیست" />
      <EmptyState preset="done" title="پرداخت شد" description="کد پیگیری ۱۲۳" size="lg" />
      <Divider label="یا" />
    </>
  );
}
