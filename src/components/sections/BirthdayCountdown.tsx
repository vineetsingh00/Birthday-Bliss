"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, CalendarClock, Sparkles } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { CountdownTime } from "@/types/birthday";

interface BirthdayCountdownProps {
  userName: string;
  countdown: CountdownTime;
  onExplorePreview: () => void;
}

function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function BirthdayCountdown({
  userName,
  countdown,
  onExplorePreview,
}: BirthdayCountdownProps) {
  const units = [
    { label: "Days", value: countdown.days },
    { label: "Hours", value: countdown.hours },
    { label: "Minutes", value: countdown.minutes },
    { label: "Seconds", value: countdown.seconds },
  ];

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100dvh-4.5rem)] w-full flex-col items-center justify-center overflow-hidden px-4 py-14 sm:px-6 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-primary)]/20 blur-[120px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--accent-lavender)]/30 bg-white/[0.06] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-lavender)]"
        >
          <CalendarClock className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          <span>Birthday Countdown</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-display text-[clamp(2rem,6vw,4.25rem)] font-semibold leading-[1.12] tracking-tight text-gradient-luxury"
        >
          Almost Time to Celebrate, {userName}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
        >
          Your next birthday arrives on{" "}
          <span className="font-medium text-[var(--accent-gold)]">
            {countdown.formattedNextDate}
          </span>
          {countdown.ageTurning !== null && (
            <>
              {" "}
              — marking a radiant{" "}
              <span className="font-medium text-white">
                {formatOrdinal(countdown.ageTurning)}
              </span>{" "}
              chapter
            </>
          )}
          .
          {countdown.isLeapBirthday &&
            " (Leap-year birthdays are celebrated on February 28 in non-leap years.)"}
        </motion.p>

        {/* Responsive 2x2 on mobile -> 4 columns on tablet+ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
          className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-5"
          aria-label="Live birthday countdown timer"
        >
          {units.map((item) => (
            <GlassCard key={item.label} className="p-4 sm:p-6">
              <div className="font-display text-[clamp(2rem,6vw,3.35rem)] font-semibold leading-none tabular-nums text-gradient-gold">
                {String(item.value).padStart(2, "0")}
              </div>
              <div className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--accent-lavender)]/80 sm:text-xs">
                {item.label}
              </div>
            </GlassCard>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <AnimatedButton variant="primary" onClick={onExplorePreview}>
            <Sparkles className="h-4 w-4" />
            <span>Preview Your Celebration Space</span>
            <ArrowDown className="h-4 w-4" />
          </AnimatedButton>
          <p className="text-xs text-white/55">
            Your cake, music, wishes, and memory gallery are ready whenever you
            are.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
