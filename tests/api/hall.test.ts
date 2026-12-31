import { expect, test } from "vitest";
import { db } from "@/server/db";
import { join, type Person, signUp } from "./helpers";
import { classWithPerson } from "./isolation-cases";

const day = (n: number) => `2026-${String(n).padStart(2, "0")}-01`;
const error = async (r: Response) => [r.status, (await r.json()).error];
const save = (p: Person, person_id: string, score: number, month = 1, more: Record<string, unknown> = {}) => p.post("/api/tests", { person_id, kind: "chair", day: day(month), score, how: "tap", ...more });

test.each(["camera", "tap", "typed"])("a test counted by %s is kept with how it was counted", async (how) => {
  const p = await signUp(), { person } = await classWithPerson(p, "Walt");
  await p.ok("POST", "/api/tests", { person_id: person.id, kind: "chair", day: day(1), score: 12, how, seen: how === "camera" ? 11 : null });
  expect((await p.ok("GET", `/api/people/${person.id}`)).tests[0]).toMatchObject({ score: 12, how, seen: how === "camera" ? 11 : null });
});

test("without a yes the camera can't be used, and tapping can", async () => {
  const p = await signUp(), { person } = await classWithPerson(p, "Walt", { camera_ok: false });
  expect(await error(await save(p, person.id, 12, 1, { how: "camera" }))).toEqual([400, "Walt has not agreed to the camera. Count by tapping."]);
  expect((await save(p, person.id, 12)).status).toBe(200);
  await p.ok("PATCH", `/api/people/${person.id}`, { camera_ok: true });
  expect((await save(p, person.id, 12, 2, { how: "camera" })).status).toBe(200);
  expect((await p.ok("GET", `/api/people/${person.id}`)).person.agreed_on).toMatch(/^\d{4}-/);
});

test("pushing up with the arms makes it 0, and correcting that brings the number back", async () => {
  const p = await signUp(), { person } = await classWithPerson(p, "Walt");
  const { test: t } = await (await save(p, person.id, 9, 1, { arms: true })).json();
  expect([t.score, t.arms]).toEqual([0, 1]);
  expect((await p.ok("PATCH", `/api/tests/${t.id}`, { day: day(1), score: 9, arms: false })).test).toMatchObject({ score: 9, arms: 0 });
});

test("impossible numbers and a second test on one day are refused", async () => {
  const p = await signUp(), { person } = await classWithPerson(p, "Walt");
  for (const [score, says] of [[12.5, "whole numbers"], [61, "more than 60 times"], [-1, "under 0"]] as const) expect((await error(await save(p, person.id, score)))[1]).toContain(says);
  expect((await save(p, person.id, 12)).status).toBe(200);
  expect(await error(await save(p, person.id, 13))).toEqual([409, "There is already a test for that day. Change or delete that one."]);
  expect((await p.post("/api/tests", { person_id: person.id, kind: "chair", day: "2030-01-01", score: 5, how: "tap" })).status).toBe(400);
});

test("the answer after saving compares with the person's own tests only", async () => {
  const p = await signUp(), { person } = await classWithPerson(p, "Walt");
  const said = []; for (const [i, n] of [14, 13, 14, 10].entries()) said.push((await (await save(p, person.id, n, i + 1)).json()).change.standing);
  expect(said).toEqual(["first", "same", "same", "down"]);
});

test("one-leg seconds are kept, never by camera and never judged", async () => {
  const p = await signUp(), { person } = await classWithPerson(p, "Walt"), post = (more: object) => p.post("/api/tests", { person_id: person.id, kind: "balance", day: day(1), score: 12.34, how: "tap", ...more });
  expect(await error(await post({ how: "camera" }))).toEqual([400, "The camera counts chair stands only."]);
  expect((await error(await post({ score: 61 })))[1]).toContain("60 seconds");
  const got = await (await post({})).json();
  expect([got.test.score, got.change]).toEqual([12.3, null]);
});

test("an instructor sees only their own classes, everywhere", async () => {
  const o = await signUp(), t = await join(o), a = await classWithPerson(o, "Walt"), mine = await classWithPerson(t, "Bea");
  const { test: kept } = await (await save(o, a.person.id, 9)).json(), { talk } = await o.ok("POST", "/api/talks", { person_id: a.person.id, day: day(1), text: "x" });
  expect((await t.ok("GET", "/api/classes")).classes.map((c: { name: string }) => c.name)).toEqual(["Bea class"]);
  expect((await t.ok("GET", "/api/people")).people.map((c: { name: string }) => c.name)).toEqual(["Bea"]);
  for (const [m, url, body] of [
    ["GET", `/api/classes/${a.made.id}`], ["PATCH", `/api/classes/${a.made.id}`, { name: "x" }], ["DELETE", `/api/classes/${a.made.id}`], ["GET", `/api/people/${a.person.id}`], ["PATCH", `/api/people/${a.person.id}`, { name: "x" }], ["DELETE", `/api/people/${a.person.id}`],
    ["PATCH", `/api/tests/${kept.id}`, { day: day(2), score: 1 }], ["DELETE", `/api/tests/${kept.id}`], ["DELETE", `/api/talks/${talk.id}`], ["POST", "/api/talks", { person_id: a.person.id, day: day(1), text: "x" }],
    ["POST", "/api/people", { class_id: a.made.id, name: "x" }], ["POST", "/api/people/many", { class_id: a.made.id, names: ["x"] }], ["PATCH", `/api/people/${mine.person.id}`, { class_id: a.made.id }], ["POST", "/api/tests", { person_id: a.person.id, kind: "chair", day: day(3), score: 5, how: "tap" }],
    ["GET", `/api/report?class=${a.made.id}&from=2026-01-01&to=2026-12-31`],
  ] as const) expect([m, url, (await t.call(m, url, body)).status]).toEqual([m, url, 404]);
});

