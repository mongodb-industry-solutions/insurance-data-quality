"use client";

import { useMemo } from "react";
import { useMigrationData } from "@/lib/MigrationDataContext";

/**
 * Plain-language category for a quarantined row.
 * Until the backend returns structured issues (build phase 1), this is derived from the raw reason text.
 */
function categorize(entry) {
  const reason = String(entry?.failure?.reason ?? "");
  if (reason.toLowerCase().startsWith("mapping error")) {
    return { id: "mapping", label: "Row could not be read", hint: "A value has the wrong type or is missing" };
  }
  if (reason.toLowerCase().includes("validation")) {
    return { id: "schema", label: "Rejected by schema validation", hint: "The document breaks a rule in MongoDB" };
  }
  return { id: "other", label: "Other", hint: "Needs a closer look" };
}

/**
 * Numbers and state for the Overview tab, derived from the shared migration data.
 * `state` is one of: loading, offline, empty, all-clear, partial.
 */
export function useOverview() {
  const { live, quarantine, isLoading, isConnected } = useMigrationData();

  return useMemo(() => {
    const liveCount = live.length;
    const quarantineCount = quarantine.length;
    const rowsRead = liveCount + quarantineCount;
    const pendingCount = quarantine.filter((q) => (q.review?.status ?? "pending") === "pending").length;
    const percentClean = rowsRead === 0 ? 0 : Math.round((liveCount / rowsRead) * 100);

    const byCategory = new Map();
    for (const entry of quarantine) {
      const category = categorize(entry);
      const current = byCategory.get(category.id) ?? { ...category, count: 0 };
      current.count += 1;
      byCategory.set(category.id, current);
    }
    const categories = [...byCategory.values()].sort((a, b) => b.count - a.count);

    let state = "partial";
    if (isLoading) state = "loading";
    else if (!isConnected) state = "offline";
    else if (rowsRead === 0) state = "empty";
    else if (quarantineCount === 0) state = "all-clear";

    return { state, liveCount, quarantineCount, rowsRead, pendingCount, percentClean, categories };
  }, [live, quarantine, isLoading, isConnected]);
}
