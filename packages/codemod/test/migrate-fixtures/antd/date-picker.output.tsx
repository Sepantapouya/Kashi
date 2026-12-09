import { useState } from "react";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { DatePicker } from "@kashi-ui/react";

export function When() {
  const [date, setDate] = useState<Dayjs | null>(null);
  return <DatePicker value={date?.toDate() ?? null} onChange={(date) => setDate(date ? dayjs(date) : null)} placeholder="تاریخ" />;
}
