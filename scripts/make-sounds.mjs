#!/usr/bin/env node
/**
 * Synthesizes clean, Apple-style UI sound effects into public/sounds/:
 *   - click.wav  : crisp, short tap transient
 *   - pop.wav    : soft rounded bubble pop
 *   - whoosh.wav : airy screen-transition sweep
 *
 * Pure Node.js, zero dependencies. Deterministic output.
 * Usage: node scripts/make-sounds.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'public', 'sounds')
const SAMPLE_RATE = 44100
const TWO_PI = Math.PI * 2

function mulberry32(seed) {
  let a = seed >>> 0
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function normalize(samples, peak = 0.85) {
  let max = 0
  for (const s of samples) {
    const v = Math.abs(s)
    if (v > max) max = v
  }
  if (max === 0) return samples
  const gain = peak / max
  return samples.map((s) => s * gain)
}

function fadeEdges(samples, fadeInSamples, fadeOutSamples) {
  const out = samples.slice()
  const n = out.length
  for (let i = 0; i < fadeInSamples && i < n; i++) {
    out[i] *= i / fadeInSamples
  }
  for (let i = 0; i < fadeOutSamples && i < n; i++) {
    out[n - 1 - i] *= i / fadeOutSamples
  }
  return out
}

function writeWav(filePath, samples, sampleRate = SAMPLE_RATE) {
  const numSamples = samples.length
  const bytesPerSample = 2
  const dataSize = numSamples * bytesPerSample
  const buffer = Buffer.alloc(44 + dataSize)

  buffer.write('RIFF', 0, 'ascii')
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8, 'ascii')
  buffer.write('fmt ', 12, 'ascii')
  buffer.writeUInt32LE(16, 16) // PCM fmt chunk size
  buffer.writeUInt16LE(1, 20) // PCM format
  buffer.writeUInt16LE(1, 22) // mono
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28)
  buffer.writeUInt16LE(bytesPerSample, 32)
  buffer.writeUInt16LE(16, 34) // bit depth
  buffer.write('data', 36, 'ascii')
  buffer.writeUInt32LE(dataSize, 40)

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]))
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2)
  }
  writeFileSync(filePath, buffer)
  return buffer.length
}

/** Crisp Apple-style tap: bright transient + quick pitch-dropping tick. */
function makeClick() {
  const duration = 0.085
  const n = Math.floor(SAMPLE_RATE * duration)
  const rand = mulberry32(1101)
  const samples = new Array(n)
  let phase = 0
  let phase2 = 0

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE
    const freq = 1750 + 2300 * Math.exp(-t * 95)
    phase += (TWO_PI * freq) / SAMPLE_RATE
    phase2 += (TWO_PI * freq * 1.53) / SAMPLE_RATE

    const bodyEnv = Math.exp(-t * 78)
    const noiseEnv = Math.exp(-t * 520)
    const noise = (rand() * 2 - 1) * noiseEnv * 0.22
    const tone = (Math.sin(phase) * 0.62 + Math.sin(phase2) * 0.22) * bodyEnv

    samples[i] = tone + noise
  }

  return fadeEdges(normalize(samples, 0.82), 24, 260)
}

/** Soft bubble pop: rounded sine sweep up with gentle harmonic and decay. */
function makePop() {
  const duration = 0.24
  const n = Math.floor(SAMPLE_RATE * duration)
  const samples = new Array(n)
  let phase = 0

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE
    // 310 Hz -> ~980 Hz quickly, then settles
    const freq = 980 - 670 * Math.exp(-t * 58)
    phase += (TWO_PI * freq) / SAMPLE_RATE

    const attack = Math.min(1, t / 0.004)
    const env = attack * Math.exp(-t * 15.5)
    const tone = Math.sin(phase) + 0.26 * Math.sin(phase * 2) + 0.08 * Math.sin(phase * 3)
    const sub = Math.sin(phase * 0.5) * 0.12

    samples[i] = (tone * 0.82 + sub) * env
  }

  return fadeEdges(normalize(samples, 0.86), 12, 900)
}

/** Airy transition whoosh: swept band-limited noise + faint tonal lift. */
function makeWhoosh() {
  const duration = 0.8
  const n = Math.floor(SAMPLE_RATE * duration)
  const rand = mulberry32(4207)
  const samples = new Array(n)
  let lp = 0
  let lp2 = 0
  let phase = 0

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE
    const p = t / duration

    const white = rand() * 2 - 1

    // Cutoff rises to ~5 kHz mid-sweep, then falls back down
    const sweep = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, p))), 1.4)
    const cutoff = 520 + 4600 * sweep
    const a = Math.exp((-TWO_PI * cutoff) / SAMPLE_RATE)

    lp = (1 - a) * white + a * lp
    lp2 = (1 - a) * lp + a * lp2
    // Band-limited: subtract low rumble, keep airy hiss
    const airy = lp - lp2 * 0.78

    const freq = 260 + 620 * p
    phase += (TWO_PI * freq) / SAMPLE_RATE
    const tone = Math.sin(phase) * 0.035 * sweep

    const env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, p))), 1.6)
    samples[i] = airy * env * 1.5 + tone
  }

  return fadeEdges(normalize(samples, 0.78), 420, 1400)
}

mkdirSync(OUT_DIR, { recursive: true })

const sounds = [
  ['click.wav', makeClick],
  ['pop.wav', makePop],
  ['whoosh.wav', makeWhoosh],
]

for (const [name, make] of sounds) {
  const filePath = join(OUT_DIR, name)
  const samples = make()
  const bytes = writeWav(filePath, samples)
  console.log(`Wrote public/sounds/${name} (${(bytes / 1024).toFixed(1)} KB, ${(samples.length / SAMPLE_RATE).toFixed(2)}s)`)
}
