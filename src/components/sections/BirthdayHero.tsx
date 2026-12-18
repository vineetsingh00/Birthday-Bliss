"use client";

import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Music, Sparkles, CalendarHeart } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { fireCelebrationConfetti } from "@/components/ui/ConfettiEffect";
import { CountdownTime } from "@/types/birthday";

interface BirthdayHeroProps {
  userName: string;
  countdown: CountdownTime;
  isMusicPlaying: boolean;
  onCelebrateClick: () => void;
  replayTrigger: number;
}

const BALLOONS = [
  { left: "6%", color: "#FF7EB6", delay: 0, duration: 7.5, size: 54 },
  { left: "18%", color: "#C7AEFF", delay: 1.2, duration: 8.6, size: 46 },
  { left: "82%", color: "#F4D58D", delay: 0.6, duration: 7.8, size: 52 },
  { left: "91%", color: "#6C3BCE", delay: 1.8, duration: 9.2, size: 44 },
];

export function BirthdayHero({
  userName,
  countdown,
  isMusicPlaying,
  onCelebrateClick,
  replayTrigger,
}: BirthdayHeroProps) {
  const prefersReduced = useReducedMotion();
  const hasFiredRef = useRef(false);

  useEffect(() => {
    if (!hasFiredRef.current || replayTrigger > 0) {
      hasFiredRef.current = true;
      const timer = window.setTimeout(() => {
        fireCelebrationConfetti();
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [replayTrigger]);

  const isMemoryMode = countdown.status === "passed";

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100dvh-4.5rem)] w-full flex-col items-center justify-center overflow-hidden px-4 py-14 sm:px-6 lg:py-20"
    >
      {/* Radial Spotlight Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-primary)]/25 blur-[120px] sm:h-[32rem] sm:w-[32rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 right-[12%] h-56 w-56 rounded-full bg-[var(--accent-gold)]/15 blur-[110px]"
      />

      {/* Floating Luxury Balloons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {BALLOONS.map((balloon, idx) => (
          <motion.div
            key={idx}
            style={{ left: balloon.left }}
            initial={{ y: 40, opacity: 0 }}
            animate={
              prefersReduced
                ? { y: 0, opacity: 0.45 }
                : {
                    y: [18, -28, 18],
                    x: [-6, 8, -6],
                    opacity: [0.45, 0.72, 0.45],
                  }
            }
            transition={{
              duration: balloon.duration,
              delay: balloon.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-[16%] hidden sm:block"
          >
            <svg
              width={balloon.size}
              height={balloon.size * 1.8}
              viewBox="0 0 64 115"
              fill="none"
            >
              <ellipse
                cx="32"
                cy="34"
                rx="24"
                ry="30"
                fill={balloon.color}
                fillOpacity="0.28"
                stroke={balloon.color}
                strokeOpacity="0.7"
                strokeWidth="1.5"
              />
              <ellipse
                cx="24"
                cy="24"
                rx="6"
                ry="10"
                transform="rotate(-20 24 24)"
                fill="#FFFFFF"
                fillOpacity="0.35"
              />
              <path
                d="M32 64 L29 69 L35 69 Z"
                fill={balloon.color}
                fillOpacity="0.8"
              />
              <path
                d="M32 69 C28 84, 38 96, 30 112"
                stroke="#F4D58D"
                strokeOpacity="0.45"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mb-6 flex flex-wrap items-center justify-center gap-2.5"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-gold)]">
            {isMemoryMode ? (
              <>
                <CalendarHeart className="h-3.5 w-3.5" />
                Birthday Memory &amp; Celebration Mode
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                It&apos;s Your Special Day
              </>
            )}
          </span>

          {/* Subtle Music Visual Element */}
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs text-white/80">
            <Music className="h-3.5 w-3.5 text-[var(--accent-rose)]" />
            <span>{isMusicPlaying ? "Melody Playing" : "Soundtrack Ready"}</span>
            <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
              {[0.5, 1, 0.7, 0.9].map((h, i) => (
                <motion.span
                  key={i}
                  animate={
                    isMusicPlaying && !prefersReduced
                      ? { scaleY: [0.35, 1, 0.45] }
                      : { scaleY: h * 0.5 }
                  }
                  transition={{
                    duration: 0.65,
                    delay: i * 0.12,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-0.5 h-full origin-bottom rounded-full bg-[var(--accent-gold)]"
                />
              ))}
            </span>
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(2.35rem,7.5vw,5.25rem)] font-semibold leading-[1.08] tracking-tight text-gradient-luxury drop-shadow-[0_6px_30px_rgba(199,174,255,0.22)]"
        >
          Happy Birthday, {userName}!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
          className="mt-6 max-w-2xl text-[clamp(1rem,2.4vw,1.25rem)] leading-relaxed text-[var(--text-secondary)]"
        >
          Today is all about you. May your life be filled with endless
          happiness, beautiful memories, and unforgettable moments.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="mt-3 font-display text-sm italic text-[var(--accent-rose)] sm:text-base"
        >
          &ldquo;Every beat of today celebrates how deeply you are loved.&rdquo;
        </motion.p>

        {isMemoryMode && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-3 text-xs sm:text-sm text-[var(--accent-lavender)]/85"
          >
            Reliving your celebration ({countdown.daysSinceBirthday}{" "}
            {countdown.daysSinceBirthday === 1 ? "day" : "days"} since your
            birthday this year · Next celebration in {countdown.days} days)
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38 }}
          className="mt-9 flex flex-col items-center gap-4 sm:flex-row"
        >
          <AnimatedButton
            variant="gold"
            onClick={() => {
              fireCelebrationConfetti();
              onCelebrateClick();
            }}
          >
            <span>Let&apos;s Celebrate!</span>
            <ArrowDown className="h-4 w-4" />
          </AnimatedButton>
        </motion.div>
      </div>
    </section>
  );
}
