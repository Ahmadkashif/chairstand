/**
 * How often is "down" right? Made-up people, tested every three months, with the spread two published studies found:
 * 0.67 stands (99 healthy older adults, PMC6631724) and 0.97 stands (93 people with worn knees, PMC9539496).
 *   node study/change.ts [seed]
 */
import { change } from "../src/engine/change.ts";

let seed = Number(process.argv[2] ?? 1);
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const bell = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const N = 20000, day = (i: number) => `2026-${String(i * 3 + 1).padStart(2, "0")}-01`;
const rules: Record<string, (s: number[]) => boolean> = {
  "any drop from last time": (s) => s.at(-1)! < s.at(-2)!,
  "2 or more below last time": (s) => s.at(-1)! <= s.at(-2)! - 2,
  "3 or more below last time": (s) => s.at(-1)! <= s.at(-2)! - 3,
  chairstand: (s) => change(s.map((score, i) => ({ day: day(i), score }))).standing === "down",
};
/** Tests 1 to 4. The change comes before test 3, all at once or in two steps. */
const lives: Record<string, (i: number) => number> = { "no change": () => 0, "3 fewer at once": (i) => (i >= 2 ? -3 : 0), "3 fewer in two steps": (i) => (i === 2 ? -1.5 : i > 2 ? -3 : 0), "4 fewer at once": (i) => (i >= 2 ? -4 : 0) };
for (const sem of [0.67, 0.97]) {
  console.log(`\nspread of one test ${sem} stands: people called down at test 3 or 4, in 100`);
  console.log("".padEnd(28) + Object.keys(lives).map((l) => l.padStart(22)).join(""));
  const hit = Object.fromEntries(Object.keys(rules).map((r) => [r, {} as Record<string, number>]));
  for (const [life, f] of Object.entries(lives)) for (let k = 0; k < N; k++) {
    const level = 11 + 2 * bell(), s = [0, 1, 2, 3].map((i) => Math.max(0, Math.round(level + f(i) + sem * bell())));
    for (const [r, rule] of Object.entries(rules)) if (rule(s.slice(0, 3)) || rule(s)) hit[r][life] = (hit[r][life] ?? 0) + 1;
  }
  for (const r of Object.keys(rules)) console.log(r.padEnd(28) + Object.keys(lives).map((l) => (100 * (hit[r][l] ?? 0) / N).toFixed(0).padStart(22)).join(""));
}
