import { Button, CardTitle, CardHeader, CardBody, Card } from "@kashi-ui/react";

export function Profile() {
  return (
    <Card padding="sm">
      <CardHeader actions={<Button variant="link">ویرایش</Button>}><CardTitle>پروفایل</CardTitle></CardHeader>
      <CardBody>
        <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "var(--k-space-2) var(--k-space-4)", margin: 0 }}>
          <dt style={{ color: "var(--k-text-tertiary)" }}>نام</dt><dd style={{ margin: 0 }}>سارا</dd>
          <dt style={{ color: "var(--k-text-tertiary)" }}>شهر</dt><dd style={{ margin: 0 }}>تهران</dd>
        </dl>
        <div style={{ display: "inline-flex", gap: "var(--k-space-2)", alignItems: "center" }}>
          <Button variant="secondary">یک</Button>
          <Button variant="secondary">دو</Button>
        </div>
      </CardBody>
    </Card>
  );
}
