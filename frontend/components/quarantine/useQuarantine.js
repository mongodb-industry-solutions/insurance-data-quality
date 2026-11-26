"use client";

import { useMemo, useState } from "react";
import { recheckQuarantined, updateQuarantined } from "@/lib/api";
import { useMigrationData } from "@/lib/MigrationDataContext";
import { useProfile } from "@/lib/ProfileContext";
import { ALL } from "@/lib/policyModel";
import { display, normalize, parseIssues } from "@/lib/quarantineModel";

const MIN_LOADER_MS = 900;
const FLASH_MS = 2000;
export const NOTICE_MS = 2000;

function toEntry(record) {
  return {
    id: record._id,
    policyId: record.rawRow?.Policy_ID ?? "No policy ID",
    sourceFile: record.sourceFile,
    sourceRow: record.sourceRow,
    reviewStatus: record.review?.status ?? "pending",
    // Set by the backend when a re-check ran and the row stayed blocked.
    wasRechecked: Boolean(record.recheckedAt),
    rawRow: record.rawRow ?? {},
    issues: parseIssues(record),
  };
}

/**
 * State for the Quarantine tab: the list (search and review-status filter), the selected row, the
 * unsaved edits for each row, and saving. Edits are kept per row, so switching rows does not lose them.
 */
export function useQuarantine() {
  const { quarantine, isLoading, isConnected, refresh } = useMigrationData();
  const { actor } = useProfile(); // recorded in the row's audit trail with every edit and re-check
  const [search, setSearch] = useState("");
  const [reviewStatus, setReviewStatus] = useState(ALL);
  const [selectedId, setSelectedId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [flash, setFlash] = useState(null);
  const [notice, setNotice] = useState(null);

  const entries = useMemo(
    () => quarantine.map(toEntry).sort((a, b) => (a.sourceRow ?? Infinity) - (b.sourceRow ?? Infinity) || String(a.policyId).localeCompare(String(b.policyId))),
    [quarantine]
  );

  const statusOptions = useMemo(() => {
    const counts = new Map();
    entries.forEach((entry) => counts.set(entry.reviewStatus, (counts.get(entry.reviewStatus) ?? 0) + 1));
    return [...counts.entries()].map(([id, count]) => ({ id, label: id, count }));
  }, [entries]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (reviewStatus !== ALL && entry.reviewStatus !== reviewStatus) return false;
      if (!query) return true;
      return [entry.policyId, entry.sourceRow, ...entry.issues.map((i) => i.title)].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );
    });
  }, [entries, search, reviewStatus]);

  const selected = visible.find((entry) => entry.id === selectedId) ?? visible[0] ?? null;
  const entryDrafts = (selected && drafts[selected.id]) || {};

  /** Value shown in the editor for a column: the unsaved draft, else what is stored. */
  const valueFor = (column) => (column in entryDrafts ? entryDrafts[column] : display(selected?.rawRow[column]));

  const changedColumns = selected
    ? Object.keys(entryDrafts).filter((column) => normalize(entryDrafts[column]) !== normalize(selected.rawRow[column]))
    : [];

  const handleSelect = (id) => {
    setSelectedId(id);
    setSaveError(null);
  };
  const handleChangeField = (column, value) => {
    setDrafts((current) => ({ ...current, [selected.id]: { ...current[selected.id], [column]: value } }));
  };
  const handleDiscard = () => {
    setDrafts((current) => {
      const { [selected.id]: _removed, ...rest } = current;
      return rest;
    });
    setSaveError(null);
  };
  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const changes = Object.fromEntries(changedColumns.map((column) => [column, entryDrafts[column]]));
      // Saving always re-runs the checks: a passing row moves to live, a failing one stays with its new issues.
      // The loader stays up for at least MIN_LOADER_MS so a fast check does not just flash on screen.
      const [outcome] = await Promise.all([
        updateQuarantined(selected.id, changes, actor).then(() => recheckQuarantined(selected.id, actor)),
        new Promise((resolve) => setTimeout(resolve, MIN_LOADER_MS)),
      ]);
      await refresh();
      handleDiscard();
      // A message blocks the screen for NOTICE_MS. After a failed re-check, the remaining issue is then
      // scrolled into view and flashed, so the change is not missed (it would be hidden behind the message).
      if (outcome.status === "released") {
        setNotice({
          tone: "success",
          title: "Saved! Your policy is now live",
          text: `Great work. ${outcome.policyId} passed every check and has moved to Policies.`,
        });
        setTimeout(() => setNotice(null), NOTICE_MS);
      } else {
        const entryId = selected.id;
        setNotice({
          tone: "error",
          title: "Almost there! A few changes are still needed",
          text: "Your fix was saved, but this row still has a problem. No worries, we'll point you to exactly what is left to fix.",
        });
        setTimeout(() => {
          setNotice(null);
          setFlash({ entryId });
          setTimeout(() => setFlash(null), FLASH_MS + 500);
        }, NOTICE_MS);
      }
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isLoading,
    isConnected,
    totalCount: entries.length,
    visible,
    selected,
    statusOptions,
    search,
    reviewStatus,
    changedColumns,
    isSaving,
    saveError,
    notice,
    isFlashing: Boolean(flash && selected && flash.entryId === selected.id),
    valueFor,
    setSearch,
    setReviewStatus,
    handleSelect,
    handleChangeField,
    handleDiscard,
    handleSave,
  };
}
