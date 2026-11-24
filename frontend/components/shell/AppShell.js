"use client";

import { Badge } from "@via-ds/components/badge";
import { Tab, TabList, TabPanel, TabPanels, Tabs } from "@via-ds/components/tabs";
import { Icon } from "@via-ds/icons";
import { QUARANTINE_TAB_ID, TABS } from "@/lib/const/appConfig";
import AppHeader from "@/components/shell/AppHeader";
import TabPlaceholder from "@/components/shell/TabPlaceholder";
import QuarantineLayoutSkeleton from "@/components/quarantine/QuarantineLayoutSkeleton";
import { useAppShell } from "@/components/shell/useAppShell";
import { useMigrationData } from "@/lib/MigrationDataContext";

/**
 * Red count of quarantined rows. Reads the data context itself: React Aria snapshots tab labels,
 * so a count passed down as a prop would go stale.
 */
function QuarantineCount() {
  const { quarantine } = useMigrationData();
  return quarantine.length > 0 ? <Badge variant="error">{quarantine.length}</Badge> : null;
}

function TabLabel({ tab, stepNumber }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className="flex h-5 w-5 items-center justify-center rounded-full text-xs"
        style={{
          backgroundColor: "var(--via-color-background-secondary)",
          border: "1px solid var(--via-color-border-secondary)",
        }}
        aria-hidden="true"
      >
        {stepNumber}
      </span>
      <Icon glyph={tab.icon} size="small" />
      {tab.label}
      {tab.id === QUARANTINE_TAB_ID && <QuarantineCount />}
    </span>
  );
}

/**
 * Page frame: dark header, numbered story-order tabs, and one panel per tab.
 * Every tab is a placeholder until its build phase; Quarantine also shows its two-column layout.
 */
export default function AppShell() {
  const shell = useAppShell();

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: "var(--via-color-background-secondary)" }}
    >
      <AppHeader
        isConnected={shell.isConnected}
        isResetOpen={shell.isResetOpen}
        onResetOpenChange={shell.setIsResetOpen}
        onConfirmReset={shell.handleConfirmReset}
        isResetting={shell.isResetting}
        liveCount={shell.liveCount}
        quarantineCount={shell.quarantineCount}
      />

      <Tabs
        aria-label="Demo sections"
        className="flex flex-1 flex-col"
        selectedKey={shell.activeTab}
        onSelectionChange={shell.handleTabChange}
      >
        <nav
          style={{
            backgroundColor: "var(--via-color-background-primary)",
            borderBottom: "1px solid var(--via-color-border-tertiary)",
          }}
        >
          <div className="mx-auto w-full max-w-[1440px] px-8">
            <TabList>
              {TABS.map((tab, index) => (
                <Tab key={tab.id}>
                  <TabLabel tab={tab} stepNumber={index + 1} />
                </Tab>
              ))}
            </TabList>
          </div>
        </nav>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-8 py-8">
          <TabPanels>
            {TABS.map((tab) => (
              <TabPanel key={tab.id}>
                <TabPlaceholder tab={tab}>
                  {tab.id === QUARANTINE_TAB_ID && <QuarantineLayoutSkeleton />}
                </TabPlaceholder>
              </TabPanel>
            ))}
          </TabPanels>
        </main>
      </Tabs>
    </div>
  );
}
