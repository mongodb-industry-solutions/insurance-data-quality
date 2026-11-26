/**
 * Demo profiles. There is no real login: the user picks one in the header and it is sent as the "actor"
 * with every change (quarantine edits and re-checks, schema versions). Nothing is stored in the database.
 */
export const PROFILES = [
  { id: "ana", name: "Ana Torres", role: "Data Steward", email: "ana.torres@example.com" },
  { id: "marcus", name: "Marcus Lee", role: "Underwriting Analyst", email: "marcus.lee@example.com" },
  { id: "priya", name: "Priya Shah", role: "Compliance Reviewer", email: "priya.shah@example.com" },
];

export const DEFAULT_PROFILE_ID = PROFILES[0].id;

/** The shape the backend expects as `actor`. */
export const toActor = ({ name, role, email }) => ({ name, role, email });
