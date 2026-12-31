import { openPerson, type TalkRow } from "@/product/people";
import { api } from "@/server/api";
import { notFound } from "@/server/errors";

export const DELETE = api(({ ws, params }) => {
  const talk = ws.data.find<TalkRow>("talk", params.id);
  if (!talk) throw notFound("That note");
  const p = openPerson(ws, talk.person_id);
  ws.data.remove("talk", talk.id); ws.record("talk.deleted", p.name, { day: talk.day });
});
