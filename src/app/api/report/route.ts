import { z } from "zod";
import { one } from "@/engine/change";
import { isDay } from "@/engine/days";
import { classReport } from "@/product/report";
import { api, download } from "@/server/api";
import { Oops } from "@/server/errors";

const Ask = z.object({ class: z.string().optional(), from: z.string().refine(isDay, "Choose a date"), to: z.string().refine(isDay, "Choose a date") });
/** The report as a spreadsheet, without names. */
export const GET = api(({ ws, req }) => {
  const { class: id, from, to } = Ask.parse(Object.fromEntries(new URL(req.url).searchParams)), { title, report: r } = classReport(ws, id || undefined, from, to);
  if (!r) throw new Oops(400, "Fewer than five people were tested twice in that time, so a report could point at one of them.");
  const cell = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
  const rows = [["Report", cell(title)], ["From", from], ["To", to], ["Test", "Full stands from a chair in 30 seconds"], ["People tested", r.people], ["Tested twice or more", r.twice], ["Average at first test", one(r.before)], ["Average at last test", one(r.after)], ["More stands", r.more], ["Same", r.same], ["Fewer stands", r.fewer], ["First tests that count as 0 because the person used their arms", r.armsBefore], ["Last tests that count as 0 because the person used their arms", r.armsAfter], [], ["First test", "Last test"], ...r.dots.map((d) => [d.before, d.after])];
  return download(new TextEncoder().encode(rows.map((x) => x.join(",")).join("\r\n")), `chairstand-${from}-to-${to}.csv`, "text/csv; charset=utf-8");
});
