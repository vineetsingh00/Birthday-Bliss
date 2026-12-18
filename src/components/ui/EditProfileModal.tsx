"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Calendar, LogOut, Save, User, X } from "lucide-react";
import {
  getTodayDateInputMax,
  validateDateOfBirth,
  validateFullName,
} from "@/lib/birthday-utils";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { BirthdayProfile } from "@/types/birthday";

interface EditProfileModalProps {
  isOpen: boolean;
  profile: BirthdayProfile;
  onClose: () => void;
  onSave: (fullName: string, dateOfBirth: string) => void;
  onResetProfile: () => void;
}

export function EditProfileModal({
  isOpen,
  profile,
  onClose,
  onSave,
  onResetProfile,
}: EditProfileModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <EditProfileDialogContent
          key={`${profile.id}-${profile.updatedAt}`}
          profile={profile}
          onClose={onClose}
          onSave={onSave}
          onResetProfile={onResetProfile}
        />
      )}
    </AnimatePresence>
  );
}

function EditProfileDialogContent({
  profile,
  onClose,
  onSave,
  onResetProfile,
}: Omit<EditProfileModalProps, "isOpen">) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [dateOfBirth, setDateOfBirth] = useState(
    profile.dateOfBirth.startsWith("--") ? "" : profile.dateOfBirth
  );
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
    const nameCheck = validateFullName(fullName);
    const dateCheck = validateDateOfBirth(dateOfBirth);

    setNameError(nameCheck.valid ? null : nameCheck.error ?? "Invalid name.");
    setDateError(dateCheck.valid ? null : dateCheck.error ?? "Invalid date.");

    if (!nameCheck.valid || !dateCheck.valid) return;

    onSave(fullName.trim(), dateOfBirth);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 w-full max-w-md"
      >
        <GlassCard className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="edit-profile-title"
              className="font-display text-2xl font-semibold text-white"
            >
              Edit Profile
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close edit profile modal"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-white/65 sm:text-sm">
            Update your name or birth date to refresh your personalized wishes,
            cake, and countdown.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="edit-full-name"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--accent-lavender)]"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-lavender)]/75" />
                <input
                  id="edit-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  className="min-h-[48px] w-full rounded-2xl border border-white/15 bg-white/[0.06] pl-10 pr-4 text-base text-white focus:border-[var(--accent-lavender)] focus:outline-none"
                />
              </div>
              {nameError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{nameError}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edit-dob"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--accent-lavender)]"
              >
                Date of Birth
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-gold)]/80" />
                <input
                  id="edit-dob"
                  type="date"
                  min="1900-01-01"
                  max={maxDate}
                  value={dateOfBirth}
                  onChange={(e) => {
                    setDateOfBirth(e.target.value);
                    if (dateError) setDateError(null);
                  }}
                  className="min-h-[48px] w-full rounded-2xl border border-white/15 bg-white/[0.06] pl-10 pr-4 text-base text-white [color-scheme:dark] focus:border-[var(--accent-gold)] focus:outline-none"
                />
              </div>
              {dateError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{dateError}</span>
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <AnimatedButton type="submit" variant="gold" className="w-full">
                <Save className="h-4 w-4" />
                <span>Save Profile Changes</span>
              </AnimatedButton>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onResetProfile();
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-rose-400/25 bg-rose-500/10 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Switch / Reset Celebration Profile</span>
              </button>
            </div>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
}
