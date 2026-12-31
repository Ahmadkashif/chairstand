import { db } from "../server/db.ts";

/** How to count each limit of your own in product.config.ts. "members" and "storageMb" are counted by the kit. People who left don't count. */
export const counters: Record<string, (workspaceId: string) => number> = {
  people: (id) => (db().prepare("select count(*) n from person where workspace_id = ? and gone = 0").get(id) as { n: number }).n,
};
