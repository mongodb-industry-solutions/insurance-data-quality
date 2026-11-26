"use client";

import { Badge } from "@via-ds/components/badge";
import { Tab, TabList, TabPanel, TabPanels, Tabs } from "@via-ds/components/tabs";
import { Icon } from "@via-ds/icons";
import DataModelTab from "@/components/data-model/DataModelTab";
import AuditTrailTab from "@/components/audit/AuditTrailTab";
import {
  ABOUT_TAB_ID,
  AUDIT_TAB_ID,
  DATA_MODEL_TAB_ID,
  INGESTION_TAB_ID,
  OVERVIEW_TAB_ID,
  POLICIES_TAB_ID,
  QUARANTINE_TAB_ID,
  STORY_TABS,
  TABS,
} from "@/lib/const/appConfig";
import PoliciesTab from "@/components/policies/PoliciesTab";
import IngestionTab from "@/components/ingestion/IngestionTab";
import AboutTab from "@/components/about/AboutTab";
import OverviewTab from "@/components/overview/OverviewTab";
import AppHeader from "@/components/shell/AppHeader";
import TabPlaceholder from "@/components/shell/TabPlaceholder";
import QuarantineTab from "@/components/quarantine/QuarantineTab";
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
      {stepNumber > 0 && (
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
      )}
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
              {TABS.map((tab) => (
                <Tab key={tab.id} className={`app-tab ${tab.id === ABOUT_TAB_ID ? "tab-pushed-right" : ""}`}>
                  <TabLabel tab={tab} stepNumber={STORY_TABS.indexOf(tab) + 1} />
                </Tab>
              ))}
            </TabList>
          </div>
        </nav>

        {/* About is a full-width story with its own sections; the demo tabs sit in a centred container. */}
        <main
          className={
            shell.activeTab === ABOUT_TAB_ID
              ? "w-full flex-1"
              : "mx-auto w-full max-w-[1440px] flex-1 px-8 py-8"
          }
        >
          <TabPanels>
            {TABS.map((tab) => (
              <TabPanel key={tab.id}>
                {tab.id === OVERVIEW_TAB_ID ? (
                  <OverviewTab onNavigate={shell.handleTabChange} />
                ) : tab.id === INGESTION_TAB_ID ? (
                  <IngestionTab onNavigate={shell.handleTabChange} />
                ) : tab.id === DATA_MODEL_TAB_ID ? (
                  <DataModelTab />
                ) : tab.id === QUARANTINE_TAB_ID ? (
                  <QuarantineTab onNavigate={shell.handleTabChange} />
                ) : tab.id === POLICIES_TAB_ID ? (
                  <PoliciesTab onNavigate={shell.handleTabChange} />
                ) : tab.id === AUDIT_TAB_ID ? (
                  <AuditTrailTab />
                ) : tab.id === ABOUT_TAB_ID ? (
                  <AboutTab onNavigate={shell.handleTabChange} />
                ) : (
                  <TabPlaceholder tab={tab} />
                )}
              </TabPanel>
            ))}
          </TabPanels>
        </main>
      </Tabs>
    </div>
  );
}
