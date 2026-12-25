import type {
  BirthdayProfile,
  BirthdayStatus,
  CountdownTime,
  SharePayload,
  ThemeDefinition,
  ThemeId,
  ValidationResult,
} from "@/types/birthday";

export const THEMES: ThemeDefinition[] = [
  {
    id: "royal-purple",
    name: "Royal Purple",
    subtitle: "Velvet dusk & champagne",
    swatchPrimary: "#6C3BCE",
    swatchSecondary: "#FF7EB6",
    swatchGold: "#F4D58D",
  },
  {
    id: "rose-gold",
    name: "Rose Gold",
    subtitle: "Blush silk & warm amber",
    swatchPrimary: "#D94F8A",
    swatchSecondary: "#FFB3C6",
    swatchGold: "#F6D2A2",
  },
  {
    id: "midnight-gold",
    name: "Midnight Gold",
    subtitle: "Obsidian night & 24k glow",
    swatchPrimary: "#C99A2E",
    swatchSecondary: "#F8E3A3",
    swatchGold: "#F4D58D",
  },
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function generateProfileId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().split("-")[0];
  }
  return Math.random().toString(36).slice(2, 10);
}

export function validateFullName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a name to personalize your celebration." };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: "Name must be at least 2 characters long." };
  }
  if (trimmed.length > 60) {
    return { valid: false, error: "Name must be 60 characters or fewer." };
  }
  if (!/^[\p{L}\p{M}\s.'-]+$/u.test(trimmed)) {
    return {
      valid: false,
      error: "Please use letters, spaces, apostrophes, periods, or hyphens only.",
    };
  }
  return { valid: true };
}

export function getTodayDateInputMax(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const DEFAULT_CELEBRATION_NAME = "Ankit";
export const DEFAULT_CELEBRATION_DATE = "2026-12-27";

export function validateDateOfBirth(dateStr: string): ValidationResult {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { valid: false, error: "Please select a valid birthday or celebration date." };
  }

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { valid: false, error: "That date does not look valid." };
  }

  const testDate = new Date(year, month - 1, day);
  if (
    testDate.getFullYear() !== year ||
    testDate.getMonth() !== month - 1 ||
    testDate.getDate() !== day
  ) {
    return { valid: false, error: "That calendar date does not exist." };
  }

  if (year < 1900 || year > 2100) {
    return { valid: false, error: "Please enter a year between 1900 and 2100." };
  }

  return { valid: true };
}

/**
 * Parses either a full YYYY-MM-DD DOB or a privacy-safe shared `--MM-DD` celebration date.
 */
export function parseBirthParts(dateOfBirth: string): {
  birthYear: number | null;
  month: number; // 1-12
  day: number; // 1-31
} {
  if (dateOfBirth.startsWith("--")) {
    const [, monthStr, dayStr] = dateOfBirth.slice(2).split("-");
    return {
      birthYear: null,
      month: Number(monthStr) || 1,
      day: Number(dayStr) || 1,
    };
  }
  const [yearStr, monthStr, dayStr] = dateOfBirth.split("-");
  return {
    birthYear: Number(yearStr) || null,
    month: Number(monthStr) || 1,
    day: Number(dayStr) || 1,
  };
}

/**
 * Resolves the celebration calendar date in a specific target year.
 * Leap-year birthdays (Feb 29) are observed on Feb 28 in non-leap years.
 */
export function getCelebrationDateInYear(
  birthMonth: number,
  birthDay: number,
  targetYear: number
): Date {
  if (birthMonth === 2 && birthDay === 29 && !isLeapYear(targetYear)) {
    return new Date(targetYear, 1, 28, 0, 0, 0, 0);
  }
  return new Date(targetYear, birthMonth - 1, birthDay, 0, 0, 0, 0);
}

