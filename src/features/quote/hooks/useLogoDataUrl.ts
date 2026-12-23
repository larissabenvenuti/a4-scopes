"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getLogoSnapshot,
  getServerLogoSnapshot,
  hydrateLogos,
  subscribeLogos,
} from "@/lib/logoStorage";

export function useLogoDataUrl(logoId: string | null): string | null {
  useEffect(() => {
    hydrateLogos();
  }, []);

  return useSyncExternalStore(
    subscribeLogos,
    () => getLogoSnapshot(logoId),
    getServerLogoSnapshot
  );
}