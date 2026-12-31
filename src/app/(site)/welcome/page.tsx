import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WorkspaceForm } from "@/client/account-forms";
import { pageUser } from "@/server/page";
export const metadata: Metadata = { title: "Name your center" };
export default async function Page() {
  if (!(await pageUser())) redirect("/sign-in");
  return <main className="page desk"><h1>Name your center</h1><p>Were you invited? Open the link in your invitation instead.</p><WorkspaceForm /></main>;
}
