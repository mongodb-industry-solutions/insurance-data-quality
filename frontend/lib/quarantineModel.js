/**
 * Turns a quarantined row's technical failure into plain-language issues.
 *
 * The backend stores `failure.reason` (text) and `failure.details` (MongoDB's schema-validation tree).
 * Until the backend returns structured issues itself, they are derived here. Each issue points at one
 * spreadsheet column so the review screen can mark that exact line.
 */

/** Spreadsheet column -> label, document path (for reference) and why a wrong value matters. */
export const COLUMN_INFO = {
  Policy_ID: { label: "Policy ID", path: "policyId", why: "It is the key of the record. A wrong format means the policy cannot be matched across systems." },
  Legacy_Policy_No: { label: "Legacy policy number", path: "legacyPolicyNo", why: "It links the policy back to the old system for audit." },
  Insured_ID: { label: "Insured ID", path: "insured.insuredId", why: "It identifies the person covered." },
  Gender: { label: "Gender", path: "insured.gender", why: "It feeds pricing and mortality statistics, so only recognised values are accepted." },
  Date_of_Birth: { label: "Date of birth", path: "insured.dateOfBirth", why: "Age and risk calculations start from the date of birth." },
  Issue_Date: { label: "Issue date", path: "policy.issueDate", why: "It fixes when cover started." },
  Issue_Age: { label: "Issue age", path: "policy.issueAge", why: "It is the age when the policy started and is used to check premiums." },
  Product_Type: { label: "Product", path: "policy.productType", why: "The product decides the rules, rates and reserves that apply to the policy." },
  Face_Amount: { label: "Face amount", path: "policy.faceAmount", why: "It is the sum assured. A payout cannot be calculated from a value that is not a number." },
  Annual_Premium: { label: "Annual premium", path: "policy.annualPremium", why: "Premium amounts drive billing and reporting." },
  Policy_Status: { label: "Policy status", path: "policy.status", why: "It shows whether the policy is active, lapsed or claimed." },
  Smoker_Status_Legacy: { label: "Smoker status (legacy)", path: "underwriting.smokerStatus.legacy", why: "Smoker status affects pricing and underwriting class." },
  Smoker_Status_Migrated: { label: "Smoker status (migrated)", path: "underwriting.smokerStatus.migrated", why: "Smoker status affects pricing and underwriting class." },
  Underwriting_Class: { label: "Underwriting class", path: "underwriting.class", why: "It sets the risk class the premium was based on." },
  Medical_Exam_Type: { label: "Medical exam", path: "underwriting.examType", why: "It records how the risk was assessed at issue." },
  Cotinine_Test_Result: { label: "Cotinine test", path: "underwriting.smokerStatus.cotinineResult", why: "It backs up the smoker status." },
  Death_Date: { label: "Date of death", path: "death.date", why: "It starts the claim process." },
  Cause_of_Death_Code: { label: "Cause of death code", path: "death.causeCode", why: "It is needed for claims and reporting." },
  ICD_Version: { label: "ICD version", path: "death.icdVersion", why: "It says which code list the cause of death uses." },
  Migration_Batch_Date: { label: "Migration batch date", path: "migration.batchDate", why: "It records which batch the policy arrived in." },
};

// Document path (as MongoDB reports it) -> spreadsheet column. `_id` holds the policy ID.
const PATH_TO_COLUMN = {
  _id: "Policy_ID",
  ...Object.fromEntries(Object.entries(COLUMN_INFO).map(([column, info]) => [info.path, column])),
};

const NUMERIC_COLUMNS = ["Face_Amount", "Annual_Premium"];
const DATE_COLUMNS = ["Date_of_Birth", "Issue_Date", "Death_Date", "Migration_Batch_Date"];

const TYPE_WORD = { date: "date", decimal: "number", double: "number", int: "whole number", long: "whole number", string: "text" };

const DEFAULT_WHY = "The policy record is not valid without it, so it cannot go live.";

/** Empty values (null, undefined, blank) compare equal. */
export const normalize = (value) => (value === null || value === undefined ? "" : String(value).trim());

/**
 * Pattern like ^ACQ-[0-9]{6}$ -> "ACQ- followed by 6 digits", ^LEG-[0-9]+$ -> "LEG- followed by digits".
 * Other patterns are shown as they are.
 */
export function describePattern(pattern) {
  const fixed = /^\^([A-Za-z0-9_-]+)\[0-9\]\{(\d+)\}\$$/.exec(pattern);
  if (fixed) return `${fixed[1]} followed by ${fixed[2]} digits`;
  const open = /^\^([A-Za-z0-9_-]+)\[0-9\]\+\$$/.exec(pattern);
  if (open) return `${open[1]} followed by digits`;
  return `a value matching ${pattern}`;
}

