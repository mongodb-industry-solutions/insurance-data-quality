"use client";

import { Badge } from "@via-ds/components/badge";
import { Card } from "@via-ds/components/card";
import { SearchField } from "@via-ds/components/search-field";
import { Body, Description, H3 } from "@via-ds/components/typography";
import FilterPills from "@/components/policies/FilterPills";
import { rowLabel } from "@/lib/quarantineModel";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

function TriageItem({ entry, isSelected, onSelect }) {
  const [firstIssue] = entry.issues;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isSelected ? "true" : undefined}
      className="flex w-full cursor-pointer flex-col gap-2 rounded-xl p-4 text-left transition-colors"
      style={{
        border: `1px solid ${isSelected ? "var(--via-color-icon-accent-green)" : "var(--via-color-border-tertiary)"}`,
        borderLeft: `4px solid ${isSelected ? "var(--via-color-icon-accent-green)" : "var(--via-color-icon-accent-red)"}`,
        backgroundColor: isSelected
          ? "var(--via-color-background-accent-green)"
          : "var(--via-color-background-primary)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <strong className="font-mono text-sm">{entry.policyId}</strong>
        <Badge variant="warning">{entry.reviewStatus}</Badge>
      </div>
      <Body>{firstIssue.title}</Body>
      <Description>
        {rowLabel(entry)} · {plural(entry.issues.length, "issue")}
      </Description>
    </button>
  );
}

/**
 * Left column: every quarantined row, with search and a review-status filter. The first issue of each
 * row is shown in plain words, so the list can be scanned without opening anything.
 */
export default function TriageList({ quarantine }) {
  const { visible, selected, totalCount, statusOptions, search, reviewStatus, setSearch, setReviewStatus, handleSelect } =
    quarantine;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <H3>Blocked rows</H3>
        <Badge variant="error">{totalCount}</Badge>
      </div>

      <SearchField
        aria-label="Search blocked rows"
        placeholder="Policy ID, row or issue"
        value={search}
        onChange={setSearch}
        onClear={() => setSearch("")}
      />

      {statusOptions.length > 1 && (
        <FilterPills
          label="Review status"
          allLabel="All"
          value={reviewStatus}
          options={statusOptions}
          totalCount={totalCount}
          onChange={setReviewStatus}
        />
      )}

      <div className="flex flex-col gap-3">
        {visible.length === 0 ? (
          <Description>No blocked row matches.</Description>
        ) : (
          visible.map((entry) => (
            <TriageItem
              key={entry.id}
              entry={entry}
              isSelected={selected?.id === entry.id}
              onSelect={() => handleSelect(entry.id)}
            />
          ))
        )}
      </div>
    </Card>
  );
}
