// Tiếng thú, tiếng rừng: tổng hợp lúc chạy, không tải tệp nào. Tiếng nhỏ dần theo khoảng cách và lệch trái phải theo máy quay.
// keu trong du-lieu/loai.js: f tần số gốc (0 là rắn, chỉ có tiếng xì), dai giây, on độ khàn 0..1, lap số tiếng, hu: hú dài, ken: tiếng kèn của voi.
window.Tieng3 = (() => {
  let ac = null,
    ra,
    raNen,
    onDai,
    am = 0.8,
    nen = 0.6,
    chimT = 2,
    tai = null,
    nenG = {};
  try {
    const c = JSON.parse(localStorage.getItem("dst-tieng"));
    if (Array.isArray(c)) [am, nen] = c.map((x) => Math.max(0, Math.min(1, +x || 0)));
  } catch {
    /* bản lưu hỏng thì dùng mức mặc định */
  }
  function mo() {
    if (ac) return void ac.resume();
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return;
    }
    const n = ac.createDynamicsCompressor();
    n.threshold.value = -16;
    n.connect(ac.destination);
    ra = ac.createGain();
    raNen = ac.createGain();
    ra.connect(n);
    raNen.connect(n);
    onDai = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = onDai.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      b = (b + 0.05 * w) / 1.05;
      d[i] = w * 0.35 + b * 4;
    }
    // nền: gió trong lá, mưa, sóng nước
    for (const [k, kieu, f, q] of [
      ["gio", "bandpass", 420, 0.4],
      ["mua", "highpass", 1800, 0.3],
      ["nuoc", "bandpass", 700, 0.8],
    ]) {
      const s = ac.createBufferSource(),
        l = ac.createBiquadFilter(),
        g = ac.createGain();
      s.buffer = onDai;
      s.loop = true;
      s.playbackRate.value = k === "gio" ? 0.7 : 1;
      l.type = kieu;
      l.frequency.value = f;
      l.Q.value = q;
      g.gain.value = 0;
      s.connect(l).connect(g).connect(raNen);
      s.start(0, Math.random() * 2);
      nenG[k] = g.gain;
    }
    dat(am, nen);
  }
  function dat(a, n) {
    am = a;
    nen = n;
    if (ac) {
      ra.gain.value = a * a * 1.1;
      raNen.gain.value = n * n;
    }
    try {
      localStorage.setItem("dst-tieng", JSON.stringify([a, n]));
    } catch {
      /* máy cấm lưu */
    }
  }
  // chỗ phát tiếng: to nhỏ theo xa gần
  function cua(c, to, xaNghe) {
    if (!ac || ac.state !== "running" || am <= 0) return null;
    const p = camera.position,
      dx = c.x - p.x,
      dz = c.z - p.z,
      d = Math.hypot(dx, dz),
      v = to * Math.min(1, xaNghe / (d + xaNghe * 0.6)) ** 1.6;
    if (v < 0.012) return null;
    const g = ac.createGain(),
      pan = ac.createStereoPanner?.(),
      l = ac.createBiquadFilter();
    g.gain.value = v;
    l.type = "lowpass";
    l.frequency.value = Math.max(500, 14000 * Math.exp(-d / 70)); // xa thì đục tiếng
    if (pan) {
      const e = camera.matrixWorld.elements;
      pan.pan.value = Math.max(-0.8, Math.min(0.8, (dx * e[0] + dz * e[2]) / (d + 2)));
      g.connect(l).connect(pan).connect(ra);
    } else g.connect(l).connect(ra);
    setTimeout(() => g.disconnect(), 6000);
    return g;
  }
  const bao = (g, t, dai, to, vao = 0.06, tat = 0.4) => {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(to, t + dai * vao);
    g.setValueAtTime(to, t + dai * (1 - tat));
    g.exponentialRampToValueAtTime(0.0001, t + dai);
  };
  // Một tiếng kêu: hai dây thanh rung lệch nhau, đi qua ba khoang cộng hưởng của họng, thêm hơi khàn rung theo.
  function tiengKeu(den, f, K, t, to) {
    const dai = K.dai,
      tong = ac.createGain(),
      mep = ac.createGain(),
      ds = [],
      cong = [
        [2.6, 5, 1],
        [5.2, 6, 0.7],
        [9.5, 7, 0.35],
      ];
    bao(tong.gain, t, dai, to, K.hu ? 0.25 : 0.1, K.hu ? 0.45 : 0.5);
    const duong = K.hu ? [0.62, 1, 1.05, 0.98, 0.7] : K.ken ? [0.7, 1.25, 1.35, 1.1, 0.8] : [0.75, 1.12, 1, 0.86, 0.55];
    for (const lech of [1, 1.013]) {
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueCurveAtTime(
        Float32Array.from(duong, (d) => d * f * lech * (1 + (Math.random() - 0.5) * 0.04)),
        t,
        dai,
      );
      o.connect(mep);
      ds.push(o);
    }
    if (f < 260 && !K.hu) {
      const o = ac.createOscillator();
      o.type = "triangle";
      o.frequency.setValueCurveAtTime(
        Float32Array.from(duong, (d) => d * f * 0.5),
        t,
        dai,
      );
      const g = ac.createGain();
      g.gain.value = 1.4;
      o.connect(g).connect(tong);
      ds.push(o);
    }
    // khàn: tiếng ồn bị rung ở nhịp gầm
    const s = ac.createBufferSource(),
      gs = ac.createGain(),
      r = ac.createOscillator(),
      gr = ac.createGain();
    s.buffer = onDai;
    s.loop = true;
    gs.gain.value = K.on * 1.6;
    r.frequency.value = Math.max(18, f * 0.23 + 14);
    gr.gain.value = K.on * 1.5;
    r.connect(gr).connect(gs.gain);
    s.connect(gs).connect(mep);
    ds.push(r);
    const thap = ac.createBiquadFilter();
    thap.type = "lowpass";
    thap.frequency.value = Math.min(6000, f * 7 + 500);
    mep.gain.value = 0.55;
    mep.connect(thap).connect(tong);
    for (const [k, q, v] of cong) {
      const b = ac.createBiquadFilter(),
        g = ac.createGain();
      b.type = "bandpass";
      b.frequency.setValueCurveAtTime(new Float32Array([f * k * 0.8 + 90, f * k * 1.25 + 160, f * k * 0.85 + 100]), t, dai);
      b.Q.value = q;
      g.gain.value = v * 2.2;
      mep.connect(b).connect(g).connect(tong);
    }
    tong.connect(den);
    for (const o of ds) {
      o.start(t);
      o.stop(t + dai + 0.05);
    }
    s.start(t, Math.random() * 2);
    s.stop(t + dai + 0.05);
  }
  function on(den, f0, f1, dai, to, q = 0.8, tre = 0, kieu = "bandpass") {
    const t = ac.currentTime + tre,
      s = ac.createBufferSource(),
      l = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = onDai;
    s.loop = true;
    l.type = kieu;
    l.Q.value = q;
    l.frequency.setValueAtTime(f0, t);
    l.frequency.exponentialRampToValueAtTime(f1, t + dai);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(to, t + Math.min(0.02, dai * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
    s.connect(l).connect(g).connect(den);
    s.start(t, Math.random() * 2);
    s.stop(t + dai + 0.02);
  }
  function am1(den, f0, f1, dai, to, tre = 0, kieu = "sine") {
    const t = ac.currentTime + tre,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = kieu;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dai);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(to, t + dai * 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
    o.connect(g).connect(den);
    o.start(t);
    o.stop(t + dai + 0.02);
  }
  function keu(c, to = 1) {
    const K = c.L.keu,
      co = c.cs?.co || 1,
      g = cua(c, to * (0.5 + 0.5 * Math.min(1, co)), 14 + 34 * Math.min(1.4, c.L.kt[0] * co * 0.45));
    if (!g) return;
    if (!K.f) return on(g, 5200, 3600, K.dai, 0.5, 0.6);
    const f = K.f * Math.min(4, co ** -0.75); // con non giọng cao
    for (let i = 0; i < K.lap; i++)
      tiengKeu(
        g,
        f * (1 + (Math.random() - 0.5) * 0.08),
        { ...K, dai: K.dai * (0.7 + 0.3 * co) * (0.9 + Math.random() * 0.2) },
        ac.currentTime + 0.02 + i * K.dai * 1.15,
        0.5,
      );
  }
  function phat(k, c) {
    const co = c.cs?.co || 1,
      nang = Math.min(1, (c.L.kt[4] * co) / 5),
      g = cua(c, 1, 9 + 16 * nang);
    if (!g) return;
    if (k === "can") {
      on(g, 900, 300, 0.12, 0.5, 1, 0.12);
      am1(g, 200 - 110 * nang, 60, 0.12, 0.6, 0.18);
    } else if (k === "trung") {
      on(g, 700, 160, 0.2, 1, 0.7);
      am1(g, 130, 45, 0.2, 0.9);
    } else if (k === "vut") on(g, 300, 1200, 0.28, 0.5, 1.2);
    else if (k === "dam") {
      am1(g, 70, 28, 0.6, 1.4, 0.05);
      on(g, 220, 60, 0.5, 1.2, 0.6, 0.05);
    } else if (k === "buoc") {
      am1(g, 75 - 30 * nang, 30, 0.16 + 0.2 * nang, 0.25 + 0.9 * nang);
      on(g, 500, 160, 0.1, 0.12 + 0.2 * nang);
    } else if (k === "nhai") {
      on(g, 1500, 500, 0.09, 0.4, 1);
      on(g, 1100, 400, 0.08, 0.3, 1, 0.13);
    } else if (k === "uong") {
      am1(g, 320, 720, 0.09, 0.25);
      am1(g, 260, 560, 0.09, 0.2, 0.16);
    } else if (k === "toe") on(g, 1800, 400, 0.45, 0.9, 0.5);
    else if (k === "ngui") {
      on(g, 1300, 2600, 0.22, 0.35, 0.8);
      on(g, 1300, 2800, 0.26, 0.4, 0.8, 0.3);
    } else if (k === "canh") on(g, 260, 700, 0.3, 0.8, 0.6);
    else if (k === "chim") {
      for (let i = 0; i < 9; i++) on(g, 500, 1100, 0.07, 0.5, 0.7, 0.05 + i * 0.09 + Math.random() * 0.03);
      for (let i = 0; i < 5; i++) am1(g, 2600 + Math.random() * 900, 1900, 0.09, 0.22, 0.1 + i * 0.16);
    } else if (k === "bun") {
      on(g, 380, 120, 0.35, 0.9, 1.6);
      am1(g, 190, 70, 0.22, 0.5, 0.12);
    } else if (k === "the") {
      am1(g, 220, 420, 0.3, 0.3);
      on(g, 400, 900, 0.3, 0.25);
    }
  }
  // Nhịp tim của chính mình: hai tiếng trầm liền nhau.
  function tim() {
    if (!ac || ac.state !== "running" || am <= 0) return;
    am1(ra, 62, 38, 0.13, 0.5);
    am1(ra, 54, 34, 0.15, 0.36, 0.2);
  }
  // Sấm: nổ giòn rồi rền dài. tre: số giây sau tia chớp.
  function sam(tre, to) {
    if (!ac || ac.state !== "running" || !nen) return;
    const g = ac.createGain();
    g.gain.value = to * nen;
    g.connect(raNen);
    on(g, 900, 120, 0.5, 0.9, 0.5, tre);
    on(g, 160, 45, 3.8, 1.6, 0.6, tre + 0.12, "lowpass");
  }
  // Mỗi khung: gió, mưa, sóng, chim ban ngày, dế ban đêm, bước chân con to ở gần.
  function nghe(dt) {
    if (!ac || ac.state !== "running") return;
    const t = ac.currentTime,
      p = camera.position;
    nenG.gio.setTargetAtTime(0.1 + 0.05 * Math.sin(tg.luc * 0.23) + (tg.mua > 0 ? 0.08 : 0), t, 0.8);
    nenG.mua.setTargetAtTime(tg.mua > 0 ? 0.22 : 0, t, 1.5);
    nenG.nuoc.setTargetAtTime(
      p.y < 14
        ? Math.max(0, 1 - Math.max(0, Math.min(DH.bo(p.x, p.z), DH.cachSong(p.x, p.z) + 8)) / 60) * (0.1 + 0.05 * Math.sin(tg.luc * 0.8))
        : 0,
      t,
      0.6,
    );
    if ((chimT -= dt) < 0) {
      chimT = laDem() ? 0.35 + Math.random() * 0.9 : 1.2 + Math.random() * 4;
      const c = { x: p.x + rd(-30, 30), z: p.z + rd(-30, 30), L: { kt: [0, 0, 0, 0, 1] } },
        g = nen > 0 && tg.mua <= 0 && cua(c, 0.22 * nen, 25);
      if (g) {
        if (laDem()) for (let i = 0; i < 3; i++) am1(g, 4300, 4200, 0.045, 0.3, i * 0.07);
        else {
          const f = 1700 + Math.random() * 2200,
            n = 2 + Math.floor(Math.random() * 4);
          for (let i = 0; i < n; i++)
            am1(g, f * (1 + Math.random() * 0.3), f * (0.8 + Math.random() * 0.5), 0.09 + Math.random() * 0.08, 0.4, i * 0.15);
        }
      }
    }
    for (const c of tg.con)
      if (c.cs && !c.chet && !c.bay && !c.boi && c.v > 0.5 && c.cs.nang > 60) {
        const sai = 1.5 * c.L.kt[0] * c.cs.co * (c.v > c.cs.chay * 0.6 ? 1.7 : 1);
        if ((c.buocT = (c.buocT || 0) + (c.v * dt) / sai) > 1) {
          c.buocT = 0;
          if (Math.hypot(c.x - p.x, c.z - p.z) < 60) {
            phat("buoc", c);
            if (c.cs.nang > 4000 && c !== tg.toi && tg.toi) rungGan(c, 0.28);
          }
        }
      }
  }
  return {
    mo,
    dat,
    keu,
    phat,
    sam,
    tim,
    nghe,
    get am() {
      return am;
    },
    get nen() {
      return nen;
    },
  };
})();
