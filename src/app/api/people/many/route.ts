import { addPeople, NewPeople } from "@/product/people";
import { api } from "@/server/api";

/** A whole class at once. Nobody has agreed to anything yet, so they start without the camera. */
export const POST = api(async ({ ws, body }) => { const { class_id, names } = await body(NewPeople); return { people: addPeople(ws, class_id, names) }; });
