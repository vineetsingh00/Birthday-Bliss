import { Suspense } from "react";
import { BirthdayExperience } from "@/components/BirthdayExperience";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center text-sm text-white/70">
          Loading Birthday Bliss...
        </div>
      }
    >
      <BirthdayExperience />
    </Suspense>
  );
}
