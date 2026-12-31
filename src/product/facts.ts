/** Numbers on the method page. tests/unit/facts.test.ts holds them to the files in study/results. */
type Way = { name: string; right: number };
export const HELD = {
  videos: 28, people: 27, stands: 142, others: 45, invented: 144,
  stand: [{ name: "chairstand", right: 28 }, { name: "Peaks of the head's height", right: 27 }, { name: "Angle of the knee", right: 16 }] as Way[],
  other: [{ name: "chairstand", right: 44 }, { name: "Peaks of the head's height", right: 2 }, { name: "Angle of the knee", right: 45 }] as Way[],
};
export const DROPS = [
  { id: "chairstand", name: "chairstand", none: 4, once: 98, steps: 81 },
  { id: "2 or more below last time", name: "Two or more fewer than last time", none: 13, once: 95, steps: 84 },
  { id: "3 or more below last time", name: "Three or more fewer than last time", none: 1, once: 69, steps: 31 },
  { id: "any drop from last time", name: "Any drop from last time", none: 58, once: 100, steps: 100 },
];
