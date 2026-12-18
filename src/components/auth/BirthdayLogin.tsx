"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Sparkles, User, Wand2, AlertCircle } from "lucide-react";
import {
  getTodayDateInputMax,
  validateDateOfBirth,
  validateFullName,
} from "@/lib/birthday-utils";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { ThemeId } from "@/types/birthday";

interface BirthdayLoginProps {
  currentTheme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  onUnlock: (fullName: string, dateOfBirth: string) => void;
}

export function BirthdayLogin({
  currentTheme,
  onChangeTheme,
  onUnlock,
}: BirthdayLoginProps) {
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [maxDate, setMaxDate] = useState<string | undefined>(undefined);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setMaxDate(getTodayDateInputMax());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameResult = validateFullName(fullName);
    const dateResult = validateDateOfBirth(dateOfBirth);

    setNameError(nameResult.valid ? null : nameResult.error ?? "Invalid name.");
    setDateError(dateResult.valid ? null : dateResult.error ?? "Invalid date.");

    if (!nameResult.valid || !dateResult.valid) {
      return;
    }

    onUnlock(fullName.trim(), dateOfBirth);
  };

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      {/* Ambient cinematic background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[var(--accent-primary)]/25 blur-[110px] sm:h-[28rem] sm:w-[28rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[var(--accent-rose)]/20 blur-[110px]"
      />

      {/* Decorative floating stars & birthday motifs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={{ y: [-8, 8, -8], rotate: [0, 8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[8%] top-[16%] hidden sm:block text-[var(--accent-gold)]/45"
        >
          <Sparkles className="h-8 w-8" />
        </motion.div>
        <motion.div
          animate={{ y: [10, -10, 10], rotate: [0, -10, 0] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-[10%] top-[22%] hidden sm:block text-[var(--accent-lavender)]/40"
        >
          <Wand2 className="h-7 w-7" />
        </motion.div>
        <svg
          viewBox="0 0 120 120"
          className="absolute bottom-[8%] left-[6%] hidden h-24 w-24 opacity-15 md:block"
          fill="none"
        >
          <ellipse
            cx="60"
            cy="44"
            rx="24"
            ry="30"
            stroke="url(#loginBalloon)"
            strokeWidth="2"
          />
          <path
            d="M60 74 C58 88, 66 98, 58 114"
            stroke="#F4D58D"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="loginBalloon" x1="0" y1="0" x2="120" y2="120">
              <stop offset="0%" stopColor="#FF7EB6" />
              <stop offset="100%" stopColor="#F4D58D" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Top minimal bar with Theme Switcher */}
      <div className="relative z-20 mb-6 flex w-full max-w-lg items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-glow)] bg-white/[0.06] text-[var(--accent-gold)]">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-semibold tracking-wide text-white">
            Birthday Bliss
          </span>
        </div>
        <ThemeSwitcher
          currentTheme={currentTheme}
          onChangeTheme={onChangeTheme}
        />
      </div>

      {/* Main Welcome Glass Card */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-lg"
        aria-labelledby="welcome-heading"
      >
        <GlassCard className="p-6 sm:p-10">
          <div className="mb-6 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-gold)]">
              <Sparkles className="h-3.5 w-3.5" />
              Personalized Celebration
            </span>
          </div>

          <h1
            id="welcome-heading"
            className="font-display text-center text-[clamp(1.75rem,5vw,2.65rem)] font-semibold leading-[1.15] tracking-tight text-gradient-luxury"
          >
            Someone Special Deserves Something Magical
          </h1>

          <p className="mt-4 text-center text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Enter your details and unlock a beautiful birthday experience created
            just for you.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {/* Full Name Field */}
            <div>
              <label
                htmlFor="full-name"
                className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--accent-lavender)]"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-lavender)]/70"
                />
                <input
                  id="full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder="e.g., Aarav Sharma"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? "full-name-error" : undefined}
                  className={`min-h-[50px] w-full rounded-2xl border bg-white/[0.05] pl-11 pr-4 text-base text-white placeholder:text-white/35 transition focus:bg-white/[0.08] focus:outline-none focus:ring-2 ${
                    nameError
                      ? "border-rose-400/80 focus:ring-rose-400/40"
                      : "border-white/15 focus:border-[var(--accent-lavender)] focus:ring-[var(--accent-lavender)]/30"
                  }`}
                />
              </div>
              {nameError && (
                <p
                  id="full-name-error"
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-xs text-rose-300"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{nameError}</span>
                </p>
              )}
            </div>

            {/* Date of Birth Field */}
            <div>
              <label
                htmlFor="date-of-birth"
                className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--accent-lavender)]"
              >
                Date of Birth
              </label>
              <div className="relative">
                <Calendar
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-gold)]/80"
                />
                <input
                  id="date-of-birth"
                  name="dateOfBirth"
                  type="date"
                  min="1900-01-01"
                  max={maxDate}
                  value={dateOfBirth}
                  onChange={(e) => {
                    setDateOfBirth(e.target.value);
                    if (dateError) setDateError(null);
                  }}
                  aria-invalid={Boolean(dateError)}
                  aria-describedby={dateError ? "dob-error" : undefined}
                  className={`min-h-[50px] w-full rounded-2xl border bg-white/[0.05] pl-11 pr-4 text-base text-white [color-scheme:dark] transition focus:bg-white/[0.08] focus:outline-none focus:ring-2 ${
                    dateError
                      ? "border-rose-400/80 focus:ring-rose-400/40"
                      : "border-white/15 focus:border-[var(--accent-gold)] focus:ring-[var(--accent-gold)]/30"
                  }`}
                />
              </div>
              {dateError && (
                <p
                  id="dob-error"
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-xs text-rose-300"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{dateError}</span>
                </p>
              )}
            </div>

            <div className="pt-2">
              <AnimatedButton type="submit" variant="primary" className="w-full">
                <span>Unlock My Birthday Experience</span>
                <Sparkles className="h-4 w-4" />
              </AnimatedButton>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-white/50">
            Your profile stays private in your browser and can be edited anytime.
          </p>
        </GlassCard>
      </motion.section>
    </main>
  );
}
