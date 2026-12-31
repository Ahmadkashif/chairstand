import type { Metadata } from "next";
import { ContactForm } from "@/client/contact";
export const metadata: Metadata = { title: "Contact", description: "Write to the people behind chairstand.", alternates: { canonical: "/contact" } };
export default function Page() {
  return <main className="page desk"><h1>Contact</h1><p>Please don&apos;t send names or results of people in your classes here.</p><ContactForm /></main>;
}
