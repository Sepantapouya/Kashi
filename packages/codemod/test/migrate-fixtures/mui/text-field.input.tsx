import { useState } from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";

export function Fields() {
  const [email, setEmail] = useState("");
  const invalid = email !== "" && !email.includes("@");
  return (
    <form>
      <TextField label="ایمیل" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={invalid} helperText={invalid ? "ایمیل درست نیست" : "برای ورود"} required />
      <TextField label="توضیحات" multiline minRows={3} maxRows={6} variant="filled" />
      <TextField label="مبلغ" size="small" InputProps={{ endAdornment: <InputAdornment position="end">ریال</InputAdornment> }} />
      <TextField label="شهر" select value="thr" onChange={() => {}}>
        <option value="thr">تهران</option>
      </TextField>
    </form>
  );
}
