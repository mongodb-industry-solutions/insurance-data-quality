"use client";

import { ProgressCircle } from "@via-ds/components/progress-circle";
import { Description } from "@via-ds/components/typography";
import BlockingOverlay from "@/components/shared/BlockingOverlay";

/**
 * Full-screen overlay with a centred spinner and message, shown while a step that must finish first is running.
 */
export default function BlockingLoader({ message, hint }) {
  return (
    <BlockingOverlay label={message} cardClassName="items-center gap-3 px-8 py-6 text-center">
      <ProgressCircle size="3xlarge" aria-label={message} />
      <p className="display-serif text-lg leading-snug">{message}</p>
      {hint && <Description>{hint}</Description>}
    </BlockingOverlay>
  );
}
