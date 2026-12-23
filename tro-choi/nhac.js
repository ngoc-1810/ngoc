// Tiếng động và nhạc nền tự tổng hợp, không tải tệp nào. Gọi Nhac.mo() trong lúc người chơi bấm nút rồi mới có tiếng.
window.Nhac = (() => {
  let ac = null, ra = null, raNhac = null, dang = "", nhip = null, on = null;
  let am = 0.8, nhac = 0.5; try { const c = JSON.parse(localStorage.getItem("ngoc.nhac")); if (Array.isArray(c)) [am, nhac] = c.map((x, i) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : [0.8, 0.5][i])); } catch { /* dùng mức mặc định */ }
  function mo() {
    if (ac) { if (ac.state !== "running") ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const nen = ac.createDynamicsCompressor(); ra = ac.createGain(); raNhac = ac.createGain(); ra.connect(nen); raNhac.connect(nen); nen.connect(ac.destination);
    on = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    dat(am, nhac); const c = dang; dang = ""; if (c) nen_(c);
  }
  function dat(a, n) { am = a; nhac = n; if (ac) { ra.gain.value = a * a; raNhac.gain.value = n * n * 0.5; } try { localStorage.setItem("ngoc.nhac", JSON.stringify([a, n])); } catch { /* không nhớ được thì thôi */ } }
  function not(kieu, f0, f1, dai, to, luc, cho = ra, vao = 0.005) {
    const g = ac.createGain(); let s; g.gain.setValueAtTime(0.0001, luc); g.gain.exponentialRampToValueAtTime(to, luc + vao); g.gain.exponentialRampToValueAtTime(0.0001, luc + dai);
    if (kieu === "on") { s = ac.createBufferSource(); s.buffer = on; s.loop = true; const l = ac.createBiquadFilter(); l.type = "bandpass"; l.Q.value = 0.8; l.frequency.setValueAtTime(f0, luc); l.frequency.exponentialRampToValueAtTime(f1, luc + dai); s.connect(l).connect(g); }
    else { s = ac.createOscillator(); s.type = kieu; s.frequency.setValueAtTime(f0, luc); s.frequency.exponentialRampToValueAtTime(f1, luc + dai); s.connect(g); }
    g.connect(cho); s.start(luc); s.stop(luc + dai + 0.02); s.onended = () => g.disconnect();
  }
  // [kiểu sóng, tần số đầu, cuối, dài, to, trễ]
  const TIENG = {
    bam: [["sine", 700, 900, 0.07, 0.25, 0]], mo: [["triangle", 440, 660, 0.09, 0.3, 0], ["triangle", 660, 990, 0.12, 0.25, 0.06]], dong: [["triangle", 600, 380, 0.1, 0.25, 0]], loi: [["square", 180, 130, 0.18, 0.15, 0]],
    trung: [["on", 900, 200, 0.16, 0.9, 0], ["sine", 190, 60, 0.16, 0.7, 0]], manh: [["on", 1400, 120, 0.32, 1, 0], ["sine", 150, 38, 0.34, 1, 0], ["square", 320, 60, 0.12, 0.25, 0]], truot: [["on", 2500, 900, 0.2, 0.35, 0]], chem: [["on", 4200, 900, 0.14, 0.7, 0], ["triangle", 1800, 700, 0.1, 0.18, 0.02]],
    lua: [["on", 500, 1600, 0.5, 0.8, 0], ["sawtooth", 90, 60, 0.45, 0.14, 0]], nuoc: [["sine", 300, 900, 0.12, 0.35, 0], ["sine", 420, 1200, 0.12, 0.3, 0.09], ["on", 1200, 500, 0.4, 0.4, 0.05]], co: [["on", 3200, 1800, 0.25, 0.4, 0], ["triangle", 520, 780, 0.2, 0.2, 0.04]],
    dien: [["sawtooth", 1900, 160, 0.1, 0.28, 0], ["sawtooth", 2400, 200, 0.12, 0.28, 0.1], ["on", 5000, 2500, 0.3, 0.45, 0]], bang: [["triangle", 2100, 2600, 0.3, 0.25, 0], ["triangle", 2800, 3300, 0.35, 0.18, 0.07], ["on", 6000, 4000, 0.2, 0.2, 0]], dat: [["on", 220, 70, 0.5, 1, 0], ["sine", 80, 34, 0.5, 0.9, 0]], bay: [["on", 700, 2600, 0.35, 0.6, 0]],
    doc: [["sine", 220, 140, 0.2, 0.4, 0], ["sine", 260, 120, 0.25, 0.4, 0.12]], ma: [["sine", 520, 180, 0.7, 0.3, 0], ["sine", 545, 170, 0.7, 0.3, 0.03]], rong: [["sawtooth", 130, 55, 0.7, 0.3, 0], ["on", 400, 1200, 0.6, 0.7, 0]], dau: [["on", 800, 160, 0.14, 0.9, 0], ["sine", 230, 60, 0.18, 0.9, 0]],
    hoi: [["sine", 520, 540, 0.3, 0.25, 0], ["sine", 660, 680, 0.3, 0.25, 0.1], ["sine", 880, 900, 0.45, 0.25, 0.2]], tang: [["triangle", 400, 900, 0.3, 0.3, 0]], giam: [["triangle", 700, 260, 0.3, 0.3, 0]], nga: [["triangle", 500, 70, 0.6, 0.45, 0]],
    nem: [["on", 900, 2200, 0.22, 0.4, 0]], lac: [["square", 260, 200, 0.07, 0.16, 0], ["square", 300, 220, 0.07, 0.14, 0.1]], batDuoc: [["triangle", 523, 523, 0.14, 0.35, 0], ["triangle", 659, 659, 0.14, 0.35, 0.13], ["triangle", 784, 784, 0.14, 0.35, 0.26], ["triangle", 1047, 1047, 0.5, 0.4, 0.39]], thoat: [["on", 1500, 400, 0.25, 0.7, 0], ["square", 300, 500, 0.1, 0.15, 0]],
    len: [["triangle", 523, 523, 0.12, 0.35, 0], ["triangle", 784, 784, 0.12, 0.35, 0.1], ["triangle", 1047, 1047, 0.35, 0.35, 0.2]], tien: [["sine", 1300, 1320, 0.08, 0.25, 0], ["sine", 1750, 1760, 0.18, 0.25, 0.07]], hoa: [["sine", 300, 1800, 1.4, 0.35, 0], ["triangle", 600, 2400, 1.4, 0.2, 0.1]],
    thang: [[523, 0], [523, 0.13], [523, 0.26], [698, 0.39], [880, 0.62], [784, 0.85], [880, 1], [1047, 1.15]].map(([f, t]) => ["triangle", f, f, t > 1.1 ? 0.8 : 0.2, 0.4, t]), thua: [[392, 0], [349, 0.25], [311, 0.5], [262, 0.75]].map(([f, t]) => ["triangle", f, f * 0.98, 0.4, 0.35, t]),
    ban: [["on", 1200, 180, 0.2, 1, 0], ["sine", 260, 50, 0.22, 0.8, 0]], no: [["on", 700, 50, 0.7, 1.4, 0], ["sine", 120, 28, 0.6, 1.2, 0]], noTo: [["on", 500, 35, 1.2, 1.8, 0], ["sine", 90, 22, 1.1, 1.4, 0], ["on", 2500, 600, 0.3, 0.7, 0]], bay2: [["sine", 900, 420, 0.5, 0.12, 0]], cang: [["sine", 200, 230, 0.05, 0.14, 0]], het: [["square", 880, 880, 0.08, 0.14, 0]],
  };
  function phat(ten, toc = 1) { if (!ac || ac.state !== "running" || am <= 0) return; const t = ac.currentTime; for (const [k, a, b, d, v, tre] of TIENG[ten] || TIENG.trung) not(k, a * toc, b * toc, d, v, t + tre); }

  // Nhạc nền: giai điệu ngũ cung sinh từ số hạt, mỗi bài một nhịp và màu riêng. g: nốt gốc, h: hợp âm mỗi ô nhịp.
  const NGU = [0, 2, 4, 7, 9], THU = [0, 3, 5, 7, 10];
  const BAI = {
    lang: { g: 60, bpm: 92, th: NGU, h: [0, 9, 5, 7], hat: 11, day: "triangle", tram: "sine", day2: 0.5 }, duong: { g: 62, bpm: 118, th: NGU, h: [0, 5, 7, 0], hat: 23, day: "square", tram: "triangle", trong: 1, day2: 0.65 }, rung: { g: 57, bpm: 84, th: THU, h: [0, 3, 5, 0], hat: 5, day: "sine", tram: "sine", day2: 0.4 },
    dau: { g: 57, bpm: 148, th: THU, h: [0, 0, 8, 10], hat: 31, day: "square", tram: "sawtooth", trong: 2, day2: 0.8 }, trum: { g: 52, bpm: 160, th: THU, h: [0, 1, 0, 10], hat: 47, day: "sawtooth", tram: "sawtooth", trong: 2, day2: 0.85 }, tuyet: { g: 64, bpm: 76, th: NGU, h: [0, 7, 9, 5], hat: 17, day: "sine", tram: "sine", day2: 0.45 },
    dong: { g: 62, bpm: 88, th: NGU, h: [0, 7, 9, 2], hat: 71, day: "triangle", tram: "triangle", day2: 0.55, vuot: 1 }, tay: { g: 60, bpm: 104, th: [0, 2, 4, 5, 7], h: [0, 5, 7, 0], hat: 83, day: "triangle", tram: "triangle", trong: 1, day2: 0.6 }, vui: { g: 65, bpm: 132, th: NGU, h: [0, 5, 0, 7], hat: 97, day: "square", tram: "triangle", trong: 1, day2: 0.7 },
  };
  const f = (n) => 440 * 2 ** ((n - 69) / 12);
  function nen_(ten) {
    if (ten === dang) return; dang = ten; clearInterval(nhip); if (!ac || !ten) return;
    const b = BAI[ten], buoc = 60 / b.bpm / 2; let r = b.hat, i = 0, t = ac.currentTime + 0.1; const rn = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    // Bốn câu, mỗi câu 16 nốt: câu 1 nhắc lại ở câu 3 cho dễ nhớ.
    const cau = [0, 1, 2].map(() => { let k = 5 + Math.floor(rn() * 3); return Array.from({ length: 16 }, (_, j) => { k = Math.max(2, Math.min(11, k + Math.round((rn() - 0.5) * 4))); return j % 4 === 0 || rn() < b.day2 * 0.75 ? k : null; }); }), bai = [cau[0], cau[1], cau[0], cau[2]];
    const cao = (k) => b.g + b.th[k % 5] + 12 * Math.floor(k / 5) - 12;
    nhip = setInterval(() => {
      if (ac.state !== "running" || document.hidden) { t = Math.max(t, ac.currentTime + 0.1); return; }
      while (t < ac.currentTime + 0.35) {
        const o = Math.floor(i / 16) % 4, j = i % 16, k = bai[o][j], h = b.h[Math.floor(i / 8) % 4];
        if (nhac > 0) {
          if (k !== null) { const n = f(cao(k)); not(b.day, b.vuot && j % 8 === 0 ? n * 0.94 : n, n, buoc * (j % 4 === 3 ? 2 : 1.3), b.day === "sine" ? 0.3 : b.day === "triangle" ? 0.28 : 0.09, t, raNhac, 0.012); }
          if (j % 4 === 0) not(b.tram, f(b.g + h - 24), f(b.g + h - 24), buoc * 3, b.tram === "sawtooth" ? 0.13 : 0.34, t, raNhac, 0.01);
          if (j % 4 === 2 && b.trong !== undefined) for (const q of [0, 7]) not("triangle", f(b.g + h - 12 + q), f(b.g + h - 12 + q), buoc * 1.4, 0.07, t, raNhac, 0.01);
          if (b.trong) { if (j % 4 === 0) not("sine", 130, 45, 0.13, 0.5, t, raNhac, 0.003); if (j % (b.trong > 1 ? 2 : 4) === (b.trong > 1 ? 1 : 2)) not("on", 7000, 5000, 0.05, 0.12, t, raNhac, 0.002); if (b.trong > 1 && j % 8 === 4) not("on", 1800, 900, 0.14, 0.4, t, raNhac, 0.002); }
        }
        i++; t += buoc;
      }
    }, 90);
  }
  document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  for (const k of ["pointerdown", "keydown"]) addEventListener(k, mo, { passive: true });
  return { mo, dat, phat, nen: nen_, get am() { return am; }, get nhac() { return nhac; } };
})();
