import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Print } from "@/client/hall-forms";
import { Stacks } from "@/client/stacks";
import { change, one } from "@/engine/change";
import { sayDay } from "@/engine/days";
import { openPerson, testsOf } from "@/product/people";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "A page to take home" };

export default async function Page({ params }: PageProps<"/app/people/[id]/paper">) {
  const ws = await pageWorkspace(), { id } = await params;
  const p = (() => { try { return openPerson(ws, id); } catch { return null; } })(), tests = p ? testsOf(ws, p.id) : [], c = change(tests);
  if (!p || !tests.length) notFound();
  const last = tests.at(-1)!, off = c.usual === null ? 0 : c.last! - c.usual;
  return (
    <>
      <p className="back"><Link href={`/app/people/${p.id}`}>{p.name}</Link></p><p className="do-row no-print"><Print /></p>
      <article className="paper"><h1>Your chair stands</h1><p className="paper-big">{p.name}</p><p>{ws.name}, {p.class.name}. {sayDay(last.day, true)}</p>
        <p className="paper-big"><b>{one(last.score)}</b> full {last.score === 1 ? "stand" : "stands"} in 30 seconds{last.arms ? ". Using your arms makes the count 0 in this test" : ""}</p>
        <p>{c.arms ? `That does not mean you never got up.${c.usual === null ? " The next test shows how you are doing compared with today." : ` Your own usual is ${one(c.usual)}.`}` : c.usual === null ? "This was your first test. The next one shows how you are doing compared with today." : off === 0 ? `That is the same as your own usual, ${one(c.usual)}.` : `That is ${one(Math.abs(off))} ${off < 0 ? "fewer" : "more"} than your own usual, ${one(c.usual)}. ${c.standing === "same" || c.standing === "watch" ? "People go up and down by this much from day to day." : "That is a bigger change than most people see from day to day."}`}{!c.arms && c.armsBefore && " An earlier test counts as 0 because you used your arms."}</p>
        <Stacks label="Your stands" usual={c.usual} tests={tests.slice(-6)} />
        <p>One chair stands for each time you stood up all the way.</p>
        <p>This is a count, not a medical test. If you have questions about your strength or balance, take this page to your doctor.</p></article>
    </>
  );
}
