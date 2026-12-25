"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/birthday-bliss.wav";

export interface MusicPlayerState {
  isPlaying: boolean;
  isBlocked: boolean;
  isBuffering: boolean;
  isLoaded: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  error: string | null;
  play: () => Promise<boolean>;
  pause: () => void;
  togglePlay: () => Promise<void>;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  restart: () => Promise<boolean>;
}

/**
 * Pure native HTMLAudioElement player without AudioContext media-element routing
 * or 60fps state loops, preventing audio stuttering and full-tree re-renders
 * after deployment.
 */
export function useMusicPlayer(): MusicPlayerState {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastUiTimeUpdateRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.src = AUDIO_SRC;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.75;
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setIsLoaded(true);
      setError(null);
    };

    const handleCanPlayThrough = () => {
      setIsBuffering(false);
      setIsLoaded(true);
    };

    const handleWaiting = () => {
      setIsBuffering(true);
    };

    const handlePlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
      setIsBlocked(false);
    };

    const handleTimeUpdate = () => {
      // Throttle UI updates to ~4Hz so scrolling & animations remain silky smooth
      const now = performance.now();
      if (now - lastUiTimeUpdateRef.current >= 250) {
        lastUiTimeUpdateRef.current = now;
        setCurrentTime(audio.currentTime);
      }
    };

    const handlePause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };

    const handleError = () => {
      setError("Unable to load the birthday melody right now. Tap to retry.");
      setIsPlaying(false);
      setIsBuffering(false);
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("canplaythrough", handleCanPlayThrough);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);

    // Kick off eager background preload so audio starts immediately when clicked
    audio.load();

    return () => {
      audio.pause();
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("canplaythrough", handleCanPlayThrough);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const play = useCallback(async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return false;
    setError(null);

    try {
      if (audio.readyState === 0) {
        setIsBuffering(true);
        audio.load();
      }
      await audio.play();
      setIsBlocked(false);
      setIsPlaying(true);
      setIsBuffering(false);
      return true;
    } catch (err) {
      setIsBuffering(false);
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setIsBlocked(true);
      } else {
        setError("Playback could not start. Tap Play Birthday Song to retry.");
        setIsBlocked(true);
      }
      setIsPlaying(false);
      return false;
    }
  }, []);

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
    isBuffering,
    isLoaded,
    currentTime,
    duration,
    volume,
    isMuted,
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
