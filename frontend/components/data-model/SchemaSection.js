"use client";

import { Badge } from "@via-ds/components/badge";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Body, Description, H3 } from "@via-ds/components/typography";
import { describeRule } from "@/lib/schemaModel";

const MAX_CHIPS = 6;

function ValueChips({ values }) {
  const shown = values.slice(0, MAX_CHIPS);
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((value) => (
        <span
          key={String(value)}
          className="rounded-full px-2.5 py-0.5 font-mono text-xs"
          style={{
            backgroundColor: "var(--via-color-background-secondary)",
            border: "1px solid var(--via-color-border-tertiary)",
          }}
        >
          {String(value)}
        </span>
      ))}
      {values.length > MAX_CHIPS && <Description>+{values.length - MAX_CHIPS} more</Description>}
    </div>
  );
}

function RuleRow({ field, isChanged, isSelected, isEditing, onEdit }) {
  const rule = describeRule(field.node, field.required);
  return (
    <div
      className="grid grid-cols-1 items-start gap-2 px-4 py-3 md:grid-cols-[minmax(150px,1fr)_130px_minmax(0,2fr)_auto]"
      style={{
        borderTop: "1px solid var(--via-color-border-tertiary)",
        backgroundColor: isSelected
          ? "var(--via-color-background-accent-green)"
          : isChanged
            ? "var(--via-color-background-accent-yellow)"
            : "transparent",
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <strong className="font-mono text-sm">{field.name}</strong>
        {field.required && <Badge variant="info">Required</Badge>}
        {isChanged && <Badge variant="warning">Edited</Badge>}
      </div>
      <Body>{rule.typeLabel}</Body>
      <div className="flex min-w-0 flex-col gap-1.5">
        {rule.values && <ValueChips values={rule.values} />}
        {rule.phrases
          .filter((phrase) => phrase !== "One of the allowed values")
          .map((phrase) => (
            <Description key={phrase}>{phrase}</Description>
          ))}
        {!rule.values && rule.phrases.length === 0 && <Description>No extra rule</Description>}
      </div>
      <Button onPress={onEdit} isDisabled={!isEditing}>
        Edit
      </Button>
    </div>
  );
}

/**
 * One section of the schema (the top level or a group of fields) as a card of rules,
 * each with its type, plain-language constraints and an Edit button.
 */
export default function SchemaSection({ section, changedPaths, selectedPath, isEditing, onEdit, onAdd }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <div className="flex flex-col gap-0.5">
          <H3>{section.title}</H3>
          {section.path && <Description className="font-mono">{section.path}</Description>}
        </div>
        <Button onPress={() => onAdd(section.path)} isDisabled={!isEditing}>
          Add a rule
        </Button>
      </div>
      {section.fields.length === 0 ? (
        <div className="px-4 pb-4">
          <Description>No fields yet.</Description>
        </div>
      ) : (
        section.fields.map((field) => (
          <RuleRow
            key={field.path}
            field={field}
            isChanged={changedPaths.has(field.path)}
            isSelected={selectedPath === field.path}
            isEditing={isEditing}
            onEdit={() => onEdit(field.path)}
          />
        ))
      )}
    </Card>
  );
}
