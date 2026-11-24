"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@via-ds/components/button";
import { Text } from "@via-ds/components/typography";
import RecordList from "@/components/policies/RecordList";
import RecordDetail from "@/components/policies/RecordDetail";
import {
  clearPolicies,
  getPolicies,
  getQuarantined,
  loadPolicies,
  updateQuarantined,
} from "@/lib/api";

export default function Home() {
  const [live, setLive] = useState([]);
  const [quarantine, setQuarantine] = useState([]);
  const [selection, setSelection] = useState(null); // { source: "live" | "quarantine", id }
  const [busy, setBusy] = useState(null); // "load" | "clear" | null
  const [message, setMessage] = useState(null); // { text, isError }

  const refresh = useCallback(async () => {
    const [l, q] = await Promise.all([getPolicies(), getQuarantined()]);
    setLive(l);
    setQuarantine(q);
  }, []);

  useEffect(() => {
    refresh().catch((e) => setMessage({ text: `Could not reach the API: ${e.message}`, isError: true }));
  }, [refresh]);

  const run = (name, action, describe) => async () => {
    setBusy(name);
    setMessage(null);
    try {
      const result = await action();
      await refresh();
      setMessage({ text: describe(result), isError: false });
    } catch (e) {
      setMessage({ text: e.message, isError: true });
    } finally {
      setBusy(null);
    }
  };

  const onLoad = run("load", loadPolicies, (r) =>
    `Read ${r.read}: ${r.inserted} inserted, ${r.updated} updated, ${r.quarantined} quarantined.`
  );
  const onClear = run("clear", clearPolicies, (r) =>
    `Deleted ${r.deleted} policies and ${r.quarantineDeleted} quarantined rows.`
  );

  const onSaveQuarantine = async (id, rawRow) => {
    const updated = await updateQuarantined(id, rawRow);
    setQuarantine((prev) => prev.map((d) => (d._id === id ? updated : d)));
  };

  const selected = (() => {
    if (!selection) return null;
    const list = selection.source === "live" ? live : quarantine;
    const record = list.find((d) => d._id === selection.id);
    return record ? { source: selection.source, record } : null;
  })();

  return (
    <main className="grid grid-cols-[220px_minmax(280px,1fr)_minmax(360px,1.4fr)] h-screen">
      {/* Left: actions */}
      <aside className="flex flex-col gap-3 p-4 border-r border-gray-200">
        <Text textStyle="heading3">Actions</Text>
        <Button variant="primary" onPress={onLoad} isDisabled={busy !== null}>
          {busy === "load" ? "Loading..." : "LOAD"}
        </Button>
        <Button variant="danger" onPress={onClear} isDisabled={busy !== null}>
          {busy === "clear" ? "Clearing..." : "Clear"}
        </Button>
        {message && (
          <Text textStyle="body" style={message.isError ? { color: "crimson" } : undefined}>
            {message.text}
          </Text>
        )}
      </aside>

      {/* Middle: live (top) and quarantine (bottom) */}
      <div className="flex flex-col min-h-0 border-r border-gray-200">
        <div className="flex flex-col min-h-0 flex-1 border-b border-gray-200">
          <RecordList
            title="Live policies"
            badgeVariant="success"
            items={live}
            selectedId={selection?.source === "live" ? selection.id : null}
            onSelect={(id) => setSelection({ source: "live", id })}
            getLabel={(d) => d.policyId}
            getDescription={(d) => `${d.policy?.productType ?? ""} · ${d.policy?.status ?? ""}`}
            emptyText="No live policies. Press LOAD."
          />
        </div>
        <div className="flex flex-col min-h-0 flex-1">
          <RecordList
            title="Quarantine"
            badgeVariant="warning"
            items={quarantine}
            selectedId={selection?.source === "quarantine" ? selection.id : null}
            onSelect={(id) => setSelection({ source: "quarantine", id })}
            getLabel={(d) => `Row ${d.sourceRow} · ${d.rawRow?.Policy_ID ?? "unknown policy"}`}
            getDescription={(d) => d.failure?.reason ?? ""}
            emptyText="Nothing in quarantine."
          />
        </div>
      </div>

      {/* Right: detail */}
      <section className="overflow-y-auto">
        <RecordDetail selected={selected} onSaveQuarantine={onSaveQuarantine} />
      </section>
    </main>
  );
}
