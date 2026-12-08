import { useState, type ChangeEvent } from "react";
import { Select } from "@kashi-ui/react";

const cities = [
  { id: "thr", name: "تهران" },
  { id: "isf", name: "اصفهان" },
];

export function CityPicker() {
  const [city, setCity] = useState("");
  const handle = (event: ChangeEvent<HTMLSelectElement>) => setCity(event.target.value);
  return (
    <Select value={city} onChange={handle} hint={!city ? undefined : "شهر محل سکونت"} error={!city ? "شهر محل سکونت" : undefined} label="شهر">
      {cities.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </Select>
  );
}
