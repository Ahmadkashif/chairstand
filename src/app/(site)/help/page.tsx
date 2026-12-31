import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Help", description: "Answers about the camera, the count, the answers and who sees what in chairstand.", alternates: { canonical: "/help" } };
const Q: [string, [string, string][]][] = [
  ["The camera", [
    ["Where do I put the phone?", "To the side of the chair, about ten feet away, level, with head and feet in the picture. The screen tells you what is missing before you start."],
    ["It counts the wrong person.", "It follows one person. Ask others to step out of the picture, also behind the chair, or count by tapping."],
    ["It missed a stand, or gave one too many.", "Change the number before you save. Loose skirts, a walker in front of the legs and dim light make it harder. If it keeps happening for someone, use Tap for them."],
    ["Does it need the internet?", "To open the page and to save, yes. The counting itself happens on the phone. The first time, it fetches the counter, about 17 MB."],
    ["It doesn't say the numbers.", "Turn up the sound. Some devices have no voice of their own. Then it beeps, because we don't send words to an outside voice service."],
  ]],
  ["The test", [
    ["Someone can't get up without using their arms.", "Tick the box and the test is 0. Later tests still show if that changes."],
    ["How often should we test?", "Every three months is common. More than once a month tells you little, because people go up and down by a stand or two anyway."],
    ["Can I use a softer or higher chair?", "Use the same chair every time for the same person. Write it in their note. A higher chair makes the count higher."],
    ["Someone feels unwell or in pain.", "Stop the test. chairstand can't tell whether it is right for anyone to do it. That is for you, them and their doctor."],
  ]],
  ["The answers", [
    ["What is a person's usual?", "The middle one of their last three tests before this one. With two earlier tests, the average."],
    ["When does someone come on the list?", "When they are about three stands under their usual, or about two under it twice in a row. In a drop of one, chance is the likeliest reason."],
    ["Is 11 good for a woman of 78?", "We don't say. Tables for that exist, but they compare people with strangers. We compare each person with themselves."],
    ["Why isn't the one-leg time judged?", "We know of no measurement we trust of how much it jumps from day to day, so we only show it."],
  ]],
  ["Who sees what", [
    ["Who sees a person's results?", "Their instructor. An owner of the center who doesn't lead the class sees them only if the person agreed to that. The owner's full download holds everything, so the owner must look after it."],
    ["Can families log in?", "No. Print the person's own page and give it to them."],
    ["An instructor leaves.", "Remove them on the Center page. They lose access at once. The classes stay, and the owner gives them to someone else."],
  ]],
];
export default function Page() {
  return (
    <main className="help"><h1>Help</h1><p>Something else? <Link href="/contact">Write to us</Link>.</p>
      {Q.map(([t, qs]) => <section key={t}><h2>{t}</h2><div>{qs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>)}</main>
  );
}
