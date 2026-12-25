// Loạn chiến: mô hình xe tăng, máy bay, trực thăng, tháp pháo, sở chỉ huy. Chỉ dựng hình, luật chơi nằm ở game.js và sim.js.
// Mũi xe hướng −Z, gốc ở mặt đất (máy bay: ở tâm thân), đơn vị mét. ct = true là bản chi tiết cho khoảng cách gần.
window.LoanChienHinh = (T, D, kho) => {
  const N = window.NhaCua(T, D, kho), { vat, hop, tru, ong, tam } = N, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI;
  // Màu phe: xanh lam xám và nâu đỏ, đều là màu sơn quân sự; vạch nhận dạng thì sáng hẳn.
  const PHE = [[0x636c6c, 0x3e4648, 0x2467be], [0x775847, 0x49342a, 0xb3281f]].map(([a, b, c]) => ({ son: vat(a, "ran"), tron: vat(a, "son"), dam: vat(b, "son"), vach: vat(c, "son") }));
  const THEP = vat(0x4a4e50, "thep"), DEN = vat(0x1d1f20, "son"), XICH = vat(0x34322f, "thep", { nham: 0.6 }), CAOSU = vat(0x1b1b1b, "cao"), KINH = vat(0x22343f, "thep", { kim: 1, nham: 0.07 }), TRANG = vat(0xe4e4de, "son"), GO = vat(0x6b573f, "go", { co: 1.5 }), BAT = vat(0x6d6a50, "vai"), DEN2 = vat(0x101010, "son"), BOM = vat(0x4a5240, "son"), VANG = vat(0xc9a227, "son"), DO = vat(0xb02a20, "son"), KEO = vat(0xaeb4b6, "thep");
  const nam = (o) => { o.rotation.z = PI / 2; return o; }; // trụ đứng → nằm ngang theo x
  const dat = (o, x, y, z) => { o.position.set(x, y, z); return o; };

  // Khối vát theo hình chiếu bằng: pts [[x, z]…] ngược chiều kim đồng hồ nhìn từ trên, cao h, mặt trên thu nhỏ s lần và dời dz.
  function chop(pts, h, s, m, y = 0, dz = 0, vien = 0.07) {
    const P = [], I = [], n = pts.length, v = [[0, 0.97, 0], [vien, 1, 0], [h - vien, s, dz], [h, s - 0.05, dz]].map(([yy, k, d]) => pts.map(([x, z]) => [x * k, yy, z * k + d]));
    const mat = (...q) => { const b = P.length / 3; for (const e of q) P.push(...e); for (let i = 1; i < q.length - 1; i++) I.push(b, b + i, b + i + 1); };
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; mat(v[k][i], v[k][j], v[k + 1][j], v[k + 1][i]); }
    mat(...v[3]); mat(...v[0].slice().reverse());
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    return dat(new T.Mesh(g, m), 0, y, 0);
  }
  // Thân tròn thuôn: các mặt cắt [z, y, bán kính ngang, bán kính đứng, độ vuông].
  function than(ds, m, seg = 20) {
    const P = [], I = [], w = seg;
    for (const [z, y, rx, ry, p = 2] of ds) for (let i = 0; i < w; i++) { const a = (i / w) * 2 * PI, c = Math.cos(a), s = Math.sin(a), e = 2 / p; P.push(Math.sign(c) * Math.abs(c) ** e * rx, y + Math.sign(s) * Math.abs(s) ** e * ry, z); }
    for (let k = 0; k < ds.length - 1; k++) for (let i = 0; i < w; i++) { const a = k * w + i, b = k * w + ((i + 1) % w); I.push(a, b, a + w, b, b + w, a + w); }
    for (const [k, d] of [[0, 0], [ds.length - 1, 1]]) { const c = P.length / 3; P.push(0, ds[k][1], ds[k][0]); for (let i = 0; i < w; i++) { const a = k * w + i, b = k * w + ((i + 1) % w); if (d) I.push(c, a, b); else I.push(c, b, a); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    return new T.Mesh(g, m);
  }
  // Cánh: gốc (x, y, z mép trước), sải một bên dai, dây cung c0 → c1, xuoi: mép trước lùi về sau, nghieng: đầu cánh cao hơn, day: độ dày tương đối.
  function canh(m, { x = 0, y = 0, z = 0, dai, c0, c1, xuoi = 0, nghieng = 0, day = 0.13, dung = false, tu = 0, den = 1 }) {
    const g = new T.Group(), U = [0, 0.03, 0.1, 0.25, 0.45, 0.7, 1], yt = (u) => 5 * day * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
    for (const s of dung ? [1] : [-1, 1]) {
      const P = [], I = [], cat = [], w = U.length * 2 - 2;
      for (const t of [0, 0.33, 0.66, 0.92, 0.985, 1]) { const q = tu + (den - tu) * t, tron = den === 1 ? (t > 0.99 ? 0.55 : t > 0.95 ? 0.86 : 1) : 1; cat.push([q * dai, (c0 + (c1 - c0) * q) * tron, xuoi * q + ((c0 + (c1 - c0) * q) * (1 - tron)) / 2, nghieng * q, t > 0.99 ? 0.25 : 1]); }
      for (const [d, c, dz, dy, mo] of cat) for (let i = 0; i < w; i++) { const tren = i < U.length, u = U[tren ? i : w - i], h = yt(u) * c * mo * (tren ? 1 : -0.72); P.push(...(dung ? [h, d, z + dz + u * c] : [s * (x + d), y + dy + h, z + dz + u * c])); if (dung) { P[P.length - 3] += x; P[P.length - 2] += y; } }
      const lat = !dung && s > 0;
      for (let k = 0; k < cat.length - 1; k++) for (let i = 0; i < w; i++) { const a = k * w + i, b = k * w + ((i + 1) % w); if (lat) I.push(a, b, a + w, b, b + w, a + w); else I.push(a, a + w, b, b, a + w, b + w); }
      const e = (cat.length - 1) * w; for (let i = 1; i < w - 1; i++) if (lat) I.push(e, e + i, e + i + 1); else I.push(e, e + i + 1, e + i);
      const h = new T.BufferGeometry(); h.setAttribute("position", new T.Float32BufferAttribute(P, 3)); h.setIndex(I); h.computeVertexNormals(); g.add(new T.Mesh(h, m));
    }
    return g;
  }
  const bat = (r, c) => { const g = new T.Group(); g.add(tru(r, r, 0.02, TRANG, 24), dat(tru(r * 0.84, r * 0.84, 0.03, c, 24), 0, 0.002, 0), dat(tru(r * 0.52, r * 0.52, 0.04, TRANG, 3), 0, 0.003, 0)); return g; }; // phù hiệu tròn có tam giác trắng

  // ---------- Xích và bánh ----------
  function xich(g, L, W, cao, nBanh, rong, ct) {
    const p = new T.Path(), a = L / 2, b = L / 2 - cao * 0.95, r = cao * 0.42, y1 = 0.05, y2 = cao;
    p.moveTo(-b, y1); p.lineTo(b, y1); p.quadraticCurveTo(b + r * 0.6, y1, a - r * 0.35, y2 * 0.5); p.quadraticCurveTo(a + 0.08, y2, a - r, y2); p.lineTo(-a + r, y2); p.quadraticCurveTo(-a - 0.08, y2, -a + r * 0.35, y2 * 0.5); p.quadraticCurveTo(-b - r * 0.6, y1, -b, y1);
    const dai = p.getLength(), R = Math.min(cao * 0.36, (2 * b) / nBanh / 2 - 0.02);
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - rong / 2);
      if (ct) {
        const n = Math.round(dai / 0.2), ds = p.getSpacedPoints(n);
        for (let i = 0; i < n; i++) { const u = ds[i], v = ds[(i + 1) % n], l = Math.hypot(v.x - u.x, v.y - u.y), m = hop(rong, 0.055, l * 0.84, XICH, x, (u.y + v.y) / 2, -(u.x + v.x) / 2, 0.012), t = Math.atan2(v.y - u.y, v.x - u.x); m.rotation.x = t; g.add(m); if (i % 2) { const q = hop(rong * 0.8, 0.05, 0.045, XICH, 0, -0.04, 0, 0.01); m.add(q); } }
      } else { const S = new T.Shape(p.getPoints(5)), m = new T.Mesh(new T.ExtrudeGeometry(S, { depth: rong, bevelEnabled: false }), XICH); m.rotation.y = PI / 2; m.position.x = x - rong / 2; g.add(m); }
      const banh = (z, y, r2, m2 = CAOSU) => { const seg = ct ? 20 : 10; g.add(dat(nam(tru(r2, r2, rong * 0.86, m2, seg)), x, y, z)); if (ct) g.add(dat(nam(tru(r2 * 0.78, r2 * 0.78, rong * 0.9, g.userData.dam, seg)), x, y, z), dat(nam(tru(r2 * 0.3, r2 * 0.36, rong * 1.02, g.userData.son, 12)), x, y, z)); };
      for (let i = 0; i < nBanh; i++) banh(-b + R * 0.9 + (i * (2 * b - R * 1.8)) / (nBanh - 1), 0.08 + R, R);
      banh(-(a - r * 0.92), y2 * 0.62, cao * 0.27); banh(a - r * 0.92, y2 * 0.62, cao * 0.3, THEP);
      if (ct) for (let i = 0; i < 3; i++) g.add(dat(nam(tru(0.11, 0.11, rong * 0.6, CAOSU, 10)), x, y2 - 0.14, (i - 1) * L * 0.24));
      if (ct) { const c = 12; for (let i = 0; i < c; i++) { const q = hop(rong * 0.5, 0.09, 0.07, THEP, 0, 0, 0, 0.01), t = (i / c) * 2 * PI; q.position.set(x, y2 * 0.62 + Math.sin(t) * cao * 0.31, a - r * 0.92 + Math.cos(t) * cao * 0.31); q.rotation.x = -t; g.add(q); } }
    }
  }
  // Bánh lốp: mỗi bên n bánh, lốp cao su có gai, mâm thép.
  function banhLop(g, L, W, cao, n, rong, ct) {
    const r = cao * 0.54;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const x = s * (W / 2 - rong / 2), z = (i - (n - 1) / 2) * L * 0.235, b = new T.Group();
      b.add(nam(tru(r, r, rong, CAOSU, ct ? 26 : 12)), nam(tru(r * 0.6, r * 0.6, rong * 1.04, g.userData.dam, ct ? 20 : 10)), nam(tru(r * 0.22, r * 0.28, rong * 1.16, g.userData.son, 10)));
      if (ct) { for (let k = 0; k < 18; k++) { const t = (k / 18) * 2 * PI, m = hop(rong * 0.96, 0.05, 0.09, CAOSU, 0, Math.sin(t) * r, Math.cos(t) * r, 0.01); m.rotation.x = -t; b.add(m); } for (let k = 0; k < 6; k++) { const t = (k / 6) * 2 * PI; b.add(dat(nam(tru(0.03, 0.03, rong * 1.1, THEP, 6)), 0, Math.sin(t) * r * 0.42, Math.cos(t) * r * 0.42)); } }
      g.add(dat(b, x, r, z), hop(rong * 0.5, 0.12, 0.5, XICH, x - s * rong * 0.7, r, z, 0.02));
    }
  }
  // Nòng pháo: từ z = 0 vươn tới −dai. loa: có loa giảm giật, hut: bầu hút khói ở đoạn giữa.
  function nong(m, r, dai, { loa = true, hut = false, bao = 1.5 } = {}) {
    const g = new T.Group(); g.add(ong(r, r * 1.22, dai, m, 0, 0, -dai / 2, 16), ong(r * bao, r * bao * 1.12, dai * 0.16, m, 0, 0, -dai * 0.08, 16), ong(r * 0.8, r * 0.8, 0.03, DEN2, 0, 0, -dai - (loa ? 0.46 : 0.004), 14));
    if (hut) g.add(ong(r * 1.55, r * 1.55, dai * 0.13, m, 0, 0, -dai * 0.62, 16), ong(r * 1.15, r * 1.55, 0.14, m, 0, 0, -dai * 0.695, 16), ong(r * 1.55, r * 1.2, 0.14, m, 0, 0, -dai * 0.545, 16));
    if (loa) for (const [z, k] of [[0.06, 1.35], [0.24, 1.75], [0.42, 1.75]]) g.add(ong(r * k, r * k, 0.11, THEP, 0, 0, -dai - z, 14)); if (loa) g.add(ong(r * 1.05, r * 1.05, 0.48, THEP, 0, 0, -dai - 0.22, 12));
    return g;
  }
  const sungMay = (dai = 1.1) => { const g = new T.Group(); g.add(hop(0.1, 0.16, 0.5, DEN, 0, 0, 0.1, 0.02), ong(0.022, 0.026, dai, THEP, 0, 0.02, -dai / 2, 8), hop(0.16, 0.18, 0.12, BOM, 0.14, -0.02, 0.05, 0.02), tru(0.03, 0.04, 0.3, THEP, 8).translateY(-0.2)); return g; };
  const naps = (r, m, x, y, z) => { const g = new T.Group(); g.add(tru(r, r * 1.06, 0.12, m, 20), dat(tru(r * 0.8, r * 0.86, 0.08, m, 20), 0, 0.09, 0), hop(0.07, 0.05, 0.22, DEN, r * 0.4, 0.15, 0, 0.015), hop(0.2, 0.08, 0.1, THEP, 0, 0.06, r * 0.95, 0.02)); return dat(g, x, y, z); };
  const dayAng = (x, y, z, c = 2.6) => { const a = tru(0.008, 0.02, c, DEN, 6); a.rotation.set(0.1, 0, 0.05); return dat(a, x, y + c / 2, z); };

  // ---------- Xe tăng ----------
  // [dài, rộng, cao xích, rộng xích, số bánh, cao mặt sàn thân]
  const XE = { tank_nhe: [6, 3.6, 1.05, 0.5, 5, 1.72], tank: [7.2, 4.1, 1.15, 0.62, 5, 1.85], tank_nang: [8.4, 4.8, 1.35, 0.8, 7, 2.3], tank_td: [7.8, 4.3, 1.15, 0.62, 6, 1.75], tank_pk: [7, 4, 1.1, 0.55, 6, 1.8], tank_tg: [7, 3.8, 1.05, 0.48, 6, 1.95], arty_tl: [7.5, 4, 1.15, 0.55, 6, 1.6], xe_lop: [7.4, 3.7, 1.15, 0.5, 4, 2.05], tank_ten: [6.4, 3.7, 1.05, 0.5, 5, 1.85], tank_doi: [8, 4.6, 1.25, 0.72, 6, 2.05], arty_lp: [7.6, 4.1, 1.15, 0.58, 6, 1.75] };
  const da = (w, l, k = 0.25, truoc = 1) => [[-w / 2 + k * w * 0.6 * truoc, -l / 2], [-w / 2, -l / 2 + l * k], [-w / 2, l / 2 - l * k * 0.7], [-w / 2 + k * w * 0.5, l / 2], [w / 2 - k * w * 0.5, l / 2], [w / 2, l / 2 - l * k * 0.7], [w / 2, -l / 2 + l * k], [w / 2 - k * w * 0.6 * truoc, -l / 2]]; // tháp nhìn từ trên: bát giác thuôn

  function xeTang(type, C, ct) {
    const g = new T.Group(), [L, W, cx, rx, nb, y] = XE[type], S = C.son, tp = new T.Group(); g.userData.son = C.tron; g.userData.dam = C.dam;
    const w1 = W - rx * 2 - 0.08, dau = type === "tank_nang" ? 0.4 : type === "tank_tg" ? 0.24 : 0.31, yc = cx + 0.08;
    (type === "xe_lop" ? banhLop : xich)(g, L * 0.97, W, cx, nb, rx, ct);
    // thân: mũi vát hai mặt, đuôi vát, phần trên trùm qua xích
    g.add(tam([[L * 0.36, 0.42], [L * 0.485, yc - 0.12], [L * dau, y], [-L * 0.42, y], [-L * 0.485, yc], [-L * 0.42, 0.45]], w1, S, 0, 0.03));
    if (type !== "tank_nang") g.add(tam([[L * 0.43, yc], [L * (dau - 0.01), y - 0.02], [-L * 0.41, y - 0.02], [-L * 0.46, yc]], W - 0.34, S, 0, 0.05));
    else g.add(tam([[L * 0.42, yc], [L * 0.4, y], [-L * 0.42, y], [-L * 0.45, yc]], W - 0.2, S, 0, 0.05));
    for (const s of [-1, 1]) {
      g.add(hop(rx + 0.12, 0.045, L * 0.94, C.tron, s * (W / 2 - rx / 2), yc - 0.02, 0, 0.015)); // chắn bùn
      if (ct) for (const e of [-1, 1]) { const m = hop(rx + 0.1, 0.03, 0.5, CAOSU, s * (W / 2 - rx / 2), yc - 0.17, e * (L * 0.47 + 0.16), 0.01); m.rotation.x = e * 0.75; g.add(m); }
    }
    const boong = (z0, z1) => { // nắp máy: lưới tản nhiệt
      g.add(hop(w1 * 0.86, 0.05, z1 - z0, C.dam, 0, y + 0.02, (z0 + z1) / 2, 0.02));
      if (ct) for (let z = z0 + 0.12; z < z1 - 0.08; z += 0.115) for (const s of [-1, 1]) { const m = hop(w1 * 0.36, 0.05, 0.035, DEN, s * w1 * 0.21, y + 0.065, z, 0.008); m.rotation.x = 0.5; g.add(m); }
      g.add(hop(w1 * 0.8, 0.02, 0.34, C.vach, 0, y + 0.05, z0 - 0.24, 0.005)); // vạch nhận dạng nhìn từ trên cao
    };
    if (ct) { // đồ lặt vặt trên thân
      for (const s of [-1, 1]) {
        const d = new T.Group(); d.add(ong(0.12, 0.1, 0.12, DEN, 0, 0, 0, 14), ong(0.1, 0.1, 0.02, TRANG, 0, 0, -0.07, 14)); g.add(dat(d, s * w1 * 0.44, yc + (y - yc) * 0.62, -L * 0.42)); // đèn pha
        const k = new T.Mesh(new T.TorusGeometry(0.1, 0.03, 6, 14), THEP); g.add(dat(k, s * w1 * 0.36, yc - 0.32, -L * 0.455 + 0.02)); // móc kéo
        g.add(hop(rx * 0.72, 0.22, 1, C.tron, s * (W / 2 - rx * 0.55), yc + 0.13, L * 0.05, 0.03), hop(rx * 0.6, 0.18, 0.7, GO, s * (W / 2 - rx * 0.55), yc + 0.11, L * 0.24, 0.02), hop(0.03, 0.05, 0.12, DEN, s * (W / 2 - rx * 0.2), yc + 0.16, L * 0.02, 0.01));
        const cap = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(s * w1 * 0.4, y + 0.04, L * 0.36), V(s * w1 * 0.49, y + 0.05, L * 0.1), V(s * w1 * 0.48, y + 0.05, -L * 0.1), V(s * w1 * 0.36, y + 0.04, -L * 0.22)]), 14, 0.025, 6), THEP); g.add(cap);
        const x = ong(0.09, 0.09, 0.5, THEP, s * w1 * 0.3, yc + 0.08, L * 0.47 + 0.12, 12); g.add(x, ong(0.07, 0.07, 0.01, DEN2, s * w1 * 0.3, yc + 0.08, L * 0.47 + 0.375, 12)); // ống xả
      }
      for (let i = 0; i < 4; i++) { const t = (i - 1.5) * 0.24, a = Math.atan2(y - yc + 0.12, L * (0.485 - dau)); const m = hop(rx * 0.8, 0.07, 0.19, XICH, 0, yc - 0.12 + (y - yc + 0.12) * 0.45 + Math.sin(a) * t + 0.05, -(L * 0.485 - L * (0.485 - dau) * 0.45) + Math.cos(a) * t, 0.015); m.rotation.x = a; m.position.x = -w1 * 0.05; g.add(m); } // mắt xích dự phòng trên mũi
      g.add(dat(naps(0.27, C.tron, -w1 * 0.24, y + 0.03, -L * (dau - 0.07)), -w1 * 0.24, y + 0.03, -L * (dau - 0.1)));
    }
    // tháp pháo
    let sung = null, zT = 0, yT = y;
    const kinh = (n, r, yy) => { if (ct) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; const m = hop(0.13, 0.07, 0.06, KINH, 0, 0, 0, 0.01); m.position.set(Math.sin(a) * r, yy, Math.cos(a) * r); m.rotation.y = a; tp.add(m); } };
    const vong = (r) => g.add(dat(tru(r, r * 1.03, 0.12, C.dam, ct ? 32 : 16), 0, yT + 0.05, zT));
    const phao = (r, dai, z, yy, o) => { sung = nong(C.tron, r, dai, o); sung.position.set(0, yy, z); tp.add(sung); return sung; };
    if (type === "tank" || type === "tank_nhe") { // tháp đúc tròn
      const k = type === "tank" ? 1 : 0.86, R = [1.5, 1.62, 1.6, 1.42, 1.1, 0.62, 0], H = [0, 0.14, 0.42, 0.72, 0.92, 1.03, 1.06], m = new T.Mesh(new T.LatheGeometry(R.map((r, i) => new T.Vector2(r * k, H[i] * k * 0.98)), ct ? 36 : 18), S); m.scale.z = 1.16; zT = -L * 0.02; tp.add(dat(m, 0, 0.1, 0));
      vong(1.42 * k); phao(0.085 * (k + 0.05), type === "tank" ? 4.7 : 3.5, -1.72 * k, 0.62 * k, { loa: type === "tank_nhe", hut: type === "tank" });
      tp.add(dat(new T.Mesh(new T.SphereGeometry(0.42 * k, 16, 12), C.dam), 0, 0.62 * k, -1.62 * k));
      if (ct) {
        tp.add(naps(0.34, C.tron, 0.55 * k, 1.02 * k, 0.15), naps(0.28, C.tron, -0.55 * k, 1.0 * k, 0.1)); kinh(8, 0.38, 1.1 * k); tp.children.slice(-8).forEach((o) => (o.position.x += 0.55 * k));
        const mg = sungMay(1.2); mg.position.set(-0.55 * k, 1.42 * k, -0.1); mg.rotation.x = 0.08; tp.add(mg);
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = ong(0.05, 0.05, 0.3, DEN, s * (1.35 * k + 0.1), 0.72 * k - i * 0.02, -0.85 * k + i * 0.16, 10); t.rotation.set(-PI / 2 + 0.5, 0, -s * 0.5); tp.add(t); } // ống phóng khói
        for (const s of [-1, 1]) tp.add(hop(0.03, 0.05, 1.1, THEP, s * 1.5 * k, 0.62 * k, 0.25, 0.01));
        const b = nam(tru(0.17, 0.17, 1.7 * k, BAT, 14)); tp.add(dat(b, 0, 0.62 * k, 1.98 * k), hop(1.9 * k, 0.05, 0.5, THEP, 0, 0.42 * k, 1.9 * k, 0.01)); // bạt cuộn sau tháp
        tp.add(dayAng(-0.9 * k, 0.9 * k, 0.7), dayAng(0.95 * k, 0.88 * k, 0.75, 2));
        const dn = new T.Group(); dn.add(ong(0.2, 0.17, 0.2, DEN, 0, 0, 0, 16), ong(0.18, 0.18, 0.02, KINH, 0, 0, -0.11, 16)); tp.add(dat(dn, 0.62 * k, 0.85 * k, -1.38 * k));
      }
      tp.add(dat(new T.Mesh(new T.LatheGeometry([[1.605, 0.3], [1.625, 0.3], [1.61, 0.44], [1.59, 0.44]].map(([a, b]) => new T.Vector2(a * k, b * k)), ct ? 36 : 18), C.vach), 0, 0.12, 0)); tp.children[tp.children.length - 1].scale.z = 1.16;
      boong(L * 0.25, L * 0.4);
      if (type === "tank") for (const s of [-1, 1]) { const t = nam(tru(0.27, 0.27, 1.05, C.dam, ct ? 20 : 10)); g.add(dat(t, s * 0.72, y - 0.12, L * 0.49 + 0.18)); if (ct) for (const e of [-0.3, 0.3]) { const d = new T.Mesh(new T.TorusGeometry(0.275, 0.018, 6, 20), THEP); d.rotation.y = PI / 2; g.add(dat(d, s * 0.72 + e, y - 0.12, L * 0.49 + 0.18)); } }
    } else if (type === "tank_nang") { // tháp hàn vuông, giáp hông treo
      zT = -L * 0.03; vong(1.75); tp.add(chop(da(3.3, 4.1, 0.2), 1.05, 0.88, S, 0.1, 0.12, 0.08), hop(2.5, 0.82, 0.62, S, 0, 0.62, 2.2, 0.06));
      phao(0.115, 5.4, -2.15, 0.62, { loa: true, bao: 1.7 }); tp.add(hop(2.1, 0.78, 0.5, C.tron, 0, 0.62, -2.05, 0.09), ong(0.3, 0.42, 0.6, C.tron, 0, 0.62, -2.5, 18));
      for (const s of [-1, 1]) {
        const n = 5; for (let i = 0; i < n; i++) { const m = hop(0.05, 0.92, (L * 0.8) / n - 0.05, S, s * (W / 2 + 0.07), yc - 0.24, (i - (n - 1) / 2) * ((L * 0.8) / n), 0.015); m.rotation.z = s * 0.03; g.add(m); }
        tp.add(hop(0.05, 0.34, 1.1, C.vach, s * 1.62, 0.55, 0.35, 0.01));
        if (ct) { for (let i = 0; i < 4; i++) tp.add(hop(0.09, 0.42, 0.19, XICH, s * 1.63, 0.6, -0.62 - i * 0.23, 0.015)); const t = ong(0.16, 0.16, 0.75, THEP, s * 0.55, y - 0.35, L * 0.47, 16); t.rotation.x = 0; g.add(t); }
      }
      if (ct) {
        tp.add(dat(tru(0.42, 0.45, 0.3, C.tron, 24), -0.72, 1.28, 0.55), naps(0.34, C.tron, -0.72, 1.45, 0.55), naps(0.3, C.tron, 0.72, 1.17, 0.1)); kinh(8, 0.44, 1.36); tp.children.slice(-8).forEach((o) => { o.position.x -= 0.72; o.position.z += 0.55; });
        const mg = sungMay(1.3); mg.position.set(-0.72, 1.85, 0.2); tp.add(mg, dayAng(1.1, 1.1, 1.5, 2.8), hop(0.5, 0.16, 0.5, C.dam, 0.4, 1.2, 1.2, 0.04));
        for (const s of [-1, 1]) tp.add(dat(nam(tru(0.15, 0.15, 1, BAT, 12)), s * 0.55, 1.12, 2.25));
      }
      boong(L * 0.24, L * 0.41);
    } else if (type === "tank_td") { // pháo chống tăng: khoang chiến đấu liền thân, nòng rất dài
      const a = tam([[L * 0.34, y - 0.1], [L * 0.1, y + 1.12], [-L * 0.2, y + 1.12], [-L * 0.27, y - 0.05]], W - 1.1, S, 0, 0.06); g.add(a);
      for (const s of [-1, 1]) { const m = tam([[L * 0.26, y - 0.1], [L * 0.09, y + 0.98], [-L * 0.19, y + 0.98], [-L * 0.25, y - 0.05]], 0.4, S, s * (W / 2 - 0.62), 0.05); m.rotation.order = "ZYX"; m.rotation.z = s * 0.2; g.add(m, hop(0.05, 0.3, 1.2, C.vach, s * (W / 2 - 0.4), y + 0.42, 0.2, 0.01)); if (ct) g.add(dat(nam(tru(0.17, 0.17, 1.1, BAT, 12)), s * 0.6, y + 1.28, L * 0.17)); }
      zT = -L * 0.2; tp.add(dat(new T.Mesh(new T.SphereGeometry(0.62, 20, 14), C.tron), 0, 0.72, 0), hop(1.3, 0.85, 0.5, C.dam, 0, 0.68, 0.05, 0.12)); phao(0.11, 6, -0.45, 0.72, { loa: true, bao: 1.9 });
      if (ct) { const q = new T.Group(); q.add(naps(0.36, C.tron, 0.7, y + 1.16, 0.5), naps(0.3, C.tron, -0.7, y + 1.16, 0.4), dayAng(-1.1, y + 1.1, 1.1), hop(0.5, 0.14, 0.4, C.dam, 0, y + 1.2, -0.3, 0.03)); const mg = sungMay(1.1); mg.position.set(0.7, y + 1.55, 0.1); q.add(mg); g.add(q); }
      boong(L * 0.27, L * 0.42);
    } else if (type === "tank_tg") { // xe chiến đấu bộ binh: pháo tự động 30 ly
      zT = -L * 0.04; vong(1.05); tp.add(chop(da(2.1, 2.5, 0.3), 0.72, 0.8, S, 0.1, 0.05), hop(0.75, 0.5, 0.45, C.tron, 0, 0.46, -1.15, 0.08)); phao(0.045, 2.9, -1.3, 0.5, { loa: false, bao: 1.9 });
      for (const s of [-1, 1]) { tp.add(hop(0.04, 0.24, 0.8, C.vach, s * 1.0, 0.44, 0.1, 0.01)); const r = new T.Group(); r.add(ong(0.11, 0.11, 1.15, BOM, 0, 0, 0, 14), ong(0.09, 0.09, 0.02, DEN2, 0, 0, -0.58, 12), hop(0.05, 0.16, 0.4, THEP, -s * 0.13, 0, 0.1, 0.01)); tp.add(dat(r, s * 1.25, 0.62, 0.05)); g.add(hop(0.06, 0.62, L * 0.62, S, s * (W / 2 + 0.02), yc - 0.12, 0, 0.02)); }
      if (ct) {
        tp.add(naps(0.28, C.tron, 0.42, 0.82, 0.25), naps(0.24, C.tron, -0.45, 0.82, 0.2), dayAng(-0.8, 0.7, 0.9, 2.3), hop(0.32, 0.3, 0.34, C.dam, -0.35, 0.98, -0.45, 0.04), hop(0.22, 0.18, 0.02, KINH, -0.35, 1.0, -0.63, 0.01));
        for (const s of [-1, 1]) { g.add(hop(0.85, 1, 0.09, C.tron, s * 0.52, yc + 0.18, L * 0.475, 0.04), hop(0.06, 0.2, 0.06, DEN, s * 0.2, yc + 0.2, L * 0.49, 0.01), hop(0.8, 0.05, 1.5, C.tron, s * 0.6, y + 0.03, L * 0.24, 0.02)); for (let i = 0; i < 3; i++) g.add(hop(0.02, 0.09, 0.2, KINH, s * (W / 2 - 0.2), y - 0.18, L * 0.1 + i * 0.6, 0.005)); }
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = ong(0.045, 0.045, 0.24, DEN, s * 0.75, 0.6 - i * 0.12, -0.95, 10); t.rotation.set(-PI / 2 + 0.55, 0, -s * 0.4); tp.add(t); }
      }
      g.add(hop(w1 * 0.7, 0.02, 0.3, C.vach, 0, y + 0.02, L * 0.12, 0.005));
    } else if (type === "tank_pk") { // phòng không: 2 nòng 35 ly, ra đa tròn trên nóc
      zT = 0.1; vong(1.35); tp.add(chop(da(2.5, 3, 0.18), 1, 0.92, S, 0.1, 0.05), hop(1.3, 0.5, 0.7, C.tron, 0, 1.1, 0.75, 0.06)); sung = new T.Group(); sung.position.set(0, 0.75, -0.3); sung.rotation.x = 0.5;
      for (const s of [-1, 1]) { const n = nong(C.dam, 0.05, 3.1, { loa: false, bao: 1.7 }); n.position.set(s * 1.55, 0, -0.5); sung.add(n, hop(0.4, 0.5, 1.5, C.tron, s * 1.55, 0, 0, 0.06), ong(0.085, 0.075, 0.3, THEP, s * 1.55, 0, -3.65, 12)); if (ct) for (let i = 0; i < 6; i++) sung.add(ong(0.07, 0.07, 0.05, THEP, s * 1.55, 0, -1.2 - i * 0.22, 10)); tp.add(nam(dat(tru(0.2, 0.2, 0.6, C.dam, 14), s * 1.3, 0.75, -0.3)), hop(0.04, 0.3, 1, C.vach, s * 1.27, 0.5, 0.75, 0.01)); }
      tp.add(sung);
      const r = new T.Group(), ch = new T.Mesh(new T.LatheGeometry([0, 0.3, 0.55, 0.75].map((q) => new T.Vector2(q, q * q * 0.35)), ct ? 28 : 14), C.dam), sau = new T.Mesh(new T.LatheGeometry([0.75, 0.55, 0.3, 0].map((q) => new T.Vector2(q, q * q * 0.35 + 0.02)), ct ? 28 : 14), KEO); r.add(ch, sau, tru(0.02, 0.03, 0.4, DEN, 8).translateY(0.2)); r.rotation.x = -PI / 2; tp.add(dat(r, 0, 1.0, -1.45), hop(0.3, 0.4, 0.3, C.dam, 0, 0.85, -1.2, 0.04));
      const s2 = new T.Group(); s2.add(tru(0.1, 0.14, 0.5, C.dam, 12), hop(1.7, 0.5, 0.18, C.tron, 0, 0.45, 0, 0.06), hop(1.6, 0.4, 0.02, DEN, 0, 0.45, -0.1, 0.005)); tp.add(dat(s2, 0, 1.55, 0.8));
      if (ct) tp.add(naps(0.28, C.tron, 0.55, 1.12, 0), naps(0.28, C.tron, -0.55, 1.12, 0), dayAng(1, 1, 1.2, 2));
      boong(L * 0.27, L * 0.42);
    } else if (type === "xe_lop") { // bọc thép 8 bánh: mũi nhọn, tháp nhỏ lệch trước, pháo 57 ly
      zT = -L * 0.06; vong(1); tp.add(chop(da(2, 2.3, 0.32), 0.78, 0.74, S, 0.1, 0.08), hop(0.6, 0.46, 0.5, C.tron, 0, 0.48, -1.05, 0.08)); phao(0.06, 3.1, -1.25, 0.5, { loa: true, bao: 1.7 });
      for (const s of [-1, 1]) {
        tp.add(hop(0.04, 0.22, 0.8, C.vach, s * 0.92, 0.46, 0.15, 0.01)); g.add(hop(0.05, 0.16, L * 0.5, C.vach, s * (W / 2 - 0.15), y - 0.25, L * 0.12, 0.01));
        if (ct) { for (let i = 0; i < 3; i++) g.add(hop(0.05, 0.2, 0.34, KINH, s * (W / 2 - 0.13), y - 0.02, L * 0.08 + i * 0.75, 0.02)); g.add(hop(0.12, 0.3, 0.8, BAT, s * (W / 2 - 0.02), y + 0.1, L * 0.3, 0.05), ong(0.08, 0.08, 1.2, THEP, s * (W / 2 - 0.3), y + 0.14, L * 0.3, 12)); }
      }
      if (ct) { tp.add(naps(0.26, C.tron, 0.36, 0.88, 0.3), naps(0.24, C.tron, -0.36, 0.88, 0.3), dayAng(0.7, 0.7, 0.8, 2.4)); const mg = sungMay(0.9); mg.position.set(0.36, 1.25, 0); tp.add(mg); g.add(hop(1.5, 1, 0.08, C.tron, 0, yc + 0.2, L * 0.48, 0.04), hop(0.7, 0.24, 0.04, KINH, 0, y - 0.1, -L * 0.36, 0.02)); const du = nam(tru(0.42, 0.42, 0.24, CAOSU, 20)); du.rotation.set(0, 0, 0); g.add(dat(du, 0.75, y + 0.2, L * 0.34)); }
      boong(L * 0.2, L * 0.32);
    } else if (type === "tank_ten") { // chống tăng: cột nâng, hộp bốn ống phóng
      zT = L * 0.05; vong(0.95); tp.add(chop(da(1.7, 1.9, 0.25), 0.5, 0.85, S, 0.1), hop(0.5, 1.1, 0.6, C.dam, 0, 0.95, 0.15, 0.06), hop(0.34, 0.34, 0.4, C.tron, 0, 1.0, -0.4, 0.05), hop(0.26, 0.2, 0.02, KINH, 0, 1.0, -0.61, 0.01));
      sung = new T.Group(); sung.position.set(0, 1.55, 0.1);
      for (const s of [-1, 1]) { sung.add(hop(0.98, 0.98, 2.5, S, s * 0.78, 0, 0, 0.06), hop(0.04, 0.4, 1.2, C.vach, s * 1.28, 0, 0.2, 0.01)); for (const k of [-1, 1]) sung.add(ong(0.2, 0.2, 0.03, DEN2, s * 0.78, k * 0.23, -1.26, ct ? 18 : 10), ong(0.03, 0.17, 0.3, DO, s * 0.78, k * 0.23, -1.2, 12), ong(0.2, 0.2, 0.03, DEN2, s * 0.78, k * 0.23, 1.26, ct ? 18 : 10)); if (ct) for (const z of [-0.95, 0, 0.95]) sung.add(hop(1.03, 1.03, 0.07, C.dam, s * 0.78, 0, z, 0.02)); }
      sung.add(hop(0.7, 0.3, 0.7, C.tron, 0, 0, 0, 0.05)); tp.add(sung);
      if (ct) { g.add(naps(0.3, C.tron, -0.7, y + 0.03, -L * 0.12), dayAng(-1.2, y, L * 0.3, 2.5), hop(1.1, 0.35, 0.7, C.dam, 0.6, y + 0.18, L * 0.38, 0.04)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = ong(0.05, 0.05, 0.26, DEN, s * 0.85, 0.62, -0.5 + i * 0.16, 10); t.rotation.set(-PI / 2 + 0.55, 0, -s * 0.5); tp.add(t); } }
      boong(L * 0.27, L * 0.42);
    } else if (type === "tank_doi") { // hai nòng: tháp dẹt rất rộng, giáp chữ V phía trước
      zT = -L * 0.02; vong(1.6); tp.add(chop([[-0.5, -2.3], [-1.75, -1.1], [-1.75, 1.2], [-1.2, 1.9], [1.2, 1.9], [1.75, 1.2], [1.75, -1.1], [0.5, -2.3]], 0.95, 0.86, S, 0.1, 0.12, 0.08), hop(2.2, 0.7, 0.55, C.tron, 0, 0.58, -1.75, 0.09), hop(2.3, 0.6, 0.7, S, 0, 0.5, 2.05, 0.06));
      sung = new T.Group(); sung.position.set(0, 0.6, -1.95); for (const s of [-1, 1]) { const n = nong(C.tron, 0.092, 4.7, { loa: false, hut: true, bao: 1.7 }); n.position.x = s * 0.55; sung.add(n, ong(0.21, 0.27, 0.45, C.tron, s * 0.55, 0, -0.1, 16)); } tp.add(sung);
      for (const s of [-1, 1]) {
        tp.add(hop(0.05, 0.32, 1.2, C.vach, s * 1.7, 0.52, 0.2, 0.01));
        for (let i = 0; i < 4; i++) { const m = hop(0.05, 0.6, (L * 0.78) / 4 - 0.06, S, s * (W / 2 + 0.06), yc - 0.14, (i - 1.5) * ((L * 0.78) / 4), 0.015); g.add(m); }
        if (ct) for (let i = 0; i < 4; i++) { const t = ong(0.055, 0.055, 0.3, DEN, s * 1.72, 0.72 - i * 0.01, -0.95 + i * 0.17, 10); t.rotation.set(-PI / 2 + 0.5, 0, -s * 0.6); tp.add(t); }
      }
      if (ct) { tp.add(naps(0.34, C.tron, 0.75, 1.07, 0.45), naps(0.3, C.tron, -0.75, 1.07, 0.45), hop(0.44, 0.34, 0.4, C.dam, 0, 1.2, -0.35, 0.05), hop(0.32, 0.2, 0.02, KINH, 0, 1.22, -0.56, 0.01), dayAng(-1.2, 1, 1.5, 2.7), dayAng(1.2, 1, 1.5, 2.2)); const mg = sungMay(1.2); mg.position.set(-0.75, 1.5, 0.2); tp.add(mg); for (const s of [-1, 1]) tp.add(dat(nam(tru(0.15, 0.15, 0.9, BAT, 12)), s * 0.6, 0.95, 2.1)); }
      boong(L * 0.27, L * 0.42);
    } else if (type === "arty_lp") { // lựu pháo tự hành: tháp hộp cao đặt lùi, nòng dài ngẩng sẵn
      zT = L * 0.16; vong(1.5); tp.add(chop([[-1.1, -1.9], [-1.65, -1.2], [-1.65, 2], [1.65, 2], [1.65, -1.2], [1.1, -1.9]], 1.65, 0.9, S, 0.1, 0.1, 0.09), hop(1, 0.95, 0.6, C.tron, 0, 0.95, -1.7, 0.12));
      phao(0.13, 5.2, -1.85, 1, { loa: true, hut: true, bao: 1.6 }); sung.rotation.x = 0.45; for (const s of [-1, 1]) sung.add(ong(0.07, 0.07, 1.6, THEP, s * 0.26, 0.1, -0.7, 10));
      for (const s of [-1, 1]) { tp.add(hop(0.05, 0.4, 1.7, C.vach, s * 1.6, 1.05, 0.3, 0.01)); const k = tam([[-0.1, 0], [0.75, -0.95], [0.9, -0.95], [0.1, 0]], 0.5, C.dam, s * 1, 0.03); g.add(dat(k, s * 1, y - 0.5, L * 0.48)); if (ct) tp.add(hop(0.06, 0.8, 0.7, C.tron, s * 1.64, 0.8, 1.3, 0.02), hop(0.08, 0.08, 0.2, DEN, s * 1.68, 0.8, 1.1, 0.01), hop(0.06, 0.4, 0.8, BAT, s * 1.66, 0.6, -0.5, 0.03)); }
      if (ct) { tp.add(naps(0.36, C.tron, 0.75, 1.78, 0.2), naps(0.3, C.tron, -0.75, 1.78, 0.3), dayAng(1.1, 1.6, 1.4, 2.8), hop(1.7, 1.1, 0.07, C.tron, 0, 0.85, 2.03, 0.03)); const mg = sungMay(1.2); mg.position.set(0.75, 2.2, -0.1); tp.add(mg); g.add(hop(0.9, 0.24, 0.7, C.dam, -0.9, y + 0.13, -L * 0.26, 0.04)); for (const x of [-0.35, 0, 0.35]) g.add(ong(0.1, 0.1, 0.62, VANG, x, y + 0.13, L * 0.44, 12)); }
      g.add(hop(w1 * 0.7, 0.02, 0.32, C.vach, 0, y + 0.03, -L * 0.24, 0.005));
    } else { // pháo tên lửa: buồng lái phía trước, giàn 6 ống xoay phía sau
      g.add(tam([[L * 0.42, y - 0.1], [L * 0.4, y + 0.55], [L * 0.33, y + 1.15], [L * 0.1, y + 1.2], [L * 0.09, y - 0.1]], W - 0.7, S, 0, 0.06));
      for (const x of [-0.95, 0, 0.95]) { const m = hop(0.82, 0.56, 0.04, KINH, x, y + 0.84, -L * 0.368, 0.02); m.rotation.x = -0.41; g.add(m); }
      for (const s of [-1, 1]) g.add(hop(0.04, 0.5, 0.8, KINH, s * (W / 2 - 0.335), y + 0.75, -L * 0.2, 0.02), hop(0.04, 0.2, 1.4, C.vach, s * (W / 2 - 0.34), y + 0.25, -L * 0.24, 0.01), hop(0.1, 0.36, 0.2, DEN, s * (W / 2 - 0.16), y + 0.85, -L * 0.36, 0.02));
      zT = L * 0.2; vong(1.2); tp.add(hop(2.2, 0.35, 2, C.dam, 0, 0.3, 0, 0.05));
      const p = new T.Group(); p.position.set(0, 1.25, 0.1); p.rotation.x = 0.42; p.add(hop(2.7, 0.08, 3.6, C.tron, 0, -0.78, 0, 0.02));
      for (let i = 0; i < 6; i++) { const x = ((i % 3) - 1) * 0.86, yy = (Math.floor(i / 3) - 0.5) * 0.78; p.add(ong(0.34, 0.34, 3.7, S, x, yy, 0, ct ? 20 : 10), ong(0.29, 0.29, 0.02, DEN2, x, yy, -1.86, ct ? 18 : 10), ong(0.05, 0.24, 0.42, i % 2 ? DO : BOM, x, yy, -1.7, 12)); if (ct) for (const z of [-1.5, 0, 1.5]) p.add(ong(0.37, 0.37, 0.08, C.dam, x, yy, z, 20)); }
      for (const s of [-1, 1]) { p.add(hop(0.08, 1.7, 3.2, C.tron, s * 1.36, 0, 0, 0.02)); const k = tru(0.07, 0.09, 1.1, THEP, 10); k.rotation.x = -0.35; tp.add(dat(k, s * 0.9, 0.7, -0.75)); }
      tp.add(p); sung = p; if (ct) g.add(dayAng(1.2, y + 1.1, -L * 0.12), naps(0.32, C.tron, 0.6, y + 1.24, -L * 0.2), hop(1.4, 0.3, 0.8, C.dam, 0, y + 0.15, L * 0.44, 0.04));
    }
    tp.position.set(0, yT, zT); g.add(tp);
    return { g, turret: tp, sung, props: [], rotor: null };
  }

  // ---------- Máy bay ----------
  const motMo = new T.MeshBasicMaterial({ color: 0x20242a, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }); // đĩa mờ khi cánh quạt quay nhanh
  function chongChong(r, n, m = DEN) {
    const q = new T.Group(); for (let i = 0; i < n; i++) { const c = new T.Group(), b = hop(0.2, r * 0.94, 0.05, m, 0, r * 0.5, 0, 0.02); b.rotation.y = 0.5; c.add(b, hop(0.19, r * 0.1, 0.055, VANG, 0, r * 0.94, 0, 0.02)); c.children[1].rotation.y = 0.5; c.rotation.z = (i / n) * 2 * PI; q.add(c); }
    q.add(than([[-0.55, 0, 0.02, 0.02], [-0.45, 0, 0.14, 0.14], [-0.2, 0, 0.25, 0.25], [0.12, 0, 0.3, 0.3]], VANG, 14)); const d = new T.Mesh(new T.CircleGeometry(r, 32), motMo); d.position.z = -0.05; q.add(d);
    return q;
  }
  function kinhLai(g, z0, z1, y, rx, ry, ct, C) { // buồng lái: kính giọt nước, khung kim loại, phi công
    const l = z1 - z0; g.add(than([[z0, y, 0.05, 0.03], [z0 + l * 0.12, y, rx * 0.72, ry * 0.55], [z0 + l * 0.32, y, rx, ry], [z0 + l * 0.6, y, rx * 0.95, ry * 0.92], [z0 + l * 0.85, y, rx * 0.6, ry * 0.5], [z1, y, 0.06, 0.04]], KINH, 18));
    if (ct) for (const [k, s] of [[0.2, 0.86], [0.34, 1.02], [0.58, 0.98], [0.76, 0.8]]) { const v = new T.Mesh(new T.TorusGeometry(1, 0.035, 5, 22, PI), C.tron); v.scale.set(rx * s, ry * s, 1); g.add(dat(v, 0, y, z0 + l * k)); }
  }
  const mangBom = (g, x, y, z, loai) => { const m = new T.Group(); if (loai === "tl") m.add(ong(0.03, 0.09, 0.25, DO, 0, 0, -0.95, 12), ong(0.09, 0.09, 1.7, TRANG, 0, 0, 0, 12), hop(0.5, 0.02, 0.28, TRANG, 0, 0, 0.72, 0.005), hop(0.02, 0.5, 0.28, TRANG, 0, 0, 0.72, 0.005)); else { const k = loai === "to" ? 1.4 : 1; m.add(than([[-1.05 * k, 0, 0.02, 0.02], [-0.85 * k, 0, 0.17 * k, 0.17 * k], [-0.4 * k, 0, 0.24 * k, 0.24 * k], [0.3 * k, 0, 0.22 * k, 0.22 * k], [1 * k, 0, 0.07 * k, 0.07 * k]], BOM, 14), hop(0.5 * k, 0.02, 0.32 * k, BOM, 0, 0, 0.92 * k, 0.005), hop(0.02, 0.5 * k, 0.32 * k, BOM, 0, 0, 0.92 * k, 0.005), ong(0.245 * k, 0.245 * k, 0.07, VANG, 0, 0, -0.35 * k, 14)); } m.add(hop(0.07, 0.26, 0.6, THEP, 0, 0.26, 0, 0.02)); g.add(dat(m, x, y, z)); };

  function mayBay(type, C, ct) {
    const g = new T.Group(), props = [], S = C.son, seg = ct ? 24 : 12, them = (o, z, x = 0, y = 0) => { const q = o; q.position.set(x, y, z); g.add(q); props.push(q); };
    const phuHieu = (x, y, z, r, ng = 0) => { for (const s of [-1, 1]) for (const k of [-1, 1]) { const b = bat(r, C.vach); b.position.set(s * x, y + k * 0.13 * r * 1.6, z); if (k < 0) b.rotation.x = PI; b.rotation.z += s * ng * k; g.add(b); } };
    const duoi = (z, h, c, m = S) => g.add(canh(m, { dung: true, y: 0.1, z, dai: h, c0: c, c1: c * 0.5, xuoi: c * 0.5, day: 0.1 }));
    if (type === "plane_tk" || type === "plane") {
      const f = type === "plane_tk", L = f ? 10.4 : 9.6, a = -L / 2;
      g.add(than(f ? [[a, -0.05, 0.42, 0.44], [a + 0.6, -0.05, 0.52, 0.58], [a + 2.2, -0.05, 0.58, 0.74, 2.4], [a + 4, 0, 0.62, 0.84, 2.3], [a + 5.6, 0.05, 0.56, 0.78], [a + 7.6, 0.14, 0.36, 0.52], [a + 9.4, 0.22, 0.17, 0.3], [a + L, 0.26, 0.05, 0.12]] : [[a, 0, 0.68, 0.7], [a + 0.25, 0, 0.78, 0.8], [a + 1.4, 0, 0.8, 0.84], [a + 1.6, 0, 0.72, 0.8], [a + 3.6, 0.02, 0.68, 0.84], [a + 5.4, 0.08, 0.54, 0.7], [a + 7.4, 0.16, 0.32, 0.46], [a + 9, 0.22, 0.14, 0.26], [a + L, 0.25, 0.05, 0.1]], S, seg));
      if (f) { const q = tam([[-0.9, -0.55], [0.9, -0.62], [0.95, -1.08], [0.4, -1.16], [-1.3, -0.8]], 0.62, C.tron, 0, 0.09); g.add(dat(q, 0, 0, 0.6), hop(0.5, 0.32, 0.03, DEN2, 0, -0.86, -0.38, 0.02)); } else { g.add(ong(0.62, 0.62, 0.06, DEN2, 0, 0, a - 0.02, 24)); if (ct) for (let i = 0; i < 9; i++) { const t = (i / 9) * 2 * PI, c = tru(0.09, 0.09, 0.42, THEP, 8); c.rotation.z = t - PI / 2; g.add(dat(c, Math.cos(t) * 0.36, Math.sin(t) * 0.36, a - 0.08)); } }
      const cg = { x: 0.3, y: f ? -0.42 : -0.3, z: a + (f ? 3.1 : 2.5), dai: f ? 5 : 5.4, c0: f ? 2.7 : 2.6, c1: f ? 1.15 : 1.3, xuoi: f ? 1.5 : 0.35, nghieng: f ? 0.42 : 0.5, day: 0.14 };
      g.add(canh(S, { ...cg, den: 0.84 }), canh(C.vach, { ...cg, tu: 0.84 }), canh(S, { x: 0.12, y: 0.24, z: a + L - 1.5, dai: 1.85, c0: 1.15, c1: 0.62, xuoi: 0.3, day: 0.1 })); duoi(a + L - 1.75, 1.45, 1.5); g.add(canh(C.vach, { dung: true, y: 0.1, z: a + L - 1.75, dai: 1.45, c0: 1.5, c1: 0.75, xuoi: 0.75, day: 0.104, tu: 0.55 }));
      phuHieu(3.1, cg.y + 0.29, cg.z + (f ? 1.9 : 1.35), 0.52, 0.09); g.add(than([[a + 6.6, 0.1, 0.47, 0.63], [a + 7.05, 0.12, 0.42, 0.58]], C.vach, seg));
      kinhLai(g, a + (f ? 3.6 : 3.3), a + (f ? 6.1 : 5.7), 0.62, 0.42, 0.55, ct, C); them(chongChong(f ? 1.65 : 1.6, f ? 4 : 3), a - 0.12);
      for (const s of [-1, 1]) { if (f) for (const x of [2, 2.45]) g.add(ong(0.035, 0.045, 1.1, DEN, s * x, -0.24, cg.z + 0.35, 8)); else { for (const x of [2, 2.3]) g.add(ong(0.03, 0.035, 0.5, DEN, s * x, -0.13, cg.z + 0.05, 8)); mangBom(g, s * 3.3, -0.52, cg.z + 1, "tl"); mangBom(g, s * 2.6, -0.58, cg.z + 1, "tl"); } if (ct) for (let i = 0; i < 6; i++) g.add(ong(0.045, 0.05, 0.2, THEP, s * 0.6, 0.2, a + 1.3 + i * 0.24, 8)); }
      if (ct) g.add(dayAng(0, 0.75, a + 6.2, 0.7));
    } else if (type === "plane_ht") { // hai tầng cánh: thân vải, càng bánh cố định, buồng lái hở
      const L = 7.8, a = -L / 2, z = a + 1.5;
      g.add(than([[a, 0, 0.6, 0.62], [a + 0.3, 0, 0.7, 0.72], [a + 1.2, 0, 0.7, 0.76], [a + 3.2, 0.03, 0.56, 0.7, 2.6], [a + 5.6, 0.14, 0.3, 0.42, 2.6], [a + L, 0.24, 0.06, 0.16]], S, seg), ong(0.55, 0.55, 0.05, DEN2, 0, 0, a - 0.02, 22));
      for (let i = 0; i < (ct ? 9 : 5); i++) { const n = ct ? 9 : 5, t = (i / n) * 2 * PI, c = tru(0.09, 0.09, 0.5, THEP, 8); c.rotation.z = t - PI / 2; g.add(dat(c, Math.cos(t) * 0.42, Math.sin(t) * 0.42, a - 0.02)); }
      for (const [y, dz, dai] of [[-0.55, 0.35, 4], [1.25, -0.15, 4.6]]) { const cg = { x: y > 0 ? 0 : 0.4, y, z: z + dz, dai, c0: 1.5, c1: 1.3, xuoi: 0.1, nghieng: 0.14, day: 0.1 }; g.add(canh(S, { ...cg, den: 0.8 }), canh(C.vach, { ...cg, tu: 0.8 })); }
      for (const s of [-1, 1]) {
        for (const x of [0.45, 3.1]) for (const dz of [0.35, 1.15]) { const c = tru(0.035, 0.035, 1.82, GO, 8); g.add(dat(c, s * x, 0.38, z + dz)); }
        if (ct) for (const k of [-1, 1]) { const c = tru(0.012, 0.012, 3.1, DEN, 5); c.rotation.z = k * 0.97; g.add(dat(c, s * 1.78, 0.36, z + 0.7)); }
        const b = nam(tru(0.36, 0.36, 0.14, CAOSU, 18)); g.add(dat(b, s * 0.85, -1.4, z + 0.3)); const cg2 = tru(0.04, 0.05, 1, THEP, 8); cg2.rotation.z = s * 0.45; g.add(dat(cg2, s * 0.6, -0.95, z + 0.35)); mangBom(g, s * 1.7, -0.95, z + 0.9, "bom");
      }
      g.add(nam(tru(0.04, 0.04, 1.7, THEP, 8)).translateY(0)); g.children.at(-1).position.set(0, -1.4, z + 0.3);
      phuHieu(3.7, 1.36, z + 0.5, 0.5, 0.03); g.add(canh(S, { x: 0.1, y: 0.22, z: a + L - 1.2, dai: 1.6, c0: 1.1, c1: 0.7, xuoi: 0.25, day: 0.08 })); duoi(a + L - 1.3, 1.3, 1.3, C.vach);
      g.add(than([[a + 2.6, 0.68, 0.05, 0.03], [a + 2.75, 0.8, 0.3, 0.24], [a + 2.95, 0.8, 0.26, 0.2]], KINH, 14), dat(new T.Mesh(new T.SphereGeometry(0.2, 14, 10), GO), 0, 0.95, a + 3.4), hop(0.5, 0.3, 0.1, BAT, 0, 0.75, a + 3.75, 0.04)); them(chongChong(1.45, 2, GO), a - 0.14);
    } else if (type === "plane_pl") { // phản lực: cánh cụp, hai đuôi đứng, cửa hút gió hai bên
      const L = 12, a = -L / 2;
      g.add(than([[a, -0.12, 0.03, 0.03], [a + 1.2, -0.06, 0.3, 0.3], [a + 3, 0, 0.55, 0.62], [a + 5, 0.02, 0.72, 0.72, 2.6], [a + 8.5, 0.02, 0.8, 0.62, 3], [a + 11, 0.02, 0.66, 0.48, 3]], S, seg), ong(0.02, 0.035, 1.1, THEP, 0, -0.12, a - 0.5, 8));
      const cg = { x: 0.6, y: -0.05, z: a + 5.2, dai: 4.6, c0: 4.2, c1: 1.2, xuoi: 3.1, nghieng: -0.1, day: 0.06 }; g.add(canh(S, { ...cg, den: 0.82 }), canh(C.vach, { ...cg, tu: 0.82 }), canh(S, { x: 0.6, y: -0.02, z: a + 9.7, dai: 2.1, c0: 1.7, c1: 0.7, xuoi: 1.2, day: 0.06 }));
      for (const s of [-1, 1]) {
        const v = new T.Group(), c = { dung: true, y: 0, z: 0, dai: 1.9, c0: 1.9, c1: 0.8, xuoi: 1.1, day: 0.07 }; v.add(canh(S, c), canh(C.vach, { ...c, day: 0.075, tu: 0.62 })); v.rotation.z = -s * 0.28; g.add(dat(v, s * 0.62, 0.4, a + 8.8));
        g.add(tam([[-0.2, 0.4], [1.5, 0.34], [1.3, -0.42], [-2.4, -0.4], [-2.4, 0.3]], 0.52, C.tron, s * 0.86, 0.06)); g.children.at(-1).position.z = a + 5; g.add(hop(0.42, 0.62, 0.05, DEN2, s * 0.86, -0.04, a + 3.58, 0.02));
        g.add(ong(0.4, 0.47, 0.9, THEP, s * 0.42, 0, a + 11.4, 20), ong(0.36, 0.36, 0.03, DEN2, s * 0.42, 0, a + 11.86, 20), ong(0.12, 0.3, 0.06, VANG, s * 0.42, 0, a + 11.84, 16)); mangBom(g, s * 2.3, -0.42, a + 8.1, "tl"); mangBom(g, s * 3.3, -0.44, a + 8.8, "tl");
      }
      phuHieu(3, -0.06, a + 8.4, 0.5, -0.02); kinhLai(g, a + 2, a + 5, 0.52, 0.42, 0.5, ct, C);
    } else if (type === "plane_ck") { // cường kích: cánh thẳng to, 2 động cơ cánh quạt, giáp dày
      const L = 11, a = -L / 2; g.add(than([[a, -0.15, 0.1, 0.1], [a + 0.5, -0.12, 0.42, 0.42], [a + 1.8, 0, 0.66, 0.74, 2.6], [a + 4.6, 0.05, 0.74, 0.86, 2.8], [a + 7, 0.1, 0.56, 0.62, 2.4], [a + 9.4, 0.2, 0.3, 0.36], [a + L, 0.28, 0.1, 0.14]], S, seg));
      const cg = { x: 0.4, y: -0.42, z: a + 3.7, dai: 6.4, c0: 2.6, c1: 1.6, xuoi: 0.25, nghieng: 0.45, day: 0.16 }; g.add(canh(S, { ...cg, den: 0.86 }), canh(C.vach, { ...cg, tu: 0.86 }), canh(S, { x: 0.1, y: 0.35, z: a + L - 1.35, dai: 2.5, c0: 1.15, c1: 0.9, xuoi: 0.1, day: 0.1 }));
      for (const s of [-1, 1]) {
        const d = canh(S, { dung: true, x: s * 2.45, y: -0.15, z: a + L - 1.5, dai: 1.7, c0: 1.35, c1: 0.8, xuoi: 0.4, day: 0.1 }), e = canh(C.vach, { dung: true, x: s * 2.45, y: -0.15, z: a + L - 1.5, dai: 1.7, c0: 1.35, c1: 0.8, xuoi: 0.4, day: 0.104, tu: 0.6 }); g.add(d, e);
        const m = than([[-2.1, 0, 0.5, 0.5], [-1.9, 0, 0.62, 0.62], [-0.8, 0, 0.62, 0.64], [0.8, 0, 0.42, 0.46], [2, 0.02, 0.08, 0.1]], C.tron, seg); g.add(dat(m, s * 2.5, -0.25, cg.z + 0.9), ong(0.46, 0.46, 0.04, DEN2, s * 2.5, -0.25, cg.z - 1.22, 20)); them(chongChong(1.45, 3), cg.z - 1.32, s * 2.5, -0.25);
        mangBom(g, s * 3.9, -0.62, cg.z + 1.1, "bom"); mangBom(g, s * 5, -0.55, cg.z + 1.1, "tl"); if (ct) for (let i = 0; i < 3; i++) g.add(ong(0.05, 0.05, 0.3, THEP, s * 3.05, -0.1, cg.z + 0.1 + i * 0.3, 8));
      }
      mangBom(g, 0, -1.15, 0, "bom"); phuHieu(5, cg.y + 0.35, cg.z + 1.25, 0.55, 0.07); g.add(than([[a + 7.4, 0.12, 0.54, 0.6], [a + 7.95, 0.14, 0.49, 0.55]], C.vach, seg));
      kinhLai(g, a + 1.7, a + 4.4, 0.68, 0.46, 0.56, ct, C); for (let i = 0; i < 4; i++) g.add(ong(0.035, 0.04, 0.9, DEN, (i - 1.5) * 0.16, -0.18 - (i % 2) * 0.1, a - 0.1, 8));
    } else { // oanh tạc cơ 4 động cơ
      const L = 17.5, a = -L / 2; g.add(than([[a, -0.1, 0.5, 0.5], [a + 0.5, -0.05, 0.95, 0.95], [a + 2, 0, 1.25, 1.35], [a + 5, 0, 1.32, 1.45], [a + 9, 0.05, 1.28, 1.35], [a + 12.5, 0.2, 0.95, 1], [a + 15.5, 0.42, 0.55, 0.6], [a + L, 0.55, 0.3, 0.34]], S, ct ? 28 : 14));
      g.add(than([[a - 0.55, -0.1, 0.06, 0.06], [a - 0.42, -0.1, 0.34, 0.34], [a, -0.1, 0.55, 0.55], [a + 0.35, -0.08, 0.84, 0.84]], KINH, 20), than([[a + 1.6, 1.12, 0.1, 0.1], [a + 2, 1.2, 0.72, 0.42], [a + 3, 1.3, 0.85, 0.5], [a + 4.4, 1.25, 0.5, 0.3], [a + 5, 1.2, 0.1, 0.1]], KINH, 18));
      if (ct) for (let i = 0; i < 4; i++) { const v = new T.Mesh(new T.TorusGeometry(1, 0.045, 5, 20, PI), C.tron); v.scale.set(0.86 - Math.abs(i - 1.5) * 0.06, 0.52 - Math.abs(i - 1.5) * 0.05, 1); g.add(dat(v, 0, 1.27, a + 2.1 + i * 0.5)); }
      const cg = { x: 0.8, y: -0.3, z: a + 4.3, dai: 12.4, c0: 3.9, c1: 1.6, xuoi: 1.4, nghieng: 1, day: 0.15 }; g.add(canh(S, { ...cg, den: 0.88 }), canh(C.vach, { ...cg, tu: 0.88 }), canh(S, { x: 0.2, y: 0.6, z: a + L - 2.6, dai: 4.3, c0: 2, c1: 1.1, xuoi: 0.6, day: 0.1 }));
      g.add(canh(S, { dung: true, y: 0.5, z: a + L - 4.2, dai: 3.7, c0: 3.9, c1: 1.5, xuoi: 2.2, day: 0.08 }), canh(C.vach, { dung: true, y: 0.5, z: a + L - 4.2, dai: 3.7, c0: 3.9, c1: 1.5, xuoi: 2.2, day: 0.084, tu: 0.62 }));
      for (const s of [-1, 1]) for (const x of [3.6, 7.2]) { const q = (x - 0.8) / 12.4, z = cg.z + 1.4 * q, y = -0.32 + q; g.add(dat(than([[-1.7, 0, 0.55, 0.55], [-1.5, 0, 0.7, 0.7], [-0.4, 0, 0.7, 0.72], [1.4, 0, 0.45, 0.45], [2.6, 0, 0.1, 0.12]], C.tron, seg), s * x, y, z), ong(0.52, 0.52, 0.04, DEN2, s * x, y, z - 1.72, 20)); them(chongChong(1.75, 3), z - 1.82, s * x, y); if (ct) g.add(ong(0.07, 0.07, 0.8, THEP, s * x + 0.35, y - 0.6, z + 0.6, 8)); }
      phuHieu(9.6, 0.52, cg.z + 2.2, 0.8, 0.08); g.add(than([[a + 11.6, 0.15, 1.08, 1.13], [a + 12.4, 0.19, 0.985, 1.03]], C.vach, seg));
      const thapSung = (y, z, d) => { const q = new T.Group(); q.add(new T.Mesh(new T.SphereGeometry(0.55, 18, 12), KINH)); for (const x of [-0.16, 0.16]) q.add(ong(0.03, 0.035, 1.1, DEN, x, 0.1 * d, -0.85, 8)); g.add(dat(q, 0, y, z)); }; thapSung(1.5, a + 6.2, 1); thapSung(-1.35, a + 9.6, -1);
      for (const x of [-0.12, 0.12]) g.add(ong(0.03, 0.03, 0.9, DEN, x, 0.5, a + L + 0.4, 8)); g.add(hop(1.5, 0.05, 3.4, C.dam, 0, -1.42, a + 6.3, 0.02)); for (const x of [-0.42, 0.42]) mangBom(g, x, -1.75, a + 6.2, "to");
      if (ct) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(hop(0.05, 0.3, 0.42, KINH, s * 1.29, 0.35, a + 5 + i * 1.2, 0.02));
    }
    return { g, turret: null, props, rotor: null };
  }
  function trucThang(C, ct) {
    const g = new T.Group(), S = C.son, seg = ct ? 22 : 12;
    g.add(than([[-4.3, -0.55, 0.1, 0.1], [-3.8, -0.5, 0.42, 0.42, 2.6], [-2.4, -0.25, 0.66, 0.72, 3], [-0.8, 0.05, 0.86, 1.08, 3], [1.2, 0.15, 0.88, 1.1, 3], [2.6, 0.3, 0.62, 0.8, 2.6], [3.6, 0.45, 0.36, 0.46]], S, seg), than([[3.2, 0.45, 0.4, 0.46], [6, 0.62, 0.27, 0.32], [8.6, 0.8, 0.17, 0.22], [9.2, 0.85, 0.08, 0.1]], S, seg));
    // hai buồng lái bậc thang
    g.add(than([[-3.7, -0.08, 0.05, 0.05], [-3.3, 0.02, 0.44, 0.4, 2.6], [-2.6, 0.2, 0.52, 0.52, 2.6], [-2, 0.3, 0.5, 0.5, 2.6]], KINH, 18), than([[-2.3, 0.5, 0.1, 0.1], [-1.9, 0.66, 0.54, 0.46, 2.6], [-1.1, 0.8, 0.58, 0.5, 2.6], [-0.3, 0.8, 0.5, 0.42]], KINH, 18));
    if (ct) for (const [z, y, r, h] of [[-3.05, 0.1, 0.5, 0.46], [-2.35, 0.25, 0.54, 0.54], [-1.75, 0.68, 0.56, 0.48], [-0.95, 0.8, 0.59, 0.51]]) { const v = new T.Mesh(new T.TorusGeometry(1, 0.04, 5, 20, PI), C.tron); v.scale.set(r, h, 1); g.add(dat(v, 0, y, z)); }
    // động cơ, ống xả, trục rô-to
    for (const s of [-1, 1]) { g.add(dat(than([[-1.2, 0, 0.3, 0.3], [-0.9, 0, 0.42, 0.42], [1, 0, 0.42, 0.42], [1.9, 0.05, 0.22, 0.24]], C.tron, seg), s * 0.72, 1.12, 0.5), ong(0.26, 0.26, 0.03, DEN2, s * 0.72, 1.12, -0.72, 16)); const x = ong(0.2, 0.2, 0.5, THEP, s * 0.98, 1.2, 2.3, 14); x.rotation.y = s * 0.5; g.add(x); }
    g.add(hop(0.9, 0.55, 2.2, C.tron, 0, 1.35, 0.5, 0.16), dat(tru(0.13, 0.2, 0.7, THEP, 14), 0, 1.75, 0));
    // cánh phụ mang rốc két và tên lửa
    g.add(canh(S, { x: 0.7, y: -0.1, z: -0.3, dai: 2.1, c0: 1.3, c1: 0.95, xuoi: 0.2, nghieng: -0.12, day: 0.16 }));
    for (const s of [-1, 1]) {
      const p = new T.Group(); p.add(ong(0.32, 0.32, 1.7, BOM, 0, 0, 0, 20), ong(0.3, 0.3, 0.02, THEP, 0, 0, -0.86, 20)); if (ct) for (let i = 0; i < 7; i++) { const a = (i / 6) * 2 * PI, r = i === 6 ? 0 : 0.19; p.add(ong(0.065, 0.065, 0.02, DEN2, Math.cos(a) * r, Math.sin(a) * r, -0.88, 10)); } g.add(dat(p, s * 2.0, -0.62, 0.35), hop(0.08, 0.3, 0.7, THEP, s * 2.0, -0.28, 0.35, 0.02)); mangBom(g, s * 2.75, -0.42, 0.4, "tl");
      const c = bat(0.42, C.vach); c.rotation.z = -s * PI / 2; g.add(dat(c, s * 0.9, 0.1, 1.6), hop(0.13, 0.75, 0.16, THEP, s * 0.92, -1.12, -1, 0.03), hop(0.3, 0.12, 0.14, THEP, s * 0.98, -1.4, -1, 0.02)); c.position.x = s * 0.895;
      const b = nam(tru(0.36, 0.36, 0.22, CAOSU, 20)); g.add(dat(b, s * 1.12, -1.4, -1.0), dat(nam(tru(0.16, 0.16, 0.24, C.dam, 12)), s * 1.12, -1.4, -1.0)); // càng bánh
    }
    g.add(dat(nam(tru(0.22, 0.22, 0.16, CAOSU, 16)), 0, 0.1, 8.6), hop(0.07, 0.5, 0.07, THEP, 0, 0.4, 8.6, 0.01));
    g.add(canh(S, { dung: true, y: 0.8, z: 8, dai: 2.1, c0: 1.4, c1: 0.9, xuoi: 0.9, day: 0.14 }), canh(C.vach, { dung: true, y: 0.8, z: 8, dai: 2.1, c0: 1.4, c1: 0.9, xuoi: 0.9, day: 0.145, tu: 0.6 }), canh(S, { x: 0.1, y: 0.8, z: 7.2, dai: 1.5, c0: 0.8, c1: 0.6, xuoi: 0.1, day: 0.12 }), than([[4.6, 0.53, 0.34, 0.4], [5.1, 0.56, 0.32, 0.38]], C.vach, seg));
    const q = new T.Group(); for (let i = 0; i < 4; i++) { const b = hop(0.04, 1.15, 0.17, DEN, 0, 0, 0, 0.01); b.position.set(0, Math.cos((i * PI) / 2) * 0.6, Math.sin((i * PI) / 2) * 0.6); b.rotation.x = (i * PI) / 2; q.add(b); } q.add(nam(tru(0.12, 0.12, 0.2, THEP, 12))); g.add(dat(q, 0.3, 2.4, 9.35));
    const sg = new T.Group(); sg.add(new T.Mesh(new T.SphereGeometry(0.26, 16, 12), DEN), ong(0.05, 0.06, 1.3, THEP, 0, -0.06, -0.8, 12)); g.add(dat(sg, 0, -1.05, -3), dat(new T.Mesh(new T.SphereGeometry(0.24, 16, 12), KINH), 0, -0.62, -4.25));
    const rotor = new T.Group(); rotor.position.y = 2.1; rotor.add(tru(0.24, 0.3, 0.22, THEP, 16)); for (let i = 0; i < 5; i++) { const c = new T.Group(), b = hop(0.42, 0.05, 6.1, DEN, 0, 0.02, -3.5, 0.02); b.rotation.x = -0.02; b.rotation.z = 0.08; c.add(b, hop(0.43, 0.052, 0.3, VANG, 0, 0.09, -6.4, 0.02), hop(0.14, 0.1, 0.7, THEP, 0, 0, -0.45, 0.02)); c.rotation.y = (i / 5) * 2 * PI; rotor.add(c); }
    const d = new T.Mesh(new T.CircleGeometry(6.6, 48).rotateX(-PI / 2), motMo); d.position.y = 0.05; rotor.add(d); g.add(rotor);
    return { g, turret: null, props: [], rotor };
  }

  function trinhSat(C, ct) { // trực thăng nhỏ: buồng kính tròn, đuôi ống, càng trượt
    const g = new T.Group(), S = C.son, seg = ct ? 22 : 12;
    g.add(than([[-2.3, -0.1, 0.1, 0.1], [-2.05, -0.08, 0.5, 0.5], [-1.4, 0, 0.8, 0.85], [-0.6, 0.02, 0.88, 0.95]], KINH, seg), than([[-0.62, 0.02, 0.9, 0.97], [0.3, 0.05, 0.88, 0.95], [1.1, 0.2, 0.6, 0.65], [1.7, 0.35, 0.25, 0.28]], S, seg), than([[1.2, 0.35, 0.24, 0.26], [3.6, 0.5, 0.15, 0.16], [5.4, 0.62, 0.09, 0.1]], C.tron, 14), than([[3, 0.46, 0.185, 0.2], [3.5, 0.49, 0.17, 0.185]], C.vach, 14));
    if (ct) { for (const [z, r] of [[-1.85, 0.62], [-1.2, 0.85]]) { const v = new T.Mesh(new T.TorusGeometry(r, 0.03, 5, 26), C.tron); g.add(dat(v, 0, -0.02, z)); } for (const s of [-1, 1]) g.add(hop(0.36, 0.5, 0.12, BAT, s * 0.34, 0.05, -0.55, 0.05), dat(new T.Mesh(new T.SphereGeometry(0.16, 12, 10), BOM), s * 0.34, 0.42, -0.75)); }
    g.add(hop(0.75, 0.42, 1.3, C.tron, 0, 1.05, 0.25, 0.14), dat(tru(0.09, 0.14, 0.6, THEP, 12), 0, 1.45, 0)); for (const s of [-1, 1]) {
      g.add(ong(0.05, 0.05, 3, THEP, s * 0.85, -1.35, -0.2, 10)); for (const z of [-1, 0.6]) { const c = tru(0.035, 0.045, 0.85, THEP, 8); c.rotation.z = s * 0.35; g.add(dat(c, s * 0.7, -0.98, z)); }
      g.add(hop(0.7, 0.07, 0.4, C.tron, s * 1.1, -0.35, 0, 0.02), ong(0.17, 0.17, 1.2, BOM, s * 1.45, -0.42, -0.1, 16), ong(0.15, 0.15, 0.02, DEN2, s * 1.45, -0.42, -0.71, 14), ong(0.04, 0.045, 1, DEN, s * 1.12, -0.5, -0.6, 8)); const b = bat(0.3, C.vach); b.rotation.z = -s * PI / 2; g.add(dat(b, s * 0.9, 0.1, 0.1));
    }
    g.add(canh(S, { dung: true, y: 0.55, z: 4.7, dai: 1, c0: 0.8, c1: 0.45, xuoi: 0.5, day: 0.1 }), canh(C.vach, { x: 0.05, y: 0.55, z: 4, dai: 0.8, c0: 0.5, c1: 0.4, xuoi: 0.1, day: 0.1 })); const q = new T.Group(); for (const k of [-1, 1]) q.add(hop(0.03, 0.62, 0.11, DEN, 0, k * 0.34, 0, 0.01)); q.rotation.x = 0.5; g.add(dat(q, 0.16, 0.66, 5.3));
    const rotor = new T.Group(); rotor.position.y = 1.75; rotor.add(tru(0.15, 0.2, 0.18, THEP, 14)); for (let i = 0; i < 3; i++) { const c = new T.Group(); c.add(hop(0.26, 0.04, 4.3, DEN, 0, 0.02, -2.3, 0.02), hop(0.27, 0.042, 0.25, VANG, 0, 0.02, -4.3, 0.02)); c.rotation.y = (i / 3) * 2 * PI; rotor.add(c); }
    const d = new T.Mesh(new T.CircleGeometry(4.45, 40).rotateX(-PI / 2), motMo); d.position.y = 0.04; rotor.add(d); g.add(rotor);
    return { g, turret: null, props: [], rotor };
  }

  // ---------- Công trình ----------
  function thapPhao(C, ct) { // lô cốt bê tông, trên nóc có pháo hai nòng xoay
    const g = new T.Group(), BT = N.mau.BT, TUONG = N.mau.TUONG, bg = (r) => Array.from({ length: 8 }, (_, i) => { const a = -((i + 0.5) / 8) * 2 * PI; return [Math.cos(a) * r, Math.sin(a) * r]; });
    g.add(chop(bg(4.3), 5.6, 0.86, TUONG, 0, 0, 0.15), chop(bg(4.7), 0.6, 0.96, BT, -0.25), chop(bg(4.35), 0.7, 1, BT, 5.5, 0, 0.12), chop(bg(3.86), 0.42, 0.98, C.vach, 4.6, 0, 0.03));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, r = 3.72; if (i === 2) continue; const m = new T.Group(); m.add(hop(1.5, 0.75, 0.3, BT, 0, 0, 0, 0.05), hop(1.15, 0.32, 0.32, DEN2, 0, 0, 0.02, 0.02)); m.position.set(Math.cos(a) * r, 3.1, Math.sin(a) * r); m.rotation.y = PI / 2 - a; g.add(m); }
    g.add(hop(1.2, 2.2, 0.2, N.mau.SAT, 0, 1.2, 3.86, 0.03), hop(1.8, 0.2, 1, BT, 0, 2.5, 4.1, 0.04));
    for (let i = 0; i < (ct ? 8 : 4); i++) { const n = ct ? 8 : 4, a = (i / n) * 2 * PI + 0.2, b = N.baoCat(ct ? 2.9 : 5, ct ? 4 : 2); b.position.set(Math.cos(a) * 3.7, 6.15, Math.sin(a) * 3.7); b.rotation.y = PI / 2 - a; if (!ct) b.scale.set(1, 2, 1); g.add(b); }
    if (ct) { for (let k = 0; k < 13; k++) g.add(hop(0.6, 0.05, 0.05, THEP, 1.6, 0.5 + k * 0.42, 3.82 - k * 0.037, 0.01)); for (const x of [1.3, 1.9]) { const m = hop(0.05, 5.8, 0.05, THEP, x, 3.1, 3.6, 0.01); m.rotation.x = -0.09; g.add(m); } const p = N.phuy(); g.add(dat(p, -3.4, 0, 3.4), dat(N.thung(1.1), 3.7, 0, 3.2)); }
    const tp = new T.Group(); tp.position.y = 7.6; tp.add(dat(tru(0.9, 1.2, 1.3, C.dam, 20), 0, -0.75, 0), chop(da(2.4, 2.5, 0.2), 1.35, 0.9, C.son, -0.35, 0.05), hop(2.9, 1.5, 0.1, C.tron, 0, 0.45, -1.35, 0.03));
    const sung = new T.Group(); sung.position.set(0, 0.35, -1.25); tp.add(sung);
    for (const s of [-1, 1]) { sung.add(dat(nong(C.dam, 0.11, 3.9, { loa: true, bao: 1.8 }), s * 0.5, 0, 0)); tp.add(hop(0.05, 0.3, 1.2, C.vach, s * 1.2, 0.3, 0.2, 0.01)); if (ct) tp.add(naps(0.32, C.tron, s * 0.5, 1.02, 0.4)); }
    if (ct) tp.add(dayAng(0.8, 0.9, 0.9, 2.2)); g.add(tp);
    return { g, turret: tp, sung, props: [], rotor: null };
  }
  function soChiHuy(C, ct) { // nhà chỉ huy 2 tầng rưỡi, sân thượng có ăng ten, ra đa, cờ phe
    const g = new T.Group(), { BT, TUONG, SAT, SATD } = N.mau, cua = (x, y, z, ry, w = 1.7, h = 1.5) => { const q = new T.Group(); q.add(hop(w + 0.3, h + 0.3, 0.14, BT, 0, 0, 0, 0.03), hop(w, h, 0.12, KINH, 0, 0, 0.04, 0.01)); if (ct) q.add(hop(0.06, h, 0.08, SATD, 0, 0, 0.09, 0.01), hop(w, 0.06, 0.08, SATD, 0, h * 0.15, 0.09, 0.01), hop(w + 0.4, 0.1, 0.34, BT, 0, -h / 2 - 0.12, 0.1, 0.02)); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); };
    g.add(hop(24, 0.8, 18, BT, 0, 0, 0, 0.1), hop(22, 8.6, 16, TUONG, 0, 4.5, 0, 0.12), hop(22.6, 0.5, 16.6, BT, 0, 4.55, 0, 0.06), hop(22.8, 0.6, 16.8, BT, 0, 8.9, 0, 0.08), hop(22.15, 0.8, 16.15, C.vach, 0, 8.15, 0, 0.03));
    for (const s of [-1, 1]) { g.add(hop(22.8, 0.9, 0.35, TUONG, 0, 9.5, s * 8.2, 0.05), hop(0.35, 0.9, 16.8, TUONG, s * 11.2, 9.5, 0, 0.05)); for (const x of [-11, -3.7, 3.7, 11]) g.add(hop(0.7, 8.8, 0.5, BT, x, 4.5, s * 8.1, 0.06)); }
    for (const y of [2.5, 6.5]) { for (const x of [-9.3, -6, 6, 9.3, ...(y > 4 ? [-1.7, 1.7] : [])]) { cua(x, y, 8.05, 0); cua(x, y, -8.05, PI); } for (const z of [-5, -1.7, 1.7, 5]) { cua(11.05, y, z, PI / 2); cua(-11.05, y, z, -PI / 2); } }
    for (const s of [-1, 1]) { g.add(hop(3, 3, 0.2, SAT, 0, 1.9, s * 8.08, 0.04), hop(0.08, 3, 0.25, SATD, 0, 1.9, s * 8.1, 0.01), hop(5, 0.35, 2.6, BT, 0, 3.75, s * 9.2, 0.06)); for (const x of [-2.1, 2.1]) g.add(dat(tru(0.18, 0.2, 3.5, BT, 14), x, 1.9, s * 10.2)); for (let i = 0; i < 3; i++) g.add(hop(4.4, 0.18, 0.5, BT, 0, 0.32 - i * 0.16, s * (9.2 + i * 0.45), 0.02)); }
    // sân thượng
    g.add(hop(7, 3, 6, TUONG, 5.5, 10.6, 2.5, 0.1), hop(7.5, 0.35, 6.5, BT, 5.5, 12.2, 2.5, 0.06), hop(5.6, 1.2, 0.08, KINH, 5.5, 11, -0.54, 0.02));
    const r = N.radar().getObjectByName("dish"); r.position.set(6, 12.7, 3); r.scale.setScalar(0.8); g.add(r);
    for (let i = 0; i < 3; i++) { const h = 9 - i * 2; g.add(dat(tru(0.05, 0.1, h, SAT, 8), 9.6 - i * 0.7, 9 + h / 2, -5.5 + i * 0.4)); if (ct) for (let k = 0; k < 4; k++) g.add(hop(1.4 - k * 0.2, 0.04, 0.04, SAT, 9.6 - i * 0.7, 9 + h * 0.55 + k * 0.8, -5.5 + i * 0.4, 0.008)); }
    if (ct) for (const [x, z] of [[-3, 4], [-6, 4], [-4.5, -4]]) g.add(hop(1.8, 1.1, 1.2, TRANG, x, 9.75, z, 0.06), dat(tru(0.45, 0.45, 0.08, DEN, 20), x, 10.32, z));
    g.add(dat(tru(0.09, 0.14, 12, KEO, 12), -8, 15, -5)); const co = new T.Mesh(new T.PlaneGeometry(4.6, 2.8, 14, 6), C.vach), p = co.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.9) * 0.22 * (p.getX(i) + 2.3) / 2.3); co.geometry.computeVertexNormals(); const co2 = co.clone(); co2.geometry = co.geometry.clone(); { const a = co2.geometry.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; co2.geometry.computeVertexNormals(); } g.add(dat(co, -5.6, 19.4, -5), dat(co2, -5.6, 19.4, -5));
    for (const [x, z] of [[-14, 11], [14, 11], [-14, -11], [14, -11]]) g.add(dat(N.baoCat(5, ct ? 6 : 3), x, 0, z)); if (ct) for (const [x, z] of [[12.4, 5], [12.6, 3.8], [-12.5, -4]]) g.add(dat(N.thung(1.2), x, 0.3, z));
    return { g, turret: null, props: [], rotor: null };
  }

  // Bản gần và bản xa của cùng một phương tiện, mỗi phần chuyển động là một lưới tên "gan" (gần) hoặc "gon" (xa).
  // Nhóm con: "thap" (tháp pháo), "nong" (nòng, nằm trong tháp), "quat" (cánh quạt trực thăng), "chong" (chong chóng).
  function dung(type, team, son) { // son: sơn riêng, vạch màu phe vẫn giữ để nhận ra nhau
    const kim = son?.kim ? { kim: 0.85, nham: 0.3 } : {}, C = son ? { ...PHE[team], son: vat(son.mau, son.kim ? "son" : "ran", kim), tron: vat(son.mau, "son", kim), dam: vat(son.mau2, "son") } : PHE[team], lam = (ct) => {
      const m = type === "hq" ? soChiHuy(C, ct) : type === "tower" ? thapPhao(C, ct) : type === "heli" ? trucThang(C, ct) : type === "heli_ts" ? trinhSat(C, ct) : type.startsWith("plane") ? mayBay(type, C, ct) : xeTang(type, C, ct);
      const phan = [[m.turret, "thap"], [m.sung, "nong"], [m.rotor, "quat"], ...m.props.map((p) => [p, "chong"])].filter(([p]) => p);
      for (const [p, ten] of phan) p.name = ten;
      const ds = [m.g, ...phan.map(([p]) => p)];
      for (const p of ds.slice().reverse()) { D.gopVat(kho, p, ds.filter((q) => q !== p)); p.children.find((o) => o.name === "gop").name = ct ? "gan" : "gon"; }
      m.g.rotation.order = "YXZ";
      return ds;
    };
    const xa = lam(false);
    const gan = lam(true); gan.forEach((p, i) => p.add(xa[i].children.find((o) => o.name === "gon")));
    return gan[0];
  }
  // Ảnh nhỏ cho thẻ chọn phương tiện, chụp từ chính mô hình (bỏ bản xa).
  function anh(type, renderer) {
    const g = dung(type, 0); g.traverse((o) => { if (o.name === "gon") o.visible = false; });
    return D.chupAnh(kho, renderer, g, 300, 150, type.startsWith("plane") || type.startsWith("heli") ? [-1, 0.75, -1.1] : [-1, 0.42, -0.75]);
  }
  return { dung, anh, N, PHE };
};
