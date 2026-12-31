import type { Test } from "./change.ts";
export const FEWEST = 5;
export type Report = { people: number; twice: number; before: number; after: number; more: number; same: number; fewer: number; armsBefore: number; armsAfter: number; dots: { before: number; after: number }[] };
/** Before and after for a class: each person's first and last test in the time given. Null under five people, when a number could point at one of them. */
export function report(all: Test[][], from: string, to: string): Report | null {
  const inside = all.map((t) => t.filter((x) => x.day >= from && x.day <= to).sort((a, b) => a.day.localeCompare(b.day))).filter((t) => t.length);
  const pairs = inside.filter((t) => t.length > 1).map((t) => ({ before: t[0].score, after: t.at(-1)!.score, armsBefore: !!t[0].arms, armsAfter: !!t.at(-1)!.arms }));
  if (pairs.length < FEWEST) return null;
  const mean = (k: "before" | "after") => pairs.reduce((a, p) => a + p[k], 0) / pairs.length;
  return {
    people: inside.length, twice: pairs.length, before: mean("before"), after: mean("after"),
    more: pairs.filter((p) => p.after > p.before).length, same: pairs.filter((p) => p.after === p.before).length, fewer: pairs.filter((p) => p.after < p.before).length,
    armsBefore: pairs.filter((p) => p.armsBefore).length, armsAfter: pairs.filter((p) => p.armsAfter).length,
    dots: pairs.map(({ before, after }) => ({ before, after })).sort((a, b) => a.before - b.before || a.after - b.after),
  };
}
/** Zeros that are a rule of the test and not a count move the average, so the report says how many there are. */
export function armsLine(r: Report): string {
  const some = (n: number, which: string) => `${n} of the ${which} tests`, b = r.armsBefore, a = r.armsAfter;
  if (!a && !b) return "";
  const who = [b && some(b, "first"), a && some(a, "last")].filter(Boolean).join(" and "), many = a + b > 1;
  return `${who} ${many ? "count" : "counts"} as 0 because the person used their arms. That is the test's rule, and it moves the averages.`;
}
