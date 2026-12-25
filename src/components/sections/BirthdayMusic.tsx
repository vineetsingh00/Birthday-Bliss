"use client";

import React from "react";
import { motion } from "framer-motion";
import { Music } from "lucide-react";
import { MusicPlayerState } from "@/hooks/useMusicPlayer";
import { MusicPlayer } from "@/components/ui/MusicPlayer";
import { VoiceNotesSection } from "@/components/sections/VoiceNotesSection";

import { PresetVoiceNote } from "@/types/birthday";

interface BirthdayMusicProps {
  userName: string;
  player: MusicPlayerState;
  presetVoiceNotes?: PresetVoiceNote[];
}

export function BirthdayMusic({
  userName,
  player,
  presetVoiceNotes,
}: BirthdayMusicProps) {
  return (
    <section
      id="music"
      aria-labelledby="music-heading"
      className="relative w-full px-4 py-16 sm:px-6 md:py-24"
    >
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-10 text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-rose)]/35 bg-[var(--accent-rose)]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-rose)]">
            <Music className="h-3.5 w-3.5" />
            Celebration Melody &amp; Voice Notes
          </span>

          <h2
            id="music-heading"
            className="mt-4 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight text-gradient-luxury"
          >
            A Birthday Song &amp; Voice Notes For {userName}
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
            Enjoy the birthday melody smoothly while you scroll, or record and
            listen to heartfelt voice messages.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <MusicPlayer player={player} userName={userName} />
          <VoiceNotesSection
            userName={userName}
            presetVoiceNotes={presetVoiceNotes}
            onPauseBackgroundMusic={player.pause}
          />
        </motion.div>
      </div>
    </section>
  );
}
