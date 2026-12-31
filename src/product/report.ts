import { report } from "../engine/report.ts";
import type { Workspace } from "../server/workspace.ts";
import { classesOf, classOf, peopleIn, testsOf } from "./people.ts";

/** Counts everyone who was tested, also people who left and people who keep their own results private: only totals come out. */
export function classReport(ws: Workspace, id: string | undefined, from: string, to: string) {
  const classes = id ? [classOf(ws, id)] : classesOf(ws);
  return { title: id ? classes[0].name : "All classes", report: report(classes.flatMap((c) => peopleIn(ws, c.id).map((p) => testsOf(ws, p.id))), from, to) };
}
