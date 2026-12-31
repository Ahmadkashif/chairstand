import type { Metadata } from "next";
import Link from "next/link";
import { say } from "@/engine/change";
import { sayDay } from "@/engine/days";
import { classesOf, seats, teamOf } from "@/product/people";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Classes" };

export default async function Page() {
  const ws = await pageWorkspace(), team = teamOf(ws), all = classesOf(ws).map((c) => ({ c, seats: seats(ws, c) }));
  const low = all.flatMap(({ c, seats }) => seats.filter((s) => s.change.standing === "down").map((s) => ({ c, ...s }))), open = low.filter((s) => !s.talked), talked = low.filter((s) => s.talked);
  const closed = all.flatMap((a) => a.seats).filter((s) => !s.open).length;
  return (
    <>
      <div className="head"><h1>Classes</h1><p className="do-row"><Link className="button" href="/app/classes/new">Add a class</Link></p></div>
      {!all.length && <div className="empty"><h2>Start with one class</h2><p>Name it, paste in the names, and hold your first test day. The second test day shows who has changed.</p><p><Link className="button" href="/app/classes/new">Add your first class</Link></p></div>}
      {all.length > 0 && <div className="hall">
        <section className="talk-with" aria-labelledby="tw"><h2 id="tw">To talk with <span>{open.length}</span></h2>
          {open.length ? <ul>{open.map((s) => <li key={s.person.id}><Link href={`/app/people/${s.person.id}`}><b>{s.person.name}</b></Link><p>{say(s.change)}</p><small>{s.c.name}, {sayDay(s.tests.at(-1)!.day)}</small></li>)}</ul> : <p>Nobody is well under their own usual.</p>}
          {talked.length > 0 && <p>Already talked with: {talked.map((s, i) => <span key={s.person.id}>{i > 0 && ", "}<Link href={`/app/people/${s.person.id}`}>{s.person.name}</Link></span>)}</p>}
          {closed > 0 && <p><small>{closed} {closed === 1 ? "person keeps" : "people keep"} their results with their instructor, so this list can&apos;t show if they dropped.</small></p>}
        </section>
        <ul className="class-list">{all.map(({ c, seats }) => { const last = seats.flatMap((s) => s.tests.map((t) => t.day)).sort().at(-1), tested = seats.filter((s) => s.tests.length).length;
          return <li key={c.id}><h2><Link href={`/app/classes/${c.id}`}>{c.name}</Link></h2><p>{c.note}</p><p>{seats.length} {seats.length === 1 ? "person" : "people"}{seats.length > 0 && `, ${tested} tested`}. {last ? `Last test ${sayDay(last, true)}.` : "No test day yet."}{ws.role === "owner" && ` ${c.leader_id ? `With ${team.find((t) => t.id === c.leader_id)?.name}.` : "No instructor yet."}`}</p><p className="do-row"><Link className="button" href={`/app/classes/${c.id}`}>Hold a test day</Link></p></li>; })}</ul>
      </div>}
    </>
  );
}
