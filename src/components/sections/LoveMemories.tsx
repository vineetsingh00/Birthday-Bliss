"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Eye,
  Footprints,
  Heart,
  MessageCircleHeart,
  Moon,
  Plus,
  Smile,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { LOVE_MEMORIES, personalizeText } from "@/lib/quotes";
import { generateProfileId } from "@/lib/birthday-utils";
import { LoveMemory } from "@/types/birthday";

interface LoveMemoriesProps {
  userName: string;
}

const CUSTOM_MEMORIES_KEY = "birthday_bliss_custom_memories_v1";
const LIKED_MEMORIES_KEY = "birthday_bliss_liked_memories_v1";

function MemoryIcon({ name }: { name: LoveMemory["iconName"] }) {
  const cls = "h-5 w-5 text-[var(--accent-rose)]";
  switch (name) {
    case "eye":
      return <Eye className={cls} />;
    case "smile":
      return <Smile className={cls} />;
    case "moon":
      return <Moon className={cls} />;
    case "message":
      return <MessageCircleHeart className={cls} />;
    case "footprints":
      return <Footprints className={cls} />;
    case "heart":
    default:
      return <Heart className={cls} />;
  }
}

export function LoveMemories({ userName }: LoveMemoriesProps) {
  const prefersReduced = useReducedMotion();
  const [customMemories, setCustomMemories] = useState<LoveMemory[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>(["m1"]);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [storyInput, setStoryInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [burstId, setBurstId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCustom = window.localStorage.getItem(CUSTOM_MEMORIES_KEY);
        if (savedCustom) {
          const parsed = JSON.parse(savedCustom) as LoveMemory[];
          if (Array.isArray(parsed)) setCustomMemories(parsed);
        }
        const savedLikes = window.localStorage.getItem(LIKED_MEMORIES_KEY);
        if (savedLikes) {
          const parsedLikes = JSON.parse(savedLikes) as string[];
          if (Array.isArray(parsedLikes)) setLikedIds(parsedLikes);
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(LIKED_MEMORIES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (!exists) {
        setBurstId(id);
        window.setTimeout(() => {
          setBurstId((curr) => (curr === id ? null : curr));
        }, 700);
      }
      return next;
    });
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = titleInput.trim();
    const cleanStory = storyInput.trim();

    if (cleanTitle.length < 2) {
      setFormError("Please enter a short memory title.");
      return;
    }
    if (cleanStory.length < 6) {
      setFormError("Please write a short note about that special moment.");
      return;
    }

    const newMemory: LoveMemory = {
      id: `custom-${generateProfileId()}`,
      chapter: "Our Special Memory",
      title: cleanTitle,
      story: cleanStory,
      whisper: `Saved with love for ${userName}`,
      iconName: "heart",
    };

    const nextCustom = [newMemory, ...customMemories];
    setCustomMemories(nextCustom);
    setLikedIds((prev) => [...prev, newMemory.id]);

    try {
      window.localStorage.setItem(CUSTOM_MEMORIES_KEY, JSON.stringify(nextCustom));
    } catch {
      // ignore
    }

    setTitleInput("");
    setStoryInput("");
    setFormError(null);
    setIsComposerOpen(false);
  };

  const handleDeleteCustom = (id: string) => {
    const nextCustom = customMemories.filter((m) => m.id !== id);
    setCustomMemories(nextCustom);
    try {
      window.localStorage.setItem(CUSTOM_MEMORIES_KEY, JSON.stringify(nextCustom));
    } catch {
      // ignore
    }
  };

  const allMemories = [...customMemories, ...LOVE_MEMORIES];

  return (
    <section
      id="memories"
      aria-labelledby="memories-heading"
      className="relative w-full overflow-hidden px-4 py-16 sm:px-6 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/4 h-80 w-80 rounded-full bg-[var(--accent-rose)]/16 blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-rose)]/35 bg-[var(--accent-rose)]/12 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-rose)]">
            <Heart className="h-3.5 w-3.5 fill-current" />
            Moments Written In The Heart
          </span>

          <h2
            id="memories-heading"
            className="mt-4 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight text-gradient-luxury"
          >
            From The First Time I Saw You, {userName}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Every love story lives in the simple, unforgettable moments—tap the
            heart on the ones that feel just like us, or add your own memory.
          </p>

          <div className="mt-6 flex justify-center">
            <AnimatedButton
              variant="secondary"
              size="md"
              onClick={() => setIsComposerOpen((prev) => !prev)}
            >
              <Plus className="h-4 w-4 text-[var(--accent-rose)]" />
              <span>
                {isComposerOpen ? "Close Memory Note" : "Add Your Special Memory"}
              </span>
            </AnimatedButton>
          </div>
        </motion.div>

        {/* Optional Custom Love Memory Composer */}
        <AnimatePresence>
          {isComposerOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -8 }}
              className="mx-auto mt-6 max-w-xl overflow-hidden"
            >
              <GlassCard className="p-5 sm:p-7">
                <form onSubmit={handleAddMemory} className="space-y-4">
                  <div>
                    <label
                      htmlFor="memory-title"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--accent-lavender)]"
                    >
                      Memory Title
                    </label>
                    <input
                      id="memory-title"
                      type="text"
                      maxLength={70}
                      placeholder="e.g., That rainy evening coffee together"
                      value={titleInput}
                      onChange={(e) => {
                        setTitleInput(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      className="min-h-[46px] w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 text-sm text-white placeholder:text-white/35 focus:border-[var(--accent-rose)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="memory-story"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--accent-lavender)]"
                    >
                      Your Heartfelt Note
                    </label>
                    <textarea
                      id="memory-story"
                      rows={3}
                      maxLength={280}
                      placeholder="Write how that moment felt..."
                      value={storyInput}
                      onChange={(e) => {
                        setStoryInput(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      className="w-full rounded-2xl border border-white/15 bg-white/[0.06] p-4 text-sm text-white placeholder:text-white/35 focus:border-[var(--accent-rose)] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-rose-300">{formError}</p>
                  )}

                  <div className="flex justify-end">
                    <AnimatedButton type="submit" variant="gold" size="md">
                      <Sparkles className="h-4 w-4" />
                      <span>Save Memory</span>
                    </AnimatedButton>
                  </div>
                </form>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Memory Cards Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {allMemories.map((memory, idx) => {
            const isLiked = likedIds.includes(memory.id);
            const isCustom = memory.id.startsWith("custom-");
            const storyText = personalizeText(memory.story, userName);

            return (
              <motion.article
                key={memory.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: (idx % 3) * 0.08 }}
                className="relative"
              >
                <GlassCard className="flex h-full flex-col justify-between p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--accent-rose)]/30 bg-[var(--accent-rose)]/12">
                        <MemoryIcon name={memory.iconName} />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-gold)]">
                        {memory.chapter}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-white">
                      {memory.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                      {storyText}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                    <span className="text-xs italic text-[var(--accent-lavender)]/80">
                      &ldquo;{memory.whisper}&rdquo;
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustom(memory.id)}
                          aria-label={`Delete memory ${memory.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/60 transition hover:bg-rose-500/20 hover:text-rose-200 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleLike(memory.id)}
                        aria-pressed={isLiked}
                        aria-label={`Favorite memory ${memory.title}`}
                        className={`relative inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition cursor-pointer ${
                          isLiked
                            ? "border-[var(--accent-rose)]/50 bg-[var(--accent-rose)]/20 text-white"
                            : "border-white/15 bg-white/[0.05] text-white/70 hover:bg-white/[0.12]"
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 transition-transform ${
                            isLiked
                              ? "scale-110 fill-[var(--accent-rose)] text-[var(--accent-rose)]"
                              : ""
                          }`}
                        />
                        <span>{isLiked ? "Loved" : "Love"}</span>

                        {burstId === memory.id && !prefersReduced && (
                          <motion.span
                            initial={{ opacity: 1, y: 0, scale: 0.7 }}
                            animate={{ opacity: 0, y: -26, scale: 1.35 }}
                            transition={{ duration: 0.65 }}
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 right-3 text-[var(--accent-rose)]"
                          >
                            ♥
                          </motion.span>
                        )}
                      </button>
                    </div>
                  </div>
                </GlassCard>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
