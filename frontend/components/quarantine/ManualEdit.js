"use client";

import { useEffect, useRef } from "react";
import { Button } from "@via-ds/components/button";
import { TextField } from "@via-ds/components/text-field";
import { Body, Description } from "@via-ds/components/typography";
import { formatLine, normalize, rowLabel } from "@/lib/quarantineModel";

const RED_BG = "var(--via-color-background-accent-red)";
const GREEN_BG = "var(--via-color-background-accent-green)";

/** One numbered line of the file view. `sign` is "−" (removed), "+" (added) or blank. */
function DiffLine({ number, sign, tone, children }) {
  const background = tone === "red" ? RED_BG : tone === "green" ? GREEN_BG : "transparent";
  const signColor = tone === "red" ? "var(--via-color-icon-accent-red)" : "var(--via-color-icon-accent-green)";
  return (
    <div className="flex font-mono text-sm leading-7" style={{ backgroundColor: background }}>
      <span
        className="w-12 shrink-0 select-none pr-3 text-right"
        style={{ color: "var(--via-color-text-secondary)" }}
      >
        {number}
      </span>
      <span className="w-6 shrink-0 select-none text-center font-bold" style={{ color: signColor }}>
        {sign}
      </span>
      <span className="min-w-0 flex-1 break-all pr-4">{children}</span>
    </div>
  );
}

/** The explanation under a problem line: what is wrong, what is expected, why it matters, and the fix box. */
function IssueComment({ issue, value, onChange, isFlashing, cardRef }) {
  return (
    <div
      ref={cardRef}
      className={`my-2 ml-[72px] mr-4 flex flex-col gap-3 rounded-lg p-4 font-sans ${isFlashing ? "issue-flash" : ""}`}
      style={{
        backgroundColor: "var(--via-color-background-primary)",
        border: "1px solid var(--via-color-border-tertiary)",
        borderLeft: "4px solid var(--via-color-icon-accent-red)",
      }}
    >
      <Body>
        <strong>{issue.title}</strong>
      </Body>
      <Body>{issue.message}</Body>
      <Description>
        <strong>Why it matters:</strong> {issue.why}
      </Description>
      <TextField
        label="Corrected value"
        placeholder="Type the correct value"
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

/**
 * The raw row shown in full, like a code diff. Fields with an issue are marked red with the plain-language
 * comment under them. Typing a fix (or a fix already saved) adds a green line with the new value.
 */
export default function ManualEdit({ entry, quarantine }) {
  const { valueFor, changedColumns, isSaving, saveError, isFlashing, handleChangeField, handleDiscard, handleSave } =
    quarantine;
  const firstCardRef = useRef(null);
  const unplacedRef = useRef(null);

  // After a re-check that still fails, bring the remaining issue into view.
  useEffect(() => {
    if (isFlashing) {
      (firstCardRef.current ?? unplacedRef.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isFlashing]);

  const columns = Object.keys(entry.rawRow);
  const issuesByColumn = new Map();
  entry.issues.forEach((issue) => {
    if (issue.column) issuesByColumn.set(issue.column, [...(issuesByColumn.get(issue.column) ?? []), issue]);
  });
  const unplaced = entry.issues.filter((issue) => !issue.column);
  const firstIssueId = entry.issues.find((issue) => issue.column)?.id;
  const unsavedCount = changedColumns.length;

  return (
    <div className="flex flex-col gap-4">
      {unplaced.length > 0 && (
        <div
          ref={unplacedRef}
          className={`flex flex-col gap-2 rounded-lg p-4 ${isFlashing ? "issue-flash" : ""}`}
          style={{ backgroundColor: RED_BG }}
        >
          {unplaced.map((issue) => (
            <div key={issue.id}>
              <Body>
                <strong>{issue.title}</strong>
              </Body>
              <Description>{issue.message}</Description>
            </div>
          ))}
        </div>
      )}

      <div
        className="overflow-hidden rounded-xl"
        style={{ border: "1px solid var(--via-color-border-tertiary)" }}
      >
        <div
          className="flex items-center justify-between px-4 py-2 font-mono text-sm"
          style={{
            backgroundColor: "var(--via-color-background-secondary)",
            borderBottom: "1px solid var(--via-color-border-tertiary)",
          }}
        >
          <span>
            {entry.sourceFile} · {rowLabel(entry).toLowerCase()}
          </span>
          <span style={{ color: "var(--via-color-text-secondary)" }}>{columns.length} fields</span>
        </div>

        <div className="py-2">
          {columns.map((column, index) => {
            const issues = issuesByColumn.get(column);
            const original = entry.rawRow[column];
            if (!issues) {
              return (
                <DiffLine key={column} number={index + 1} sign="">
                  {formatLine(column, original)}
                </DiffLine>
              );
            }
            // Original value as the failure saw it, versus what is stored or typed now.
            const found = issues[0].found;
            const current = valueFor(column);
            const isChanged = normalize(current) !== normalize(found);
            return (
              <div key={column}>
                <DiffLine number={index + 1} sign="−" tone="red">
                  {formatLine(column, found)}
                </DiffLine>
                {isChanged && (
                  <DiffLine number="" sign="+" tone="green">
                    {formatLine(column, current)}
                  </DiffLine>
                )}
                {issues.map((issue) => (
                  <IssueComment
                    key={issue.id}
                    issue={issue}
                    value={current}
                    onChange={(value) => handleChangeField(column, value)}
                    isFlashing={isFlashing}
                    cardRef={issue.id === firstIssueId ? firstCardRef : undefined}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
        style={{
          backgroundColor: "var(--via-color-background-primary)",
          border: "1px solid var(--via-color-border-tertiary)",
        }}
      >
        <Description>
          {saveError
            ? `Could not save: ${saveError}`
            : unsavedCount > 0
              ? `${unsavedCount} unsaved ${unsavedCount === 1 ? "change" : "changes"}`
              : "No unsaved changes. Saving re-checks the row; if it passes, it moves to Policies."}
        </Description>
        <div className="flex gap-2">
          <Button onPress={handleDiscard} isDisabled={unsavedCount === 0 || isSaving}>
            Discard
          </Button>
          <Button variant="primary" onPress={handleSave} isDisabled={unsavedCount === 0 || isSaving}>
            {isSaving ? "Checking…" : "Save and re-check"}
          </Button>
        </div>
      </div>
    </div>
  );
}
