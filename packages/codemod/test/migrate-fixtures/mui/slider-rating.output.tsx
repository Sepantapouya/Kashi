import { useState } from "react";
import { Slider, Rating } from "@kashi-ui/react";

export function Levels() {
  const [vol, setVol] = useState(30);
  const [stars, setStars] = useState<number | null>(3);
  return (
    <>
      <Slider value={vol} onChange={(value) => setVol(value as number)} min={0} max={100} step={10} label="صدا" />
      <Rating value={stars} onChange={(value) => setStars(value)} />
    </>
  );
}
