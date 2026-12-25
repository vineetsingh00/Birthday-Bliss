import type { GalleryPhotoRecord, VoiceNoteRecord } from "@/types/birthday";

const DB_NAME = "BirthdayBlissGalleryDB";
const DB_VERSION = 2;
const PHOTOS_STORE = "photos";
const VOICE_STORE = "voiceNotes";

export const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function openGalleryDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTOS_STORE)) {
        const store = db.createObjectStore(PHOTOS_STORE, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(VOICE_STORE)) {
        const voiceStore = db.createObjectStore(VOICE_STORE, { keyPath: "id" });
        voiceStore.createIndex("createdAt", "createdAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open gallery storage."));
  });
}

export async function getAllGalleryPhotos(): Promise<GalleryPhotoRecord[]> {
  const db = await openGalleryDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTOS_STORE, "readonly");
    const store = tx.objectStore(PHOTOS_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      const records = (request.result as GalleryPhotoRecord[]) ?? [];
      records.sort((a, b) => b.createdAt - a.createdAt);
      resolve(records);
    };
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to read saved photos."));
    tx.oncomplete = () => db.close();
  });
}

export async function saveGalleryPhoto(
  record: GalleryPhotoRecord
): Promise<void> {
  const db = await openGalleryDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTOS_STORE, "readwrite");
    const store = tx.objectStore(PHOTOS_STORE);
    const request = store.put(record);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to save photo to IndexedDB."));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  const db = await openGalleryDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTOS_STORE, "readwrite");
    const store = tx.objectStore(PHOTOS_STORE);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to delete photo."));
    tx.oncomplete = () => db.close();
  });
}

export async function getAllVoiceNotes(): Promise<VoiceNoteRecord[]> {
  const db = await openGalleryDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, "readonly");
    const store = tx.objectStore(VOICE_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      const records = (request.result as VoiceNoteRecord[]) ?? [];
      records.sort((a, b) => b.createdAt - a.createdAt);
      resolve(records);
    };
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to read saved voice notes."));
    tx.oncomplete = () => db.close();
  });
}

export async function saveVoiceNote(record: VoiceNoteRecord): Promise<void> {
  const db = await openGalleryDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, "readwrite");
    const store = tx.objectStore(VOICE_STORE);
    const request = store.put(record);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to save voice note."));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteVoiceNote(id: string): Promise<void> {
  const db = await openGalleryDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, "readwrite");
    const store = tx.objectStore(VOICE_STORE);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to delete voice note."));
    tx.oncomplete = () => db.close();
  });
}

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    return `"${file.name}" is not a supported image format (use JPG, PNG, WebP, GIF, or AVIF).`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return `"${file.name}" is ${sizeMb} MB — maximum allowed size is 10 MB.`;
  }
  return null;
}

export function validateAudioFile(file: File): string | null {
  const isAudioMime = file.type.startsWith("audio/") || file.type === "video/webm";
  const hasAudioExt = /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(file.name);
  if (!isAudioMime && !hasAudioExt) {
    return `"${file.name}" is not a supported audio format (use MP3, WAV, M4A, OGG, or WebM).`;
  }
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return `"${file.name}" is ${sizeMb} MB — maximum allowed size is 15 MB.`;
  }
  return null;
}
