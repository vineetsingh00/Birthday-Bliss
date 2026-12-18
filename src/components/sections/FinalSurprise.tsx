"use client";

import React, { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUp, RotateCcw, Sparkles, Star } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { fireGoldenFireworks } from "@/components/ui/ConfettiEffect";

interface FinalSurpriseProps {
  userName: string;
  onReplayCelebration: () => void;
  onBackToBeginning: () => void;
}

const STAR_POSITIONS = [
  { top: "12%", left: "10%", delay: 0 },
  { top: "20%", right: "14%", delay: 0.4 },
  { bottom: "22%", left: "16%", delay: 0.8 },
  { bottom: "16%", right: "12%", delay: 1.1 },
];

export function FinalSurprise({
  userName,
  onReplayCelebration,
  onBackToBeginning,
}: FinalSurpriseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.35 });
  const hasLaunchedRef = useRef(false);

  useEffect(() => {
    if (isInView && !hasLaunchedRef.current) {
      hasLaunchedRef.current = true;
      return fireGoldenFireworks();
    }
  }, [isInView]);

  const handleManualFireworks = () => {
    fireGoldenFireworks();
  };

  return (
    <section
      id="surprise"
      ref={sectionRef}
      aria-labelledby="surprise-heading"
      className="relative w-full overflow-hidden px-4 py-20 sm:px-6 md:py-28"
    >
      {/* Golden Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-gold)]/18 blur-[130px] sm:h-[34rem] sm:w-[34rem]"
      />

      {/* Animated Twinkling Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STAR_POSITIONS.map((pos, idx) => (
          <motion.div
            key={idx}
            style={pos}
            animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.35, 0.9, 0.35] }}
            transition={{
              duration: 2.6,
              delay: pos.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute hidden text-[var(--accent-gold)] sm:block"
          >
            <Star className="h-5 w-5 fill-current" />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-4xl">
        <GlassCard className="px-6 py-12 text-center sm:px-12 sm:py-16">
          <motion.button
            type="button"
            onClick={handleManualFireworks}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/12 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-gold)] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Grand Finale · Tap For Fireworks</span>
          </motion.button>

          <motion.h2
            id="surprise-heading"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
            className="mt-6 font-display text-[clamp(2rem,5.5vw,3.75rem)] font-semibold leading-[1.12] text-gradient-gold"
          >
            Once Again, Happy Birthday, {userName}!
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            Thank you for shining so brightly in my world. No matter how many
            birthdays pass, you will always be deeply cherished, endlessly
            admired, and loved beyond what words can ever hold.
          </motion.p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <AnimatedButton
              variant="gold"
              onClick={() => {
                fireGoldenFireworks();
                onReplayCelebration();
              }}
              className="w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Replay Celebration</span>
            </AnimatedButton>

            <AnimatedButton
              variant="secondary"
              onClick={onBackToBeginning}
              className="w-full sm:w-auto"
            >
              <ArrowUp className="h-4 w-4" />
              <span>Back To Beginning</span>
            </AnimatedButton>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
