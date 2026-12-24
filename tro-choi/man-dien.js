// Màn diễn chiêu lớn trong trận 3D, dùng chung cho Bắc Nam và Linh Thú: hình dựng sẵn, đồ nghề, làm tối sàn, dọn vật thừa.
// Màn của từng chiêu nằm ở thư mục trò: ky-hiep/tuyet-ky.js, linh-thu/dai-chieu.js.
window.ManDien = (() => {
  const T = window.Pho3D,
    V3 = (x, y, z) => new T.Vector3(x, y, z),
    LEN = V3(0, 1, 0),
    ng = (a, b = -a) => a + Math.random() * (b - a),
    em = (k) => 1 - (1 - k) ** 3;
  // ---------- Hình dựng sẵn ----------
  const nam = (g) => g.rotateX(-Math.PI / 2),
    hinhPhang = (ds) => new T.ShapeGeometry(new T.Shape(ds.map(([x, y]) => new T.Vector2(x, y))));
  const H = {
    luoi: new T.OctahedronGeometry(1).scale(0.085, 0.72, 0.03).translate(0, 0.42, 0),
    chan: new T.BoxGeometry(0.34, 0.06, 0.08).translate(0, -0.16, 0),
    can: new T.CylinderGeometry(0.03, 0.03, 0.26, 6).translate(0, -0.3, 0),
    riu: new T.CylinderGeometry(0.42, 0.42, 0.05, 14, 1, false, 0.5, 2.1).rotateX(Math.PI / 2),
    canDai: new T.CylinderGeometry(0.035, 0.035, 1.2, 6),
    ten: new T.CylinderGeometry(0.028, 0.028, 1, 5),
    muiTen: new T.ConeGeometry(0.1, 0.28, 5).translate(0, 0.58, 0),
    vong: nam(new T.RingGeometry(0.9, 1, 48)),
    dia: nam(new T.CircleGeometry(1, 48)),
    cot: new T.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0),
    loc: new T.TorusGeometry(1, 0.075, 5, 26, 4.9).rotateX(Math.PI / 2),
    da: new T.IcosahedronGeometry(1, 1),
    bongTron: new T.SphereGeometry(1, 32, 24),
    cau: new T.SphereGeometry(1, 12, 9),
    sung: new T.ConeGeometry(0.16, 0.9, 6).translate(0, 0.45, 0),
    canhSen: hinhPhang([
      [0, 0],
      [0.22, 0.34],
      [0.2, 0.68],
      [0, 1],
      [-0.2, 0.68],
      [-0.22, 0.34],
    ]),
    vet: hinhPhang([
      [-1, 0],
      [0, 0.035],
      [1, 0],
      [0, -0.035],
    ]),
  };
  // Đường nứt toả ra từ tâm, nằm sát đất.
  const hinhNut = () => {
    const ds = [];
    for (let i = 0; i < 9; i++) {
      let a = (i / 9) * 6.28 + ng(0.2),
        x = 0,
        z = 0;
      for (let j = 0; j < 4; j++) {
        const b = a + ng(0.5),
          x2 = x + Math.cos(b) * 0.28,
          z2 = z + Math.sin(b) * 0.28,
          w = 0.035 * (1 - j / 4),
          w2 = 0.035 * (1 - (j + 1) / 4),
          nx = -Math.sin(b),
          nz = Math.cos(b),
          d = [x + nx * w, 0, z + nz * w, x2 + nx * w2, 0, z2 + nz * w2, x - nx * w, 0, z - nz * w, x2 - nx * w2, 0, z2 - nz * w2];
        ds.push(...d.slice(0, 9), ...d.slice(3, 6), ...d.slice(9), ...d.slice(6, 9));
        x = x2;
        z = z2;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(ds, 3));
    return g;
  };
  // NHIP: { mã chiêu: màn diễn }. Mỗi màn nhận { v: đồ nghề, x: người ra đòn, a: tâm người đó, ds: tâm các mục tiêu, tam: tâm chung, n: bớt số vật ở mức Thấp }.
  function tao(sd, NHIP) {
    let g = null, // mọi vật của màn đang diễn
      den = [],
      lan = 0;
    // Dọn sạch, trả đèn về như cũ. Gọi cả khi trận bị bỏ dở giữa màn diễn.
    function xoa() {
      lan++;
      for (const [d, s] of den) d.intensity = s;
      den = [];
      if (!g) return;
      g.traverse((o) => o.material?.dispose());
      for (const x of g.userData.rieng) x.dispose();
      g.removeFromParent();
      g = null;
    }
    function doNghe() {
      const l = lan,
        con = () => l === lan;
      const v = {
        sd,
        g,
        rong: (ds) => Math.max(...ds.flatMap((p) => ds.map((q) => Math.hypot(p.x - q.x, p.z - q.z) / 2))),
        tung(viec, dai) {
          if (con()) viec(0); // đặt vật vào chỗ ngay, không thì nó loé một khung ở giữa sàn
          return sd.tung((k) => con() && viec(k), dai);
        },
        nghi: (s) => sd.tung(() => {}, s),
        rieng: (h) => (con() && g.userData.rieng.push(h), h),
        ve(h, mau, mo = 1, them = {}, cha = g) {
          const m = new T.Mesh(
            h,
            new T.MeshBasicMaterial({
              color: mau,
              transparent: true,
              opacity: mo,
              side: T.DoubleSide,
              depthWrite: false,
              fog: false,
              blending: T.AdditiveBlending,
              ...them,
            }),
          );
          cha?.add(m);
          return m;
        },
        dac(h, mau, cha, phat = new T.Color(mau).multiplyScalar(0.55).getHex()) {
          const m = new T.Mesh(h, new T.MeshLambertMaterial({ color: mau, emissive: phat, transparent: true, flatShading: true }));
          (cha || g)?.add(m);
          return m;
        },
        bo(o) {
          o.traverse((x) => x.material?.dispose());
          o.removeFromParent();
        },
        tan(o, dai) {
          const m = o.material,
            mo = m.opacity;
          sd.tung((k) => (m.opacity = mo * (1 - k)), dai).then(() => v.bo(o));
        },
        kiem(mau, loi) {
          const o = new T.Group();
          g?.add(o);
          v.dac(H.luoi, loi, o, new T.Color(mau).multiplyScalar(0.7).getHex());
          v.dac(H.chan, 0xf0b93a, o);
          v.dac(H.can, 0x7a2f26, o);
          v.ve(H.luoi, mau, 0.16, {}, o).scale.set(1.9, 1.1, 1.9);
          return o;
        },
        ten(mau) {
          const o = new T.Group();
          g?.add(o);
          v.ve(H.ten, mau, 0.95, {}, o);
          v.ve(H.muiTen, 0xffffff, 1, {}, o);
          return o;
        },
        // Các vật ở chỗ bat lần lượt lao xuống đầu địch
        async mua(vat, bat, ds, dai) {
          const dich = vat.map((_, i) => ds[i % ds.length].clone().add(V3(ng(0.45), -0.45, ng(0.45)))),
            huong = vat.map((_, i) => dich[i].clone().sub(bat[i]).normalize()),
            cham = new Set();
          await v.tung((k) => {
            vat.forEach((o, i) => {
              const t = Math.max(0, Math.min(1, (k * 1.9 - (i / vat.length) * 0.9) * 1.1)) ** 2;
              if (t > 0) o.quaternion.setFromUnitVectors(LEN, huong[i]);
              o.position.lerpVectors(bat[i], dich[i], t);
              if (t >= 1 && !cham.has(i)) {
                cham.add(i);
                sd.no(dich[i], { mau: [0xffffff, 0xffe28a], n: 5, toc: 2.4, co: 0.4, song: 0.3 });
                sd.rung(0.1);
                if (i % 4 === 0) Nhac.phat("trung");
              }
            });
          }, dai);
          for (const o of vat) for (const c of o.children) v.tan(c, 0.3);
        },
        dap(o, mau, r) {
          sd.vongNo(o, mau, r, 0.5);
          sd.vongNo(o, 0xffffff, r * 0.65, 0.4);
          sd.no(V3(o.x, 0.3, o.z), { mau: [mau, 0xffffff], n: 26, toc: 4.5, co: 0.6, song: 0.55 });
          sd.rung(0.45);
          Nhac.phat("manh");
        },
        nut(o, mau, r, dai = 1) {
          const m = v.ve(v.rieng(hinhNut()), mau, 1, { blending: T.NormalBlending });
          m.position.set(o.x, 0.06, o.z);
          v.tung((k) => {
            m.scale.setScalar(r * em(Math.min(1, k * 4)));
            m.material.opacity = Math.min(1, (1 - k) * 2);
          }, dai);
        },
        set(o, mau) {
          const d = Array.from({ length: 9 }, (_, j) =>
              V3(o.x + (j < 8 ? ng(0.6) : 0), 10 - (j / 8) * (10 - o.y), o.z + (j < 8 ? ng(0.35) : 0)),
            ),
            m = v.ve(v.rieng(new T.TubeGeometry(new T.CatmullRomCurve3(d, false, "catmullrom", 0), 24, 0.075, 5)), mau);
          v.tung((k) => (m.material.opacity = k < 0.35 || (k > 0.5 && k < 0.7) ? 1 : 0.12), 0.24).then(() => v.bo(m));
          sd.no(o, { mau: [0xffffff, 0x9fb4ff, 0xffe14a], n: 9, toc: 3.4, co: 0.5, song: 0.4 });
          sd.rung(0.22);
          Nhac.phat("dien");
        },
      };
      return v;
    }
    return {
      co: (ch) => Object.hasOwn(NHIP, ch),
      xoa,
      // Diễn tuyệt kỹ ch của người x lên các mục tiêu ds (tâm thân). Trả về lúc đòn chạm đích.
      async dien(ch, x, a, ds) {
        xoa();
        g = new T.Group();
        g.userData.rieng = [];
        sd.canh.add(g);
        const v = doNghe(),
          l = lan,
          tam = ds.reduce((s, o) => s.add(o), V3(0, 0, 0)).divideScalar(ds.length);
        tam.y = Math.min(tam.y, 0.9);
        den = sd.canh.children.filter((o) => o.isLight).map((o) => [o, o.intensity]);
        const toi = (m) => den.forEach(([d, s]) => (d.intensity = s * m));
        v.tung((k) => toi(1 - 0.76 * k), 0.25);
        await NHIP[ch]({ v, x, a, ds, tam, n: (so) => Math.round(so * (MucHinh.muc === "thap" ? 0.5 : 1)) });
        // sáng lại và tan nốt trong lúc số sát thương hiện ra
        v.tung((k) => toi(0.24 + 0.76 * k), 0.4);
        v.nghi(1.5).then(() => l === lan && xoa());
      },
    };
  }
  return { tao, H, V3, ng, em, LEN, hinhPhang, nam };
})();
