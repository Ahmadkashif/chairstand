"use client";
import { useState } from "react";
import { change, HEADS, say } from "@/engine/change";
import { Stacks } from "./stacks";

const DAYS = ["2026-01-13", "2026-04-14", "2026-07-14", "2026-10-13"], BEFORE = [14, 13, 14];
/** Four tests as stacks of chairs. The visitor changes the last one and the real rule answers. */
export function Slip() {
  const [last, setLast] = useState(10), tests = [...BEFORE, last].map((score, i) => ({ day: DAYS[i], score })), c = change(tests), s = c.standing;
  return (
    <div className="slip">
      <Stacks label="Walt's stands" usual={c.usual} tests={tests.map((t, i) => ({ ...t, mark: i === 3 && (s === "down" || s === "up" || s === "watch") ? s : undefined }))} />
      <div className="told" data-state={s}><h3 aria-live="polite">{HEADS[s]}</h3><p>{say(c)}</p>
        <label>Walt&apos;s stands in October<input type="range" min={5} max={20} value={last} aria-valuetext={`${last} stands`} onChange={(e) => setLast(Number(e.target.value))} /></label></div>
    </div>
  );
}
