/**
 * Helpers for live policy documents as returned by GET /policies.
 * The API sends dates as "YYYY-MM-DD" strings and Decimal128 amounts as numeric strings.
 */

/** Badge look for each dataQuality.status. Validation rules are designed, not built: all policies are "not_validated". */
export const DATA_QUALITY_STATUS = {
  not_validated: { label: "Not validated", variant: "status" },
  passed: { label: "Passed", variant: "success" },
  failed: { label: "Issues found", variant: "warning" },
};

export const ALL = "all";

/** Plain value, or an em dash when missing. */
export function orDash(value) {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

/** Amount string -> "1,234.50", or an em dash. No currency symbol: the source data does not state one. */
export function formatAmount(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  if (Number.isNaN(number)) return String(value);
  return number.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Compact amount for headline tiles: 24,300,000 -> "24.3M". */
export function formatCompact(value) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

/**
 * Face-amount bands for the amount filter. `min` is inclusive, `max` exclusive.
 * Chosen for this block's typical sums assured (100,000 to 1,000,000).
 */
export const AMOUNT_BANDS = [
  { id: "under-250k", label: "Under 250,000", min: 0, max: 250000 },
  { id: "250k-500k", label: "250,000 to 499,999", min: 250000, max: 500000 },
  { id: "500k-1m", label: "500,000 to 999,999", min: 500000, max: 1000000 },
  { id: "1m-plus", label: "1,000,000 and over", min: 1000000, max: Infinity },
];

/** Columns the list can be ordered by (ids match the table's column ids). */
export const SORT_OPTIONS = [
  { id: "policyId", label: "Policy ID" },
  { id: "issueDate", label: "Issue date" },
  { id: "faceAmount", label: "Face amount" },
  { id: "annualPremium", label: "Annual premium" },
  { id: "productType", label: "Product" },
  { id: "status", label: "Status" },
];

/**
 * Rows that match the filters. `skip` names one filter to ignore ("product" or "status"), which is how
 * the pill counts show what each option would give with every other filter still applied.
 */
export function applyFilters(rows, filters, skip = null) {
  const { search, product, status, year, amount } = filters;
  const query = search.trim().toLowerCase();
  const band = AMOUNT_BANDS.find((b) => b.id === amount);
  return rows.filter((row) => {
    if (skip !== "product" && product !== ALL && row.productType !== product) return false;
    if (skip !== "status" && status !== ALL && row.status !== status) return false;
    if (year !== ALL && row.issueYear !== year) return false;
    if (band && !(row.faceAmount !== null && row.faceAmount >= band.min && row.faceAmount < band.max)) {
      return false;
    }
    if (!query) return true;
    return [row.policyId, row.legacyPolicyNo, row.insuredId].some((value) =>
      String(value ?? "").toLowerCase().includes(query)
    );
  });
}

/** Badge variant for a policy status, by meaning. Unknown statuses get the neutral look. */
export function statusVariant(status) {
  const value = String(status ?? "").toLowerCase();
  if (value.includes("active") || value.includes("in force")) return "success";
  if (value.includes("death") || value.includes("claim")) return "error";
  if (value.includes("laps") || value.includes("surrender")) return "warning";
  return "status";
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isNaN(number) ? null : number;
}

/** Flatten a policy document into the columns shown in the table. */
export function toPolicyRow(doc) {
  return {
    id: doc._id,
    policyId: doc.policyId ?? doc._id,
    legacyPolicyNo: doc.legacyPolicyNo ?? null,
    insuredId: doc.insured?.insuredId ?? null,
    productType: doc.policy?.productType ?? null,
    issueDate: doc.policy?.issueDate ?? null,
    issueYear: doc.policy?.issueDate ? String(doc.policy.issueDate).slice(0, 4) : null,
    faceAmount: toNumber(doc.policy?.faceAmount),
    annualPremium: toNumber(doc.policy?.annualPremium),
    status: doc.policy?.status ?? null,
    dataQuality: doc.dataQuality?.status ?? "not_validated",
  };
}
