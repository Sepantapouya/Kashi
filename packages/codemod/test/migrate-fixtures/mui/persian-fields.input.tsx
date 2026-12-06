import { useState } from "react";
import { TextField } from "@mui/material";

export function Identity() {
  const [nid, setNid] = useState("");
  const [mobile, setMobile] = useState("");
  const [card, setCard] = useState("");
  const [sheba, setSheba] = useState("");
  return (
    <>
      <TextField label="کد ملی" name="nationalId" value={nid} onChange={(e) => setNid(e.target.value)} inputProps={{ pattern: "\\d{10}" }} />
      <TextField label="موبایل" value={mobile} onChange={(e) => setMobile(e.target.value)} inputProps={{ pattern: "09\\d{9}" }} />
      <TextField label="شمارهٔ کارت" value={card} onChange={(e) => setCard(e.target.value)} inputProps={{ pattern: "\\d{16}", inputMode: "numeric" }} />
      <TextField label="شبا" value={sheba} onChange={(e) => setSheba(e.target.value)} inputProps={{ pattern: "IR\\d{24}" }} />
    </>
  );
}
