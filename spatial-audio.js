/**
 * Procedural Spatial Web Audio Soundscape (Zero external audio files, 100% CSP-safe)
 * Muted by default until visitor toggles Audio ON.
 *
 * Features:
 *  - Warm stereo-panned harmonic cosmic drone (sub-bass + airy fifth + shimmering octave)
 *  - Dynamic low-pass filter sweep that submerges smoothly underwater when crossing Act III -> IV (The Abyss)
 *  - Stereo spatial panning responding to cursor X position
 *  - Smooth pitch & filter dilation when holding pointer (Slow-Time 0.15x)
 *  - Ethereal resonant shimmer pulse on Supernova / Surface Crossing / Cyber-Cat Flip
 */

export function createSpatialAudio() {
  let ctx = null;
  let masterGain = null;
  let filter = null;
  let panner = null;
  let oscs = [];
  let enabled = false;
  let lastCrossTrigger = 0;

  function ensureContext() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.Q.value = 1.8;

    panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) {
      filter.connect(panner);
      panner.connect(masterGain);
    } else {
      filter.connect(masterGain);
    }
    masterGain.connect(ctx.destination);

    // Three softly detuned harmonic oscillators (D2, A2, F#3 cosmic-oceanic chord)
    const freqs = [
      { f: 73.42, type: 'sine', g: 0.28 },
      { f: 110.0, type: 'triangle', g: 0.14 },
      { f: 146.83, type: 'sine', g: 0.1 },
      { f: 220.4, type: 'sine', g: 0.05 },
    ];
    oscs = freqs.map(({ f, type, g }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      gain.gain.value = g;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      return { osc, baseFreq: f };
    });

    return true;
  }

  function setEnabled(next) {
    if (next) {
      if (!ensureContext()) return false;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      enabled = true;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.16, now, 0.35);
    } else {
      enabled = false;
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
      }
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function triggerPulse(kind = 'chime') {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = kind === 'splash' ? 'triangle' : 'sine';
    const startF = kind === 'splash' ? 240 : kind === 'supernova' ? 160 : 520;
    const endF = kind === 'splash' ? 72 : kind === 'supernova' ? 52 : 340;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.9);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    osc.stop(now + 1.15);
  }

  function update({ progress, slowMo, ptrX, gravity }) {
    if (!enabled || !ctx || !filter) return;
    const now = ctx.currentTime;

    // Deep atmospheric low-pass resonance inside Act IV (Orbital Shipyard Sanctum)
    const inSanctum = progress > 0.54 && progress < 0.84;
    const targetCutoff = inSanctum
      ? 260 + (1 - slowMo) * 180
      : 440 + (1 - slowMo) * 440 + gravity * 110;
    filter.frequency.setTargetAtTime(targetCutoff, now, 0.14);

    // Subtle spatial stereo pan following cursor X
    if (panner) {
      panner.pan.setTargetAtTime(Math.max(-0.65, Math.min(0.65, ptrX * 1.1)), now, 0.12);
    }

    // Slow-motion time dilation pitch drop (HOLD TO SLOW)
    const pitchRatio = (1 - slowMo * 0.26) * (0.94 + gravity * 0.06);
    for (const o of oscs) {
      o.osc.frequency.setTargetAtTime(o.baseFreq * pitchRatio, now, 0.16);
    }

    // Act III Singularity Veil breach whoosh right around p = 0.50
    if (Math.abs(progress - 0.5) < 0.018 && performance.now() - lastCrossTrigger > 2200) {
      lastCrossTrigger = performance.now();
      triggerPulse('splash');
    }
  }

  function dispose() {
    if (!ctx) return;
    try {
      oscs.forEach(o => o.osc.stop());
      ctx.close();
    } catch {}
    ctx = null;
    enabled = false;
  }

  return {
    toggle,
    setEnabled,
    isEnabled: () => enabled,
    triggerPulse,
    update,
    dispose,
  };
}
