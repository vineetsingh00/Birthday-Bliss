"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  decodeShareToken,
  encodeShareUrl,
  generateProfileId,
} from "@/lib/birthday-utils";
import {
  clearStoredProfile,
  loadStoredProfile,
  loadStoredTheme,
  saveStoredProfile,
  saveStoredTheme,
} from "@/lib/storage";
import { BirthdayProfile, ThemeId } from "@/types/birthday";

interface ClientSnapshot {
  isHydrated: boolean;
  profile: BirthdayProfile | null;
  theme: ThemeId;
}

const SERVER_SNAPSHOT: ClientSnapshot = {
  isHydrated: false,
  profile: null,
  theme: "royal-purple",
};

let cachedClientSnapshot: ClientSnapshot | null = null;
const listeners = new Set<() => void>();

function readClientSnapshot(): ClientSnapshot {
  let theme = loadStoredTheme();
  let profile = loadStoredProfile();

  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const inviteToken = params.get("invite");
    if (inviteToken) {
      const decoded = decodeShareToken(inviteToken);
      if (decoded) {
        theme = decoded.theme;
        const nowIso = new Date().toISOString();
        profile = {
          id: decoded.id,
          fullName: decoded.name,
          dateOfBirth: `--${decoded.md}`,
          isSharedGuest: true,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
      }
    }
  }

  return {
    isHydrated: true,
    profile,
    theme,
  };
}

function getClientSnapshot(): ClientSnapshot {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = readClientSnapshot();
  }
  return cachedClientSnapshot;
}

function getServerSnapshot(): ClientSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function emitUpdate(next: ClientSnapshot): void {
  cachedClientSnapshot = next;
  listeners.forEach((cb) => cb());
}

export function useBirthdayProfile() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", snapshot.theme);
    }
  }, [snapshot.theme]);

  const setTheme = useCallback(
    (nextTheme: ThemeId) => {
      saveStoredTheme(nextTheme);
      const current = getClientSnapshot();
      emitUpdate({ ...current, theme: nextTheme });
    },
    []
  );

  const createOrUpdateProfile = useCallback(
    (fullName: string, dateOfBirth: string) => {
      const current = getClientSnapshot();
      const nowIso = new Date().toISOString();
      const nextProfile: BirthdayProfile = {
        id: current.profile?.id ?? generateProfileId(),
        fullName: fullName.trim(),
        dateOfBirth,
        isSharedGuest: false,
        createdAt: current.profile?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };
      saveStoredProfile(nextProfile);

      if (
        typeof window !== "undefined" &&
        window.location.search.includes("invite=")
      ) {
        const url = new URL(window.location.href);
        url.searchParams.delete("invite");
        window.history.replaceState({}, "", url.toString());
      }

      emitUpdate({ ...current, profile: nextProfile });
      return nextProfile;
    },
    []
  );

  const resetProfile = useCallback(() => {
    clearStoredProfile();
    if (
      typeof window !== "undefined" &&
      window.location.search.includes("invite=")
    ) {
      const url = new URL(window.location.href);
      url.searchParams.delete("invite");
      window.history.replaceState({}, "", url.toString());
    }
    const current = getClientSnapshot();
    emitUpdate({ ...current, profile: null });
  }, []);

  const getShareUrl = useCallback(() => {
    if (!snapshot.profile) return "";
    return encodeShareUrl(snapshot.profile, snapshot.theme);
  }, [snapshot.profile, snapshot.theme]);

  return {
    profile: snapshot.profile,
    theme: snapshot.theme,
    isHydrated: snapshot.isHydrated,
    setTheme,
    createOrUpdateProfile,
    resetProfile,
    getShareUrl,
  };
}
