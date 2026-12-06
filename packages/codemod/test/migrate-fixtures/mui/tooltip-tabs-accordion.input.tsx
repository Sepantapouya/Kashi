import { useState } from "react";
import { Tooltip, Tabs, Tab, Accordion, AccordionSummary, AccordionDetails, Button } from "@mui/material";

export function Panels() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <Tooltip title="ذخیره در پیش‌نویس" placement="bottom" arrow>
        <Button>پیش‌نویس</Button>
      </Tooltip>
      <Tabs value={tab} onChange={(e, v) => setTab(v)} aria-label="گزارش‌ها">
        <Tab label="روزانه" />
        <Tab label="ماهانه" />
      </Tabs>
      <Accordion defaultExpanded>
        <AccordionSummary>ارسال چقدر طول می‌کشد؟</AccordionSummary>
        <AccordionDetails>دو تا سه روز کاری.</AccordionDetails>
      </Accordion>
    </>
  );
}
