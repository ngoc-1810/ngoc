// Khối dựng hình cơ bản và nhà cửa quân sự, dùng chung cho Chiến sĩ và Loạn chiến. Gốc ở mặt đất, đơn vị mét.
window.NhaCua = (T, D, kho) => {
  const { muc } = kho, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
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
    const chao = new T.Mesh(new T.LatheGeometry(Array.from({ length: 12 }, (_, i) => new T.Vector2((i / 11) * 2.6, (i / 11) ** 2 * 0.75 - 0.05)), 32), SAT), lung = new T.Mesh(new T.LatheGeometry(Array.from({ length: 12 }, (_, i) => new T.Vector2(2.6 - (i / 11) * 2.6, (1 - i / 11) ** 2 * 0.75)), 32), TRANG); cg.add(chao, lung);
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
  return { vat, hop, tru, ong, tam, nha, thap, thung, phuy, baoCat, rao, khoDan, radar, khoXang, mau: { SAT, SATD, GOT, GOV, BT, TUONG, TON, QS, QSR, DO, TRANG, BAO, KINH: KINHNHA } };
};
