import type { ShutterSoundStyle } from '../types/studio';

let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function withRunningAudioContext(fn: (ctx: AudioContext) => void): void {
  if (typeof window === 'undefined') return;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  const ctx = audioCtx;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => fn(ctx))
      .catch(() => {});
  } else {
    fn(ctx);
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function triggerNoiseSnap(
  ctx: AudioContext,
  startTime: number,
  centerFreq: number,
  q: number,
  duration: number,
  peakGain: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, startTime);
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(startTime);
  src.stop(startTime + duration + 0.01);
}

function triggerBodyThump(
  ctx: AudioContext,
  startTime: number,
  fromHz: number,
  toHz: number,
  duration: number,
  peakGain: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(fromHz, startTime);
  osc.frequency.exponentialRampToValueAtTime(toHz, startTime + duration);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

function triggerCrystalNote(
  ctx: AudioContext,
  startTime: number,
  freq: number,
  duration: number,
  peakGain: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

export function playRetroShutterSound(style: ShutterSoundStyle = 'aero-chime'): void {
  try {
    withRunningAudioContext((ctx) => {
      const now = ctx.currentTime + 0.005;

      if (style === 'cybershot-04') {
        // Tactile micro-click + iconic crisp 2004 pocket digital confirm chime
        triggerNoiseSnap(ctx, now, 3200, 2.0, 0.025, 0.22);
        triggerBodyThump(ctx, now, 220, 75, 0.032, 0.14);
        triggerNoiseSnap(ctx, now + 0.055, 3900, 2.4, 0.022, 0.16);
        triggerCrystalNote(ctx, now + 0.085, 1318.51, 0.09, 0.09); // E6
        triggerCrystalNote(ctx, now + 0.135, 1760.0, 0.18, 0.08); // A6
        return;
      }

      // Stage 1: Mechanical shutter blade open ("ka-")
      triggerBodyThump(ctx, now, 185, 52, 0.044, 0.24);
      triggerNoiseSnap(ctx, now, 2500, 1.5, 0.038, 0.32);

      // Stage 2: Shutter curtain close ("-chk!") ~68ms later
      const stage2 = now + 0.068;
      triggerBodyThump(ctx, stage2, 240, 82, 0.03, 0.18);
      triggerNoiseSnap(ctx, stage2, 3550, 1.8, 0.032, 0.28);

      if (style === 'aero-chime') {
        // Subtle glossy Frutiger Aero waterdrop crystal confirm shimmer
        const chimeStart = now + 0.125;
        triggerCrystalNote(ctx, chimeStart, 1174.66, 0.14, 0.055); // D6
        triggerCrystalNote(ctx, chimeStart + 0.045, 1760.0, 0.24, 0.05); // A6
      }
    });
  } catch {
    // Ignore audio context errors in restricted environments
  }
}

export function playStickerRemoveSound(): void {
  try {
    withRunningAudioContext((ctx) => {
      const now = ctx.currentTime + 0.004;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.075);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);

      triggerNoiseSnap(ctx, now, 2200, 2.2, 0.02, 0.08);
    });
  } catch {
    // Ignore audio context errors
  }
}

export function playCountdownBeep(final = false): void {
  try {
    withRunningAudioContext((ctx) => {
      const now = ctx.currentTime + 0.004;
      if (final) {
        triggerCrystalNote(ctx, now, 1318.51, 0.16, 0.09);
        triggerCrystalNote(ctx, now + 0.04, 1975.53, 0.2, 0.06);
      } else {
        triggerCrystalNote(ctx, now, 987.77, 0.09, 0.075);
      }
    });
  } catch {
    // Ignore audio context errors
  }
}
