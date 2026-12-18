"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CakeSlice, Sparkles, Utensils, RotateCcw } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import { fireCakeCutConfetti } from "@/components/ui/ConfettiEffect";
import { getFirstName } from "@/lib/birthday-utils";

interface BirthdayCakeProps {
  userName: string;
  isCut: boolean;
  onCakeCut: () => void;
  onResetCake: () => void;
  onTransitionToMusic: () => void;
}

const CANDLE_POSITIONS = [148, 174, 200, 226, 252];

export function BirthdayCake({
  userName,
  isCut,
  onCakeCut,
  onResetCake,
  onTransitionToMusic,
}: BirthdayCakeProps) {
  const prefersReduced = useReducedMotion();
  const [isCutting, setIsCutting] = useState(false);
  const timersRef = useRef<number[]>([]);

  const phase: "idle" | "cutting" | "cut" = isCut
    ? "cut"
    : isCutting
      ? "cutting"
      : "idle";

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const firstName = getFirstName(userName);
  const displayCakeName =
    firstName.length > 12 ? `${firstName.slice(0, 11)}…` : firstName;

  const handleCutCake = () => {
    if (phase !== "idle") return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setIsCutting(true);

    const t1 = window.setTimeout(() => {
      setIsCutting(false);
      fireCakeCutConfetti();
      onCakeCut();
    }, 850);

    const t2 = window.setTimeout(() => {
      onTransitionToMusic();
    }, 2800);

    timersRef.current.push(t1, t2);
  };

  const handleRelight = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsCutting(false);
    onResetCake();
  };

  const flamesLit = phase === "idle";
  const isSplit = phase === "cut";

  return (
    <section
      id="cake"
      aria-labelledby="cake-heading"
      className="relative w-full overflow-hidden px-4 py-16 sm:px-6 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-gold)]/12 blur-[120px] sm:h-[30rem] sm:w-[30rem]"
      />

      <div className="relative z-10 mx-auto max-w-4xl">
        <GlassCard className="overflow-hidden px-4 py-10 sm:px-10 sm:py-14">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-gold)]">
              <CakeSlice className="h-3.5 w-3.5" />
              Interactive Celebration
            </span>

            <h2
              id="cake-heading"
              className="mt-4 font-display text-[clamp(1.85rem,5vw,3.15rem)] font-semibold leading-tight text-gradient-luxury"
            >
              Make A Wish, {userName}!
            </h2>

            <p className="mx-auto mt-2.5 max-w-lg text-sm text-[var(--text-secondary)] sm:text-base">
              {phase === "idle"
                ? "Close your eyes, make a wish from the heart, and cut your birthday cake to start the music."
                : phase === "cutting"
                  ? "Slicing your birthday cake..."
                  : "Your wish has been sent to the stars! Cue the birthday melody."}
            </p>
          </div>

          {/* Interactive SVG Cake Stage */}
          <div className="relative mx-auto mt-8 flex w-full max-w-[420px] items-center justify-center">
            {/* Ambient candlelight halo */}
            <motion.div
              animate={{
                opacity: flamesLit ? [0.45, 0.72, 0.45] : 0.12,
                scale: flamesLit ? [0.96, 1.05, 0.96] : 0.9,
              }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
              className="pointer-events-none absolute top-4 h-36 w-52 rounded-full bg-[var(--accent-gold)]/25 blur-3xl"
            />

            <svg
              viewBox="0 0 400 350"
              className="h-auto w-full select-none overflow-visible"
              role="img"
              aria-label={`Animated multi-layer birthday cake personalized for ${userName}`}
            >
              <defs>
                <linearGradient id="standGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9D772A" />
                  <stop offset="35%" stopColor="#F4D58D" />
                  <stop offset="65%" stopColor="#FFF0C2" />
                  <stop offset="100%" stopColor="#9D772A" />
                </linearGradient>

                <linearGradient id="bottomTierGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5D2EA8" />
                  <stop offset="100%" stopColor="#311663" />
                </linearGradient>

                <linearGradient id="middleTierGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8949D8" />
                  <stop offset="100%" stopColor="#542799" />
                </linearGradient>

                <linearGradient id="topTierGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D65A96" />
                  <stop offset="100%" stopColor="#933267" />
                </linearGradient>

                <linearGradient id="frostingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF7F9" />
                  <stop offset="100%" stopColor="#F3D6E4" />
                </linearGradient>

                <linearGradient id="innerSponge" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#F5D59B" />
                  <stop offset="50%" stopColor="#FF97BD" />
                  <stop offset="100%" stopColor="#E9B872" />
                </linearGradient>

                <linearGradient id="knifeBlade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#D8E2F0" />
                  <stop offset="50%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#9AA9C2" />
                </linearGradient>

                {/* Left & Right Clip Paths for authentic cake splitting */}
                <clipPath id="cakeLeftClip">
                  <rect x="0" y="0" width="200" height="330" />
                </clipPath>
                <clipPath id="cakeRightClip">
                  <rect x="200" y="0" width="200" height="330" />
                </clipPath>
              </defs>

              {/* Soft shadow beneath stand */}
              <ellipse
                cx="200"
                cy="332"
                rx="145"
                ry="12"
                fill="rgba(0,0,0,0.45)"
              />

              {/* Gold Pedestal Cake Stand */}
              <path
                d="M175 292 L225 292 L238 326 L162 326 Z"
                fill="url(#standGold)"
              />
              <ellipse cx="200" cy="327" rx="56" ry="8" fill="url(#standGold)" />
              <ellipse cx="200" cy="290" rx="146" ry="14" fill="url(#standGold)" />
              <ellipse
                cx="200"
                cy="288"
                rx="136"
                ry="10"
                fill="#1D1234"
                fillOpacity="0.3"
              />

              {/* Exposed Cross-Section Slice Interior (visible when split) */}
              {isSplit && (
                <motion.g
                  initial={{ opacity: 0, scaleX: 0.2 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.45 }}
                  style={{ transformOrigin: "200px 210px" }}
                >
                  <rect
                    x="184"
                    y="120"
                    width="32"
                    height="166"
                    rx="4"
                    fill="#1C1030"
                  />
                  {/* Sponge & cream layers visible inside cut */}
                  <rect x="187" y="132" width="26" height="14" fill="#F4D58D" />
                  <rect x="187" y="146" width="26" height="6" fill="#FF7EB6" />
                  <rect x="187" y="152" width="26" height="16" fill="#F6DFB0" />
                  <rect x="187" y="176" width="26" height="18" fill="#E9C283" />
                  <rect x="187" y="194" width="26" height="7" fill="#C7AEFF" />
                  <rect x="187" y="201" width="26" height="22" fill="#F6DFB0" />
                  <rect x="187" y="232" width="26" height="22" fill="#E9C283" />
                  <rect x="187" y="254" width="26" height="7" fill="#FF7EB6" />
                  <rect x="187" y="261" width="26" height="22" fill="#F6DFB0" />
                </motion.g>
              )}

              {/* LEFT HALF OF CAKE */}
              <motion.g
                clipPath="url(#cakeLeftClip)"
                animate={
                  isSplit
                    ? { x: -16, rotate: -2.2 }
                    : { x: 0, rotate: 0 }
                }
                transition={{ type: "spring", stiffness: 160, damping: 16 }}
                style={{ transformOrigin: "170px 285px" }}
              >
                <CakeBody displayCakeName={displayCakeName} />
              </motion.g>

              {/* RIGHT HALF OF CAKE */}
              <motion.g
                clipPath="url(#cakeRightClip)"
                animate={
                  isSplit
                    ? { x: 16, rotate: 2.2 }
                    : { x: 0, rotate: 0 }
                }
                transition={{ type: "spring", stiffness: 160, damping: 16 }}
                style={{ transformOrigin: "230px 285px" }}
              >
                <CakeBody displayCakeName={displayCakeName} />
              </motion.g>

              {/* 5 Candles + Flames (split gently with halves) */}
              {CANDLE_POSITIONS.map((cx, idx) => {
                const isRightSide = cx >= 200;
                const shiftX = isSplit ? (isRightSide ? 16 : -16) : 0;
                return (
                  <motion.g
                    key={cx}
                    animate={{ x: shiftX }}
                    transition={{ type: "spring", stiffness: 160, damping: 16 }}
                  >
                    {/* Candle Body */}
                    <rect
                      x={cx - 4.5}
                      y="78"
                      width="9"
                      height="38"
                      rx="3"
                      fill={idx % 2 === 0 ? "#FFF3D9" : "#FFD4E8"}
                      stroke="#F4D58D"
                      strokeWidth="0.7"
                    />
                    {/* Diagonal gold stripe */}
                    <path
                      d={`M${cx - 4} 90 L${cx + 4} 84 M${cx - 4} 102 L${cx + 4} 96`}
                      stroke="#D49E35"
                      strokeWidth="1.6"
                    />
                    {/* Wick */}
                    <line
                      x1={cx}
                      y1="72"
                      x2={cx}
                      y2="78"
                      stroke="#2D1B3B"
                      strokeWidth="1.8"
                    />

                    {/* Flame or Extinguished Smoke */}
                    {flamesLit ? (
                      <g>
                        <circle
                          cx={cx}
                          cy="63"
                          r="12"
                          fill="#F4D58D"
                          fillOpacity="0.22"
                        />
                        <motion.path
                          d={`M${cx} 48 C${cx + 7} 58, ${cx + 6} 70, ${cx} 72 C${cx - 6} 70, ${cx - 7} 58, ${cx} 48 Z`}
                          fill="#FF9E2C"
                          animate={
                            prefersReduced
                              ? undefined
                              : {
                                  scaleY: [1, 1.12, 0.94, 1],
                                  rotate: [-2, 3, -2],
                                }
                          }
                          transition={{
                            duration: 1.1 + idx * 0.14,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          style={{ transformOrigin: `${cx}px 72px` }}
                        />
                        <path
                          d={`M${cx} 54 C${cx + 3.5} 61, ${cx + 3} 69, ${cx} 71 C${cx - 3} 69, ${cx - 3.5} 61, ${cx} 54 Z`}
                          fill="#FFF6CC"
                        />
                      </g>
                    ) : (
                      <motion.path
                        d={`M${cx} 70 Q${cx - 4} 58 ${cx + 2} 48`}
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        fill="none"
                        initial={{ opacity: 0.7, y: 4 }}
                        animate={{ opacity: 0, y: -14 }}
                        transition={{ duration: 1.3 }}
                      />
                    )}
                  </motion.g>
                );
              })}

              {/* Animated Cake Knife During Cutting Phase */}
              <AnimatePresence>
                {phase === "cutting" && (
                  <motion.g
                    initial={{ x: 65, y: -55, rotate: -26, opacity: 0 }}
                    animate={{
                      x: [65, 0, 0],
                      y: [-55, 10, 155],
                      rotate: [-26, -8, 0],
                      opacity: [0, 1, 1],
                    }}
                    exit={{ opacity: 0, y: -40 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: "200px 100px" }}
                  >
                    {/* Blade */}
                    <path
                      d="M196 35 L204 35 L203 155 C203 162 197 166 196 155 Z"
                      fill="url(#knifeBlade)"
                      stroke="#FFFFFF"
                      strokeWidth="0.7"
                    />
                    {/* Gold Collar */}
                    <rect
                      x="194"
                      y="28"
                      width="12"
                      height="8"
                      rx="2"
                      fill="url(#standGold)"
                    />
                    {/* Handle */}
                    <rect
                      x="195"
                      y="-18"
                      width="10"
                      height="48"
                      rx="5"
                      fill="#2A1846"
                      stroke="#F4D58D"
                      strokeWidth="1.2"
                    />
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>
          </div>

          {/* Celebration Status & Actions */}
          <div className="mt-8 flex flex-col items-center gap-4">
            <AnimatePresence mode="wait">
              {phase === "cut" ? (
                <motion.div
                  key="celebration-banner"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/12 px-5 py-3 text-sm font-medium text-[var(--accent-gold)]">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>
                      Happy Birthday, {firstName}! The cake is cut — enjoy your
                      song.
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <AnimatedButton
                      variant="primary"
                      size="md"
                      onClick={onTransitionToMusic}
                    >
                      <span>Go To Birthday Music</span>
                    </AnimatedButton>
                    <AnimatedButton
                      variant="ghost"
                      size="md"
                      onClick={handleRelight}
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Relight Candles</span>
                    </AnimatedButton>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="cut-button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <AnimatedButton
                    variant="gold"
                    disabled={phase === "cutting"}
                    onClick={handleCutCake}
                  >
                    <Utensils className="h-4 w-4" />
                    <span>
                      {phase === "cutting"
                        ? "Cutting Cake..."
                        : "Cut My Birthday Cake"}
                    </span>
                  </AnimatedButton>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}

function CakeBody({ displayCakeName }: { displayCakeName: string }) {
  return (
    <g>
      {/* Bottom Tier */}
      <rect
        x="76"
        y="224"
        width="248"
        height="64"
        rx="14"
        fill="url(#bottomTierGrad)"
      />
      {/* Bottom Tier Gold Piping */}
      {Array.from({ length: 13 }, (_, i) => (
        <circle
          key={`bp-${i}`}
          cx={88 + i * 18.6}
          cy="284"
          r="4.5"
          fill="#F4D58D"
        />
      ))}
      {/* Bottom Tier Frosting Drips */}
      <path
        d="M76 232 C76 224, 84 222, 96 222 L304 222 C316 222, 324 224, 324 232 L324 240 C316 248, 304 236, 294 246 C284 256, 272 238, 260 248 C248 258, 236 238, 224 246 C212 254, 200 240, 188 248 C176 256, 164 238, 152 246 C140 254, 128 236, 116 246 C104 256, 92 238, 76 240 Z"
        fill="url(#frostingGrad)"
      />

      {/* Personalized Gold Plaque on Bottom Tier */}
      <rect
        x="128"
        y="251"
        width="144"
        height="24"
        rx="12"
        fill="#190E30"
        fillOpacity="0.88"
        stroke="#F4D58D"
        strokeWidth="1.2"
      />
      <text
        x="200"
        y="267"
        textAnchor="middle"
        fill="#F4D58D"
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.8"
      >
        {displayCakeName}
      </text>

      {/* Middle Tier */}
      <rect
        x="100"
        y="168"
        width="200"
        height="56"
        rx="12"
        fill="url(#middleTierGrad)"
      />
      {/* Middle Pearl Trim */}
      {Array.from({ length: 11 }, (_, i) => (
        <circle
          key={`mp-${i}`}
          cx={110 + i * 18}
          cy="221"
          r="3.8"
          fill="#FFF4FA"
        />
      ))}
      {/* Middle Frosting Drips */}
      <path
        d="M100 176 C100 168, 108 166, 118 166 L282 166 C292 166, 300 168, 300 176 L300 183 C292 190, 282 178, 270 188 C258 197, 246 180, 234 188 C222 196, 210 180, 198 188 C186 196, 174 179, 162 188 C150 196, 138 180, 126 188 C114 196, 106 182, 100 183 Z"
        fill="#F8D8EA"
      />
      {/* Decorative Gold Stars on Middle Tier */}
      <circle cx="136" cy="202" r="2.5" fill="#F4D58D" />
      <circle cx="200" cy="205" r="3" fill="#F4D58D" />
      <circle cx="264" cy="202" r="2.5" fill="#F4D58D" />

      {/* Top Tier */}
      <rect
        x="126"
        y="116"
        width="148"
        height="52"
        rx="12"
        fill="url(#topTierGrad)"
      />
      {/* Top Tier Cream Swirls */}
      <path
        d="M126 124 C126 116, 134 114, 144 114 L256 114 C266 114, 274 116, 274 124 L274 132 C266 138, 254 126, 242 135 C230 144, 218 128, 206 136 C194 144, 182 128, 170 136 C158 144, 146 128, 134 135 C129 138, 126 134, 126 132 Z"
        fill="url(#frostingGrad)"
      />
      {/* Top Cream Rosettes */}
      {Array.from({ length: 7 }, (_, i) => (
        <circle
          key={`tp-${i}`}
          cx={139 + i * 20.3}
          cy="115"
          r="6"
          fill="#FFF7FA"
          stroke="#FF9CC7"
          strokeWidth="0.9"
        />
      ))}
    </g>
  );
}
