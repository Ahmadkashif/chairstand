import type { Metadata } from "next";
import Link from "next/link";
import { Do } from "@/client/account-forms";
import { Chair, Person } from "@/client/figure";
export const metadata: Metadata = { title: "How it works", description: "A test day with chairstand, from the chair against the wall to the talk afterwards.", alternates: { canonical: "/how-it-works" } };
const FILM: [number, string][] = [[0, "Seated"], [0.35, ""], [0.7, "Over halfway"], [1, "Counted"], [0.5, ""], [0, "Seated again"]];
export default function Page() {
  return (
    <main className="how">
      <div className="how-head"><h1>A test day, start to finish</h1><p>About a minute and a half for each person. You need a phone, a chair and a wall.</p></div>
      <section className="setup"><svg viewBox="0 0 420 150" role="img" aria-label="A chair with its back against a wall, and a phone on a stand about ten feet to the side">
        <path className="wall" d="M0 0H420V124H0z" /><path className="maple" d="M0 124H420V150H0z" /><g transform="translate(20 22)"><Chair /><Person t={0.02} look={3} /></g>
        <path className="phone-stand" d="M352 124 362 70 372 124M362 70V52" /><rect className="phone" x="353" y="24" width="18" height="34" rx="3" /><path className="sight" d="M350 36 112 24M350 44 112 122" /><path className="tape" d="M96 137H356M96 132v10M356 132v10" /><text x="226" y="150" textAnchor="middle">about 10 feet</text></svg>
        <div><h2>Set up once</h2><p>Put a straight chair without arms against the wall, seat about 17 inches high. Stand the phone to the side, level, where it sees head to feet. Keep other people out of the picture: it follows one person at a time.</p></div></section>
      <section className="film"><h2>What counts as a stand</h2><ol>{FILM.map(([t, says], i) => <li key={i}><svg viewBox="8 -13 82 117" aria-hidden="true"><Chair /><Person t={t} look={3} /></svg><span>{says}</span></li>)}</ol>
        <p>Only all the way up counts. Half a stand gets a word on the screen instead of a number. If the clock stops when they are more than halfway up, that one counts. If they push with their arms, you tick a box and the test is 0. These are the rules on the <a href="https://www.nj.gov/humanservices/doas/forms/STEADI-Assessment-30Sec-508.pdf" rel="noreferrer">form from the US health agency CDC</a>.</p></section>
      <section className="after"><div><h2>You have the last word</h2><p>The count is said aloud, or beeped. When time is up you see the number and can change it. The record says what the camera counted and what you wrote.</p></div>
        <div><h2>No camera? Tap.</h2><p>Someone doesn&apos;t want to be on camera, or two people are in the way. Press start and tap at every stand. Or type in numbers from last year&apos;s paper forms.</p></div>
        <div><h2>Then, a talk</h2><p>Whoever dropped by more than their own ups and downs is on your list. Talk with them, write down one line, and they leave the list. There is a page they can take home, or to their doctor.</p></div></section>
      <section className="isnt"><h2>Try the whole day with a made-up class</h2><div className="do-row"><Do path="/api/sample" then="/app">Try it with a sample class</Do> <Link href="/help">Questions people ask</Link></div></section>
    </main>
  );
}
