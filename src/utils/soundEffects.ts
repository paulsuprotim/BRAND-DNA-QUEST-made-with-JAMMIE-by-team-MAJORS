const SOUND_MUTED_KEY = 'brand-dna-sound-muted';

let audioCtx: AudioContext | null = null;
let cachedMuted: boolean | null = null;

function readInitialMuted(): boolean {
  if (cachedMuted !== null) return cachedMuted;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      cachedMuted = window.localStorage.getItem(SOUND_MUTED_KEY) === 'true';
      return cachedMuted;
    }
  } catch {
    // Ignore storage access errors
  }
  cachedMuted = false;
  return false;
}

export function isSoundMuted(): boolean {
  return readInitialMuted();
}

export function setSoundMuted(muted: boolean): void {
  cachedMuted = muted;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SOUND_MUTED_KEY, String(muted));
    }
  } catch {
    // Ignore storage access errors
  }
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  if (!next) {
    playActionClickSound();
  }
  return next;
}

function getAudioContext(): AudioContext | null {
  if (isSoundMuted()) return null;
  if (typeof window === 'undefined') return null;

  const AudioContextCtor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) return null;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  options: {
    startFreq: number;
    endFreq?: number;
    duration: number;
    delay?: number;
    gain: number;
    type?: OscillatorType;
  }
) {
  const { startFreq, endFreq = startFreq, duration, delay = 0, gain, type = 'sine' } = options;
  const startTime = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
  }

  amp.gain.setValueAtTime(0.0001, startTime);
  amp.gain.exponentialRampToValueAtTime(gain, startTime + Math.min(0.015, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * Subtle tactile pop/marimba pluck for selecting a quiz option.
 */
export function playOptionSelectSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    startFreq: 460,
    endFreq: 640,
    duration: 0.075,
    gain: 0.055,
    type: 'triangle',
  });
  scheduleTone(ctx, {
    startFreq: 920,
    endFreq: 1120,
    duration: 0.05,
    delay: 0.01,
    gain: 0.02,
    type: 'sine',
  });
}

/**
 * Airy two-tone chime for screen/question transitions.
 */
export function playTransitionSound(direction: 'forward' | 'back' = 'forward'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (direction === 'forward') {
    scheduleTone(ctx, {
      startFreq: 523.25, // C5
      duration: 0.085,
      gain: 0.04,
      type: 'sine',
    });
    scheduleTone(ctx, {
      startFreq: 659.25, // E5
      duration: 0.11,
      delay: 0.045,
      gain: 0.045,
      type: 'triangle',
    });
  } else {
    scheduleTone(ctx, {
      startFreq: 587.33, // D5
      duration: 0.08,
      gain: 0.035,
      type: 'sine',
    });
    scheduleTone(ctx, {
      startFreq: 440, // A4
      duration: 0.1,
      delay: 0.04,
      gain: 0.038,
      type: 'triangle',
    });
  }
}

/**
 * Warm ascending chord when revealing the final Brand DNA result.
 */
export function playRevealSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, index) => {
    scheduleTone(ctx, {
      startFreq: freq,
      duration: 0.22,
      delay: index * 0.055,
      gain: 0.045 - index * 0.005,
      type: index % 2 === 0 ? 'triangle' : 'sine',
    });
  });
}

/**
 * Delicate micro-click for secondary UI controls (copy, download, preview tabs).
 */
export function playActionClickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    startFreq: 680,
    endFreq: 540,
    duration: 0.045,
    gain: 0.03,
    type: 'sine',
  });
}
