"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Quote, Sparkles } from "lucide-react";
import { BIRTHDAY_QUOTES, personalizeText } from "@/lib/quotes";
import { QuoteLayout } from "@/types/birthday";

interface BirthdayQuotesProps {
  userName: string;
}

function getLayoutClasses(layout: QuoteLayout, index: number): string {
  switch (layout) {
    case "featured":
      return "md:col-span-2 bg-gradient-to-br from-[var(--accent-primary)]/25 via-white/[0.06] to-[var(--accent-rose)]/15 border-[var(--accent-gold)]/30";
    case "spotlight":
      return "bg-gradient-to-b from-white/[0.08] to-[var(--accent-gold)]/[0.08] border-[var(--accent-rose)]/25";
    case "editorial":
      return index % 2 === 0
        ? "bg-white/[0.05] border-white/15"
        : "bg-gradient-to-tr from-[var(--bg-secondary)]/85 to-[var(--accent-primary)]/15 border-[var(--accent-lavender)]/25";
    case "minimal":
    default:
      return "bg-white/[0.035] border-white/12";
  }
}

export function BirthdayQuotes({ userName }: BirthdayQuotesProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="quotes"
      aria-labelledby="quotes-heading"
      className="relative w-full px-4 py-16 sm:px-6 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-lavender)]/30 bg-white/[0.05] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-lavender)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            Love Notes &amp; Reflections
          </span>

          <h2
            id="quotes-heading"
            className="mt-4 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-tight text-gradient-luxury"
          >
            Beautiful Words For You, {userName}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Twelve heartfelt notes of love, admiration, and devotion written to
            remind you how deeply cherished you are.
          </p>
        </motion.div>

        {/* Responsive Quote Grid with Varied Card Styles */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BIRTHDAY_QUOTES.map((quote, idx) => {
            const text = personalizeText(quote.template, userName);
            const layoutClass = getLayoutClasses(quote.layout, idx);
            const isFeatured = quote.layout === "featured";

            return (
              <motion.article
                key={quote.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min((idx % 3) * 0.08, 0.24),
                }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 sm:rounded-3xl sm:p-7 ${layoutClass}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[var(--accent-gold)]">
                    <Quote className="h-4 w-4" />
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-[var(--accent-lavender)]/85">
                    {quote.authorTag}
                  </span>
                </div>

                <blockquote
                  className={`mt-5 leading-relaxed text-white/95 ${
                    isFeatured
                      ? "font-display text-xl italic sm:text-2xl"
                      : quote.layout === "editorial"
                        ? "font-display text-lg sm:text-xl"
                        : "text-base sm:text-[17px]"
                  }`}
                >
                  &ldquo;{text}&rdquo;
                </blockquote>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs text-white/50">
                  <span>No. {String(idx + 1).padStart(2, "0")}</span>
                  <span className="text-[var(--accent-gold)]/80">
                    For {userName}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
