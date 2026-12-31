/** Compares a person with their own earlier tests. Never with other people. */
/** arms: the person pushed up with their arms, so the test's rules made the score 0. */
export type Test = { day: string; score: number; arms?: number | boolean };
export type Standing = "none" | "first" | "same" | "up" | "down" | "watch";
export type Change = { standing: Standing; last: number | null; usual: number | null; tests: number; arms: boolean; armsBefore: boolean };

/** The usual: the middle of the last three tests before this one (with two, the lower half goes up, so the mean). */
export function usualOf(before: number[]): number {
  const v = before.slice(-3).sort((a, b) => a - b);
  return v.length === 3 ? v[1] : v.reduce((a, b) => a + b, 0) / v.length;
}

/** Stands under or over the usual that are more than one person's ordinary ups and downs. */
export const CLEAR = 2.5, TWICE = 1.5;

export function change(tests: Test[]): Change {
  const sorted = [...tests].sort((a, b) => a.day.localeCompare(b.day)), s = sorted.map((t) => t.score), last = s.at(-1) ?? null, n = s.length;
  const used = { arms: !!sorted.at(-1)?.arms, armsBefore: sorted.slice(-4, -1).some((t) => t.arms) };
  if (last === null) return { standing: "none", last, usual: null, tests: 0, ...used };
  if (n === 1) return { standing: "first", last, usual: null, tests: 1, ...used };
  const usual = usualOf(s.slice(0, -1)), off = last - usual;
  const out = (standing: Standing, from = usual): Change => ({ standing, last, usual: from, tests: n, ...used });
  if (off <= -CLEAR) return out("down");
  if (off >= CLEAR) return out("up");
  if (n >= 3) {
    // A smaller step counts when two tests in a row show it. Both are held against the usual from before the step.
    const base = usualOf(s.slice(0, -2)), a = s[n - 2] - base, b = last - base;
    if (a <= -TWICE && b <= -TWICE) return out("down", base);
    if (a >= TWICE && b >= TWICE) return out("up", base);
  }
  return out(off <= -TWICE ? "watch" : "same");
}

const plural = (n: number) => `${one(n)} ${n === 1 ? "stand" : "stands"}`;
export const one = (n: number) => String(Math.round(n * 10) / 10);
export const HEADS: Record<Standing, string> = { none: "Not tested yet", first: "First test", same: "About as usual", up: "More than usual", down: "Fewer than usual", watch: "A little fewer" };
export const ARMS_BEFORE = "An earlier test counts as 0 because they used their arms.";
/** The same words on every screen and on paper. They say what was counted, never what it means for anyone's health. */
export function say(c: Change): string {
  if (c.standing === "none") return "The first test gives a number to compare with later.";
  if (c.arms) {
    const then: Record<string, string> = { first: "The next test has something to compare with.", watch: "Test again within a few weeks.", down: "Worth a talk." };
    return `0 stands, because they used their arms. The test's rules make that a 0, however often they got up. ${c.usual === null ? "" : `Their usual is ${one(c.usual)}. `}${then[c.standing] ?? ""}`.trim();
  }
  if (c.standing === "first") return `${plural(c.last!)}. The next test has something to compare with.`;
  const off = c.last! - c.usual!, by = off ? `${one(Math.abs(off))} ${off < 0 ? "under" : "over"} their usual ${one(c.usual!)}` : `the same as their usual ${one(c.usual!)}`;
  const end: Record<string, string> = { same: "That much can be chance.", watch: "That can still be chance. Test again within a few weeks.", down: "More than chance usually explains. Worth a talk.", up: "More than chance usually explains." };
  return `${plural(c.last!)}, ${by}. ${off || c.standing !== "same" ? end[c.standing] : ""}${c.armsBefore ? ` ${ARMS_BEFORE}` : ""}`.trim();
}
