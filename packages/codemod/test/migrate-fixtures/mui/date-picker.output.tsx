import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { DatePicker } from "@kashi-ui/react";

export function Birthday() {
  const [value, setValue] = useState<Dayjs | null>(dayjs("2000-01-01"));
  return (
    <DatePicker label="تولد" value={value?.toDate() ?? null} onChange={(date) => setValue(date ? dayjs(date) : null)} max={new Date()} />
  );
}
