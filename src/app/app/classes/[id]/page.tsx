import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Do } from "@/client/account-forms";
import { ClassForm, PeopleForm } from "@/client/hall-forms";
import { TestDay } from "@/client/test-day";
import { HEADS } from "@/engine/change";
import { sayDay } from "@/engine/days";
import { classOf, peopleIn, seats, teamOf } from "@/product/people";
import { pageWorkspace } from "@/server/page";
import { today } from "@/server/zone";

export const metadata: Metadata = { title: "Test day" };

export default async function Page({ params }: PageProps<"/app/classes/[id]">) {
  const ws = await pageWorkspace(), { id } = await params, day = today(ws);
  const c = (() => { try { return classOf(ws, id); } catch { return null; } })();
  if (!c) notFound();
  const all = seats(ws, c), gone = peopleIn(ws, c.id).filter((p) => p.gone), dropped = all.filter((s) => s.change.standing === "down" || s.change.standing === "watch");
  return (
    <>
      <p className="back"><Link href="/app">Classes</Link></p>
      <div className="head"><div><h1>{c.name}</h1><p>{c.note}</p></div>{all.length > 0 && <p className="do-row"><Link href={`/app/report?class=${c.id}`}>Before and after report</Link></p>}</div>
      {all.length ? <TestDay today={day} people={all.map((s) => ({ id: s.person.id, name: s.person.name, camera: !!s.person.camera_ok, open: s.open, done: s.tests.find((t) => t.day === day)?.score ?? null, last: s.tests.length ? `last ${s.tests.at(-1)!.score}` : null }))} />
        : <div className="empty"><h2>Who comes to this class?</h2><PeopleForm classId={c.id} /></div>}
      {all.length > 0 && <section className="results" aria-labelledby="res"><h2 id="res">Where everyone stands</h2>
        <div className="scroll" tabIndex={0} role="region" aria-labelledby="res"><table><thead><tr><th scope="col">Name</th><th scope="col">Stands</th><th scope="col">Usual before</th><th scope="col">Answer</th><th scope="col">Last test</th></tr></thead><tbody>{all.map((s) => <tr key={s.person.id} data-state={s.change.standing}><th scope="row">{s.open ? <Link href={`/app/people/${s.person.id}`}>{s.person.name}</Link> : s.person.name}</th>{s.open ? <><td>{s.change.last ?? ""}{s.change.arms && ", used arms"}</td><td>{s.change.usual === null ? "" : Math.round(s.change.usual * 10) / 10}</td><td className="answer">{HEADS[s.change.standing]}</td><td>{s.tests.length ? sayDay(s.tests.at(-1)!.day, true) : ""}</td></> : <td colSpan={4}>Kept with their instructor</td>}</tr>)}</tbody></table></div>
        {!dropped.length && <p>Nobody is under their own usual by more than chance explains.</p>}</section>}
      {all.length > 0 && <section className="tidy"><details><summary>Add more people</summary><PeopleForm classId={c.id} /></details></section>}
      {gone.length > 0 && <section className="tidy"><h2>Left the class</h2><ul>{gone.map((p) => <li key={p.id}><Link href={`/app/people/${p.id}`}>{p.name}</Link></li>)}</ul></section>}
      <section className="tidy"><details><summary>Change or delete the class</summary><ClassForm team={ws.role === "owner" ? teamOf(ws) : undefined} old={c} /><Do path={`/api/classes/${c.id}`} method="DELETE" confirm={`Delete ${c.name} with everyone in it and all their tests? This can't be undone.`} then="/app">Delete class</Do></details></section>
    </>
  );
}
