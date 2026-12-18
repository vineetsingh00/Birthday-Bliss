"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/birthday-bliss.wav";
const BAR_COUNT = 20;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, () => 0.14);

export interface MusicPlayerState {
  isPlaying: boolean;
  isBlocked: boolean;
  isLoaded: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  bars: number[];
  error: string | null;
  play: () => Promise<boolean>;
  pause: () => void;
  togglePlay: () => Promise<void>;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  restart: () => Promise<boolean>;
}

export function useMusicPlayer(): MusicPlayerState {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const freqBinsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [bars, setBars] = useState<number[]>(IDLE_BARS);
  const [error, setError] = useState<string | null>(null);

  // Initialize single HTMLAudioElement instance across section transitions
  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = 0.75;
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setIsLoaded(true);
      setError(null);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setIsBlocked(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleError = () => {
      setError("Unable to load the birthday melody right now.");
      setIsPlaying(false);
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      audio.pause();
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      audio.src = "";
      audioRef.current = null;
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const ensureAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || typeof window === "undefined") return;

    try {
      if (!audioCtxRef.current) {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtxRef.current = new AudioContextClass();
      }

      if (audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume().catch(() => {});
      }

      if (!sourceConnectedRef.current && audioCtxRef.current) {
        const source = audioCtxRef.current.createMediaElementSource(audio);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.82;
        source.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        analyserRef.current = analyser;
        const buffer = new ArrayBuffer(analyser.frequencyBinCount);
        freqBinsRef.current = new Uint8Array(buffer);
        sourceConnectedRef.current = true;
      }
    } catch {
      // Fallback visualizer runs smoothly even if Web Audio analyser cannot attach
    }
  }, []);

  // Visualizer animation loop while playing
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let phase = 0;
    const tick = () => {
      phase += 0.09;
      const analyser = analyserRef.current;
      const bins = freqBinsRef.current;

      if (analyser && bins) {
        analyser.getByteFrequencyData(bins);
        const nextBars: number[] = [];
        const step = Math.max(1, Math.floor(bins.length / BAR_COUNT));
        let sum = 0;
        for (let i = 0; i < BAR_COUNT; i++) {
          const val = bins[Math.min(bins.length - 1, i * step)] / 255;
          sum += val;
          nextBars.push(Math.max(0.14, Math.min(1, val * 1.15)));
        }
        // If audio context output is momentarily silent, blend gentle organic pulse
        if (sum < 0.05) {
          setBars(
            Array.from({ length: BAR_COUNT }, (_, idx) => {
              const wave =
                0.35 +
                0.32 * Math.sin(phase + idx * 0.45) +
                0.2 * Math.cos(phase * 1.4 - idx * 0.3);
              return Math.max(0.14, Math.min(0.95, wave));
            })
          );
        } else {
          setBars(nextBars);
        }
      } else {
        setBars(
          Array.from({ length: BAR_COUNT }, (_, idx) => {
            const wave =
              0.38 +
              0.34 * Math.sin(phase + idx * 0.42) +
              0.22 * Math.cos(phase * 1.5 - idx * 0.25);
            return Math.max(0.16, Math.min(0.96, wave));
          })
        );
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying]);

  const play = useCallback(async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return false;
    setError(null);
    ensureAnalyser();

    try {
      await audio.play();
      setIsBlocked(false);
      setIsPlaying(true);
      return true;
    } catch (err) {
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setIsBlocked(true);
      } else {
        setError("Playback could not start. Tap Play Birthday Song to retry.");
        setIsBlocked(true);
      }
      setIsPlaying(false);
      return false;
    }
  }, [ensureAnalyser]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      pause();
    } else {
      await play();
    }
  }, [isPlaying, pause, play]);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    const clamped = Math.max(0, Math.min(time, audio.duration || 0));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      audioRef.current.muted = clamped === 0;
    }
    setIsMuted(clamped === 0);
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      audio.volume = 0.65;
      setVolumeState(0.65);
    }
  }, [isMuted, volume]);

  const restart = useCallback(async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return false;
    audio.currentTime = 0;
    setCurrentTime(0);
    return play();
  }, [play]);

  return {
    isPlaying,
    isBlocked,
    isLoaded,
    currentTime,
    duration,
    volume,
    isMuted,
    bars: isPlaying ? bars : IDLE_BARS,
    error,
    play,
    pause,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    restart,
  };
}
