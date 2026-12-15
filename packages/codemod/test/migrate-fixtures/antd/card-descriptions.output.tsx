import { Button, DescriptionList, CardTitle, CardHeader, CardBody, Card } from "@kashi-ui/react";

export function Profile() {
  return (
    <Card padding="sm">
      <CardHeader actions={<Button variant="link">ویرایش</Button>}><CardTitle>پروفایل</CardTitle></CardHeader>
      <CardBody>
        <DescriptionList columns={1} items={[{ label: "نام", value: "سارا" }, { label: "شهر", value: "تهران" }]} />
        <div style={{ display: "inline-flex", gap: "var(--k-space-2)", alignItems: "center" }}>
          <Button variant="secondary">یک</Button>
          <Button variant="secondary">دو</Button>
        </div>
      </CardBody>
    </Card>
  );
}
