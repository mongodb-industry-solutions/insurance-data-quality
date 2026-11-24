"use client";

import { useState } from "react";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Select, SelectItem } from "@via-ds/components/select";
import { Switch } from "@via-ds/components/switch";
import { TextField } from "@via-ds/components/text-field";
import { Body, Description, H3, Label } from "@via-ds/components/typography";
import { TYPE_OPTIONS, isLockedType, isNumericType, nodeToForm, validateRuleForm } from "@/lib/schemaModel";

/**
 * Form to add a rule or edit one. It only changes the local draft; nothing reaches MongoDB until the
 * draft is published. `sections` lists where a new field can go.
 */
export default function RuleEditor({ mode, field, parentPath: initialParent, sections, onApply, onClose }) {
  const isNew = mode === "add";
  const [form, setForm] = useState(() => nodeToForm(field?.node, field?.required));
  const [name, setName] = useState("");
  const [parentPath, setParentPath] = useState(initialParent ?? "");
  const [errors, setErrors] = useState({});

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const locked = isLockedType(form.type);
  const parent = sections.find((section) => section.path === parentPath);
  const canHavePattern = form.type === "string" || form.type === "any";
  const canHaveRange = isNumericType(form.type) || form.type === "any";

  const handleApply = () => {
    const found = validateRuleForm(form, {
      isNew,
      name: name.trim(),
      existingNames: (parent?.fields ?? []).map((f) => f.name),
    });
    setErrors(found);
    if (Object.keys(found).length === 0) onApply({ form, name: name.trim(), parentPath });
  };

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-1">
        <Label>{isNew ? "New rule" : "Edit rule"}</Label>
        <H3>{isNew ? "Add a rule" : field.name}</H3>
        {!isNew && <Description className="font-mono">{field.path}</Description>}
      </div>

      {isNew && (
        <>
          <Select
            label="Section"
            selectedKey={parentPath === "" ? "root" : parentPath}
            onSelectionChange={(key) => setParentPath(key === "root" ? "" : String(key))}
          >
            {sections.map((section) => (
              <SelectItem key={section.id} id={section.id}>
                {section.title}
              </SelectItem>
            ))}
          </Select>
          <TextField
            label="Field name"
            placeholder="for example region"
            value={name}
            onChange={setName}
            isInvalid={Boolean(errors.name)}
            errorMessage={errors.name}
          />
        </>
      )}

      {locked ? (
        <Body>This field is a {form.type === "array" ? "list" : "group of fields"}. Its inner rules are edited in their own section.</Body>
      ) : (
        <Select label="Type" selectedKey={form.type} onSelectionChange={(key) => set("type", String(key))}>
          {TYPE_OPTIONS.map((option) => (
            <SelectItem key={option.id} id={option.id}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      )}

      <div className="flex flex-col gap-2">
        <Switch isSelected={form.required} onChange={(value) => set("required", value)}>
          Required
        </Switch>
        {form.type !== "any" && (
          <Switch isSelected={form.nullable} onChange={(value) => set("nullable", value)}>
            Can be empty
          </Switch>
        )}
      </div>

      {!locked && (
        <>
          <TextField
            label="Allowed values"
            description="Separate with commas. Leave blank to allow any value."
            value={form.values}
            onChange={(value) => set("values", value)}
          />
          {canHavePattern && (
            <TextField
              label="Pattern"
              description="A regular expression, for example ^ACQ-[0-9]{6}$"
              value={form.pattern}
              onChange={(value) => set("pattern", value)}
              isInvalid={Boolean(errors.pattern)}
              errorMessage={errors.pattern}
            />
          )}
          {canHaveRange && (
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Minimum"
                value={form.minimum}
                onChange={(value) => set("minimum", value)}
                isInvalid={Boolean(errors.minimum)}
                errorMessage={errors.minimum}
              />
              <TextField
                label="Maximum"
                value={form.maximum}
                onChange={(value) => set("maximum", value)}
                isInvalid={Boolean(errors.maximum)}
                errorMessage={errors.maximum}
              />
            </div>
          )}
        </>
      )}

      <div className="flex gap-2">
        <Button variant="primary" onPress={handleApply}>
          Apply to draft
        </Button>
        <Button onPress={onClose}>Cancel</Button>
      </div>
      <Description>Applying only changes your draft. Nothing is sent to MongoDB until you publish.</Description>
    </Card>
  );
}
