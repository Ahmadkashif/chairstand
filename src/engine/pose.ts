/** What we read from one picture: how far up the hips are, compared with the person's own legs. */
export type Point = { x: number; y: number; visibility?: number };
/** Places in the list of 33 points that the pose model gives. */
export const HIPS = [23, 24], KNEES = [25, 26], ANKLES = [27, 28], SHOULDERS = [11, 12];
export type Seen = { rise: number; sure: number };

/**
 * Height of hip over knee, divided by height of knee over ankle.
 * Near 0 when seated, because the thigh lies flat. Near 1 when standing, because thigh and shin are about as long.
 * It needs no measuring tape and works from the side, from the front and from any distance.
 */
export function look(points: Point[] | undefined, aspect: number): Seen | null {
  if (!points || points.length < 29) return null;
  let up = 0, weight = 0, sure = 0;
  for (const i of [0, 1]) {
    const hip = points[HIPS[i]], knee = points[KNEES[i]], ankle = points[ANKLES[i]];
    const w = Math.min(hip.visibility ?? 1, knee.visibility ?? 1, ankle.visibility ?? 1);
    const shin = Math.hypot((ankle.x - knee.x) * aspect, ankle.y - knee.y), drop = ankle.y - knee.y;
    // A shin that points sideways or up is no leg to measure by.
    if (shin < 0.03 || drop < shin * 0.5) continue;
    up += w * (knee.y - hip.y) / drop; weight += w; sure = Math.max(sure, w);
  }
  if (weight < 0.2) return null;
  return { rise: Math.max(-0.5, Math.min(1.8, up / weight)), sure };
}

/** Is the whole person in the picture? Gives the words to say if not. */
export function framing(points: Point[] | undefined): string | null {
  if (!points || points.length < 33) return "I can't see anyone yet.";
  const all = [0, ...SHOULDERS, ...HIPS, ...KNEES, ...ANKLES].map((i) => points[i]);
  const top = Math.min(...all.map((p) => p.y)), low = Math.max(...all.map((p) => p.y));
  if (Math.max(points[27].visibility ?? 1, points[28].visibility ?? 1) < 0.4 || low > 0.99) return "Move the phone back until I can see the feet.";
  // Someone seated will be taller by about the length of a shin, so leave room above the head.
  const seated = (look(points, 1)?.rise ?? 1) < 0.6, shin = Math.max(points[27].y - points[25].y, points[28].y - points[26].y);
  if (top - (seated ? shin * 0.9 : 0) < 0.02) return "Move the phone back until there is room above the head.";
  if (Math.min(...all.map((p) => p.x)) < 0.01 || Math.max(...all.map((p) => p.x)) > 0.99) return "Turn the phone so the chair is in the middle.";
  if (low - top < 0.22) return "Bring the phone closer to the chair.";
  return null;
}
