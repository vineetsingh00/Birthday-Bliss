"use client";

import React, { useState } from "react";
import { Menu, Share2, Sparkles, UserPen } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { MobileNavigation, NavItem } from "@/components/layout/MobileNavigation";
import { ThemeId } from "@/types/birthday";

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home" },
  { id: "memories", label: "Memories" },
  { id: "wishes", label: "Wishes" },
  { id: "cake", label: "Cake" },
  { id: "music", label: "Music" },
  { id: "gallery", label: "Gallery" },
  { id: "surprise", label: "Final Surprise" },
];

interface NavbarProps {
  userName: string;
  activeSection: string;
  scrollProgress: number;
  onSelectSection: (sectionId: string) => void;
  currentTheme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  onOpenEditProfile: () => void;
  onOpenShare: () => void;
}

export function Navbar({
  userName,
  activeSection,
  scrollProgress,
  onSelectSection,
  currentTheme,
  onChangeTheme,
  onOpenEditProfile,
  onOpenShare,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-glow)] bg-[var(--bg-primary)]/75 backdrop-blur-xl">
        {/* Reading / Experience Progress Indicator */}
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full bg-white/[0.06]"
        >
          <div
            className="h-full bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-rose)] to-[var(--accent-gold)] transition-[width] duration-150"
            style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
          />
        </div>

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectSection("home")}
            className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)] rounded-lg"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-semibold text-white sm:text-lg">
                Birthday Bliss
              </span>
              <span className="block truncate text-[10px] uppercase tracking-[0.16em] text-[var(--accent-lavender)]/80">
                For {userName}
              </span>
            </span>
          </button>

          {/* Desktop Horizontal Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative rounded-full px-3.5 py-2 text-xs font-medium tracking-wide transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)] ${
                    active
                      ? "text-white"
                      : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full border border-[var(--border-glow)] bg-white/[0.1]"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Desktop Action Controls */}
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeSwitcher
              currentTheme={currentTheme}
              onChangeTheme={onChangeTheme}
            />

            <button
              type="button"
              onClick={onOpenEditProfile}
              aria-label="Edit birthday profile"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <UserPen className="h-3.5 w-3.5 text-[var(--accent-lavender)]" />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              onClick={onOpenShare}
              aria-label="Share celebration link"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/12 px-3.5 py-1.5 text-xs font-medium text-[var(--accent-gold)] transition hover:bg-[var(--accent-gold)]/22 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeSwitcher
              currentTheme={currentTheme}
              onChangeTheme={onChangeTheme}
              compact
            />
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-glow)] bg-white/[0.06] text-white transition hover:bg-white/[0.12] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={NAV_ITEMS}
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        currentTheme={currentTheme}
        onChangeTheme={onChangeTheme}
        onOpenEditProfile={onOpenEditProfile}
        onOpenShare={onOpenShare}
      />
    </>
  );
}
