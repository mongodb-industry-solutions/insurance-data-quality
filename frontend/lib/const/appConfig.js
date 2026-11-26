export const APP_NAME = "Migration Data Quality";
export const APP_TAGLINE = "Acquired life-insurance block · legacy policy migration";

/** Context chips shown in the header. Batch date comes from data/sample/policydataModel.json. */
export const CONTEXT_CHIPS = [
  { id: "file", icon: "File", label: "Source file", value: "acquired_block_policy_data.xlsx" },
  { id: "batch", icon: "Clock", label: "Batch date", value: "2026-06-30" },
  { id: "system", icon: "Database", label: "Source system", value: "LEGACY_PAS" },
];

/** Worksheet the backend reads (SHEET_NAME in backend/db/policy_loader.py). */
export const SOURCE_SHEET = "Migrated_Policies";

export const OVERVIEW_TAB_ID = "overview";
export const INGESTION_TAB_ID = "ingestion";
export const POLICIES_TAB_ID = "policies";
export const DATA_MODEL_TAB_ID = "data-model";
export const AUDIT_TAB_ID = "audit-trail";
export const ABOUT_TAB_ID = "about";
export const DEFAULT_TAB_ID = OVERVIEW_TAB_ID;
export const QUARANTINE_TAB_ID = "quarantine";

/**
 * Top-level tabs, in story order.
 * `phase` is the build phase that replaces the placeholder (see the build plan).
 * `planned` lists what the finished tab will contain, taken from the UI build spec.
 */
export const TABS = [
  {
    id: "overview",
    label: "Overview",
    icon: "Dashboard",
    phase: 5,
    title: "Understand the problem in 30 seconds",
    purpose:
      "Acquired block: how many policies migrated from LEGACY_PAS, and how many can we trust?",
    planned: [
      "Hero statement and a clear way into the migration",
      "Five headline numbers: rows read, loaded clean, quarantined, pending review, percent clean",
      "Issues by category, each linking to a pre-filtered Quarantine list",
      "Empty, partial and all-clear states",
    ],
  },
  {
    id: "ingestion",
    label: "Ingestion",
    icon: "Upload",
    phase: 5,
    title: "Run the migration and watch it happen",
    purpose:
      "Load the spreadsheet into MongoDB. Clean rows go live, problem rows are quarantined with the reason.",
    planned: [
      "Source card with file, sheet and row count",
      "Start migration load, with progress and error states",
      "Result bar: inserted, updated, quarantined, in one plain sentence",
      "Re-loading is safe: upserts by policy ID, review state is kept",
    ],
  },
  {
    id: "policies",
    label: "Policies",
    icon: "Table",
    phase: 6,
    title: "Live policies",
    purpose: "The clean, usable data. Read only: fixes happen in Quarantine.",
    planned: [
      "Sortable table with search and filters",
      "Data-quality chip per row (validation rules are designed, not built)",
      "Detail drawer with Insured, Policy, and Migration sections",
    ],
  },
  {
    id: "quarantine",
    label: "Quarantine",
    icon: "Warning",
    phase: 2,
    title: "Triage and fix blocked rows",
    purpose:
      "Every blocked row, explained in plain language, with a side-by-side before and after.",
    planned: [],
  },
  {
    id: "data-model",
    label: "Data Model",
    icon: "Diagram",
    phase: 7,
    title: "How we decide what is wrong",
    purpose: "The mapping from spreadsheet columns to MongoDB documents, and the rules applied.",
    planned: [
      "Mapping table: Excel column, document path, type",
      "Flat Excel row next to the nested JSON document",
      "Rules list: schema validation (live) and business rules (designed, not built)",
    ],
  },
  {
    id: AUDIT_TAB_ID,
    label: "Audit Trail",
    icon: "Clock",
    title: "Who changed what, and when",
    purpose: "Every edit and re-check made to a quarantined row, from quarantine until it went live.",
    planned: [],
  },
  {
    // Reference page, not a step in the demo story: it is not numbered.
    id: ABOUT_TAB_ID,
    label: "About",
    icon: "InfoWithCircle",
    numbered: false,
    title: "About this use case",
    purpose: "The problem, how the migration works, the architecture and the solution.",
    planned: [],
  },
];

/** The tabs that make up the demo story, numbered 1..N in order. Excludes reference tabs like About. */
export const STORY_TABS = TABS.filter((tab) => tab.numbered !== false);
