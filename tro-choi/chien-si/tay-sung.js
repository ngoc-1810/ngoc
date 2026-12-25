// Chiến sĩ: súng và hai tay trước mắt. Giật, trễ theo tay xoay, nạp đạn, lên đạn, vỏ đạn văng, lửa nòng.
// Chỉ lo phần nhìn và tiếng thao tác; bắn, sát thương, đếm đạn nằm ở game.js.
window.ChienSiTay = ({ T, hinh, camera, scene, lua, tieng }) => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const doan = (t, a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const khung = new T.Group(); // dựng theo mét thật rồi thu nhỏ quanh mắt: nhìn y hệt mà nòng súng không đâm xuyên tường
  khung.scale.setScalar(0.5);
  camera.add(khung);
  // lửa nòng: ba tấm khói lửa đan nhau, sáng rực
  const flash = new T.Group(); flash.visible = false;
  { const m = new T.MeshBasicMaterial({ map: lua, color: new T.Color(9, 4.6, 1.5), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), q = (sx, sz) => new T.Mesh(new T.PlaneGeometry(sx, sz), m), a = q(0.13, 0.13), b = q(0.08, 0.26), c = q(0.08, 0.26), c2 = new T.Group();
    b.rotation.x = c.rotation.x = -Math.PI / 2; b.position.z = c.position.z = -0.1; c2.add(c); c2.rotation.z = Math.PI / 2; flash.add(a, b, c2); }
  // vỏ đạn: vòng nhớ 16 cái
  const VO = 16, vo = new T.InstancedMesh(new T.CylinderGeometry(0.0045, 0.0045, 0.034, 7), new T.MeshStandardMaterial({ color: 0xc89a42, metalness: 0.9, roughness: 0.32 }), VO), voDs = Array.from({ length: VO }, () => ({ t: 0, p: V(), v: V(), r: V(), w: V(), nay: 0 }));
  vo.frustumCulled = false; vo.count = VO; scene.add(vo);
  let voI = 0;
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S1 = V(1, 1, 1), S0 = V(0, 0, 0);
  for (let i = 0; i < VO; i++) vo.setMatrixAt(i, M.makeScale(0, 0, 0));

  let ten = "", sung = null, L = null, R = null, bang = null, bom = null, khoa = null, nap0 = 0, dam0 = 0, ben = 0, doi = 1, len = -1, nem = 0, lua1 = 0;
  const p = V(), r = V(), vp = V(), vr = V(), tre = V(); // lò xo vị trí và góc, độ trễ theo tay xoay
  // Cần thao tác sau mỗi phát: súng tỉa kéo khoá, súng hoa cải kéo ốp.
  const LEN = { sniper: [0.28, 1.0], shotgun: [0.2, 0.62] };

  function doiSung(w, mau, mau2, tb) { // tb: phụ kiện đang lắp (chien-dich.js), chỉ súng chính mới có
    khung.clear(); ten = w;
    sung = new T.Group(); sung.name = "gun";
    const than = hinh.sungRoi(w, window.HoSo?.son()); R = hinh.tay(w, mau, mau2, "Right"); L = hinh.tay(w, mau, mau2, "Left");
    bang = than.getObjectByName("bang"); bom = than.getObjectByName("bom"); khoa = than.getObjectByName("khoa");
    if (w === "knife") { than.rotation.set(0.75, 0.5, -0.25); than.scale.setScalar(1.45); than.position.set(-0.005, 0.012, -0.01); } // dựng lưỡi lên cho thấy rõ, để thẳng thì nắm tay che mất
    sung.add(than, R); if (L) sung.add(L);
    if (tb) hinh.phuKien(than, w, tb);
    const d = hinh.DAT[w]; if (d.nong) { flash.position.set(...d.nong); sung.add(flash); }
    khung.add(sung);
    p.set(...d.thuong); r.set(0, 0, 0); vp.set(0, 0, 0); vr.set(0, 0, 0); doi = 0; len = -1; nem = nap0 = 0;
  }
  function vang() { // hất một vỏ đạn ra bên phải
    const o = voDs[voI++ % VO], q = camera.quaternion;
    camera.localToWorld(o.p.copy(sung.position).add(V(0.03, 0.05, 0.02)).multiplyScalar(0.5));
    o.v.set(1.5 + Math.random() * 1.1, 1.3 + Math.random() * 0.8, 0.25 + Math.random() * 0.4).applyQuaternion(q); o.w.set(Math.random() * 30, Math.random() * 30, Math.random() * 30); o.r.set(0, 0, 0); o.t = 1.7; o.nay = 0;
  }
  function ban(kick, ngam, em) { // em: có giảm thanh, không thấy lửa nòng
    const k = clamp(kick * 32, 0.25, 1.5) * (ngam ? 0.6 : 1);
    vp.z += 1.15 * k; vp.y += 0.16 * k; vr.x += 3.4 * k; vr.y += (Math.random() - 0.5) * 1.5 * k; vr.z += (Math.random() - 0.5) * 2.2 * k;
    lua1 = ten === "pistol" || em ? 0 : 0.045; flash.rotation.z = Math.random() * 6; flash.scale.setScalar(0.75 + Math.random() * 0.5);
    if (LEN[ten]) len = 0; else if (ten !== "cungno") vang(); // nỏ không có vỏ đạn
  }
  // o: {ngam, moving, chay, bob, nap (0..1, <0 là không nạp), dyaw, dpitch, gio (giờ trận), dam (0..1 đâm dao), bang (0..1 băng bó), nam}
  function step(dt, o) {
    if (!sung || dt <= 0) return;
    const d = hinh.DAT[ten], a = o.ngam ? d.ngam : d.thuong;
    doi = Math.min(1, doi + dt / 0.34); nem = Math.max(0, nem - dt / 0.4); lua1 -= dt;
    const ha = 1 - doan(doi, 0, 1), nhip = o.moving ? (o.ngam ? 0.12 : o.chay ? 1.9 : 1) : 0, chay = o.chay && !o.ngam ? 1 : 0;
    // súng trễ lại một chút khi xoay nhanh
    tre.x += (clamp(o.dyaw / dt, -7, 7) * 0.0085 * (o.ngam ? 0.25 : 1) - tre.x) * Math.min(1, dt * 12); tre.y += (clamp(o.dpitch / dt, -7, 7) * 0.0075 * (o.ngam ? 0.25 : 1) - tre.y) * Math.min(1, dt * 12);
    let x = a[0] + Math.cos(o.bob) * 0.009 * nhip + tre.x, y = a[1] + Math.sin(o.bob * 2) * 0.006 * nhip + Math.sin(o.gio * 1.6) * (o.ngam ? 0.0004 : 0.0016) - ha * 0.24 + tre.y, z = a[2];
    let rx = -ha * 0.9, ry = chay && ten !== "knife" && ten !== "tay" ? 0.45 : 0, rz = chay * 0.25 + tre.x * 1.6;
    if (chay) y -= 0.015;
    // nạp đạn: nghiêng súng, tay trái rút băng cũ xuống, đưa băng mới lên, kéo khoá
    const n = o.nap;
    if (bang) { bang.visible = true; bang.position.set(0, 0, 0); }
    if (L) L.position.set(0, 0, 0); R.position.set(0, 0, 0);
    if (n >= 0) {
      const ng = doan(n, 0, 0.12) * (1 - doan(n, 0.88, 1)); y -= ng * 0.05; x -= ng * 0.03; rx += ng * 0.32; rz += ng * 0.42;
      const NL = hinh.NAM[ten].L?.[0];
      if (bang && NL) {
        const hop = bang.children[0].geometry; if (!hop.boundingSphere) hop.computeBoundingSphere();
        const c = hop.boundingSphere.center, tayToi = doan(n, 0.05, 0.16) * (1 - doan(n, 0.7, 0.82)), rut = n < 0.42 ? doan(n, 0.18, 0.36) : 1 - doan(n, 0.42, 0.63), xuong = -rut * 0.3;
        bang.position.set(-rut * 0.05, xuong, rut * 0.05); bang.visible = n < 0.36 || n > 0.42;
        L.position.set((c.x - NL[0] - 0.035) * tayToi - rut * 0.05, (c.y - NL[1] - 0.05) * tayToi + xuong, (c.z - NL[2] + 0.03) * tayToi + rut * 0.05);
      } else if (L) { const lap = Math.abs(Math.sin(n * Math.PI * 5)); L.position.set(0.02 * lap, -0.13 * lap, 0.14 * lap); } // hoa cải: nhét từng viên
      const moc = [[0.19, "thaoBang"], [0.6, "lapBang"], [0.84, "keoKhoa"]];
      if (ten === "shotgun") moc.splice(0, 2, [0.1, "lapBang"], [0.3, "lapBang"], [0.5, "lapBang"], [0.7, "lapBang"]);
      for (const [t, k] of moc) if (nap0 < t && n >= t) { tieng(k); if (k === "keoKhoa") { vp.z += 0.35; vr.x -= 1; } }
      nap0 = n;
    } else nap0 = 0;
    // lên đạn sau mỗi phát (súng tỉa, hoa cải)
    if (khoa) khoa.position.set(0, 0, 0); if (bom) bom.position.z = 0;
    if (len >= 0) {
      const [t0, t1] = LEN[ten], cu = len; len += dt; const k = (len - t0) / (t1 - t0);
      if (cu < t0 && len >= t0) tieng("keoKhoa");
      if (k > 0 && k < 1) {
        const keo = doan(k, 0.05, 0.4) * (1 - doan(k, 0.55, 0.95));
        if (khoa) { khoa.position.z = keo * 0.075; rz += keo * 0.3; rx += keo * 0.1; y -= keo * 0.02; }
        if (bom) { bom.position.z = keo * 0.085; if (L) L.position.z += keo * 0.085; rx += keo * 0.05; }
        if ((cu - t0) / (t1 - t0) < 0.4 && k >= 0.4) vang();
      }
      if (len > t1) len = -1;
    }
    if (o.dam > dam0) ben ^= 1; // mỗi đòn đổi kiểu: dao đâm rồi chém ngang, tay không thì phải rồi trái
    dam0 = o.dam;
    if (o.dam > 0) {
      const k = Math.sin(o.dam * Math.PI);
      if (ten === "tay") { const t = ben ? R : L; t.position.set((ben ? -0.07 : 0.07) * k, 0.02 * k, -0.15 * k); ry += (ben ? 0.08 : -0.08) * k; y -= 0.015 * k; }
      else if (ben) { x -= k * 0.09; y -= k * 0.02; z -= k * 0.16; rx -= k * 0.3; }
      else { const q = 1 - o.dam; x += 0.05 - q * 0.3; y += k * 0.01; z -= k * 0.1; ry += 0.3 - q * 0.1; rz += k * 0.7; }
    } else if (ten === "tay" && nhip) { const v = Math.sin(o.bob) * (chay ? 0.07 : 0.018); R.position.set(0, v * 0.5, -v); L.position.set(0, -v * 0.5, v); } // vung tay khi đi, chạy
    if (nem > 0) { const k = nem > 0.6 ? (1 - nem) / 0.4 : nem / 0.6; z -= k * 0.3; y += k * 0.1; rx -= k * 1.1; }
    if (ten === "bang" && o.bang >= 0) { rz += Math.sin(o.bang * 40) * 0.2; x += Math.sin(o.bang * 40) * 0.012; y += 0.05; if (L) L.position.set(Math.sin(o.bang * 40) * 0.02, Math.cos(o.bang * 40) * 0.02, 0); }
    // lò xo kéo về đích
    const h = Math.min(dt, 0.02), so = Math.ceil(dt / h), cung = o.ngam ? 380 : 230, tat = o.ngam ? 30 : 22;
    for (let i = 0; i < so; i++) {
      const e = dt / so;
      vp.x += ((x - p.x) * cung - vp.x * tat) * e; vp.y += ((y - p.y) * cung - vp.y * tat) * e; vp.z += ((z - p.z) * cung - vp.z * tat) * e; p.addScaledVector(vp, e);
      vr.x += ((rx - r.x) * 210 - vr.x * 20) * e; vr.y += ((ry - r.y) * 210 - vr.y * 20) * e; vr.z += ((rz - r.z) * 210 - vr.z * 20) * e; r.addScaledVector(vr, e);
    }
    sung.position.copy(p); sung.rotation.set(r.x, r.y, r.z);
    flash.visible = lua1 > 0;
    // vỏ đạn rơi
    let doiVo = false;
    voDs.forEach((c, i) => {
      if (c.t <= 0) return;
      doiVo = true; c.t -= dt; c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt); c.r.addScaledVector(c.w, dt);
      const y0 = o.nen + 0.01; if (c.p.y < y0) { c.p.y = y0; c.v.set(c.v.x * 0.4, Math.abs(c.v.y) * 0.3, c.v.z * 0.4); c.w.multiplyScalar(0.4); if (!c.nay++) tieng("vo", 0.35); }
      vo.setMatrixAt(i, M.compose(c.p, Q.setFromEuler(E.set(c.r.x, c.r.y, c.r.z)), c.t > 0 ? S1 : S0));
    });
    if (doiVo) vo.instanceMatrix.needsUpdate = true;
  }
  return { khung, flash, doi: doiSung, ban, nem() { nem = 1; }, step, get ten() { return ten; } };
};
