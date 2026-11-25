"use client";

import { ViaProvider } from "@via-ds/components/provider";
import { Toaster } from "@via-ds/components/toast";
import { MigrationDataProvider } from "@/lib/MigrationDataContext";

export function Providers({ children }) {
  return (
    <ViaProvider colorScheme="light">
      <MigrationDataProvider>{children}</MigrationDataProvider>
      <Toaster className="toaster-center" />
    </ViaProvider>
  );
}
