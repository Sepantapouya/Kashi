import { useState } from "react";
import { Input, Textarea, NumberInput } from "@kashi-ui/react";

export function Fields() {
  const [q, setQ] = useState("");
  const [count, setCount] = useState<number | null>(1);
  return (
    <>
      <Input placeholder="جستجو" value={q} onChange={(e) => setQ(e.target.value)} clearable addonStart="🔍" />
      <Input addonEnd="تومان" size="lg" error />
      <Textarea rows={4} showCount maxLength={200} />
      <Input placeholder="گذرواژه" type="password" />
      <Textarea autoResize rows={2} maxRows={5} />
      <NumberInput min={1} max={10} value={count} onChange={(v) => setCount(v)} />
    </>
  );
}
