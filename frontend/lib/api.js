const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080";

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
export const recheckQuarantined = (id) => request(`/policies/quarantine/${id}/recheck`, { method: "POST" });
export const getSchema = () => request("/schema");
export const putSchema = (jsonSchema) =>
  request("/schema", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonSchema }),
  });
export const previewSchemaImpact = (jsonSchema) =>
  request("/schema/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonSchema }),
  });
export const recheckLivePolicies = () => request("/schema/recheck-live", { method: "POST" });
export const getPolicies = () => request("/policies");
export const getQuarantined = () => request("/policies/quarantine");
export const updateQuarantined = (id, rawRow) =>
  request(`/policies/quarantine/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rawRow }),
  });
