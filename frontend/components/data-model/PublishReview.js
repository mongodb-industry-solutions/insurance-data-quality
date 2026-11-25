"use client";

import { Badge } from "@via-ds/components/badge";
import { Banner } from "@via-ds/components/banner";
import { Button } from "@via-ds/components/button";
import { Body, Description, H4, Label } from "@via-ds/components/typography";
import BlockingOverlay from "@/components/shared/BlockingOverlay";

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

function ChangeRow({ change }) {
  return (
    <div
      className="grid grid-cols-1 gap-2 px-4 py-3 md:grid-cols-[minmax(170px,1fr)_minmax(0,1.5fr)_minmax(0,1.5fr)]"
      style={{ borderTop: "1px solid var(--via-color-border-tertiary)" }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <strong className="font-mono text-sm">{change.path}</strong>
        <Badge variant={change.kind === "added" ? "success" : "info"}>
          {change.kind === "added" ? "New" : "Changed"}
        </Badge>
      </div>
      <Description>{change.before ?? "Did not exist"}</Description>
      <Body>{change.after}</Body>
    </div>
  );
}

function Step({ number, title, text }) {
  return (
    <div className="flex gap-4">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
        style={{
          backgroundColor: "var(--via-color-background-accent-green)",
          border: "1px solid var(--via-color-icon-accent-green)",
        }}
      >
        {number}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <strong>{title}</strong>
        <Description>{text}</Description>
      </div>
    </div>
  );
}

/**
 * Shown when the user saves their schema changes. Lists what changes (before and after), then explains
 * the three steps that follow: the demo data is reset, the new schema is saved, and the spreadsheet is
 * ingested again. States that schema versioning is possible but not built.
 */
export default function PublishReview({ collection, changes, liveCount, quarantineCount, onApply, onBack }) {
  return (
    <BlockingOverlay
      label="Save the schema changes"
      widthClass="max-w-3xl"
      cardClassName="max-h-[92vh] gap-5 overflow-y-auto px-7 py-6"
    >
      <div className="flex flex-col gap-1">
        <Label>Save changes</Label>
        <p className="display-serif text-2xl leading-snug">Saving resets and re-ingests the data</p>
        <Description>
          {plural(changes.length, "rule changes", "rules change")} on <span className="font-mono">{collection}</span>.
          Nothing happens until you confirm.
        </Description>
      </div>

      <div
        className="overflow-hidden rounded-xl"
        style={{ border: "1px solid var(--via-color-border-tertiary)" }}
      >
        <div
          className="hidden gap-2 px-4 py-2 md:grid md:grid-cols-[minmax(170px,1fr)_minmax(0,1.5fr)_minmax(0,1.5fr)]"
          style={{ backgroundColor: "var(--via-color-background-secondary)" }}
        >
          <Label>Field</Label>
          <Label>Before</Label>
          <Label>After</Label>
        </div>
        <div className="max-h-[24vh] overflow-y-auto">
          {changes.map((change) => (
            <ChangeRow key={change.path} change={change} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <H4>What happens when you confirm</H4>
        <Step
          number={1}
          title="The demo data is reset"
          text={`All ${plural(liveCount, "live policy", "live policies")} and ${plural(quarantineCount, "quarantined row", "quarantined rows")} are deleted, including any fixes made to quarantined rows. The collections and their indexes are kept.`}
        />
        <Step number={2} title="The new schema is saved" text="The rules above are written to the live collection in MongoDB." />
        <Step
          number={3}
          title="The spreadsheet is ingested again, automatically"
          text="Every row is loaded again and checked against the new rules. Rows that fail go to Quarantine, as in the first load."
        />
      </div>

      <Banner variant="info">
        Schema versioning is possible but
        not developed yet. For now, a schema change always means a reset and a fresh ingestion.
      </Banner>

      <div className="flex justify-end gap-2">
        <Button onPress={onBack}>Back to editing</Button>
        <Button variant="primary" onPress={onApply}>
          Reset, save and re-ingest
        </Button>
      </div>
    </BlockingOverlay>
  );
}
