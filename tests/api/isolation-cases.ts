import { pdf, type Person, upload } from "./helpers";

/** A class with one person who agreed to everything, for tests. */
export async function classWithPerson(p: Person, name = "SECRET-A", more: Record<string, unknown> = {}) {
  const { class: made } = await p.ok("POST", "/api/classes", { name: `${name} class` });
  const { person } = await p.ok("POST", "/api/people", { class_id: made.id, name, camera_ok: true, share_ok: true, ...more });
  return { made, person };
}
const test = (p: Person, id: string) => p.ok("POST", "/api/tests", { person_id: id, kind: "chair", day: "2026-10-01", score: 12, how: "tap", note: "SECRET-A" });

/**
 * One line for each address with an id in it. `make` creates the thing as its owner and returns its address.
 * The isolation test tries every method on it from another workspace. A route that is missing here fails the test.
 */
export const cases: Record<string, { make: (p: Person) => Promise<string>; change?: unknown }> = {
  "/api/files/[id]": { make: async (p) => `/api/files/${(await p.ok("POST", "/api/files", upload("secret.pdf", pdf))).file.id}` },
  "/api/classes/[id]": { make: async (p) => `/api/classes/${(await classWithPerson(p)).made.id}`, change: { name: "stolen" } },
  "/api/people/[id]": { make: async (p) => `/api/people/${(await classWithPerson(p)).person.id}`, change: { name: "stolen" } },
  "/api/tests/[id]": { make: async (p) => `/api/tests/${(await test(p, (await classWithPerson(p)).person.id)).test.id}`, change: { day: "2026-10-02", score: 1 } },
  "/api/talks/[id]": { make: async (p) => `/api/talks/${(await p.ok("POST", "/api/talks", { person_id: (await classWithPerson(p)).person.id, day: "2026-10-01", text: "SECRET-A" })).talk.id}` },
};

/** Routes that do not need a workspace. Everything else must answer 401 to a stranger. */
export const open = ["/api/auth/[...all]", "/api/health", "/api/sample", "/api/billing/webhook", "/api/contact"];
