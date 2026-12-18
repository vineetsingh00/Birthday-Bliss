"use client";

import confetti from "canvas-confetti";

const LUXURY_COLORS = ["#6C3BCE", "#C7AEFF", "#FF7EB6", "#F4D58D", "#FFFFFF"];
const GOLD_COLORS = ["#F4D58D", "#FFF3D1", "#E6B85C", "#FF7EB6", "#FFFFFF"];

export function fireCelebrationConfetti(): void {
  if (typeof window === "undefined") return;

  const isMobile = window.innerWidth < 640;
  const count = isMobile ? 48 : 85;

  void confetti({
    particleCount: count,
    spread: 75,
    origin: { y: 0.62 },
    colors: LUXURY_COLORS,
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    void confetti({
      particleCount: Math.floor(count * 0.6),
      angle: 60,
      spread: 55,
      origin: { x: 0.08, y: 0.65 },
      colors: LUXURY_COLORS,
      disableForReducedMotion: true,
    });
    void confetti({
      particleCount: Math.floor(count * 0.6),
      angle: 120,
      spread: 55,
      origin: { x: 0.92, y: 0.65 },
      colors: LUXURY_COLORS,
      disableForReducedMotion: true,
    });
  }, 240);
}

export function fireCakeCutConfetti(): void {
  if (typeof window === "undefined") return;

  const isMobile = window.innerWidth < 640;
  const burst = isMobile ? 55 : 100;

  void confetti({
    particleCount: burst,
    spread: 95,
    startVelocity: 42,
    origin: { y: 0.56 },
    colors: LUXURY_COLORS,
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    void confetti({
      particleCount: Math.floor(burst * 0.7),
      spread: 110,
      startVelocity: 32,
      scalar: 1.1,
      origin: { y: 0.52 },
      colors: GOLD_COLORS,
      disableForReducedMotion: true,
    });
  }, 280);
}

export function fireGoldenFireworks(): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {};
  }

  let cancelled = false;
  const isMobile = window.innerWidth < 640;
  const count = isMobile ? 28 : 44;

  const launch = (delay: number, x: number, y: number) =>
    window.setTimeout(() => {
      if (cancelled) return;
      void confetti({
        particleCount: count,
        spread: 360,
        startVelocity: 26,
        ticks: 70,
        gravity: 0.75,
        scalar: 0.95,
        origin: { x, y },
        colors: GOLD_COLORS,
        disableForReducedMotion: true,
      });
    }, delay);

  const t1 = launch(0, 0.28, 0.36);
  const t2 = launch(380, 0.72, 0.34);
  const t3 = launch(760, 0.5, 0.28);

  return () => {
    cancelled = true;
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    window.clearTimeout(t3);
  };
}
