import type { Metadata } from "next";
import Link from "next/link";
import { product } from "@config";
import { Chair, Person } from "@/client/figure";
export const metadata: Metadata = { title: "Pricing", description: "From $29 a month for one hall. 30 days free, no card.", alternates: { canonical: "/pricing" } };
const WHO: Record<string, string> = { site: "One room, a few classes.", center: "A senior center with a full week.", group: "A city, a county or a chain of gyms." };
export default function Page() {
  return (
    <main className="prices">
      <div className="prices-head"><div><h1>One price for the hall</h1><p>Every plan does everything. Nobody pays by the test, and people who leave a class stop counting.</p></div><svg viewBox="0 -13 330 117" aria-hidden="true">{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 80} 0)`}><Chair />{i < 3 && <Person t={[1, 0.4, 0][i]} look={i + 2} />}</g>)}</svg></div>
      <div className="scroll" tabIndex={0} role="region" aria-label="Plans"><table className="plans"><thead><tr><th scope="col"><span className="hide">Plan</span></th>{product.plans.map((p) => <th scope="col" key={p.id}>{p.name}<small>{WHO[p.id]}</small></th>)}</tr></thead>
        <tbody><tr className="amount"><th scope="row">A month</th>{product.plans.map((p) => <td key={p.id}>${p.monthly}</td>)}</tr><tr><th scope="row">People in classes</th>{product.plans.map((p) => <td key={p.id}>{p.limits.people.toLocaleString("en-US")}</td>)}</tr><tr><th scope="row">Staff who sign in</th>{product.plans.map((p) => <td key={p.id}>{p.limits.members}</td>)}</tr></tbody></table></div>
      <div className="prices-foot"><section><h2>First 30 days free</h2><p>Room for {product.trial.limits.people} people and {product.trial.limits.members} staff, and no card. That is one test day now and one in a month.</p><p><Link className="button" href="/sign-up">Create account</Link></p></section>
        <section><h2>If you stop paying</h2><p>You can still read, print and download everything. You can&apos;t add new tests until you choose a plan.</p></section></div>
    </main>
  );
}