test("an owner who doesn't lead the class sees results only with the person's yes", async () => {
  const o = await signUp(), t = await join(o), { person, made } = await classWithPerson(t, "Lupe", { share_ok: false });
  await save(t, person.id, 11);
  expect(await error(await o.call("GET", `/api/people/${person.id}`))).toEqual([403, "Lupe has not agreed to share results beyond their instructor."]);
  const seen = await o.ok("GET", `/api/classes/${made.id}`);
  expect(seen.people[0]).toMatchObject({ tests: [], change: null });
  expect(db().prepare("select after from audit where workspace_id = ? and action = 'test.added'").get(o.ws)).toEqual({ after: JSON.stringify({ day: day(1) }) });
  await t.ok("PATCH", `/api/people/${person.id}`, { share_ok: true });
  expect((await o.ok("GET", `/api/people/${person.id}`)).tests).toHaveLength(1);
});

test("an owner gives a class to an instructor, an instructor can't, and nobody outside can be chosen", async () => {
  const o = await signUp(), t = await join(o), stranger = await signUp(), { made } = await classWithPerson(o, "Walt");
  await o.ok("PATCH", `/api/classes/${made.id}`, { leader_id: t.userId });
  expect((await t.ok("PATCH", `/api/classes/${made.id}`, { leader_id: null })).class.leader_id).toBe(t.userId);
  expect(await error(await o.call("PATCH", `/api/classes/${made.id}`, { leader_id: stranger.userId }))).toEqual([400, "That person is not in this center."]);
  await o.ok("PATCH", `/api/classes/${made.id}`, { leader_id: null });
  expect((await t.ok("GET", "/api/classes")).classes).toHaveLength(0);
});

test("the report has totals and no names, and is refused under five people", async () => {
  const p = await signUp(), { made } = await classWithPerson(p, "=Walt"), url = `/api/report?class=${made.id}&from=2026-01-01&to=2026-12-31`;
  const { people } = await p.ok("POST", "/api/people/many", { class_id: made.id, names: ["Ann", "Ben", "Cy", "Di", "Ed"] });
  for (const [i, x] of people.slice(0, 4).entries()) { await save(p, x.id, 10, 1); await save(p, x.id, 10 + i, 6); }
  expect((await error(await p.get(url)))[1]).toContain("Fewer than five people");
  await save(p, people[4].id, 10, 1); await save(p, people[4].id, 6, 6);
  const text = await (await p.get(url)).text();
  expect(text).toContain("Average at first test,10\r\nAverage at last test,10.4\r\nMore stands,3\r\nSame,1\r\nFewer stands,1");
  expect(text).not.toMatch(/Ann|Ben|Di|Ed\b/);
  expect(text).toContain(`Report,"'=Walt class"`);
});

test("the report's spreadsheet says how many tests are 0 because of the arms", async () => {
  const p = await signUp(), { made } = await classWithPerson(p, "Walt"), { people } = await p.ok("POST", "/api/people/many", { class_id: made.id, names: ["Ann", "Ben", "Cy", "Di", "Ed"] });
  for (const [i, x] of people.entries()) { await save(p, x.id, 8, 1, { arms: i < 2 }); await save(p, x.id, 8, 6, { arms: i === 0 }); }
  const text = await (await p.get(`/api/report?class=${made.id}&from=2026-01-01&to=2026-12-31`)).text();
  expect(text).toContain("First tests that count as 0 because the person used their arms,2\r\nLast tests that count as 0 because the person used their arms,1\r\n");
});

test("deleting a person takes them out of the history, except a name somebody else has", async () => {
  const p = await signUp(), { person, made } = await classWithPerson(p, "Walt"), { people: [twin, bea] } = await p.ok("POST", "/api/people/many", { class_id: made.id, names: ["Walt", "Bea"] });
  await save(p, person.id, 12); await p.ok("PATCH", `/api/people/${bea.id}`, { name: "Beatrice" }); await save(p, bea.id, 9);
  const lines = (name: string) => (db().prepare("select count(*) n from audit where workspace_id = ? and (subject = ? or before like ? or after like ?)").get(p.ws, name, `%"${name}"%`, `%"${name}"%`) as { n: number }).n;
  await p.ok("DELETE", `/api/people/${bea.id}`);
  expect([lines("Bea"), lines("Beatrice")]).toEqual([0, 0]);
  await p.ok("DELETE", `/api/people/${twin.id}`); expect(lines("Walt")).toBeGreaterThan(0);
  await p.ok("DELETE", `/api/people/${person.id}`); expect(lines("Walt")).toBe(0);
  expect(db().prepare("select count(*) n from test where workspace_id = ?").get(p.ws)).toEqual({ n: 0 });
});

test("the sample has a class to test, someone to talk with and enough for a report", async () => {
  const { Browser } = await import("./helpers"), s = new Browser(); await s.ok("POST", "/api/sample");
  const { classes } = await s.ok("GET", "/api/classes"), tue = await s.ok("GET", `/api/classes/${classes.find((c: { name: string }) => c.name.startsWith("Tuesday")).id}`);
  const by = (st: string) => tue.people.filter((x: { change: { standing: string } }) => x.change.standing === st).map((x: { person: { name: string } }) => x.person.name);
  expect(by("down")).toEqual(["Samuel O.", "Walt H."]);
  expect(by("up").length).toBeGreaterThan(0);
  expect((await s.get("/api/report?from=2000-01-01&to=2100-01-01")).status).toBe(200);
});
