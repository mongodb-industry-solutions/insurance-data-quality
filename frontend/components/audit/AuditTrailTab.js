"use client";

import { Badge } from "@via-ds/components/badge";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { SearchField } from "@via-ds/components/search-field";
import { Body, H2 } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";
import { useAuditTrail } from "@/components/audit/useAuditTrail";

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const formatTime = (iso) => (iso ? new Date(iso).toLocaleString() : "");

// A restrained palette: brand green for what passed, slate for work in progress, one red for what is blocked.
const GREEN = "var(--via-color-green-500)";
const GREEN_TINT = "var(--via-color-background-accent-green)";
const SLATE = "var(--via-color-text-secondary)";
const SLATE_TINT = "var(--via-color-background-secondary)";
const RED = "var(--via-color-icon-accent-red)";
const BORDER = "var(--via-color-border-tertiary)";

/** Dot colour and label of an event, used by the journey strip and the timeline. */
function eventStyle(event) {
  if (event.type === "edited") return { dot: SLATE, label: "Edited" };
  if (event.outcome === "released") return { dot: GREEN, label: "Passed" };
  return { dot: RED, label: "Blocked" };
}

const initials = (name = "?") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

/** A value as a small chip: slate and struck through for the old value, green for the new one. */
function ValueChip({ value, isNew }) {
  const isEmpty = value === null || value === undefined || value === "";
  return (
    <span
      className="inline-block max-w-full break-words rounded-md px-2 py-1 font-mono text-sm"
      style={{
        backgroundColor: isNew ? GREEN_TINT : SLATE_TINT,
        border: `1px solid ${isNew ? GREEN : BORDER}`,
        color: isNew ? undefined : SLATE,
        textDecoration: !isNew && !isEmpty ? "line-through" : undefined,
        fontStyle: isEmpty ? "italic" : undefined,
      }}
    >
      {isEmpty ? "empty" : String(value)}
    </span>
  );
}

/** One field change on a single line: field, old value → new value. */
function ChangeLine({ change }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
      <span className="font-mono text-sm font-semibold">{change.field}</span>
      <ValueChip value={change.before} />
      <span aria-hidden="true" className="text-sm">
        →
      </span>
      <ValueChip value={change.after} isNew />
    </div>
  );
}

/** Quiet "who and when" text, kept on the step's own line. */
function Byline({ event }) {
  return (
    <span className="flex shrink-0 items-center gap-2 text-sm" style={{ color: SLATE }}>
      <span
        className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold"
        style={{ backgroundColor: SLATE_TINT, border: `1px solid ${BORDER}`, color: "var(--via-color-text-primary)" }}
        aria-hidden="true"
      >
        {initials(event.actor?.name)}
      </span>
      {event.actor?.name ?? "Unknown"} · {formatTime(event.at)}
    </span>
  );
}

/** One step of the timeline: the change on the left, the byline on the right. */
function EventBlock({ event, isLast }) {
  const { dot } = eventStyle(event);
  const isPass = event.outcome === "released";
  return (
    <li className="relative flex gap-4 pb-5 last:pb-0">
      {!isLast && (
        <span
          className="absolute left-[6px] top-5 h-[calc(100%-1rem)] w-px"
          style={{ backgroundColor: BORDER }}
          aria-hidden="true"
        />
      )}
      <span className="z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: dot }} aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-col gap-2">
          {event.type === "edited" ? (
            (event.changes ?? []).map((change) => <ChangeLine key={change.field} change={change} />)
          ) : (
            <>
              <span className="text-base font-semibold" style={{ color: isPass ? undefined : RED }}>
                {isPass ? `Passed, now live (schema v${event.schemaVersion})` : `Still blocked (schema v${event.schemaVersion})`}
              </span>
              {!isPass && event.reason && <span className="text-sm" style={{ color: SLATE }}>{event.reason}</span>}
            </>
          )}
        </div>
        <Byline event={event} />
      </div>
    </li>
  );
}

