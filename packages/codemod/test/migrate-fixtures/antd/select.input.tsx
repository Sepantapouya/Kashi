import { useState } from "react";
import { Select } from "antd";

const { Option } = Select;

export function Pickers() {
  const [city, setCity] = useState("thr");
  const [tags, setTags] = useState<string[]>([]);
  const [user, setUser] = useState<string>();
  return (
    <>
      <Select value={city} onChange={(v) => setCity(v)} style={{ width: 200 }}>
        <Option value="thr">تهران</Option>
        <Option value="isf">اصفهان</Option>
      </Select>
      <Select mode="multiple" value={tags} onChange={setTags} options={[{ value: "a", label: "الف" }, { value: "b", label: "ب" }]} />
      <Select showSearch allowClear value={user} onChange={(v) => setUser(v)} options={[{ value: "u1", label: "سارا" }]} placeholder="کاربر" />
    </>
  );
}
