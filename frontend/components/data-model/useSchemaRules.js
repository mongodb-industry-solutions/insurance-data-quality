"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getSchema, putSchema } from "@/lib/api";
import { useMigrationData } from "@/lib/MigrationDataContext";
import { applyFieldEdit, buildSections, diffSchemas, formToNode } from "@/lib/schemaModel";

export const NOTICE_MS = 2500;

/** The three steps run after the user saves a schema change. */
export const APPLY_STAGES = {
  resetting: { step: 1, message: "Step 1 of 3: Resetting the data", hint: "Deleting the live policies and the quarantined rows." },
  saving: { step: 2, message: "Step 2 of 3: Saving the new schema", hint: "Writing the new rules to the live collection." },
  ingesting: { step: 3, message: "Step 3 of 3: Re-ingesting the spreadsheet", hint: "Loading every row again, checked against the new rules." },
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * State for the Data Model tab, built around an editing session:
 * 1. Rules are read only until `handleStartEditing`.
 * 2. Edits go to a local draft; nothing reaches MongoDB.
 * 3. `handleOpenReview` shows the changes. Confirming runs `handleApply`: reset the demo data, save the
 *    new schema, then ingest the spreadsheet again. (Schema versioning is not built; a change always
 *    means a reset and a fresh ingestion.)
 */
export function useSchemaRules() {
  const { reset, load } = useMigrationData();
  const [published, setPublished] = useState(null);
  const [draft, setDraft] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [target, setTarget] = useState(null); // { mode: "edit", path } | { mode: "add", parentPath }
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [applyStage, setApplyStage] = useState(null); // null | key of APPLY_STAGES
  const [applyError, setApplyError] = useState(null);
  const [notice, setNotice] = useState(null);

  const loadRules = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getSchema();
      setPublished(result);
      setDraft(result.jsonSchema);
      setLoadError(null);
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  const sections = useMemo(() => (draft ? buildSections(draft) : []), [draft]);
  const changes = useMemo(
    () => (draft && published?.jsonSchema ? diffSchemas(published.jsonSchema, draft) : []),
    [draft, published]
  );
  const changedPaths = useMemo(() => new Set(changes.map((change) => change.path)), [changes]);
  const fieldCount = sections.reduce((total, section) => total + section.fields.length, 0);
  const requiredCount = sections.reduce((total, s) => total + s.fields.filter((f) => f.required).length, 0);

  const currentField = useMemo(() => {
    if (target?.mode !== "edit") return null;
    return sections.flatMap((s) => s.fields).find((field) => field.path === target.path) ?? null;
  }, [target, sections]);

  // ----- Editing session -----
  const handleStartEditing = () => {
    setIsEditing(true);
    setApplyError(null);
  };
  const handleCancelEditing = () => {
    setDraft(published.jsonSchema);
    setTarget(null);
    setIsReviewOpen(false);
    setIsEditing(false);
    setApplyError(null);
  };
  const handleEdit = (path) => setTarget({ mode: "edit", path });
  const handleAdd = (parentPath = "") => setTarget({ mode: "add", parentPath });
  const handleCloseEditor = () => setTarget(null);

  /** Apply the editor form to the draft (not to the database). */
  const handleApplyRule = ({ form, name, parentPath }) => {
    const isNew = target.mode === "add";
    const path = isNew ? (parentPath ? `${parentPath}.${name}` : name) : target.path;
    const node = formToNode(form, isNew ? {} : currentField.node);
    setDraft((schema) => applyFieldEdit(schema, path, node, form.required));
    setTarget(null);
  };

  // ----- Save: reset, new schema, re-ingest -----
  const handleOpenReview = () => {
    if (changes.length === 0) return;
    setTarget(null);
    setIsReviewOpen(true);
  };
  const handleBackToEditing = () => setIsReviewOpen(false);

  const handleApply = async () => {
    setIsReviewOpen(false);
    setApplyError(null);

    setApplyStage("resetting");
    try {
      await reset();
    } catch (e) {
      setApplyError(`Step 1 failed, nothing was changed: ${e.message}`);
      setApplyStage(null);
      return;
    }

    setApplyStage("saving");
    try {
      const saved = await putSchema(draft);
      setPublished(saved);
      setDraft(saved.jsonSchema);
    } catch (e) {
      setApplyError(
        `The data was reset, but the new schema could not be saved: ${e.message}. The old rules are still in place. Run the ingestion again from the Ingestion tab, or retry your changes.`
      );
      setApplyStage(null);
      return;
    }

    setApplyStage("ingesting");
    let text;
    try {
      const result = await load();
      const loaded = result.read - result.quarantined;
      text =
        result.quarantined === 0
          ? `All ${plural(result.read, "policy", "policies")} are live under the new rules.`
          : `${plural(loaded, "policy is", "policies are")} live, and ${plural(result.quarantined, "row was", "rows were")} quarantined under the new rules.`;
    } catch (e) {
      setApplyError(`The new schema is saved, but the ingestion failed: ${e.message}. Run it again from the Ingestion tab.`);
      setApplyStage(null);
      setIsEditing(false);
      return;
    }

    setApplyStage(null);
    setIsEditing(false);
    setNotice({ tone: "success", title: "Schema saved and data re-ingested", text });
    setTimeout(() => setNotice(null), NOTICE_MS);
  };

  return {
    published,
    draft,
    isLoading,
    loadError,
    sections,
    changes,
    changedPaths,
    fieldCount,
    requiredCount,
    isEditing,
    target,
    currentField,
    isReviewOpen,
    applyStage,
    applyError,
    notice,
    handleStartEditing,
    handleCancelEditing,
    handleEdit,
    handleAdd,
    handleCloseEditor,
    handleApplyRule,
    handleOpenReview,
    handleBackToEditing,
    handleApply,
    reload: loadRules,
  };
}
