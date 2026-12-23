export type ChimeKind = 'correct' | 'incorrect' | 'complete';

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedContext) {
      sharedContext = new AudioCtx();
    }
    if (sharedContext.state === 'suspended') {
      void sharedContext.resume();
    }
    return sharedContext;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscillatorType,
): void {
  const start = ctx.currentTime + startOffset;
  const end = start + duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  // Soft envelope to prevent clicks/pops
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(end + 0.01);
}

export function playChime(kind: ChimeKind): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (kind === 'correct') {
      // Soft rising major third/fifth chime (C5 -> E5)
      scheduleTone(ctx, 523.25, 0, 0.16, 0.075, 'sine');
      scheduleTone(ctx, 659.25, 0.09, 0.24, 0.065, 'sine');
    } else if (kind === 'incorrect') {
      // Muted gentle low descending cue (D4 -> A3)
      scheduleTone(ctx, 293.66, 0, 0.14, 0.055, 'triangle');
      scheduleTone(ctx, 220.0, 0.08, 0.22, 0.045, 'triangle');
    } else {
      // Warm understated triad arpeggio (C5 -> E5 -> G5)
      scheduleTone(ctx, 523.25, 0, 0.22, 0.07, 'sine');
      scheduleTone(ctx, 659.25, 0.09, 0.26, 0.065, 'sine');
      scheduleTone(ctx, 783.99, 0.19, 0.4, 0.06, 'sine');
    }
  } catch {
    // Ignore audio synthesis failures gracefully.
  }
}
