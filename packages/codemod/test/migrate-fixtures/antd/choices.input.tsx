import { useState } from "react";
import { Checkbox, Switch, Radio, Slider, Rate, Segmented } from "antd";
import type { CheckboxChangeEvent } from "antd/es/checkbox";

export function Choices() {
  const [ok, setOk] = useState(false);
  const [plan, setPlan] = useState("free");
  const [vol, setVol] = useState(20);
  const [view, setView] = useState<string | number>("list");
  const onOk = (e: CheckboxChangeEvent) => setOk(e.target.checked);
  return (
    <>
      <Checkbox checked={ok} onChange={onOk}>موافقم</Checkbox>
      <Switch checkedChildren="روشن" size="small" />
      <Switch defaultChecked onChange={(checked) => console.log(checked)} />
      <Radio.Group value={plan} onChange={(e) => setPlan(e.target.value)} options={[{ value: "free", label: "رایگان" }, { value: "pro", label: "حرفه‌ای" }]} />
      <Radio.Group value={plan} onChange={(e) => setPlan(e.target.value)}>
        <Radio value="free">رایگان</Radio>
        <Radio value="pro">حرفه‌ای</Radio>
      </Radio.Group>
      <Slider value={vol} onChange={(v) => setVol(v)} />
      <Rate defaultValue={3} />
      <Segmented value={view} onChange={setView} options={["list", "grid"]} />
    </>
  );
}
