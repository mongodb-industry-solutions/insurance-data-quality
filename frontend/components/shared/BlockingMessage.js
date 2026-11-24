"use client";

import { Icon } from "@via-ds/icons";
import BlockingOverlay from "@/components/shared/BlockingOverlay";

const TONES = {
  success: {
    background: "var(--via-color-background-accent-green)",
    accent: "var(--via-color-green-500)",
    title: "var(--via-color-green-700)",
    glyph: "Checkmark",
  },
  error: {
    background: "var(--via-color-background-accent-red)",
    accent: "var(--via-color-icon-accent-red)",
    title: "var(--via-color-icon-accent-red)",
    glyph: "Warning",
  },
};

/**
 * Friendly result message in the middle of a greyed, blocked screen: a roomy light green ("success") or
 * light red ("error") card with a round icon, a serif title, a short explanation and a hairline bar that
 * counts down the time left. The caller closes it after `durationMs`.
 */
export default function BlockingMessage({ tone = "success", title, text, durationMs = 2000 }) {
  const colors = TONES[tone] ?? TONES.success;
  return (
    <BlockingOverlay
      role="alert"
      label={title}
      widthClass="max-w-xl"
      cardClassName="items-center gap-4 px-12 py-12 text-center"
      cardStyle={{
        backgroundColor: colors.background,
        border: `1px solid color-mix(in srgb, ${colors.accent} 35%, transparent)`,
      }}
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full"
        style={{
          backgroundColor: colors.accent,
          boxShadow: `0 0 0 8px color-mix(in srgb, ${colors.accent} 18%, transparent)`,
        }}
        aria-hidden="true"
      >
        <Icon glyph={colors.glyph} size="xlarge" fill="var(--via-color-background-primary)" />
      </span>
      <p className="display-serif mt-2 text-2xl leading-snug" style={{ color: colors.title }}>
        {title}
      </p>
      <p className="max-w-md text-base leading-relaxed" style={{ color: "var(--via-color-text-primary)" }}>
        {text}
      </p>
      <div
        className="notice-countdown absolute bottom-0 left-0 h-1"
        style={{ backgroundColor: colors.accent, animationDuration: `${durationMs}ms` }}
        aria-hidden="true"
      />
    </BlockingOverlay>
  );
}
