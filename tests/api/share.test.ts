import { expect, test } from "vitest";
import { shareable } from "@/product/shares";
import { db } from "@/server/db";
import { signUp } from "./helpers";

test("nothing about a person can be opened by a link", async () => {
  expect(shareable).toEqual([]);
  const p = await signUp(), { class: made } = await p.ok("POST", "/api/classes", { name: "Monday" });
  for (const kind of ["class", "person", "test", "talk"]) expect([kind, (await p.post("/api/shares", { kind, id: made.id, do: "make" })).status]).toEqual([kind, 400]);
  expect(db().prepare("select count(*) n from share").get()).toEqual({ n: 0 });
});
