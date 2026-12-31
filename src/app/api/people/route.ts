import { addPeople, classesOf, NewPerson, peopleIn } from "@/product/people";
import { api } from "@/server/api";

export const GET = api(({ ws }) => ({ people: classesOf(ws).flatMap((c) => peopleIn(ws, c.id)) }));
export const POST = api(async ({ ws, body }) => {
  const { class_id, name, note, camera_ok, share_ok } = await body(NewPerson);
  return { person: addPeople(ws, class_id, [name], { note, camera_ok: Number(camera_ok), share_ok: Number(share_ok) })[0] };
});
