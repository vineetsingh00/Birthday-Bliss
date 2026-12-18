"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Share2, UserPen, X, Sparkles } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { ThemeId } from "@/types/birthday";

export interface NavItem {
  id: string;
  label: string;
}

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  currentTheme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  onOpenEditProfile: () => void;
  onOpenShare: () => void;
}

export function MobileNavigation({
  isOpen,
  onClose,
  navItems,
  activeSection,
  onSelectSection,
  currentTheme,
  onChangeTheme,
  onOpenEditProfile,
  onOpenShare,
}: MobileNavigationProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation menu">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <motion.nav
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="glass-panel fixed bottom-0 right-0 top-0 flex w-[84vw] max-w-xs flex-col justify-between rounded-l-3xl border-l border-[var(--border-glow)] p-5 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                  <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" />
                  Birthday Bliss
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ul className="mt-5 space-y-1.5">
                {navItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection(item.id);
                          onClose();
                        }}
                        className={`flex min-h-[48px] w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition cursor-pointer ${
                          active
                            ? "bg-gradient-to-r from-[var(--accent-primary)]/40 to-[var(--accent-rose)]/25 text-white border border-[var(--accent-lavender)]/35"
                            : "text-white/80 hover:bg-white/[0.07]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span className="h-2 w-2 rounded-full bg-[var(--accent-gold)] shadow-[0_0_8px_var(--accent-gold)]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/65">Theme Palette</span>
                <ThemeSwitcher
                  currentTheme={currentTheme}
                  onChangeTheme={onChangeTheme}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEditProfile();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-white hover:bg-white/[0.12] cursor-pointer"
                >
                  <UserPen className="h-3.5 w-3.5 text-[var(--accent-lavender)]" />
                  <span>Edit Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShare();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/10 px-3 text-xs font-medium text-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/20 cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
}
