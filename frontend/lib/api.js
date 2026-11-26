// Requests go through the Next.js proxy in app/api/[...path]/route.js,
// which forwards to BACKEND_URL at runtime.
const API_URL = "/api";

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    let detail = res.statusText;
    try {
      detail = (await res.json()).detail || detail;
    } catch {}
    throw new Error(detail);
  }
  return res.json();
}

export const loadPolicies = () => request("/policies/load", { method: "POST" });
export const clearPolicies = () => request("/policies", { method: "DELETE" });
// `actor` ({name, role, email}) is the selected profile; the backend records it in the audit trail.
export const recheckQuarantined = (id, actor) =>
  request(`/policies/quarantine/${id}/recheck`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ actor }),
  });
export const getSchema = () => request("/schema");
export const getSchemaPublishStatus = () => request("/schema/publish-status");
export const getSchemaVersions = () => request("/schema/versions");
// The backend records the new version, applies the rules and re-processes the data. scope: "all" | "quarantine"
// (only needed when the database already has data).
export const publishSchema = (jsonSchema, scope, actor) =>
  request("/schema/publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonSchema, scope, actor }),
  });
export const previewSchemaImpact = (jsonSchema) =>
  request("/schema/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonSchema }),
  });
export const recheckLivePolicies = () => request("/schema/recheck-live", { method: "POST" });
export const getAuditTrail = () => request("/audit-trail");
export const getPolicies =() => request("/policies");
export const getQuarantined = () => request("/policies/quarantine");
export const updateQuarantined = (id, rawRow, actor) =>
  request(`/policies/quarantine/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rawRow, actor }),
  });
