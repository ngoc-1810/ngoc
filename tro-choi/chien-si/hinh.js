// Chiến sĩ: mô hình súng, lính, tay người chơi và nhà cửa căn cứ. Chỉ dựng hình, luật chơi nằm ở game.js và sim.js.
window.ChienSiHinh = (T, D, kho, gltf) => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), bong = true; // mức Thấp thì đèn không đổ bóng, bật sẵn ở đây không tốn gì
  const N = window.NhaCua(T, D, kho), { vat, hop, tru, ong, tam } = N;

  // ---------- Súng và đồ nghề: gốc ở tay cầm, nòng về −Z, đơn vị mét thật ----------
  const THEP = vat(0x3a3d40, "thep"), DEN = vat(0x1c1d1f, "nhua"), XAM = vat(0x55595c, "thep", { nham: 0.3 }), CAT = vat(0x7d6b4c, "nhua", { nham: 0.75 }), OLIVE = vat(0x474b39, "nhua", { nham: 0.8 }), GO = vat(0x4d3220, "go", { co: 3 }), KINH = vat(0x2a3f66, "thep", { kim: 1, nham: 0.05 }), VO = vat(0xb08a3c, "thep", { nham: 0.3 });
  const ray = (g, z0, z1, y) => { for (let z = z0; z > z1; z -= 0.0105) g.add(hop(0.021, 0.006, 0.0055, DEN, 0, y, z, 0.001)); };
  const coSung = (m, x = 0) => tam([[0.004, 0], [0.036, 0], [0.012, -0.105], [-0.03, -0.1]], 0.028, m, x, 0.006); // tay cầm
  const coCo = (g, z = -0.035) => { g.add(hop(0.005, 0.003, 0.055, DEN, 0, -0.034, z, 0.001), hop(0.005, 0.03, 0.003, DEN, 0, -0.02, z - 0.027, 0.001), hop(0.004, 0.02, 0.006, XAM, 0, -0.014, z + 0.004, 0.001)); };
  // Phần cử động được của súng (băng đạn, ốp bơm, khoá nòng): gom vào nhóm có tên để tay người chơi kéo riêng.
  const roi = (g, ten, ...m) => { const b = new T.Group(); b.name = ten; b.add(...m); g.add(b); };
  const SUNG = {
    rifle(g) {
      g.add(tam([[-0.065, 0.02], [0.105, 0.02], [0.105, -0.035], [0.045, -0.035], [0.04, -0.004], [-0.05, -0.002]], 0.026, THEP)); // thân dưới
      g.add(hop(0.033, 0.04, 0.2, THEP, 0, 0.036, -0.03, 0.006), hop(0.03, 0.014, 0.05, XAM, 0.004, 0.034, -0.045, 0.002), hop(0.05, 0.007, 0.018, THEP, 0, 0.052, 0.07, 0.002));
      g.add(ong(0.0245, 0.0265, 0.29, CAT, 0, 0.034, -0.275, 8)); // ốp lót tay
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(hop(0.006, 0.012, 0.028, DEN, s * 0.0235, 0.034, -0.16 - i * 0.045, 0.002));
      ray(g, 0.06, -0.41, 0.0615); g.add(hop(0.022, 0.005, 0.48, THEP, 0, 0.057, -0.175, 0.001));
      g.add(ong(0.0085, 0.0095, 0.17, THEP, 0, 0.034, -0.5), ong(0.0125, 0.0125, 0.05, DEN, 0, 0.034, -0.6, 10), hop(0.018, 0.03, 0.02, THEP, 0, 0.045, -0.44, 0.003));
      roi(g, "bang", tam([[0.052, -0.03], [0.098, -0.03], [0.118, -0.11], [0.15, -0.172], [0.108, -0.19], [0.075, -0.12]], 0.022, DEN, 0, 0.004)); // băng đạn cong
      g.add(coSung(DEN)); coCo(g, -0.045);
      g.add(ong(0.0145, 0.0145, 0.16, THEP, 0, 0.03, 0.14), tam([[-0.115, 0.05], [-0.26, 0.052], [-0.268, -0.075], [-0.235, -0.075], [-0.2, 0.004], [-0.115, 0.01]], 0.034, CAT, 0, 0.005), hop(0.036, 0.13, 0.012, DEN, 0, -0.011, 0.268, 0.004));
      // kính ngắm chấm đỏ
      g.add(hop(0.034, 0.012, 0.07, DEN, 0, 0.071, -0.03, 0.003), hop(0.004, 0.04, 0.035, DEN, -0.019, 0.095, -0.035, 0.001), hop(0.004, 0.04, 0.035, DEN, 0.019, 0.095, -0.035, 0.001), hop(0.042, 0.005, 0.035, DEN, 0, 0.116, -0.035, 0.001));
    },
    ak(g) {
      g.add(hop(0.034, 0.05, 0.24, THEP, 0, 0.02, -0.04, 0.005), hop(0.03, 0.02, 0.2, THEP, 0, 0.05, -0.03, 0.008), hop(0.036, 0.045, 0.17, GO, 0, 0.022, -0.25, 0.01), hop(0.03, 0.025, 0.15, GO, 0, 0.058, -0.24, 0.01));
      g.add(ong(0.009, 0.01, 0.3, THEP, 0, 0.028, -0.47), ong(0.008, 0.008, 0.16, THEP, 0, 0.055, -0.38, 8), ong(0.013, 0.012, 0.05, THEP, 0, 0.028, -0.63, 8), hop(0.012, 0.05, 0.014, THEP, 0, 0.06, -0.57, 0.002), hop(0.014, 0.02, 0.05, THEP, 0, 0.068, -0.14, 0.002));
      roi(g, "bang", tam([[0.06, -0.01], [0.115, -0.01], [0.135, -0.09], [0.185, -0.17], [0.14, -0.2], [0.085, -0.12]], 0.026, THEP, 0, 0.004)); g.add(coSung(GO)); coCo(g, -0.04);
      g.add(tam([[-0.07, 0.035], [-0.29, 0.02], [-0.3, -0.1], [-0.27, -0.1], [-0.07, -0.012]], 0.036, GO, 0, 0.007));
    },
    sniper(g) {
      g.add(tam([[0.33, 0.012], [0.33, -0.022], [0.12, -0.038], [0.06, -0.036], [0.04, -0.012], [0.0, -0.012], [-0.022, -0.105], [-0.062, -0.1], [-0.052, -0.02], [-0.12, -0.03], [-0.3, -0.085], [-0.31, 0.035], [-0.16, 0.05], [-0.1, 0.02]], 0.044, OLIVE, 0, 0.008));
      g.add(ong(0.0165, 0.0165, 0.24, THEP, 0, 0.034, -0.04), ong(0.011, 0.016, 0.62, THEP, 0, 0.034, -0.46), ong(0.0175, 0.0175, 0.075, DEN, 0, 0.034, -0.8, 10), hop(0.04, 0.012, 0.012, DEN, 0, 0.034, -0.79, 0.002), hop(0.04, 0.012, 0.012, DEN, 0, 0.034, -0.815, 0.002));
      g.add(hop(0.05, 0.13, 0.014, DEN, 0, -0.025, 0.312, 0.004), hop(0.036, 0.02, 0.13, DEN, 0, 0.062, 0.2, 0.008)); coCo(g, -0.02);
      roi(g, "bang", hop(0.03, 0.05, 0.075, DEN, 0, -0.05, -0.085, 0.004));
      const kh = ong(0.0055, 0.0055, 0.07, XAM, 0.035, 0.022, 0.05, 8); kh.rotation.set(0, 0, -1.1); const nb = new T.Mesh(new T.SphereGeometry(0.0125, 10, 8), DEN); nb.position.set(0.066, 0.006, 0.05); roi(g, "khoa", kh, nb);
      // kính ngắm lớn
      g.add(ong(0.0165, 0.0165, 0.2, DEN, 0, 0.09, -0.05), ong(0.03, 0.0175, 0.05, DEN, 0, 0.09, -0.17), ong(0.03, 0.03, 0.06, DEN, 0, 0.09, -0.222), ong(0.0175, 0.022, 0.03, DEN, 0, 0.09, 0.062), ong(0.022, 0.022, 0.05, DEN, 0, 0.09, 0.1), ong(0.026, 0.026, 0.002, KINH, 0, 0.09, -0.2525), ong(0.019, 0.019, 0.002, KINH, 0, 0.09, 0.1255));
      const nut = tru(0.012, 0.013, 0.03, DEN); nut.position.set(0, 0.112, -0.04); const nut2 = tru(0.012, 0.013, 0.03, DEN); nut2.rotation.z = Math.PI / 2; nut2.position.set(0.026, 0.09, -0.04); g.add(nut, nut2);
      for (const z of [-0.11, 0.02]) g.add(hop(0.038, 0.034, 0.016, THEP, 0, 0.078, z, 0.004)); ray(g, 0.05, -0.15, 0.055);
      for (const s of [-1, 1]) g.add(ong(0.005, 0.005, 0.2, XAM, s * 0.02, -0.026, -0.4, 8)); g.add(hop(0.05, 0.016, 0.03, DEN, 0, -0.018, -0.3, 0.004));
    },
    smg(g) {
      g.add(ong(0.0185, 0.0185, 0.3, THEP, 0, 0.04, -0.03), hop(0.034, 0.036, 0.25, THEP, 0, 0.024, -0.02, 0.006), hop(0.031, 0.036, 0.13, DEN, 0, -0.004, -0.012, 0.007)); // thân, cụm cò nhựa
      g.add(ong(0.0215, 0.025, 0.15, DEN, 0, 0.032, -0.252, 10), ong(0.0105, 0.0105, 0.2, THEP, 0, 0.066, -0.22, 10), hop(0.03, 0.006, 0.012, DEN, -0.014, 0.068, -0.235, 0.002)); // ốp tay, ống lên đạn
      for (let i = 0; i < 4; i++) for (const e of [-1, 1]) g.add(hop(0.004, 0.02, 0.006, THEP, e * 0.0235, 0.03, -0.2 - i * 0.03, 0.001));
      g.add(ong(0.0085, 0.0085, 0.05, THEP, 0, 0.04, -0.345), ong(0.0125, 0.0125, 0.022, DEN, 0, 0.04, -0.372, 10));
      const vong = new T.Mesh(new T.TorusGeometry(0.0135, 0.0025, 8, 18), THEP); vong.position.set(0, 0.092, -0.318); g.add(vong, hop(0.003, 0.018, 0.004, XAM, 0, 0.086, -0.318, 0.001), hop(0.012, 0.028, 0.012, THEP, 0, 0.066, -0.318, 0.002)); // đầu ruồi trong vòng
      const tr = tru(0.011, 0.011, 0.02, THEP); tr.rotation.z = Math.PI / 2; tr.position.set(0, 0.071, 0.075); g.add(tr, hop(0.024, 0.012, 0.03, THEP, 0, 0.062, 0.075, 0.003)); for (const e of [-1, 1]) g.add(hop(0.004, 0.014, 0.012, THEP, e * 0.0075, 0.085, 0.075, 0.001)); // khe ngắm
      roi(g, "bang", tam([[0.08, 0.004], [0.122, 0.004], [0.136, -0.08], [0.168, -0.155], [0.132, -0.17], [0.098, -0.085]], 0.021, THEP, 0, 0.003)); g.add(hop(0.028, 0.022, 0.05, THEP, 0, 0.004, -0.1, 0.003)); // băng cong
      g.add(coSung(DEN)); coCo(g, -0.045);
      g.add(tam([[-0.11, 0.056], [-0.29, 0.052], [-0.3, -0.075], [-0.268, -0.078], [-0.2, -0.004], [-0.11, 0.004]], 0.033, DEN, 0, 0.007), hop(0.034, 0.128, 0.01, DEN, 0, -0.011, 0.302, 0.004));
    },
    shotgun(g) {
      g.add(hop(0.035, 0.062, 0.21, THEP, 0, 0.018, -0.07, 0.009), hop(0.004, 0.026, 0.07, XAM, 0.0165, 0.026, -0.075, 0.001));
      g.add(ong(0.0115, 0.0125, 0.52, THEP, 0, 0.036, -0.43), ong(0.0128, 0.0128, 0.42, THEP, 0, 0.007, -0.38), ong(0.0145, 0.0145, 0.03, THEP, 0, 0.007, -0.595, 12), hop(0.026, 0.044, 0.01, THEP, 0, 0.022, -0.575, 0.003), hop(0.005, 0.004, 0.005, VO, 0, 0.05, -0.68, 0.001));
      roi(g, "bom", ong(0.0225, 0.0225, 0.17, GO, 0, 0.008, -0.32, 14), ...Array.from({ length: 7 }, (_, i) => ong(0.0236, 0.0236, 0.006, GO, 0, 0.008, -0.262 - i * 0.02, 14))); // ốp bơm có rãnh
      g.add(tam([[0.035, 0.036], [0.035, -0.014], [-0.01, -0.03], [-0.055, -0.052], [-0.1, -0.05], [-0.29, -0.1], [-0.3, 0.022], [-0.11, 0.024], [-0.05, 0.034]], 0.036, GO, 0, 0.008), hop(0.037, 0.126, 0.018, DEN, 0, -0.04, 0.304, 0.006)); coCo(g, -0.03);
      const DO = vat(0x9a1c16, "nhua"); for (let i = 0; i < 5; i++) { const v = tru(0.0098, 0.0098, 0.05, DO, 10), k = tru(0.0101, 0.0101, 0.014, VO, 10); v.position.set(-0.03, 0.026, -0.018 - i * 0.0225); k.position.set(-0.03, 0.002, -0.018 - i * 0.0225); g.add(v, k); } g.add(hop(0.006, 0.03, 0.125, DEN, -0.02, 0.018, -0.063, 0.002)); // đạn dự trữ gài hông
    },
    dmr(g) {
      g.add(hop(0.033, 0.046, 0.25, THEP, 0, 0.018, -0.06, 0.005), hop(0.03, 0.02, 0.21, THEP, 0, 0.047, -0.045, 0.008), hop(0.037, 0.046, 0.25, GO, 0, 0.022, -0.31, 0.011), hop(0.03, 0.022, 0.23, GO, 0, 0.055, -0.3, 0.009));
      for (let i = 0; i < 6; i++) for (const e of [-1, 1]) g.add(hop(0.003, 0.008, 0.024, DEN, e * 0.0185, 0.032, -0.215 - i * 0.036, 0.001));
      g.add(ong(0.0082, 0.0105, 0.36, THEP, 0, 0.026, -0.61), ong(0.0125, 0.0115, 0.075, THEP, 0, 0.026, -0.82, 10), ong(0.0075, 0.0075, 0.12, THEP, 0, 0.052, -0.47, 8), hop(0.012, 0.045, 0.014, THEP, 0, 0.055, -0.73, 0.002), hop(0.02, 0.04, 0.02, THEP, 0, 0.038, -0.53, 0.003));
      roi(g, "bang", tam([[0.055, -0.004], [0.12, -0.004], [0.128, -0.07], [0.07, -0.082]], 0.027, THEP, 0, 0.004)); coCo(g, -0.036);
      g.add(tam([[0.012, 0], [-0.05, 0.004], [-0.066, -0.1], [-0.018, -0.108]], 0.032, GO, 0, 0.007), tam([[-0.045, 0.034], [-0.3, 0.02], [-0.3, -0.012], [-0.06, 0.0]], 0.032, GO, 0, 0.007), tam([[-0.04, -0.078], [-0.3, -0.098], [-0.3, -0.07], [-0.05, -0.052]], 0.03, GO, 0, 0.007), tam([[-0.27, 0.024], [-0.312, 0.022], [-0.318, -0.105], [-0.272, -0.098]], 0.034, GO, 0, 0.007), hop(0.034, 0.128, 0.008, DEN, 0, -0.041, 0.319, 0.003)); // báng rỗng
      g.add(ong(0.0145, 0.0145, 0.16, DEN, 0, 0.094, -0.05), ong(0.0205, 0.0155, 0.05, DEN, 0, 0.094, -0.15), ong(0.0205, 0.0205, 0.045, DEN, 0, 0.094, -0.195), ong(0.017, 0.0145, 0.03, DEN, 0, 0.094, 0.045), ong(0.019, 0.019, 0.055, DEN, 0, 0.094, 0.085), ong(0.0175, 0.0175, 0.002, KINH, 0, 0.094, -0.2185), ong(0.016, 0.016, 0.002, KINH, 0, 0.094, 0.1135));
      const n = tru(0.011, 0.012, 0.028, DEN); n.position.set(0, 0.118, -0.05); g.add(n, hop(0.012, 0.045, 0.09, DEN, -0.017, 0.07, -0.045, 0.004), hop(0.03, 0.024, 0.032, DEN, -0.012, 0.075, -0.1, 0.004));
    },
    lmg(g) {
      g.add(hop(0.044, 0.062, 0.32, THEP, 0, 0.016, -0.08, 0.006), hop(0.046, 0.026, 0.2, THEP, 0, 0.058, -0.09, 0.006), hop(0.012, 0.012, 0.16, XAM, 0.027, 0.03, -0.1, 0.002));
      g.add(ong(0.0115, 0.0155, 0.5, THEP, 0, 0.034, -0.49), ong(0.0165, 0.0125, 0.06, THEP, 0, 0.034, -0.765, 10), ong(0.0115, 0.0115, 0.32, THEP, 0, -0.004, -0.4, 10), hop(0.022, 0.05, 0.022, THEP, 0, 0.016, -0.55, 0.004), hop(0.012, 0.05, 0.012, THEP, 0, 0.068, -0.7, 0.002));
      for (let i = 0; i < 6; i++) { const v = ong(0.0175, 0.0175, 0.006, THEP, 0, 0.034, -0.27 - i * 0.03, 12); g.add(v); }
      g.add(hop(0.03, 0.012, 0.012, THEP, 0.03, 0.058, -0.26, 0.002), hop(0.022, 0.02, 0.1, GO, 0.05, 0.06, -0.24, 0.008)); // quai xách
      for (const e of [-1, 1]) { g.add(ong(0.006, 0.006, 0.28, XAM, e * 0.02, -0.02, -0.42, 8), hop(0.018, 0.01, 0.03, XAM, e * 0.02, -0.022, -0.275, 0.003)); } // chân chống gập
      roi(g, "bang", hop(0.078, 0.1, 0.16, OLIVE, 0.0, -0.075, -0.13, 0.008), hop(0.082, 0.012, 0.164, OLIVE, 0, -0.03, -0.13, 0.004), hop(0.03, 0.014, 0.004, XAM, 0, -0.05, -0.212, 0.002)); // hộp 100 viên
      for (let i = 0; i < 6; i++) { const a = i / 5, v = ong(0.0032, 0.0056, 0.052, VO, 0.036 + Math.sin(a * 2.4) * 0.014, -0.02 + a * 0.07, -0.13, 8); g.add(v); } // dây đạn
      g.add(tam([[0.012, -0.004], [-0.045, 0.0], [-0.062, -0.1], [-0.016, -0.106]], 0.032, GO, 0, 0.007)); coCo(g, -0.036);
      g.add(tam([[-0.075, 0.042], [-0.3, 0.03], [-0.3, 0.0], [-0.075, 0.002]], 0.036, GO, 0, 0.007), tam([[-0.1, 0.008], [-0.3, -0.088], [-0.3, -0.056], [-0.16, 0.008]], 0.034, GO, 0, 0.006), tam([[-0.272, 0.034], [-0.31, 0.032], [-0.316, -0.095], [-0.276, -0.086]], 0.038, GO, 0, 0.007), hop(0.038, 0.13, 0.008, DEN, 0, -0.03, 0.317, 0.003));
    },
    aug(g) { // băng đạn nằm sau tay cầm, thân nhựa liền báng
      g.add(tam([[0.09, 0.03], [0.09, -0.006], [0.02, -0.012], [-0.06, -0.022], [-0.2, -0.035], [-0.31, -0.075], [-0.33, 0.045], [-0.1, 0.055], [0.02, 0.05]], 0.04, OLIVE, 0, 0.009), hop(0.037, 0.12, 0.012, DEN, 0, -0.012, 0.332, 0.005));
      g.add(ong(0.0095, 0.0115, 0.33, THEP, 0, 0.03, -0.25), ong(0.013, 0.012, 0.06, DEN, 0, 0.03, -0.43, 10), ong(0.008, 0.008, 0.12, THEP, 0, 0.052, -0.17, 8), hop(0.03, 0.03, 0.1, THEP, 0, 0.034, -0.12, 0.005)); for (let i = 0; i < 4; i++) g.add(ong(0.0142, 0.0142, 0.004, DEN, 0, 0.03, -0.41 - i * 0.012, 10));
      const cam = tam([[0.2, 0.012], [0.225, 0.012], [0.222, -0.085], [0.196, -0.085]], 0.024, OLIVE, 0, 0.006); g.add(cam); // tay cầm trước gập được
      roi(g, "bang", tam([[-0.11, -0.02], [-0.165, -0.026], [-0.155, -0.11], [-0.135, -0.185], [-0.085, -0.175], [-0.1, -0.1]], 0.024, XAM, 0, 0.004));
      g.add(coSung(OLIVE), hop(0.026, 0.006, 0.1, OLIVE, 0, -0.082, -0.06, 0.003), hop(0.022, 0.07, 0.006, OLIVE, 0, -0.048, -0.108, 0.003), hop(0.004, 0.02, 0.006, XAM, 0, -0.018, -0.03, 0.001));
      g.add(hop(0.02, 0.03, 0.14, DEN, 0, 0.066, -0.03, 0.005), ong(0.0155, 0.0155, 0.17, DEN, 0, 0.094, -0.03), ong(0.02, 0.0155, 0.03, DEN, 0, 0.094, -0.125), ong(0.0175, 0.0175, 0.002, KINH, 0, 0.094, -0.141), ong(0.0185, 0.0165, 0.03, DEN, 0, 0.094, 0.065), ong(0.0145, 0.0145, 0.002, KINH, 0, 0.094, 0.081));
    },
    p90(g) { // thân dẹt, băng đạn trong nằm dọc trên nóc
      g.add(tam([[0.16, 0.036], [0.16, 0.002], [0.125, -0.018], [0.1, -0.075], [0.055, -0.085], [0.045, -0.03], [0.012, -0.02], [-0.004, -0.09], [-0.05, -0.095], [-0.06, -0.035], [-0.12, -0.06], [-0.25, -0.075], [-0.26, 0.04]], 0.046, DEN, 0, 0.01), hop(0.044, 0.108, 0.01, XAM, 0, -0.018, 0.262, 0.004));
      g.add(ong(0.0095, 0.0095, 0.07, THEP, 0, 0.02, -0.19), ong(0.0125, 0.0125, 0.03, DEN, 0, 0.02, -0.225, 10), hop(0.004, 0.02, 0.006, XAM, 0, -0.03, -0.028, 0.001));
      const NHUA = vat(0x6a5a34, "nhua", { nham: 0.25 }); roi(g, "bang", hop(0.032, 0.022, 0.29, NHUA, 0, 0.054, 0.08, 0.005), ...Array.from({ length: 13 }, (_, i) => ong(0.0035, 0.0045, 0.024, VO, 0, 0.0665, -0.045 + i * 0.02, 8)));
      g.add(hop(0.034, 0.034, 0.05, DEN, 0, 0.058, -0.11, 0.004), hop(0.004, 0.04, 0.04, DEN, -0.019, 0.093, -0.11, 0.001), hop(0.004, 0.04, 0.04, DEN, 0.019, 0.093, -0.11, 0.001), hop(0.042, 0.005, 0.04, DEN, 0, 0.114, -0.11, 0.001)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(hop(0.003, 0.014, 0.004, XAM, s * 0.0235, -0.005, 0.16 + i * 0.014, 0.001));
    },
    saiga(g) { // dáng AK, băng đạn hoa cải to
      SUNG.ak(g); g.remove(...g.children.filter((o) => o.name === "bang")); g.add(ong(0.0135, 0.015, 0.27, THEP, 0, 0.028, -0.47), ong(0.018, 0.018, 0.05, DEN, 0, 0.028, -0.63, 12), hop(0.04, 0.05, 0.17, DEN, 0, 0.022, -0.25, 0.01));
      roi(g, "bang", tam([[0.05, -0.006], [0.13, -0.006], [0.142, -0.09], [0.158, -0.165], [0.085, -0.182], [0.062, -0.09]], 0.034, DEN, 0, 0.005), tam([[0.155, -0.162], [0.158, -0.178], [0.082, -0.196], [0.082, -0.18]], 0.038, XAM, 0, 0.003)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(hop(0.004, 0.008, 0.024, XAM, s * 0.021, 0.022, -0.19 - i * 0.036, 0.001));
    },
    vss(g) { // nòng bọc trong ống giảm thanh to, báng gỗ rỗng, kính trên thân
      g.add(hop(0.034, 0.048, 0.22, THEP, 0, 0.018, -0.05, 0.005), hop(0.03, 0.018, 0.19, THEP, 0, 0.047, -0.04, 0.008), hop(0.036, 0.042, 0.13, DEN, 0, 0.02, -0.22, 0.009), ong(0.0215, 0.0215, 0.34, DEN, 0, 0.028, -0.44, 18), ong(0.0225, 0.0225, 0.012, THEP, 0, 0.028, -0.29, 18), ong(0.007, 0.007, 0.003, THEP, 0, 0.028, -0.611, 10), hop(0.006, 0.022, 0.01, THEP, 0, 0.058, -0.57, 0.002));
      roi(g, "bang", tam([[0.055, -0.004], [0.11, -0.004], [0.122, -0.085], [0.068, -0.095]], 0.024, DEN, 0, 0.004)); coCo(g, -0.036);
      g.add(tam([[0.012, 0], [-0.05, 0.004], [-0.066, -0.1], [-0.018, -0.108]], 0.03, GO, 0, 0.007), tam([[-0.045, 0.034], [-0.27, 0.022], [-0.27, -0.008], [-0.06, 0.002]], 0.03, GO, 0, 0.007), tam([[-0.04, -0.078], [-0.27, -0.092], [-0.27, -0.066], [-0.05, -0.052]], 0.028, GO, 0, 0.007), hop(0.034, 0.128, 0.02, DEN, 0, -0.034, 0.278, 0.006));
      g.add(ong(0.0145, 0.0145, 0.15, DEN, 0, 0.094, -0.04), ong(0.02, 0.0155, 0.04, DEN, 0, 0.094, -0.13), ong(0.0185, 0.0185, 0.05, DEN, 0, 0.094, 0.06), ong(0.017, 0.017, 0.002, KINH, 0, 0.094, -0.151), ong(0.0155, 0.0155, 0.002, KINH, 0, 0.094, 0.086), hop(0.012, 0.04, 0.08, DEN, -0.015, 0.07, -0.04, 0.004));
    },
    cungno(g) { // nỏ: thân dài, hai cánh cung cong về sau, dây, mũi tên trên rãnh
      g.add(tam([[0.36, 0.024], [0.36, -0.004], [0.1, -0.02], [0.04, -0.014], [-0.01, -0.014], [-0.03, -0.1], [-0.068, -0.096], [-0.06, -0.02], [-0.14, -0.03], [-0.28, -0.08], [-0.29, 0.035], [-0.1, 0.03]], 0.034, GO, 0, 0.007), hop(0.036, 0.12, 0.012, DEN, 0, -0.022, 0.292, 0.004), hop(0.02, 0.008, 0.36, THEP, 0, 0.03, -0.18, 0.002), hop(0.05, 0.034, 0.05, DEN, 0, 0.012, -0.36, 0.006)); coCo(g, -0.03);
      for (const s of [-1, 1]) {
        const cong = new T.CatmullRomCurve3([V(s * 0.02, 0.014, -0.37), V(s * 0.12, 0.014, -0.385), V(s * 0.22, 0.014, -0.35), V(s * 0.275, 0.014, -0.29)]); g.add(new T.Mesh(new T.TubeGeometry(cong, 14, 0.0095, 8), DEN));
        const nua = tru(0.013, 0.013, 0.02, XAM, 12); nua.position.set(s * 0.275, 0.014, -0.29); const day = new T.Mesh(new T.TubeGeometry(new T.LineCurve3(V(s * 0.275, 0.018, -0.29), V(0, 0.036, -0.1)), 1, 0.0018, 5), XAM); g.add(nua, day);
      }
      const DO = vat(0x9a1c16, "nhua"); roi(g, "bang", ong(0.0038, 0.0038, 0.32, DEN, 0, 0.04, -0.26, 8), ong(0.0005, 0.0065, 0.03, XAM, 0, 0.04, -0.435, 8), hop(0.002, 0.018, 0.045, DO, 0, 0.046, -0.13, 0.0005), hop(0.02, 0.002, 0.045, DO, 0, 0.04, -0.13, 0.0005));
      g.add(hop(0.018, 0.034, 0.08, DEN, 0, 0.058, 0.02, 0.004), ong(0.0145, 0.0145, 0.15, DEN, 0, 0.09, 0.01), ong(0.019, 0.0155, 0.03, DEN, 0, 0.09, -0.075), ong(0.0165, 0.0165, 0.002, KINH, 0, 0.09, -0.091), ong(0.0175, 0.0175, 0.03, DEN, 0, 0.09, 0.095), ong(0.015, 0.015, 0.002, KINH, 0, 0.09, 0.111));
    },
    barrett(g) { // nòng dài, loa hãm giật hình mũi tên, chân chống, băng hộp to
      g.add(hop(0.046, 0.05, 0.4, THEP, 0, 0.034, -0.1, 0.006), hop(0.04, 0.05, 0.3, CAT, 0, -0.004, -0.05, 0.007), ong(0.021, 0.024, 0.2, THEP, 0, 0.036, -0.4), ong(0.0135, 0.0165, 0.45, THEP, 0, 0.036, -0.72)); for (let i = 0; i < 6; i++) g.add(ong(0.0185, 0.0185, 0.008, THEP, 0, 0.036, -0.53 - i * 0.03, 12), hop(0.048, 0.01, 0.022, DEN, 0, 0.044, -0.19 - i * 0.02, 0.002));
      g.add(tam([[0.94, 0.05], [0.99, 0.062], [1.03, 0.05], [1.03, 0.022], [0.99, 0.01], [0.94, 0.022]], 0.062, DEN, 0, 0.005), hop(0.066, 0.02, 0.01, XAM, 0, 0.036, -0.975, 0.002)); roi(g, "bang", hop(0.032, 0.12, 0.1, THEP, 0, -0.08, -0.15, 0.005), hop(0.036, 0.012, 0.106, DEN, 0, -0.142, -0.15, 0.003));
      g.add(coSung(DEN)); coCo(g, -0.045); g.add(tam([[-0.1, 0.058], [-0.31, 0.05], [-0.31, -0.02], [-0.1, 0.01]], 0.036, CAT, 0, 0.007), hop(0.04, 0.14, 0.022, DEN, 0, 0, 0.325, 0.007), hop(0.024, 0.06, 0.02, CAT, 0, -0.05, 0.27, 0.005)); ray(g, 0.08, -0.28, 0.062);
      for (const s of [-1, 1]) g.add(ong(0.0065, 0.0065, 0.26, XAM, s * 0.027, -0.012, -0.46, 8), hop(0.018, 0.016, 0.03, DEN, s * 0.027, -0.012, -0.6, 0.003)); g.add(hop(0.07, 0.024, 0.03, DEN, 0, 0.006, -0.32, 0.004));
      g.add(ong(0.0175, 0.0175, 0.24, DEN, 0, 0.1, -0.06), ong(0.031, 0.018, 0.05, DEN, 0, 0.1, -0.2), ong(0.031, 0.031, 0.07, DEN, 0, 0.1, -0.26), ong(0.023, 0.0185, 0.05, DEN, 0, 0.1, 0.085), ong(0.027, 0.027, 0.002, KINH, 0, 0.1, -0.296), ong(0.02, 0.02, 0.002, KINH, 0, 0.1, 0.111)); for (const z of [-0.13, 0.02]) g.add(hop(0.04, 0.036, 0.018, THEP, 0, 0.082, z, 0.004)); const n = tru(0.012, 0.013, 0.03, DEN); n.position.set(0, 0.124, -0.05); g.add(n);
    },
    pistol(g) {
      roi(g, "bang", tam([[0.006, -0.004], [0.036, -0.004], [0.01, -0.102], [-0.028, -0.102]], 0.02, THEP, 0, 0.003), tam([[0.014, -0.1], [-0.036, -0.1], [-0.038, -0.11], [0.012, -0.11]], 0.027, DEN, 0, 0.002));
      g.add(hop(0.026, 0.032, 0.178, THEP, 0, 0.026, -0.05, 0.004), hop(0.024, 0.02, 0.15, DEN, 0, 0.001, -0.055, 0.003), tam([[0.01, 0.0], [0.046, 0.0], [0.018, -0.1], [-0.034, -0.1]], 0.027, DEN, 0, 0.005)); coCo(g, -0.062);
      for (let i = 0; i < 5; i++) g.add(hop(0.0275, 0.022, 0.003, DEN, 0, 0.026, 0.015 + i * 0.006, 0.0005));
      g.add(ong(0.0165, 0.0165, 0.17, DEN, 0, 0.026, -0.225, 16), ong(0.0172, 0.0172, 0.012, XAM, 0, 0.026, -0.146, 16), hop(0.004, 0.008, 0.006, XAM, 0, 0.046, -0.13, 0.001), hop(0.018, 0.008, 0.008, DEN, 0, 0.046, 0.032, 0.001), hop(0.004, 0.01, 0.03, XAM, 0.0135, 0.03, -0.05, 0.001));
    },
    tay() {}, // không cầm gì, chỉ có hai bàn tay
    knife(g) {
      const LUOI = vat(0xb9c0c4, "thep", { kim: 1, nham: 0.25 });
      g.add(tam([[0.05, 0.014], [0.2, 0.014], [0.245, -0.006], [0.215, -0.018], [0.05, -0.018]], 0.0045, LUOI, 0, 0.0018), hop(0.009, 0.045, 0.008, DEN, 0, 0, -0.045, 0.002), hop(0.024, 0.03, 0.105, DEN, 0, 0, 0.012, 0.008), hop(0.026, 0.032, 0.01, THEP, 0, 0, 0.068, 0.003));
    },
    grenade(g) {
      const q = new T.Mesh(new T.SphereGeometry(0.032, 18, 14), vat(0x47502f, "son", { co: 6 })); q.scale.y = 1.12; g.add(q);
      const c = tru(0.012, 0.014, 0.022, XAM); c.position.y = 0.044; const r = new T.Mesh(new T.TorusGeometry(0.012, 0.0015, 6, 16), XAM); r.position.set(0.02, 0.052, 0);
      g.add(c, r, hop(0.011, 0.004, 0.03, OLIVE, 0, 0.056, 0.008, 0.001), tam([[-0.02, 0.055], [-0.036, 0.03], [-0.038, -0.018], [-0.034, -0.018], [-0.032, 0.028], [-0.018, 0.05]], 0.011, OLIVE, 0, 0.001));
    },
    khoi(g) { // lựu đạn khói: ống sơn xám có vạch xanh
      const than = tru(0.03, 0.03, 0.115, vat(0x6f7a78, "son", { co: 6 }), 20), vach = tru(0.0305, 0.0305, 0.02, vat(0x3f8f5a, "son"), 20); vach.position.y = 0.02;
      const c = tru(0.012, 0.014, 0.022, XAM); c.position.y = 0.068; const r = new T.Mesh(new T.TorusGeometry(0.012, 0.0015, 6, 16), XAM); r.position.set(0.02, 0.074, 0);
      g.add(than, vach, c, r, hop(0.011, 0.004, 0.03, OLIVE, 0, 0.079, 0.008, 0.001), hop(0.011, 0.075, 0.004, OLIVE, 0, 0.042, 0.034, 0.001));
    },
    bang(g) { // cuộn băng và túi cứu thương
      const TR = vat(0xe9e4d6, "vai", { co: 6 }), cuon = tru(0.032, 0.032, 0.05, TR, 22), loi = tru(0.01, 0.01, 0.052, DEN, 12); cuon.rotation.z = loi.rotation.z = Math.PI / 2;
      g.add(cuon, loi, hop(0.046, 0.002, 0.09, TR, 0, -0.031, -0.04, 0.0005));
    },
    c4(g) {
      const B = vat(0xb7ad8c, "vai", { co: 4 }), BD = vat(0x23251f, "nhua");
      for (const x of [-0.052, 0, 0.052]) g.add(hop(0.05, 0.04, 0.17, B, x, 0, 0, 0.006));
      for (const z of [-0.05, 0.05]) g.add(hop(0.162, 0.045, 0.018, BD, 0, 0, z, 0.004));
      g.add(hop(0.075, 0.018, 0.055, BD, 0.0, 0.03, 0, 0.004), hop(0.045, 0.004, 0.02, vat(0x7c1010, "nhua", { nham: 0.2 }), 0.004, 0.04, -0.006, 0.001));
      for (const [x, c] of [[-0.03, 0xb02020], [0.03, 0x2050b0]]) { const t = new T.Mesh(new T.TorusGeometry(0.03, 0.002, 6, 12, Math.PI), vat(c, "nhua")); t.position.set(x, 0.022, 0.03); t.rotation.y = 0.5; g.add(t); }
    },
    binoc(g) {
      for (const x of [-0.034, 0.034]) g.add(ong(0.027, 0.021, 0.085, DEN, x, 0, -0.045), ong(0.029, 0.029, 0.02, DEN, x, 0, -0.09), ong(0.018, 0.021, 0.05, DEN, x, 0, 0.02), ong(0.02, 0.02, 0.018, DEN, x, 0, 0.05), ong(0.025, 0.025, 0.002, KINH, x, 0, -0.1), hop(0.03, 0.034, 0.05, OLIVE, x, 0, -0.02, 0.008));
      g.add(hop(0.035, 0.02, 0.05, DEN, 0, 0.004, -0.02, 0.004));
    },
  };
  const khuon = new Map(), khuonRoi = new Map(), timGop = (g) => g.children.find((o) => o.name === "gop");
  function phuSon(g, son) { // phủ màu lên phần nhựa và gỗ (vàng kim thì phủ cả thép)
    const c = [son.mau, son.mau2].map((m) => new T.Color(m));
    g.traverse((o) => {
      const v = o.geometry?.attributes.aV, m = o.geometry?.attributes.color, p = o.geometry?.attributes.position; if (!v) return;
      for (let i = 0; i < v.count; i++) if (son.kim || v.getY(i) < 0.5) {
        const k = Math.sin(p.getZ(i) * 46 + p.getY(i) * 60) > 0.25 ? 1 : 0; // vệt đậm nhạt dọc thân súng
        m.setXYZ(i, c[k].r, c[k].g, c[k].b); if (son.kim) { v.setY(i, 0.9); v.setZ(i, 0.3); }
      }
    });
  }
  function sung(ten, son) { // dựng một lần, nhân bản dùng chung hình
    const khoa = ten + (son?.ma || "");
    if (!khuon.has(khoa)) { const g = new T.Group(); SUNG[ten](g); const gop = timGop(D.gopVat(kho, g)); if (son) phuSon(gop, son); khuon.set(khoa, gop); }
    const m = khuon.get(khoa).clone(); m.onBeforeRender = khuon.get(khoa).onBeforeRender;
    return m;
  }
  // Như sung() nhưng các phần cử động được để riêng: nhóm con tên "bang", "bom", "khoa".
  function sungRoi(ten, son) { // son: màu sơn chọn trong hồ sơ
    const khoa = ten + (son?.ma || "");
    if (!khuonRoi.has(khoa)) {
      const g = new T.Group(); SUNG[ten](g);
      const con = g.children.filter((o) => o.isGroup && o.name);
      D.gopVat(kho, g, con); for (const c of con) D.gopVat(kho, c);
      if (son) phuSon(g, son);
      khuonRoi.set(khoa, g);
    }
    const goc = khuonRoi.get(khoa), m = goc.clone(), A = [], B = [];
    goc.traverse((o) => A.push(o)); m.traverse((o) => B.push(o)); B.forEach((o, i) => { o.onBeforeRender = A[i].onBeforeRender; });
    return m;
  }

  // Phụ kiện nhìn thấy được trên súng của mình: ống giảm thanh, bù giật ở đầu nòng, kính 3× trên thân (tb: xem DO trong ../chien-dich.js).
  let doGan = null;
  function phuKien(than, w, tb) {
    doGan ??= { giam: [ong(0.0175, 0.0175, 0.15, DEN, 0, 0, -0.055, 14), ong(0.0185, 0.0185, 0.012, THEP, 0, 0, 0.014, 14)], bu: [ong(0.0155, 0.0155, 0.055, THEP, 0, 0, -0.012, 10), hop(0.036, 0.008, 0.012, DEN, 0, 0, -0.02, 0.002)], kinh: [ong(0.013, 0.013, 0.1, THEP, 0, 0, -0.06, 20), ong(0.0185, 0.0185, 0.03, THEP, 0, 0, -0.12, 20), ong(0.0165, 0.0165, 0.025, THEP, 0, 0, 0, 20), ong(0.0145, 0.0145, 0.002, KINH, 0, 0, 0.0135, 20), ong(0.0165, 0.0165, 0.002, KINH, 0, 0, -0.136, 20), hop(0.012, 0.01, 0.014, THEP, 0, 0.016, -0.06, 0.002), hop(0.02, 0.03, 0.05, DEN, 0, -0.028, -0.06, 0.003)] };
    const d = DAT[w], lap = (ds, x, y, z) => { const n = new T.Group(); n.position.set(x, y, z); for (const m of ds) n.add(m.clone()); than.add(n); };
    if (tb[0]) lap(tb[0] === 1 ? doGan.giam : doGan.bu, ...d.nong);
    if (window.ChienDich.doSung(w, { spread: [0, 0] }, tb).zoom === 3) lap(doGan.kinh, 0, -d.ngam[1], 0);
  }

  // ---------- Khung xương ----------
  const GOC = gltf.scene, BO = ["Idle", "Walk", "Run"].map((n) => gltf.animations.find((a) => a.name === n)), NGON = ["Thumb", "Index", "Middle", "Ring", "Pinky"];
  GOC.updateMatrixWorld(true);
  const xuong = (g) => { const b = {}; g.traverse((o) => { if (o.name.startsWith("mixamorig")) b[o.name.replace(/^mixamorig:?/, "")] = o; }); return b; };
  const A = V(), B = V(), C = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), M1 = new T.Matrix4(), M2 = new T.Matrix4();
  function xoay(b, q) { b.parent.getWorldQuaternion(q2); q3.copy(q2).invert(); b.quaternion.premultiply(q2).premultiply(q).premultiply(q3); b.updateWorldMatrix(false, true); } // xoay thêm theo hệ thế giới
  const huong = (b, con, dich) => { b.getWorldPosition(A); con.getWorldPosition(B); xoay(b, q1.setFromUnitVectors(B.sub(A).normalize(), C.copy(dich).sub(A).normalize())); };
  // Hai khúc xương (tay hoặc chân) vươn tới đích, khuỷu gập về phía cuc.
  function ik(b1, b2, b3, dich, cuc) {
    const S = b1.getWorldPosition(V()), E = b2.getWorldPosition(V()), H = b3.getWorldPosition(V()), a = S.distanceTo(E), b = E.distanceTo(H), d = dich.clone().sub(S), l = Math.min(d.length(), (a + b) * 0.999), n = d.normalize();
    const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), p = cuc.clone().addScaledVector(n, -cuc.dot(n)).normalize();
    huong(b1, b2, S.clone().addScaledVector(n, x).addScaledVector(p, h)); huong(b2, b3, S.addScaledVector(n, l));
  }
  // Bàn tay: ngón chỉ theo f, lòng bàn tay quay về p (hệ thế giới), nắm các ngón theo góc nam.
  function banTay(X, ben, f, p, nam, cai = 0.75) {
    const h = X[ben + "Hand"], P = (n) => X[ben + "Hand" + n].getWorldPosition(V()), o = h.getWorldPosition(V());
    const f0 = P("Middle1").sub(o).normalize(), n0 = P("Index1").sub(P("Pinky1")).cross(f0).normalize().multiplyScalar(ben === "Right" ? 1 : -1); // pháp tuyến lòng bàn tay hiện tại
    n0.addScaledVector(f0, -n0.dot(f0)).normalize(); const n1 = p.clone().addScaledVector(f, -p.dot(f)).normalize();
    M1.makeBasis(f0, n0, V().crossVectors(f0, n0)); M2.makeBasis(f, n1, V().crossVectors(f, n1)); xoay(h, q1.setFromRotationMatrix(M2.multiply(M1.transpose())));
    const truc = V().crossVectors(f, n1).normalize();
    for (const n of NGON) for (let i = 1; i < 4; i++) { const b = X[ben + "Hand" + n + i]; if (!b) continue; if (n === "Thumb") { // ngón cái ôm dọc thân súng: chỉ tới trước, khép dần về phía lòng bàn tay
        const sau = X[ben + "HandThumb" + (i + 1)]; if (sau) huong(b, sau, b.getWorldPosition(V()).addScaledVector(f, 1).addScaledVector(n1, i === 1 ? 0.2 : 0.55 * cai)); continue;
      }
      const g = (n === "Index" && ben === "Right" ? nam[1] : nam[0]) * (i === 1 ? 0.85 : i === 2 ? 1.1 : 0.8); xoay(b, q1.setFromAxisAngle(truc, g)); }
  }
  // Chỗ hai tay nắm trên từng món (theo toạ độ súng): [vị trí cổ tay, hướng ngón, hướng lòng bàn tay, độ nắm].
  const NAM = {
    rifle: { R: [[0.03, -0.05, 0.075], [-0.12, -0.25, -1], [-1, 0, 0.1], [1.25, 0.5]], L: [[-0.045, -0.035, -0.2], [0.55, 0.05, -0.85], [0.3, 1, 0], [0.95, 0.95]] },
    sniper: { R: [[0.032, -0.05, 0.1], [-0.12, -0.25, -1], [-1, 0, 0.1], [1.2, 0.5]], L: [[-0.045, -0.075, -0.13], [0.5, 0.05, -0.85], [0.3, 1, 0], [0.8, 0.8]] },
    pistol: { R: [[0.022, -0.055, 0.085], [-0.08, 0.05, -1], [-1, 0, 0], [1.4, 0.5]], L: [[-0.055, -0.075, 0.05], [0.45, 0.12, -0.9], [1, 0.1, 0.3], [1.2, 1.2]] },
    knife: { R: [[0.045, -0.02, 0.06], [-0.35, 0.1, -0.9], [-0.9, 0.1, 0.3], [1.5, 1.5]] },
    tay: { R: [[0.13, 0, 0.03], [-0.3, 0.45, -0.85], [-0.85, 0.1, 0.4], [1.55, 1.55]], L: [[-0.13, 0, 0], [0.3, 0.45, -0.85], [0.85, 0.1, 0.4], [1.55, 1.55]] },
    grenade: { R: [[0.035, -0.055, 0.075], [-0.2, 0.55, -0.8], [-0.7, 0.4, -0.55], [0.95, 0.95]] },
    c4: { R: [[0.12, -0.05, 0.09], [-0.35, 0.05, -0.9], [-0.7, 0.7, 0], [0.6, 0.6]], L: [[-0.12, -0.05, 0.09], [0.35, 0.05, -0.9], [0.7, 0.7, 0], [0.6, 0.6]] },
    binoc: { R: [[0.075, -0.05, 0.05], [-0.25, 0.45, -0.85], [-1, 0.2, 0], [0.9, 0.9]], L: [[-0.075, -0.05, 0.05], [0.25, 0.45, -0.85], [1, 0.2, 0], [0.9, 0.9]] },
  };
  NAM.khoi = NAM.grenade; NAM.bang = { R: NAM.grenade.R, L: [[-0.055, -0.045, 0.05], [0.35, 0.35, -0.85], [0.8, 0.5, 0.2], [0.8, 0.8]] };
  NAM.ak = NAM.smg = NAM.lmg = NAM.rifle; NAM.dmr = { R: NAM.sniper.R, L: [[-0.045, -0.045, -0.22], ...NAM.rifle.L.slice(1)] };
  NAM.saiga = NAM.rifle; NAM.vss = NAM.dmr; NAM.barrett = NAM.cungno = NAM.sniper; NAM.aug = { R: NAM.rifle.R, L: [[-0.045, -0.055, -0.15], ...NAM.rifle.L.slice(1)] }; NAM.p90 = { R: NAM.rifle.R, L: [[-0.042, -0.07, -0.02], ...NAM.rifle.L.slice(1)] };
  NAM.shotgun = { R: [[0.03, -0.035, 0.085], ...NAM.sniper.R.slice(1)], L: [[-0.045, -0.055, -0.24], ...NAM.rifle.L.slice(1)] };
  // Đặt hai tay lên món đồ có ma trận thế giới Ms.
  function camDo(X, Ms, ten, khuyu = { R: V(0.75, -1, 0.2), L: V(-0.5, -1, 0) }) {
    const N = M1.clone().extractRotation(Ms);
    for (const [k, ben] of [["R", "Right"], ["L", "Left"]]) {
      const n = NAM[ten][k]; if (!n) continue;
      ik(X[ben + "Arm"], X[ben + "ForeArm"], X[ben + "Hand"], V(...n[0]).applyMatrix4(Ms), khuyu[k]);
      banTay(X, ben, V(...n[1]).applyMatrix4(N).normalize(), V(...n[2]).applyMatrix4(N).normalize(), n[3]);
    }
  }
  const TAY = ["Left", "Right"].flatMap((s) => ["Shoulder", "Arm", "ForeArm", "Hand", ...NGON.flatMap((n) => [1, 2, 3, 4].map((i) => "Hand" + n + i))].map((n) => s + n)), LUNG = ["Spine", "Spine1", "Spine2", "Neck", "Head"];
  const euler = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, "YXZ"));

  // ---------- Vải áo, giáp ----------
  let nguon = null; GOC.traverse((o) => { if (o.isMesh && o.name === "vanguard_Mesh") nguon = o.material; });
  const aoVat = new Map(), nhat = (c) => { const k = new T.Color(c), l = k.r * 0.3 + k.g * 0.6 + k.b * 0.1; return k.lerp(new T.Color(l, l, l * 0.9), 0.45); }; // vải thật bạc màu hơn màu vẽ
  function ao(mau, mau2 = mau, ran = 0.75) { // vân rằn ri phủ lên ảnh chụp thật của giáp và vải
    const k = mau + "|" + mau2 + ran;
    if (!aoVat.has(k)) {
      const m = nguon.clone(); m.color.set(0xffffff); m.roughness = 0.82; m.metalness = 0;
      m.onBeforeCompile = (h) => {
        Object.assign(h.uniforms, { uX: { value: kho.xay }, uM1: { value: nhat(mau) }, uM2: { value: nhat(mau2) } });
        h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2DArray uX; uniform vec3 uM1, uM2;")
          .replace("#include <map_fragment>", `#include <map_fragment>\n { float l = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); vec3 k = texture(uX, vec3(vMapUv * 2.3, 7.0)).rgb; float a = smoothstep(0.42, 0.56, k.r); vec3 v = texture(uX, vec3(vMapUv * 14.0, 5.0)).rgb; diffuseColor.rgb = mix(uM1, mix(uM2, uM1, a), ${ran.toFixed(2)}) * (0.18 + l * 2.1) * (0.6 + 0.8 * v.g); }`);
      };
      m.customProgramCacheKey = () => "ao" + ran;
      aoVat.set(k, m);
    }
    return aoVat.get(k);
  }
  const KINHMU = new T.MeshStandardMaterial({ color: 0x15181c, roughness: 0.15, metalness: 0.4 });

  // Dáng cầm súng tính một lần trên khung mẫu rồi dùng lại: súng nằm theo xương ngực, tay giữ nguyên góc so với ngực.
  let dangMau = null;
  function tinhDang() {
    const g = NapGLTF.clone(GOC), X = xuong(g), mx = new T.AnimationMixer(g); mx.clipAction(BO[0]).play(); mx.setTime(0); g.updateMatrixWorld(true);
    const goc = {}; for (const n of [...TAY, ...LUNG]) if (X[n]) goc[n] = X[n].quaternion.clone();
    const tra = () => { for (const n in goc) X[n].quaternion.copy(goc[n]); g.updateMatrixWorld(true); };
    const lam = (pos, rot, them) => { tra(); them?.(); g.updateMatrixWorld(true); const Ms = new T.Matrix4().compose(V(...pos), euler(...rot), V(1, 1, 1)); camDo(X, Ms, "rifle"); const q = {}; for (const n of [...TAY, ...LUNG]) if (X[n]) q[n] = X[n].quaternion.clone(); return { q, M: X.Spine2.matrixWorld.clone().invert().multiply(Ms) }; };
    const vaiPhai = X.RightArm.getWorldPosition(V());
    const o = {
      nghi: lam([vaiPhai.x - 0.03, vaiPhai.y - 0.3, vaiPhai.z - 0.24], [-0.5, 0.75, 0.15]),
      ngam: lam([vaiPhai.x - 0.045, vaiPhai.y - 0.005, vaiPhai.z - 0.27], [0, 0.02, 0], () => { xoay(X.Head, euler(-0.12, 0, -0.12)); }),
      nam: lam([vaiPhai.x - 0.05, vaiPhai.y + 0.3, vaiPhai.z - 0.16], [Math.PI / 2 - 0.06, 0, 0], () => { xoay(X.Neck, euler(0.6, 0, 0)); xoay(X.Head, euler(0.55, 0, 0)); }),
    };
    tra(); return o;
  }
  // Một người lính. dang(dt, {toc, ngam, the, chet}) cập nhật tư thế mỗi khung hình.
  function linh({ mau, mau2, ran, sungTen = "rifle", vuKhi = true, muDo = false, son }) {
    dangMau ??= tinhDang();
    const g = new T.Group(), m = NapGLTF.clone(GOC), X = xuong(m), mx = new T.AnimationMixer(m), act = BO.map((c) => { const a = mx.clipAction(c); a.play(); a.setEffectiveWeight(0); return a; }), vai = ao(mau, mau2, ran), gan = [], xa = [];
    m.traverse((o) => { if (!o.isMesh) return; o.material = o.name.includes("visor") ? KINHMU : vai; o.castShadow = o.receiveShadow = bong; o.frustumCulled = false; (o.name.endsWith("_gon") ? xa : gan).push(o); });
    g.add(m);
    const s = vuKhi ? sung(sungTen, son) : null; if (s) { s.matrixAutoUpdate = false; s.castShadow = bong; g.add(s); }
    if (muDo) { const k = new T.Mesh(new T.SphereGeometry(0.168, 24, 12, 0, 6.2832, 0, 1.45), new T.MeshStandardMaterial({ color: muDo === true ? 0xa81818 : muDo, roughness: muDo === true ? 0.9 : 0.5 })); k.scale.set(1, 0.72, 1.15); g.add(k); g.userData.mu = k; }
    const W = [1, 0, 0], P0 = V(), R0 = new T.Quaternion(), S0 = V(), P1 = V(), R1 = new T.Quaternion(), inv = new T.Matrix4(), Ms = new T.Matrix4(), chan = [V(), V()];
    let ngam = 0, nam = 0, ngoi = 0, chet = 0, khap = 0, nhip = 0; // khap: đi khập khiễng vì què chân
    mx.setTime(Math.random() * 1.9); // mỗi người lệch nhịp nhau
    act[0].setEffectiveWeight(1);
    return {
      g, ngaTruoc: Math.random() < 0.5,
      dang(dt, o, d2 = 0) {
        const gon = !kho.muc.gan || d2 > 22 * 22; for (const k of gan) k.visible = !gon; for (const k of xa) k.visible = gon;
        const k = Math.min(1, dt * 8), dich = [o.toc < 0.2 ? 1 : 0, o.toc >= 0.2 && o.toc < 2.6 ? 1 : 0, o.toc >= 2.6 ? 1 : 0];
        if (!o.chet) W.forEach((w, i) => { W[i] += (dich[i] - w) * k; act[i].setEffectiveWeight(W[i]); act[i].timeScale = i === 1 ? Math.max(0.6, o.toc / 1.5) : i === 2 ? Math.max(0.6, o.toc / 4) : 1; });
        ngam += ((o.ngam ? 1 : 0) - ngam) * k; nam += ((o.the === "nam" ? 1 : 0) - nam) * k; ngoi += ((o.the === "ngoi" ? 1 : o.que ? 0.3 : 0) - ngoi) * k; khap += ((o.que ? 1 : 0) - khap) * k; nhip += dt * (o.toc > 0.2 ? 5.5 : 0); chet = Math.min(1, chet + (o.chet ? dt * 2.5 : -dt * 5)); chet = Math.max(0, chet);
        if (chet < 1) mx.update(o.chet ? 0 : dt);
        else if (g.userData.xong) return; // xác nằm yên, khỏi tính lại
        const { nghi, ngam: N, nam: F } = dangMau, giu = (1 - chet) * (vuKhi ? 1 : 0);
        if (giu > 0) for (const n in nghi.q) {
          const b = X[n], lung = LUNG.includes(n); if (!b) continue;
          q1.copy(nghi.q[n]).slerp(N.q[n], ngam).slerp(F.q[n], nam); b.quaternion.slerp(q1, lung ? Math.max(ngam, nam) * giu : giu);
        }
        const hong = X.Hips, duoi = Math.max(nam * (o.toc < 0.2 ? 1 : 0.75), chet);
        if (ngoi > 0.02) { // hạ hông, hai bàn chân giữ nguyên chỗ
          m.updateWorldMatrix(true, true); g.getWorldQuaternion(R1);
          for (const [i, s2] of [[0, "Left"], [1, "Right"]]) { X[s2 + "Foot"].getWorldPosition(chan[i]); chan[i].add(P1.set(0, 0, i ? 0.24 : -0.2).multiplyScalar(ngoi * (o.toc < 0.2 ? 1 : 0.35)).applyQuaternion(R1)); if (i && o.toc < 0.2) chan[i].y += 0.07 * ngoi; }
          hong.getWorldPosition(P0); P0.y -= 0.42 * ngoi; hong.parent.worldToLocal(P0); hong.position.copy(P0); m.updateWorldMatrix(true, true);
          const cuc = P1.set(0, 0.25, -1).applyQuaternion(R1).clone();
          for (const [i, s2] of [[0, "Left"], [1, "Right"]]) ik(X[s2 + "UpLeg"], X[s2 + "Leg"], X[s2 + "Foot"], chan[i], cuc);
        }
        if (duoi > 0.02) { // nằm hoặc ngã: duỗi hai chân dọc thân
          m.rotation.x = 0; m.updateWorldMatrix(true, true); g.getWorldQuaternion(R1);
          for (const [i, s2] of [[0, "Left"], [1, "Right"]]) {
            const e = i ? 1 : -1, co = chet > 0 && i === (g.id & 1) ? 0.72 : 0.985; X[s2 + "UpLeg"].getWorldPosition(chan[i]); chan[i].add(P1.set(e * (co < 0.9 ? 0.2 : 0.07), -0.86 * co, 0.02).applyQuaternion(R1)); X[s2 + "Foot"].getWorldPosition(P0);
            ik(X[s2 + "UpLeg"], X[s2 + "Leg"], X[s2 + "Foot"], P0.lerp(chan[i], duoi).clone(), P1.set(e, 0, -0.25).applyQuaternion(R1).clone());
          }
        }
        // cả người: đứng, nằm sấp, hoặc ngã
        const ng = chet * chet * (3 - 2 * chet), sap = Math.max(nam, 0) * (1 - chet), nga = this.ngaTruoc ? -1 : 1;
        m.rotation.z = khap * (1 - ng) * (0.07 + Math.sin(nhip) * 0.11);
        m.rotation.x = -sap * (Math.PI / 2 - 0.05) + ng * nga * (Math.PI / 2 - 0.03); m.position.set(0, sap * 0.16 + ng * 0.13, sap * 0.75);
        if (ng > 0) { X.RightArm.rotateZ(0.5 * ng); X.LeftArm.rotateX(-0.6 * ng); X.Head.rotateY(0.7 * ng); if (chet === 1) g.userData.xong = true; }
        else g.userData.xong = false;
        if (!s && !muDo) return;
        m.updateWorldMatrix(true, true); inv.copy(g.matrixWorld).invert();
        if (s) {
          nghi.M.decompose(P0, R0, S0); N.M.decompose(P1, R1, S0); P0.lerp(P1, ngam); R0.slerp(R1, ngam); F.M.decompose(P1, R1, S0); P0.lerp(P1, nam); R0.slerp(R1, nam);
          Ms.multiplyMatrices(inv, X.Spine2.matrixWorld).multiply(M1.compose(P0, R0, S0));
          if (ng > 0) { Ms.decompose(P0, R0, S0); P0.lerp(P1.set(0.55, 0.05, nga * 0.5), ng); R0.slerp(R1.setFromEuler(new T.Euler(0, 0.9, Math.PI / 2)), ng); Ms.compose(P0, R0, S0); }
          s.matrix.copy(Ms);
        }
        if (muDo) { const h = g.userData.mu; X.Head.getWorldPosition(P0); X.Head.getWorldQuaternion(R0); P0.add(P1.set(0, 0.1, 0.01).applyQuaternion(R0)).applyMatrix4(inv); h.position.copy(P0); g.getWorldQuaternion(R1).invert(); h.quaternion.copy(R1.multiply(R0)); }
      },
    };
  }

  // ---------- Tay người chơi ----------
  // Chỗ đặt món đồ so với mắt (mét thật): khi thường và khi ngắm.
  const DAT = {
    rifle: { thuong: [0.12, -0.165, -0.37], ngam: [0, -0.0955, -0.24], nong: [0, 0.034, -0.63] }, sniper: { thuong: [0.125, -0.17, -0.37], ngam: [0, -0.09, -0.2], nong: [0, 0.034, -0.85] },
    ak: { thuong: [0.12, -0.165, -0.37], ngam: [0, -0.0885, -0.26], nong: [0, 0.028, -0.67] }, smg: { thuong: [0.115, -0.165, -0.36], ngam: [0, -0.0935, -0.27], nong: [0, 0.04, -0.4] },
    shotgun: { thuong: [0.12, -0.16, -0.36], ngam: [0, -0.06, -0.26], nong: [0, 0.036, -0.72] }, dmr: { thuong: [0.125, -0.17, -0.36], ngam: [0, -0.094, -0.2], nong: [0, 0.026, -0.88] },
    lmg: { thuong: [0.13, -0.185, -0.36], ngam: [0, -0.096, -0.24], nong: [0, 0.034, -0.82] },
    aug: { thuong: [0.12, -0.165, -0.33], ngam: [0, -0.094, -0.2], nong: [0, 0.03, -0.47] }, p90: { thuong: [0.115, -0.16, -0.35], ngam: [0, -0.092, -0.24], nong: [0, 0.02, -0.25] }, saiga: { thuong: [0.12, -0.165, -0.37], ngam: [0, -0.0885, -0.26], nong: [0, 0.028, -0.67] },
    vss: { thuong: [0.125, -0.17, -0.36], ngam: [0, -0.094, -0.2], nong: [0, 0.028, -0.62] }, cungno: { thuong: [0.13, -0.17, -0.37], ngam: [0, -0.09, -0.2], nong: [0, 0.04, -0.46] }, barrett: { thuong: [0.13, -0.185, -0.36], ngam: [0, -0.1, -0.2], nong: [0, 0.036, -1.04] },
    pistol: { thuong: [0.075, -0.135, -0.43], ngam: [0, -0.0505, -0.42], nong: [0, 0.026, -0.32] }, knife: { thuong: [0.17, -0.17, -0.4], ngam: [0.17, -0.17, -0.4] }, tay: { thuong: [0, -0.19, -0.42], ngam: [0, -0.19, -0.42] },
    grenade: { thuong: [0.16, -0.15, -0.4], ngam: [0.16, -0.15, -0.4] }, c4: { thuong: [0.03, -0.2, -0.42], ngam: [0.03, -0.2, -0.42] }, binoc: { thuong: [0.02, -0.17, -0.34], ngam: [0, -0.06, -0.2] },
  };
  DAT.khoi = DAT.grenade; DAT.bang = { thuong: [0.03, -0.19, -0.4], ngam: [0.03, -0.19, -0.4] };
  const tayMem = new Map();
  function tay(ten, mau, mau2, ben) { // một cánh tay (ben: Right, Left) đã tạo dáng cầm món đồ, đóng băng thành lưới tĩnh theo toạ độ món đồ
    if (ben === "Left" && !NAM[ten].L) return null;
    if (!tayMem.has(ten + ben)) {
      const g = NapGLTF.clone(GOC), X = xuong(g), mx = new T.AnimationMixer(g); mx.clipAction(BO[0]).play(); mx.setTime(0); g.updateMatrixWorld(true);
      const mat = X.Head.getWorldPosition(V()).add(V(0, 0.09, -0.1)), Ms = new T.Matrix4().makeTranslation(mat.add(V(...DAT[ten].thuong)));
      camDo(X, Ms, ten, { R: V(0.9, -1, 0.35), L: V(-0.9, -1, 0.2) }); g.updateMatrixWorld(true);
      let me = null; g.traverse((o) => { if (o.isMesh && o.name === "vanguard_Mesh") me = o; });
      const G = me.geometry, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, loc = new RegExp(`^${ben}(Arm|ForeArm|Hand)`), laTay = me.skeleton.bones.map((b) => loc.test(b.name.replace(/^mixamorig:?/, ""))), moi = new Map(), P = [], U = [], I = [], inv = Ms.clone().invert(), v = V();
      const dung = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (laTay[si.getComponent(i, k)]) w += sw.getComponent(i, k); return w > 0.6; }, ix = G.index;
      for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!t.every(dung)) continue; for (const j of t) { if (!moi.has(j)) { moi.set(j, P.length / 3); v.fromBufferAttribute(G.attributes.position, j); me.applyBoneTransform(j, v); v.applyMatrix4(me.matrixWorld).applyMatrix4(inv); P.push(v.x, v.y, v.z); U.push(G.attributes.uv.getX(j), G.attributes.uv.getY(j)); } I.push(moi.get(j)); } }
      const h = new T.BufferGeometry(); h.setAttribute("position", new T.Float32BufferAttribute(P, 3)); h.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); h.setIndex(I); h.computeVertexNormals();
      // hàn pháp tuyến ở chỗ đỉnh bị tách vì vân ảnh, nếu không cánh tay có đường gãy
      const N = h.attributes.normal, gom = new Map(); for (let i = 0; i < N.count; i++) { const k = P.slice(i * 3, i * 3 + 3).map((e) => Math.round(e * 5000)).join(); (gom.get(k) || gom.set(k, []).get(k)).push(i); }
      for (const l of gom.values()) if (l.length > 1) { v.set(0, 0, 0); for (const i of l) v.add(A.fromBufferAttribute(N, i)); v.normalize(); for (const i of l) N.setXYZ(i, v.x, v.y, v.z); }
      tayMem.set(ten + ben, h);
    }
    const m = new T.Mesh(tayMem.get(ten + ben), ao(mau, mau2, 0.75)); m.receiveShadow = bong;
    return m;
  }
  // Ảnh chụp nghiêng của món đồ (nền trong) cho thẻ chọn súng và thanh vũ khí.
  const anh = (ten, renderer) => D.chupAnh(kho, renderer, sung(ten), 320, 112, [-1, 0, 0]);
  return { ...N, sung, sungRoi, phuKien, anh, linh, tay, ao, DAT, NAM };
};
