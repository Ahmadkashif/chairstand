import type { Metadata } from "next";
import Link from "next/link";
import { Do } from "@/client/account-forms";
import { Bones, Chair, Person } from "@/client/figure";
import { Hero } from "@/client/hero";
import { Slip } from "@/client/slip";
import { one } from "@/engine/change";
import { report } from "@/engine/report";
import { CLASSES } from "@/product/seed";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const tuesday = CLASSES[0].people, sample = report(tuesday.map((p) => p.scores.map((score, i) => ({ day: `2026-0${i + 1}-01`, score }))), "2026-01-01", "2026-12-31")!;
const UP = [0, 1, 0, 0.55, 1, 0, 0.8, 0, 1, 0.3, 0, 1];

export default function Page() {
  return (
    <main className="home">
      <section className="hero"><div className="hero-words"><h1>Who gets up fewer times than in spring?</h1>
        <p>Stand a phone in the hall. chairstand counts how often each person gets up from a chair in 30 seconds, says the number out loud, and shows you who has dropped.</p>
        <div className="do-row"><Do path="/api/sample" then="/app">Try it with a sample class</Do> <Link href="/how-it-works">See a test day</Link></div></div><Hero /></section>

      <section className="lineup"><h2>Twelve people, one row of chairs</h2>
        <p>Tap a name, press start, and the next name comes up when you save. You keep your eyes on the person, not on a stopwatch and a clipboard.</p>
        <ul aria-label="A sample class">{tuesday.map((p, i) => <li key={p.name}><svg viewBox="8 -13 82 117" aria-hidden="true"><Chair /><Person t={UP[i]} look={i} /></svg><b>{p.name}</b><span>{p.scores.at(-1)}</span></li>)}</ul></section>

      <section className="slipping"><div><h2>Compared with Walt, not with a chart of strangers</h2><p>Everybody has good and bad days, and one stand fewer means nothing. chairstand learns each person&apos;s own usual and speaks up only when a drop is bigger than that. Move the slider and see when it does.</p></div><Slip /></section>

      <section className="keeps"><div><h2>What the phone sees, and what it keeps</h2><p>People in your class will ask. This is the whole answer.</p></div>
        <figure><svg viewBox="0 -14 110 120" role="img" aria-label="The camera picture with a stick figure over a person"><Chair /><Person t={0.7} look={1} /><Bones t={0.7} /></svg><figcaption><b>Sees</b> A person getting up. The picture is read on the phone and gone a moment later.</figcaption></figure>
        <figure><p className="slip-of-paper"><span>Dolores M.</span><span>October 13</span><b>13</b></p><figcaption><b>Keeps</b> A name, a day and a number. No video, no photo, no face. Nobody is filmed without their yes.</figcaption></figure></section>

      <section className="funder"><div className="paper"><h3>Sample Senior Center: chair stands before and after</h3><p>Tuesday strength, made-up sample</p><p className="paper-big">On average <b>{one(sample.before)}</b> stands at the first test and <b>{one(sample.after)}</b> at the last</p><p>{sample.twice} people were tested at least twice. {sample.more} did more stands at their last test, {sample.same} did the same and {sample.fewer} did fewer.</p></div>
        <div><h2>The page your funder asks for</h2><p>Before and after, for a class or the whole center, without a single name on it. Print it or take the numbers as a spreadsheet.</p></div></section>

      <section className="isnt"><div><h2>It counts. You decide.</h2><p>chairstand doesn&apos;t tell anyone they are safe to exercise, and it doesn&apos;t name an illness. It gives you a good reason for a talk.</p><p><Link className="button" href="/sign-up">Create account</Link> <span>30 days free, then from $29 a month for a hall.</span></p></div><svg viewBox="22 28 48 76" aria-hidden="true"><Chair /></svg></section>
    </main>
  );
}
