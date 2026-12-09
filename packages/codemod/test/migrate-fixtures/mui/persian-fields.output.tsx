import { useState } from "react";
import { NationalIdInput, MobileInput, CardNumberInput, IbanInput } from "@kashi-ui/react";

export function Identity() {
  const [nid, setNid] = useState("");
  const [mobile, setMobile] = useState("");
  const [card, setCard] = useState("");
  const [sheba, setSheba] = useState("");
  return (
    <>
      <NationalIdInput label="کد ملی" name="nationalId" value={nid} onValueChange={(value) => setNid(value)} />
      <MobileInput label="موبایل" value={mobile} onValueChange={(value) => setMobile(value)} />
      <CardNumberInput label="شمارهٔ کارت" value={card} onValueChange={(value) => setCard(value)} />
      <IbanInput label="شبا" value={sheba} onValueChange={(value) => setSheba(value)} />
    </>
  );
}
