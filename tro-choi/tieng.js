// Tiếng động dùng chung cho Chiến sĩ và Loạn chiến. Tất cả tự tổng hợp bằng phép tính, không tải tệp âm thanh.
// Dùng: Tieng.mo() trong lúc người chơi bấm nút, rồi Tieng.phat("ten", {p, to, toc}) và Tieng.vong("ten") cho tiếng kéo dài.
((root, make) => { const api = make(); if (typeof module === "object") module.exports = api; else root.Tieng = api; })(globalThis, () => {
  // ---------- Khối dựng tiếng (chạy được trong Node để kiểm tra) ----------
  let hat = 12345;
  const ng = () => ((hat = (hat * 16807) % 2147483647) / 1073741824 - 1); // nhiễu -1..1, cố định theo hạt
  const TAU = Math.PI * 2;
  // Lọc biquad, tần số cắt trượt từ f0 tới f1 (theo cấp số nhân).
  function loc(d, sr, kieu, f0, f1 = f0, q = 0.7) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
    for (let i = 0; i < d.length; i++) {
      if (i % 64 === 0) {
        const f = Math.min(sr * 0.45, f0 * (f1 / f0) ** (i / d.length)), w = (TAU * f) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
        if (kieu === "thap") { b1 = (1 - c) / a0; b0 = b2 = b1 / 2; }
        else if (kieu === "cao") { b1 = -(1 + c) / a0; b0 = b2 = -b1 / 2; }
        else { b0 = al / a0; b1 = 0; b2 = -b0; }
        a1 = (-2 * c) / a0; a2 = (1 - al) / a0;
      }
      const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y;
    }
    return d;
  }
  // Nhiễu tắt dần: tc = hằng số tắt (giây), len giây, vao = thời gian lên.
  function on(sr, len, tc, vao = 0.0005) {
    const d = new Float32Array(Math.ceil(sr * len));
    for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = ng() * Math.exp(-t / tc) * Math.min(1, t / vao); }
    return d;
  }
  function sin(sr, len, f0, f1, tc, vao = 0.001) {
    const d = new Float32Array(Math.ceil(sr * len));
    let ph = 0;
    for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (TAU * (f1 + (f0 - f1) * Math.exp(-t / (tc * 0.6)))) / sr; d[i] = Math.sin(ph) * Math.exp(-t / tc) * Math.min(1, t / vao); }
    return d;
  }
  const cong = (o, d, sr, at = 0, k = 1) => { const s = Math.floor(at * sr); for (let i = 0; i < d.length && s + i < o.length; i++) o[s + i] += d[i] * k; return o; };
  const im = (sr, len) => new Float32Array(Math.ceil(sr * len));
  // Bão hoà nhẹ rồi chuẩn hoá đỉnh.
  function xong(d, dinh = 0.95, ep = 1, lap = false) { // lap: tiếng lặp, không được nhỏ dần ở cuối
    let m = 1e-6;
    for (let i = 0; i < d.length; i++) { d[i] = Math.tanh(d[i] * ep); m = Math.max(m, Math.abs(d[i])); }
    const n = Math.min(400, d.length); // tắt hẳn ở cuối, khỏi nghe lách tách
    for (let i = 0; i < d.length; i++) d[i] *= (dinh / m) * (lap ? 1 : Math.min(1, (d.length - i) / n));
    return d;
  }
  // Nối đầu với cuối cho tiếng lặp liền mạch.
  function vongLai(d, sr, noi = 0.4) {
    const n = Math.floor(noi * sr), L = d.length - n, o = d.slice(0, L);
    for (let i = 0; i < n; i++) { const k = i / n; o[i] = d[i] * Math.sqrt(k) + d[L + i] * Math.sqrt(1 - k); }
    return o;
  }
  // Tiếng kim loại: vài âm lệch nhau tắt nhanh.
  function sat(sr, fs, tc, len = 0.12) { const o = im(sr, len); fs.forEach((f, i) => cong(o, sin(sr, len, f, f, tc * (1 - i * 0.12)), sr, 0, 0.6 / (i + 1))); return cong(o, loc(on(sr, 0.02, 0.004), sr, "cao", 2500), sr, 0, 0.5); }

  // Súng nổ: tiếng đanh đầu nòng, thân tiếng, cú đấm trầm, rồi vọng về từ núi. to: cỡ đạn, sang: độ sáng, duoi: độ dài tiếng vọng.
  function sungNo(sr, { to = 1, sang = 5200, duoi = 1, tram = 130 }) {
    const o = im(sr, 0.5 + duoi);
    cong(o, loc(on(sr, 0.05, 0.007), sr, "cao", 2200), sr, 0, 0.9);
    cong(o, loc(on(sr, 0.35, 0.045 * to), sr, "thap", sang, 500), sr, 0.001, 1.5);
    cong(o, sin(sr, 0.4, tram, 42, 0.07 * to), sr, 0.001, 1.3 * to);
    const vong = loc(on(sr, duoi, 0.22 * duoi, 0.03), sr, "thap", 1500, 220); cong(o, vong, sr, 0.04, 0.55);
    for (const [t, k] of [[0.13, 0.3], [0.24, 0.2], [0.41, 0.13]]) cong(o, loc(on(sr, 0.25, 0.05), sr, "thap", 1300, 300), sr, t * (0.6 + duoi * 0.4), k);
    return xong(o, 0.95, 1.7);
  }
  function no(sr, to) { // bom, đạn pháo
    const o = im(sr, 1.2 + to * 1.4);
    cong(o, loc(on(sr, 0.12, 0.02), sr, "cao", 900), sr, 0, 0.8);
    cong(o, loc(on(sr, 1 + to, 0.26 + 0.2 * to, 0.004), sr, "thap", 1800, 70), sr, 0, 2);
    cong(o, sin(sr, 1.2, 85, 26, 0.3 + 0.15 * to, 0.004), sr, 0, 1.6);
    cong(o, loc(on(sr, 1 + to * 1.3, 0.55 * to, 0.1), sr, "thap", 500, 90), sr, 0.12, 1.1);
    for (let i = 0; i < 34 * to; i++) cong(o, loc(on(sr, 0.05, 0.006), sr, "bang", 700 + Math.abs(ng()) * 2600, undefined, 2), sr, 0.25 + Math.abs(ng()) * (0.7 + to * 0.6), 0.1 + Math.abs(ng()) * 0.2); // đất đá rơi
    return xong(o, 0.97, 1.6);
  }
  function buoc(sr, nen) {
    const o = im(sr, 0.24);
    const got = (at, k) => {
      if (nen === "tuyet") for (let i = 0; i < 26; i++) cong(o, loc(on(sr, 0.02, 0.004), sr, "bang", 1400 + Math.abs(ng()) * 2200, undefined, 1.5), sr, at + Math.abs(ng()) * 0.09, k * 0.5);
      else if (nen === "cat") cong(o, loc(on(sr, 0.1, 0.03, 0.012), sr, "bang", 1500, 700, 0.8), sr, at, k * 1.3);
      else if (nen === "co") { cong(o, loc(on(sr, 0.11, 0.035, 0.015), sr, "cao", 2600), sr, at, k * 0.5); cong(o, loc(on(sr, 0.06, 0.018), sr, "thap", 420), sr, at, k * 1.6); }
      else if (nen === "go") { cong(o, sin(sr, 0.12, 210, 120, 0.028), sr, at, k); cong(o, loc(on(sr, 0.05, 0.01), sr, "bang", 900, undefined, 1.2), sr, at, k); }
      else { cong(o, loc(on(sr, 0.07, 0.02), sr, "thap", 620), sr, at, k * 1.8); cong(o, loc(on(sr, 0.05, 0.012), sr, "bang", 1900, undefined, 1), sr, at, k * 0.5); }
    };
    got(0, 1); got(0.075, 0.55);
    return xong(o, 0.8);
  }
  function dongCo(sr, { nhip, tram, rung = 0.2, on: nh = 0.4, sang = 700, len = 1.6 }) { // máy nổ: chuỗi xung theo nhịp xi lanh
    const n = Math.round(nhip * len), o = im(sr, len + 0.3), xung = im(sr, 0.12);
    cong(xung, sin(sr, 0.12, tram * 1.8, tram, 0.022), sr, 0, 1); cong(xung, loc(on(sr, 0.08, 0.014), sr, "thap", sang), sr, 0, nh * 2.4);
    for (let i = -2; i < n + nhip * 0.3 + 2; i++) { const t = (i + ng() * rung * 0.12) / nhip; if (t >= 0) cong(o, xung, sr, t, 0.75 + (i % 4 === 0 ? 0.25 : 0) + ng() * rung * 0.4); }
    return xong(vongLai(o, sr, 0.3), 0.8, 1.1, true);
  }

  const MAU = {
    // súng
    rifle: (s) => sungNo(s, { to: 0.85, sang: 6200, duoi: 0.9, tram: 150 }), ak: (s) => sungNo(s, { to: 1.1, sang: 4300, duoi: 1, tram: 118 }), smg: (s) => sungNo(s, { to: 0.55, sang: 5200, duoi: 0.45, tram: 175 }),
    shotgun: (s) => sungNo(s, { to: 1.7, sang: 3000, duoi: 1.2, tram: 95 }), dmr: (s) => sungNo(s, { to: 1.25, sang: 5200, duoi: 1.4, tram: 110 }), sniper: (s) => sungNo(s, { to: 1.6, sang: 4600, duoi: 1.9, tram: 88 }),
    aug: (s) => sungNo(s, { to: 0.9, sang: 5700, duoi: 0.9, tram: 142 }), p90: (s) => sungNo(s, { to: 0.6, sang: 5800, duoi: 0.4, tram: 185 }), saiga: (s) => sungNo(s, { to: 1.5, sang: 3300, duoi: 1, tram: 102 }), barrett: (s) => sungNo(s, { to: 2, sang: 3900, duoi: 2.1, tram: 72 }),
    lmg: (s) => sungNo(s, { to: 1.2, sang: 3900, duoi: 0.9, tram: 105 }), phao: (s) => { const o = no(s, 0.7); return xong(cong(o, sungNo(s, { to: 2.2, sang: 2600, duoi: 1.4, tram: 70 }), s, 0, 0.9), 0.97, 1.3); },
    pistol: (s) => { const o = im(s, 0.22); cong(o, loc(on(s, 0.12, 0.016), s, "bang", 1200, 600, 0.7), s, 0, 1.6); cong(o, sin(s, 0.1, 210, 90, 0.02), s, 0, 0.5); cong(o, sat(s, [2100, 3300], 0.012), s, 0.035, 0.3); return xong(o, 0.7); },
    lienThanh: (s) => sungNo(s, { to: 0.75, sang: 3600, duoi: 0.3, tram: 140 }),
    no: (s) => no(s, 1), noTo: (s) => no(s, 1.7), noNho: (s) => no(s, 0.45),
    // thao tác súng
    thaoBang: (s) => { const o = im(s, 0.3); cong(o, sat(s, [1500, 2300, 3700], 0.014), s, 0, 0.8); cong(o, loc(on(s, 0.14, 0.05, 0.02), s, "bang", 2400, 1300, 1), s, 0.03, 0.5); return xong(o, 0.6); },
    lapBang: (s) => { const o = im(s, 0.3); cong(o, loc(on(s, 0.08, 0.03, 0.02), s, "bang", 1500, 2200, 1), s, 0, 0.4); cong(o, sin(s, 0.1, 320, 180, 0.02), s, 0.09, 1); cong(o, sat(s, [1300, 2100, 3400, 5100], 0.016), s, 0.09, 1); return xong(o, 0.75); },
    keoKhoa: (s) => { const o = im(s, 0.4); cong(o, sat(s, [1700, 2600, 4300], 0.02), s, 0, 0.8); cong(o, loc(on(s, 0.12, 0.06, 0.02), s, "bang", 2800, 1700, 1.4), s, 0.02, 0.5); cong(o, sat(s, [1200, 2000, 3300, 5200], 0.024), s, 0.17, 1.1); cong(o, sin(s, 0.08, 260, 150, 0.016), s, 0.17, 0.7); return xong(o, 0.75); },
    hetDan: (s) => xong(sat(s, [2400, 3900], 0.01, 0.08), 0.5), vo: (s) => { const o = im(s, 0.5); for (const [t, k] of [[0, 1], [0.09, 0.6], [0.15, 0.4], [0.2, 0.25]]) cong(o, sat(s, [4200, 5900, 7700], 0.03, 0.1), s, t, k); return xong(o, 0.35); },
    dao: (s) => { const o = im(s, 0.25); cong(o, loc(on(s, 0.2, 0.05, 0.05), s, "bang", 2600, 900, 1.4), s, 0, 1.4); return xong(o, 0.6); }, rutChot: (s) => { const o = im(s, 0.3); cong(o, sat(s, [3100, 4700, 6300], 0.05, 0.25), s, 0, 1); return xong(o, 0.45); },
    bang: (s) => { const o = im(s, 0.7); for (let i = 0; i < 5; i++) cong(o, loc(on(s, 0.13, 0.05, 0.04), s, "bang", 2600 + ng() * 700, undefined, 0.8), s, i * 0.13, 0.9); return xong(o, 0.4); },
    // đạn tới
    veo: (s) => { const o = im(s, 0.3), d = loc(on(s, 0.28, 9), s, "bang", 4200, 900, 3); for (let i = 0; i < d.length; i++) o[i] = d[i] * Math.exp(-(((i / s - 0.07) / 0.045) ** 2)); return cong(xong(o, 0.7), loc(on(s, 0.02, 0.003), s, "cao", 3000), s, 0.03, 0.8); },
    trungDat: (s) => { const o = im(s, 0.3); cong(o, loc(on(s, 0.1, 0.02), s, "thap", 1100, 300), s, 0, 2); for (let i = 0; i < 9; i++) cong(o, loc(on(s, 0.03, 0.005), s, "bang", 2200 + ng() * 900), s, 0.03 + Math.abs(ng()) * 0.15, 0.25); return xong(o, 0.6); },
    trungSat: (s) => { const o = im(s, 0.6); cong(o, sat(s, [1450, 2380, 3720, 5250, 6900], 0.09, 0.5), s, 0, 1); cong(o, sin(s, 0.5, 3600, 1500, 0.16, 0.02), s, 0.02, 0.35); return xong(o, 0.7); },
    trungGo: (s) => { const o = im(s, 0.2); cong(o, sin(s, 0.15, 420, 230, 0.022), s, 0, 1); cong(o, loc(on(s, 0.08, 0.012), s, "bang", 1700, 800), s, 0, 1.3); return xong(o, 0.65); },
    trungGiap: (s) => { const o = im(s, 1.1); cong(o, sat(s, [310, 720, 1180, 1930, 2870], 0.22, 1), s, 0, 1.4); cong(o, loc(on(s, 0.2, 0.03), s, "thap", 2600, 500), s, 0, 1.2); return xong(o, 0.9); },
    trungNguoi: (s) => { const o = im(s, 0.2); cong(o, loc(on(s, 0.12, 0.022), s, "thap", 800, 260), s, 0, 2); cong(o, sin(s, 0.1, 190, 90, 0.025), s, 0, 0.8); return xong(o, 0.7); },
    dau: (s) => { const o = im(s, 0.25); cong(o, sat(s, [2600, 3900, 5400], 0.035, 0.2), s, 0, 1); cong(o, sin(s, 0.1, 230, 110, 0.025), s, 0, 0.8); return xong(o, 0.7); },
    tich: (s) => { const o = im(s, 0.09); cong(o, sin(s, 0.08, 1900, 1500, 0.012), s, 0, 1); return xong(o, 0.4); }, ha: (s) => { const o = im(s, 0.28); cong(o, sin(s, 0.2, 700, 660, 0.05), s, 0, 1); cong(o, sin(s, 0.2, 1050, 1000, 0.06), s, 0.07, 1); return xong(o, 0.45); },
    // bước chân, thở
    dat: (s) => buoc(s, "dat"), co: (s) => buoc(s, "co"), cat: (s) => buoc(s, "cat"), tuyet: (s) => buoc(s, "tuyet"), go: (s) => buoc(s, "go"),
    nhay: (s) => xong(cong(buoc(s, "dat"), loc(on(s, 0.12, 0.03), s, "thap", 300), s, 0, 1.4), 0.9), tho: (s) => { const o = im(s, 0.8), d = loc(on(s, 0.7, 9), s, "bang", 1100, 750, 1.1); for (let i = 0; i < d.length; i++) o[i] = d[i] * Math.sin((Math.PI * i) / d.length) ** 2; return xong(o, 0.4); },
    khoi: (s) => { const o = im(s, 1.8), d = loc(on(s, 1.7, 0.7, 0.05), s, "cao", 2200, 1200); return xong(cong(o, d, s), 0.45); },
    // tiếng nền, lặp
    gio: (s) => { const d = im(s, 6.5); let a = 0; for (let i = 0; i < d.length; i++) { a += (ng() - a) * 0.09; d[i] = a * (0.6 + 0.25 * Math.sin((i / s) * TAU / 3.05) + 0.15 * Math.sin((i / s) * TAU / 1.22)); } return xong(vongLai(loc(d, s, "thap", 620), s, 0.4), 0.7, 1, true); },
    mua: (s) => { const d = loc(on(s, 4.4, 99), s, "cao", 1800); for (let i = 0; i < d.length; i++) d[i] *= 0.35; for (let i = 0; i < 420; i++) cong(d, loc(on(s, 0.02, 0.003), s, "bang", 1500 + Math.abs(ng()) * 3500, undefined, 1.5), s, Math.abs(ng()) * 4.3, Math.abs(ng()) * 0.8); return xong(vongLai(d, s), 0.6, 1, true); },
    de: (s) => { const d = im(s, 4.4); for (let i = 0; i < d.length; i++) { const t = i / s, g = Math.max(0, Math.sin(t * TAU * 0.9)) ** 2, h = Math.max(0, Math.sin(t * TAU * 0.63 + 2)) ** 3; d[i] = (Math.sin(t * TAU * 4300) * (0.5 + 0.5 * Math.sin(t * TAU * 31)) ** 3 * g + Math.sin(t * TAU * 3650) * (0.5 + 0.5 * Math.sin(t * TAU * 24)) ** 3 * h * 0.7) * 0.5 + ng() * 0.004; } return xong(vongLai(d, s), 0.4, 1, true); },
    chim: (s) => { const o = im(s, 1.3); let t = 0; for (let k = 0; k < 5; k++) { const f = 2700 + Math.abs(ng()) * 1500, n = 0.06 + Math.abs(ng()) * 0.08; cong(o, sin(s, n * 1.6, f * 1.25, f, n * 0.6, 0.012), s, t, 0.6); t += n + 0.06 + Math.abs(ng()) * 0.12; } return xong(o, 0.35); },
    lua: (s) => { const d = loc(on(s, 3.4, 99), s, "thap", 420); for (let i = 0; i < 90; i++) cong(d, loc(on(s, 0.03, 0.004), s, "bang", 1200 + Math.abs(ng()) * 3000, undefined, 2), s, Math.abs(ng()) * 3.3, Math.abs(ng()) * 1.4); return xong(vongLai(d, s), 0.6, 1, true); },
    // động cơ, lặp
    tang: (s) => dongCo(s, { nhip: 26, tram: 52, rung: 0.35, on: 0.7, sang: 620 }), canh: (s) => dongCo(s, { nhip: 62, tram: 88, rung: 0.12, on: 0.4, sang: 1300 }),
    truc: (s) => { const o = im(s, 1.9), n = 11; for (let i = 0; i < 22; i++) cong(o, loc(on(s, 0.09, 0.024, 0.006), s, "thap", 900, 200), s, i / n, 1); cong(o, loc(on(s, 1.9, 99), s, "bang", 2600, undefined, 3), s, 0, 0.1); return xong(vongLai(o, s, 1.9 - 16 / n), 0.85, 1, true); },
    phanLuc: (s) => { const d = loc(on(s, 3.4, 99), s, "bang", 520, undefined, 0.5), e = loc(on(s, 3.4, 99), s, "bang", 2900, undefined, 9); return xong(vongLai(cong(d, e, s, 0, 0.8), s), 0.7, 1, true); },
    xich: (s) => { const o = im(s, 1.5); for (let i = 0; i < 24; i++) cong(o, sat(s, [620 + ng() * 60, 1380, 2250], 0.018, 0.07), s, i / 16 + ng() * 0.006, 0.5 + Math.abs(ng()) * 0.5); return xong(vongLai(o, s, 0.25), 0.55, 1, true); },
    coi: (s) => { const d = im(s, 6); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / s, f = 430 + 380 * (0.5 - 0.5 * Math.cos((t / 3) * TAU)); ph += (TAU * f) / s; d[i] = (Math.sin(ph) + 0.35 * Math.sin(ph * 2) + 0.2 * Math.sin(ph * 3)) * Math.min(1, t * 2, (6 - t) * 1.2); } return xong(loc(d, s, "thap", 2200), 0.6); },
  };
  // Tầm nghe rõ (m) và có trễ theo tốc độ âm thanh hay không.
  const XA = { rifle: 22, ak: 24, smg: 14, shotgun: 24, dmr: 28, sniper: 34, lmg: 26, aug: 22, p90: 16, saiga: 24, barrett: 40, pistol: 3, phao: 60, lienThanh: 26, no: 45, noTo: 70, noNho: 25, coi: 60, tang: 14, canh: 40, truc: 40, phanLuc: 60, lua: 9, trungGiap: 25, trungSat: 8, trungGo: 6, trungDat: 5, veo: 5 };
  const VANG = new Set(["rifle", "ak", "smg", "shotgun", "dmr", "sniper", "lmg", "aug", "p90", "saiga", "barrett", "phao", "lienThanh", "no", "noTo", "noNho"]); // tiếng lớn: tới chậm khi ở xa

  // ---------- Phát ra loa ----------
  let ac = null, chinh = null, nenRa = null, nhe = false, dang = 0, am = 1, amNen = 1;
  const mem = new Map(), tai = { x: 0, y: 0, z: 0 }, vongs = new Set();
  function mo(may = {}) {
    if (ac) { if (ac.state !== "running") ac.resume(); return true; }
    try { ac = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); } catch { return false; }
    nhe = !!may.nhe;
    const nen = ac.createDynamicsCompressor(); // nén lại để súng nổ dồn dập không vỡ tiếng
    nen.threshold.value = -14; nen.ratio.value = 5; nen.attack.value = 0.002; nen.release.value = 0.16;
    chinh = ac.createGain(); nenRa = ac.createGain();
    nenRa.connect(chinh); chinh.connect(nen).connect(ac.destination);
    amLuong(am, amNen);
    return true;
  }
  function amLuong(v, n = amNen) { am = v; amNen = n; if (ac) { chinh.gain.value = v * v; nenRa.gain.value = n * n; } }
  function mau(ten) {
    if (!mem.has(ten)) { const d = MAU[ten](ac.sampleRate), b = ac.createBuffer(1, d.length, ac.sampleRate); b.copyToChannel(d, 0); mem.set(ten, b); }
    return mem.get(ten);
  }
  // Tính sẵn từng tiếng một lúc rảnh để không khựng khi bắn phát đầu.
  function chuan(ds) { const con = ds.filter((t) => !mem.has(t)); const lam = () => { const t = con.shift(); if (!t || !ac) return; mau(t); setTimeout(lam, 12); }; lam(); }
  function nghe(cam) { // tai đặt ở camera
    if (!ac) return;
    const L = ac.listener, p = cam.position, e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10];
    tai.x = p.x; tai.y = p.y; tai.z = p.z;
    if (L.positionX) { const s = (a, v) => { a.value = v; }; s(L.positionX, p.x); s(L.positionY, p.y); s(L.positionZ, p.z); s(L.forwardX, fx); s(L.forwardY, fy); s(L.forwardZ, fz); s(L.upX, 0); s(L.upY, 1); s(L.upZ, 0); }
    else { L.setPosition(p.x, p.y, p.z); L.setOrientation(fx, fy, fz, 0, 1, 0); }
  }
  function loa(p, ref) {
    const pn = ac.createPanner();
    pn.panningModel = nhe ? "equalpower" : "HRTF"; pn.distanceModel = "inverse"; pn.refDistance = ref; pn.maxDistance = 3000; pn.rolloffFactor = 1.25;
    datLoa(pn, p);
    return pn;
  }
  const datLoa = (pn, p) => { if (pn.positionX) { pn.positionX.value = p.x; pn.positionY.value = p.y; pn.positionZ.value = p.z; } else pn.setPosition(p.x, p.y, p.z); };
  // p: vị trí trong cảnh (bỏ trống = tiếng của chính mình). to: độ to, toc: tốc độ phát (cao độ), tre: chờ (giây).
  function phat(ten, { p = null, to = 1, toc = 1, tre = 0, lech = 0.06, nen = false } = {}) {
    if (!ac || am <= 0 || ac.state !== "running") return;
    const d = p ? Math.hypot(p.x - tai.x, p.y - tai.y, p.z - tai.z) : 0, ref = XA[ten] || 4;
    if (d > ref * 45 || (dang > (nhe ? 22 : 40) && (d > ref * 2 || to < 0.5))) return; // quá xa hoặc quá nhiều tiếng cùng lúc
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = mau(ten); s.playbackRate.value = toc * (1 + (Math.random() - 0.5) * 2 * lech); g.gain.value = to;
    let cuoi = s;
    if (d > 25) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 600 + 15000 * Math.exp(-d / 170); cuoi = cuoi.connect(f); } // càng xa càng đục
    cuoi = cuoi.connect(g); if (p) cuoi = cuoi.connect(loa(p, ref));
    cuoi.connect(nen ? nenRa : chinh);
    dang++; s.onended = () => { dang--; cuoi.disconnect(); };
    s.start(ac.currentTime + tre + (VANG.has(ten) ? d / 343 : 0));
  }
  // Tiếng kéo dài: trả về {to(v), toc(v), dat(p), dung()}.
  function vong(ten, { p = null, to = 0, nen = false } = {}) {
    const v = { ten, k: to, r: 1, p, s: null };
    const chay = () => {
      if (!ac || v.s) return;
      v.s = ac.createBufferSource(); v.g = ac.createGain(); v.s.buffer = mau(ten); v.s.loop = true; v.s.playbackRate.value = v.r; v.g.gain.value = v.k;
      let c = v.s.connect(v.g); if (v.p) c = c.connect((v.pn = loa(v.p, XA[ten] || 8)));
      c.connect(nen ? nenRa : chinh); v.s.start(0, Math.random() * v.s.buffer.duration);
    };
    const o = {
      to(x) { v.k = x; if (x > 0.003) chay(); if (v.g) v.g.gain.setTargetAtTime(x, ac.currentTime, 0.12); return o; },
      toc(x) { v.r = x; if (v.s) v.s.playbackRate.setTargetAtTime(x, ac.currentTime, 0.1); return o; },
      dat(q) { v.p = q; if (v.pn) datLoa(v.pn, q); return o; },
      dung() { if (v.s) { v.s.stop(); v.s.disconnect(); v.g.disconnect(); v.pn?.disconnect(); v.s = v.g = v.pn = null; } vongs.delete(o); },
    };
    vongs.add(o);
    if (to) chay();
    return o;
  }
  const imLang = () => { for (const v of vongs) v.to(0); }; // tạm dừng trận: tắt mọi tiếng kéo dài
  const dongTab = () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); };
  if (typeof document === "object") document.addEventListener("visibilitychange", dongTab);
  return { MAU, XA, mo, amLuong, chuan, nghe, phat, vong, imLang, get ac() { return ac; } };
});
