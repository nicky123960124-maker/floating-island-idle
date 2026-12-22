import { AUDIO_KEY } from './data'

export interface AudioSettings {
  bgm: number
  sfx: number
  bgmMute: boolean
  sfxMute: boolean
}

const DEFAULTS: AudioSettings = { bgm: 0.35, sfx: 0.45, bgmMute: false, sfxMute: false }

let ctx: AudioContext | null = null
let masterBgm: GainNode | null = null
let masterSfx: GainNode | null = null
let bgmTimer = 0
let started = false
let settings: AudioSettings = loadAudioSettings()

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(AUDIO_KEY)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<AudioSettings>
    return {
      bgm: clamp01(parsed.bgm ?? DEFAULTS.bgm),
      sfx: clamp01(parsed.sfx ?? DEFAULTS.sfx),
      bgmMute: Boolean(parsed.bgmMute),
      sfxMute: Boolean(parsed.sfxMute),
    }
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveAudioSettings(next: AudioSettings): void {
  settings = { ...next }
  try {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(settings))
  } catch {
    // ignore
  }
  applyGains()
}

export function getAudioSettings(): AudioSettings {
  return { ...settings }
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n))
}

function applyGains(): void {
  if (masterBgm) masterBgm.gain.value = settings.bgmMute ? 0 : settings.bgm * 0.22
  if (masterSfx) masterSfx.gain.value = settings.sfxMute ? 0 : settings.sfx * 0.35
}

export async function unlockAudio(): Promise<void> {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    masterBgm = ctx.createGain()
    masterSfx = ctx.createGain()
    masterBgm.connect(ctx.destination)
    masterSfx.connect(ctx.destination)
    applyGains()
  }
  if (ctx.state === 'suspended') await ctx.resume()
  if (!started) {
    started = true
    startBgm()
  }
}

function tone(
  dest: GainNode,
  freq: number,
  dur: number,
  type: OscillatorType,
  gain: number,
  when = 0,
): void {
  if (!ctx) return
  const t0 = ctx.currentTime + when
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g)
  g.connect(dest)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

const MELODY = [392, 440, 494, 587, 494, 440, 392, 330, 349, 392, 440, 392, 349, 330, 294, 330]
const BASS = [196, 196, 220, 196, 175, 196, 220, 165]

function startBgm(): void {
  if (!ctx || !masterBgm) return
  let step = 0
  const tick = () => {
    if (!ctx || !masterBgm) return
    const note = MELODY[step % MELODY.length]
    tone(masterBgm, note, 0.42, 'triangle', 0.18)
    if (step % 2 === 0) tone(masterBgm, BASS[(step / 2) % BASS.length], 0.7, 'sine', 0.12)
    if (step % 4 === 0) tone(masterBgm, note * 1.5, 0.28, 'sine', 0.06)
    step += 1
    bgmTimer = window.setTimeout(tick, 380)
  }
  tick()
}

export function playSfx(kind: 'tap' | 'coin' | 'upgrade' | 'hit' | 'level' | 'chime'): void {
  if (!ctx || !masterSfx || settings.sfxMute) return
  if (kind === 'tap') tone(masterSfx, 620, 0.06, 'square', 0.08)
  if (kind === 'coin') {
    tone(masterSfx, 880, 0.08, 'triangle', 0.12)
    tone(masterSfx, 1174, 0.12, 'triangle', 0.1, 0.06)
  }
  if (kind === 'upgrade') {
    tone(masterSfx, 523, 0.1, 'sine', 0.1)
    tone(masterSfx, 659, 0.12, 'sine', 0.1, 0.08)
    tone(masterSfx, 784, 0.16, 'sine', 0.1, 0.16)
  }
  if (kind === 'hit') tone(masterSfx, 180, 0.07, 'square', 0.08)
  if (kind === 'level') {
    tone(masterSfx, 523, 0.1, 'triangle', 0.12)
    tone(masterSfx, 659, 0.1, 'triangle', 0.12, 0.09)
    tone(masterSfx, 784, 0.12, 'triangle', 0.12, 0.18)
    tone(masterSfx, 1046, 0.2, 'triangle', 0.12, 0.28)
  }
  if (kind === 'chime') {
    tone(masterSfx, 988, 0.12, 'sine', 0.12)
    tone(masterSfx, 1318, 0.16, 'sine', 0.1, 0.08)
    tone(masterSfx, 1568, 0.22, 'triangle', 0.08, 0.16)
  }
}

export function stopBgm(): void {
  if (bgmTimer) window.clearTimeout(bgmTimer)
}
