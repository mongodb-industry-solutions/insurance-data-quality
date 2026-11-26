"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAuditTrail } from "@/lib/api";

/** Loads the audit trails when the tab opens and filters them by a search text. */
export function useAuditTrail() {
  const [trails, setTrails] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setTrails(await getAuditTrail());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return trails;
    return trails.filter((trail) =>
      [
        trail.policyId,
        trail.sourceFile,
        trail.sourceRow,
        ...(trail.events ?? []).flatMap((e) => [e.actor?.name, ...(e.changes ?? []).map((c) => c.field)]),
      ]
        .filter((value) => value !== null && value !== undefined)
        .some((value) => String(value).toLowerCase().includes(needle))
    );
  }, [trails, search]);

  const handleToggle = (id) => setExpandedId((current) => (current === id ? null : id));

  return { trails, visible, isLoading, error, search, setSearch, expandedId, handleToggle, reload: load };
}