export function calculateBirthdayStatus(
  dateOfBirth: string,
  now: Date = new Date()
): CountdownTime {
  const { birthYear, month, day } = parseBirthParts(dateOfBirth);
  const isLeapBirthday = month === 2 && day === 29;
  const currentYear = now.getFullYear();

  const todayMidnight = new Date(
    currentYear,
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );

  // If user entered a future target celebration date (e.g. 2026-12-27 or 2027-01-15),
  // count down directly to that exact date.
  const exactTargetDate =
    birthYear !== null ? new Date(birthYear, month - 1, day, 0, 0, 0, 0) : null;
  const isFutureTargetDate =
    exactTargetDate !== null && exactTargetDate.getTime() > todayMidnight.getTime();

  const thisYearCelebration = getCelebrationDateInYear(month, day, currentYear);

  let status: BirthdayStatus;
  let nextBirthday: Date;
  let daysSinceBirthday = 0;

  if (isFutureTargetDate && exactTargetDate) {
    status = "upcoming";
    nextBirthday = exactTargetDate;
  } else if (thisYearCelebration.getTime() === todayMidnight.getTime()) {
    status = "today";
    nextBirthday = getCelebrationDateInYear(month, day, currentYear + 1);
  } else if (thisYearCelebration.getTime() > todayMidnight.getTime()) {
    status = "upcoming";
    nextBirthday = thisYearCelebration;
  } else {
    status = "passed";
    nextBirthday = getCelebrationDateInYear(month, day, currentYear + 1);
    daysSinceBirthday = Math.floor(
      (todayMidnight.getTime() - thisYearCelebration.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  const diffMs = Math.max(0, nextBirthday.getTime() - now.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const seconds = Math.floor((diffMs / 1000) % 60);

  const rawAge =
    birthYear !== null && !isFutureTargetDate
      ? status === "today"
        ? currentYear - birthYear
        : nextBirthday.getFullYear() - birthYear
      : null;
  const ageTurning = rawAge !== null && rawAge > 0 ? rawAge : null;

  const formattedNextDate = nextBirthday.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const nextBirthdayDate = `${nextBirthday.getFullYear()}-${String(
    nextBirthday.getMonth() + 1
  ).padStart(2, "0")}-${String(nextBirthday.getDate()).padStart(2, "0")}`;

  return {
    days,
    hours,
    minutes,
    seconds,
    nextBirthdayDate,
    formattedNextDate,
    ageTurning,
    status,
    daysSinceBirthday,
    isLeapBirthday,
  };
}

export function formatBirthdayDisplay(dateOfBirth: string): string {
  const { birthYear, month, day } = parseBirthParts(dateOfBirth);
  const sampleDate = new Date(birthYear ?? 2000, month - 1, day);
  if (birthYear === null) {
    return sampleDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
    });
  }
  return sampleDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(token: string): string {
  const padded = token.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Creates a privacy-safe share token that intentionally omits birth year.
 */
export function encodeShareUrl(profile: BirthdayProfile, theme: ThemeId): string {
  const { month, day } = parseBirthParts(profile.dateOfBirth);
  const payload: SharePayload = {
    id: profile.id,
    name: profile.fullName.trim(),
    md: `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    theme,
  };
  const token = toBase64Url(JSON.stringify(payload));
  if (typeof window === "undefined") {
    return `?invite=${token}`;
  }
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("invite", token);
  return url.toString();
}

export function decodeShareToken(token: string): SharePayload | null {
  try {
    if (!token || token.length > 512) return null;
    const parsed = JSON.parse(fromBase64Url(token)) as Partial<SharePayload>;
    if (
      typeof parsed.id !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.md !== "string" ||
      !/^\d{2}-\d{2}$/.test(parsed.md)
    ) {
      return null;
    }
    const nameCheck = validateFullName(parsed.name);
    if (!nameCheck.valid) return null;

    const validTheme: ThemeId =
      parsed.theme === "rose-gold" ||
      parsed.theme === "midnight-gold" ||
      parsed.theme === "royal-purple"
        ? parsed.theme
        : "royal-purple";

    return {
      id: parsed.id,
      name: parsed.name.trim(),
      md: parsed.md,
      theme: validTheme,
    };
  } catch {
    return null;
  }
}

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "Friend";
  return trimmed.split(/\s+/)[0] || trimmed;
}
