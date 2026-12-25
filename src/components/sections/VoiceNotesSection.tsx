"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  Heart,
  Mic,
  Pause,
  Pin,
  Play,
  Square,
  Trash2,
  Upload,
} from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  deleteVoiceNote,
  getAllVoiceNotes,
  saveVoiceNote,
  validateAudioFile,
} from "@/lib/indexed-db";
import { PRESET_VOICE_NOTES } from "@/lib/preset-media";
import { generateProfileId } from "@/lib/birthday-utils";
import { PresetVoiceNote, VoiceNoteRecord, VoiceNoteView } from "@/types/birthday";

interface VoiceNotesSectionProps {
  userName: string;
  presetVoiceNotes?: PresetVoiceNote[];
  onPauseBackgroundMusic: () => void;
}

function getPreferredRecorderMimeType(): string | undefined {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return undefined;
  }
  const candidates = [
    "audio/mp4",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return undefined;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getAudioExtension(mimeType: string): string {
  if (mimeType.includes("mpeg") || mimeType.includes("mp3")) return "mp3";
  if (mimeType.includes("mp4") || mimeType.includes("aac")) return "m4a";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("webm")) return "webm";
  return "wav";
}

export function VoiceNotesSection({
  userName,
  presetVoiceNotes: propPresetVoiceNotes,
  onPauseBackgroundMusic,
}: VoiceNotesSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const objectUrlsRef = useRef<string[]>([]);

  const [savedNotes, setSavedNotes] = useState<VoiceNoteView[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isNotePlaying, setIsNotePlaying] = useState(false);
  const [noteTime, setNoteTime] = useState(0);
  const [noteDuration, setNoteDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const presetNotes: VoiceNoteView[] = useMemo(() => {
    const source = propPresetVoiceNotes ?? PRESET_VOICE_NOTES;
    return source.map((item, idx) => ({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      mimeType: "audio/wav",
      durationSec: 8,
      createdAt: idx,
      url: item.url,
      isPreset: true,
    }));
  }, [propPresetVoiceNotes]);

  const allVoiceNotes = useMemo(
    () => [...savedNotes, ...presetNotes],
    [savedNotes, presetNotes]
  );

  const revokeUrls = useCallback((urls: string[]) => {
    urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const refreshNotes = useCallback(async () => {
    try {
      const records = await getAllVoiceNotes();
      const nextUrls: string[] = [];
      const views: VoiceNoteView[] = records.map((rec) => {
        const url = URL.createObjectURL(rec.blob);
        nextUrls.push(url);
        return {
          id: rec.id,
          title: rec.title,
          subtitle: `Saved Voice Note · ${formatSeconds(rec.durationSec)}`,
          mimeType: rec.mimeType,
          durationSec: rec.durationSec,
          createdAt: rec.createdAt,
          url,
          isPreset: false,
        };
      });
      revokeUrls(objectUrlsRef.current);
      objectUrlsRef.current = nextUrls;
      setSavedNotes(views);
    } catch {
      setError("Could not read saved voice notes from browser storage.");
    }
  }, [revokeUrls]);

  useEffect(() => {
    let active = true;
    getAllVoiceNotes()
      .then((records) => {
        if (!active) return;
        const nextUrls: string[] = [];
        const views: VoiceNoteView[] = records.map((rec) => {
          const url = URL.createObjectURL(rec.blob);
          nextUrls.push(url);
          return {
            id: rec.id,
            title: rec.title,
            subtitle: `Saved Voice Note · ${formatSeconds(rec.durationSec)}`,
            mimeType: rec.mimeType,
            durationSec: rec.durationSec,
            createdAt: rec.createdAt,
            url,
            isPreset: false,
          };
        });
        revokeUrls(objectUrlsRef.current);
        objectUrlsRef.current = nextUrls;
        setSavedNotes(views);
      })
      .catch(() => {
        // Preset voice note remains available even if IndexedDB is blocked
      });

    return () => {
      active = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      revokeUrls(objectUrlsRef.current);
      objectUrlsRef.current = [];
    };
  }, [revokeUrls]);

  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setRecordingSec(Math.floor((Date.now() - recordStartRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  const stopNotePlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsNotePlaying(false);
  }, []);

  const togglePlayNote = async (note: VoiceNoteView) => {
    setError(null);

    if (activeNoteId === note.id && isNotePlaying) {
      stopNotePlayback();
      return;
    }

    onPauseBackgroundMusic();

    try {
      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio();
        audio.preload = "auto";
        audioRef.current = audio;

        audio.addEventListener("timeupdate", () => {
          setNoteTime(audio?.currentTime ?? 0);
        });
        audio.addEventListener("loadedmetadata", () => {
          setNoteDuration(
            audio && Number.isFinite(audio.duration) ? audio.duration : 0
          );
        });
        audio.addEventListener("ended", () => {
          setIsNotePlaying(false);
          setNoteTime(0);
        });
        audio.addEventListener("error", () => {
          setError("This audio format could not be played in this browser.");
          setIsNotePlaying(false);
        });
      }

      if (activeNoteId !== note.id) {
        audio.pause();
        audio.src = note.url;
        audio.load();
        setActiveNoteId(note.id);
        setNoteTime(0);
        setNoteDuration(note.durationSec || 0);
      }

      await audio.play();
      setIsNotePlaying(true);
    } catch {
      setError("Tap play again to listen to this voice note.");
      setIsNotePlaying(false);
    }
  };

  const startRecording = async () => {
    setError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "Live microphone recording is not supported in this browser. You can upload an audio file instead."
      );
      return;
    }

    stopNotePlayback();
    onPauseBackgroundMusic();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = getPreferredRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recordStartRef.current = Date.now();
      setRecordingSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const durationSec = Math.max(
          1,
          Math.round((Date.now() - recordStartRef.current) / 1000)
        );
        const actualMime = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: actualMime });

        if (blob.size === 0) {
          setError("No audio was captured. Please try recording again.");
          return;
        }

        const title =
          noteTitle.trim() || `Voice Note for ${userName}`;

        const record: VoiceNoteRecord = {
          id: `vn-${Date.now()}-${generateProfileId()}`,
          title,
          mimeType: actualMime,
          size: blob.size,
          durationSec,
          createdAt: Date.now(),
          blob,
        };

        try {
          await saveVoiceNote(record);
          setNoteTitle("");
          await refreshNotes();
        } catch {
          setError("Unable to save voice note to browser storage.");
        }
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
    } catch {
      setError(
        "Microphone permission was denied. Please allow mic access or upload an audio file."
      );
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleUploadAudio = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const file = files[0];
    const validation = validateAudioFile(file);
    if (validation) {
      setError(validation);
      return;
    }

    try {
      const url = URL.createObjectURL(file);
      const probe = new Audio(url);
      const detectedDuration = await new Promise<number>((resolve) => {
        probe.addEventListener(
          "loadedmetadata",
          () => resolve(Number.isFinite(probe.duration) ? probe.duration : 0),
          { once: true }
        );
        probe.addEventListener("error", () => resolve(0), { once: true });
      });
      URL.revokeObjectURL(url);

      const cleanName = file.name.replace(/\.[^.]+$/, "");
      const record: VoiceNoteRecord = {
        id: `vn-${Date.now()}-${generateProfileId()}`,
        title: noteTitle.trim() || cleanName || `Voice Message for ${userName}`,
        mimeType: file.type || "audio/mpeg",
        size: file.size,
        durationSec: Math.round(detectedDuration),
        createdAt: Date.now(),
        blob: file,
      };

      await saveVoiceNote(record);
      setNoteTitle("");
      await refreshNotes();
    } catch {
      setError("Could not save that audio file. Please try another file.");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (activeNoteId === id) {
      stopNotePlayback();
      setActiveNoteId(null);
    }
    try {
      await deleteVoiceNote(id);
      await refreshNotes();
    } catch {
      setError("Unable to remove that voice note.");
    }
  };

  return (
    <GlassCard className="mt-8 p-6 sm:p-9">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-rose)]">
            <Heart className="h-3.5 w-3.5 fill-current" />
            Personal Voice Notes
          </span>
          <h3 className="mt-1 font-display text-2xl font-semibold text-white">
            Heartfelt Voice Messages for {userName}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-white/65 sm:text-sm">
            Record your own voice note or upload an audio clip anytime—saved
            safely so it stays ready across visits.
          </p>
        </div>
      </div>

      {/* Title Input + Record / Upload Controls */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label htmlFor="voice-note-title" className="sr-only">
          Voice note title
        </label>
        <input
          id="voice-note-title"
          type="text"
          maxLength={60}
          placeholder="Optional title (e.g., Midnight Birthday Wish)"
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          className="min-h-[48px] rounded-full border border-white/15 bg-white/[0.05] px-5 text-sm text-white placeholder:text-white/35 focus:border-[var(--accent-rose)] focus:outline-none"
        />

        {isRecording ? (
          <AnimatedButton
            variant="gold"
            size="md"
            onClick={stopRecording}
            className="w-full sm:w-auto"
          >
            <Square className="h-4 w-4 fill-current text-rose-600" />
            <span>Stop Recording ({formatSeconds(recordingSec)})</span>
          </AnimatedButton>
        ) : (
          <AnimatedButton
            variant="primary"
            size="md"
            onClick={() => void startRecording()}
            className="w-full sm:w-auto"
          >
            <Mic className="h-4 w-4" />
            <span>Record Voice Note</span>
          </AnimatedButton>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac"
          onChange={(e) => void handleUploadAudio(e.target.files)}
          className="sr-only"
          id="voice-note-upload"
        />
        <AnimatedButton
          variant="secondary"
          size="md"
          onClick={() => fileInputRef.current?.click()}
          className="w-full sm:w-auto"
        >
          <Upload className="h-4 w-4 text-[var(--accent-gold)]" />
          <span>Upload Audio</span>
        </AnimatedButton>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Voice Note Playlist */}
      <div className="mt-6 space-y-3">
        {allVoiceNotes.map((note) => {
          const isCurrent = activeNoteId === note.id;
          const isPlayingThis = isCurrent && isNotePlaying;
          const progressMax =
            isCurrent && noteDuration > 0
              ? noteDuration
              : note.durationSec > 0
                ? note.durationSec
                : 1;
          const progressValue = isCurrent ? Math.min(noteTime, progressMax) : 0;

          return (
            <div
              key={note.id}
              className={`flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                isCurrent
                  ? "border-[var(--accent-gold)]/45 bg-white/[0.08]"
                  : "border-white/12 bg-white/[0.035]"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => void togglePlayNote(note)}
                  aria-label={
                    isPlayingThis
                      ? `Pause ${note.title}`
                      : `Play ${note.title}`
                  }
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-rose)] text-white shadow-md transition hover:brightness-110 cursor-pointer"
                >
                  {isPlayingThis ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-white">
                      {note.title}
                    </p>
                    {note.isPreset && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                        <Pin className="h-2.5 w-2.5" />
                        Pinned
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-white/55">
                    {note.subtitle}
                  </p>

                  {isCurrent && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--accent-rose)] to-[var(--accent-gold)]"
                          style={{
                            width: `${Math.min(100, (progressValue / progressMax) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[11px] tabular-nums text-[var(--accent-lavender)]">
                        {formatSeconds(noteTime)} / {formatSeconds(progressMax)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2">
                <a
                  href={note.url}
                  download={`${note.title}.${getAudioExtension(note.mimeType)}`}
                  aria-label={`Download ${note.title}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[var(--accent-gold)] transition hover:bg-white/[0.15]"
                >
                  <Download className="h-4 w-4" />
                </a>
                {!note.isPreset && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteNote(note.id)}
                    aria-label={`Delete ${note.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-400/25 bg-rose-500/10 text-rose-300 transition hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
