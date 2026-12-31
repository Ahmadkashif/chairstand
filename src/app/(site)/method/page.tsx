import type { Metadata } from "next";
import Link from "next/link";
import { DROPS, HELD } from "@/product/facts";
export const metadata: Metadata = { title: "How well it counts", description: "chairstand measured on videos set aside beforehand, beside two simpler ways of counting. What was right, what was not, and what we have not tested.", alternates: { canonical: "/method" } };
const Bar = ({ name, n, of, ours }: { name: string; n: number; of: number; ours?: boolean }) => <div className={ours ? "us" : undefined}><b>{name}</b><span className="bar"><i style={{ width: `${Math.max(16, 100 * n / of)}%` }}>{n} of {of}</i></span></div>;
export default function Page() {
  const h = HELD;
  return (
    <main className="method">
      <h1>How well it counts</h1>
      <p className="lead">We counted the stands in every video by eye first. Then we wrote the counter with half of the people, and scored the other half once.</p>
      <section aria-labelledby="a"><h2 id="a">Videos with exactly the right count</h2>
        <div className="bars">{h.stand.map((w, i) => <Bar key={w.name} name={w.name} n={w.right} of={h.videos} ours={!i} />)}</div>
        <div className="cols"><p>{h.videos} videos of {h.people} people, {h.stands} stands. On plain stands, following the head does nearly as well.</p><p>These were healthy adults, most of them young, in one room with one camera. <b>Nobody has measured it on older adults yet.</b> People who rise slowly, or with a walker in front of them, may be harder to count. Watch, and change the number if it is wrong.</p></div></section>
      <section aria-labelledby="b"><h2 id="b">Videos without a single stand, left at 0</h2>
        <div className="bars">{h.other.map((w, i) => <Bar key={w.name} name={w.name} n={w.right} of={h.others} ours={!i} />)}</div>
        <p>The same people walking, or sitting while they reach, drink or throw a ball. Following the head breaks down here: it measures against the video&apos;s own highest and lowest point, so small moves count too, and it invented {h.invented} stands. chairstand invented one, for a person who sat with their legs half hidden by a table.</p></section>
      <section aria-labelledby="c"><h2 id="c">When does a lower number mean something?</h2>
        <div className="cols"><p>One person&apos;s count goes up and down by itself. In a study of 99 healthy older adults the usual wobble was <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6631724/">0.67 stands</a>, and with worn knees <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9539496/">0.97</a>. So we made up 20,000 people who wobble like that and gave each four tests.</p><p>chairstand compares with the middle of the last three tests. It speaks up at about three under, or about two under twice in a row. A drop that comes in two steps is where it finds slightly fewer than the simple rule.</p></div>
        <div className="scroll" tabIndex={0} role="region" aria-label="Rules compared"><table><thead><tr><th scope="col">Of 100 people</th><th scope="col">No change, called anyway</th><th scope="col">Three fewer, found</th><th scope="col">Three fewer in two steps, found</th></tr></thead><tbody>{DROPS.map((d) => <tr key={d.id}><th scope="row">{d.name}</th><td>{d.none}</td><td>{d.once}</td><td>{d.steps}</td></tr>)}</tbody></table></div></section>
      <section aria-labelledby="d"><h2 id="d">How it counts</h2><div className="cols"><p>A program on the phone finds the hips, knees and ankles in each picture. chairstand looks at how high the hips are above the knees, measured in lengths of the lower leg, so the distance to the phone hardly matters. It learns how low this chair is before the first stand.</p>
        <p>A stand counts when the hips get all the way up after being all the way down. Halfway up is not counted, unless the 30 seconds end there. When it loses sight of the person, it says so.</p></div></section>
      <section aria-labelledby="e"><h2 id="e">Where the videos come from</h2><p>VIDIMU, a public set of daily movements by Martínez-Zarzuela and others, <a href="https://zenodo.org/records/15075076">on Zenodo</a>, under the Creative Commons Attribution 4.0 licence. The makers have no part in chairstand. The body-point program is MediaPipe by Google. <Link href="/contact">Ask us</Link> about anything here.</p></section>
    </main>
  );
}
