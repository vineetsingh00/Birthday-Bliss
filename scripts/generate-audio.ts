import fs from "node:fs";
import path from "node:path";

/**
 * Generates an optimized, fast-buffering 22.05 kHz 16-bit stereo PCM WAV
 * rendition of "Happy Birthday to You" (~900 KB) plus a warm voice-note
 * welcome chime in public/audio/voice-notes/.
 */

const SAMPLE_RATE = 22050;
const TEMPO_BPM = 96;
const BEAT = 60 / TEMPO_BPM;

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, Bb4 = 70, C5 = 72, F5 = 77;
const F2 = 41, C3 = 48, F3 = 53, G3 = 55, A3 = 57, Bb3 = 58;

const MELODY: Array<[number, number, number, number]> = [
  [C4, 0.0, 0.72, 0.75],
  [C4, 0.75, 0.25, 0.7],
  [D4, 1.0, 1.0, 0.85],
  [C4, 2.0, 1.0, 0.82],
  [F4, 3.0, 1.0, 0.92],
  [E4, 4.0, 2.0, 0.88],

  [C4, 6.0, 0.72, 0.75],
  [C4, 6.75, 0.25, 0.7],
  [D4, 7.0, 1.0, 0.85],
  [C4, 8.0, 1.0, 0.82],
  [G4, 9.0, 1.0, 0.95],
  [F4, 10.0, 2.0, 0.9],

  [C4, 12.0, 0.72, 0.78],
  [C4, 12.75, 0.25, 0.72],
  [C5, 13.0, 1.0, 1.0],
  [A4, 14.0, 1.0, 0.92],
  [F4, 15.0, 1.0, 0.88],
  [E4, 16.0, 1.0, 0.85],
  [D4, 17.0, 1.5, 0.82],

  [Bb4, 18.5, 0.5, 0.9],
  [Bb4, 19.0, 0.5, 0.84],
  [A4, 19.5, 1.0, 0.92],
  [F4, 20.5, 1.0, 0.88],
  [G4, 21.5, 1.0, 0.9],
  [F4, 22.5, 3.0, 0.95],

  [A4, 25.5, 0.75, 0.55],
  [C5, 26.25, 0.75, 0.6],
  [F5, 27.0, 2.5, 0.7],
];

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

function writeStereoWav(
  outPath: string,
  sampleRate: number,
  left: Float64Array,
  right: Float64Array
): void {
  let peak = 0;
  for (let i = 0; i < left.length; i++) {
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  }
  const norm = peak > 0 ? 0.86 / peak : 1;

  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = left.length * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < left.length; i++) {
    const l = Math.max(-1, Math.min(1, left[i] * norm));
    const r = Math.max(-1, Math.min(1, right[i] * norm));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buffer);
  console.log(
    `Generated ${outPath} (${(buffer.length / 1024).toFixed(0)} KB, ${(left.length / sampleRate).toFixed(1)}s)`
  );
}

// 1. Main Birthday Song (lightweight 22.05 kHz WAV so it loads instantly after deployment)
const TOTAL_BEATS = 31.0;
const TOTAL_SAMPLES = Math.floor(TOTAL_BEATS * BEAT * SAMPLE_RATE);
const left = new Float64Array(TOTAL_SAMPLES);
const right = new Float64Array(TOTAL_SAMPLES);

for (const [midi, startBeat, durBeats, vel] of MELODY) {
  const freq = midiToHz(midi);
  const startSample = Math.floor(startBeat * BEAT * SAMPLE_RATE);
  const noteLen = durBeats * BEAT + 1.4;
  const endSample = Math.min(TOTAL_SAMPLES, startSample + Math.floor(noteLen * SAMPLE_RATE));
  const pan = 0.5 + ((midi - 66) / 24) * 0.25;
  const gainL = Math.cos((pan * Math.PI) / 2);
  const gainR = Math.sin((pan * Math.PI) / 2);

  for (let i = startSample; i < endSample; i++) {
    const t = (i - startSample) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.012);
    const decay = Math.exp(-t * 2.1);
    const tail =
      i - startSample > durBeats * BEAT * SAMPLE_RATE
        ? Math.exp(-(t - durBeats * BEAT) * 3.5)
        : 1;
    const env = attack * decay * tail * vel * 0.36;
    const s1 = Math.sin(2 * Math.PI * freq * t);
    const s2 = 0.28 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 3.2);
    const s3 = 0.08 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 6.0);
    const sample = (s1 + s2 + s3) * env;
    left[i] += sample * gainL;
    right[i] += sample * gainR;
  }
}

for (const [notes, startBeat, durBeats, vel] of CHORDS) {
  const startSample = Math.floor(startBeat * BEAT * SAMPLE_RATE);
  const durSec = durBeats * BEAT;
  const endSample = Math.min(TOTAL_SAMPLES, startSample + Math.floor((durSec + 1.2) * SAMPLE_RATE));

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

const delaySamplesL = Math.floor(0.19 * SAMPLE_RATE);
const delaySamplesR = Math.floor(0.26 * SAMPLE_RATE);
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  if (i >= delaySamplesL) left[i] += right[i - delaySamplesL] * 0.22;
  if (i >= delaySamplesR) right[i] += left[i - delaySamplesR] * 0.2;
}

const fadeSamples = Math.floor(0.12 * SAMPLE_RATE);
for (let i = 0; i < fadeSamples; i++) {
  const g = i / fadeSamples;
  left[i] *= g;
  right[i] *= g;
  left[TOTAL_SAMPLES - 1 - i] *= g;
  right[TOTAL_SAMPLES - 1 - i] *= g;
}

writeStereoWav(
  path.join(process.cwd(), "public", "audio", "birthday-bliss.wav"),
  SAMPLE_RATE,
  left,
  right
);

// 2. Sample Warm Harp/Chime Prelude for Hard-Coded Voice Note Slot
const CHIME_SECONDS = 8.0;
const CHIME_SAMPLES = Math.floor(CHIME_SECONDS * SAMPLE_RATE);
const chimeL = new Float64Array(CHIME_SAMPLES);
const chimeR = new Float64Array(CHIME_SAMPLES);
const ARPEGGIO: Array<[number, number]> = [
  [60, 0.1],
  [64, 0.45],
  [67, 0.8],
  [72, 1.15],
  [76, 1.6],
  [72, 2.2],
  [69, 2.8],
  [65, 3.4],
  [69, 3.9],
  [72, 4.4],
  [77, 5.0],
  [76, 5.7],
];

for (const [midi, startSec] of ARPEGGIO) {
  const freq = midiToHz(midi);
  const start = Math.floor(startSec * SAMPLE_RATE);
  const end = Math.min(CHIME_SAMPLES, start + Math.floor(2.6 * SAMPLE_RATE));
  for (let i = start; i < end; i++) {
    const t = (i - start) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.015) * Math.exp(-t * 1.65) * 0.4;
    const s =
      Math.sin(2 * Math.PI * freq * t) +
      0.25 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 3.0);
    chimeL[i] += s * env * 0.72;
    chimeR[i] += s * env * 0.68;
  }
}

writeStereoWav(
  path.join(process.cwd(), "public", "audio", "voice-notes", "heartfelt-prelude.wav"),
  SAMPLE_RATE,
  chimeL,
  chimeR
);
