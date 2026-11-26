"use client";

import { ViaProvider } from "@via-ds/components/provider";
import { Toaster } from "@via-ds/components/toast";
import { MigrationDataProvider } from "@/lib/MigrationDataContext";
import { ProfileProvider } from "@/lib/ProfileContext";

export function Providers({ children }) {
  return (
    <ViaProvider colorScheme="light">
      <ProfileProvider>
        <MigrationDataProvider>{children}</MigrationDataProvider>
      </ProfileProvider>
      <Toaster className="toaster-center" />
    </ViaProvider>
  );
}
