"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getSchema, getSchemaPublishStatus, publishSchema } from "@/lib/api";
import { useMigrationData } from "@/lib/MigrationDataContext";
import { useProfile } from "@/lib/ProfileContext";
import { applyFieldEdit, buildSections, diffSchemas, formToNode } from "@/lib/schemaModel";

export const NOTICE_MS = 2500;

/** Shown while the backend publishes the new schema version (one request; the backend does all the steps). */
export const APPLY_STAGES = {
  preparing: { step: 0, message: "Preparing changes", hint: null },
  publishing: {
    step: 1,
    message: "Publishing the new schema version",
    hint: "Recording the version, applying the rules and checking the data against them.",
  },
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * State for the Data Model tab, built around an editing session:
 * 1. Rules are read only until `handleStartEditing`.
 * 2. Edits go to a local draft; nothing reaches MongoDB.
 * 3. `handleOpenReview` asks the backend for the version status and shows the changes. Confirming runs
 *    `handleApply(scope)`, a single backend call that records the new schema version and re-processes the
 *    data (everything, or only the quarantine, when data already exists). No logic lives here.
 */
export function useSchemaRules() {
  const { refresh } = useMigrationData();
  const { actor } = useProfile();
  const [publishStatus, setPublishStatus] = useState(null); // { currentVersion, nextVersion, liveCount, quarantineCount, hasData }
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

  // ----- Save: the backend publishes a new schema version -----
  const handleOpenReview = async () => {
    if (changes.length === 0) return;
    setTarget(null);
    setApplyError(null);
    setApplyStage("preparing"); // the status request can take a few seconds; show the loader meanwhile
    try {
      setPublishStatus(await getSchemaPublishStatus());
      setIsReviewOpen(true);
    } catch (e) {
      setApplyError(`Could not read the schema version status: ${e.message}`);
    } finally {
      setApplyStage(null);
    }
  };
  const handleBackToEditing = () => setIsReviewOpen(false);

  /** scope: "all" | "quarantine"; ignored by the backend when the database is empty. */
  const handleApply = async (scope) => {
    setIsReviewOpen(false);
    setApplyError(null);
    setApplyStage("publishing");

    let result;
    try {
      result = await publishSchema(draft, publishStatus?.hasData ? scope : null, actor);
    } catch (e) {
      setApplyError(`The new schema version could not be published: ${e.message}`);
      setApplyStage(null);
      await refresh(); // keep the draft so the user can retry; only the data counts are re-read
      return;
    }

    await refresh();
    await loadRules();
    setApplyStage(null);
    setIsEditing(false);

    let text;
    if (result.quarantineRecheck) {
      const { released, stillBlocked } = result.quarantineRecheck;
      text = `Schema version ${result.version} is active. ${plural(released, "quarantined row passed and is", "quarantined rows passed and are")} now live; ${stillBlocked} still blocked. Existing live policies were not changed.`;
    } else {
      const { read, quarantined } = result.ingestion;
      text =
        quarantined === 0
          ? `Schema version ${result.version} is active. All ${plural(read, "policy", "policies")} are live.`
          : `Schema version ${result.version} is active. ${plural(read - quarantined, "policy is", "policies are")} live and ${plural(quarantined, "row was", "rows were")} quarantined.`;
    }
    setNotice({ tone: "success", title: `Schema version ${result.version} saved`, text });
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
    publishStatus,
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
