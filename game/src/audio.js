// EMBERFALL — all sound is synthesized with WebAudio oscillators, no audio
// files. Each effect is a short envelope so a catch, a near miss, a hurt and
// a wave clear each have their own voice.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const startAt = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), startAt + duration);
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    // A rising blip, pitched higher as the combo grows.
    playCatch(combo) {
      const base = 520 + Math.min(combo, 8) * 55;
      tone(base, base * 1.6, 0.12, 'sine', 0.22);
    },
    playGolden() {
      tone(880, 1760, 0.22, 'triangle', 0.25);
      tone(1320, 2640, 0.22, 'sine', 0.15, 0.06);
    },
    // A bright shimmer for a near miss: risk paid off.
    playNearMiss() {
      tone(1500, 900, 0.16, 'triangle', 0.16);
      tone(2000, 1400, 0.14, 'sine', 0.1, 0.04);
    },
    // A low thud for taking a hit.
    playHurt() {
      tone(220, 55, 0.3, 'sawtooth', 0.28);
      tone(110, 40, 0.32, 'square', 0.14, 0.02);
    },
    // A short three-note fanfare for clearing a wave.
    playWaveClear() {
      tone(523, 523, 0.12, 'triangle', 0.2);
      tone(659, 659, 0.12, 'triangle', 0.2, 0.1);
      tone(784, 1046, 0.22, 'triangle', 0.22, 0.2);
    },
    playGameOver() {
      tone(392, 392, 0.2, 'triangle', 0.2);
      tone(311, 311, 0.2, 'triangle', 0.2, 0.18);
      tone(233, 155, 0.45, 'triangle', 0.22, 0.36);
    },
    playStart() {
      tone(440, 660, 0.14, 'triangle', 0.2);
      tone(660, 880, 0.18, 'triangle', 0.2, 0.1);
    },
  };
}
