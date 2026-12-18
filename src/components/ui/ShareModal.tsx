"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Share2, ShieldCheck, X } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";

interface ShareModalProps {
  isOpen: boolean;
  userName: string;
  shareUrl: string;
  onClose: () => void;
}

export function ShareModal({
  isOpen,
  userName,
  shareUrl,
  onClose,
}: ShareModalProps) {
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
        <ShareDialogContent
          userName={userName}
          shareUrl={shareUrl}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

function ShareDialogContent({
  userName,
  shareUrl,
  onClose,
}: Omit<ShareModalProps, "isOpen">) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.getElementById(
        "share-link-input"
      ) as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand("copy");
        setCopied(true);
      }
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `Happy Birthday, ${userName}! — Birthday Bliss`,
          text: `Open this personalized Birthday Bliss celebration created for ${userName}.`,
          url: shareUrl,
        });
      } catch {
        // user dismissed share sheet
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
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
              id="share-modal-title"
              className="font-display text-2xl font-semibold text-white"
            >
              Share Birthday Bliss
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close share dialog"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-sm">
            Send this personalized link so friends or family can open{" "}
            <span className="font-medium text-white">{userName}&apos;s</span>{" "}
            celebration directly.
          </p>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Privacy-protected: your birth year is never included in the shared
              link.
            </span>
          </div>

          <div className="mt-5">
            <label htmlFor="share-link-input" className="sr-only">
              Personalized share URL
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] p-1.5">
              <input
                id="share-link-input"
                type="text"
                readOnly
                value={shareUrl}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-white/85 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.1] px-3.5 text-xs font-medium text-white transition hover:bg-white/[0.18] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-5">
            <AnimatedButton
              variant="primary"
              onClick={() => void handleNativeShare()}
              className="w-full"
            >
              <Share2 className="h-4 w-4" />
              <span>Send Celebration Invite</span>
            </AnimatedButton>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
