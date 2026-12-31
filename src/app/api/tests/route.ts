import { change } from "@/engine/change";
import { addTest, NewTest, testsOf } from "@/product/people";
import { api } from "@/server/api";

export const POST = api(async ({ ws, body }) => { const test = addTest(ws, await body(NewTest)); return { test, change: test.kind === "chair" ? change(testsOf(ws, test.person_id)) : null }; });
