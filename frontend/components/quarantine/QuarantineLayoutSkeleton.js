"use client";

import { Badge } from "@via-ds/components/badge";
import { Card } from "@via-ds/components/card";
import { Tab, TabList, TabPanel, TabPanels, Tabs } from "@via-ds/components/tabs";
import { Body, Description, H3 } from "@via-ds/components/typography";
import { useMigrationData } from "@/lib/MigrationDataContext";

const SKELETON_ROW_COUNT = 5;
const DIFF_LINE_COUNT = 8;
const FLAGGED_LINE = 4;

const bar = (width) => ({
  width,
  height: 10,
  borderRadius: 4,
  backgroundColor: "var(--via-color-border-tertiary)",
});

function TriageSkeletonRow() {
  return (
    <div
      className="flex flex-col gap-2 p-3"
      style={{
        border: "1px solid var(--via-color-border-tertiary)",
        borderRadius: "var(--via-border-radius-surface)",
      }}
    >
      <div style={bar("45%")} />
      <div style={bar("80%")} />
    </div>
  );
}

function DiffSkeletonLine({ number, isFlagged }) {
  return (
    <div
      className="flex items-center gap-3 px-3 py-2"
      style={{
        backgroundColor: isFlagged ? "var(--via-color-background-error)" : undefined,
        borderLeft: `3px solid ${isFlagged ? "var(--via-color-border-error)" : "transparent"}`,
      }}
    >
      <span className="w-5 text-right font-mono text-xs" style={{ color: "var(--via-color-text-secondary)" }}>
        {number}
      </span>
      <div style={bar("22%")} />
      <div style={bar(isFlagged ? "16%" : "30%")} />
    </div>
  );
}

function ManualEditSkeleton() {
  return (
    <div
      className="mt-4 overflow-hidden"
      style={{
        border: "1px solid var(--via-color-border-tertiary)",
        borderRadius: "var(--via-border-radius-surface)",
      }}
    >
      {Array.from({ length: DIFF_LINE_COUNT }, (_, i) => i + 1).map((n) => (
        <div key={n}>
          <DiffSkeletonLine number={n} isFlagged={n === FLAGGED_LINE} />
          {n === FLAGGED_LINE && (
            <div
              className="ml-12 mr-3 mb-2 p-3"
              style={{
                border: "1px solid var(--via-color-border-error)",
                borderRadius: "var(--via-border-radius-control)",
                backgroundColor: "var(--via-color-background-primary)",
              }}
            >
              <Description>Issue comment: what is wrong, what was found, what is expected, why it matters.</Description>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Structural skeleton of the Quarantine tab: triage list on the left, review workspace on the right
 * with Manual edit and the disabled "Assisted fix" sub-tab. Content arrives in phases 2 to 4.
 */
export default function QuarantineLayoutSkeleton() {
  const { quarantine } = useMigrationData();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(300px,2fr)_3fr]">
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-2">
          <H3>Triage list</H3>
          <Badge variant="error">{quarantine.length}</Badge>
        </div>
        <div className="flex gap-2">
          <div style={{ ...bar(96), height: 28, borderRadius: 14 }} />
          <div style={{ ...bar(96), height: 28, borderRadius: 14 }} />
        </div>
        <div className="flex flex-col gap-2">
          {Array.from({ length: SKELETON_ROW_COUNT }, (_, i) => (
            <TriageSkeletonRow key={i} />
          ))}
        </div>
        <Description>Rows with plain-language issue summaries, filterable by category and status.</Description>
      </Card>

      <Card className="flex flex-col gap-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <H3>Review workspace</H3>
          <Description>Row N · POLICY-ID · 3 of 12</Description>
        </div>
        <Tabs aria-label="Review modes" defaultSelectedKey="manual">
          <TabList>
            <Tab key="manual">Manual edit</Tab>
            <Tab key="assisted" isDisabled>
              Assisted fix
              <Badge variant="status">To be developed</Badge>
            </Tab>
          </TabList>
          <TabPanels>
            <TabPanel key="manual">
              <ManualEditSkeleton />
            </TabPanel>
            <TabPanel key="assisted">
              <Body>Coming soon.</Body>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Card>
    </div>
  );
}
