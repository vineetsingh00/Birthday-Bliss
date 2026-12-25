import { BirthdayProfile, ThemeId } from "@/types/birthday";

const PROFILE_KEY = "birthday_bliss_profile_v1";
const THEME_KEY = "birthday_bliss_theme_v1";
const CAKE_CUT_KEY = "birthday_bliss_cake_cut_v1";

/**
 * Loads the unlocked profile from LocalStorage, or returns null so first-time
 * visitors land on the Welcome / Login page (auto-filled with Ankit & 27/12/2026).
 */
export function loadStoredProfile(): BirthdayProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<BirthdayProfile>;
    if (
      typeof parsed.id === "string" &&
      typeof parsed.fullName === "string" &&
      typeof parsed.dateOfBirth === "string"
    ) {
      return {
        id: parsed.id,
        fullName: parsed.fullName,
        dateOfBirth: parsed.dateOfBirth,
        isSharedGuest: Boolean(parsed.isSharedGuest),
        createdAt: parsed.createdAt || new Date().toISOString(),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: BirthdayProfile): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredProfile(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(CAKE_CUT_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadStoredTheme(): ThemeId {
  if (typeof window === "undefined") return "royal-purple";
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    if (
      value === "royal-purple" ||
      value === "rose-gold" ||
      value === "midnight-gold"
    ) {
      return value;
    }
    return "royal-purple";
  } catch {
    return "royal-purple";
  }
}

export function saveStoredTheme(theme: ThemeId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}
