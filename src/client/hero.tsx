"use client";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { Counter } from "@/engine/count";
import { look } from "@/engine/pose";
import { body, points, rise } from "./body";
import { Bones, Chair, Person } from "./figure";

const LATER = 1000;
/** A person on a hall chair that the visitor stands up and sits down. The real counter does the counting. */
export function Hero() {
  const [t, setT] = useState(0), [n, setN] = useState(0), [tip, setTip] = useState("Drag the person up, or press the button."), [bones, setBones] = useState(false), [holding, setHolding] = useState(false);
  const pos = useRef(0), want = useRef(0), drag = useRef<{ y: number; hip: number; scale: number } | null>(null), counter = useRef(new Counter()), frame = useRef(0);
  const run = useRef(() => {});
  run.current = () => {
    if (frame.current) return;
    let last = performance.now(), still = 0;
    const step = (now: number) => {
      const dt = Math.min(50, now - last); last = now;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const gap = want.current - pos.current, move = drag.current || calm ? gap : Math.sign(gap) * Math.min(Math.abs(gap), dt / 620);
      pos.current += move; setT(pos.current);
      const told = counter.current.see(now + LATER, look(points(body(pos.current)), 1)?.rise ?? null);
      if (told?.kind === "stand") { setN(told.n); setTip("Counted: all the way up."); }
      if (told?.kind === "half") setTip("Not counted: not all the way up.");
      still = Math.abs(gap) < 0.001 && !drag.current ? still + dt : 0;
      frame.current = still > 400 ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };
  useEffect(() => { counter.current = new Counter().seated(performance.now() + LATER, look(points(body(0)), 1)!.rise); run.current(); return () => { cancelAnimationFrame(frame.current); frame.current = 0; }; }, []);
  const down = (e: PointerEvent<SVGSVGElement>) => { const box = e.currentTarget.getBoundingClientRect(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, hip: body(pos.current).hip[1], scale: 117 / box.height }; setHolding(true); run.current(); };
  const move = (e: PointerEvent<SVGSVGElement>) => { const d = drag.current; if (d) { want.current = rise(d.hip + (e.clientY - d.y) * d.scale); run.current(); } };
  // Gravity: let go and they sit down again.
  const up = () => { if (drag.current) { drag.current = null; want.current = 0; setHolding(false); run.current(); } };
  const toggle = () => { want.current = want.current > 0.5 ? 0 : 1; run.current(); };
  return (
    <div className="scene">
      <div className="board" aria-live="polite"><b>{n}</b><span>{n === 1 ? "stand" : "stands"}</span></div>
      <svg className="sitter" data-holding={holding || undefined} viewBox="4 -13 100 117" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true"><Chair /><Person t={t} look={0} />{bones && <Bones t={t} />}</svg>
      <div className="scene-foot"><p role="status">{tip}</p><p className="do-row"><button type="button" onClick={toggle}>{want.current > 0.5 ? "Sit down" : "Stand up"}</button> <label className="tick"><input type="checkbox" checked={bones} onChange={(e) => setBones(e.target.checked)} /> Show what the camera measures</label></p></div>
    </div>
  );
}
