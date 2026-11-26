"use client";

import { useState } from "react";
import { Badge } from "@via-ds/components/badge";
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

function ScopeOption({ id, selected, onSelect, title, text }) {
  const isSelected = selected === id;
  return (
    <label
      className="flex cursor-pointer gap-3 rounded-xl px-4 py-3"
      style={{
        border: `1px solid ${isSelected ? "var(--via-color-icon-accent-green)" : "var(--via-color-border-tertiary)"}`,
        backgroundColor: isSelected ? "var(--via-color-background-accent-green)" : undefined,
      }}
    >
      <input type="radio" name="schema-scope" className="mt-1" checked={isSelected} onChange={() => onSelect(id)} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <strong>{title}</strong>
        <Description>{text}</Description>
      </div>
    </label>
  );
}

/**
 * Shown when the user saves their schema changes. Lists what changes (before and after) and says that saving
 * records a new version in the "schemas" collection. If the database already has data, the user must choose
 * whether the new rules apply to the whole database (reset and re-ingest) or only to the quarantine.
 * The backend does the work; this only collects the confirmation and the choice.
 */
export default function PublishReview({ collection, changes, status, onApply, onBack }) {
  const [scope, setScope] = useState(null);
  const hasData = Boolean(status?.hasData);
  const canConfirm = !hasData || scope !== null;
  const version = status?.nextVersion;

  return (
    <BlockingOverlay
      label="Save the schema changes"
      widthClass="max-w-3xl"
      cardClassName="max-h-[92vh] gap-5 overflow-y-auto px-7 py-6"
    >
      <div className="flex flex-col gap-1">
        <Label>Save changes</Label>
        <p className="display-serif text-2xl leading-snug">Saving creates schema version {version}</p>
        <Description>
          {plural(changes.length, "rule changes", "rules change")} on <span className="font-mono">{collection}</span>.
          This action creates version {version} of the schema, recorded as a new document in the{" "}
          <span className="font-mono">schemas</span> collection. Nothing happens until you confirm.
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

      <div className="flex flex-col gap-3">
        <H4>What happens when you confirm</H4>
        {hasData ? (
          <>
            <Description>
              The database already holds {plural(status.liveCount, "live policy", "live policies")} and{" "}
              {plural(status.quarantineCount, "quarantined row", "quarantined rows")}. Choose where the new rules
              apply:
            </Description>
            <ScopeOption
              id="all"
              selected={scope}
              onSelect={setScope}
              title="The whole database"
              text="Deletes all live policies and quarantined rows (including fixes made to quarantined rows), then ingests the spreadsheet again under the new rules. Every document is stamped with the new version."
            />
            <ScopeOption
              id="quarantine"
              selected={scope}
              onSelect={setScope}
              title="Only the quarantine"
              text="Live policies are left as they are, even if they would not pass the new rules. Quarantined rows are checked again; those that now pass move to live with the new version."
            />
          </>
        ) : (
          <Description>
            The database is empty, so the spreadsheet is ingested under the new rules and every document is stamped
            with version {version}.
          </Description>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button onPress={onBack}>Back to editing</Button>
        <Button variant="primary" isDisabled={!canConfirm} onPress={() => onApply(scope)}>
          {`Create version ${version}`}
        </Button>
      </div>
    </BlockingOverlay>
  );
}
