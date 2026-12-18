import React from "react";
import { Sparkles, UserPen, Share2 } from "lucide-react";

interface FooterProps {
  userName: string;
  onEditProfile: () => void;
  onOpenShare: () => void;
}

export function Footer({
  userName,
  onEditProfile,
  onOpenShare,
}: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-black/25 px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" />
          <p className="text-xs text-white/65 sm:text-sm">
            Crafted with celebration &amp; starlight for{" "}
            <span className="font-medium text-white">{userName}</span> ·
            Birthday Bliss
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 text-xs text-white/80 transition hover:bg-white/[0.12] cursor-pointer"
          >
            <UserPen className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/10 px-4 text-xs text-[var(--accent-gold)] transition hover:bg-[var(--accent-gold)]/20 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share Experience</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
