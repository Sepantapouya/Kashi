import { useState, type ChangeEvent } from "react";
import { Switch, Radio } from "antd";
import { Checkbox, Switch as KashiSwitch, Slider, Rating, SegmentedControl } from "@kashi-ui/react";

export function Choices() {
  const [ok, setOk] = useState(false);
  const [plan, setPlan] = useState("free");
  const [vol, setVol] = useState(20);
  const [view, setView] = useState<string | number>("list");
  const onOk = (e: ChangeEvent<HTMLInputElement>) => setOk(e.target.checked);
  return (
    <>
      <Checkbox checked={ok} onChange={onOk} label="موافقم" />
      {/* TODO(kashi-migrate): <Switch> تبدیل نشد: checkedChildren */}
      <Switch checkedChildren="روشن" size="small" />
      <KashiSwitch defaultChecked onChange={(event) => console.log(event.target.checked)} />
      {/* TODO(kashi-migrate): <Radio.Group> تبدیل نشد: RadioGroup کاشی عنوان (label) لازم دارد؛ برچسب Form.Item را به label آن ببرید */}
      <Radio.Group value={plan} onChange={(e) => setPlan(e.target.value)} options={[{ value: "free", label: "رایگان" }, { value: "pro", label: "حرفه‌ای" }]} />
      {/* TODO(kashi-migrate): <Radio.Group> تبدیل نشد: RadioGroup کاشی عنوان (label) لازم دارد؛ برچسب Form.Item را به label آن ببرید */}
      <Radio.Group value={plan} onChange={(e) => setPlan(e.target.value)}>
        <Radio value="free">رایگان</Radio>
        <Radio value="pro">حرفه‌ای</Radio>
      </Radio.Group>
      <Slider value={vol} onChange={(v) => setVol(v)} />
      <Rating defaultValue={3} />
      {/* TODO(kashi-migrate): SegmentedControl نام دسترس‌پذیر (aria-label) ندارد */}
      <SegmentedControl value={view} onChange={setView} options={[{ value: "list", label: "list" }, { value: "grid", label: "grid" }]} />
    </>
  );
}
