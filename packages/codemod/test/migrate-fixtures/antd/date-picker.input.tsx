import { useState } from "react";
import { DatePicker } from "antd";
import type { Dayjs } from "dayjs";

export function When() {
  const [date, setDate] = useState<Dayjs | null>(null);
  return <DatePicker value={date} onChange={(d) => setDate(d)} placeholder="تاریخ" />;
}
