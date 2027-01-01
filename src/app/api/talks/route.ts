import { NewTalk, notAhead, openPerson, type TalkRow } from "@/product/people";
import { api } from "@/server/api";

export const POST = api(async ({ ws, body }) => {
  const given = await body(NewTalk), p = openPerson(ws, given.person_id);
  notAhead(ws, given.day);
  const talk = ws.data.insert<TalkRow>("talk", { ...given, by_name: ws.user.name });
  ws.record("talk.added", p.name, undefined, { day: talk.day });
  return { talk };
});
