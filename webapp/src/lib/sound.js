let audioCtx = null;

function getCtx() {
  if (audioCtx) return audioCtx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  audioCtx = new Ctx();
  return audioCtx;
}

function beep(freq, duration, gainValue) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function playUiSound(kind, enabled) {
  if (!enabled) return;
  if (kind === "move") beep(420, 0.08, 0.04);
  if (kind === "capture") beep(220, 0.12, 0.05);
  if (kind === "check") beep(740, 0.14, 0.05);
  if (kind === "end") {
    beep(520, 0.12, 0.05);
    setTimeout(() => beep(660, 0.18, 0.05), 100);
  }
}
