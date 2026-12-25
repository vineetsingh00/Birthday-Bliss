import type { PresetGalleryPhoto, PresetVoiceNote } from "@/types/birthday";

/**
 * HARD-CODED / BUNDLED GALLERY IMAGES
 * ------------------------------------------------------------------
 * To add your own permanent photos later so they never disappear after
 * deployment or date changes:
 * 1. Copy your image files (.jpg, .png, .webp) into `public/images/gallery/`
 * 2. Add an entry below with `url: "/images/gallery/your-photo.jpg"`
 */
export const PRESET_GALLERY_PHOTOS: PresetGalleryPhoto[] = [
  {
    id: "preset-first-sight",
    name: "The First Time I Saw You",
    caption: "Where everything quietly began",
    url: "/images/gallery/first-sight-memory.svg",
  },
  {
    id: "preset-starlit-talks",
    name: "Late Night Talks Under Stars",
    caption: "Hours that felt like minutes",
    url: "/images/gallery/starlit-talks.svg",
  },
  {
    id: "preset-golden-keepsake",
    name: "Always & Forever Golden",
    caption: "A keepsake for Ankit · 27/12/2026",
    url: "/images/gallery/golden-keepsake.svg",
  },
];

/**
 * HARD-CODED / BUNDLED VOICE NOTES
 * ------------------------------------------------------------------
 * To add your own permanent voice recording after deployment:
 * 1. Place your .mp3, .wav, or .m4a file inside `public/audio/voice-notes/`
 * 2. Add an entry below with `url: "/audio/voice-notes/your-voice.mp3"`
 */
export const PRESET_VOICE_NOTES: PresetVoiceNote[] = [
  {
    id: "preset-voice-prelude",
    title: "A Warm Birthday Wish For You",
    subtitle: "Bundled Keepsake Audio · Always Available",
    url: "/audio/voice-notes/heartfelt-prelude.wav",
  },
];
