"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Compass,
  Crown,
  Heart,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { personalizeText, SPECIAL_WISHES } from "@/lib/quotes";
import { BirthdayWish } from "@/types/birthday";

interface BirthdayWishesProps {
  userName: string;
}

function WishIcon({ name }: { name: BirthdayWish["iconName"] }) {
  const cls = "h-5 w-5 text-[var(--accent-gold)]";
  switch (name) {
    case "heart":
      return <Heart className={cls} />;
    case "crown":
      return <Crown className={cls} />;
    case "star":
      return <Star className={cls} />;
    case "sun":
      return <Sun className={cls} />;
    case "compass":
      return <Compass className={cls} />;
    case "sparkles":
    default:
      return <Sparkles className={cls} />;
  }
}

export function BirthdayWishes({ userName }: BirthdayWishesProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="wishes"
      aria-labelledby="wishes-heading"
      className="relative w-full overflow-hidden px-4 py-16 sm:px-6 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[var(--accent-rose)]/15 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-gold)]">
            <Heart className="h-3.5 w-3.5" />
            Heartfelt Blessings
          </span>

          <h2
            id="wishes-heading"
            className="mt-4 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight text-gradient-luxury"
          >
            A Few More Wishes For You
          </h2>

          <p className="mt-3 text-sm text-[var(--text-secondary)] sm:text-base">
            Every card carries a timeless wish for your happiness, strength, and
            radiance in the year ahead, {userName}.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {SPECIAL_WISHES.map((wish, idx) => {
            const message = personalizeText(wish.message, userName);
            return (
              <motion.div
                key={wish.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: (idx % 3) * 0.08 }}
              >
                <GlassCard className="flex h-full flex-col justify-between p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--accent-gold)]/30 bg-[var(--accent-gold)]/10">
                        <WishIcon name={wish.iconName} />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-lavender)]/80">
                        {wish.category}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-white">
                      {wish.title}
                    </h3>

                    <motion.p
                      initial={
                        prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.12 }}
                      className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]"
                    >
                      {message}
                    </motion.p>
                  </div>

                  <div className="mt-6 h-px w-full bg-gradient-to-r from-[var(--accent-gold)]/40 via-[var(--accent-rose)]/30 to-transparent" />
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
