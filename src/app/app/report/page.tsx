import type { Metadata } from "next";
import Link from "next/link";
import { Print } from "@/client/hall-forms";
import { one } from "@/engine/change";
import { addWeeks, isDay, sayDay } from "@/engine/days";
import { armsLine, FEWEST } from "@/engine/report";
import { classesOf } from "@/product/people";
import { classReport } from "@/product/report";
import { pageWorkspace } from "@/server/page";
import { today } from "@/server/zone";

export const metadata: Metadata = { title: "Before and after" };

export default async function Page({ searchParams }: PageProps<"/app/report">) {
  const ws = await pageWorkspace(), q = await searchParams, pick = (k: string, or: string) => (typeof q[k] === "string" && isDay(q[k]) ? q[k] : or), to = pick("to", today(ws)), from = pick("from", addWeeks(to, -52));
  const classes = classesOf(ws), id = classes.find((c) => c.id === q.class)?.id, { title, report: r } = classReport(ws, id, from, to), top = r ? Math.max(8, ...r.dots.flatMap((d) => [d.before, d.after])) : 0;
  return (
    <>
      <div className="head no-print"><h1>Before and after</h1><p>For a funder or a board. It has no names. Each person&apos;s first and last test in the time you choose are compared.</p></div>
      <form className="ask no-print" method="get"><label>Class<select name="class" defaultValue={id ?? ""}><option value="">All classes</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>From<input type="date" name="from" defaultValue={from} /></label><label>To<input type="date" name="to" defaultValue={to} /></label><button type="submit">Show</button></form>
      {!r ? <div className="empty"><h2>Not enough tests yet</h2><p>At least {FEWEST} people need two tests in this time. With fewer, a report could point at one of them.</p><p><Link href="/app">Hold a test day</Link></p></div> : <>
        <p className="do-row no-print"><Print /> <a href={`/api/report?${new URLSearchParams({ ...(id ? { class: id } : {}), from, to })}`} download>Download as a spreadsheet</a></p>
        <article className="paper report"><h2>{ws.name}: chair stands before and after</h2><p>{title}, {sayDay(from, true)} to {sayDay(to, true)}</p>
          <p className="paper-big">On average <b>{one(r.before)}</b> stands at the first test and <b>{one(r.after)}</b> at the last</p>
          <p>{r.twice} people were tested at least twice. {r.more} did more stands at their last test, {r.same} did the same and {r.fewer} did fewer. {r.people - r.twice > 0 && `${r.people - r.twice} more ${r.people - r.twice === 1 ? "was" : "were"} tested once and ${r.people - r.twice === 1 ? "is" : "are"} not counted here.`}</p>
          {armsLine(r) && <p>{armsLine(r)}</p>}
          <svg className="pairs" viewBox={`0 0 ${r.dots.length * 26 + 30} 190`} style={{ maxWidth: r.dots.length * 40 + 60 }} role="img" aria-label="Each person's first and last test, lowest first test on the left">
            {[0, 5, 10, 15, 20, 25, 30].filter((n) => n <= top).map((n) => <g key={n}><path className="floor-line" d={`M22 ${170 - n / top * 150}H${r.dots.length * 26 + 30}`} /><text className="d" x="10" y={174 - n / top * 150}>{n}</text></g>)}
            {r.dots.map((d, i) => { const x = 38 + i * 26, y = (n: number) => 170 - n / top * 150; return <g key={i}><path className="between" d={`M${x} ${y(d.before)}V${y(d.after)}`} /><circle className="was" cx={x} cy={y(d.before)} r="4" /><circle className="is" cx={x} cy={y(d.after)} r="6" /></g>; })}
          </svg>
          <p>Small open dot: first test. Large dot: last test.</p>
          <p>The test: full stands from a chair in 30 seconds, arms crossed. One person&apos;s count goes up and down by a stand or two from day to day. There was no comparison group, so this report can&apos;t say the class caused the change.</p></article></>}
    </>
  );
}
