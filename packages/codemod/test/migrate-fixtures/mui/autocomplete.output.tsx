import { useState } from "react";
import { Combobox } from "@kashi-ui/react";

const fruits = ["سیب", "پرتقال", "انار"];

export function Fruit() {
  const [value, setValue] = useState<string | null>(null);
  return <Combobox options={fruits.map((o) => ({ value: o, label: o }))} value={value} onChange={(value) => setValue(value)} label="میوه" />;
}
