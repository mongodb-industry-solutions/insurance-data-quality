"use client";

/**
 * Greyed full-screen backdrop with a centred card. It covers the page, so nothing behind it can be
 * clicked. Used for the loading pop-up and for short result messages. `cardStyle` and `cardClassName`
 * adjust the card (white, left-aligned content by default).
 */
export default function BlockingOverlay({ role = "alertdialog", label, cardStyle, cardClassName = "", children }) {
  return (
    <div
      role={role}
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{
        backgroundColor: "color-mix(in srgb, var(--via-color-background-inverse-primary) 50%, transparent)",
      }}
    >
      <div
        className={`relative flex w-full max-w-sm flex-col gap-2 overflow-hidden rounded-xl px-6 py-5 ${cardClassName}`}
        style={{
          backgroundColor: "var(--via-color-background-primary)",
          border: "1px solid var(--via-color-border-tertiary)",
          boxShadow: "0 8px 24px color-mix(in srgb, var(--via-color-background-inverse-primary) 25%, transparent)",
          ...cardStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
}
