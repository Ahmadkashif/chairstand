import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { DROPS, HELD } from "../../src/product/facts.ts";

const file = (n: string) => readFileSync(`study/results/${n}.txt`, "utf8");
const IDS: Record<string, string> = { chairstand: "ours", "Peaks of the head's height": "head peaks", "Angle of the knee": "knee angle" };
it("the website's counting numbers are the ones measured on the videos set aside", () => {
  const [up, other] = file("count-set-aside").trim().split("\n\n");
  expect(up).toContain(`${HELD.videos} videos, ${HELD.people} people, ${HELD.stands} stands`);
  expect(other).toContain(`${HELD.others} videos`);
  expect(other).toContain(`stands too many ${HELD.invented}`);
  for (const w of HELD.stand) expect(up).toMatch(new RegExp(`${IDS[w.name]} +right in ${w.right} of ${HELD.videos},`));
  for (const w of HELD.other) expect(other).toMatch(new RegExp(`${IDS[w.name]} +right in ${w.right} of ${HELD.others},`));
});
it("the website's numbers on drops are the simulated ones", () => {
  const lines = file("change").split("\n\n")[0].split("\n");
  for (const d of DROPS) expect(lines.find((l) => l.startsWith(d.id))!.slice(28).trim().split(/ +/).slice(0, 3).map(Number)).toEqual([d.none, d.once, d.steps]);
});
