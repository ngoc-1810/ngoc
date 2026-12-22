// Chiến sĩ: mô hình súng, lính, tay người chơi và nhà cửa căn cứ. Chỉ dựng hình, luật chơi nằm ở game.js và sim.js.
window.ChienSiHinh = (T, D, kho, gltf) => {
  const { muc } = kho, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), bong = !!muc.bong;
  const vat = (c, loai, o) => D.vat(T, c, loai, o);
  const hop = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.03) => { const o = new T.Mesh(D.hop(T, w, h, d, r), m); o.position.set(x, y, z); return o; };
  const tru = (r1, r2, h, m, seg = 14) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); // trục đứng
  const ong = (r1, r2, dai, m, x, y, z, seg = 14) => { const o = tru(r1, r2, dai, m, seg); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); return o; }; // nằm dọc nòng, r1 ở đầu nòng
  // Tấm cắt theo hình chiếu cạnh: điểm [về trước, cao], dày w, vát mép.
  function tam(pts, w, m, x = 0, vat2 = 0.003) {
    const s = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b)));
    const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: w - vat2 * 2, bevelEnabled: true, bevelThickness: vat2, bevelSize: vat2, bevelSegments: 1, steps: 1, curveSegments: 4 }), m);
    o.geometry.translate(0, 0, -(w / 2 - vat2)); o.rotation.y = Math.PI / 2; o.position.x = x;
    return o;
  }

  // ---------- Súng và đồ nghề: gốc ở tay cầm, nòng về −Z, đơn vị mét thật ----------
  const THEP = vat(0x3a3d40, "thep"), DEN = vat(0x1c1d1f, "nhua"), XAM = vat(0x55595c, "thep", { nham: 0.3 }), CAT = vat(0x7d6b4c, "nhua", { nham: 0.75 }), OLIVE = vat(0x474b39, "nhua", { nham: 0.8 }), GO = vat(0x4d3220, "go", { co: 3 }), KINH = vat(0x2a3f66, "thep", { kim: 1, nham: 0.05 }), VO = vat(0xb08a3c, "thep", { nham: 0.3 });
  const ray = (g, z0, z1, y) => { for (let z = z0; z > z1; z -= 0.0105) g.add(hop(0.021, 0.006, 0.0055, DEN, 0, y, z, 0.001)); };
  const coSung = (m, x = 0) => tam([[0.004, 0], [0.036, 0], [0.012, -0.105], [-0.03, -0.1]], 0.028, m, x, 0.006); // tay cầm
  const coCo = (g, z = -0.035) => { g.add(hop(0.005, 0.003, 0.055, DEN, 0, -0.034, z, 0.001), hop(0.005, 0.03, 0.003, DEN, 0, -0.02, z - 0.027, 0.001), hop(0.004, 0.02, 0.006, XAM, 0, -0.014, z + 0.004, 0.001)); };
  const SUNG = {
    rifle(g) {
      g.add(tam([[-0.065, 0.02], [0.105, 0.02], [0.105, -0.035], [0.045, -0.035], [0.04, -0.004], [-0.05, -0.002]], 0.026, THEP)); // thân dưới
      g.add(hop(0.033, 0.04, 0.2, THEP, 0, 0.036, -0.03, 0.006), hop(0.03, 0.014, 0.05, XAM, 0.004, 0.034, -0.045, 0.002), hop(0.05, 0.007, 0.018, THEP, 0, 0.052, 0.07, 0.002));
      g.add(ong(0.0245, 0.0265, 0.29, CAT, 0, 0.034, -0.275, 8)); // ốp lót tay
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(hop(0.006, 0.012, 0.028, DEN, s * 0.0235, 0.034, -0.16 - i * 0.045, 0.002));
      ray(g, 0.06, -0.41, 0.0615); g.add(hop(0.022, 0.005, 0.48, THEP, 0, 0.057, -0.175, 0.001));
      g.add(ong(0.0085, 0.0095, 0.17, THEP, 0, 0.034, -0.5), ong(0.0125, 0.0125, 0.05, DEN, 0, 0.034, -0.6, 10), hop(0.018, 0.03, 0.02, THEP, 0, 0.045, -0.44, 0.003));
      g.add(tam([[0.052, -0.03], [0.098, -0.03], [0.118, -0.11], [0.15, -0.172], [0.108, -0.19], [0.075, -0.12]], 0.022, DEN, 0, 0.004)); // băng đạn cong
      g.add(coSung(DEN)); coCo(g, -0.045);
      g.add(ong(0.0145, 0.0145, 0.16, THEP, 0, 0.03, 0.14), tam([[-0.115, 0.05], [-0.26, 0.052], [-0.268, -0.075], [-0.235, -0.075], [-0.2, 0.004], [-0.115, 0.01]], 0.034, CAT, 0, 0.005), hop(0.036, 0.13, 0.012, DEN, 0, -0.011, 0.268, 0.004));
      // kính ngắm chấm đỏ
      g.add(hop(0.034, 0.012, 0.07, DEN, 0, 0.071, -0.03, 0.003), hop(0.004, 0.04, 0.035, DEN, -0.019, 0.095, -0.035, 0.001), hop(0.004, 0.04, 0.035, DEN, 0.019, 0.095, -0.035, 0.001), hop(0.042, 0.005, 0.035, DEN, 0, 0.116, -0.035, 0.001));
    },
    ak(g) {
      g.add(hop(0.034, 0.05, 0.24, THEP, 0, 0.02, -0.04, 0.005), hop(0.03, 0.02, 0.2, THEP, 0, 0.05, -0.03, 0.008), hop(0.036, 0.045, 0.17, GO, 0, 0.022, -0.25, 0.01), hop(0.03, 0.025, 0.15, GO, 0, 0.058, -0.24, 0.01));
      g.add(ong(0.009, 0.01, 0.3, THEP, 0, 0.028, -0.47), ong(0.008, 0.008, 0.16, THEP, 0, 0.055, -0.38, 8), ong(0.013, 0.012, 0.05, THEP, 0, 0.028, -0.63, 8), hop(0.012, 0.05, 0.014, THEP, 0, 0.06, -0.57, 0.002), hop(0.014, 0.02, 0.05, THEP, 0, 0.068, -0.14, 0.002));
      g.add(tam([[0.06, -0.01], [0.115, -0.01], [0.135, -0.09], [0.185, -0.17], [0.14, -0.2], [0.085, -0.12]], 0.026, THEP, 0, 0.004), coSung(GO)); coCo(g, -0.04);
      g.add(tam([[-0.07, 0.035], [-0.29, 0.02], [-0.3, -0.1], [-0.27, -0.1], [-0.07, -0.012]], 0.036, GO, 0, 0.007));
    },
    sniper(g) {
      g.add(tam([[0.33, 0.012], [0.33, -0.022], [0.12, -0.038], [0.06, -0.036], [0.04, -0.012], [0.0, -0.012], [-0.022, -0.105], [-0.062, -0.1], [-0.052, -0.02], [-0.12, -0.03], [-0.3, -0.085], [-0.31, 0.035], [-0.16, 0.05], [-0.1, 0.02]], 0.044, OLIVE, 0, 0.008));
      g.add(ong(0.0165, 0.0165, 0.24, THEP, 0, 0.034, -0.04), ong(0.011, 0.016, 0.62, THEP, 0, 0.034, -0.46), ong(0.0175, 0.0175, 0.075, DEN, 0, 0.034, -0.8, 10), hop(0.04, 0.012, 0.012, DEN, 0, 0.034, -0.79, 0.002), hop(0.04, 0.012, 0.012, DEN, 0, 0.034, -0.815, 0.002));
      g.add(hop(0.05, 0.13, 0.014, DEN, 0, -0.025, 0.312, 0.004), hop(0.03, 0.05, 0.075, DEN, 0, -0.05, -0.085, 0.004), hop(0.036, 0.02, 0.13, DEN, 0, 0.062, 0.2, 0.008)); coCo(g, -0.02);
      const kh = ong(0.0055, 0.0055, 0.07, XAM, 0.035, 0.022, 0.05, 8); kh.rotation.set(0, 0, -1.1); g.add(kh); const nb = new T.Mesh(new T.SphereGeometry(0.0125, 10, 8), DEN); nb.position.set(0.066, 0.006, 0.05); g.add(nb);
      // kính ngắm lớn
      g.add(ong(0.0165, 0.0165, 0.2, DEN, 0, 0.09, -0.05), ong(0.03, 0.0175, 0.05, DEN, 0, 0.09, -0.17), ong(0.03, 0.03, 0.06, DEN, 0, 0.09, -0.222), ong(0.0175, 0.022, 0.03, DEN, 0, 0.09, 0.062), ong(0.022, 0.022, 0.05, DEN, 0, 0.09, 0.1), ong(0.026, 0.026, 0.002, KINH, 0, 0.09, -0.2525), ong(0.019, 0.019, 0.002, KINH, 0, 0.09, 0.1255));
      const nut = tru(0.012, 0.013, 0.03, DEN); nut.position.set(0, 0.112, -0.04); const nut2 = tru(0.012, 0.013, 0.03, DEN); nut2.rotation.z = Math.PI / 2; nut2.position.set(0.026, 0.09, -0.04); g.add(nut, nut2);
      for (const z of [-0.11, 0.02]) g.add(hop(0.038, 0.034, 0.016, THEP, 0, 0.078, z, 0.004)); ray(g, 0.05, -0.15, 0.055);
      for (const s of [-1, 1]) g.add(ong(0.005, 0.005, 0.2, XAM, s * 0.02, -0.026, -0.4, 8)); g.add(hop(0.05, 0.016, 0.03, DEN, 0, -0.018, -0.3, 0.004));
    },
    pistol(g) {
      g.add(hop(0.026, 0.032, 0.178, THEP, 0, 0.026, -0.05, 0.004), hop(0.024, 0.02, 0.15, DEN, 0, 0.001, -0.055, 0.003), tam([[0.01, 0.0], [0.046, 0.0], [0.018, -0.1], [-0.034, -0.1]], 0.027, DEN, 0, 0.005)); coCo(g, -0.062);
      for (let i = 0; i < 5; i++) g.add(hop(0.0275, 0.022, 0.003, DEN, 0, 0.026, 0.015 + i * 0.006, 0.0005));
      g.add(ong(0.0165, 0.0165, 0.17, DEN, 0, 0.026, -0.225, 16), ong(0.0172, 0.0172, 0.012, XAM, 0, 0.026, -0.146, 16), hop(0.004, 0.008, 0.006, XAM, 0, 0.046, -0.13, 0.001), hop(0.018, 0.008, 0.008, DEN, 0, 0.046, 0.032, 0.001), hop(0.004, 0.01, 0.03, XAM, 0.0135, 0.03, -0.05, 0.001));
    },
    knife(g) {
      const LUOI = vat(0xb9c0c4, "thep", { kim: 1, nham: 0.25 });
      g.add(tam([[0.05, 0.014], [0.2, 0.014], [0.245, -0.006], [0.215, -0.018], [0.05, -0.018]], 0.0045, LUOI, 0, 0.0018), hop(0.009, 0.045, 0.008, DEN, 0, 0, -0.045, 0.002), hop(0.024, 0.03, 0.105, DEN, 0, 0, 0.012, 0.008), hop(0.026, 0.032, 0.01, THEP, 0, 0, 0.068, 0.003));
    },
    grenade(g) {
      const q = new T.Mesh(new T.SphereGeometry(0.032, 18, 14), vat(0x47502f, "son", { co: 6 })); q.scale.y = 1.12; g.add(q);
      const c = tru(0.012, 0.014, 0.022, XAM); c.position.y = 0.044; const r = new T.Mesh(new T.TorusGeometry(0.012, 0.0015, 6, 16), XAM); r.position.set(0.02, 0.052, 0);
      g.add(c, r, hop(0.011, 0.004, 0.03, OLIVE, 0, 0.056, 0.008, 0.001), tam([[-0.02, 0.055], [-0.036, 0.03], [-0.038, -0.018], [-0.034, -0.018], [-0.032, 0.028], [-0.018, 0.05]], 0.011, OLIVE, 0, 0.001));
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
  const khuon = new Map();
  function sung(ten) { // dựng một lần, nhân bản dùng chung hình
    if (!khuon.has(ten)) { const g = new T.Group(); SUNG[ten](g); khuon.set(ten, D.gopVat(kho, g).children[0]); }
    const m = khuon.get(ten).clone(); m.onBeforeRender = khuon.get(ten).onBeforeRender;
    return m;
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
    grenade: { R: [[0.035, -0.055, 0.075], [-0.2, 0.55, -0.8], [-0.7, 0.4, -0.55], [0.95, 0.95]] },
    c4: { R: [[0.12, -0.05, 0.09], [-0.35, 0.05, -0.9], [-0.7, 0.7, 0], [0.6, 0.6]], L: [[-0.12, -0.05, 0.09], [0.35, 0.05, -0.9], [0.7, 0.7, 0], [0.6, 0.6]] },
    binoc: { R: [[0.075, -0.05, 0.05], [-0.25, 0.45, -0.85], [-1, 0.2, 0], [0.9, 0.9]], L: [[-0.075, -0.05, 0.05], [0.25, 0.45, -0.85], [1, 0.2, 0], [0.9, 0.9]] },
  };
  NAM.ak = NAM.rifle;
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
  function linh({ mau, mau2, ran, sungTen = "rifle", vuKhi = true, muDo = false }) {
    dangMau ??= tinhDang();
    const g = new T.Group(), m = NapGLTF.clone(GOC), X = xuong(m), mx = new T.AnimationMixer(m), act = BO.map((c) => { const a = mx.clipAction(c); a.play(); a.setEffectiveWeight(0); return a; }), vai = ao(mau, mau2, ran), gan = [], xa = [];
    m.traverse((o) => { if (!o.isMesh) return; o.material = o.name.includes("visor") ? KINHMU : vai; o.castShadow = o.receiveShadow = bong; o.frustumCulled = false; (o.name.endsWith("_gon") ? xa : gan).push(o); });
    g.add(m);
    const s = vuKhi ? sung(sungTen) : null; if (s) { s.matrixAutoUpdate = false; s.castShadow = bong; g.add(s); }
    if (muDo) { const k = new T.Mesh(new T.SphereGeometry(0.168, 24, 12, 0, 6.2832, 0, 1.45), new T.MeshStandardMaterial({ color: 0xa81818, roughness: 0.9 })); k.scale.set(1, 0.72, 1.15); g.add(k); g.userData.mu = k; }
    const W = [1, 0, 0], P0 = V(), R0 = new T.Quaternion(), S0 = V(), P1 = V(), R1 = new T.Quaternion(), inv = new T.Matrix4(), Ms = new T.Matrix4(), chan = [V(), V()];
    let ngam = 0, nam = 0, ngoi = 0, chet = 0; mx.setTime(Math.random() * 1.9);
    act[0].setEffectiveWeight(1);
    return {
      g, ngaTruoc: Math.random() < 0.5,
      dang(dt, o, d2 = 0) {
        const gon = !muc.gan || d2 > 22 * 22; for (const k of gan) k.visible = !gon; for (const k of xa) k.visible = gon;
        const k = Math.min(1, dt * 8), dich = [o.toc < 0.2 ? 1 : 0, o.toc >= 0.2 && o.toc < 2.6 ? 1 : 0, o.toc >= 2.6 ? 1 : 0];
        if (!o.chet) W.forEach((w, i) => { W[i] += (dich[i] - w) * k; act[i].setEffectiveWeight(W[i]); act[i].timeScale = i === 1 ? Math.max(0.6, o.toc / 1.5) : i === 2 ? Math.max(0.6, o.toc / 4) : 1; });
        ngam += ((o.ngam ? 1 : 0) - ngam) * k; nam += ((o.the === "nam" ? 1 : 0) - nam) * k; ngoi += ((o.the === "ngoi" ? 1 : 0) - ngoi) * k; chet = Math.min(1, chet + (o.chet ? dt * 2.5 : -dt * 5)); chet = Math.max(0, chet);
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
    pistol: { thuong: [0.075, -0.135, -0.43], ngam: [0, -0.0505, -0.42], nong: [0, 0.026, -0.32] }, knife: { thuong: [0.17, -0.17, -0.4], ngam: [0.17, -0.17, -0.4] },
    grenade: { thuong: [0.16, -0.15, -0.4], ngam: [0.16, -0.15, -0.4] }, c4: { thuong: [0.03, -0.2, -0.42], ngam: [0.03, -0.2, -0.42] }, binoc: { thuong: [0.02, -0.17, -0.34], ngam: [0, -0.06, -0.2] },
  };
  const tayMem = new Map();
  function tay(ten, mau, mau2) { // hai cánh tay đã tạo dáng cầm món đồ, đóng băng thành lưới tĩnh theo toạ độ món đồ
    if (!tayMem.has(ten)) {
      const g = NapGLTF.clone(GOC), X = xuong(g), mx = new T.AnimationMixer(g); mx.clipAction(BO[0]).play(); mx.setTime(0); g.updateMatrixWorld(true);
      const mat = X.Head.getWorldPosition(V()).add(V(0, 0.09, -0.1)), Ms = new T.Matrix4().makeTranslation(mat.add(V(...DAT[ten].thuong)));
      camDo(X, Ms, ten, { R: V(0.9, -1, 0.35), L: V(-0.9, -1, 0.2) }); g.updateMatrixWorld(true);
      let me = null; g.traverse((o) => { if (o.isMesh && o.name === "vanguard_Mesh") me = o; });
      const G = me.geometry, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, ben = NAM[ten].L ? /^(Left|Right)(Arm|ForeArm|Hand)/ : /^Right(Arm|ForeArm|Hand)/, laTay = me.skeleton.bones.map((b) => ben.test(b.name.replace(/^mixamorig:?/, ""))), moi = new Map(), P = [], U = [], I = [], inv = Ms.clone().invert(), v = V();
      const dung = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (laTay[si.getComponent(i, k)]) w += sw.getComponent(i, k); return w > 0.6; }, ix = G.index;
      for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!t.every(dung)) continue; for (const j of t) { if (!moi.has(j)) { moi.set(j, P.length / 3); v.fromBufferAttribute(G.attributes.position, j); me.applyBoneTransform(j, v); v.applyMatrix4(me.matrixWorld).applyMatrix4(inv); P.push(v.x, v.y, v.z); U.push(G.attributes.uv.getX(j), G.attributes.uv.getY(j)); } I.push(moi.get(j)); } }
      const h = new T.BufferGeometry(); h.setAttribute("position", new T.Float32BufferAttribute(P, 3)); h.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); h.setIndex(I); h.computeVertexNormals();
      // hàn pháp tuyến ở chỗ đỉnh bị tách vì vân ảnh, nếu không cánh tay có đường gãy
      const N = h.attributes.normal, gom = new Map(); for (let i = 0; i < N.count; i++) { const k = P.slice(i * 3, i * 3 + 3).map((e) => Math.round(e * 5000)).join(); (gom.get(k) || gom.set(k, []).get(k)).push(i); }
      for (const l of gom.values()) if (l.length > 1) { v.set(0, 0, 0); for (const i of l) v.add(A.fromBufferAttribute(N, i)); v.normalize(); for (const i of l) N.setXYZ(i, v.x, v.y, v.z); }
      tayMem.set(ten, h);
    }
    const m = new T.Mesh(tayMem.get(ten), ao(mau, mau2, 0.75)); m.receiveShadow = bong;
    return m;
  }

  // ---------- Nhà cửa căn cứ ----------
  const TUONG = vat(0xb9b3a2, "beTong"), BT = vat(0x8f8d85, "beTong"), TON = vat(0x77827c, "ton"), TONDO = vat(0x7a4a38, "ton"), SAT = vat(0x6d7478, "son"), SATD = vat(0x33383b, "son"), GOV = vat(0x7c6c56, "go"), GOT = vat(0x564a3c, "go"), BAO = vat(0x8a806a, "vai"), QS = vat(0x59623f, "son"), QSR = vat(0x7d8263, "ran"), DO = vat(0xa32a20, "son"), TRANG = vat(0xd8d6cc, "son"), GACH = vat(0x938a84, "gach");
  function baoCat(dai, hang) { // tường bao cát xếp so le
    const g = new T.Group(), geo = new T.SphereGeometry(0.5, 10, 7); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    { const p = geo.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = (e) => Math.sign(e) * Math.pow(Math.abs(e) * 2, 0.55) / 2; p.setXYZ(i, k(v.x), k(v.y) * 0.95, k(v.z)); } geo.computeVertexNormals(); }
    for (let lop = 0; lop < 2; lop++) for (let h = 0; h < hang; h++) for (let x = -dai / 2 + 0.3 + (h % 2) * 0.3; x < dai / 2 - 0.1; x += 0.6) { const b = new T.Mesh(geo.clone(), BAO); b.scale.set(0.64, 0.22, 0.4); b.position.set(x + (r() - 0.5) * 0.04, 0.1 + h * 0.19, (lop - 0.5) * 0.38 * (1 - h * 0.05) + (r() - 0.5) * 0.04); b.rotation.set((r() - 0.5) * 0.08, (r() - 0.5) * 0.16, (r() - 0.5) * 0.06); g.add(b); }
    return g;
  }
  function thung(s) { // thùng gỗ có nẹp
    const g = new T.Group(), k = s * 0.09; g.add(hop(s - k, s - k, s - k, GOV, 0, s / 2, 0, 0.01));
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(hop(k, s, k, GOT, (a * (s - k)) / 2, s / 2, (b * (s - k)) / 2, 0.008), hop(s - k * 2, k, k, GOT, 0, s / 2 + (a * (s - k)) / 2, (b * (s - k)) / 2, 0.008), hop(k, k, s - k * 2, GOT, (b * (s - k)) / 2, s / 2 + (a * (s - k)) / 2, 0, 0.008));
    for (const [x, z, r] of [[0, s / 2 - k * 0.6, 0], [0, -s / 2 + k * 0.6, 0], [s / 2 - k * 0.6, 0, Math.PI / 2], [-s / 2 + k * 0.6, 0, Math.PI / 2]]) { const n = hop(s * 1.18, k * 0.9, k * 0.5, GOT, 0, 0, 0, 0.006), o = new T.Group(); n.rotation.z = Math.PI / 4; o.add(n); o.position.set(x, s / 2, z); o.rotation.y = r; g.add(o); }
    return g;
  }
  function phuy(m = QS) { const g = new T.Group(), t = tru(0.29, 0.29, 0.88, m, 20); t.position.y = 0.44; g.add(t); for (const y of [0.02, 0.3, 0.58, 0.87]) { const v = new T.Mesh(new T.TorusGeometry(0.292, 0.012, 6, 20), m); v.rotation.x = Math.PI / 2; v.position.y = y; g.add(v); } return g; }
  function nha(w, h, d, kieu = 0) {
    const g = new T.Group(), T1 = kieu % 2 ? GACH : TUONG;
    g.add(hop(w, h - 0.35, d, T1, 0, (h - 0.35) / 2 + 0.35, 0, 0.04), hop(w + 0.3, 0.5, d + 0.3, BT, 0, 0.1, 0, 0.05), hop(w + 0.24, 0.22, d + 0.24, BT, 0, h - 0.05, 0, 0.04));
    // mái tôn hai dốc
    const doc = 0.2, nua = (d / 2 + 0.55) / Math.cos(doc), cao = Math.tan(doc) * (d / 2 + 0.2);
    for (const s of [-1, 1]) { const m = hop(w + 1, 0.06, nua, kieu === 1 ? TONDO : TON, 0, h + cao / 2 + 0.02, (s * nua * Math.cos(doc)) / 2, 0.01); m.rotation.x = s * doc; g.add(m); }
    g.add(hop(w + 1.05, 0.08, 0.34, SAT, 0, h + cao + 0.06, 0, 0.03));
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.ExtrudeGeometry(new T.Shape([[-d / 2, 0], [d / 2, 0], [0, cao - 0.02]].map(([a, b]) => new T.Vector2(a, b))), { depth: 0.12, bevelEnabled: false }), T1); m.rotation.y = Math.PI / 2; m.position.set(s * (w / 2 - 0.08) - 0.06, h, 0); g.add(m); }
    // cửa thép, cửa sổ có khung và chấn song (cả hai mặt)
    const cua = (z, s) => {
      g.add(hop(1.5, 2.5, 0.16, BT, 0, 1.45, z, 0.03), hop(1.16, 2.18, 0.1, SAT, 0, 1.42, z + s * 0.06, 0.02), hop(0.9, 0.7, 0.04, SATD, 0, 2.0, z + s * 0.1, 0.01), hop(0.9, 0.7, 0.04, SATD, 0, 1.0, z + s * 0.1, 0.01), hop(0.05, 0.14, 0.07, SATD, 0.45, 1.4, z + s * 0.13, 0.01), hop(1.9, 0.1, 0.9, BT, 0, 2.85, z + s * 0.4, 0.02), hop(1.7, 0.18, 1, BT, 0, 0.1, z + s * 0.5, 0.03));
      const den = tru(0.07, 0.12, 0.12, SATD, 10); den.position.set(1.05, 2.6, z + s * 0.16); g.add(den);
      const n = Math.max(1, Math.floor((w / 2 - 1.6) / 2.6));
      for (let i = 0; i < n; i++) for (const e of [-1, 1]) {
        const x = e * (2.2 + i * 2.6), y = Math.min(h * 0.55, 2.1);
        if (Math.abs(x) + 0.7 > w / 2) continue;
        g.add(hop(1.3, 1.15, 0.12, BT, x, y, z, 0.02), hop(1.08, 0.93, 0.1, KINHNHA, x, y, z + s * 0.03, 0.01), hop(1.4, 0.08, 0.26, BT, x, y - 0.6, z + s * 0.08, 0.02), hop(0.05, 0.93, 0.06, SATD, x, y, z + s * 0.08, 0.01));
        for (let k = -2; k <= 2; k++) g.add(hop(0.022, 1, 0.022, SATD, x + k * 0.21, y, z + s * 0.13, 0.004));
      }
    };
    cua(d / 2, 1); cua(-d / 2, -1);
    const dh = new T.Group(); dh.add(hop(0.85, 0.6, 0.35, TRANG, 0, 0, 0, 0.03), hop(0.5, 0.5, 0.03, SATD, -0.12, 0, 0.18, 0.01)); dh.position.set(w / 2 + 0.2, h * 0.55, -d * 0.2); dh.rotation.y = Math.PI / 2; g.add(dh);
    const o = tru(0.05, 0.05, h, SAT, 8); o.position.set(w / 2 + 0.06, h / 2, d / 2 - 0.15); g.add(o);
    return g;
  }
  const KINHNHA = vat(0x24323c, "thep", { kim: 0.9, nham: 0.12 });
  function thap() { // chòi canh gỗ, sàn cao 6 m
    const g = new T.Group(), giang = (x0, y0, z0, x1, y1, z1, r = 0.07) => { const a = V(x0, y0, z0), b = V(x1, y1, z1), m = hop(r, a.distanceTo(b), r, GOT, 0, 0, 0, 0.01); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(m); };
    for (const a of [-1, 1]) for (const b of [-1, 1]) { g.add(hop(0.24, 6.2, 0.24, GOT, a * 1.4, 3, b * 1.4, 0.03), hop(0.6, 0.3, 0.6, BT, a * 1.4, 0.05, b * 1.4, 0.03), hop(0.12, 2.6, 0.12, GOT, a * 1.68, 7.5, b * 1.68, 0.015)); }
    for (const y of [0.4, 3.1]) for (const s of [-1, 1]) { giang(-1.4, y, s * 1.4, 1.4, y + 2.5, s * 1.4); giang(1.4, y, s * 1.4, -1.4, y + 2.5, s * 1.4); giang(s * 1.4, y, -1.4, s * 1.4, y + 2.5, 1.4); }
    for (const s of [-1, 1]) g.add(hop(0.16, 0.2, 3.7, GOT, s * 1.4, 5.78, 0, 0.02));
    for (let i = 0; i < 12; i++) g.add(hop(0.29, 0.07, 3.6, GOV, -1.65 + i * 0.3, 5.95 + 0.17, 0, 0.012));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(hop(3.6, 0.22, 0.05, GOV, 0, 6.27 + i * 0.25, s * 1.76, 0.012), hop(0.05, 0.22, 3.5, GOV, s * 1.76, 6.27 + i * 0.25, 0, 0.012));
    for (const s of [-1, 1]) { const m = hop(4.6, 0.05, 2.45, TON, 0, 9.05, s * 1.12, 0.01); m.rotation.x = s * 0.24; g.add(m); g.add(hop(3.6, 0.1, 0.1, GOT, 0, 8.74, s * 1.68, 0.01), hop(0.1, 0.1, 3.5, GOT, s * 1.68, 8.74, 0, 0.01)); }
    for (let k = 0; k < 14; k++) g.add(hop(0.55, 0.045, 0.045, SAT, 0, 0.4 + k * 0.42, 1.66, 0.01)); for (const s of [-1, 1]) g.add(hop(0.05, 6.4, 0.05, SAT, s * 0.28, 3.1, 1.66, 0.01));
    const den = new T.Group(); const c = tru(0.2, 0.13, 0.22, SATD, 14); c.rotation.x = Math.PI / 2; den.add(c); den.position.set(0.9, 7.5, -1.7); g.add(den);
    const b1 = baoCat(3, 3); b1.position.set(0, 6.18, -1.5); b1.scale.set(1, 1, 0.55); g.add(b1);
    return g;
  }
  // Lưới B40 trong suốt, một ảnh vẽ tay dùng chung.
  let luoiVat = null;
  function vatLuoi() {
    if (luoiVat) return luoiVat;
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.strokeStyle = "#fff"; x.lineWidth = 5; x.beginPath(); for (const [a, b, e, f] of [[-8, -8, 72, 72], [72, -8, -8, 72]]) { x.moveTo(a, b); x.lineTo(e, f); } x.stroke();
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = kho.aniso;
    luoiVat = new T.MeshStandardMaterial({ color: 0x8b9296, alphaMap: t, transparent: true, side: T.DoubleSide, roughness: 0.55, metalness: 0.6, depthWrite: false });
    luoiVat.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace("#include <alphamap_fragment>", "diffuseColor.a = smoothstep(0.25, 0.75, texture2D(alphaMap, vAlphaMapUv).r);"); };
    return luoiVat;
  }
  function rao(L) { // hàng rào lưới dài L dọc trục x, có dây thép gai trên đỉnh
    const g = new T.Group(), geo = new T.PlaneGeometry(L, 2.2), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L * 9, uv.getY(i) * 20);
    const m = new T.Mesh(geo, vatLuoi()); m.position.y = 1.15; g.add(m);
    for (let t = 0; t <= L + 0.01; t += Math.min(L, 5)) { const c = tru(0.045, 0.045, 2.5, SAT, 8); c.position.set(-L / 2 + t, 1.25, 0); g.add(c); const n = hop(0.04, 0.55, 0.04, SAT, -L / 2 + t, 2.68, 0.16, 0.005); n.rotation.x = 0.6; g.add(n); if (L < 1) break; }
    for (const y of [0.1, 2.25]) { const o = tru(0.025, 0.025, L, SAT, 6); o.rotation.z = Math.PI / 2; o.position.y = y; g.add(o); }
    const so = Math.max(8, Math.round(L * 5)), vong = new T.CatmullRomCurve3(Array.from({ length: so }, (_, i) => { const k = i / (so - 1), a2 = k * L * 5.2; return V(-L / 2 + k * L, 2.82 + Math.sin(a2) * 0.2, 0.24 + Math.cos(a2) * 0.2); }));
    g.add(new T.Mesh(new T.TubeGeometry(vong, Math.max(16, Math.round(L * (muc.gan ? 12 : 6))), 0.008, 3), SAT));
    return g;
  }
  function khoDan() {
    const g = new T.Group(), v = new T.Mesh(new T.CylinderGeometry(3, 3, 8, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), QSR); v.scale.y = 1.05; v.position.y = 0.35; g.add(v, hop(8.4, 0.5, 6.4, BT, 0, 0.1, 0, 0.05)); // nhà vòm
    for (let i = 0; i <= 5; i++) { const r = new T.Mesh(new T.TorusGeometry(3.03, 0.05, 6, 24, Math.PI), QS); r.rotation.y = Math.PI / 2; r.scale.y = 1.05; r.position.set(-4 + i * 1.6, 0.35, 0); g.add(r); }
    for (const s of [-1, 1]) g.add(hop(0.1, 2.4, 2.4, SAT, s * 4.02, 1.55, 0, 0.02), hop(0.06, 2.4, 0.06, SATD, s * 4.09, 1.55, 0, 0.01), hop(0.05, 0.6, 0.9, DO, s * 4.08, 2.1, 0, 0.01));
    for (let i = 0; i < 7; i++) { const t = new T.Group(); t.add(hop(1.1, 0.36, 0.42, QS, 0, 0.18, 0, 0.02), hop(1.13, 0.05, 0.45, SATD, 0, 0.3, 0, 0.01), hop(0.5, 0.12, 0.43, TRANG, 0, 0.18, 0.004, 0.002)); t.position.set(-2.6 + (i % 4) * 1.25 + Math.floor(i / 4) * 0.5, 0.35 + Math.floor(i / 4) * 0.38, 3.15); t.rotation.y = (i * 0.37) % 0.2 - 0.1; g.add(t); }
    return g;
  }
  function radar() {
    const g = new T.Group(); g.add(hop(5, 2.5, 5, TUONG, 0, 1.35, 0, 0.05), hop(5.4, 0.3, 5.4, BT, 0, 0.1, 0, 0.04), hop(5.3, 0.2, 5.3, BT, 0, 2.7, 0, 0.04), hop(1, 2, 0.08, SAT, 0, 1.2, 2.53, 0.02), hop(1.2, 0.6, 0.06, KINHNHA, -1.6, 1.7, 2.52, 0.01));
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const c = hop(0.09, 8, 0.09, SAT, a * 0.45, 6.7, b * 0.45, 0.01); c.rotation.set(-b * 0.035, 0, a * 0.035); g.add(c); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const k = 0.62 - i * 0.045; const a = hop(k * 1.75, 0.05, 0.05, SAT, 0, 3.2 + i * 0.85, s * k * 0.85, 0.008), b = hop(0.05, 0.05, k * 1.75, SAT, s * k * 0.85, 3.2 + i * 0.85, 0, 0.008); a.rotation.z = s * 0.5; b.rotation.x = s * 0.5; g.add(a, b); }
    const dish = new T.Group(), cg = new T.Group(); dish.name = "dish"; dish.position.y = 11;
    const chao = new T.Mesh(new T.LatheGeometry(Array.from({ length: 12 }, (_, i) => new T.Vector2((i / 11) * 2.6, (i / 11) ** 2 * 0.75)), 32), TRANG), lung = new T.Mesh(new T.LatheGeometry(Array.from({ length: 12 }, (_, i) => new T.Vector2(2.6 - (i / 11) * 2.6, (1 - i / 11) ** 2 * 0.75 - 0.05)), 32), SAT); cg.add(chao, lung);
    for (let i = 0; i < 3; i++) { const a = i * 2.094, m = hop(0.05, 1.9, 0.05, SATD, Math.cos(a) * 0.72, 1.05, Math.sin(a) * 0.72, 0.01); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.cos(a) * 1.4, 1.35, -Math.sin(a) * 1.4).normalize()); cg.add(m); }
    cg.add(tru(0.12, 0.18, 0.3, SATD).translateY(1.65)); cg.rotation.x = -1.25; cg.position.set(0, 0.6, -0.4); dish.add(cg, hop(0.7, 0.6, 0.7, SATD, 0, -0.1, 0, 0.04)); g.add(dish);
    return g;
  }
  function khoXang() {
    const g = new T.Group(); g.add(hop(7, 0.25, 7, BT, 0, 0.05, 0, 0.03));
    for (const z of [-2.2, 0, 2.2]) {
      const t = tru(0.95, 0.95, 5.2, TRANG, 28); t.rotation.z = Math.PI / 2; t.position.set(0, 1.55, z); g.add(t);
      for (const s of [-1, 1]) { const c = new T.Mesh(new T.SphereGeometry(0.95, 24, 12), TRANG); c.scale.set(0.35, 1, 1); c.position.set(s * 2.6, 1.55, z); g.add(c, hop(0.35, 0.9, 1.6, BT, s * 1.6, 0.5, z, 0.04)); const v = new T.Mesh(new T.TorusGeometry(0.965, 0.03, 6, 28), SAT); v.rotation.y = Math.PI / 2; v.position.set(s * 1.6, 1.55, z); g.add(v); }
      const n = tru(0.22, 0.22, 0.2, SAT); n.position.set(0.4, 2.55, z); g.add(n, hop(0.9, 0.4, 0.02, DO, -0.6, 1.6, z + 0.95, 0.002));
    }
    const o = tru(0.06, 0.06, 6, DO, 10); o.rotation.x = Math.PI / 2; o.position.set(2.0, 0.55, 0); g.add(o);
    for (const [x, z] of [[-3.1, 3], [-2.4, 3.15], [-2.8, 2.4]]) { const p = phuy(DO); p.position.set(x, 0.16, z); g.add(p); }
    return g;
  }
  return { sung, linh, tay, ao, DAT, vat, hop, tru, nha, thap, thung, phuy, baoCat, rao, khoDan, radar, khoXang, mau: { SAT, SATD, GOT, BT, QS, DO, TRANG } };
};
