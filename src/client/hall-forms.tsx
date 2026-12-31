"use client";
import { useState } from "react";
import { Field, Form } from "./form";
import { send } from "./send";

type Team = { id: string; name: string }[];
const go = (p: string) => { window.location.assign(p); };
const Leader = ({ team, value }: { team: Team; value?: string | null }) => <p data-part="field"><label htmlFor="leader">Instructor</label><select id="leader" name="leader" defaultValue={value ?? ""}><option value="">Nobody yet</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></p>;

export function ClassForm({ team, me, old }: { team?: Team; me?: string; old?: { id: string; name: string; note: string; leader_id: string | null } }) {
  return (
    <Form button={old ? "Save class" : "Add class"} action={async (v) => {
      const body = { name: v.name, note: v.note, ...(team ? { leader_id: v.leader || null } : {}) };
      if (old) { await send(`/api/classes/${old.id}`, body, "PATCH"); window.location.reload(); }
      else { const { class: c } = await send<{ class: { id: string } }>("/api/classes", body); go(`/app/classes/${c.id}`); }
    }}>
      <Field label="Name of the class" name="name" maxLength={60} defaultValue={old?.name} placeholder="Tuesday strength" />
      <Field label="When and where" name="note" maxLength={300} required={false} defaultValue={old?.note} placeholder="Tuesdays at 10, main hall" />
      {team && <Leader team={team} value={old ? old.leader_id : me} />}
    </Form>
  );
}
export function PeopleForm({ classId }: { classId: string }) {
  return (
    <Form button="Add these people" action={async (v) => { await send("/api/people/many", { class_id: classId, names: v.names.split(/\r?\n|,/).map((n) => n.trim()).filter(Boolean) }); window.location.reload(); }}>
      <p data-part="field"><label htmlFor="names">Names, one on each line</label><textarea id="names" name="names" rows={6} required aria-describedby="names-hint" /><small id="names-hint">A first name and an initial is enough.</small></p>
    </Form>
  );
}
export function PersonForm({ person: p, classes }: { person: { id: string; name: string; note: string; class_id: string }; classes: { id: string; name: string }[] }) {
  return (
    <Form button="Save" action={async (v) => { await send(`/api/people/${p.id}`, { name: v.name, note: v.note, class_id: v.class }, "PATCH"); window.location.reload(); }}>
      <Field label="Name" name="name" defaultValue={p.name} maxLength={60} />
      <Field label="Note" name="note" defaultValue={p.note} maxLength={500} required={false} hint="Such as which chair they use. Please don't write down illnesses." />
      <p data-part="field"><label htmlFor="class">Class</label><select id="class" name="class" defaultValue={p.class_id}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></p>
    </Form>
  );
}
export function Agreed({ id, name, camera, share }: { id: string; name: string; camera: boolean; share: boolean }) {
  const [error, setError] = useState(""), [said, setSaid] = useState("");
  const set = (key: string) => async (e: React.ChangeEvent<HTMLInputElement>) => { const box = e.target, on = box.checked; setError(""); try { await send(`/api/people/${id}`, { [key]: on }, "PATCH"); setSaid("Saved."); } catch (x) { box.checked = !on; setError((x as Error).message); } };
  return <div className="agreed">
    <label className="tick"><input type="checkbox" defaultChecked={camera} onChange={set("camera_ok")} /> The camera may count {name}&apos;s stands. No video is kept.</label>
    <label className="tick"><input type="checkbox" defaultChecked={share} onChange={set("share_ok")} /> The center&apos;s owner may see {name}&apos;s results, and that they dropped.</label>
    <p role="status">{said}</p><p role="alert">{error}</p></div>;
}
export function TalkForm({ personId, today }: { personId: string; today: string }) {
  return <Form button="Write it down" action={async (v) => { await send("/api/talks", { person_id: personId, day: v.day, text: v.text }); window.location.reload(); }}>
    <Field label="Day" name="day" type="date" defaultValue={today} max={today} /><Field label="What was said or done" name="text" maxLength={500} placeholder="Had a cold last week. Will test again on the 14th." /></Form>;
}
export function TestLine({ t, says, how }: { t: { id: string; kind: string; day: string; score: number; arms: number; note: string }; says: string; how: string }) {
  const [edit, setEdit] = useState(false), chair = t.kind === "chair";
  if (edit) return <tr><td colSpan={4}><Form button="Save" action={async (v) => { await send(`/api/tests/${t.id}`, { day: v.day, score: Number(v.score), arms: v.arms === "on", note: v.note }, "PATCH"); window.location.reload(); }}>
    <Field label="Day" name="day" type="date" defaultValue={t.day} /><Field label={chair ? "Stands" : "Seconds"} name="score" type="number" min={0} max={60} step={chair ? 1 : 0.1} defaultValue={t.score} />
    {chair && <label className="tick"><input type="checkbox" name="arms" defaultChecked={!!t.arms} /> Pushed up with their arms (0)</label>}<Field label="Note" name="note" required={false} maxLength={300} defaultValue={t.note} /></Form>
    <button type="button" onClick={async () => { await send(`/api/tests/${t.id}`, undefined, "DELETE"); window.location.reload(); }}>Delete this test</button> <button type="button" onClick={() => setEdit(false)}>Close</button></td></tr>;
  return <tr><th scope="row">{says}</th><td>{t.score}{t.arms ? ", used arms" : ""}</td><td>{how}{t.note && `. ${t.note}`}</td><td><button type="button" onClick={() => setEdit(true)}>Edit<span className="hide"> the test of {says}</span></button></td></tr>;
}
export const Print = () => <button type="button" className="main" onClick={() => window.print()}>Print or save as PDF</button>;
