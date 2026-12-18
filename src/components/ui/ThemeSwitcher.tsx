"use client";

import React, { useState } from "react";
import { Palette, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { THEMES } from "@/lib/birthday-utils";
import { ThemeId } from "@/types/birthday";

interface ThemeSwitcherProps {
  currentTheme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  compact?: boolean;
}

export function ThemeSwitcher({
  currentTheme,
  onChangeTheme,
  compact = false,
}: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Switch color theme"
        className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--border-glow)] bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)] cursor-pointer"
      >
        <Palette className="h-4 w-4 text-[var(--accent-gold)]" />
        {!compact && <span className="hidden sm:inline">Theme</span>}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="glass-panel absolute right-0 z-50 mt-2 w-60 rounded-2xl p-2 shadow-2xl"
              role="menu"
              aria-label="Select birthday palette"
            >
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-lavender)]/80">
                Luxury Palette
              </p>
              <div className="mt-1 space-y-1">
                {THEMES.map((themeItem) => {
                  const active = themeItem.id === currentTheme;
                  return (
                    <button
                      key={themeItem.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onChangeTheme(themeItem.id);
                        setOpen(false);
                      }}
                      className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                        active
                          ? "bg-white/[0.12] text-white"
                          : "text-white/80 hover:bg-white/[0.07]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex -space-x-1">
                          <span
                            className="h-4 w-4 rounded-full border border-white/30"
                            style={{ backgroundColor: themeItem.swatchPrimary }}
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-white/30"
                            style={{ backgroundColor: themeItem.swatchGold }}
                          />
                        </span>
                        <span>
                          <span className="block text-xs font-medium text-white">
                            {themeItem.name}
                          </span>
                          <span className="block text-[10px] text-white/60">
                            {themeItem.subtitle}
                          </span>
                        </span>
                      </span>
                      {active && (
                        <Check className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
