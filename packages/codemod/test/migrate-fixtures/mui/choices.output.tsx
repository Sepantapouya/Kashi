import { useState } from "react";
import { Checkbox, Switch, Radio, RadioGroup } from "@kashi-ui/react";

export function Choices() {
  const [ok, setOk] = useState(false);
  const [dark, setDark] = useState(false);
  const [plan, setPlan] = useState("free");
  return (
    <>
      <Checkbox checked={ok} onChange={(event) => setOk(event.target.checked)} label="موافقم" />
      <Switch checked={dark} onChange={(event) => setDark(event.target.checked)} size="sm" label="حالت تیره" labelPosition="start" />
      <Checkbox defaultChecked aria-label="انتخاب همه" />
      <RadioGroup value={plan} onChange={(value) => setPlan(value)} variant="inline" label="طرح">
        <Radio label="رایگان" value="free" />
        <Radio label="حرفه‌ای" value="pro" />
      </RadioGroup>
    </>
  );
}
