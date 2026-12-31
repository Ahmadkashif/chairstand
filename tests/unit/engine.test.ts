import { expect, test } from "vitest";
import { body, points } from "@/client/body";
import { change, HEADS, say, usualOf } from "@/engine/change";
import { Counter, result, SECONDS } from "@/engine/count";
import { framing, look } from "@/engine/pose";
import { armsLine, report } from "@/engine/report";

/** Plays a list of [height, milliseconds] through the counter at 15 pictures a second, moving evenly between them. */
function play(moves: [number, number][], c = new Counter(), from = 0) {
  const told: string[] = []; let at = from, was = 0;
  for (const [to, ms] of moves) { const start = at; for (; at < start + ms; at += 66) { const t = was + (to - was) * Math.min(1, (at - start) / Math.max(1, ms * 0.7)), r = c.see(at, look(points(body(t)), 1)!.rise); if (r) told.push(r.kind); } was = to; }
  return { c, told, at };
}
const reps = (n: number, ms = 2000): [number, number][] => Array.from({ length: n }, () => [[1, ms / 2], [0, ms / 2]] as [number, number][]).flat();

test("seated is near 0 and standing near 1, whatever the size and side", () => {
  expect(look(points(body(0)), 1)!.rise).toBeLessThan(0.2);
  expect(look(points(body(1)), 1)!.rise).toBeGreaterThan(0.9);
  const far = points(body(1)).map((p) => ({ ...p, x: 1 - (p.x * 0.4 + 0.3), y: p.y * 0.4 + 0.3 }));
  expect(look(far, 1)!.rise).toBeCloseTo(look(points(body(1)), 1)!.rise, 5);
  expect(look(undefined, 1)).toBeNull();
  expect(look(points(body(1)).map((p) => ({ ...p, visibility: 0.05 })), 1)).toBeNull();
});

test.each([[1, 2000], [12, 2400], [20, 1400]])("counts %i full stands", (n, ms) => { expect(play([[0, 600], ...reps(n, ms)]).c.n).toBe(n); });

test("a half stand is named and not counted, and a full one after it is", () => {
  const { c, told } = play([[0, 600], [0.62, 900], [0, 900], ...reps(2)]);
  expect(told).toEqual(["half", "stand", "stand"]); expect(c.n).toBe(2);
});
test("fidgeting, leaning and one bad picture count nothing", () => {
  const { c, told } = play([[0, 600], [0.12, 500], [0, 500], [0.2, 700], [0, 500]]);
  expect([c.n, told]).toEqual([0, []]);
  c.see(9000, 0.1); c.see(9066, 1.1); c.see(9132, 0.1); c.see(9198, 0.1); expect(c.n).toBe(0);
});
test("bouncing at the top without sitting down is one stand", () => { expect(play([[0, 600], [1, 900], [0.75, 400], [1, 400], [0.75, 400], [1, 400]]).c.n).toBe(1); });
test("more than halfway up when time ends counts, less doesn't, and one already counted isn't counted twice", () => {
  for (const [t, n] of [[0.7, 1], [0.18, 0], [1, 1]] as const) { const { c, at } = play([[0, 600], [t, 900]]); c.end(at); expect([t, c.n]).toEqual([t, n]); }
});
test("a high seat is learned from how the person sits", () => {
  const c = new Counter(); let at = 0; const see = (r: number, ms: number) => { for (const e = at + ms; at < e; at += 66) c.see(at, r); };
  see(0.52, 600); for (let i = 0; i < 3; i++) { see(0.8, 200); see(1.06, 500); see(0.8, 200); see(0.54, 500); } expect(c.n).toBe(3);
});
test("someone who starts standing isn't counted until they sit and rise", () => { const c = new Counter(); for (let at = 0; at < 1000; at += 66) c.see(at, 1.05); expect(c.n).toBe(0); expect(play([[0, 900], [1, 1000]], c, 1000).c.n).toBe(1); });
test("losing sight is told, and the count so far stays", () => {
  const { c, at } = play([[0, 600], ...reps(3)]); expect(c.see(at + 1300, null)?.kind).toBe("lost");
  expect(play([[0, 600], ...reps(1)], c, at + 1400).c.n).toBe(4);
});
test("arms make it 0, and the test is 30 seconds", () => { expect([result(9, true), result(9, false), SECONDS]).toEqual([0, 9, 30]); });

test("the picture check says what to move", () => {
  const ok = points(body(0)).map((p) => ({ ...p, y: p.y * 0.8 + 0.1 })), at = (f: (p: { x: number; y: number }) => object) => framing(ok.map((p) => ({ ...p, ...f(p) })));
  expect(framing(ok)).toBeNull(); expect(framing(undefined)).toContain("can't see anyone");
  expect(at((p) => ({ y: p.y + 0.2 }))).toContain("feet"); expect(at((p) => ({ y: p.y - 0.2 }))).toContain("head"); expect(at((p) => ({ x: p.x + 0.4 }))).toContain("middle"); expect(at((p) => ({ x: p.x * 0.2 + 0.4, y: p.y * 0.2 + 0.4 }))).toContain("closer");
});

