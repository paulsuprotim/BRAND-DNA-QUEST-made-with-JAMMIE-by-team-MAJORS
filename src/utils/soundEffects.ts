const SOUND_ENABLED_KEY = 'brand-dna-quest-sound-enabled';

let audioCtx: AudioContext | null = null;
// Sound toggle MUST be off by default until user opts in.
let cachedMuted: boolean | null = null;

function readInitialMuted(): boolean {
  if (cachedMuted !== null) return cachedMuted;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const enabled = window.localStorage.getItem(SOUND_ENABLED_KEY) === 'true';
      cachedMuted = !enabled;
      return cachedMuted;
    }
  } catch {
    // Ignore storage access errors
  }
  cachedMuted = true;
  return true;
}

export function isSoundMuted(): boolean {
  return readInitialMuted();
}

export function setSoundMuted(muted: boolean): void {
  cachedMuted = muted;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SOUND_ENABLED_KEY, String(!muted));
    }
  } catch {
    // Ignore storage access errors
  }
}

export function toggleSoundMuted(): boolean {
  const nextMuted = !isSoundMuted();
  setSoundMuted(nextMuted);
  if (!nextMuted) {
    playActionClickSound();
  }
  return nextMuted;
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

export function playOptionSelectSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    startFreq: 480,
    endFreq: 680,
    duration: 0.075,
    gain: 0.05,
    type: 'triangle',
  });
}

export function playSparkCollectSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    startFreq: 659.25,
    endFreq: 987.77,
    duration: 0.14,
    gain: 0.055,
    type: 'triangle',
  });
  scheduleTone(ctx, {
    startFreq: 1318.5,
    duration: 0.16,
    delay: 0.05,
    gain: 0.03,
    type: 'sine',
  });
}

export function playTransitionSound(direction: 'forward' | 'back' = 'forward'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (direction === 'forward') {
    scheduleTone(ctx, {
      startFreq: 523.25,
      duration: 0.08,
      gain: 0.035,
      type: 'sine',
    });
    scheduleTone(ctx, {
      startFreq: 659.25,
      duration: 0.1,
      delay: 0.04,
      gain: 0.04,
      type: 'triangle',
    });
  } else {
    scheduleTone(ctx, {
      startFreq: 587.33,
      duration: 0.08,
      gain: 0.03,
      type: 'sine',
    });
    scheduleTone(ctx, {
      startFreq: 440,
      duration: 0.09,
      delay: 0.04,
      gain: 0.032,
      type: 'triangle',
    });
  }
}

export function playRevealSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, index) => {
    scheduleTone(ctx, {
      startFreq: freq,
      duration: 0.24,
      delay: index * 0.06,
      gain: 0.045 - index * 0.005,
      type: index % 2 === 0 ? 'triangle' : 'sine',
    });
  });
}

export function playActionClickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  scheduleTone(ctx, {
    startFreq: 660,
    endFreq: 520,
    duration: 0.045,
    gain: 0.028,
    type: 'sine',
  });
}
