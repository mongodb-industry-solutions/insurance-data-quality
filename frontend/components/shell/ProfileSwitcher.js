"use client";

import { useEffect, useRef, useState } from "react";
import { useProfile } from "@/lib/ProfileContext";

const CHIP_BORDER = "color-mix(in srgb, var(--via-color-text-inverse-primary) 22%, transparent)";
const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function Avatar({ name, selected }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
      style={{
        backgroundColor: selected ? "var(--via-color-green-400)" : "var(--via-color-background-secondary)",
        color: "var(--via-color-text-primary)",
      }}
    >
      {initials(name)}
    </span>
  );
}

/**
 * Top-right profile menu. Stands in for a login: the chosen profile is sent as the actor with every change.
 */
export default function ProfileSwitcher() {
  const { profile, profiles, selectProfile } = useProfile();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Signed in as ${profile.name}. Change profile`}
        onClick={() => setIsOpen((open) => !open)}
        className="flex cursor-pointer items-center gap-3 rounded-full py-1 pl-1 pr-4"
        style={{ border: `1px solid ${CHIP_BORDER}`, color: "var(--via-color-text-inverse-primary)" }}
      >
        <Avatar name={profile.name} selected />
        <span className="flex flex-col items-start text-left leading-tight">
          <span className="text-sm font-semibold">{profile.name}</span>
          <span className="text-xs" style={{ color: "var(--via-color-text-inverse-secondary)" }}>
            {profile.role}
          </span>
        </span>
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label="Switch profile"
          className="absolute right-0 top-full z-50 mt-2 flex w-72 flex-col gap-1 rounded-xl p-2"
          style={{
            backgroundColor: "var(--via-color-background-primary)",
            border: "1px solid var(--via-color-border-tertiary)",
            boxShadow: "0 8px 24px color-mix(in srgb, var(--via-color-background-inverse-primary) 25%, transparent)",
          }}
        >
          {profiles.map((option) => {
            const isSelected = option.id === profile.id;
            return (
              <li key={option.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    selectProfile(option.id);
                    setIsOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left"
                  style={{
                    backgroundColor: isSelected ? "var(--via-color-background-accent-green)" : undefined,
                    color: "var(--via-color-text-primary)",
                  }}
                >
                  <Avatar name={option.name} selected={isSelected} />
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="text-sm font-semibold">{option.name}</span>
                    <span className="text-xs" style={{ color: "var(--via-color-text-secondary)" }}>
                      {option.role}
                    </span>
                    <span className="truncate text-xs" style={{ color: "var(--via-color-text-secondary)" }}>
                      {option.email}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
