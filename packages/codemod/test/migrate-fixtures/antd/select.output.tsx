import { useState } from "react";
import { Select } from "antd";
import { MultiSelect, Combobox } from "@kashi-ui/react";

const { Option } = Select;

export function Pickers() {
  const [city, setCity] = useState("thr");
  const [tags, setTags] = useState<string[]>([]);
  const [user, setUser] = useState<string>();
  return (
    <>
      {/* TODO(kashi-migrate): <Select> تبدیل نشد: propهای «style» معادل مطمئنی در کاشی ندارند */}
      <Select value={city} onChange={(v) => setCity(v)} style={{ width: 200 }}>
        <Option value="thr">تهران</Option>
        <Option value="isf">اصفهان</Option>
      </Select>
      <MultiSelect value={tags} onChange={setTags} options={[{ value: "a", label: "الف" }, { value: "b", label: "ب" }]} />
      <Combobox value={user} onChange={(value) => setUser(value)} options={[{ value: "u1", label: "سارا" }]} placeholder="کاربر" />
    </>
  );
}
