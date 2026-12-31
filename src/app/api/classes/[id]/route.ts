import { type Class, classOf, leaderFor, NewClass, peopleIn, removePerson, seats, teamOf } from "@/product/people";
import { api } from "@/server/api";
import { db } from "@/server/db";

export const GET = api(({ ws, params }) => { const c = classOf(ws, params.id); return { class: c, people: seats(ws, c).map(({ person, tests, change, open }) => ({ person, tests, change: open ? change : null })) }; });
export const PATCH = api(async ({ ws, params, body }) => {
  const old = classOf(ws, params.id), { leader_id, ...rest } = await body(NewClass.partial());
  const now = ws.data.update<Class>("class", old.id, { ...rest, ...(leader_id !== undefined && ws.role === "owner" ? { leader_id: leaderFor(ws, leader_id) } : {}) });
  const who = (id: string | null) => teamOf(ws).find((t) => t.id === id)?.name ?? "nobody";
  if (now.leader_id !== old.leader_id) ws.record("class.given", now.name, who(old.leader_id), who(now.leader_id));
  if (now.name !== old.name || now.note !== old.note) ws.record("class.changed", now.name, { name: old.name, note: old.note }, { name: now.name, note: now.note });
  return { class: now };
});
export const DELETE = api(({ ws, params }) => {
  const c = classOf(ws, params.id);
  db().transaction(() => { for (const p of peopleIn(ws, c.id)) removePerson(ws, p); ws.data.remove("class", c.id); ws.record("class.deleted", c.name); })();
});
