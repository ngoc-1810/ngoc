// Âm thanh tự tổng hợp bằng WebAudio (khỏi tải file) và hiệu ứng thắng thua dùng chung cho mọi trò.
let ctx = null;
export let muted = localStorage.getItem("ban.tat-tieng") === "1";
export function setMuted(v) {
  muted = v;
  localStorage.setItem("ban.tat-tieng", v ? "1" : "0");
}
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function audio() {
  if (muted) return null;
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
// Tiếng gõ/xoạt: nhiễu trắng ngắn qua bộ lọc.
function noise(a, at, len, freq, type, vol) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf;
  f.type = type;
  f.frequency.value = freq;
  g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + at);
}
function tone(a, at, freq, len, vol = .18, wave = "triangle") {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = wave;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + len);
}
export function sound(kind) {
  const a = audio();
  if (!a) return;
  if (kind === "move") noise(a, 0, .05, 1800, "bandpass", .9);
  else if (kind === "card") noise(a, 0, .12, 3000, "highpass", .5);
  else if (kind === "dice") for (let i = 0; i < 5; i++) noise(a, i * .055 + Math.random() * .02, .035, 2200 + i * 300, "bandpass", .8);
  else if (kind === "capture") { noise(a, 0, .08, 700, "lowpass", 1.4); tone(a, 0, 160, .18, .25, "sine"); }
  else if (kind === "win") [523, 659, 784, 1047].forEach((f, i) => tone(a, i * .11, f, .35));
  else if (kind === "lose") [392, 330, 262].forEach((f, i) => tone(a, i * .16, f, .4, .15, "sine"));
  else if (kind === "money") [988, 1319].forEach((f, i) => tone(a, i * .07, f, .2, .12, "square"));
}
export function confetti() {
  if (still()) return;
  const colors = ["#f3c64b", "#e0262b", "#1f9a52", "#45b4e6", "#d4198a", "#fff"];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement("i");
    p.style.cssText = `position:fixed;z-index:50;top:-12px;left:${Math.random() * 100}vw;width:8px;height:12px;pointer-events:none;background:${colors[i % 6]};border-radius:2px`;
    document.body.append(p);
    const x = (Math.random() - .5) * 200, r = Math.random() * 900;
    p.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${x}px,105vh) rotate(${r}deg)` }],
      { duration: 1800 + Math.random() * 1400, delay: Math.random() * 500, easing: "cubic-bezier(.2,.6,.4,1)" }).onfinish = () => p.remove();
  }
}
export function shake(el, size = 6) {
  navigator.vibrate?.(size > 6 ? [60, 40, 60] : 35);
  if (still() || !el?.animate) return;
  el.animate([0, -size, size, -size / 2, size / 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380 });
}
// Nhạc nền tự sinh: vòng hợp âm I–vi–IV–V, rải nốt ngũ cung nhẹ. Mặc định tắt, bật bằng nút 🎵.
export let musicOn = localStorage.getItem("ban.nhac") === "1";
let beat = 0, loop = null, nextAt = 0;
const CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
function scheduleMusic() {
  const a = audio();
  if (!a || !musicOn) return;
  nextAt = Math.max(nextAt, a.currentTime + .05);
  while (nextAt < a.currentTime + .6) {
    const at = nextAt - a.currentTime, chord = CHORDS[Math.floor(beat / 8) % 4], step = beat % 8;
    if (step === 0) tone(a, at, chord[0] / 2, 2.2, .07, "sine");
    if (step % 2 === 0 || Math.random() < .3) tone(a, at, chord[(step * 2 + (beat >> 3)) % 3] * (step > 4 ? 2 : 1), .6, .035, "sine");
    beat++;
    nextAt += .32;
  }
}
export function setMusic(v) {
  musicOn = v;
  localStorage.setItem("ban.nhac", v ? "1" : "0");
  clearInterval(loop);
  nextAt = 0;
  if (v) loop = setInterval(scheduleMusic, 150);
}
