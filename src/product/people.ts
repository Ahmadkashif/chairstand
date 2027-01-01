import { z } from "zod";
import { type Change, change } from "../engine/change.ts";
import { isDay } from "../engine/days.ts";
import { db } from "../server/db.ts";
import { notFound, Oops } from "../server/errors.ts";
import { assertRoom } from "../server/plans.ts";
import type { Workspace } from "../server/workspace.ts";
import { today } from "../server/zone.ts";

export type Class = { id: string; name: string; note: string; leader_id: string | null };
export type Person = { id: string; class_id: string; name: string; note: string; camera_ok: number; share_ok: number; agreed_on: string | null; gone: number };
export type TestRow = { id: string; person_id: string; kind: "chair" | "balance"; day: string; score: number; arms: number; how: "camera" | "tap" | "typed"; seen: number | null; note: string; by_name: string };
export type TalkRow = { id: string; person_id: string; day: string; text: string; by_name: string };
type Data = Pick<Workspace, "data">;

/** Nobody can write down a day that has not come yet where they are. */
export function notAhead(ws: { id: string }, day: string) { if (day > today(ws)) throw new Oops(400, "That date is in the future"); }
const Past = z.string().refine(isDay, "Choose a date").refine((d) => d >= "2000-01-01", "That date is too long ago");
const Name = z.string().trim().min(1, "Type a name").max(60);

export const NewClass = z.object({ name: Name, note: z.string().trim().max(300).default(""), leader_id: z.string().max(60).nullish() });
export const NewPerson = z.object({ class_id: z.string(), name: Name, note: z.string().trim().max(500).default(""), camera_ok: z.boolean().default(false), share_ok: z.boolean().default(false) });
export const NewPeople = z.object({ class_id: z.string(), names: z.array(Name).min(1, "Type at least one name").max(100, "Add up to 100 at a time") });
export const PersonChange = z.object({ class_id: z.string(), name: Name, note: z.string().trim().max(500), camera_ok: z.boolean(), share_ok: z.boolean(), gone: z.boolean() }).partial();
const Result = z.object({ day: Past, score: z.number("Type a number").min(0, "Can't be under 0"), arms: z.boolean().default(false), note: z.string().trim().max(300).default("") });
export const NewTest = Result.extend({ person_id: z.string(), kind: z.enum(["chair", "balance"]), how: z.enum(["camera", "tap", "typed"]), seen: z.number().int().min(0).max(60).nullish() });
export const TestChange = Result;
export const NewTalk = z.object({ person_id: z.string(), day: Past, text: z.string().trim().min(1, "Write a line about it").max(500) });

export function teamOf(ws: Workspace) {
  return db().prepare("select u.id, u.name from member m join user u on u.id = m.userId where m.organizationId = ? order by u.name").all(ws.id) as { id: string; name: string }[];
}
/** Only an owner may give a class to somebody. An instructor's new class is their own. */
export function leaderFor(ws: Workspace, given: string | null | undefined) {
  if (ws.role !== "owner" || given === undefined) return ws.userId;
  if (!given) return null;
  if (!teamOf(ws).some((t) => t.id === given)) throw new Oops(400, "That person is not in this center.");
  return given;
}
export function classOf(ws: Workspace, id: string): Class {
  const c = ws.data.find<Class>("class", id);
  if (!c || (ws.role !== "owner" && c.leader_id !== ws.userId)) throw notFound("That class");
  return c;
}
export const classesOf = (ws: Workspace) => ws.data.list<Class>("class", { order: "name" }).filter((c) => ws.role === "owner" || c.leader_id === ws.userId);

/** The class's own instructor sees every result. An owner who doesn't lead the class sees only the people who agreed to that. */
export const maySee = (ws: Workspace, c: Class, p: Person) => c.leader_id === ws.userId || (ws.role === "owner" && (!!p.share_ok || !c.leader_id));
export function personOf(ws: Workspace, id: string): Person & { class: Class } {
  const p = ws.data.find<Person>("person", id);
  if (!p) throw notFound("That person");
  const c = ws.data.find<Class>("class", p.class_id);
  if (!c || (ws.role !== "owner" && c.leader_id !== ws.userId)) throw notFound("That person");
  return { ...p, class: c };
}
/** For anything that shows or changes results. */
export function openPerson(ws: Workspace, id: string) {
  const p = personOf(ws, id);
  if (!maySee(ws, p.class, p)) throw new Oops(403, `${p.name} has not agreed to share results beyond their instructor.`);
  return p;
}
export const peopleIn = (ws: Data, classId: string) => ws.data.list<Person>("person", { where: { class_id: classId } }).sort((a, b) => a.name.localeCompare(b.name));
export const testsOf = (ws: Data, personId: string, kind: "chair" | "balance" = "chair") => ws.data.list<TestRow>("test", { where: { person_id: personId, kind }, order: "day" });
export const talksOf = (ws: Data, personId: string) => ws.data.list<TalkRow>("talk", { where: { person_id: personId }, order: "day", desc: true });