const t = (...s: number[]) => s.map((score, i) => ({ day: `2026-${String(i + 1).padStart(2, "0")}-01`, score }));
test.each([[[], "none"], [[12], "first"], [[12, 11], "same"], [[14, 13, 14, 12], "watch"], [[14, 13, 14, 11], "down"], [[14, 14, 14, 12, 12], "down"], [[10, 10, 10, 13], "up"], [[9, 10, 10, 12, 12], "up"], [[14, 13, 14, 14], "same"]] as [number[], string][])("tests %j are %s", (s, standing) => {
  const c = change(t(...s)); expect(c.standing).toBe(standing); expect(HEADS[c.standing]).toBeTruthy(); expect(say(c)).not.toMatch(/risk|safe|fall|disease|frail|weak/i);
});
test("the words name both numbers", () => { expect(say(change(t(14, 13, 14, 10)))).toBe("10 stands, 4 under their usual 14. More than chance usually explains. Worth a talk."); expect(say(change(t(12, 1)))).toContain("1 stand, 11 under"); expect(say(change(t(12, 12)))).toBe("12 stands, the same as their usual 12."); });
test("the usual is the middle of three, so one bad day doesn't move it", () => { expect([usualOf([14, 5, 14]), usualOf([12, 13]), usualOf([20, 10, 11, 12])]).toEqual([14, 12.5, 11]); });
test("order of entry doesn't matter", () => { expect(change(t(14, 13, 14, 10).reverse()).standing).toBe("down"); });

test("a report compares first and last in the time given, and needs five people", () => {
  const five = [t(10, 9, 12), t(8, 8), t(9, 7), t(11, 14), t(10, 11)], r = report([...five, t(20)], "2026-01-01", "2026-12-31")!;
  expect(r).toMatchObject({ people: 6, twice: 5, before: 9.6, after: 10.4, more: 3, same: 1, fewer: 1 });
  expect(report(five.slice(1), "2026-01-01", "2026-12-31")).toBeNull(); expect(report(five, "2026-02-01", "2026-12-31")).toBeNull();
});

test("someone who was seated before the clock and gets up at once gets that stand", () => {
  const low = look(points(body(0)), 1)!.rise, up: [number, number][] = [[1, 700], [0, 900], [1, 700], [0, 900]];
  expect(play([[0.6, 1], ...up], new Counter(), 1000).c.n).toBe(1);
  expect(play([[0.6, 1], ...up], new Counter().seated(1000, low), 1000).c.n).toBe(2);
});

test("a drop in two steps is told against the usual from before it, so the words add up", () => {
  const c = change([11, 9, 9].map((score, i) => ({ day: `2026-0${i + 1}-01`, score })));
  expect(c).toMatchObject({ standing: "down", usual: 11 });
  expect(say(c)).toContain("9 stands, 2 under their usual 11");
});

const arms = (...s: (number | "arms")[]) => s.map((x, i) => ({ day: `2026-${String(i + 1).padStart(2, "0")}-01`, score: x === "arms" ? 0 : x, arms: x === "arms" }));
test("a 0 because of the arms says so, and never reads as a count", () => {
  expect(say(change(arms(12, 12, 12, "arms")))).toBe("0 stands, because they used their arms. The test's rules make that a 0, however often they got up. Their usual is 12. Worth a talk.");
  expect(say(change(arms("arms")))).toContain("because they used their arms. The test's rules make that a 0, however often they got up. The next test");
  expect(say(change(arms("arms", "arms")))).toContain("because they used their arms");
  for (const c of [change(arms(12, "arms")), change(arms("arms")), change(arms(2, "arms"))]) expect(say(c)).not.toContain("chance");
  expect(say(change(arms("arms", 6)))).toContain("6 over their usual 0. More than chance usually explains. An earlier test counts as 0 because they used their arms.");
  expect(say(change(arms(12, 0)))).not.toContain("arms");
});
test("the report says how many zeros come from the arms", () => {
  const r = (...all: (number | "arms")[][]) => armsLine(report(all.map((x) => arms(...x)), "2026-01-01", "2026-12-31")!), plain = [[8, 9], [9, 9], [10, 11]];
  expect(r(...plain, ["arms", 6], ["arms", "arms"])).toBe("2 of the first tests and 1 of the last tests count as 0 because the person used their arms. That is the test's rule, and it moves the averages.");
  expect(r(...plain, [8, 8], ["arms", 6])).toMatch(/^1 of the first tests counts as 0/); expect(r(...plain, [8, 8], [6, "arms"])).toMatch(/^1 of the last tests counts as 0/);
  expect(r(...plain, [8, 8], [0, 6])).toBe("");
});
