/**
 * All copy and data for the About story page. Components only render this.
 * Meaning per colour: system = green, database = navy, human = yellow, problem = red, source = blue.
 * Steps and features marked `planned` describe behaviour that is designed but not built yet.
 */

export const HERO = {
  eyebrow: "The use case",
  title: "Migrate an acquired policy block without trusting bad data",
  lead: "An insurer acquires a book of life-insurance policies as a spreadsheet from a legacy system. This demo keeps the good rows live, quarantines the bad ones with a plain-language reason, and puts a person in control of the fix.",
};

export const PROBLEM = {
  eyebrow: "The problem",
  title: "A legacy export is never as clean as it looks",
  lead: "Missing dates, text where a number belongs, codes nobody recognises. Whatever you do with those rows has a cost.",
  cards: [
    {
      title: "Bad rows hide in the sheet",
      text: "Nothing in a spreadsheet stops a wrong value. The mistakes only show up later, in a report or a claim.",
    },
    {
      title: "Loading blindly pollutes live data",
      text: "Once a wrong value is in the policy system, everything downstream trusts it.",
    },
    {
      title: "Dropping rows loses policies",
      text: "Rejecting a row silently means a customer's policy is missing from the book, and nobody knows.",
    },
  ],
};

export const ARCHITECTURE = {
  eyebrow: "Architecture",
  title: "Four pieces, one clear path",
  lead: "A sheet goes in, a backend checks every row, and MongoDB holds two outcomes. The UI reads and edits both.",
  hint: "Hover or select a component to see what it does and which data flows through it.",
  defaultNode: "backend",
  nodes: [
    {
      id: "source",
      kind: "source",
      x: 30,
      y: 170,
      w: 210,
      h: 100,
      title: "Legacy spreadsheet",
      sub: "Excel · LEGACY_PAS",
      tag: "Source",
      text: "One row per policy, exported from the legacy administration system. It is read, never modified.",
      edges: ["source-backend"],
    },
    {
      id: "backend",
      kind: "service",
      x: 310,
      y: 150,
      w: 230,
      h: 140,
      title: "FastAPI backend",
      sub: "Read · map · load",
      tag: "Service",
      text: "Reads the sheet row by row and maps each one to a nested policy document. Rows are written in bulk. Rows that cannot be mapped, or that MongoDB rejects, are sent to quarantine with the reason.",
      edges: ["source-backend", "backend-policies", "backend-quarantine", "ui-backend"],
    },
    {
      id: "policies",
      kind: "db",
      x: 630,
      y: 30,
      w: 240,
      h: 110,
      title: "policies",
      sub: "Live collection",
      tag: "MongoDB",
      text: "Documents that passed schema validation. Saved by policy ID, so loading the same file again updates rather than duplicates.",
      edges: ["backend-policies"],
    },
    {
      id: "quarantine",
      kind: "flag",
      x: 630,
      y: 300,
      w: 240,
      h: 110,
      title: "quarantine",
      sub: "Blocked rows",
      tag: "MongoDB",
      text: "The original row exactly as received, why it failed, where it came from, and its review status. A reload keeps any review already started.",
      edges: ["backend-quarantine"],
    },
    {
      id: "ui",
      kind: "app",
      x: 310,
      y: 340,
      w: 230,
      h: 80,
      title: "Next.js UI",
      sub: "This demo",
      tag: "Application",
      text: "Shows the verdict, the live policies and the blocked rows, and is where a person reviews and fixes them. It talks to the backend over REST.",
      edges: ["ui-backend"],
    },
  ],
  edges: [
    { id: "source-backend", d: "M240 220 L310 220" },
    { id: "backend-policies", d: "M540 195 C590 195 585 85 630 85" },
    { id: "backend-quarantine", d: "M540 245 C590 245 585 355 630 355" },
    { id: "ui-backend", d: "M425 340 L425 290" },
  ],
};

