"use client";

import { useState } from "react";
import { Banner } from "@via-ds/components/banner";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Body, Description, H2, H3, Label } from "@via-ds/components/typography";
import EditSessionBar from "@/components/data-model/EditSessionBar";
import JsonModal from "@/components/data-model/JsonModal";
import PublishReview from "@/components/data-model/PublishReview";
import RuleEditor from "@/components/data-model/RuleEditor";
import SchemaSection from "@/components/data-model/SchemaSection";
import { APPLY_STAGES, NOTICE_MS, useSchemaRules } from "@/components/data-model/useSchemaRules";
import { useMigrationData } from "@/lib/MigrationDataContext";
import BlockingLoader from "@/components/shared/BlockingLoader";
import BlockingMessage from "@/components/shared/BlockingMessage";

const LEVEL_TEXT = {
  strict: "Applies to every insert and update",
  moderate: "Applies to updates of documents that already pass",
  off: "Not enforced",
};
const ACTION_TEXT = {
  error: "Rejects invalid writes",
  errorAndLog: "Rejects invalid writes and logs them",
  warn: "Allows invalid writes but logs a warning",
};

function Fact({ label, value, note }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Label>{label}</Label>
      <p className="text-xl font-semibold">{value}</p>
      {note && <Description>{note}</Description>}
    </div>
  );
}

/**
 * Data Model tab: the schema validation rules set on the live collection, in plain language.
 * Rules are read only until an editing session starts. Changes stay in a local draft; saving opens a
 * review where the user publishes them, with or without re-checking the policies already stored.
 */
export default function DataModelTab() {
  const rules = useSchemaRules();
  const { live, quarantine } = useMigrationData();
  const [isJsonOpen, setIsJsonOpen] = useState(false);
  const { published } = rules;

  if (rules.isLoading) {
    return (
      <Card className="p-8">
        <Body>Reading the validation rules from MongoDB…</Body>
      </Card>
    );
  }

  if (rules.loadError) {
    return (
      <Card className="flex flex-col items-start gap-3 p-8">
        <Label>Data model</Label>
        <H2>The rules could not be read</H2>
        <Body>{rules.loadError}</Body>
        <Button variant="primary" onPress={rules.reload}>
          Try again
        </Button>
      </Card>
    );
  }

  if (!published?.hasValidator) {
    return (
      <Card className="flex flex-col items-start gap-3 p-8">
        <Label>Data model</Label>
        <H2>No validation rules are set</H2>
        <Body>
          The <strong className="font-mono">{published?.collection}</strong> collection has no schema validation, so
          MongoDB accepts any document. Rules would have to be created in MongoDB first.
        </Body>
      </Card>
    );
  }

  const hasChanges = rules.changes.length > 0;
  const selectedPath = rules.target?.mode === "edit" ? rules.target.path : null;
  const stage = rules.applyStage ? APPLY_STAGES[rules.applyStage] : null;

  return (
    <div className="flex flex-col gap-6">
      {stage && <BlockingLoader message={stage.message} hint={stage.hint} />}
      {rules.isReviewOpen && (
        <PublishReview
          collection={published.collection}
          changes={rules.changes}
          liveCount={live.length}
          quarantineCount={quarantine.length}
          onApply={rules.handleApply}
          onBack={rules.handleBackToEditing}
        />
      )}
      {isJsonOpen && (
        <JsonModal schema={rules.draft} hasUnpublishedChanges={hasChanges} onClose={() => setIsJsonOpen(false)} />
      )}
      {rules.notice && (
        <BlockingMessage
          tone={rules.notice.tone}
          title={rules.notice.title}
          text={rules.notice.text}
          durationMs={NOTICE_MS}
        />
      )}

      <Card className="flex flex-col gap-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 max-w-3xl flex-col gap-1">
            <Label>Schema validation</Label>
            <H2>The rules every policy must pass</H2>
            <Body>
              MongoDB checks each policy against these rules when it is saved. A row that breaks one is blocked and
              sent to Quarantine, with the reason.
            </Body>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" onPress={() => setIsJsonOpen(true)}>
              View full JSON
            </Button>
            {!rules.isEditing && (
              <Button variant="primary" onPress={rules.handleStartEditing}>
                Start editing rules
              </Button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <Fact label="Collection" value={<span className="font-mono">{published.collection}</span>} />
          <Fact label="Fields with rules" value={rules.fieldCount} note={`${rules.requiredCount} required`} />
          <Fact
            label="Validation level"
            value={published.validationLevel}
            note={LEVEL_TEXT[published.validationLevel]}
          />
          <Fact
            label="When a rule fails"
            value={published.validationAction}
            note={ACTION_TEXT[published.validationAction]}
          />
        </div>
      </Card>

      {rules.isEditing && (
        <EditSessionBar
          changes={rules.changes}
          publishError={rules.applyError}
          onCancel={rules.handleCancelEditing}
          onSave={rules.handleOpenReview}
        />
      )}
      {!rules.isEditing && rules.applyError && <Banner variant="danger">{rules.applyError}</Banner>}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
        <div className="flex flex-col gap-4">
          {rules.sections.map((section) => (
            <SchemaSection
              key={section.id}
              section={section}
              changedPaths={rules.changedPaths}
              selectedPath={selectedPath}
              isEditing={rules.isEditing}
              onEdit={rules.handleEdit}
              onAdd={rules.handleAdd}
            />
          ))}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-4">
          {rules.target ? (
            <RuleEditor
              key={`${rules.target.mode}-${rules.target.path ?? rules.target.parentPath}`}
              mode={rules.target.mode}
              field={rules.currentField}
              parentPath={rules.target.parentPath}
              sections={rules.sections}
              onApply={rules.handleApplyRule}
              onClose={rules.handleCloseEditor}
            />
          ) : (
            <Card className="flex flex-col gap-3 p-5">
              <H3>{rules.isEditing ? "Pick a rule to change" : "Rules are read only"}</H3>
              <Body>
                {rules.isEditing
                  ? "Select Edit on any rule, or Add a rule on a section. Your changes stay in a draft until you save and publish them."
                  : "Start an editing session to change the rules. Nothing is changed in MongoDB until you save and publish."}
              </Body>
            </Card>
          )}
        </div>
      </div>

      <Banner variant="info">
        Business rules, checks across several fields, are designed but not built yet. Schema validation, shown above,
        is live.
      </Banner>
    </div>
  );
}
