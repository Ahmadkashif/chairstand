import { afterEach, expect, test, vi } from "vitest";
import { db } from "@/server/db";
import { signUp } from "./helpers";
import { classWithPerson } from "./isolation-cases";

afterEach(() => { vi.useRealTimers(); });
const at = (now: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(now) });

// In the first two the day in UTC is one ahead, and in the last one it is one behind.
test.each([["America/New_York", "2027-01-15T01:00:00Z", "2027-01-14", "2027-01-15"], ["America/Los_Angeles", "2027-01-15T01:00:00Z", "2027-01-14", "2027-01-15"], ["Asia/Tokyo", "2027-01-14T20:00:00Z", "2027-01-15", "2027-01-16"]])("%s: a test and a talk go by the day there", async (zone, now, day, tomorrow) => {
  at(now);
  const p = await signUp(); await p.ok("PUT", "/api/workspace/zone", { zone });
  const { person } = await classWithPerson(p, "Walt"), save = (day: string) => p.post("/api/tests", { person_id: person.id, kind: "chair", day, score: 12, how: "tap" }), talk = (day: string) => p.post("/api/talks", { person_id: person.id, day, text: "Tired" });
  expect(person.agreed_on).toBe(day);
  expect((await talk(tomorrow)).status).toBe(400); expect((await talk(day)).status).toBe(200);
  const no = await save(tomorrow); expect([no.status, (await no.json()).error]).toEqual([400, "That date is in the future"]);
  const { test: t } = await (await save(day)).json();
  expect(t.day).toBe(day);
  expect((await p.call("PATCH", `/api/tests/${t.id}`, { day: tomorrow, score: 12 })).status).toBe(400);
  await p.ok("PATCH", `/api/people/${person.id}`, { share_ok: false });
  expect((await p.ok("GET", `/api/people/${person.id}`)).person.agreed_on).toBe(day);
  expect((await p.get("/api/workspace/export")).headers.get("content-disposition")).toContain(day);
});

test("a new zone doesn't move a day that is already saved, and its test can still be corrected", async () => {
  at("2027-01-14T20:00:00Z");
  const p = await signUp(); await p.ok("PUT", "/api/workspace/zone", { zone: "Asia/Tokyo" });
  const { person } = await classWithPerson(p, "Walt"), { test: t } = await p.ok("POST", "/api/tests", { person_id: person.id, kind: "chair", day: "2027-01-15", score: 12, how: "tap" });
  await p.ok("POST", "/api/talks", { person_id: person.id, day: "2027-01-15", text: "Tired" });
  const saved = () => ["person", "test", "talk"].map((t) => db().prepare(`select * from "${t}" where workspace_id = ?`).all(p.ws)), before = saved();
  for (const zone of ["Pacific/Honolulu", "Pacific/Auckland", "America/New_York"]) { await p.ok("PUT", "/api/workspace/zone", { zone }); expect(saved()).toEqual(before); }
  expect((await p.ok("PATCH", `/api/tests/${t.id}`, { day: "2027-01-15", score: 11 })).test).toMatchObject({ day: "2027-01-15", score: 11 });
});
