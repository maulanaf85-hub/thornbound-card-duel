// THORNBOUND sound: tiny WebAudio synth, no audio files, M toggles mute.
let audioCtx = null; let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur = 0.12, type = 'triangle', gain = 0.06, when = 0) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(); const amp = audioCtx.createGain();
    const start = audioCtx.currentTime + when;
    osc.type = type; osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(start); osc.stop(start + dur);
  } catch (err) { /* audio is decoration; never break the duel */ }
}
export function sfx(name) {
  if (name === 'play') { tone(392, 0.1); tone(587, 0.14, 'triangle', 0.06, 0.06); }
  else if (name === 'attack') { tone(180, 0.16, 'sawtooth', 0.05); tone(90, 0.2, 'square', 0.04, 0.05); }
  else if (name === 'spell') { tone(880, 0.2, 'sine', 0.06); tone(1174, 0.24, 'sine', 0.05, 0.08); }
  else if (name === 'hurt') tone(140, 0.22, 'sawtooth', 0.07);
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, i * 0.13));
  else if (name === 'loss') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.07, i * 0.16));
  else if (name === 'select') tone(660, 0.06, 'sine', 0.04);
  else if (name === 'turn') tone(494, 0.1, 'sine', 0.05);
}
