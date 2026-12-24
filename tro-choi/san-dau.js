// Sàn đấu theo lượt dùng chung: nền theo vùng đất, chỗ đứng, máy quay, hiệu ứng chiêu. Dùng lại bộ vẽ của TheGioi.
window.SanDau = (() => {
  const T = window.Pho3D, V = (x, y, z) => new T.Vector3(x, y, z);
  // Hệ chiêu: màu chính, màu phụ, cách tung (dan: bắn, set: sét đánh, cot: trồi từ đất, lao: áp sát, khoi: lan toả), tiếng.
  const HE = {
    thuong: [0xffffff, 0xd8d2c4, "lao", "trung"], lua: [0xff7a1f, 0xffd23f, "dan", "lua"], nuoc: [0x3aa8ff, 0xb8ecff, "dan", "nuoc"], co: [0x5fd14a, 0xd6ff8a, "dan", "co"], dien: [0xffe14a, 0xffffff, "set", "dien"], bang: [0x9fe8ff, 0xffffff, "cot", "bang"],
    dat: [0xb98a4e, 0xe8cf9a, "cot", "dat"], bay: [0xcfe8ff, 0xffffff, "khoi", "bay"], doc: [0xb35cff, 0xd6ff5a, "khoi", "doc"], ma: [0x7a4dff, 0xff6adf, "khoi", "ma"], rong: [0x6f5bff, 0xff8a3f, "dan", "rong"], dau: [0xff5a3c, 0xffe0b0, "lao", "dau"], sang: [0xfff2a8, 0xffffff, "cot", "hoi"],
  };
  function tao(tg) {
    const canh = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.3, 330), nen = new T.Group(), hat = [], N = 260, m4 = new T.Matrix4(), mau = new T.Color(), q = new T.Quaternion(), p = V(0, 0, 0), s3 = V(1, 1, 1);
    const troi = new T.HemisphereLight(0xffffff, 0xa09078, 2.2), nang = new T.DirectionalLight(0xfff4e0, 2.4); nang.position.set(-6, 14, 9); nang.castShadow = MucHinh.muc !== "thap"; nang.shadow.mapSize.setScalar(1024); Object.assign(nang.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); nang.shadow.normalBias = 0.03; canh.add(troi, nang, nen);
    // hạt: một lưới tròn mờ sáng, vẽ một lần
    const c = document.createElement("canvas"); c.width = c.height = 64; { const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
    const tam = new T.CanvasTexture(c), luoi = [T.AdditiveBlending, T.NormalBlending].map((b) => { const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tam, transparent: true, depthWrite: false, blending: b, fog: false }), N); m.frustumCulled = false; m.renderOrder = 5; m.setColorAt(0, mau); canh.add(m); return m; });
    const tia = [], vong = new T.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2); let rung = 0, dat = { x: 0, y: 1.1, z: 0, xa: 11, cao: 3.4, goc: 0.5, lx: 0, ly: 0 }, ngam = { ...dat }, gio = 0, xa_ = null, loai_ = null, lan = 0;
    const no = (o, { mau: m = 0xffffff, n = 16, toc = 3, co = 0.4, song = 0.6, roi = 3, sang = true, len = 1 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, b = Math.random() * 2 - 0.6, v = toc * (0.4 + Math.random() * 0.8); hat.push({ x: o.x, y: o.y, z: o.z, vx: Math.cos(a) * v, vy: (b + 0.6) * v * 0.7 * len, vz: Math.sin(a) * v, co: co * (0.6 + Math.random() * 0.8), t: 0, song: song * (0.7 + Math.random() * 0.6), roi, m: Array.isArray(m) ? m[i % m.length] : m, sang: sang && hat.length % 3 === 0 }); // cộng sáng hết thì nền sáng nuốt mất màu
    } while (hat.length > N) hat.shift(); };
    const tung = (viec, dai) => new Promise((xong) => tia.push({ viec, dai, t: 0, xong }));
    function vongNo(o, m, r = 2.2, dai = 0.45) { const v = new T.Mesh(vong, new T.MeshBasicMaterial({ color: m, transparent: true, side: T.DoubleSide, depthWrite: false })); v.position.set(o.x, Math.max(0.06, o.y * 0.1), o.z); canh.add(v); return tung((k) => { v.scale.setScalar(0.2 + k * r); v.material.opacity = 1 - k; if (k >= 1) { v.removeFromParent(); v.material.dispose(); } }, dai); }
    // Vệt chém hình lưỡi liềm tại o, loé lên rồi tan.
    const luoiLiem = new T.RingGeometry(0.62, 1, 26, 1, 0, 2.5); { const v = luoiLiem.attributes.position; for (let i = 0; i <= 26; i++) { const k = Math.sin((i / 26) * Math.PI), a = (i / 26) * 2.5, r = 1 - 0.38 * k; v.setXY(i, Math.cos(a) * r, Math.sin(a) * r); } }
    function chem(o, m, to = 1, so = 1) { for (let i = 0; i < so; i++) { const v = new T.Mesh(luoiLiem, new T.MeshBasicMaterial({ color: i & 1 ? 0xffffff : m, transparent: true, side: T.DoubleSide, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false })), g0 = Math.random() * 6.3, tre = i * 0.22; v.position.set(o.x, o.y, o.z); v.renderOrder = 6; v.visible = false; canh.add(v); tung((k) => { const t = Math.max(0, (k * (1 + tre * (so - 1)) - tre) / 1); v.visible = t > 0; v.quaternion.copy(cam.quaternion); v.rotateZ(g0 - Math.min(1, t * 2) * 2.2); v.scale.setScalar(to * (0.8 + Math.min(1, t) * 0.6)); v.material.opacity = Math.max(0, 1 - t * t); if (k >= 1) { v.removeFromParent(); v.material.dispose(); } }, 0.3 + (so - 1) * 0.12); } }
    // Đặt máy quay theo o. lx, ly: dời khung hình bao nhiêu phần màn hình. Màn dọc hẹp ngang thì nhìn từ sau lưng phe mình.
    let coMan = "";
    function datCam(o, lac = 0, r1 = 0, r2 = 0) {
      const w = innerWidth, h = innerHeight, dung = w < h, xa = o.xa * (dung ? Math.min(1.75, 1.05 * (h / w) ** 0.75) : Math.max(1, 1.45 / (w / h))), g = o.goc + lac - (dung ? 0.95 : 0);
      cam.aspect = w / h; cam.position.set(o.x + Math.sin(g) * xa + r1, o.y + o.cao * (xa / o.xa) * (dung ? 1.25 : 1) + r2, o.z + Math.cos(g) * xa); cam.lookAt(o.x, o.y, o.z); cam.setViewOffset(w, h, o.lx * w, o.ly * h, w, h); cam.updateMatrixWorld();
    }
    const sd = {
      canh, cam, HE, no, tung, vongNo, chem,
      rung: (k) => { rung = Math.max(rung, k); },
      nhin: (o) => { Object.assign(ngam, o); }, // máy quay lướt dần tới góc nhìn này
      // Tìm chỗ đứng gần nhất mà mọi điểm ds đều nằm trong phần màn hình không bị nút che (chừa tren, duoi, ngang điểm ảnh), rồi lướt tới đó.
      nhinDu(o, ds, { tren = 60, duoi = 120, ngang = 40 } = {}) {
        const w = innerWidth, h = innerHeight, rong = w - ngang * 2, cao = Math.max(120, h - tren - duoi); let k;
        for (let xa = 6.5; xa <= 26; xa += 0.5) {
          k = { ...ngam, ...o, cao: (o.cao / o.xa) * xa, xa, lx: 0, ly: 0 }; datCam(k); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const x of ds) { const [l, t] = sd.man(x); a = Math.min(a, l); b = Math.max(b, l); c = Math.min(c, t); d = Math.max(d, t); }
          k.lx = ((a + b) / 2 - w / 2) / w; k.ly = ((c + d) / 2 - (tren + cao / 2)) / h; if (b - a <= rong && d - c <= cao) break;
        }
        Object.assign(ngam, k); datCam(dat);
      },
      nhinNgay: (o) => { Object.assign(ngam, o); dat = { ...ngam }; },
      async dung(loai) {
        const so = ++lan; loai_ = loai; const n = TheGioi.NEN[loai] || TheGioi.NEN.co; for (const x of [...nen.children]) x.removeFromParent(); xa_?.bo(); xa_ = CanhXa.tao(n, loai); canh.add(xa_.g);
        const cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.width = cv.height = 1024; g.fillStyle = n.dat; g.fillRect(0, 0, 1024, 1024); g.globalAlpha = 0.4; g.fillStyle = n.dat2; for (let i = 0; i < 420; i++) { g.beginPath(); g.ellipse(Math.random() * 1024, Math.random() * 1024, 10 + Math.random() * 36, 6 + Math.random() * 14, 0, 0, 7); g.fill(); }
        // võ đài lát đá: các vòng tròn đồng tâm, đường toả và vòng xoáy ở giữa
        g.globalAlpha = 1; const E = (r) => { g.beginPath(); g.ellipse(512, 512, r * 1.32, r, 0, 0, 7); }; for (const [r, m] of [[136, n.vien], [128, n.duong]]) { g.fillStyle = m; E(r); g.fill(); }
        g.save(); E(128); g.clip(); g.strokeStyle = n.vien; g.globalAlpha = 0.6; g.lineWidth = 2; for (const r of [52, 78, 104]) { E(r); g.stroke(); } for (let v = 0; v < 3; v++) for (let i = 0; i < 16 + v * 8; i++) { const a = ((i + (v & 1) / 2) / (16 + v * 8)) * 6.2832, [r1, r2] = [[52, 78], [78, 104], [104, 128]][v]; g.beginPath(); g.moveTo(512 + Math.cos(a) * r1 * 1.32, 512 + Math.sin(a) * r1); g.lineTo(512 + Math.cos(a) * r2 * 1.32, 512 + Math.sin(a) * r2); g.stroke(); }
        g.globalAlpha = 0.16; g.fillStyle = n.vien; for (let i = 0; i < 160; i++) g.fillRect(340 + Math.random() * 344, 380 + Math.random() * 264, 6 + Math.random() * 16, 3 + Math.random() * 6);
        g.globalAlpha = 0.85; g.fillStyle = n.vien; E(40); g.fill(); g.fillStyle = n.duong; E(35); g.fill(); g.fillStyle = n.vien; g.translate(512, 512); g.scale(1.32, 1); for (let i = 0; i < 3; i++) { g.rotate(2.0944); g.beginPath(); g.arc(0, -15, 15, -1.57, 1.57); g.arc(0, -7, 7, 1.57, -1.57, true); g.fill(); } g.restore();
        const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.repeat.setScalar(170 / 30); t.offset.setScalar(0.5 - 85 / 30); const dia = new T.Mesh(new T.CircleGeometry(170, 64).rotateX(-Math.PI / 2), (await CanhThat.datNen(n, loai, { gach: t })) || new T.MeshLambertMaterial({ map: t })); dia.receiveShadow = true; if (so !== lan) return; nen.add(dia);
        canh.background = new T.Color(n.troi); canh.fog = new T.Fog(n.troi, 20, 78); nang.color.set(n.nang); troi.intensity = n.toi ? 1.5 : 2.2;
        const ds = [[], []], hoa = []; for (let i = 0; i < 70; i++) { const a = -Math.PI * (0.02 + Math.random() * 0.96), r = 11 + Math.random() * 12; ds[i % 2].push([Math.cos(a) * r * 1.25, Math.sin(a) * r, 0.9 + Math.random() * 0.8, Math.random() * 6]); } for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, r = 8.5 + Math.random() * 6; hoa.push([Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.8, 1, Math.random() * 6]); }
        const them = (x) => so === lan && nen.add(x); await Promise.all([...n.cay.slice(0, 2).map(([m, mm, cao], i) => MoHinh.rai(m, ds[i], { cao: cao ? cao * 1.3 : m === "stump" ? 0.8 : m === "obelisk" ? 1.9 : m === "cactus" ? 2 : 3.4, mau: mm }).then(them)), MoHinh.rai(n.hoa[1], hoa, { cao: 0.5 }).then(them), MoHinh.rai("rock_large", hoa.slice(0, 7).map(([x, z, , r]) => [x * 1.3, -Math.abs(z * 1.4) - 3, 1.2, r]), { cao: 0.9, mau: { grass: n.co } }).then(them)]);
      },
      // Tung chiêu từ a tới b (tâm thân). Trả về khi chiêu chạm đích. to: độ lớn 0.6..1.6
      async chieu(he, a, b, to = 1) {
        const [m1, m2, kieu, tieng] = HE[he] || HE.thuong; Nhac.phat(tieng);
        if (kieu === "dan") { const h = V(b.x - a.x, 0, b.z - a.z).length(); await tung((k) => { const u = V().lerpVectors(a, b, k); u.y += Math.sin(k * Math.PI) * h * 0.1; no(u, { mau: [m1, m2], n: 3, toc: 0.7, co: 0.55 * to, song: 0.35, roi: 0 }); }, 0.42); }
        else if (kieu === "set") { for (let i = 0; i < 2; i++) { const d = []; for (let j = 0; j <= 9; j++) d.push(V(b.x + (j < 9 ? (Math.random() - 0.5) * 1.1 : 0), 8 - (j / 9) * (8 - b.y), b.z + (Math.random() - 0.5) * 0.5)); const l = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(d, false, "catmullrom", 0), 30, 0.07 * to, 5), new T.MeshBasicMaterial({ color: i ? m2 : m1, fog: false })); canh.add(l); sd.rung(0.12 * to); await tung((k) => { l.visible = k < 0.4 || (k > 0.55 && k < 0.8); if (k >= 1) { l.removeFromParent(); l.geometry.dispose(); l.material.dispose(); } }, 0.16); } }
        else if (kieu === "cot") { vongNo(b, m1, 1.6 * to); await tung(() => { for (let i = 0; i < 3; i++) { const g = Math.random() * 6.3, r = 0.7 * to; no(V(b.x + Math.cos(g) * r, 0.1, b.z + Math.sin(g) * r), { mau: [m1, m2], n: 1, toc: 2.6, co: 0.5 * to, song: 0.45, roi: 1, len: 2, sang: he !== "dat" }); } }, 0.4); }
        else if (kieu === "khoi") { await tung((k) => { const g = k * 11, r = 1.4 * (1 - k) + 0.2; for (const x of [0, 2.1, 4.2]) no(V(b.x + Math.cos(g + x) * r, b.y - 0.4 + k * 0.9, b.z + Math.sin(g + x) * r), { mau: [m1, m2], n: 1, toc: 0.5, co: 0.6 * to, song: 0.4, roi: -0.6, sang: he !== "doc" }); }, 0.48); }
        if (kieu === "lao") chem(b, m1, 1.05 * to, to > 1.3 ? 5 : 2);
        no(b, { mau: [m1, m2], n: Math.round(16 * to), toc: 3.6 * to, co: 0.5 * to, song: 0.5 }); vongNo(b, m1, 1.7 * to, 0.35); sd.rung(0.1 * to);
      },
      sang(o, he = "sang") { const [a, b] = HE[he]; vongNo(o, a, 1.5, 0.6); return tung(() => { const g = Math.random() * 6.3; no(V(o.x + Math.cos(g) * 0.7, 0.2, o.z + Math.sin(g) * 0.7), { mau: [a, b], n: 1, toc: 0.6, co: 0.4, song: 0.8, roi: -2.4, len: 1 }); }, 0.55); },
      buoc(dt) {
        gio += dt; for (const x of [...tia]) { x.t += dt; const k = Math.min(1, x.t / x.dai); x.viec(k, dt); if (k >= 1) { tia.splice(tia.indexOf(x), 1); x.xong(); } }
        for (let i = hat.length; i--;) { const h = hat[i]; h.t += dt; if (h.t > h.song) { hat.splice(i, 1); continue; } h.vy -= h.roi * dt; h.x += h.vx * dt; h.y = Math.max(0.05, h.y + h.vy * dt); h.z += h.vz * dt; }
        const k = 1 - Math.pow(0.02, dt); for (const x in ngam) dat[x] += (ngam[x] - dat[x]) * k; rung *= Math.pow(0.004, dt); const man_ = innerWidth + "x" + innerHeight; if (man_ !== coMan) { if (coMan) sd.doiMan?.(); coMan = man_; } // xoay máy, đổi cỡ cửa sổ thì ngắm lại
        datCam(dat, Math.sin(gio * 0.22) * 0.035, (Math.random() - 0.5) * rung * 2, (Math.random() - 0.5) * rung * 2); xa_?.theo(cam, p.set(dat.x, dat.y, dat.z)); CanhXa.gio.value += dt;
        q.copy(cam.quaternion); const n = [0, 0]; for (const h of hat) { const j = h.sang ? 0 : 1, l = luoi[j], a = 1 - h.t / h.song; if (n[j] >= N) continue; s3.setScalar(h.co * (0.25 + 0.75 * a)); l.setMatrixAt(n[j], m4.compose(p.set(h.x, h.y, h.z), q, s3)); l.setColorAt(n[j]++, mau.set(h.m)); }
        luoi.forEach((l, j) => { l.count = n[j]; l.visible = !!n[j]; l.instanceMatrix.needsUpdate = true; l.instanceColor.needsUpdate = true; });
      },
      ve() { tg.chieu(canh, cam); },
      // Điểm trong cảnh ra toạ độ màn hình, để đặt số sát thương.
      man(o) { p.set(o.x, o.y, o.z).project(cam); return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight]; },
    };
    tg.khiDoi.add((nhe) => { nang.castShadow = !nhe; if (loai_) sd.dung(loai_); });
    return sd;
  }
  return { tao, HE };
})();
