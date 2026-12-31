/**
 * Runs the counter on body points read from the VIDIMU videos, and two simpler ways beside it.
 *   node study/count.ts <folder of points> <truth.txt> <odd|even|all>
 * Clips named Npose are left out: they last a second or less, and any way of counting gets them right.
 * Odd people were used to write the counter. Even people were set aside and scored once.
 */
import { readdirSync, readFileSync } from "node:fs";
import { Counter } from "../src/engine/count.ts";
import { look, type Point } from "../src/engine/pose.ts";

const [, , dir, truthFile, part] = process.argv;
const special = new Map(readFileSync(truthFile, "utf8").trim().split("\n").map((l) => l.split(" ") as [string, string]).map(([k, v]) => [k, +v]));
/** EVERY=2 reads every second picture, like a slow phone would. */
const EVERY = Number(process.env.EVERY ?? 1);
type File = { fps: number; w: number; h: number; frames: ([number, number, number][] | null)[] };

/** The simple way most examples show: a stand is a knee angle that passes 160 degrees after being under 100. */
function kneeAngle(f: File) {
  let n = 0, down = false;
  for (const k of f.frames) {
    if (!k) continue;
    const at = (i: number) => [k[i][0] * f.w, k[i][1] * f.h], s = k[25][2] >= k[26][2] ? 0 : 1;
    const [hx, hy] = at(23 + s), [kx, ky] = at(25 + s), [ax, ay] = at(27 + s);
    const a = Math.abs((Math.atan2(ay - ky, ax - kx) - Math.atan2(hy - ky, hx - kx)) * 180 / Math.PI), angle = a > 180 ? 360 - a : a;
    if (angle < 100) down = true; else if (angle > 160 && down) { down = false; n++; }
  }
  return n;
}
/** A stronger simple way, close to the one in a published study: peaks of the head's height that stand out by half the full range. */
function headPeaks(f: File) {
  const y = f.frames.filter((k) => k).map((k) => -k![0][1]).map((_, i, v) => v.slice(Math.max(0, i - 2), i + 3).reduce((a, b) => a + b, 0) / v.slice(Math.max(0, i - 2), i + 3).length);
  const s = [...y].sort((a, b) => a - b), step = (s[Math.floor(s.length * 0.99)] - s[Math.floor(s.length * 0.01)]) / 2;
  let n = 0, hi = -9, lo = y[0], rising = true;
  for (const v of y) {
    if (rising) { hi = Math.max(hi, v); if (v < hi - step) { if (hi - lo > step) n++; rising = false; lo = v; } }
    else { lo = Math.min(lo, v); if (v > lo + step) { rising = true; hi = v; } }
  }
  if (rising && hi - lo > step) n++;
  return n;
}
function ours(f: File) {
  const c = new Counter();
  f.frames.forEach((k, i) => i % EVERY === 0 && c.see(i * 1000 / f.fps, look(k?.map(([x, y, visibility]): Point => ({ x, y, visibility })), f.w / f.h)?.rise ?? null));
  return c.n;
}

const ways = { ours, "knee angle": kneeAngle, "head peaks": headPeaks };
for (const kind of ["standing up", "other moves"] as const) {
  const files = readdirSync(dir).filter((f) => f.endsWith(".json") && !/Npose/.test(f) && (part === "all" || (+f.slice(1, 3) % 2 === 1) === (part === "odd")))
    .filter((f) => /_A04_/.test(f) === (kind === "standing up")).sort();
  const rows = files.map((f) => ({ name: f.slice(0, -5), truth: kind === "standing up" ? special.get(f.slice(0, -5)) ?? 5 : 0, data: JSON.parse(readFileSync(`${dir}/${f}`, "utf8")) as File }));
  const total = rows.reduce((a, r) => a + r.truth, 0);
  console.log(`\n${kind}: ${rows.length} videos, ${new Set(rows.map((r) => r.name.slice(0, 3))).size} people, ${total} stands counted by eye`);
  for (const [name, way] of Object.entries(ways)) {
    const got = rows.map((r) => way(r.data)), off = rows.map((r, i) => got[i] - r.truth);
    console.log(`  ${name.padEnd(11)} right in ${off.filter((d) => !d).length} of ${rows.length}, stands missed ${off.reduce((a, d) => a - Math.min(0, d), 0)}, stands too many ${off.reduce((a, d) => a + Math.max(0, d), 0)}`);
    if (process.env.SHOW && name === "ours") rows.forEach((r, i) => off[i] && console.log(`    ${r.name} said ${got[i]}, was ${r.truth}`));
  }
}
