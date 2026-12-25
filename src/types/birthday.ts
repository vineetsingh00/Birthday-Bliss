export type ThemeId = "royal-purple" | "rose-gold" | "midnight-gold";

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchGold: string;
}

export interface BirthdayProfile {
  id: string;
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD (or --MM-DD when opened via privacy-safe share link)
  isSharedGuest?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BirthdayStatus = "today" | "upcoming" | "passed";

export interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  nextBirthdayDate: string;
  formattedNextDate: string;
  ageTurning: number | null;
  status: BirthdayStatus;
  daysSinceBirthday: number;
  isLeapBirthday: boolean;
}

export type QuoteLayout = "featured" | "editorial" | "minimal" | "spotlight";

export interface BirthdayQuote {
  id: string;
  template: string;
  authorTag: string;
  layout: QuoteLayout;
}

export interface BirthdayWish {
  id: string;
  title: string;
  message: string;
  category: string;
  iconName: "sparkles" | "heart" | "crown" | "star" | "sun" | "compass";
}

export interface LoveMemory {
  id: string;
  chapter: string;
  title: string;
  story: string;
  whisper: string;
  iconName: "eye" | "smile" | "moon" | "message" | "footprints" | "heart";
}

export interface GalleryPhotoRecord {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: number;
  blob: Blob;
  caption?: string;
}

export interface GalleryPhotoView {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: number;
  url: string;
  caption?: string;
  isPreset?: boolean;
}

export interface PresetGalleryPhoto {
  id: string;
  name: string;
  caption?: string;
  url: string;
}

export interface VoiceNoteRecord {
  id: string;
  title: string;
  mimeType: string;
  size: number;
  durationSec: number;
  createdAt: number;
  blob: Blob;
}

export interface VoiceNoteView {
  id: string;
  title: string;
  subtitle: string;
  mimeType: string;
  durationSec: number;
  createdAt: number;
  url: string;
  isPreset?: boolean;
}

export interface PresetVoiceNote {
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

export interface SharePayload {
  id: string;
  name: string;
  md: string; // MM-DD only (never exposes birth year)
  theme: ThemeId;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}