/** The row's journey at a glance: one dot per event, in order. */
function JourneyDots({ events }) {
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {events.map((event, index) => {
        const { dot, label } = eventStyle(event);
        return (
          <span key={`${event.at}-${index}`} className="flex items-center gap-1" title={`${label}: ${formatTime(event.at)}`}>
            {index > 0 && <span className="h-px w-3" style={{ backgroundColor: BORDER }} />}
            <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: dot }} />
          </span>
        );
      })}
    </span>
  );
}

function TrailCard({ trail, isExpanded, onToggle }) {
  const events = trail.events ?? [];
  const isReleased = trail.status === "released";
  const fields = [...new Set(events.flatMap((e) => (e.changes ?? []).map((c) => c.field)))];
  const bodyId = `audit-${trail._id}`;
  return (
    <div className="overflow-hidden rounded-xl" style={{ borderLeft: `4px solid ${isReleased ? GREEN : SLATE}` }}>
      <Card className="flex flex-col gap-4 px-5 py-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          aria-controls={bodyId}
          className="flex w-full cursor-pointer flex-col gap-2.5 text-left"
        >
          <span className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex flex-wrap items-center gap-2">
              <Icon glyph={isExpanded ? "CaretDown" : "CaretRight"} size="small" />
              <span className="text-xl">
                <span style={{ color: SLATE }}>Policy · </span>
                <strong className="font-mono">{trail.policyId ?? "No policy ID"}</strong>
              </span>
              <Badge variant={isReleased ? "success" : "warning"}>{isReleased ? "Released to live" : "In quarantine"}</Badge>
            </span>
            <JourneyDots events={events} />
          </span>
          <span className="flex flex-wrap items-center gap-1.5 pl-7">
            {fields.map((field) => (
              <span
                key={field}
                className="rounded-md px-2 py-0.5 font-mono text-sm"
                style={{ backgroundColor: SLATE_TINT, border: `1px solid ${BORDER}` }}
              >
                {field}
              </span>
            ))}
            <span className="text-sm" style={{ color: SLATE }}>
              {plural(events.length, "step", "steps")} · {formatTime(trail.updatedAt)}
            </span>
          </span>
        </button>

        {isExpanded && (
          <ol id={bodyId} className="flex flex-col border-t pl-7 pt-4" style={{ borderColor: BORDER }}>
            {events.map((event, index) => (
              <EventBlock key={`${event.at}-${index}`} event={event} isLast={index === events.length - 1} />
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}

/**
 * Audit Trail tab: one compact card per quarantined row that has been worked on, newest activity first.
 * The title names the policy; the dots show the row's journey (edit, blocked, passed). Open a card for the
 * steps: every edit as field, old value → new value, every re-check as passed or blocked.
 */
export default function AuditTrailTab() {
  const audit = useAuditTrail();

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-wrap items-center justify-between gap-4 px-5 py-3">
        <H2>What changed, and when</H2>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
          <div className="w-full max-w-md">
            <SearchField
              aria-label="Search the audit trail"
              placeholder="Policy ID, field, source file or person"
              value={audit.search}
              onChange={audit.setSearch}
              onClear={() => audit.setSearch("")}
            />
          </div>
          <Button onPress={audit.reload} isDisabled={audit.isLoading}>
            Refresh
          </Button>
        </div>
      </Card>

      {audit.error ? (
        <Card className="flex flex-col items-start gap-3 p-8">
          <H2>The audit trail could not be read</H2>
          <Body>{audit.error}</Body>
          <Button variant="primary" onPress={audit.reload}>
            Try again
          </Button>
        </Card>
      ) : audit.isLoading && audit.trails.length === 0 ? (
        <Card className="p-8">
          <Body>Reading the audit trail…</Body>
        </Card>
      ) : audit.visible.length === 0 ? (
        <Card className="p-8">
          <Body>
            {audit.trails.length === 0
              ? "Nothing here yet. Edit a quarantined row and save it, and its trail will appear."
              : "No trail matches your search."}
          </Body>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {audit.visible.map((trail) => (
            <TrailCard
              key={trail._id}
              trail={trail}
              isExpanded={audit.expandedId === trail._id}
              onToggle={() => audit.handleToggle(trail._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
