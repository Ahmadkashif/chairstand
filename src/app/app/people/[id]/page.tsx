import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Do } from "@/client/account-forms";
import { Agreed, PersonForm, TalkForm, TestLine } from "@/client/hall-forms";
import { Stacks } from "@/client/stacks";
import { Balance } from "@/client/test-day";
import { change, HEADS, say } from "@/engine/change";
import { sayDay } from "@/engine/days";
import { classesOf, maySee, personOf, talksOf, type TestRow, testsOf } from "@/product/people";
import { pageWorkspace } from "@/server/page";
import { today } from "@/server/zone";

export const metadata: Metadata = { title: "Person" };
const how = (t: TestRow) => (t.kind === "balance" ? "Stopwatch" : t.how === "camera" ? (t.arms || t.seen === t.score ? "Camera" : `Camera said ${t.seen}, changed by ${t.by_name}`) : t.how === "tap" ? "Tapped" : "Typed in");

export default async function Page({ params }: PageProps<"/app/people/[id]">) {
  const ws = await pageWorkspace(), { id } = await params;
  const p = (() => { try { return personOf(ws, id); } catch { return null; } })();
  if (!p) notFound();
  const back = <p className="back"><Link href={`/app/classes/${p.class.id}`}>{p.class.name}</Link></p>;
  if (!maySee(ws, p.class, p)) return <>{back}<h1>{p.name}</h1><p>{p.name} keeps results with the instructor. If that changes, the instructor can write it down here.</p></>;
  const day = today(ws), tests = testsOf(ws, p.id), balance = testsOf(ws, p.id, "balance"), talks = talksOf(ws, p.id), c = change(tests);
  return (
    <>
      {back}
      <div className="head"><div><h1>{p.name}</h1><p>{p.gone ? "Has left the class. " : ""}{p.note}</p></div>{tests.length > 0 && <p className="do-row"><Link className="button" href={`/app/people/${p.id}/paper`}>A page for {p.name}</Link></p>}</div>
      <div className="person-top">
        <section className="told" data-state={c.standing}><h2>{HEADS[c.standing]}</h2><p>{say(c)}</p>{!p.gone && <p><Link href={`/app/classes/${p.class.id}`}>Test {p.name} today</Link></p>}</section>
        {tests.length > 0 && <div className="scroll stack-box" tabIndex={0} role="region" aria-label="Chart of tests"><Stacks label={`Stands by ${p.name}`} usual={c.usual} tests={tests.slice(-8).map((t, i, a) => ({ ...t, mark: i === a.length - 1 && (c.standing === "down" || c.standing === "up" || c.standing === "watch") ? c.standing : undefined }))} /></div>}
      </div>
      <div className="two">
        <section aria-labelledby="talks"><h2 id="talks">Talks</h2>{talks.length > 0 && <ul className="lines">{talks.map((t) => <li key={t.id}><b>{sayDay(t.day, true)}</b> {t.text} <small>{t.by_name}</small> <Do path={`/api/talks/${t.id}`} method="DELETE" confirm="Delete this note?">Delete</Do></li>)}</ul>}<TalkForm personId={p.id} today={day} /></section>
        <section aria-labelledby="agreed"><h2 id="agreed">What {p.name} agreed to</h2><p>Ask first, then tick.{p.agreed_on && ` Last changed ${sayDay(p.agreed_on, true)}.`}</p><Agreed id={p.id} name={p.name} camera={!!p.camera_ok} share={!!p.share_ok} /></section>
      </div>
      {tests.length > 0 && <section aria-labelledby="all"><h2 id="all">All chair stand tests</h2><div className="scroll" tabIndex={0} role="region" aria-labelledby="all"><table><thead><tr><th scope="col">Day</th><th scope="col">Stands</th><th scope="col">Counted by</th><th scope="col"><span className="hide">Change</span></th></tr></thead><tbody>{[...tests].reverse().map((t) => <TestLine key={t.id} t={t} says={sayDay(t.day, true)} how={how(t)} />)}</tbody></table></div></section>}
      <section aria-labelledby="bal"><h2 id="bal">Standing on one leg</h2><p>By stopwatch, up to 60 seconds, next to something firm to hold. We show the times and don&apos;t judge them, because we know of no good measure of how much they jump from day to day.</p>
        {balance.some((t) => t.day === day) ? <p>Timed today.</p> : <Balance personId={p.id} today={day} />}
        {balance.length > 0 && <div className="scroll" tabIndex={0} role="region" aria-label="All one-leg times"><table><thead><tr><th scope="col">Day</th><th scope="col">Seconds</th><th scope="col">Counted by</th><th scope="col"><span className="hide">Change</span></th></tr></thead><tbody>{[...balance].reverse().map((t) => <TestLine key={t.id} t={t} says={sayDay(t.day, true)} how={how(t)} />)}</tbody></table></div>}</section>
      <section className="tidy"><details><summary>Change name, note or class</summary><PersonForm person={{ id: p.id, name: p.name, note: p.note, class_id: p.class_id }} classes={classesOf(ws).map(({ id, name }) => ({ id, name }))} /></details>
        <p className="do-row">{p.gone ? <Do path={`/api/people/${p.id}`} method="PATCH" body={{ gone: false }}>Bring back</Do> : <Do path={`/api/people/${p.id}`} method="PATCH" body={{ gone: true }}>Has left the class</Do>} <Do path={`/api/people/${p.id}`} method="DELETE" confirm={`Delete ${p.name} with every test and note? This can't be undone.`} then={`/app/classes/${p.class.id}`}>Delete person</Do></p></section>
    </>
  );
}
