"use client";

import { useEffect, useState } from "react";
import { Button } from "@via-ds/components/button";
import { Description, H3 } from "@via-ds/components/typography";
import BlockingOverlay from "@/components/shared/BlockingOverlay";

/**
 * Large pop-up with the full schema as JSON. Closes with the Close button, Esc, or a click outside.
 * `hasUnpublishedChanges` tells the reader the JSON includes edits that are not in MongoDB yet.
 */
export default function JsonModal({ schema, hasUnpublishedChanges, onClose }) {
  const [isCopied, setIsCopied] = useState(false);
  const json = JSON.stringify(schema, null, 2);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1500);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <BlockingOverlay
      role="dialog"
      label="Schema as JSON"
      widthClass="max-w-5xl"
      cardClassName="gap-4 px-6 py-5"
      onBackdropClick={onClose}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <H3>Schema as JSON</H3>
          <Description>
            {hasUnpublishedChanges
              ? "The rules as they will be stored, including your unpublished edits."
              : "The rules as MongoDB stores them."}
          </Description>
        </div>
        <div className="flex gap-2">
          <Button onPress={handleCopy}>{isCopied ? "Copied" : "Copy"}</Button>
          <Button variant="primary" onPress={onClose}>
            Close
          </Button>
        </div>
      </div>
      <pre
        className="max-h-[72vh] overflow-auto rounded-lg p-5 font-mono text-[15px] leading-7"
        style={{
          backgroundColor: "var(--via-color-background-secondary)",
          color: "var(--via-color-text-primary)",
          border: "1px solid var(--via-color-border-tertiary)",
        }}
      >
        {json}
      </pre>
    </BlockingOverlay>
  );
}
