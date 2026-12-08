import { useState } from "react";
import { Tab, TabPanel, TabList, Tabs, AccordionItem, Accordion, Stepper, Pagination, Breadcrumb } from "@kashi-ui/react";

export function Navigation() {
  const [tab, setTab] = useState("a");
  const [page, setPage] = useState(1);
  return (
    <>
      {/* TODO(kashi-migrate): aria-label فهرست زبانه‌ها را با نام واقعی عوض کنید */}
      <Tabs value={tab} onChange={setTab}>
        <TabList aria-label="زبانه‌ها">
          <Tab value="a">یک</Tab>
          <Tab value="b" disabled>دو</Tab>
        </TabList>
        <TabPanel value="a">۱</TabPanel>
        <TabPanel value="b">۲</TabPanel>
      </Tabs>
      <Accordion type="single" defaultValue={["1"]}>
        <AccordionItem value="1" title="پرسش"><p>پاسخ</p></AccordionItem>
      </Accordion>
      <Stepper current={1} steps={[{ title: "ثبت" }, { title: "پرداخت", description: "درگاه" }, { title: "پایان" }]} />
      <Pagination page={page} total={5} onChange={setPage} />
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "سفارش‌ها" }]} separator="slash" />
    </>
  );
}
