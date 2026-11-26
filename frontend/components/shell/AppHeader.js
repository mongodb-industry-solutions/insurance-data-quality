"use client";

import { Badge } from "@via-ds/components/badge";
import { Logo } from "@via-ds/components/logo";
import { Icon } from "@via-ds/icons";
import { APP_NAME, APP_TAGLINE, CONTEXT_CHIPS } from "@/lib/const/appConfig";
import ProfileSwitcher from "@/components/shell/ProfileSwitcher";
import ResetDialog from "@/components/shell/ResetDialog";

// Primitive green on purpose: the semantic brand icon token is too dark on the inverse background.
const BRAND_ON_DARK = "var(--via-color-green-400)";
const CHIP_BORDER = "color-mix(in srgb, var(--via-color-text-inverse-primary) 22%, transparent)";
const CHIP_BACKGROUND = "color-mix(in srgb, var(--via-color-text-inverse-primary) 8%, transparent)";

function ContextChip({ icon, label, value }) {
  return (
    <div
      className="flex items-center gap-2 rounded-full px-4 py-2"
      style={{ border: `1px solid ${CHIP_BORDER}`, backgroundColor: CHIP_BACKGROUND }}
    >
      <Icon glyph={icon} size="medium" fill={BRAND_ON_DARK} />
      <span className="text-sm" style={{ color: "var(--via-color-text-inverse-secondary)" }}>
        {label}
      </span>
      <span className="font-mono text-sm" style={{ color: "var(--via-color-text-inverse-primary)" }}>
        {value}
      </span>
    </div>
  );
}

/**
 * Dark header band: app name, batch context chips, API status and the Reset demo action.
 */
export default function AppHeader({
  isConnected,
  isResetOpen,
  onResetOpenChange,
  onConfirmReset,
  isResetting,
  liveCount,
  quarantineCount,
}) {
  return (
    <header className="app-header" style={{ backgroundColor: "var(--via-color-background-inverse-primary)" }}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-8 pb-7 pt-7">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Logo
              logo="MongoDBLogoMark"
              size={44}
              aria-label="MongoDB"
              style={{ color: BRAND_ON_DARK, fill: BRAND_ON_DARK }}
            />
            <div className="h-12 w-px" style={{ backgroundColor: CHIP_BORDER }} aria-hidden="true" />
            <div>
              <h1
                className="display-serif text-4xl leading-tight tracking-tight"
                style={{ color: "var(--via-color-text-inverse-primary)" }}
              >
                {APP_NAME}
              </h1>
              <p className="text-base" style={{ color: "var(--via-color-text-inverse-secondary)" }}>
                {APP_TAGLINE}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Only shown when something is wrong; no badge while the API is reachable. */}
            {!isConnected && (
              <Badge variant="error" showIcon>
                API unreachable
              </Badge>
            )}
            <ResetDialog
              isOpen={isResetOpen}
              onOpenChange={onResetOpenChange}
              onConfirm={onConfirmReset}
              isResetting={isResetting}
              liveCount={liveCount}
              quarantineCount={quarantineCount}
            />
            <ProfileSwitcher />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CONTEXT_CHIPS.map((chip) => (
            <ContextChip key={chip.id} {...chip} />
          ))}
        </div>
      </div>
    </header>
  );
}
