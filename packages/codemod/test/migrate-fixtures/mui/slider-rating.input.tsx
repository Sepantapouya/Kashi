import { useState } from "react";
import { Slider, Rating } from "@mui/material";

export function Levels() {
  const [vol, setVol] = useState(30);
  const [stars, setStars] = useState<number | null>(3);
  return (
    <>
      <Slider value={vol} onChange={(_, v) => setVol(v as number)} min={0} max={100} step={10} aria-label="صدا" />
      <Rating value={stars} onChange={(_, v) => setStars(v)} />
    </>
  );
}
