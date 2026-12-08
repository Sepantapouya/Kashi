import { useState } from "react";
import { Tabs, Collapse, Steps, Pagination, Breadcrumb } from "antd";

export function Navigation() {
  const [tab, setTab] = useState("a");
  const [page, setPage] = useState(1);
  return (
    <>
      <Tabs activeKey={tab} onChange={setTab} items={[{ key: "a", label: "یک", children: "۱" }, { key: "b", label: "دو", children: "۲", disabled: true }]} />
      <Collapse accordion items={[{ key: "1", label: "پرسش", children: <p>پاسخ</p> }]} defaultActiveKey={["1"]} />
      <Steps current={1} items={[{ title: "ثبت" }, { title: "پرداخت", description: "درگاه" }, { title: "پایان" }]} />
      <Pagination current={page} total={95} pageSize={20} onChange={setPage} />
      <Breadcrumb items={[{ title: "خانه", href: "/" }, { title: "سفارش‌ها" }]} />
    </>
  );
}
