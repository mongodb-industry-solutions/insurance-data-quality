"use client";

import { Badge } from "@via-ds/components/badge";
import { Card } from "@via-ds/components/card";
import { Tab, TabList, TabPanel, TabPanels, Tabs } from "@via-ds/components/tabs";
import { Body, Description, H2, Label } from "@via-ds/components/typography";
import ManualEdit from "@/components/quarantine/ManualEdit";
import { rowLabel } from "@/lib/quarantineModel";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/**
 * Right column: the selected row's header and two ways to fix it. Manual edit is built; Assisted fix
 * is a placeholder for the planned agent.
 */
export default function ReviewWorkspace({ entry, quarantine }) {
  return (
    <Card className="flex flex-col gap-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Label>
            {rowLabel(entry)} · {entry.sourceFile}
          </Label>
          <H2>{entry.policyId}</H2>
          <Body>{entry.issues.map((issue) => issue.title).join(" · ")}</Body>
        </div>
        <div className="flex items-center gap-2">
          {entry.wasRechecked && <Badge variant="info">Re-checked, still blocked</Badge>}
          <Badge variant="error">{plural(entry.issues.length, "issue")}</Badge>
          <Badge variant="warning">{entry.reviewStatus}</Badge>
        </div>
      </div>

      <Tabs aria-label="Ways to fix this row">
        <TabList>
          <Tab>Manual edit</Tab>
          <Tab>
            <span className="flex items-center gap-2">
              Assisted fix
              <Badge variant="status">To be developed</Badge>
            </span>
          </Tab>
        </TabList>
        <TabPanels>
          <TabPanel>
            <div className="pt-5">
              <ManualEdit key={entry.id} entry={entry} quarantine={quarantine} />
            </div>
          </TabPanel>
          <TabPanel>
            <div className="flex flex-col gap-3 pt-5">
              <H2>An assistant to fix rows for you</H2>
              <Body>
                This is where an agent will propose a correction for each issue, explain its reasoning, and apply the
                fixes you approve, so a whole batch can be cleared in a few clicks.
              </Body>
              <Description>To be developed. Use Manual edit for now.</Description>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Card>
  );
}
