"use client";

import { useEffect, useState } from "react";
import { Badge } from "@via-ds/components/badge";
import { Button } from "@via-ds/components/button";
import { TextField } from "@via-ds/components/text-field";
import { Text } from "@via-ds/components/typography";

const display = (v) => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

// { insured: { gender: "F" } } -> { "insured.gender": "F" }; arrays and nulls are leaves.
function flatten(obj, prefix = "") {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(acc, flatten(value, path));
    } else {
      acc[path] = display(value);
    }
    return acc;
  }, {});
}

function Fields({ fields, editable = false, values, onChange }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
      {Object.entries(fields).map(([name, value]) => (
        <TextField
          key={name}
          label={name}
          aria-label={name}
          value={editable ? values[name] ?? "" : value}
          isReadOnly={!editable}
          onChange={editable ? (v) => onChange(name, v) : undefined}
        />
      ))}
    </div>
  );
}

function QuarantineDetail({ record, onSave }) {
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setValues(Object.fromEntries(Object.entries(record.rawRow || {}).map(([k, v]) => [k, display(v)])));
    setError(null);
  }, [record]);

  const dirty = Object.entries(values).some(([k, v]) => v !== display(record.rawRow?.[k]));

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(record._id, values);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <Text textStyle="heading2">Quarantined row {record.sourceRow}</Text>
        <Badge variant="warning">{record.review?.status ?? "pending"}</Badge>
      </div>

      <Text textStyle="heading3" style={{ marginBottom: 8 }}>Why it failed</Text>
      <Fields
        fields={{
          "failure.reason": display(record.failure?.reason),
          "failure.details": display(record.failure?.details),
          sourceFile: display(record.sourceFile),
          quarantinedAt: display(record.quarantinedAt),
        }}
      />

      <Text textStyle="heading3" style={{ margin: "20px 0 8px" }}>Raw row (editable)</Text>
      <Fields
        fields={record.rawRow || {}}
        editable
        values={values}
        onChange={(name, v) => setValues((prev) => ({ ...prev, [name]: v }))}
      />

      <div className="flex items-center gap-3 mt-4">
        <Button variant="primary" onPress={save} isDisabled={!dirty || saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
        {error && <Text textStyle="body" style={{ color: "crimson" }}>{error}</Text>}
      </div>
    </>
  );
}

function LiveDetail({ record }) {
  const status = record.dataQuality?.status;
  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <Text textStyle="heading2">Policy {record.policyId}</Text>
        <Badge variant="status">{status ?? "live"}</Badge>
        <Badge variant="info">read only</Badge>
      </div>
      <Fields fields={flatten(record)} />
    </>
  );
}

export default function RecordDetail({ selected, onSaveQuarantine }) {
  if (!selected) {
    return (
      <div className="p-6">
        <Text textStyle="body">Select an item from the live or quarantine list to see its fields.</Text>
      </div>
    );
  }
  return (
    <div className="p-6">
      {selected.source === "quarantine" ? (
        <QuarantineDetail record={selected.record} onSave={onSaveQuarantine} />
      ) : (
        <LiveDetail record={selected.record} />
      )}
    </div>
  );
}
