import type { Metadata } from "next";
import Link from "next/link";
/* DRAFT. A lawyer must read this page before launch. */
export const metadata: Metadata = { title: "Terms", description: "The agreement between chairstand and the centers that use it.", alternates: { canonical: "/terms" } };
export default function Page() {
  return (
    <main className="words page">
      <h1>Terms</h1>
      <h2>Who this is for</h2><p>Senior centers, gyms and programs that lead fitness classes for older adults, and the staff who work there. The center holds the account.</p>
      <h2>What you agree to do</h2>
      <ul><li>Decide yourself who may take a test, watch them while they do it, and stop if something is wrong.</li><li>Ask each person before you use the camera or share their results, and write down their answer truthfully.</li><li>Check the count before you save it.</li><li>Not use a result as the only reason to refuse someone a class, a service or insurance.</li></ul>
      <h2>What the numbers mean</h2><p>chairstand counts and compares. It can be wrong. It is not a medical device, it gives no diagnosis, and it doesn&apos;t say whether anyone is safe to exercise or likely to be hurt.</p>
      <h2>Paying</h2><p>Plans are paid by the month and renew until you cancel. When a trial or plan ends you can still read, export and delete your data.</p>
      <h2>Your data stays yours</h2><p>Names, tests and notes belong to you. We store them only to run the service. See the <Link href="/privacy">privacy page</Link>.</p>
      <h2>Ending</h2><p>You can delete your center at any time. We may close an account that breaks these terms, after telling you why.</p>
      <h2>Our responsibility</h2><p>We work to keep the service running and your data safe, but we can&apos;t promise it will never stop or make a mistake. Nothing here takes away rights the law gives you.</p>
    </main>
  );
}
