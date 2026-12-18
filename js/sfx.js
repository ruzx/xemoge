// Короткие звуки без файлов (WebAudio). Выключаются в настройках.
import { getSettings } from './core/storage.js';
let ctx = null;
const tone = (f, t0, d, type = 'sine', v = 0.06) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, ctx.currentTime + t0); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + d); o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + d); };
export function sfx(kind) {
  if (!getSettings().sound) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (kind === 'ok') { tone(660, 0, 0.12); tone(990, 0.08, 0.18); }
    else if (kind === 'tick') tone(880, 0, 0.08);
    else if (kind === 'level') { tone(523, 0, 0.15); tone(659, 0.1, 0.15); tone(784, 0.2, 0.25); tone(1047, 0.32, 0.3); }
    else if (kind === 'bad') tone(300, 0, 0.15, 'triangle', 0.04);
  } catch { /* без звука */ }
}
