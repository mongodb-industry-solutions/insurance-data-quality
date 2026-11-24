"use client";

import { Banner } from "@via-ds/components/banner";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { ProgressBar } from "@via-ds/components/progress-bar";
import { Body, Description, H2, Label } from "@via-ds/components/typography";
import LoadResult from "@/components/ingestion/LoadResult";
import { useIngestion } from "@/components/ingestion/useIngestion";
import { CONTEXT_CHIPS, OVERVIEW_TAB_ID, QUARANTINE_TAB_ID, SOURCE_SHEET } from "@/lib/const/appConfig";

const SOURCE_ROWS = [
  ...CONTEXT_CHIPS.map((chip) => ({ label: chip.label, value: chip.value })),
  { label: "Worksheet", value: SOURCE_SHEET },
];

function SourceCard() {
  return (
    <Card className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-1">
        <Label>Source</Label>
        <H2>Legacy spreadsheet</H2>
      </div>
      <dl className="flex flex-col gap-4">
        {SOURCE_ROWS.map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <dt>
              <Description>{row.label}</Description>
            </dt>
            <dd className="font-mono text-sm break-all">{row.value}</dd>
          </div>
        ))}
      </dl>
      <Description>The spreadsheet is only read. It is never changed.</Description>
    </Card>
  );
}

/**
 * Ingestion tab: shows the source, runs the migration load, and reports what happened.
 * `onNavigate` switches the app tab by id.
 */
export default function IngestionTab({ onNavigate }) {
  const { isConnected, isRunning, error, result, hasMigratedData, quarantineCount, handleStart } = useIngestion();
  const isBlocked = hasMigratedData && !isRunning;
  const handleNext = () => onNavigate(quarantineCount > 0 ? QUARANTINE_TAB_ID : OVERVIEW_TAB_ID);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <SourceCard />

      <Card className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-1">
          <Label>Load</Label>
          <H2>Run the migration</H2>
          <Body>
            Every row is checked on the way in. Clean rows go live. Problem rows are quarantined, untouched, with the
            reason.
          </Body>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isBlocked && (
            <Button variant="primary" onPress={handleStart} isDisabled={isRunning || !isConnected}>
              {isRunning ? "Loading…" : "Start migration load"}
            </Button>
          )}
          {isBlocked && (
            <Button variant="primary" onPress={handleNext}>
              {quarantineCount > 0 ? "Review quarantined rows" : "See the overview"}
            </Button>
          )}
        </div>

        {isBlocked && (
          <Banner variant="info">
            <span>
              The data has already been migrated, so it can't be loaded again from here. To start over, first use{" "}
              <strong>Reset demo</strong> (top right) to clear it, then come back and run the load.
            </span>
          </Banner>
        )}

        {!isConnected && !isRunning && (
          <Banner variant="warning">The API is not reachable. Start the backend, then reload this page.</Banner>
        )}

        {isRunning && (
          <ProgressBar
            className="progress-bright-green"
            isIndeterminate
            label="Loading the spreadsheet into MongoDB"
          />
        )}

        {error && !isRunning && (
          <Banner variant="danger">The load failed: {error}. You can run it again.</Banner>
        )}

        {result && !isRunning && <LoadResult result={result} />}

        {!result && !isRunning && !error && !hasMigratedData && (
          <div
            className="rounded-lg p-4"
            style={{ border: "1px dashed var(--via-color-border-secondary)" }}
          >
            <Body>No load has run yet. The result will appear here.</Body>
          </div>
        )}

        {!isBlocked && (
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: "var(--via-color-background-secondary)" }}
          >
            <Body>
              <strong>Safe to run.</strong> Policies are saved by policy ID, so nothing is duplicated.
            </Body>
          </div>
        )}
      </Card>
    </div>
  );
}
