/**
 * Helpers for the live collection's $jsonSchema validator: split it into sections, describe each rule in
 * plain language, apply an edit to a copy, and list what changed. All functions are pure and never modify
 * the schema they are given.
 */
import { describePattern } from "@/lib/quarantineModel";

/** Types offered when adding or editing a rule. "any" means no type check, only the other constraints. */
export const TYPE_OPTIONS = [
  { id: "any", label: "Any type" },
  { id: "string", label: "Text" },
  { id: "int", label: "Whole number" },
  { id: "decimal", label: "Decimal number" },
  { id: "date", label: "Date" },
  { id: "bool", label: "True / false" },
];

const TYPE_LABEL = {
  string: "Text",
  int: "Whole number",
  long: "Whole number",
  double: "Number",
  decimal: "Decimal number",
  date: "Date",
  bool: "True / false",
  object: "Group of fields",
  array: "List",
};

/** Types whose rule cannot be changed in the editor (only "required" and "can be empty"). */
const LOCKED_TYPES = new Set(["object", "array"]);
const NUMERIC_TYPES = new Set(["int", "long", "double", "decimal"]);

const toList = (value) => (value === undefined || value === null ? [] : [].concat(value));

/** { main: first non-null type or null, nullable: whether "null" is also allowed } */
export function typeOf(node) {
  const types = toList(node?.bsonType);
  return { main: types.find((t) => t !== "null") ?? null, nullable: types.includes("null") };
}

