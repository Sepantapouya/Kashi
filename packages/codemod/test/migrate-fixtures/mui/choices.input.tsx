import { useState } from "react";
import { Checkbox, Switch, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel } from "@mui/material";

export function Choices() {
  const [ok, setOk] = useState(false);
  const [dark, setDark] = useState(false);
  const [plan, setPlan] = useState("free");
  return (
    <>
      <FormControlLabel control={<Checkbox checked={ok} onChange={(e, c) => setOk(c)} />} label="موافقم" />
      <FormControlLabel control={<Switch checked={dark} onChange={(e) => setDark(e.target.checked)} size="small" />} label="حالت تیره" labelPlacement="start" />
      <Checkbox defaultChecked inputProps={{ "aria-label": "انتخاب همه" }} />
      <FormControl>
        <FormLabel>طرح</FormLabel>
        <RadioGroup value={plan} onChange={(e) => setPlan(e.target.value)} row>
          <FormControlLabel value="free" control={<Radio />} label="رایگان" />
          <FormControlLabel value="pro" control={<Radio />} label="حرفه‌ای" />
        </RadioGroup>
      </FormControl>
    </>
  );
}
