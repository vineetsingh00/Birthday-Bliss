"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Disc3,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Music2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { MusicPlayerState } from "@/hooks/useMusicPlayer";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";

interface MusicPlayerProps {
  player: MusicPlayerState;
  userName: string;
}

const BAR_FACTORS = [
  0.35, 0.55, 0.85, 0.45, 0.95, 0.65, 0.4, 0.8, 0.9, 0.55,
  0.75, 0.95, 0.5, 0.85, 0.6, 0.9, 0.45, 0.75, 0.55, 0.35,
];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function MusicPlayer({ player, userName }: MusicPlayerProps) {
  const prefersReduced = useReducedMotion();
  const {
    isPlaying,
    isBlocked,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    error,
    play,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
  } = player;

  const effectiveDuration = duration > 0 ? duration : 19.4;

  return (
    <GlassCard className="p-6 sm:p-9">
      {/* Autoplay Blocked / First-Time Play Banner */}
      {(isBlocked || (!isPlaying && currentTime === 0)) && (
        <div className="mb-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 p-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <Music2 className="h-5 w-5 shrink-0 text-[var(--accent-gold)]" />
            <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
              {isBlocked
                ? "Your browser paused autoplay with sound — tap below to start the birthday melody."
                : `Ready to play a custom birthday serenade for ${userName}.`}
            </p>
          </div>
          <AnimatedButton
            variant="gold"
            size="md"
            onClick={() => void play()}
            className="w-full shrink-0 sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Play Birthday Song</span>
          </AnimatedButton>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col items-center gap-6 md:flex-row md:gap-8">
        {/* Vinyl / Celesta Album Disc */}
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center sm:h-32 sm:w-32">
          <div
            aria-hidden="true"
            className={`absolute inset-0 rounded-full bg-gradient-to-tr from-[var(--accent-primary)]/40 to-[var(--accent-gold)]/30 blur-xl transition-opacity duration-500 ${
              isPlaying ? "opacity-90" : "opacity-35"
            }`}
          />
          <motion.div
            animate={isPlaying && !prefersReduced ? { rotate: 360 } : { rotate: 0 }}
            transition={
              isPlaying && !prefersReduced
                ? { duration: 7, repeat: Infinity, ease: "linear" }
                : { duration: 0.4 }
            }
            className="relative flex h-full w-full items-center justify-center rounded-full border border-[var(--accent-gold)]/40 bg-gradient-to-br from-[#1B1332] via-[#120D24] to-[#261844] shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-gold)]/50 bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">
              <Disc3 className="h-6 w-6" />
            </div>
          </motion.div>
        </div>

        {/* Track Info + GPU Visualizer + Controls */}
        <div className="w-full flex-1">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-gold)]">
                Birthday Soundtrack
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-white sm:text-2xl">
                Birthday Bliss Nocturne
              </h3>
              <p className="text-xs text-white/60">
                Celesta &amp; Warm Strings · Dedicated to {userName}
              </p>
            </div>

            <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs tabular-nums text-[var(--accent-lavender)]">
              {formatTime(currentTime)} / {formatTime(effectiveDuration)}
            </span>
          </div>

          {/* Smooth GPU-Composited Music Visualizer (zero root re-renders) */}
          <div
            aria-hidden="true"
            className="mt-5 flex h-12 items-end justify-between gap-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2"
          >
            {BAR_FACTORS.map((peak, idx) => (
              <motion.div
                key={idx}
                animate={
                  isPlaying && !prefersReduced
                    ? {
                        scaleY: [0.22, peak, 0.35, Math.max(0.28, peak * 0.78), 0.22],
                      }
                    : { scaleY: 0.18 }
                }
                transition={
                  isPlaying && !prefersReduced
                    ? {
                        duration: 0.85 + (idx % 5) * 0.14,
                        delay: idx * 0.04,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                    : { duration: 0.25 }
                }
                className="h-full flex-1 origin-bottom rounded-full"
                style={{
                  background:
                    idx % 3 === 0
                      ? "var(--accent-gold)"
                      : idx % 2 === 0
                        ? "var(--accent-rose)"
                        : "var(--accent-lavender)",
                  opacity: isPlaying ? 0.92 : 0.38,
                }}
              />
            ))}
          </div>

          {/* Seek Bar */}
          <div className="mt-4">
            <label htmlFor="music-seek" className="sr-only">
              Seek birthday song progress
            </label>
            <input
              id="music-seek"
              type="range"
              min={0}
              max={effectiveDuration}
              step={0.1}
              value={Math.min(currentTime, effectiveDuration)}
              onChange={(e) => seek(Number(e.target.value))}
              className="bliss-range w-full"
            />
          </div>

          {/* Transport & Volume Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => void togglePlay()}
              aria-label={isPlaying ? "Pause birthday song" : "Play birthday song"}
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-rose)] px-6 py-2.5 text-sm font-medium text-white shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)] cursor-pointer"
            >
              {isBuffering ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading...</span>
                </>
              ) : isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>Play</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute birthday song" : "Mute birthday song"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 transition hover:bg-white/[0.12] cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4 text-rose-300" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[var(--accent-gold)]" />
                )}
              </button>

              <label htmlFor="music-volume" className="sr-only">
                Music volume
              </label>
              <input
                id="music-volume"
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="bliss-range w-24 sm:w-32"
              />
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
