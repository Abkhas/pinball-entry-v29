// One distinct synth voice per scored event — different pitch and timbre for
// bumper, ramp, lock, bank, jackpot, flipper, drain, skill, mystery, wizard.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function arpeggio(notes, dur, type, gain) {
  notes.forEach((f, i) => {
    setTimeout(() => tone(f, dur, type, gain), i * 70);
  });
}

export const VOICES = {
  flipper: () => tone(180, 0.05, 'square', 0.12),
  bumper: () => tone(220, 0.09, 'square', 0.2, 330),
  sling: () => tone(330, 0.06, 'triangle', 0.16),
  target: () => tone(520, 0.08, 'triangle', 0.18, 780),
  rollover: () => tone(660, 0.07, 'sine', 0.15),
  ramp: () => tone(300, 0.22, 'sine', 0.2, 900),
  orbit: () => tone(440, 0.3, 'sine', 0.18, 1320),
  lock: () => arpeggio([523, 659], 0.12, 'triangle', 0.2),
  bank: () => arpeggio([880, 1174, 1568], 0.1, 'sine', 0.18),
  jackpot: () => arpeggio([523, 659, 784, 1046, 1318], 0.16, 'square', 0.16),
  skill: () => tone(1568, 0.18, 'sine', 0.2, 2093),
  mystery: () => arpeggio([392, 466, 554], 0.14, 'triangle', 0.16),
  wizard: () => arpeggio([262, 330, 392, 523, 659, 784], 0.14, 'sine', 0.16),
  drain: () => tone(220, 0.4, 'sawtooth', 0.14, 55),
  saved: () => arpeggio([784, 1046], 0.12, 'sine', 0.18),
  tilt: () => tone(110, 0.3, 'sawtooth', 0.2, 82),
};

export function playVoice(name) {
  const v = VOICES[name];
  if (v) v();
}