const prettify = (name) => {
  const words = name.replace(/\[\]$/, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/**
 * Split the schema into sections: the top level, then each nested group of fields (and list of groups).
 * @returns {Array<{id: string, path: string, title: string, fields: Array<{path: string, name: string,
 *   node: object, required: boolean, parentPath: string, isGroup: boolean}>}>}
 */
export function buildSections(schema) {
  const sections = [];
  const visit = (node, path, title) => {
    const required = new Set(node.required ?? []);
    const fields = [];
    const children = [];
    Object.entries(node.properties ?? {}).forEach(([name, child]) => {
      const childPath = path ? `${path}.${name}` : name;
      const { main } = typeOf(child);
      const isObject = main === "object" && Boolean(child.properties);
      const isObjectList = main === "array" && Boolean(child.items?.properties);
      fields.push({ path: childPath, name, node: child, required: required.has(name), parentPath: path, isGroup: isObject || isObjectList });
      if (isObject) children.push([child, childPath, prettify(childPath.split(".").join(" › "))]);
      else if (isObjectList) children.push([child.items, `${childPath}[]`, `${prettify(name)} (each item)`]);
    });
    sections.push({ id: path || "root", path, title, fields });
    children.forEach(([childNode, childPath, childTitle]) => visit(childNode, childPath, childTitle));
  };
  visit(schema, "", "Top level");
  return sections;
}

/** The object schema that holds `path`'s field, and the field's name. */
function locate(schema, path) {
  const parts = path.split(".");
  let node = schema;
  parts.slice(0, -1).forEach((part) => {
    node = node.properties[part.replace(/\[\]$/, "")];
    if (part.endsWith("[]")) node = node.items;
  });
  return { parent: node, name: parts[parts.length - 1] };
}

/** The type of constraint a node carries, as short plain-language phrases. */
export function describeRule(node, isRequired) {
  const { main, nullable } = typeOf(node);
  const phrases = [];
  const values = Array.isArray(node.enum) ? node.enum : null;

  if (values) phrases.push("One of the allowed values");
  if (node.pattern) phrases.push(`Text matching: ${describePattern(node.pattern)}`);
  if (node.minimum !== undefined && node.maximum !== undefined) phrases.push(`Between ${node.minimum} and ${node.maximum}`);
  else if (node.minimum !== undefined) phrases.push(`At least ${node.minimum}`);
  else if (node.maximum !== undefined) phrases.push(`At most ${node.maximum}`);
  if (main === "object" && node.properties) phrases.push(`${Object.keys(node.properties).length} fields inside`);
  if (main === "array" && node.items?.properties) phrases.push("A list of grouped items");
  if (nullable) phrases.push("Can be empty");

  return {
    typeLabel: main ? (TYPE_LABEL[main] ?? main) : values ? "Choice" : "Any type",
    phrases,
    values,
    isRequired,
  };
}

/** One-line description of a rule, used in the change list. */
function summarize(node, isRequired) {
  const { typeLabel, phrases, values } = describeRule(node, isRequired);
  const parts = [typeLabel];
  if (values) parts.push(`values: ${values.join(", ")}`);
  parts.push(...phrases.filter((p) => p !== "One of the allowed values"));
  if (isRequired) parts.push("required");
  return parts.join(" · ");
}

// ---------- Editing ----------

/** Editor form state for an existing node (or blank defaults when adding). */
export function nodeToForm(node, isRequired) {
  const { main, nullable } = typeOf(node ?? {});
  return {
    type: main ?? "any",
    nullable,
    required: Boolean(isRequired),
    values: Array.isArray(node?.enum) ? node.enum.join(", ") : "",
    pattern: node?.pattern ?? "",
    minimum: node?.minimum === undefined ? "" : String(node.minimum),
    maximum: node?.maximum === undefined ? "" : String(node.maximum),
  };
}

export const isLockedType = (type) => LOCKED_TYPES.has(type);
export const isNumericType = (type) => NUMERIC_TYPES.has(type);

/** Problems with the form, as { field: message }. Empty when it can be applied. */
export function validateRuleForm(form, { isNew, name, existingNames }) {
  const errors = {};
  if (isNew) {
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) errors.name = "Use letters, numbers and underscores, starting with a letter.";
    else if (existingNames.includes(name)) errors.name = "This section already has a field with that name.";
  }
  if (form.pattern.trim()) {
    try {
      new RegExp(form.pattern);
    } catch {
      errors.pattern = "This is not a valid pattern.";
    }
  }
  const min = form.minimum.trim();
  const max = form.maximum.trim();
  if (min !== "" && Number.isNaN(Number(min))) errors.minimum = "Enter a number.";
  if (max !== "" && Number.isNaN(Number(max))) errors.maximum = "Enter a number.";
  if (!errors.minimum && !errors.maximum && min !== "" && max !== "" && Number(min) > Number(max)) {
    errors.maximum = "The maximum must not be below the minimum.";
  }
  return errors;
}

/** Build the schema node for a form, keeping anything the form does not manage (such as inner fields). */
export function formToNode(form, existing = {}) {
  const node = { ...existing };
  ["enum", "pattern", "minimum", "maximum"].forEach((key) => delete node[key]);

  if (form.type === "any") delete node.bsonType;
  else node.bsonType = form.nullable ? [form.type, "null"] : form.type;

  if (!isLockedType(form.type)) {
    const values = form.values
      .split(/[,\n]/)
      .map((v) => v.trim())
      .filter(Boolean);
    if (values.length > 0) node.enum = isNumericType(form.type) ? values.map(Number) : values;
    if (form.pattern.trim()) node.pattern = form.pattern.trim();
    if (form.minimum.trim() !== "") node.minimum = Number(form.minimum);
    if (form.maximum.trim() !== "") node.maximum = Number(form.maximum);
  }
  return node;
}

/** A copy of `schema` with the field at `path` set to `node` and its required flag set. */
export function applyFieldEdit(schema, path, node, isRequired) {
  const copy = structuredClone(schema);
  const { parent, name } = locate(copy, path);
  parent.properties = { ...(parent.properties ?? {}), [name]: node };
  const required = new Set(parent.required ?? []);
  if (isRequired) required.add(name);
  else required.delete(name);
  if (required.size > 0) parent.required = [...required];
  else delete parent.required;
  return copy;
}

/** Fields that were added or changed between two schemas. */
export function diffSchemas(before, after) {
  const index = (schema) =>
    new Map(
      buildSections(schema).flatMap((section) =>
        section.fields.map((field) => [field.path, { text: summarize(field.node, field.required), key: JSON.stringify([field.node, field.required]) }])
      )
    );
  const was = index(before);
  const now = index(after);
  const changes = [];
  now.forEach((value, path) => {
    const old = was.get(path);
    if (!old) changes.push({ path, kind: "added", before: null, after: value.text });
    else if (old.key !== value.key) changes.push({ path, kind: "changed", before: old.text, after: value.text });
  });
  return changes;
}
