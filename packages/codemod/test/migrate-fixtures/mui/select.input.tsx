import { useState } from "react";
import { FormControl, InputLabel, Select, MenuItem, FormHelperText } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";

const cities = [
  { id: "thr", name: "تهران" },
  { id: "isf", name: "اصفهان" },
];

export function CityPicker() {
  const [city, setCity] = useState("");
  const handle = (event: SelectChangeEvent) => setCity(event.target.value);
  return (
    <FormControl fullWidth error={!city}>
      <InputLabel id="city">شهر</InputLabel>
      <Select labelId="city" value={city} label="شهر" onChange={handle}>
        {cities.map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.name}
          </MenuItem>
        ))}
      </Select>
      <FormHelperText>شهر محل سکونت</FormHelperText>
    </FormControl>
  );
}
