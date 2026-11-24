"use client";

import { Badge } from "@via-ds/components/badge";
import { Card } from "@via-ds/components/card";
import { Body, Description, H2, Label } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";
import { STORY_TABS } from "@/lib/const/appConfig";

/**
 * Placeholder body for a tab that is not built yet. Shows what the tab is for and what it will
 * contain, so the structure and story order are reviewable before the content exists.
 * `children` render below the hero (used by Quarantine to show its two-column layout).
 */
export default function TabPlaceholder({ tab, children }) {
  const stepNumber = STORY_TABS.findIndex((t) => t.id === tab.id) + 1;

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex items-start gap-5 p-6">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: "var(--via-color-background-accent-green)" }}
        >
          <Icon glyph={tab.icon} size="xlarge" fill="var(--via-color-icon-accent-green)" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Label>
            Step {stepNumber} of {STORY_TABS.length}
          </Label>
          <H2>{tab.title}</H2>
          <Body size="large">{tab.purpose}</Body>
        </div>
        <Badge variant="status" showIcon>
          Planned · phase {tab.phase}
        </Badge>
      </Card>

      {tab.planned.length > 0 && (
        <section aria-label={`What the ${tab.label} tab will contain`} className="flex flex-col gap-3">
          <Description>What will live here</Description>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {tab.planned.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 p-4"
                style={{
                  border: "1px dashed var(--via-color-border-secondary)",
                  borderRadius: "var(--via-border-radius-surface)",
                  backgroundColor: "var(--via-color-background-primary)",
                }}
              >
                <Icon glyph="Clock" fill="var(--via-color-icon-secondary)" />
                <Body>{item}</Body>
              </div>
            ))}
          </div>
        </section>
      )}

      {children}
    </div>
  );
}
