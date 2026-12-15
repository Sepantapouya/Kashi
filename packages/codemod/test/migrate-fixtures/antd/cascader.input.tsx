import { Cascader } from "antd";

const options = [{ value: "tehran", label: "تهران", children: [{ value: "rey", label: "ری" }] }];

export function Place({ onPick }: { onPick: (v: string[]) => void }) {
  return <Cascader options={options} placeholder="استان و شهر" changeOnSelect showSearch allowClear onChange={onPick} />;
}
