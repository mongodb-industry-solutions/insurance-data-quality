"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_PROFILE_ID, PROFILES, toActor } from "@/lib/const/profiles";

const STORAGE_KEY = "idq-profile";
const ProfileContext = createContext(null);

/** Holds the selected demo profile. The choice is remembered in this browser only. */
export function ProfileProvider({ children }) {
  const [profileId, setProfileId] = useState(DEFAULT_PROFILE_ID);

  // Read after mount to avoid a hydration mismatch.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (PROFILES.some((p) => p.id === stored)) setProfileId(stored);
    } catch {}
  }, []);

  const selectProfile = useCallback((id) => {
    if (!PROFILES.some((p) => p.id === id)) return;
    setProfileId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {}
  }, []);

  const value = useMemo(() => {
    const profile = PROFILES.find((p) => p.id === profileId) ?? PROFILES[0];
    return { profile, actor: toActor(profile), profiles: PROFILES, selectProfile };
  }, [profileId, selectProfile]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

/** @returns {{profile: object, actor: {name, role, email}, profiles: object[], selectProfile: (id: string) => void}} */
export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used inside ProfileProvider");
  return context;
}