function buildIssue({ id, column, path, kind, found, expected, typeWord }) {
  const info = COLUMN_INFO[column];
  const label = info?.label ?? path ?? "This row";
  const isMissing = normalize(found) === "";
  const shown = isMissing ? "empty" : `“${found}”`;

  let title;
  let message;
  switch (kind) {
    case "not-number":
      title = `${label} is not a number`;
      message = `${shown} cannot be read as a number. ${label} must be a plain amount, for example 500000.`;
      break;
    case "not-date":
      title = `${label} is not a valid date`;
      message = `${shown} cannot be read as a date. Use the format YYYY-MM-DD, for example 1980-05-12.`;
      break;
    case "pattern":
      title = `${label} has the wrong format`;
      message = `${shown} is not in the expected format. It must be ${expected}.`;
      break;
    case "enum":
      title = isMissing ? `${label} is missing` : `${label} has an unknown value`;
      message = isMissing
        ? `${label} is empty. It must be one of: ${expected}.`
        : `${shown} is not an accepted ${label.toLowerCase()}. It must be one of: ${expected}.`;
      break;
    case "type":
      title = isMissing ? `${label} is missing` : `${label} is not a valid ${typeWord}`;
      message = isMissing
        ? `${label} is empty. A ${typeWord} is required.`
        : `${shown} is not a valid ${typeWord}. A ${typeWord} is required.`;
      break;
    case "required":
      title = `${label} is missing`;
      message = `${label} is required but was not found in the row.`;
      break;
    default:
      title = column ? `${label} is not valid` : "The row is not valid";
      message = expected ?? "The value does not meet a rule set in the database.";
  }

  return {
    id,
    column,
    label,
    kind,
    found: found ?? null,
    expected: expected ?? null,
    title,
    message,
    why: info?.why ?? DEFAULT_WHY,
  };
}

function collectLeaves(node, path, out) {
  (node.propertiesNotSatisfied ?? []).forEach((property) => {
    const next = [...path, property.propertyName];
    (property.details ?? []).forEach((rule) => {
      if (rule.propertiesNotSatisfied) collectLeaves(rule, next, out);
      else out.push({ path: next.join("."), rule });
    });
  });
}

function leafToIssue({ path, rule }, index) {
  const column = PATH_TO_COLUMN[path] ?? null;
  const found = rule.consideredValue ?? null;
  const id = `${path || "row"}-${index}`;
  switch (rule.operatorName) {
    case "pattern":
      return buildIssue({ id, column, path, kind: "pattern", found, expected: describePattern(rule.specifiedAs?.pattern ?? "") });
    case "enum":
      return buildIssue({ id, column, path, kind: "enum", found, expected: (rule.specifiedAs?.enum ?? []).join(", ") });
    case "bsonType": {
      const bson = rule.specifiedAs?.bsonType;
      return buildIssue({ id, column, path, kind: "type", found, typeWord: TYPE_WORD[bson] ?? String(bson ?? "value") });
    }
    case "required":
      return buildIssue({ id, column, path, kind: "required", found: null });
    default:
      return buildIssue({ id, column, path, kind: "other", found, expected: rule.reason ?? null });
  }
}

/**
 * Plain-language issues for one quarantine entry, each tied to a spreadsheet column where possible.
 * Always returns at least one issue.
 * @returns {Array<{id: string, column: string|null, label: string, kind: string, found: *, expected: string|null,
 *   title: string, message: string, why: string}>}
 */
export function parseIssues(entry) {
  const raw = entry.rawRow ?? {};
  const reason = String(entry.failure?.reason ?? "");
  const details = entry.failure?.details;

  if (reason.toLowerCase().startsWith("mapping error")) {
    const match = /not a valid number: '([^']*)'/.exec(reason);
    if (match) {
      const found = match[1];
      const column = NUMERIC_COLUMNS.find((c) => String(raw[c] ?? "") === found) ?? null;
      return [buildIssue({ id: "mapping-0", column, path: column ? COLUMN_INFO[column].path : null, kind: "not-number", found })];
    }
    // A date typed in the wrong format (or an impossible date) fails to map. The message may not name the
    // value, so look for a date column holding text that is not YYYY-MM-DD.
    const dateColumn = DATE_COLUMNS.find((c) => {
      const value = raw[c];
      return typeof value === "string" && value.trim() !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(value.trim());
    });
    if (dateColumn) {
      return [
        buildIssue({ id: "mapping-0", column: dateColumn, path: COLUMN_INFO[dateColumn].path, kind: "not-date", found: raw[dateColumn] }),
      ];
    }
  }

  if (details?.schemaRulesNotSatisfied) {
    const leaves = [];
    details.schemaRulesNotSatisfied.forEach((rule) => {
      if (rule.propertiesNotSatisfied) collectLeaves(rule, [], leaves);
      else if (rule.operatorName === "required") {
        (rule.missingProperties ?? []).forEach((path) => leaves.push({ path, rule: { operatorName: "required" } }));
      } else leaves.push({ path: "", rule });
    });
    if (leaves.length > 0) return leaves.map(leafToIssue);
  }

  return [
    buildIssue({
      id: "unknown-0",
      column: null,
      path: null,
      kind: "other",
      found: null,
      expected: reason ? `The system reported: ${reason}` : null,
    }),
  ];
}

/** "Row 33", or "Live policy" for a row that came back from live data after a rule change (no sheet row). */
export const rowLabel = (entry) => (entry.sourceRow !== null && entry.sourceRow !== undefined ? `Row ${entry.sourceRow}` : "Live policy");

/** Plain value for display and editing. */
export const display = (value) => (value === null || value === undefined ? "" : String(value));

/** `"Column": value,` the way the line appears in the file view. */
export function formatLine(column, value) {
  const text = display(value);
  const rendered =
    value === null || value === undefined || text === ""
      ? "null"
      : typeof value === "number" || (/^-?\d+(\.\d+)?$/.test(text) && typeof value !== "string")
        ? text
        : JSON.stringify(text);
  return `"${column}": ${rendered}`;
}
