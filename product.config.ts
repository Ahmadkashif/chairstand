/** Everything a product changes first. Safe to import anywhere: no secrets here. */
export type Limits = { members: number; storageMb: number } & Record<string, number>;
export type Plan = {
  id: string;
  name: string;
  /** Shown to buyers. The amount charged is set in Stripe under the price id. */
  monthly: number;
  currency: string;
  /** Name of the environment variable that holds the Stripe price id. */
  stripePriceEnv?: string;
  limits: Limits;
};

export const product = {
  name: "chairstand",
  /** Short, lower case. Used for cookies and file names. */
  slug: "chairstand",
  port: 5213,
  trialDays: 30,
  /** What a new workspace gets during its trial, and what a sample workspace gets. */
  trial: { id: "trial", name: "Free trial", monthly: 0, currency: "USD", limits: { members: 10, people: 200, storageMb: 1 } } as Plan,
  plans: [
    { id: "site", name: "One hall", monthly: 29, currency: "USD", stripePriceEnv: "STRIPE_PRICE_SITE", limits: { members: 3, people: 100, storageMb: 1 } },
    { id: "center", name: "Center", monthly: 79, currency: "USD", stripePriceEnv: "STRIPE_PRICE_CENTER", limits: { members: 12, people: 500, storageMb: 1 } },
    { id: "group", name: "Several sites", monthly: 199, currency: "USD", stripePriceEnv: "STRIPE_PRICE_GROUP", limits: { members: 60, people: 2500, storageMb: 1 } },
  ] as Plan[],
  uploads: {
    maxMb: 20,
    /** Checked against the bytes of the file, not its name. */
    types: ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/csv", "text/plain",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  },
};
