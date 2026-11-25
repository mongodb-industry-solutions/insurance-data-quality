"use client";

import { Body, Description, Label } from "@via-ds/components/typography";

const TONE_COLOR = {
  green: "var(--via-color-green-500)",
  blue: "var(--via-color-icon-accent-blue)",
  gray: "var(--via-color-border-secondary)",
  red: "var(--via-color-icon-accent-red)",
};

// Count colours: a touch darker than the bar so the numbers stay readable on white.
const TONE_TEXT = {
  green: "var(--via-color-green-600)",
  blue: "var(--via-color-icon-accent-blue)",
  gray: "var(--via-color-text-secondary)",
  red: "var(--via-color-icon-accent-red)",
};

function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** Headline for the load. The breakdown is shown by the coloured counts below, so it is not repeated here. */
function summarize({ read }) {
  return read === 0 ? "The sheet had no rows to read." : `${plural(read, "row")} read`;
}

/**
 * Outcome of the last load: a plain sentence, a proportional bar and a legend with counts.
 */
export default function LoadResult({ result }) {
  const visible = result.segments.filter((segment) => segment.count > 0);
  const timeLabel = result.at ? result.at.toLocaleTimeString() : null;

  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <div className="flex flex-col gap-1">
        <Label>Result{timeLabel ? ` · ${timeLabel}` : ""}</Label>
        <p className="display-serif text-2xl leading-snug">{summarize(result)}</p>
      </div>

      {result.read > 0 && (
        <div
          className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full"
          role="img"
          aria-label={visible.map((s) => `${s.label} ${s.count}`).join(", ")}
        >
          {visible.map((segment) => (
            <div
              key={segment.id}
              style={{ flex: segment.count, backgroundColor: TONE_COLOR[segment.tone] }}
            />
          ))}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {result.segments.map((segment) => (
          <div key={segment.id} className="flex flex-col gap-1">
            <dt className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: TONE_COLOR[segment.tone] }}
                aria-hidden="true"
              />
              <Description>{segment.label}</Description>
            </dt>
            <dd
              className="display-serif text-5xl leading-none tabular-nums"
              style={{ color: TONE_TEXT[segment.tone] }}
            >
              {segment.count}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
