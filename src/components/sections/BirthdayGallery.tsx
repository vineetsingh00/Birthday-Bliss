"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Camera,
  Download,
  ImagePlus,
  Loader2,
  Pin,
  Trash2,
  ZoomIn,
} from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import {
  deleteGalleryPhoto,
  getAllGalleryPhotos,
  saveGalleryPhoto,
  validateImageFile,
} from "@/lib/indexed-db";
import { PRESET_GALLERY_PHOTOS } from "@/lib/preset-media";
import { generateProfileId } from "@/lib/birthday-utils";
import { PresetGalleryPhoto, GalleryPhotoRecord, GalleryPhotoView } from "@/types/birthday";

interface BirthdayGalleryProps {
  userName: string;
  presetPhotos?: PresetGalleryPhoto[];
}

export function BirthdayGallery({
  userName,
  presetPhotos: propPresetPhotos,
}: BirthdayGalleryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const [uploadedPhotos, setUploadedPhotos] = useState<GalleryPhotoView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadStatus, setUploadStatus] = useState<{
    total: number;
    completed: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const presetViews: GalleryPhotoView[] = useMemo(() => {
    const source = propPresetPhotos ?? PRESET_GALLERY_PHOTOS;
    return source.map((item, idx) => ({
      id: item.id,
      name: item.name,
      caption: item.caption,
      mimeType: "image/jpeg",
      size: 0,
      createdAt: idx,
      url: item.url,
      isPreset: true,
    }));
  }, [propPresetPhotos]);

  // User-uploaded memories appear alongside permanent hard-coded preset memories
  const photos = useMemo(
    () => [...uploadedPhotos, ...presetViews],
    [uploadedPhotos, presetViews]
  );

  const revokeAllUrls = useCallback((urls: string[]) => {
    urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const loadPhotos = useCallback(async () => {
    try {
      const records = await getAllGalleryPhotos();
      const nextUrls: string[] = [];
      const views: GalleryPhotoView[] = records.map((rec) => {
        const url = URL.createObjectURL(rec.blob);
        nextUrls.push(url);
        return {
          id: rec.id,
          name: rec.name,
          mimeType: rec.mimeType,
          size: rec.size,
          createdAt: rec.createdAt,
          url,
          caption: rec.caption,
          isPreset: false,
        };
      });

      revokeAllUrls(objectUrlsRef.current);
      objectUrlsRef.current = nextUrls;
      setUploadedPhotos(views);
    } catch {
      setErrorMessage(
        "Unable to access your browser photo storage. Bundled memories are still shown below."
      );
    } finally {
      setIsLoading(false);
    }
  }, [revokeAllUrls]);

  useEffect(() => {
    let active = true;
    getAllGalleryPhotos()
      .then((records) => {
        if (!active) return;
        const nextUrls: string[] = [];
        const views: GalleryPhotoView[] = records.map((rec) => {
          const url = URL.createObjectURL(rec.blob);
          nextUrls.push(url);
          return {
            id: rec.id,
            name: rec.name,
            mimeType: rec.mimeType,
            size: rec.size,
            createdAt: rec.createdAt,
            url,
            caption: rec.caption,
            isPreset: false,
          };
        });
        revokeAllUrls(objectUrlsRef.current);
        objectUrlsRef.current = nextUrls;
        setUploadedPhotos(views);
      })
      .catch(() => {
        if (!active) return;
        setErrorMessage(
          "Unable to access your browser photo storage. Bundled memories are still shown below."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      revokeAllUrls(objectUrlsRef.current);
      objectUrlsRef.current = [];
    };
  }, [revokeAllUrls]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setErrorMessage(null);

    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
      } else {
        validFiles.push(file);
      }
    }

    if (errors.length > 0) {
      setErrorMessage(errors.join(" "));
    }

    if (validFiles.length === 0) return;

    setUploadStatus({ total: validFiles.length, completed: 0 });
    let completed = 0;

    try {
      for (const file of validFiles) {
        const record: GalleryPhotoRecord = {
          id: `${Date.now()}-${generateProfileId()}`,
          name: file.name,
          mimeType: file.type,
          size: file.size,
          createdAt: Date.now() + completed,
          blob: file,
        };
        await saveGalleryPhoto(record);
        completed += 1;
        setUploadStatus({ total: validFiles.length, completed });
      }
      await loadPhotos();
    } catch {
      setErrorMessage(
        "One or more photos could not be saved. Your browser storage may be full."
      );
    } finally {
      setUploadStatus(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeletePhoto = async (id: string) => {
    try {
      await deleteGalleryPhoto(id);
      setUploadedPhotos((prev) => {
        const target = prev.find((p) => p.id === id);
        if (target) {
          URL.revokeObjectURL(target.url);
          objectUrlsRef.current = objectUrlsRef.current.filter(
            (u) => u !== target.url
          );
        }
        return prev.filter((p) => p.id !== id);
      });
      setLightboxIndex(null);
    } catch {
      setErrorMessage("Could not delete that photo. Please try again.");
    }
  };

  const handleDownloadPhoto = (photo: GalleryPhotoView) => {
    const link = document.createElement("a");
    link.href = photo.url;
    link.download = photo.name || `birthday-memory-${photo.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    photos.forEach((photo, idx) => {
      window.setTimeout(() => {
        handleDownloadPhoto(photo);
      }, idx * 220);
    });
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative w-full px-4 py-16 sm:px-6 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="flex flex-col items-center text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-lavender)]/35 bg-white/[0.05] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-lavender)]">
            <Camera className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            Permanent &amp; Personal Memories
          </span>

          <h2
            id="gallery-heading"
            className="mt-4 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight text-gradient-luxury"
          >
            Beautiful Memories of {userName}
          </h2>

          <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
            Pinned keepsake memories stay forever even across dates &amp;
            deployments, and any photos you upload remain safely saved in your
            browser.
          </p>

          {/* Upload & Download Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              multiple
              onChange={(e) => void handleFiles(e.target.files)}
              className="sr-only"
              id="gallery-upload-input"
            />
            <AnimatedButton
              variant="primary"
              onClick={() => fileInputRef.current?.click()}
              disabled={Boolean(uploadStatus)}
            >
              {uploadStatus ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    Saving {uploadStatus.completed}/{uploadStatus.total}...
                  </span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4" />
                  <span>Add Your Memories</span>
                </>
              )}
            </AnimatedButton>

            {photos.length > 0 && (
              <AnimatedButton
                variant="secondary"
                size="md"
                onClick={handleDownloadAll}
              >
                <Download className="h-4 w-4 text-[var(--accent-gold)]" />
                <span>Download All ({photos.length})</span>
              </AnimatedButton>
            )}
          </div>
        </motion.div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mx-auto mt-6 flex max-w-2xl items-start gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4 text-xs text-rose-200 sm:text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Drag & Drop / Masonry Gallery */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`mt-10 rounded-3xl transition ${
            isDragging
              ? "bg-white/[0.04] ring-2 ring-[var(--accent-gold)] ring-offset-4 ring-offset-transparent"
              : ""
          }`}
        >
          {isLoading ? (
            <GlassCard className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[var(--accent-gold)]" />
              <p className="mt-3 text-sm text-white/70">
                Loading your saved memories...
              </p>
            </GlassCard>
          ) : photos.length === 0 ? (
            <GlassCard className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]">
                <Camera className="h-7 w-7" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium text-white">
                Your beautiful memories will appear here.
              </h3>
              <p className="mt-2 max-w-md text-sm text-white/60">
                Select one or more photos (JPG, PNG, WebP, GIF, or AVIF up to
                10 MB each), or drag and drop them here.
              </p>
              <div className="mt-6">
                <AnimatedButton
                  variant="gold"
                  size="md"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>Add Your Memories</span>
                </AnimatedButton>
              </div>
            </GlassCard>
          ) : (
            <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
              {photos.map((photo, index) => (
                <motion.figure
                  key={photo.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-[var(--border-glow)] bg-white/[0.04] shadow-xl"
                >
                  {photo.isPreset && (
                    <span className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-[var(--accent-gold)]/45 bg-[#090B18]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-gold)] backdrop-blur-md">
                      <Pin className="h-3 w-3" />
                      Pinned Keepsake
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Open ${photo.name} in full-screen viewer`}
                    className="block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
                  >
                    <Image
                      src={photo.url}
                      alt={photo.name}
                      width={800}
                      height={600}
                      unoptimized
                      loading="lazy"
                      className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Touch-friendly + Hover Action Bar */}
                  <figcaption className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0B0D1D]/85 px-3.5 py-2.5 backdrop-blur-md">
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-medium text-white/90">
                        {photo.name}
                      </span>
                      {photo.caption && (
                        <span className="block truncate text-[11px] text-white/55">
                          {photo.caption}
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(index)}
                        aria-label={`Zoom ${photo.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-white/85 transition hover:bg-white/[0.16] cursor-pointer"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPhoto(photo)}
                        aria-label={`Download ${photo.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-[var(--accent-gold)] transition hover:bg-white/[0.16] cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      {!photo.isPreset && (
                        <button
                          type="button"
                          onClick={() => void handleDeletePhoto(photo.id)}
                          aria-label={`Delete ${photo.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/15 text-rose-300 transition hover:bg-rose-500/30 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          )}
        </div>
      </div>

      <ImageLightbox
        photos={photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
        onDownload={handleDownloadPhoto}
        onDelete={(id) => void handleDeletePhoto(id)}
      />
    </section>
  );
}
