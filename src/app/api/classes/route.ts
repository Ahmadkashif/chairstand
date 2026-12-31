import { type Class, classesOf, leaderFor, NewClass } from "@/product/people";
import { api } from "@/server/api";

export const GET = api(({ ws }) => ({ classes: classesOf(ws) }));
export const POST = api(async ({ ws, body }) => {
  const given = await body(NewClass), made = ws.data.insert<Class>("class", { name: given.name, note: given.note, leader_id: leaderFor(ws, given.leader_id) });
  ws.record("class.added", made.name);
  return { class: made };
});
