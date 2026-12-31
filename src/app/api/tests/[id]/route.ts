import { changeTest, TestChange, testOf, trace } from "@/product/people";
import { api } from "@/server/api";

export const PATCH = api(async ({ ws, params, body }) => ({ test: changeTest(ws, params.id, await body(TestChange)) }));
export const DELETE = api(({ ws, params }) => { const { test, person } = testOf(ws, params.id); ws.data.remove("test", test.id); ws.record("test.deleted", person.name, trace(person, test)); });
