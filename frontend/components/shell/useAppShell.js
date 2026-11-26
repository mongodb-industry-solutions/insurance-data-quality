"use client";

import { useEffect, useState } from "react";
import { toast } from "@via-ds/components/toast";
import { DEFAULT_TAB_ID, TABS } from "@/lib/const/appConfig";
import { useMigrationData } from "@/lib/MigrationDataContext";

/**
 * State and handlers for the app shell: active tab and the Reset demo flow.
 * @returns shell state consumed by AppShell, AppHeader and ResetDialog
 */
export function useAppShell() {
  const { live, quarantine, isConnected, reset } = useMigrationData();
  const [activeTab, setActiveTab] = useState(DEFAULT_TAB_ID);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Deep link: /#quarantine opens that tab. Read after mount to avoid a hydration mismatch.
  useEffect(() => {
    const hashTab = window.location.hash.slice(1);
    if (TABS.some((tab) => tab.id === hashTab)) {
      setActiveTab(hashTab);
    }
  }, []);

  const handleTabChange = (key) => {
    const tabId = String(key);
    setActiveTab(tabId);
    window.history.replaceState(null, "", `#${tabId}`);
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      const result = await reset();
      toast.success(
        `Demo reset: ${result.deleted} policies, ${result.quarantineDeleted} quarantined rows, ${result.schemasDeleted ?? 0} schema versions and ${result.auditDeleted ?? 0} audit trails deleted.`
      );
      setIsResetOpen(false);
    } catch (e) {
      toast.error(`Could not reset the demo: ${e.message}`);
    } finally {
      setIsResetting(false);
    }
  };

  return {
    activeTab,
    handleTabChange,
    isResetOpen,
    setIsResetOpen,
    isResetting,
    handleConfirmReset,
    liveCount: live.length,
    quarantineCount: quarantine.length,
    isConnected,
  };
}
