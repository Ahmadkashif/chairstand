import { change } from "@/engine/change";
import { classOf, openPerson, type Person, PersonChange, personOf, removePerson, talksOf, testsOf } from "@/product/people";
import { api } from "@/server/api";
import { assertRoom } from "@/server/plans";
import { today } from "@/server/zone";

export const GET = api(({ ws, params }) => { const p = openPerson(ws, params.id), tests = testsOf(ws, p.id); return { person: p, tests, balance: testsOf(ws, p.id, "balance"), talks: talksOf(ws, p.id), change: change(tests) }; });

export const PATCH = api(async ({ ws, params, body }) => {
  const { class: from, ...old } = personOf(ws, params.id), given = await body(PersonChange);
  if (given.gone === false && old.gone) assertRoom(ws.id, "people");
  const to = given.class_id && given.class_id !== from.id ? classOf(ws, given.class_id) : from;
  const agreed = (given.camera_ok !== undefined && Number(given.camera_ok) !== old.camera_ok) || (given.share_ok !== undefined && Number(given.share_ok) !== old.share_ok);
  const now = ws.data.update<Person>("person", old.id, { ...given, ...(agreed ? { agreed_on: today(ws) } : {}) });
  if (now.name !== old.name || now.note !== old.note) ws.record("person.changed", now.name, { name: old.name }, { name: now.name });
  if (agreed) ws.record("consent.changed", now.name, says(old), says(now));
  if (to.id !== from.id) ws.record("person.moved", now.name, from.name, to.name);
  if (now.gone !== old.gone) ws.record(now.gone ? "person.left" : "person.back", now.name);
  return { person: now };
});
const says = (p: Person) => ({ camera: p.camera_ok ? "yes" : "no", sharing: p.share_ok ? "yes" : "no" });

export const DELETE = api(({ ws, params }) => { removePerson(ws, personOf(ws, params.id)); });
