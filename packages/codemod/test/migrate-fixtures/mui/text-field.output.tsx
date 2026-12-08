import { useState } from "react";
import { Input, Textarea, Select } from "@kashi-ui/react";

export function Fields() {
  const [email, setEmail] = useState("");
  const invalid = email !== "" && !email.includes("@");
  return (
    <form>
      <Input label="ایمیل" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required error={invalid ? "ایمیل درست نیست" : undefined} hint={invalid ? undefined : "برای ورود"} />
      <Textarea label="توضیحات" rows={3} autoResize maxRows={6} />
      <Input label="مبلغ" size="sm" addonEnd="ریال" />
      <Select label="شهر" value="thr" onChange={() => {}}>
        <option value="thr">تهران</option>
      </Select>
    </form>
  );
}
