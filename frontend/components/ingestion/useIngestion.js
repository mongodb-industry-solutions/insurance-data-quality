"use client";

import { useMemo, useState } from "react";
import { useMigrationData } from "@/lib/MigrationDataContext";

/**
 * State and actions for the Ingestion tab: run the migration load and describe its result.
 * `result.segments` splits the rows read into new, updated, unchanged and quarantined.
 * (Unchanged = rows that loaded but matched what was already stored, so MongoDB reported no change.)
 */
export function useIngestion() {
  const { load, lastLoad, isConnected, live, quarantine } = useMigrationData();
  // Loading again on top of live data is blocked: the demo must be reset first.
  const hasMigratedData = live.length > 0;
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState(null);

  const handleStart = async () => {
    if (hasMigratedData) return;
    setIsRunning(true);
    setError(null);
    try {
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setIsRunning(false);
    }
  };

  const result = useMemo(() => {
    if (!lastLoad) return null;
    const { read, inserted, updated, quarantined } = lastLoad;
    const unchanged = Math.max(0, read - inserted - updated - quarantined);
    return {
      read,
      quarantined,
      at: lastLoad.at,
      segments: [
        { id: "inserted", label: "New", count: inserted, tone: "green" },
        { id: "updated", label: "Updated", count: updated, tone: "blue" },
        { id: "unchanged", label: "Unchanged", count: unchanged, tone: "gray" },
        { id: "quarantined", label: "Quarantined", count: quarantined, tone: "red" },
      ],
    };
  }, [lastLoad]);

  return {
    isConnected,
    isRunning,
    error,
    result,
    hasMigratedData,
    quarantineCount: quarantine.length,
    handleStart,
  };
}
