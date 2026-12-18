import fs from "node:fs";
import path from "node:path";

/**
 * Generates a warm, studio-quality polyphonic celesta & pad rendition of
 * "Happy Birthday to You" in F Major as a 16-bit stereo PCM WAV file.
 * Royalty-free original synthesis for Birthday Bliss.
 */

const SAMPLE_RATE = 44100;
const TEMPO_BPM = 96;
const BEAT = 60 / TEMPO_BPM; // ~0.625s per quarter beat

// MIDI note to Hz
function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// MIDI note constants
const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, Bb4 = 70, C5 = 72, F5 = 77;
const F2 = 41, C3 = 48, F3 = 53, G3 = 55, A3 = 57, Bb3 = 58;

// Melody: [midiNote, startBeat, durationBeats, velocity]
const MELODY: Array<[number, number, number, number]> = [
  // Pickup + "Happy birthday to you" (F -> C7)
  [C4, 0.0, 0.72, 0.75],
  [C4, 0.75, 0.25, 0.7],
  [D4, 1.0, 1.0, 0.85],
  [C4, 2.0, 1.0, 0.82],
  [F4, 3.0, 1.0, 0.92],
  [E4, 4.0, 2.0, 0.88],

  // "Happy birthday to you" (C7 -> F)
  [C4, 6.0, 0.72, 0.75],
  [C4, 6.75, 0.25, 0.7],
  [D4, 7.0, 1.0, 0.85],
  [C4, 8.0, 1.0, 0.82],
  [G4, 9.0, 1.0, 0.95],
  [F4, 10.0, 2.0, 0.9],

  // "Happy birthday dear [Name]" (F -> Bb)
  [C4, 12.0, 0.72, 0.78],
  [C4, 12.75, 0.25, 0.72],
  [C5, 13.0, 1.0, 1.0],
  [A4, 14.0, 1.0, 0.92],
  [F4, 15.0, 1.0, 0.88],
  [E4, 16.0, 1.0, 0.85],
  [D4, 17.0, 1.5, 0.82],

  // "Happy birthday to you" (F/C -> C7 -> F)
  [Bb4, 18.5, 0.5, 0.9],
  [Bb4, 19.0, 0.5, 0.84],
  [A4, 19.5, 1.0, 0.92],
  [F4, 20.5, 1.0, 0.88],
  [G4, 21.5, 1.0, 0.9],
  [F4, 22.5, 3.0, 0.95],

  // Gentle music-box arpeggio outro / cadence before loop
  [A4, 25.5, 0.75, 0.55],
  [C5, 26.25, 0.75, 0.6],
  [F5, 27.0, 2.5, 0.7],
];

// Lush accompaniment chords: [notes[], startBeat, durationBeats, velocity]
const CHORDS: Array<[number[], number, number, number]> = [
  [[F2, C3, F3, A3], 1.0, 3.0, 0.45],
  [[C3, G3, Bb3, E4], 4.0, 5.0, 0.4],
  [[F2, C3, F3, A3], 9.5, 3.5, 0.45],
  [[F2, C3, F3, A3, C4], 13.0, 4.0, 0.48],
  [[Bb3, D4, F4], 17.0, 2.5, 0.44],
  [[C3, F3, A3, C4], 19.5, 1.5, 0.44],
  [[C3, G3, Bb3, E4], 21.0, 1.5, 0.42],
  [[F2, C3, F3, A3, C4], 22.5, 7.5, 0.52],
];

const TOTAL_BEATS = 31.0;
const TOTAL_SECONDS = TOTAL_BEATS * BEAT;
const TOTAL_SAMPLES = Math.floor(TOTAL_SECONDS * SAMPLE_RATE);

const left = new Float64Array(TOTAL_SAMPLES);
const right = new Float64Array(TOTAL_SAMPLES);

