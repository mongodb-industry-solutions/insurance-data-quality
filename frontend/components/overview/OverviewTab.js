"use client";

import { Badge } from "@via-ds/components/badge";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Body, Description, H2, Label } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";
import { ABOUT_TAB_ID } from "@/lib/const/appConfig";
import { useOverview } from "@/components/overview/useOverview";

const HERO_COPY = {
  loading: {
    title: "Checking the migration…",
    body: "Reading the current state from the API.",
  },
  offline: {
    title: "The API is not reachable",
    body: "Start the backend (python main.py) and reload. Nothing can be shown until it is running.",
  },
  empty: {
    title: "Nothing migrated yet",
    body: "The acquired policy block has not been loaded. Run the migration to see how much of it can be trusted.",
  },
  "all-clear": {
    title: "Every row loaded cleanly",
    body: "No policy was blocked. The whole block is live and ready to use.",
  },
};

function heroCopy(overview) {
  if (HERO_COPY[overview.state]) return HERO_COPY[overview.state];
  return {
    title: `${overview.percentClean}% of the block is clean and live`,
    body: `${overview.quarantineCount} of ${overview.rowsRead} policies were blocked before they could pollute the live data. Each one is explained in Quarantine, ready to fix.`,
  };
}

function StatTile({ label, value }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <Label>{label}</Label>
      <p className="text-4xl font-semibold leading-none tabular-nums">{value}</p>
    </Card>
  );
}

function CategoryRow({ category, total, onOpen }) {
  const share = total === 0 ? 0 : Math.round((category.count / total) * 100);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full cursor-pointer flex-col gap-2 rounded-lg p-4 text-left"
      style={{ border: "1px solid var(--via-color-border-tertiary)" }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <Body>{category.label}</Body>
          <Description>{category.hint}</Description>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="error">{category.count}</Badge>
          <Icon glyph="CaretRight" size="small" fill="var(--via-color-icon-secondary)" />
        </div>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: "var(--via-color-background-secondary)" }}
        role="img"
        aria-label={`${share}% of blocked rows`}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${share}%`, backgroundColor: "var(--via-color-icon-accent-red)" }}
        />
      </div>
    </button>
  );
}

/**
 * Overview tab: one-sentence verdict on the migration, five headline numbers, and the blocked rows
 * grouped by cause. `onNavigate` switches tab by id.
 */
export default function OverviewTab({ onNavigate }) {
  const overview = useOverview();
  const copy = heroCopy(overview);
  const hasData = overview.state === "partial" || overview.state === "all-clear";
  const handleGoToIngestion = () => onNavigate("ingestion");
  const handleGoToQuarantine = () => onNavigate("quarantine");
  const handleGoToAbout = () => onNavigate(ABOUT_TAB_ID);

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-wrap items-center justify-between gap-6 p-8">
        <div className="flex min-w-0 max-w-3xl flex-col gap-2">
          <Label>Migration verdict</Label>
          <H2>{copy.title}</H2>
          <Body size="large">{copy.body}</Body>
        </div>
        <div className="flex items-center gap-3">
          {overview.state === "partial" && (
            <Button variant="primary" onPress={handleGoToQuarantine}>
              Review quarantined rows
            </Button>
          )}
          {(hasData || overview.state === "empty") && (
            <Button variant={overview.state === "partial" ? undefined : "primary"} onPress={handleGoToIngestion}>
              {hasData ? "See how it was loaded" : "Go to Ingestion"}
            </Button>
          )}
        </div>
      </Card>

      <section aria-label="Headline numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatTile label="Rows read" value={overview.rowsRead} />
        <StatTile label="Loaded clean" value={overview.liveCount} />
        <StatTile label="Quarantined" value={overview.quarantineCount} />
        <StatTile label="Pending review" value={overview.pendingCount} />
        <StatTile label="Percent clean" value={overview.rowsRead === 0 ? "–" : `${overview.percentClean}%`} />
      </section>

      <Card className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <H2>Why rows were blocked</H2>
          <Description>Grouped by cause. Select a group to open the Quarantine list.</Description>
        </div>
        {overview.categories.length > 0 ? (
          <div className="flex flex-col gap-3">
            {overview.categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                total={overview.quarantineCount}
                onOpen={handleGoToQuarantine}
              />
            ))}
          </div>
        ) : (
          <div
            className="flex items-center gap-3 rounded-lg p-4"
            style={{ border: "1px dashed var(--via-color-border-secondary)" }}
          >
            <Icon glyph="CheckmarkWithCircle" fill="var(--via-color-icon-secondary)" />
            <Body>
              {overview.state === "all-clear"
                ? "Nothing was blocked, so there is nothing to explain."
                : "Blocked rows will be grouped by cause here once a migration has run."}
            </Body>
          </div>
        )}
      </Card>

      <div
        className="flex flex-wrap items-center justify-between gap-6 rounded-2xl p-8"
        style={{
          background:
            "linear-gradient(135deg, var(--via-color-background-inverse-primary), color-mix(in srgb, var(--via-color-icon-accent-green) 65%, var(--via-color-background-inverse-primary)))",
        }}
      >
        <div className="flex min-w-0 max-w-3xl flex-col gap-2">
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--via-color-green-400)" }}
          >
            New to this use case?
          </p>
          <p
            className="display-serif text-3xl leading-tight"
            style={{ color: "var(--via-color-text-inverse-primary)" }}
          >
            See the problem and how this solution fixes it
          </p>
          <p style={{ color: "var(--via-color-text-inverse-secondary)" }}>
            A short guided story: the problem, the architecture, the migration flow and why it works.
          </p>
        </div>
        <Button variant="primary" onPress={handleGoToAbout}>
          Learn more about this solution
        </Button>
      </div>
    </div>
  );
}
