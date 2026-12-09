import { useState } from "react";
import { Input, Select, Switch, Checkbox, Space } from "antd";

export function ProfileForm() {
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState<string>();
  const [news, setNews] = useState(true);
  const [terms, setTerms] = useState(false);
  return (
    <Space direction="vertical">
      <Input placeholder="نام کامل" allowClear />
      <Input
        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
        status={/^09\d{9}$/.test(mobile) || !mobile ? undefined : "error"}
      />
      <Select
        value={city}
        onChange={(v) => setCity(v)}
        placeholder="شهر"
        options={[
          { value: "thr", label: "تهران" },
          { value: "isf", label: "اصفهان" },
        ]}
      />
      <Switch checked={news} onChange={(checked) => setNews(checked)} />
      <Checkbox checked={terms} onChange={(e) => setTerms(e.target.checked)}>
        قوانین را می‌پذیرم
      </Checkbox>
    </Space>
  );
}
