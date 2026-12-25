import fs from "node:fs";
import path from "node:path";
import { PRESET_GALLERY_PHOTOS, PRESET_VOICE_NOTES } from "@/lib/preset-media";
import type { PresetGalleryPhoto, PresetVoiceNote } from "@/types/birthday";

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
]);

const AUDIO_EXTENSIONS = new Set([
  ".mp3",
  ".wav",
  ".m4a",
  ".ogg",
  ".webm",
  ".aac",
]);

function formatFileTitle(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  const spaced = base.replace(/[-_]+/g, " ").trim();
  if (!spaced) return "Special Memory";
  return spaced.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Automatically discovers every image placed in `public/images/gallery/`
 * so users can drop photos directly into the public folder and deploy.
 */
export function getPublicGalleryPhotos(): PresetGalleryPhoto[] {
  const dir = path.join(process.cwd(), "public", "images", "gallery");
  const presetByUrl = new Map(PRESET_GALLERY_PHOTOS.map((p) => [p.url, p]));

  try {
    if (!fs.existsSync(dir)) return PRESET_GALLERY_PHOTOS;

    const files = fs
      .readdirSync(dir)
      .filter((name) => IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase()))
      .sort((a, b) => {
        // Show user-added raster photos (jpg/png/webp) before starter .svg graphics
        const aIsSvg = path.extname(a).toLowerCase() === ".svg" ? 1 : 0;
        const bIsSvg = path.extname(b).toLowerCase() === ".svg" ? 1 : 0;
        if (aIsSvg !== bIsSvg) return aIsSvg - bIsSvg;
        return a.localeCompare(b);
      });

    if (files.length === 0) return PRESET_GALLERY_PHOTOS;

    return files.map((filename) => {
      const url = `/images/gallery/${encodeURIComponent(filename)}`;
      const existing = presetByUrl.get(`/images/gallery/${filename}`);
      if (existing) return existing;

      return {
        id: `public-img-${filename}`,
        name: formatFileTitle(filename),
        caption: "Saved Keepsake Memory",
        url,
      };
    });
  } catch {
    return PRESET_GALLERY_PHOTOS;
  }
}

/**
 * Automatically discovers every audio file placed in `public/audio/voice-notes/`
 * so bundled voice recordings work seamlessly after deployment.
 */
export function getPublicVoiceNotes(): PresetVoiceNote[] {
  const dir = path.join(process.cwd(), "public", "audio", "voice-notes");
  const presetByUrl = new Map(PRESET_VOICE_NOTES.map((v) => [v.url, v]));

  try {
    if (!fs.existsSync(dir)) return PRESET_VOICE_NOTES;

    const files = fs
      .readdirSync(dir)
      .filter((name) => AUDIO_EXTENSIONS.has(path.extname(name).toLowerCase()))
      .sort((a, b) => a.localeCompare(b));

    if (files.length === 0) return PRESET_VOICE_NOTES;

    return files.map((filename) => {
      const url = `/audio/voice-notes/${encodeURIComponent(filename)}`;
      const existing = presetByUrl.get(`/audio/voice-notes/${filename}`);
      if (existing) return existing;

      return {
        id: `public-voice-${filename}`,
        title: formatFileTitle(filename),
        subtitle: "Bundled Voice Message · Always Available",
        url,
      };
    });
  } catch {
    return PRESET_VOICE_NOTES;
  }
}
