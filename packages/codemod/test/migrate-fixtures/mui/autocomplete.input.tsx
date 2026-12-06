import { useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";

const fruits = ["سیب", "پرتقال", "انار"];

export function Fruit() {
  const [value, setValue] = useState<string | null>(null);
  return <Autocomplete options={fruits} value={value} onChange={(_, v) => setValue(v)} renderInput={(params) => <TextField {...params} label="میوه" />} />;
}
