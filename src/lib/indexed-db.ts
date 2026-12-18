import { GalleryPhotoRecord } from "@/types/birthday";

const DB_NAME = "BirthdayBlissGalleryDB";
const DB_VERSION = 1;
const STORE_NAME = "photos";

export const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function openGalleryDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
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
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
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
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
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
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to delete photo."));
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
