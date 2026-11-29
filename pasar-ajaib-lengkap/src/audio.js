// Efek suara sintetis ringan: tidak membutuhkan unduhan atau aset audio eksternal.
let context = null;
let enabled = true;

export function setAudioEnabled(value) { enabled = Boolean(value); }
export function isAudioEnabled() { return enabled; }
export function unlockAudio() {
  if (typeof window === "undefined") return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try { context ||= new AudioContext(); if (context.state === "suspended") context.resume().catch(() => {}); }
  catch (error) { console.debug("Audio tidak dapat diaktifkan", error); }
}

export function playSound(kind = "click") {
  if (!enabled || typeof window === "undefined") return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    unlockAudio();
    const now = context.currentTime;
    const patterns = {
      click: [[520, 0, 0.055, "sine"]],
      success: [[660, 0, 0.09, "sine"], [880, 0.105, 0.12, "sine"]],
      join: [[440, 0, 0.08, "triangle"], [587, 0.09, 0.08, "triangle"], [784, 0.18, 0.14, "triangle"]],
      error: [[220, 0, 0.16, "sawtooth"]],
      start: [[392, 0, 0.1, "sine"], [523, 0.1, 0.1, "sine"], [659, 0.2, 0.18, "sine"]]
    };
    (patterns[kind] || patterns.click).forEach(([frequency, offset, duration, wave]) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.09, now + offset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(now + offset); oscillator.stop(now + offset + duration + 0.015);
    });
  } catch (error) {
    // Audio tidak boleh mengganggu alur utama permainan.
    console.debug("Audio tidak tersedia", error);
  }
}

export function disposeAudio() {
  if (context && context.state !== "closed") context.close().catch(() => {});
  context = null;
}