/** `actor` picks the colour: system, database or human. */
export const FLOW = {
  eyebrow: "The migration flow",
  title: "From spreadsheet to a trusted book, step by step",
  lead: "Follow a row through the system. Select a step, or let it play.",
  stages: [
    { id: "read", name: "Read the sheet", actor: "system", actorLabel: "Backend", text: "The backend reads every row of the policy sheet and skips empty lines." },
    { id: "map", name: "Map the row", actor: "system", actorLabel: "Backend", text: "Each flat row becomes a nested policy document, with money and dates converted to real types. A row that cannot be mapped goes straight to quarantine." },
    { id: "validate", name: "Validate", actor: "database", actorLabel: "MongoDB", text: "MongoDB checks each document against the collection's schema. The database, not the app, decides what is allowed in." },
    { id: "split", name: "Go live or quarantine", actor: "database", actorLabel: "MongoDB", text: "Valid documents are saved to policies. Failures are saved to quarantine, untouched, with the reason." },
    { id: "explain", name: "Explain the problem", actor: "system", actorLabel: "Backend", planned: true, text: "Each failure is turned into a plain-language issue: which value is wrong, what was expected and why it matters." },
    { id: "fix", name: "A person fixes it", actor: "human", actorLabel: "Reviewer", planned: true, text: "The reviewer sees the full record with the problem fields marked, edits them, and releases the row to live." },
  ],
};

export const FEATURES = {
  eyebrow: "Why MongoDB",
  title: "The data model does the heavy lifting",
  lead: "Five properties that make this migration simple to build and safe to run.",
  items: [
    {
      id: "document",
      title: "One document per policy",
      summary: "The shape applications actually use",
      text: "A flat spreadsheet row becomes a nested document with the insured, the policy and the migration details together. There are no joins to rebuild it.",
      code: "ReplaceOne({ _id: policyId }, doc)",
    },
    {
      id: "validation",
      title: "Rules live in the database",
      summary: "No path skips the checks",
      text: "Schema validation is enforced by MongoDB itself. The database says no, and the application explains why.",
      code: "bulk_write(ordered=False)",
    },
    {
      id: "flexible",
      title: "Bad data fits too",
      summary: "Store it exactly as received",
      text: "A flexible schema lets the quarantine collection hold a row whatever shape the mistake has, next to the reason it failed and its review status.",
      code: "quarantine.rawRow",
    },
    {
      id: "upsert",
      title: "Safe to repeat",
      summary: "Reload without duplicates",
      text: "Policies upsert by ID and quarantine entries upsert by source row. Review status is only set when an entry is first created, so work already done is kept.",
      code: "$setOnInsert: { review: { status } }",
    },
    {
      id: "types",
      title: "Exact values",
      summary: "Money and dates stay real",
      text: "Amounts are stored as Decimal128 and dates as real dates, so nothing is approximated or kept as text.",
      code: "Decimal128 · ISODate",
    },
  ],
};

export const DATA_MODEL = {
  eyebrow: "Data model",
  title: "Two collections, one reviewed hand-off",
  lead: "Good rows and blocked rows live side by side. Once fixed, a row moves from one to the other.",
  cards: [
    {
      id: "policies",
      actor: "system",
      title: "policies",
      text: "The clean, usable book.",
      chips: ["_id = policyId", "insured", "policy", "migration", "Decimal128", "dates"],
    },
    {
      id: "quarantine",
      actor: "problem",
      title: "quarantine",
      text: "Everything that was blocked, and why.",
      chips: ["sourceFile", "sourceRow", "rawRow", "failure.reason", "failure.details", "review.status", "quarantinedAt"],
    },
  ],
  bridge: "fix + release",
  bridgeNote: "Planned: a fixed row is re-validated and promoted to policies.",
};

export const GOVERNANCE = {
  eyebrow: "Control and trust",
  title: "What keeps the migration accountable",
  lead: "The point is not only to move data. It is to be able to explain what happened to every row.",
  items: [
    { title: "Nothing is lost", text: "Every blocked row is kept exactly as received, with where it came from." },
    { title: "Every block is explained", text: "A failure says which value is wrong and why, in words a non-engineer can act on." },
    { title: "Reviews survive reloads", text: "Reloading the file never resets a review that has already started." },
    { title: "Changes will be traceable", text: "Planned: each fix is recorded with who made it, what changed and when.", planned: true },
  ],
};

export const STACK = {
  eyebrow: "Built with",
  title: "A small, familiar stack",
  chips: ["MongoDB Atlas", "Python", "FastAPI", "pymongo", "openpyxl", "Next.js", "React", "Tailwind CSS", "Via design system"],
  cta: {
    title: "See it on real data",
    text: "Run the migration and watch the rows split.",
    button: "Go to Ingestion",
  },
};
