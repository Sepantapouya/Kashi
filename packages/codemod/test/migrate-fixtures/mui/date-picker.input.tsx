import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

export function Birthday() {
  const [value, setValue] = useState<Dayjs | null>(dayjs("2000-01-01"));
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker label="تولد" value={value} onChange={(v) => setValue(v)} disableFuture />
    </LocalizationProvider>
  );
}
