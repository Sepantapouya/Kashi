import { useState } from "react";
import { Tabs, Tab } from "@mui/material";
import { Button, Tooltip, AccordionItem, Accordion } from "@kashi-ui/react";

export function Panels() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <Tooltip content="ذخیره در پیش‌نویس" placement="bottom">
        <Button variant="tertiary">پیش‌نویس</Button>
      </Tooltip>
      {/* TODO(kashi-migrate): <Tabs> تبدیل نشد: Tab بدون value (اندیس عددی MUI)؛ Tab کاشی value رشته‌ای لازم دارد */}
      <Tabs value={tab} onChange={(e, v) => setTab(v)} aria-label="گزارش‌ها">
        <Tab label="روزانه" />
        <Tab label="ماهانه" />
      </Tabs>
      <Accordion><AccordionItem title="ارسال چقدر طول می‌کشد؟" defaultOpen>دو تا سه روز کاری.</AccordionItem></Accordion>
    </>
  );
}