// Synthesize warm bell / celesta melody notes
for (const [midi, startBeat, durBeats, vel] of MELODY) {
  const freq = midiToHz(midi);
  const startSample = Math.floor(startBeat * BEAT * SAMPLE_RATE);
  const noteLen = durBeats * BEAT + 1.4; // natural ring-out tail
  const endSample = Math.min(TOTAL_SAMPLES, startSample + Math.floor(noteLen * SAMPLE_RATE));

  // Gentle stereo spread based on pitch
  const pan = 0.5 + ((midi - 66) / 24) * 0.25;
  const gainL = Math.cos((pan * Math.PI) / 2);
  const gainR = Math.sin((pan * Math.PI) / 2);

  for (let i = startSample; i < endSample; i++) {
    const t = (i - startSample) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.012);
    const decay = Math.exp(-t * 2.1);
    const tail = i - startSample > durBeats * BEAT * SAMPLE_RATE ? Math.exp(-(t - durBeats * BEAT) * 3.5) : 1;
    const env = attack * decay * tail * vel * 0.36;

    // Fundamental + soft octave + delicate 3rd harmonic bell shimmer
    const s1 = Math.sin(2 * Math.PI * freq * t);
    const s2 = 0.28 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 3.2);
    const s3 = 0.08 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 6.0);
    const sample = (s1 + s2 + s3) * env;

    left[i] += sample * gainL;
    right[i] += sample * gainR;
  }
}

// Synthesize warm ambient string/pad chords
for (const [notes, startBeat, durBeats, vel] of CHORDS) {
  const startSample = Math.floor(startBeat * BEAT * SAMPLE_RATE);
  const durSec = durBeats * BEAT;
  const totalSec = durSec + 1.2;
  const endSample = Math.min(TOTAL_SAMPLES, startSample + Math.floor(totalSec * SAMPLE_RATE));

  for (let idx = 0; idx < notes.length; idx++) {
    const freq = midiToHz(notes[idx]);
    const detune = (idx % 2 === 0 ? 1 : -1) * 0.0025;
    const pan = 0.35 + (idx / Math.max(1, notes.length - 1)) * 0.3;
    const gainL = Math.cos((pan * Math.PI) / 2);
    const gainR = Math.sin((pan * Math.PI) / 2);

    for (let i = startSample; i < endSample; i++) {
      const t = (i - startSample) / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.22);
      const release = t > durSec ? Math.exp(-(t - durSec) * 2.4) : 1;
      const env = attack * release * vel * 0.095;

      const osc =
        0.7 * Math.sin(2 * Math.PI * freq * t) +
        0.3 * Math.sin(2 * Math.PI * freq * (1 + detune) * t);

      left[i] += osc * env * gainL;
      right[i] += osc * env * gainR;
    }
  }
}

// Subtle algorithmic stereo delay / shimmer reverb
const delaySamplesL = Math.floor(0.19 * SAMPLE_RATE);
const delaySamplesR = Math.floor(0.26 * SAMPLE_RATE);
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  if (i >= delaySamplesL) {
    left[i] += right[i - delaySamplesL] * 0.22;
  }
  if (i >= delaySamplesR) {
    right[i] += left[i - delaySamplesR] * 0.2;
  }
}

// Smooth fade in/out for seamless looping
const fadeSamples = Math.floor(0.12 * SAMPLE_RATE);
for (let i = 0; i < fadeSamples; i++) {
  const gIn = i / fadeSamples;
  const gOut = i / fadeSamples;
  left[i] *= gIn;
  right[i] *= gIn;
  left[TOTAL_SAMPLES - 1 - i] *= gOut;
  right[TOTAL_SAMPLES - 1 - i] *= gOut;
}

// Normalize to -1.5 dB peak
let peak = 0;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const norm = peak > 0 ? 0.84 / peak : 1;

// Encode 16-bit PCM WAV
const numChannels = 2;
const bitsPerSample = 16;
const byteRate = (SAMPLE_RATE * numChannels * bitsPerSample) / 8;
const blockAlign = (numChannels * bitsPerSample) / 8;
const dataSize = TOTAL_SAMPLES * blockAlign;
const buffer = Buffer.alloc(44 + dataSize);

buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write("WAVE", 8);
buffer.write("fmt ", 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // PCM format
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(byteRate, 28);
buffer.writeUInt16LE(blockAlign, 32);
buffer.writeUInt16LE(bitsPerSample, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i] * norm));
  const r = Math.max(-1, Math.min(1, right[i] * norm));
  buffer.writeInt16LE(Math.round(l * 32767), offset);
  buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

const outDir = path.join(process.cwd(), "public", "audio");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "birthday-bliss.wav");
fs.writeFileSync(outFile, buffer);
console.log(`Generated ${outFile} (${(buffer.length / (1024 * 1024)).toFixed(2)} MB, ${TOTAL_SECONDS.toFixed(1)}s)`);
