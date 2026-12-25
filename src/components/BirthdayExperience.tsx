"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUp, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useBirthdayCountdown } from "@/hooks/useBirthdayCountdown";
import { useBirthdayProfile } from "@/hooks/useBirthdayProfile";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { BirthdayLogin } from "@/components/auth/BirthdayLogin";
import { Footer } from "@/components/layout/Footer";
import { NAV_ITEMS, Navbar } from "@/components/layout/Navbar";
import { BirthdayCountdown } from "@/components/sections/BirthdayCountdown";
import { BirthdayHero } from "@/components/sections/BirthdayHero";
import { BirthdayQuotes } from "@/components/sections/BirthdayQuotes";
import { LoveMemories } from "@/components/sections/LoveMemories";
import { BirthdayCake } from "@/components/sections/BirthdayCake";
import { BirthdayMusic } from "@/components/sections/BirthdayMusic";
import { BirthdayWishes } from "@/components/sections/BirthdayWishes";
import { FinalSurprise } from "@/components/sections/FinalSurprise";
import { EditProfileModal } from "@/components/ui/EditProfileModal";
import { FloatingParticles } from "@/components/ui/FloatingParticles";
import { ShareModal } from "@/components/ui/ShareModal";
import { PresetGalleryPhoto, PresetVoiceNote } from "@/types/birthday";

const BirthdayGallery = dynamic(
  () =>
    import("@/components/sections/BirthdayGallery").then(
      (mod) => mod.BirthdayGallery
    ),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-white/60">
        Loading memory gallery...
      </div>
    ),
  }
);

interface BirthdayExperienceProps {
  presetPhotos?: PresetGalleryPhoto[];
  presetVoiceNotes?: PresetVoiceNote[];
}

export function BirthdayExperience({
  presetPhotos,
  presetVoiceNotes,
}: BirthdayExperienceProps) {
  const {
    profile,
    theme,
    isHydrated,
    setTheme,
    createOrUpdateProfile,
    resetProfile,
    getShareUrl,
  } = useBirthdayProfile();

  const countdown = useBirthdayCountdown(profile?.dateOfBirth ?? null);
  const musicPlayer = useMusicPlayer();

  const [isCakeCut, setIsCakeCut] = useState(false);
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [activeSection, setActiveSection] = useState("home");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Track scroll progress, back-to-top visibility, and active section
  useEffect(() => {
    if (!profile) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
      setShowBackToTop(scrollTop > 420);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [profile]);

  const handleTransitionToMusic = useCallback(() => {
    scrollToSection("music");
    void musicPlayer.play();
  }, [musicPlayer, scrollToSection]);

  const handleReplayCelebration = useCallback(() => {
    setIsCakeCut(false);
    setReplayTrigger((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    void musicPlayer.restart();
  }, [musicPlayer]);

  const handleBackToBeginning = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Prevent SSR/client flash before LocalStorage, invite URL & clock initialize
  if (!isHydrated || (profile && !countdown)) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <Sparkles className="h-7 w-7 animate-pulse text-[var(--accent-gold)]" />
          <p className="font-display text-lg text-[var(--accent-lavender)]">
            Preparing Birthday Bliss...
          </p>
        </div>
      </div>
    );
  }

  if (!profile || !countdown) {
    return (
      <>
        <FloatingParticles density={36} />
        <BirthdayLogin
          currentTheme={theme}
          onChangeTheme={setTheme}
          onUnlock={(name, dob) => {
            createOrUpdateProfile(name, dob);
            window.scrollTo({ top: 0 });
          }}
        />
      </>
    );
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <FloatingParticles density={38} />

      <Navbar
        userName={profile.fullName}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onSelectSection={scrollToSection}
        currentTheme={theme}
        onChangeTheme={setTheme}
        onOpenEditProfile={() => setIsEditOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
      />

      <main className="relative z-10 flex-1">
        {countdown.status === "upcoming" ? (
          <BirthdayCountdown
            userName={profile.fullName}
            countdown={countdown}
            onExplorePreview={() => scrollToSection("quotes")}
          />
        ) : (
          <BirthdayHero
            userName={profile.fullName}
            countdown={countdown}
            isMusicPlaying={musicPlayer.isPlaying}
            onCelebrateClick={() => scrollToSection("quotes")}
            replayTrigger={replayTrigger}
          />
        )}

        <BirthdayQuotes userName={profile.fullName} />

        <LoveMemories userName={profile.fullName} />

        <BirthdayCake
          userName={profile.fullName}
          isCut={isCakeCut}
          onCakeCut={() => setIsCakeCut(true)}
          onResetCake={() => setIsCakeCut(false)}
          onTransitionToMusic={handleTransitionToMusic}
        />

        <BirthdayMusic
          userName={profile.fullName}
          player={musicPlayer}
          presetVoiceNotes={presetVoiceNotes}
        />

        <BirthdayWishes userName={profile.fullName} />

        <BirthdayGallery
          userName={profile.fullName}
          presetPhotos={presetPhotos}
        />

        <FinalSurprise
          userName={profile.fullName}
          onReplayCelebration={handleReplayCelebration}
          onBackToBeginning={handleBackToBeginning}
        />
      </main>

      <Footer
        userName={profile.fullName}
        onEditProfile={() => setIsEditOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
      />

      {/* Back To Top Floating Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={handleBackToBeginning}
            aria-label="Back to top"
            className="glass-panel fixed bottom-5 right-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full text-[var(--accent-gold)] shadow-2xl transition hover:scale-105 sm:bottom-7 sm:right-7 cursor-pointer"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <EditProfileModal
        isOpen={isEditOpen}
        profile={profile}
        onClose={() => setIsEditOpen(false)}
        onSave={(name, dob) => createOrUpdateProfile(name, dob)}
        onResetProfile={() => {
          musicPlayer.pause();
          setIsCakeCut(false);
          resetProfile();
        }}
      />

      <ShareModal
        isOpen={isShareOpen}
        userName={profile.fullName}
        shareUrl={getShareUrl()}
        onClose={() => setIsShareOpen(false)}
      />
    </div>
  );
}
