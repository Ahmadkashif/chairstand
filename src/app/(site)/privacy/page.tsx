import type { Metadata } from "next";
import Link from "next/link";
/* DRAFT. A lawyer must read this page before launch, with US state health data laws (such as Washington's My Health My Data Act), biometric privacy laws (such as Illinois BIPA), HIPAA where a health plan pays, and UK and EU GDPR in mind. */
export const metadata: Metadata = { title: "Privacy", description: "What chairstand keeps about people in a class, what the camera does, and how to delete it.", alternates: { canonical: "/privacy" } };
export default function Page() {
  return (
    <main className="words page">
      <h1>Privacy</h1>
      <h2>The camera</h2><p>The picture is read on the phone or computer that films, by a program we send to it. It finds the hips, knees and ankles and works out how far up the person is. No picture, video or body position is sent to us or anyone else, and none is stored. A video you choose from your device is read in the same way and stays there.</p>
      <h2>About a person in a class</h2>
      <ul><li>A name or nickname, and a note if the instructor writes one.</li><li>Each test: the day, the number, how it was counted, and who saved it.</li><li>What the person agreed to, and when.</li><li>Notes of talks about a test.</li></ul>
      <p>We don&apos;t ask for a birthday, address, photo or illness. Please don&apos;t type them in.</p>
      <h2>About staff</h2><ul><li>Name, email address and a scrambled password.</li><li>A history of who changed what in the center.</li><li>If the center pays, our payment company handles the card. We never see its number.</li></ul>
      <h2>Who sees it</h2><p>The instructor of the class. An owner of the center who doesn&apos;t lead that class sees a person&apos;s results on screen only if the person agreed. The owner can also download all of the center&apos;s data. Other centers see nothing. We look only when you ask us for help, or when the law makes us.</p>
      <h2>What we use it for</h2><p>To show you the results and to keep the service safe. No advertising, no tracking by other companies, no sale of data, and no training of models with it.</p>
      <h2>Cookies</h2><p>One, to keep you signed in. Your choice of sound stays in your browser.</p>
      <h2>How long</h2><ul><li>Until the test, the person or the center is deleted. Deleting a person deletes everything kept with them and takes their name and numbers out of the history. Only if somebody else has the same name do those history lines stay.</li><li>Sample centers: 24 hours.</li><li>Backups are replaced on a schedule, so deleted data leaves them later.</li></ul>
      <h2>Your rights</h2><p>Staff can see, correct, download and delete data in the app. If you take part in a class, ask your center first. If that doesn&apos;t help, <Link href="/contact">write to us</Link>.</p>
    </main>
  );
}
