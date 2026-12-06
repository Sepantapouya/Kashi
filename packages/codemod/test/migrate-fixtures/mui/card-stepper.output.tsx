import { CardTitle, CardDescription, CardHeader, Breadcrumb, Stepper, CardBody, Button, CardFooter, Card } from "@kashi-ui/react";

export function Checkout() {
  return (
    <Card>
      <CardHeader><CardTitle>سفارش</CardTitle><CardDescription>سه مرحله</CardDescription></CardHeader>
      <CardBody>
        <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "سبد", href: "/cart" }, { label: "پرداخت" }]} />
        <Stepper current={1} steps={[{ title: "سبد" }, { title: "نشانی" }, { title: "پرداخت" }]} />
      </CardBody>
      <CardFooter>
        <Button variant="primary">ادامه</Button>
      </CardFooter>
    </Card>
  );
}
