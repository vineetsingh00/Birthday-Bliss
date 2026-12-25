import { Suspense } from "react";
import { BirthdayExperience } from "@/components/BirthdayExperience";
import {
  getPublicGalleryPhotos,
  getPublicVoiceNotes,
} from "@/lib/public-media.server";

export default function HomePage() {
  const presetPhotos = getPublicGalleryPhotos();
  const presetVoiceNotes = getPublicVoiceNotes();

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center text-sm text-white/70">
          Loading Birthday Bliss...
        </div>
      }
    >
      <BirthdayExperience
        presetPhotos={presetPhotos}
        presetVoiceNotes={presetVoiceNotes}
      />
    </Suspense>
  );
}