export type Seat = { person: Person; tests: TestRow[]; change: Change; open: boolean; talked: string | null };
/** Everyone in a class with where they stand. Results that may not be seen are left out, not only hidden. */
export function seats(ws: Workspace, c: Class): Seat[] {
  return peopleIn(ws, c.id).filter((p) => !p.gone).map((person) => {
    const open = maySee(ws, c, person), tests = open ? testsOf(ws, person.id) : [], last = tests.at(-1)?.day;
    return { person, tests, change: change(tests), open, talked: last ? (talksOf(ws, person.id).find((t) => t.day >= last)?.day ?? null) : null };
  });
}

export function checkResult(kind: "chair" | "balance", r: { score: number; arms: boolean }) {
  if (kind === "chair") {
    if (!Number.isInteger(r.score)) throw new Oops(400, "Stands are whole numbers.");
    if (r.score > 60) throw new Oops(400, "Nobody stands up more than 60 times in 30 seconds. Check the number.");
    if (r.arms) return 0;
  } else if (r.score > 60) throw new Oops(400, "Stop the clock at 60 seconds.");
  return Math.round(r.score * 10) / 10;
}
const taken = "There is already a test for that day. Change or delete that one.";
export function addTest(ws: Workspace, given: z.infer<typeof NewTest>): TestRow {
  const p = openPerson(ws, given.person_id), score = checkResult(given.kind, given), chair = given.kind === "chair";
  notAhead(ws, given.day);
  if (p.gone) throw new Oops(400, `${p.name} has left the class. Bring them back first.`);
  if (given.how === "camera" && !chair) throw new Oops(400, "The camera counts chair stands only.");
  if (given.how === "camera" && !p.camera_ok) throw new Oops(400, `${p.name} has not agreed to the camera. Count by tapping.`);
  if (ws.data.list("test", { where: { person_id: p.id, kind: given.kind, day: given.day } }).length) throw new Oops(409, taken);
  const test = ws.data.insert<TestRow>("test", { person_id: p.id, kind: given.kind, day: given.day, score, arms: chair && given.arms, how: given.how, seen: given.how === "camera" ? (given.seen ?? null) : null, note: given.note, by_name: ws.user.name });
  ws.record("test.added", p.name, undefined, trace(p, test));
  return test;
}
/** The history is read by owners, so it holds a score only if the person agreed to that. */
export const trace = (p: Person, t: TestRow) => ({ day: t.day, ...(p.share_ok ? { [t.kind === "chair" ? "stands" : "seconds"]: t.score } : {}) });
export function testOf(ws: Workspace, id: string) {
  const test = ws.data.find<TestRow>("test", id);
  if (!test) throw notFound("That test");
  return { test, person: openPerson(ws, test.person_id) };
}
export function changeTest(ws: Workspace, id: string, given: z.infer<typeof TestChange>) {
  const { test, person } = testOf(ws, id), score = checkResult(test.kind, given);
  if (given.day !== test.day) notAhead(ws, given.day);
  if (ws.data.list<TestRow>("test", { where: { person_id: person.id, kind: test.kind, day: given.day } }).some((t) => t.id !== id)) throw new Oops(409, taken);
  const now = ws.data.update<TestRow>("test", id, { day: given.day, score, arms: test.kind === "chair" && given.arms, note: given.note });
  ws.record("test.changed", person.name, trace(person, test), trace(person, now));
  return now;
}

export function addPeople(ws: Workspace, classId: string, names: string[], more: Partial<Person> = {}) {
  const c = classOf(ws, classId);
  return db().transaction(() => names.map((name) => {
    assertRoom(ws.id, "people");
    const p = ws.data.insert<Person>("person", { class_id: c.id, name, ...more, agreed_on: more.camera_ok || more.share_ok ? today(ws) : null });
    ws.record("person.added", name, undefined, { class: c.name });
    return p;
  }))();
}

/**
 * Deletes a person and takes them out of the history too: the lines stay, without the name or scores.
 * History lines carry a name, not an id, so names shared with someone else are left alone.
 */
export function removePerson(ws: Workspace, person: Person) {
  db().transaction(() => {
    const names = new Set([person.name]), renamed = db().prepare("select before, after from audit where workspace_id = ? and action = 'person.changed' and before is not null order by id desc").all(ws.id) as { before: string; after: string }[];
    for (const r of renamed) { const was = JSON.parse(r.before) as Person, now = JSON.parse(r.after) as Person; if (names.has(now.name)) names.add(was.name); }
    ws.data.remove("person", person.id);
    for (const other of ws.data.list<Person>("person", { limit: 10_000 })) names.delete(other.name);
    const clean = db().prepare("update audit set subject = 'a deleted person', before = null, after = null where workspace_id = ? and subject = ? and action not like 'class.%'");
    for (const n of names) clean.run(ws.id, n);
    ws.record("person.deleted", "a deleted person");
  })();
}
