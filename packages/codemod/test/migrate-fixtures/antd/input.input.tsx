import { useState } from "react";
import { Input, InputNumber } from "antd";

const { TextArea, Password } = Input;

export function Fields() {
  const [q, setQ] = useState("");
  const [count, setCount] = useState<number | null>(1);
  return (
    <>
      <Input placeholder="جستجو" value={q} onChange={(e) => setQ(e.target.value)} allowClear prefix="🔍" />
      <Input addonAfter="تومان" size="large" status="error" />
      <TextArea rows={4} showCount maxLength={200} />
      <Password placeholder="گذرواژه" />
      <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} />
      <InputNumber min={1} max={10} value={count} onChange={(v) => setCount(v)} />
    </>
  );
}
