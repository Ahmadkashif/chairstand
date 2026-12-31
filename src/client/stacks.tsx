import { one } from "@/engine/change";
import { shortDay } from "@/engine/days";

/** A person's tests as stacks of hall chairs: one chair for each stand. */
export function Stacks({ tests, usual, label }: { tests: { day: string; score: number; mark?: "down" | "up" | "watch" }[]; usual?: number | null; label: string }) {
  const W = 62, S = 8.4, most = Math.max(8, ...tests.map((t) => t.score), usual ?? 0), H = most * S + 74, floor = H - 30, wide = Math.max(tests.length, 3) * W + (usual ? 66 : 14);
  const line = usual ? floor - 20 - usual * S : 0;
  return (
    <svg className="stacks" viewBox={`0 0 ${wide} ${H}`} style={{ maxWidth: wide * 1.7 }} role="img" aria-label={`${label}: ${tests.map((t) => `${one(t.score)} on ${shortDay(t.day)}`).join(", ")}${usual ? `. Usual before the last test: ${one(usual)}` : ""}`}>
      <path className="floor-line" d={`M0 ${floor}H${wide}`} />
      {!!usual && <><path className="usual" d={`M0 ${line}H${wide}`} /><text className="usual-word" x={wide - 3} y={line - 6}>usual {one(usual)}</text></>}
      {tests.map((t, i) => { const x = 14 + i * W, up = floor - t.score * S;
        return <g key={t.day} data-mark={t.mark} transform={`translate(${x} 0)`}>
          {t.score > 0 && <path className="legs" d={`M9 ${floor - 13} 6 ${floor}M31 ${floor - 13} 34 ${floor}`} />}
          {Array.from({ length: Math.round(t.score) }, (_, n) => <path key={n} className="shell" d={`M3 ${floor - 26 - n * S}Q7 ${floor - 14 - n * S} 10 ${floor - 12 - n * S}Q18 ${floor - 10 - n * S} 34 ${floor - 12 - n * S}`} />)}
          <text className="n" x="20" y={up - (t.score ? 22 : 8)}>{one(t.score)}</text><text className="d" x="20" y={H - 10}>{shortDay(t.day)}</text>
        </g>; })}
    </svg>
  );
}
