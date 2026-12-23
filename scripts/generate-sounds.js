// Generates the reward sounds in assets/sounds as 16-bit mono WAV files.
// Run with: node scripts/generate-sounds.js
const fs = require('fs');
const path = require('path');

const RATE = 44100;

function note(freq, seconds, { decay = 5, gain = 0.5 } = {}) {
  const n = Math.floor(seconds * RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.exp(-decay * t) * Math.min(1, t / 0.005); // fast attack, exponential decay
    // fundamental + soft 2nd/3rd partials gives a bell-like chime
    const s =
      Math.sin(2 * Math.PI * freq * t) +
      0.35 * Math.sin(2 * Math.PI * freq * 2 * t) +
      0.15 * Math.sin(2 * Math.PI * freq * 3 * t);
    out[i] = (s / 1.5) * env * gain;
  }
  return out;
}

function mix(parts, totalSeconds) {
  const out = new Float32Array(Math.floor(totalSeconds * RATE));
  for (const { at, data } of parts) {
    const offset = Math.floor(at * RATE);
    for (let i = 0; i < data.length && offset + i < out.length; i++) out[offset + i] += data[i];
  }
  return out;
}

function writeWav(name, samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  const file = path.join(__dirname, '..', 'assets', 'sounds', name);
  fs.writeFileSync(file, buf);
  console.log('wrote', file, buf.length, 'bytes');
}

// Soft tick: progress on a multi-step habit.
writeWav('tick.wav', note(1318.5, 0.12, { decay: 30, gain: 0.45 }));

// Chime: habit completed (E6 then A6).
writeWav(
  'chime.wav',
  mix(
    [
      { at: 0, data: note(1318.5, 0.9, { decay: 5 }) },
      { at: 0.11, data: note(1760, 1.0, { decay: 4.5 }) },
    ],
    1.2,
  ),
);

// Fanfare: day / challenge completed (rising C major arpeggio into a held chord).
writeWav(
  'fanfare.wav',
  mix(
    [
      { at: 0.0, data: note(523.25, 0.6, { decay: 6, gain: 0.4 }) },
      { at: 0.12, data: note(659.25, 0.6, { decay: 6, gain: 0.4 }) },
      { at: 0.24, data: note(783.99, 0.6, { decay: 6, gain: 0.4 }) },
      { at: 0.36, data: note(1046.5, 1.6, { decay: 2.5, gain: 0.4 }) },
      { at: 0.36, data: note(659.25, 1.6, { decay: 2.5, gain: 0.3 }) },
      { at: 0.36, data: note(783.99, 1.6, { decay: 2.5, gain: 0.3 }) },
    ],
    2.2,
  ),
);
