"use client";

import BlockingOverlay from "@/components/shared/BlockingOverlay";

const TONES = {
  success: {
    background: "var(--via-color-background-accent-green)",
    accent: "var(--via-color-green-500)",
    title: "var(--via-color-green-700)",
  },
  error: {
    background: "var(--via-color-background-accent-red)",
    accent: "var(--via-color-icon-accent-red)",
    title: "var(--via-color-icon-accent-red)",
  },
};

/**
 * Compact result message in the middle of a greyed, blocked screen. It follows the issue comment cards:
 * a light green ("success") or light red ("error") card with a slim accent on the left, a serif title
 * and one line of explanation, plus a hairline bar that counts down the time left.
 * The caller closes it after `durationMs`.
 */
export default function BlockingMessage({ tone = "success", title, text, durationMs = 2000 }) {
  const colors = TONES[tone] ?? TONES.success;
  return (
    <BlockingOverlay
      role="alert"
      label={title}
      cardStyle={{
        backgroundColor: colors.background,
        border: "1px solid color-mix(in srgb, var(--via-color-border-tertiary) 80%, transparent)",
        borderLeft: `4px solid ${colors.accent}`,
      }}
    >
      <p className="display-serif text-xl leading-snug" style={{ color: colors.title }}>
        {title}
      </p>
      <p className="text-sm leading-relaxed" style={{ color: "var(--via-color-text-primary)" }}>
        {text}
      </p>
      <div
        className="notice-countdown absolute bottom-0 left-0 h-0.5"
        style={{ backgroundColor: colors.accent, animationDuration: `${durationMs}ms` }}
        aria-hidden="true"
      />
    </BlockingOverlay>
  );
}
