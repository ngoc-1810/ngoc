// Âm thanh tự tổng hợp bằng WebAudio (khỏi tải file) và hiệu ứng dùng chung cho mọi trò.
import { cd, nhip } from "./tuy-chinh.mjs";
let ctx = null, ra = null;
function audio() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A();
    ra = ctx.createGain();
    const nen = ctx.createDynamicsCompressor(); // nhiều tiếng chồng nhau vẫn không vỡ
    ra.connect(nen).connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
// Tiếng gõ/xoạt: nhiễu trắng tắt dần qua bộ lọc. den: tần số lọc trượt tới.
function noise(a, at, len, freq, type, vol, den, q = 1) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
  src.buffer = buf;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (den) f.frequency.exponentialRampToValueAtTime(den, t + len);
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ra);
  src.start(t);
}
function tone(a, at, freq, len, vol = 0.18, wave = "triangle", den, qua = ra) {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = wave;
  o.frequency.setValueAtTime(freq, t);
  if (den) o.frequency.exponentialRampToValueAtTime(den, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(qua);
  o.start(t);
  o.stop(t + len);
}
const lech = (x, k = 0.08) => x * (1 + (Math.random() - 0.5) * 2 * k); // mỗi tiếng khác nhau một chút, khỏi nghe như máy
const go = (a, at, f, v) => { tone(a, at, lech(f), 0.09, 0.5 * v, "sine", f * 0.6); tone(a, at, lech(f * 2.7), 0.04, 0.16 * v, "sine"); noise(a, at, 0.025, 2400, "bandpass", 0.7 * v); };
const TIENG = {
  cham: (a, t, v) => noise(a, t, 0.02, 3200, "bandpass", 0.35 * v),
  nhac: (a, t, v) => noise(a, t, 0.05, 1500, "bandpass", 0.3 * v),
  move: (a, t, v) => go(a, t, 235, v),
  capture: (a, t, v) => { go(a, t, 165, 1.3 * v); go(a, t + 0.06, 290, 0.7 * v); },
  check: (a, t, v) => { tone(a, t, 740, 0.22, 0.16 * v); tone(a, t + 0.12, 988, 0.35, 0.16 * v); },
  sai: (a, t, v) => tone(a, t, 150, 0.14, 0.2 * v, "square", 110),
  card: (a, t, v) => { noise(a, t, 0.11, 3800, "bandpass", 0.55 * v, 1200, 0.8); noise(a, t + 0.09, 0.03, 900, "lowpass", 0.6 * v); },
  dice: (a, t, v) => { tone(a, t, lech(420, 0.2), 0.05, 0.3 * v, "sine", 240); noise(a, t, 0.03, lech(2600, 0.3), "bandpass", 0.8 * v); },
  soi: (a, t, v) => { tone(a, t, lech(1650, 0.18), 0.035, 0.13 * v, "sine"); noise(a, t, 0.018, lech(3600, 0.2), "bandpass", 0.6 * v, 0, 3); },
  vo: (a, t, v) => { for (const [d, k] of [[0, 1], [0.07, 0.65]]) { tone(a, t + d, lech(520, 0.06), 0.045, 0.28 * k * v, "sine", 300); noise(a, t + d, 0.03, 1300, "bandpass", 0.7 * k * v, 0, 2); } },
  hi: (a, t, v) => { for (let i = 0; i < 9; i++) tone(a, t + i * 0.055, 1150 - i * 70 + (i % 2) * 130, 0.075, 0.07 * v, "sawtooth"); },
  buoc: (a, t, v) => tone(a, t, lech(620, 0.05), 0.05, 0.14 * v, "sine", 420),
  money: (a, t, v) => { for (const [d, f] of [[0, 2093], [0.06, 2637], [0.12, 3136]]) { tone(a, t + d, f, 0.28, 0.07 * v, "sine"); tone(a, t + d, f * 2.4, 0.09, 0.03 * v, "sine"); } },
  tra: (a, t, v) => { for (let i = 0; i < 4; i++) noise(a, t + i * 0.055, 0.05, 2600, "bandpass", 0.35 * v, 1500); tone(a, t + 0.2, 330, 0.2, 0.1 * v, "sine", 220); },
  xay: (a, t, v) => { for (let i = 0; i < 3; i++) go(a, t + i * 0.13, 340, 0.8 * v); },
  tu: (a, t, v) => { for (let i = 0; i < 5; i++) tone(a, t + i * 0.012, 300 + i * 233, 0.5, 0.05 * v, "square"); noise(a, t, 0.2, 900, "bandpass", 0.8 * v); },
  win: (a, t, v) => { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(a, t + i * 0.1, f, 0.5, 0.16 * v); tone(a, t + i * 0.1, f / 2, 0.4, 0.08 * v, "sine"); }); },
  lose: (a, t, v) => [392, 330, 262, 196].forEach((f, i) => tone(a, t + i * 0.17, f, 0.5, 0.14 * v, "sine")),
};
// at: phát sau bao nhiêu giây; v: to nhỏ.
export function sound(kind, at = 0, v = 1) {
  if (!cd.am) return;
  const a = audio();
  if (!a) return;
  ra.gain.value = cd.am / 100;
  TIENG[kind](a, at, v);
}
export function confetti() {
  if (!cd.hieuUng || !nhip()) return;
  const colors = ["#f3c64b", "#e0262b", "#1f9a52", "#45b4e6", "#d4198a", "#fff"];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement("i");
    p.style.cssText = `position:fixed;z-index:50;top:-14px;left:${Math.random() * 100}vw;width:${6 + Math.random() * 5}px;height:${8 + Math.random() * 7}px;pointer-events:none;background:${colors[i % 6]};border-radius:${i % 4 ? 2 : 9}px`;
    document.body.append(p);
    const x = (Math.random() - 0.5) * 260, r = Math.random() * 900;
    p.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${x}px,105vh) rotate3d(1,.6,.3,${r}deg)` }],
      { duration: 1800 + Math.random() * 1700, delay: Math.random() * 600, easing: "cubic-bezier(.2,.6,.4,1)" }).onfinish = () => p.remove();
  }
}
export function shake(el, size = 6, tre = 0) {
  setTimeout(() => cd.rung && navigator.vibrate?.(size > 6 ? [60, 40, 60] : 35), tre);
  if (!cd.hieuUng || !nhip() || !el?.animate) return;
  el.animate([0, -size, size, -size / 2, size / 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380, delay: tre });
}
// Dòng chữ to hiện giữa bàn rồi tan: "Chiếu tướng!", "Đá ngựa!"…
export function bao(khung, chu, tre = 0) {
  if (!nhip()) return;
  const e = document.createElement("div");
  e.className = "bao";
  e.setAttribute("aria-hidden", "true");
  e.textContent = chu;
  khung.append(e);
  e.animate([{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.12, offset: 0.16 }, { opacity: 1, scale: 1, offset: 0.25 }, { opacity: 1, scale: 1, offset: 0.75 }, { opacity: 0, scale: 1.1 }],
    { duration: 1250, delay: tre, fill: "both", easing: "ease-out" }).onfinish = () => e.remove();
}
// Chữ số bay lên khỏi một phần tử: +200, −50…
export function bayChu(el, chu, lop, tre = 0) {
  const r = el.getBoundingClientRect(), e = document.createElement("b");
  e.className = "bay-chu " + lop;
  e.textContent = chu;
  e.style.left = r.x + r.width / 2 + "px";
  e.style.top = r.y + r.height / 2 + "px";
  document.body.append(e);
  e.animate([{ opacity: 0, transform: "translate(-50%,-20%) scale(.6)" }, { opacity: 1, transform: "translate(-50%,-90%) scale(1.15)", offset: 0.2 }, { opacity: 1, transform: "translate(-50%,-150%)", offset: 0.7 }, { opacity: 0, transform: "translate(-50%,-220%)" }],
    { duration: 1300, delay: tre, fill: "both" }).onfinish = () => e.remove();
}
// Nhạc nền tự sinh: vòng hợp âm I–vi–IV–V, rải nốt ngũ cung nhẹ. Mặc định tắt.
let beat = 0, loop = null, nextAt = 0, loa = null;
const CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
function scheduleMusic() {
  const a = audio();
  if (!a || document.hidden) { nextAt = 0; return; }
  if (!loa) { loa = a.createGain(); loa.connect(a.destination); }
  loa.gain.value = cd.nhac / 50;
  nextAt = Math.max(nextAt, a.currentTime + 0.05);
  while (nextAt < a.currentTime + 0.6) {
    const at = nextAt - a.currentTime, chord = CHORDS[Math.floor(beat / 8) % 4], step = beat % 8;
    if (step === 0) tone(a, at, chord[0] / 2, 2.2, 0.07, "sine", 0, loa);
    if (step % 2 === 0 || Math.random() < 0.3) tone(a, at, chord[(step * 2 + (beat >> 3)) % 3] * (step > 4 ? 2 : 1), 0.6, 0.035, "sine", 0, loa);
    beat++;
    nextAt += 0.32;
  }
}
export function nhacNen() {
  if (cd.nhac && !loop) loop = setInterval(scheduleMusic, 150);
  else if (!cd.nhac) { clearInterval(loop); loop = null; nextAt = 0; }
}
