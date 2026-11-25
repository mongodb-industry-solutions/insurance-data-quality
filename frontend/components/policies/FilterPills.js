"use client";

import { Description } from "@via-ds/components/typography";
import { ALL } from "@/lib/policyModel";

function Pill({ label, count, isSelected, dotColor, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onSelect}
      className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm transition-colors"
      style={{
        border: `1px solid ${isSelected ? "var(--via-color-icon-accent-green)" : "var(--via-color-border-secondary)"}`,
        backgroundColor: isSelected
          ? "var(--via-color-background-accent-green)"
          : "var(--via-color-background-primary)",
        color: "var(--via-color-text-primary)",
        fontWeight: isSelected ? 600 : 400,
      }}
    >
      {dotColor && (
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dotColor }} aria-hidden="true" />
      )}
      {label}
      <span style={{ color: "var(--via-color-text-secondary)" }} className="tabular-nums">
        {count}
      </span>
    </button>
  );
}

/**
 * A single-choice filter shown as clickable pills with counts, including an "All" pill.
 * `options` are { id, label, count }; `getDotColor(id)` optionally adds a coloured dot.
 */
export default function FilterPills({ label, allLabel, value, options, totalCount, onChange, getDotColor }) {
  return (
    <div className="flex flex-col gap-2">
      <Description>{label}</Description>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        <Pill label={allLabel} count={totalCount} isSelected={value === ALL} onSelect={() => onChange(ALL)} />
        {options.map((option) => (
          <Pill
            key={option.id}
            label={option.label}
            count={option.count}
            isSelected={value === option.id}
            dotColor={getDotColor?.(option.id)}
            onSelect={() => onChange(option.id)}
          />
        ))}
      </div>
    </div>
  );
}
