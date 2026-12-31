import type { Point } from "../engine/pose.ts";

/** A drawn person seen from the side, on a chair. t is 0 on the seat and 1 at full height. Units are about 1.7 cm. */
export type Body = Record<"head" | "neck" | "hip" | "knee" | "ankle" | "toe" | "elbow" | "hand", [number, number]>;
const SHIN = 26, THIGH = 26, BACK = 32;
export function body(t: number): Body {
  const u = Math.max(0, Math.min(1, t)), ankle: [number, number] = [70, 96], ahead = (1 - u) * 6 + 2;
  const knee: [number, number] = [ankle[0] + ahead, ankle[1] - Math.sqrt(SHIN ** 2 - ahead ** 2)];
  // The hip goes from level with the knee to straight above it.
  const lift = (u * 86 + 4) * Math.PI / 180, hip: [number, number] = [knee[0] - THIGH * Math.cos(lift), knee[1] - THIGH * Math.sin(lift)];
  // People lean forward to get off the chair, most in the first half.
  const lean = (8 + 34 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - u * 6) * Math.PI / 180, neck: [number, number] = [hip[0] + BACK * Math.sin(lean), hip[1] - BACK * Math.cos(lean)];
  const head: [number, number] = [neck[0] + 9 * Math.sin(lean * 0.6) + 1, neck[1] - 10], elbow: [number, number] = [neck[0] + 6 + 4 * Math.sin(lean), neck[1] + 16], hand: [number, number] = [neck[0] + 5, neck[1] + 4];
  return { head, neck, hip, knee, ankle, toe: [ankle[0] + 11, ankle[1] + 3], elbow, hand };
}
/** The same person as the pose model would report them, so the drawing goes through the real counter. */
export function points(b: Body): Point[] {
  const out: Point[] = Array.from({ length: 33 }, () => ({ x: b.head[0] / 100, y: b.head[1] / 100, visibility: 1 }));
  const put = (i: number, [x, y]: [number, number]) => { out[i] = { x: x / 100, y: y / 100, visibility: 1 }; };
  for (const i of [11, 12]) put(i, b.neck); for (const i of [23, 24]) put(i, b.hip); for (const i of [25, 26]) put(i, b.knee); for (const i of [27, 28]) put(i, b.ankle);
  return out;
}
/** Finds the t at which a hip is at this height, for dragging. */
export function rise(y: number): number { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (body(m).hip[1] > y) a = m; else b = m; } return (a + b) / 2; }
