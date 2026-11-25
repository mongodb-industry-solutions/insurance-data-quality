"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearPolicies, getPolicies, getQuarantined, loadPolicies } from "@/lib/api";

const MigrationDataContext = createContext(null);

/**
 * Holds the live and quarantined records shared by every tab, plus the actions that change them.
 * Loads once on mount; call `refresh` after anything that changes the data.
 */
export function MigrationDataProvider({ children }) {
  const [live, setLive] = useState([]);
  const [quarantine, setQuarantine] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastLoad, setLastLoad] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [livePolicies, quarantined] = await Promise.all([getPolicies(), getQuarantined()]);
      setLive(livePolicies);
      setQuarantine(quarantined);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(async () => {
    const result = await clearPolicies();
    setLastLoad(null);
    await refresh();
    return result;
  }, [refresh]);

  const load = useCallback(async () => {
    const result = await loadPolicies();
    setLastLoad({ ...result, at: new Date() });
    await refresh();
    return result;
  }, [refresh]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ live, quarantine, isLoading, error, isConnected: error === null, lastLoad, refresh, reset, load }),
    [live, quarantine, isLoading, error, lastLoad, refresh, reset, load]
  );

  return <MigrationDataContext.Provider value={value}>{children}</MigrationDataContext.Provider>;
}

/**
 * Access the shared migration data. Must be used inside MigrationDataProvider.
 * `lastLoad` is the result of the most recent migration load ({read, inserted, updated, quarantined, at}),
 * or null if none has run since the page loaded or the last reset. `load` runs a migration load.
 * @returns {{live: object[], quarantine: object[], isLoading: boolean, error: string|null,
 *   isConnected: boolean, lastLoad: object|null, refresh: () => Promise<void>,
 *   reset: () => Promise<object>, load: () => Promise<object>}}
 */
export function useMigrationData() {
  const context = useContext(MigrationDataContext);
  if (!context) {
    throw new Error("useMigrationData must be used inside MigrationDataProvider");
  }
  return context;
}
