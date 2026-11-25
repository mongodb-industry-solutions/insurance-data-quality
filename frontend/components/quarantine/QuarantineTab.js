"use client";

import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Body, H2, Label } from "@via-ds/components/typography";
import ReviewWorkspace from "@/components/quarantine/ReviewWorkspace";
import TriageList from "@/components/quarantine/TriageList";
import BlockingLoader from "@/components/shared/BlockingLoader";
import BlockingMessage from "@/components/shared/BlockingMessage";
import { NOTICE_MS, useQuarantine } from "@/components/quarantine/useQuarantine";
import { INGESTION_TAB_ID } from "@/lib/const/appConfig";

/**
 * Quarantine tab: a list of blocked rows on the left and, for the selected row, the full record on the
 * right with each problem marked and explained. `onNavigate` switches the app tab by id.
 */
export default function QuarantineTab({ onNavigate }) {
  const quarantine = useQuarantine();
  const { notice } = quarantine;

  // Shown in both layouts below: releasing the last blocked row switches to the empty state.
  const overlays = (
    <>
      {quarantine.isSaving && (
        <BlockingLoader
          message="Re-checking the row"
          hint="Saving your fix and running it through the same checks as the original load."
        />
      )}
      {notice && (
        <BlockingMessage tone={notice.tone} title={notice.title} text={notice.text} durationMs={NOTICE_MS} />
      )}
    </>
  );

  if (!quarantine.isLoading && quarantine.totalCount === 0) {
    return (
      <Card className="flex flex-col items-start gap-3 p-8">
        {overlays}
        <Label>Quarantine</Label>
        <H2>Nothing is blocked</H2>
        <Body>
          {quarantine.isConnected
            ? "No row has been quarantined. Rows that fail the checks during the migration will appear here, with the reason."
            : "The API is not reachable, so blocked rows cannot be shown. Start the backend and reload."}
        </Body>
        <Button variant="primary" onPress={() => onNavigate(INGESTION_TAB_ID)}>
          Go to Ingestion
        </Button>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
      {overlays}
      <TriageList quarantine={quarantine} />
      {quarantine.selected ? (
        <ReviewWorkspace entry={quarantine.selected} quarantine={quarantine} />
      ) : (
        <Card className="p-8">
          <Body>Select a blocked row to review it.</Body>
        </Card>
      )}
    </div>
  );
}
