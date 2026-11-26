"use client";

import { useEffect, useState } from "react";
import { Description } from "@via-ds/components/typography";
import BlockingOverlay from "@/components/shared/BlockingOverlay";

/** "", ".", "..", "..." cycling, so the message visibly keeps working. Driven by state, not CSS. */
function useDots(intervalMs = 400) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount((c) => (c + 1) % 4), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return ".".repeat(count);
}

/**
 * Full-screen overlay with a spinner and a message with animated dots, shown while a step that must finish
 * first is running. The spinner turns with a native SVG animation (constant speed, no CSS involved).
 */
export default function BlockingLoader({ message, hint }) {
  const dots = useDots();
  return (
    <BlockingOverlay label={message} cardClassName="items-center gap-3 px-8 py-6 text-center">
      <svg width="64" height="64" viewBox="0 0 50 50" role="img" aria-label={message}>
        <circle cx="25" cy="25" r="20" fill="none" strokeWidth="4" style={{ stroke: "var(--via-color-border-tertiary)" }} />
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="31.4 125.6"
          style={{ stroke: "var(--via-color-green-500)" }}
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 25 25"
            to="360 25 25"
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
      <p className="display-serif text-lg leading-snug">
        {message}
        {/* Fixed-width slot so the text does not shift as the dots change. */}
        <span className="inline-block w-[1.5em] text-left">{dots}</span>
      </p>
      {hint && <Description>{hint}</Description>}
    </BlockingOverlay>
  );
}
