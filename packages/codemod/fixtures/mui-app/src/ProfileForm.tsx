import { useState } from "react";
import { TextField, FormControlLabel, Checkbox, Switch, FormControl, InputLabel, Select, MenuItem, Stack } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export function ProfileForm() {
  const [name, setName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [city, setCity] = useState("thr");
  const [news, setNews] = useState(true);
  const [terms, setTerms] = useState(false);
  const [birth, setBirth] = useState<Date | null>(null);
  const onCity = (e: SelectChangeEvent) => setCity(e.target.value);
  return (
    <Stack spacing={2}>
      <TextField label="نام" value={name} onChange={(e) => setName(e.target.value)} helperText="همان‌طور که در کارت ملی است" fullWidth />
      <TextField
        label="کد ملی"
        value={nationalId}
        onChange={(e) => setNationalId(e.target.value)}
        inputProps={{ pattern: "^\\d{10}$", maxLength: 10 }}
      />
      <FormControl fullWidth>
        <InputLabel id="city-label">شهر</InputLabel>
        <Select labelId="city-label" value={city} label="شهر" onChange={onCity}>
          <MenuItem value="thr">تهران</MenuItem>
          <MenuItem value="isf">اصفهان</MenuItem>
        </Select>
      </FormControl>
      <DatePicker label="تاریخ تولد" value={birth} onChange={(d) => setBirth(d)} />
      <FormControlLabel control={<Switch checked={news} onChange={(e) => setNews(e.target.checked)} />} label="خبرنامه" />
      <FormControlLabel control={<Checkbox checked={terms} onChange={(_, c) => setTerms(c)} />} label="قوانین را می‌پذیرم" />
    </Stack>
  );
}
