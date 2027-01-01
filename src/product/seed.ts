import { addWeeks } from "../engine/days.ts";
import { record } from "../server/audit.ts";
import { db } from "../server/db.ts";
import type { Scoped } from "../server/scoped.ts";
import { type Class, type Person, type TestRow, trace } from "./people.ts";
import { today } from "../server/zone.ts";

type One = { name: string; note?: string; scores: number[]; camera?: false; share?: false; fixed?: [at: number, seen: number]; balance?: number[]; talk?: string };
/** Weeks before today of each test day, oldest first. */
const DAYS = [52, 39, 26, 13, 2];
export const CLASSES: { name: string; note: string; days: number[]; people: One[] }[] = [
  { name: "Tuesday strength", note: "Tuesdays at 10, main hall", days: DAYS, people: [
    { name: "Walt H.", note: "Uses the chair by the window.", scores: [14, 13, 14, 14, 10], balance: [21.4, 19.8, 12.1] },
    { name: "Dolores M.", scores: [9, 10, 10, 12, 13] },
    { name: "Irene K.", scores: [12, 12, 11, 12, 12] },
    { name: "Samuel O.", note: "Joined in the spring.", scores: [11, 9, 9] , talk: "New knee brace rubs. Will try without it next time." },
    { name: "Bea T.", scores: [15, 16, 15, 17, 16], fixed: [3, 16] },
    { name: "Ruth A.", scores: [8, 8, 9, 8, 6] },
    { name: "Hiro N.", scores: [13, 14, 13, 13, 14] },
    { name: "Marguerite D.", scores: [10, 11, 10, 11, 11], camera: false },
    { name: "Carl J.", scores: [7, 9, 9, 10, 11] },
    { name: "Lupe R.", scores: [11, 11, 12, 11, 12], share: false },
    { name: "Edith P.", scores: [6, 5, 7, 6, 6] },
    { name: "George W.", note: "First test two weeks ago.", scores: [12] },
  ] },
  { name: "Friday gentle movement", note: "Fridays at 2, garden room", days: [24, 12], people: [
    { name: "Pearl S.", scores: [6, 7] }, { name: "Otis B.", scores: [8, 8] }, { name: "Nadia F.", scores: [5, 7] }, { name: "Vern C.", scores: [9, 8] }, { name: "June L.", scores: [7, 9] }, { name: "Alma G.", scores: [] },
  ] },
];

/** Fills a sample center. Used by "try it with sample data" and by `npm run seed`. Every name and number is made up. */
export function seedSample({ id, data }: { id: string; data: Scoped }) {
  const user = db().prepare("select u.id, u.name from member m join user u on u.id = m.userId where m.organizationId = ? limit 1").get(id) as { id: string; name: string } | undefined;
  const now = today({ id }), by = user?.name ?? "Instructor", past: { day: string; action: string; subject: string; after?: unknown }[] = [];
  db().transaction(() => {
    db().prepare("update organization set name = ? where id = ?").run("Sample Senior Center", id);
    for (const c of CLASSES) {
      const made = data.insert<Class>("class", { name: c.name, note: c.note, leader_id: user?.id ?? null });
      past.push({ day: addWeeks(now, -c.days[0]), action: "class.added", subject: c.name });
      for (const p of c.people) {
        const days = c.days.slice(c.days.length - p.scores.length), began = addWeeks(now, -(days[0] ?? 1));
        const person = data.insert<Person>("person", { class_id: made.id, name: p.name, note: p.note ?? "", camera_ok: p.camera === false ? 0 : 1, share_ok: p.share === false ? 0 : 1, agreed_on: began });
        past.push({ day: began, action: "person.added", subject: p.name, after: { class: c.name } });
        const add = (row: Partial<TestRow>) => { const t = data.insert<TestRow>("test", { person_id: person.id, by_name: by, ...row }); past.push({ day: t.day, action: "test.added", subject: p.name, after: trace(person, t) }); };
        p.scores.forEach((score, i) => { const camera = p.camera !== false; add({ kind: "chair", day: addWeeks(now, -days[i]), score, how: camera ? "camera" : "tap", seen: camera ? (p.fixed?.[0] === i ? p.fixed[1] : score) : null }); });
        p.balance?.forEach((score, i, a) => add({ kind: "balance", day: addWeeks(now, -c.days[c.days.length - a.length + i]), score, how: "tap" }));
        if (p.talk) { const day = addWeeks(now, -1); data.insert("talk", { person_id: person.id, day, text: p.talk, by_name: by }); past.push({ day, action: "talk.added", subject: p.name, after: { day } }); }
      }
    }
    const put = db().prepare("update audit set at = ? where id = (select max(id) from audit where workspace_id = ?)");
    past.sort((a, b) => a.day.localeCompare(b.day)).forEach((e, i) => {
      record({ workspaceId: id, userId: user?.id ?? null, userName: by }, e.action, e.subject, undefined, e.after);
      put.run(e.day >= now ? new Date(Date.now() - (past.length - i) * 1000).toISOString() : `${e.day}T15:${String(Math.floor(i / 60) % 60).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}.000Z`, id);
    });
  })();
}
