"use client";

import { Badge } from "@via-ds/components/badge";
import { Banner } from "@via-ds/components/banner";
import { Button } from "@via-ds/components/button";
import { Body, Description, Label } from "@via-ds/components/typography";

const MAX_CHIPS = 5;

/**
 * Bar shown for the whole editing session: how many changes there are so far (as short field chips),
 * Cancel editing, and Save changes, which opens the review step. Nothing is sent to MongoDB from here.
 */
export default function EditSessionBar({ changes, publishError, onCancel, onSave }) {
  const shown = changes.slice(0, MAX_CHIPS);
  return (
    <div
      className="flex flex-col gap-3 rounded-xl px-5 py-4"
      style={{
        backgroundColor: "var(--via-color-background-accent-yellow)",
        border: "1px solid var(--via-color-border-tertiary)",
        borderLeft: "4px solid var(--via-color-icon-accent-yellow)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <Label>Editing session</Label>
            <Badge variant="warning">{changes.length === 0 ? "No changes yet" : `${changes.length} unsaved`}</Badge>
          </div>
          {changes.length === 0 ? (
            <Body>Edit or add rules below. When you are done, choose Save changes to review them.</Body>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              {shown.map((change) => (
                <span
                  key={change.path}
                  className="rounded-full px-2.5 py-0.5 font-mono text-xs"
                  style={{
                    backgroundColor: "var(--via-color-background-primary)",
                    border: "1px solid var(--via-color-border-tertiary)",
                  }}
                >
                  {change.path}
                </span>
              ))}
              {changes.length > MAX_CHIPS && <Description>+{changes.length - MAX_CHIPS} more</Description>}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button onPress={onCancel}>Cancel editing</Button>
          <Button variant="primary" onPress={onSave} isDisabled={changes.length === 0}>
            Save changes
          </Button>
        </div>
      </div>
      {publishError && <Banner variant="danger">{publishError}</Banner>}
    </div>
  );
}
