import type { Metadata } from "next";
import Link from "next/link";
import { ClassForm } from "@/client/hall-forms";
import { teamOf } from "@/product/people";
import { pageWorkspace } from "@/server/page";
export const metadata: Metadata = { title: "Add a class" };
export default async function Page() { const ws = await pageWorkspace(); return <><p className="back"><Link href="/app">Classes</Link></p><h1>Add a class</h1><ClassForm team={ws.role === "owner" ? teamOf(ws) : undefined} me={ws.userId} /></>; }
