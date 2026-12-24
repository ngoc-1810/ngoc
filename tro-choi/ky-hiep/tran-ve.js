// Bắc Nam Truyền Kỳ: vũ khí, áo choàng, cánh, hào quang gắn vào nhân vật; và màn đấu diễn lại danh sách sự kiện của KH.hiep.
window.KHTran = (() => {
  const { $, an, bao } = NhapVai,
    T = window.Pho3D,
    D = KHD,
    V3 = (x, y, z) => new T.Vector3(x, y, z),
    co = Object.hasOwn;
  const MAUHE = { kim: "#c9982a", moc: "#3fa338", thuy: "#2f8fe6", hoa: "#ec5a20", tho: "#a07440" };

  // ---------- Đồ mặc ----------
  const vl = (mau, o) => TheGioi.vl(mau, o),
    sang = (mau) => vl(mau, { emissive: new T.Color(mau).multiplyScalar(0.45).getHex() });
  // Vũ khí dựng quanh gốc tay cầm, dài theo trục y, cỡ của người cao 1,25.
  async function vuKhi(kieu, mau, bo, p = 0) {
    const g = new T.Group(),
      k = (hinh, m, x = 0, y = 0, z = 0, r = 0) => TheGioi.khoi(g, hinh, m, x, y, z, r),
      tru = (a, b, h) => new T.CylinderGeometry(a, b, h, 8),
      nap = async (ten, cao) => {
        const m = await MoHinh.tao(ten, { cao });
        m.g.position.y = -cao * 0.16;
        g.add(m.g);
      };
    const vien = (hinh, x, y, z) => {
      const m = new T.Mesh(hinh, sang(mau));
      m.position.set(x, y, z);
      g.add(m);
    };
    if (kieu === "kiem" || kieu === "kiemkhien") {
      await nap("sword", 0.86);
      vien(new T.OctahedronGeometry(0.05), 0, 0.02, 0);
    } else if (kieu === "riu") {
      await nap("axe", 0.95);
      vien(new T.OctahedronGeometry(0.05), 0, 0.72, 0);
    } else if (kieu === "dao") {
      await nap("sword", 0.5);
      vien(new T.OctahedronGeometry(0.04), 0, 0, 0);
    } else if (kieu === "gay") {
      k(tru(0.035, 0.035, 1.35), 0x8a5a34, 0, 0.1);
      for (const y of [-0.55, 0.75]) vien(tru(0.05, 0.05, 0.16), 0, y, 0);
    } else if (kieu === "phattran") {
      k(tru(0.022, 0.028, 0.5), 0x6b4326, 0, 0.12);
      vien(new T.SphereGeometry(0.05, 8, 6), 0, 0.38, 0);
      k(new T.ConeGeometry(0.1, 0.55, 8), 0xf6f3ea, 0, 0.62);
    } else if (kieu === "quat") {
      const q = new T.Mesh(new T.CircleGeometry(0.36, 14, 0.5, 2.14), new T.MeshLambertMaterial({ color: mau, side: T.DoubleSide }));
      q.position.y = -0.02;
      g.add(q);
      k(tru(0.02, 0.02, 0.2), 0x5a3a22, 0, -0.04);
    } else if (kieu === "truong") {
      k(tru(0.028, 0.038, 1.2), 0x7a4e2c, 0, 0.14);
      vien(new T.OctahedronGeometry(0.13), 0, 0.84, 0);
      for (const r of [0.6, 2.7, 4.8]) k(new T.ConeGeometry(0.03, 0.2, 5), 0xf2c14e, Math.cos(r) * 0.1, 0.72, Math.sin(r) * 0.1);
    } else if (kieu === "giao") {
      k(tru(0.026, 0.03, 1.5), 0x7a2f26, 0, 0.16);
      vien(new T.ConeGeometry(0.075, 0.36, 4), 0, 1.08, 0);
      k(new T.ConeGeometry(0.11, 0.2, 8), 0xd8342c, 0, 0.84);
    } else if (kieu === "cung") {
      const c = new T.Mesh(new T.TorusGeometry(0.44, 0.028, 6, 18, 2.5).rotateZ(-1.25), vl(0x8a5a34));
      c.position.x = -0.26;
      g.add(c);
      const d = new T.Mesh(tru(0.006, 0.006, 0.84), vl(0xf5f0e0));
      d.position.x = -0.125;
      g.add(d);
      vien(new T.SphereGeometry(0.045, 8, 6), 0.18, 0, 0);
      g.rotation.y = -Math.PI / 2;
    } else if (kieu === "dan") {
      // cổ cầm: thân gỗ dài, bảy dây, hai đầu nạm ngọc
      k(new T.BoxGeometry(0.2, 0.94, 0.05), 0x7a3a22, 0, 0.12);
      k(new T.BoxGeometry(0.16, 0.86, 0.02), 0xb5673a, 0, 0.12, 0.03);
      for (let i = 0; i < 5; i++) k(new T.BoxGeometry(0.006, 0.84, 0.006), 0xfff6dc, -0.052 + i * 0.026, 0.12, 0.045);
      for (const y of [-0.3, 0.54]) vien(new T.BoxGeometry(0.22, 0.05, 0.07), 0, y, 0);
      vien(new T.OctahedronGeometry(0.045), 0, 0.64, 0);
    }
    if (p >= 3) g.add(ngocBo(bo, mau, NGU[kieu], p));
    const n = new T.Group();
    n.add(g);
    return n;
  }
  // Chỗ gắn hoa văn bộ trên từng loại vũ khí: [chiều cao, cỡ]
  const NGU = {
    kiem: [0.1, 1],
    kiemkhien: [0.1, 1],
    dao: [0.06, 0.75],
    riu: [0.62, 0.75],
    gay: [0.75, 1],
    phattran: [0.38, 0.8],
    quat: [0.02, 1],
    truong: [0.84, 1.35],
    giao: [0.9, 1.3],
    cung: [0, 1],
    dan: [0.6, 0.9],
  };
  // Mỗi bộ một kiểu gai, sừng, tia mọc quanh vũ khí: [hình, số nhánh, góc xoè, dài, to, vòng]
  const DANG_BO = {
    huyetlong: ["sung", 2, 1, 0.3, 0.05, 0],
    huyenvu: ["vay", 6, 1.57, 0.12, 0.09, 1],
    thanhphong: ["la", 4, 0.7, 0.3, 0.05, 0],
    kimo: ["sung", 8, 1.57, 0.17, 0.035, 1],
    phuonghoang: ["la", 5, 0.95, 0.32, 0.06, 0],
    bangtam: ["vay", 5, 0.75, 0.27, 0.045, 0],
    amanh: ["sung", 3, 2.1, 0.28, 0.045, 0],
    thanhquang: ["vay", 4, 1.57, 0.2, 0.04, 1],
    loithan: ["sung", 4, 0.4, 0.34, 0.03, 1],
  };
  const HINH_BO = {
    sung: new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0),
    vay: new T.OctahedronGeometry(1).scale(1, 0.5, 0.45).translate(0, 0.5, 0),
    la: new T.SphereGeometry(1, 6, 6).scale(1, 0.5, 0.25).translate(0, 0.5, 0),
    vong: new T.TorusGeometry(0.1, 0.014, 6, 20).rotateX(Math.PI / 2),
  };
  function ngocBo(bo, mau, [cao, co_], p) {
    const [hinh, n, xoe, dai, to, vong] = DANG_BO[bo],
      g = new T.Group(),
      vl1 = sang(mau),
      kim = vl(p >= 4 ? 0xf0b93a : 0xd5dbe2);
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(HINH_BO[hinh], i % 2 && n > 4 ? kim : vl1);
      m.rotation.set(0, (i / n) * Math.PI * 2, -xoe, "YXZ");
      m.scale.set(to, dai, to);
      m.castShadow = true;
      g.add(m);
    }
    if (vong) g.add(new T.Mesh(HINH_BO.vong, kim));
    g.position.y = cao;
    g.scale.setScalar(co_ * (0.7 + p * 0.06));
    return g;
  }
  // Hoa văn của bộ thành ảnh: vòng sáng dưới chân và ba ấn bay quanh người khi mặc đủ 12 món.
  const khoAnh = new Map();
  function anhBo(bo, vong) {
    const k = bo + vong;
    if (!khoAnh.has(k)) {
      const c = document.createElement("canvas"),
        g = c.getContext("2d"),
        hoa = new Path2D(KHVP.HOA[bo].match(/d="([^"]+)"/)[1]),
        an_ = (x, y, s, r = 0) => {
          g.save();
          g.translate(x, y);
          g.rotate(r);
          g.scale(s, s);
          g.fill(hoa, "evenodd");
          if (!vong) {
            g.lineWidth = 1;
            g.strokeStyle = "#fff";
            g.stroke(hoa);
          }
          g.restore();
        };
      c.width = c.height = vong ? 256 : 64;
      g.fillStyle = g.strokeStyle = "#" + new T.Color(D.BO[bo].mau).getHexString();
      if (vong) {
        g.lineWidth = 7;
        for (const r of [122, 84]) {
          g.beginPath();
          g.arc(128, 128, r, 0, 7);
          g.stroke();
        }
        for (let i = 0; i < 8; i++) an_(128 + Math.cos(i * 0.785) * 103, 128 + Math.sin(i * 0.785) * 103, 1.75, i * 0.785 + 1.57);
      } else an_(32, 32, 3.4);
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      khoAnh.set(k, t);
    }
    return khoAnh.get(k);
  }
  // Ba kiểu cánh: lông vũ, màng rồng, mảnh tinh thể. Bộ nào kiểu nào nằm ở KIEU_CANH.
  const taoCanh = (ds) => {
      const s = new T.Shape();
      s.moveTo(...ds[0]);
      for (const p of ds.slice(1)) p.length === 2 ? s.lineTo(...p) : s.quadraticCurveTo(...p);
      return s;
    },
    HINH_CANH = {
      long: [
        taoCanh([
          [0, 0],
          [0.12, 0.6, 0.95, 0.78],
          [0.9, 0.6, 0.74, 0.55],
          [0.9, 0.44, 0.86, 0.34],
          [0.72, 0.36, 0.62, 0.3],
          [0.74, 0.16, 0.66, 0.06],
          [0.54, 0.12, 0.45, 0.08],
          [0.5, -0.06, 0.4, -0.16],
          [0.16, -0.12, 0, 0],
        ]),
      ],
      rong: [
        taoCanh([
          [0, 0],
          [0.1, 0.5],
          [0.36, 0.86],
          [0.42, 0.7],
          [0.98, 0.62],
          [0.78, 0.42, 0.86, 0.14],
          [0.64, 0.26, 0.56, -0.06],
          [0.42, 0.14, 0.26, -0.18],
          [0.16, 0, 0, 0],
        ]),
      ],
      tinhthe: [
        [
          [0, 0],
          [0.34, 0.62],
          [0.56, 0.98],
          [0.44, 0.5],
        ],
        [
          [0.08, -0.02],
          [0.5, 0.36],
          [0.96, 0.56],
          [0.6, 0.16],
        ],
        [
          [0.06, -0.06],
          [0.42, 0.02],
          [0.82, 0.02],
          [0.4, -0.18],
        ],
      ].map((d) => taoCanh(d)),
    },
    KIEU_CANH = { huyetlong: "rong", amanh: "rong", huyenvu: "rong", bangtam: "tinhthe", loithan: "tinhthe", kimo: "tinhthe" };
  for (const k in HINH_CANH) HINH_CANH[k] = new T.ShapeGeometry(HINH_CANH[k], 8);
  const kinh = (mau, mo, o) =>
    new T.MeshBasicMaterial({ color: mau, transparent: true, opacity: mo, side: T.DoubleSide, depthWrite: false, ...o });
  // Giáp vai và miện theo bộ: hình chóp, sừng, tinh thể. Vai trái là gương của vai phải.
  const HINH_VAI = {
    vom: new T.SphereGeometry(0.082, 12, 8, 0, Math.PI * 2, 0, 1.7),
    vanh: new T.TorusGeometry(0.08, 0.013, 6, 18).rotateX(Math.PI / 2),
    gai: new T.ConeGeometry(0.026, 0.12, 6),
    ngoc: new T.OctahedronGeometry(0.036).scale(0.8, 1.5, 0.8),
    mien: new T.TorusGeometry(0.236, 0.014, 6, 24, 2.3).rotateX(Math.PI / 2).rotateY(-0.42),
  };
  function giapVai(mau, bo, p, ben) {
    const g = new T.Group(),
      k = (h, m, x, y, z, rz = 0) => {
        const v = new T.Mesh(h, m);
        v.position.set(x * ben, y, z);
        v.rotation.z = rz * ben;
        v.castShadow = true;
        g.add(v);
      },
      kim = vl(p >= 4 ? 0xf0b93a : 0xd5dbe2);
    k(HINH_VAI.vom, vl(mau), 0.02, 0, 0, -0.35);
    k(HINH_VAI.vanh, kim, 0.02, -0.012, 0, -0.35);
    if (KIEU_CANH[bo] === "rong") for (const z of p >= 5 ? [-0.035, 0.035] : [0]) k(HINH_VAI.gai, kim, 0.075, 0.075, z, -0.8);
    else k(HINH_VAI.ngoc, sang(mau), 0.04, 0.095, 0, -0.35);
    return g;
  }
  // Y phục theo phái, viền áo theo màu bộ đồ đang mặc.
  const mauAo = (d) => ({ a2: D.BO[d.ao.b].mau, ...(d.thoitrang.nh && { a: D.NHUOM[d.thoitrang.nh][1] }) }),
    anhNv = (n, ao = "lao", d = null) => NhanVat.anh(n, d?.thoitrang.y || ao, d && mauAo(d)),
    anhU = (u) => (u.q ? `anh/${u.q}.webp` : u.tc ? `anh/pet-${u.tc}.webp` : anhNv(u.nv, u.p));
  // Mặc đồ cho một người: d là bộ trang bị (18 ô), p là phái. Gọi lại thì thay đồ mới.
  async function mac(m, p, d) {
    const so = (m.lanMac = (m.lanMac || 0) + 1),
      mauBo = (o) => D.BO[d[o].b].mau,
      loai = D.PHAI[p].vk,
      vk = await vuKhi(loai, mauBo("vukhi"), d.vukhi.b, d.vukhi.p),
      vk2 = loai === "dao" ? await vuKhi("dao", mauBo("vukhi"), d.vukhi.b, d.vukhi.p) : null;
    if (so !== m.lanMac) return;
    for (const x of m.doMac || []) x.removeFromParent();
    m.doMac = [];
    m.mac(d.thoitrang.y || p, mauAo(d));
    m.cam(loai === "dan" ? "truong" : loai); // gảy đàn dùng chung dáng ra đòn với pháp trượng
    m.canh = m.an = null;
    const gan = (x, xuong, y = 0, z = 0) => {
      x.position.set(x.position.x, y, z);
      m.xuong(xuong).add(x);
      m.doMac.push(x);
    };
    gan(vk, loai === "cung" ? "tayT" : "tayP", 0, loai === "cung" ? -0.18 : 0);
    if (vk2) gan(vk2, "tayT");
    if (loai === "kiemkhien") {
      const kh = new T.Group();
      TheGioi.khoi(kh, new T.CylinderGeometry(0.21, 0.21, 0.04, 20).rotateX(Math.PI / 2), 0xd9dbe2, 0, 0, 0);
      TheGioi.khoi(kh, new T.TorusGeometry(0.21, 0.022, 6, 24), 0xe2b04a, 0, 0, 0.01);
      const v = new T.Mesh(new T.OctahedronGeometry(0.09).scale(1, 1.3, 0.5), sang(mauBo("vukhi")));
      v.position.z = 0.03;
      kh.add(v);
      kh.rotation.set(0.3, 0.5, 0);
      gan(kh, "khuyuT", -0.09, 0.075);
    }
    if (d.choang2.p >= 1) {
      const a = new T.Mesh(
          new T.PlaneGeometry(0.34, 0.56, 6, 5),
          new T.MeshLambertMaterial({ color: mauBo("choang2"), side: T.DoubleSide }),
        ),
        v = a.geometry.attributes.position;
      for (let i = 0; i < v.count; i++) {
        const x = v.getX(i),
          t = (0.28 - v.getY(i)) / 0.56;
        v.setX(i, x * (0.75 + t * 0.75));
        v.setY(i, v.getY(i) - 0.28);
        v.setZ(i, Math.abs(x) * 0.25 + Math.cos(x * 34) * 0.014 * t);
      }
      a.geometry.computeVertexNormals();
      a.castShadow = true;
      a.rotation.x = 0.16;
      gan(a, "khan", -0.01, -0.045);
    }
    if (d.canh.p >= 2) {
      const g = new T.Group(),
        c = mauBo("canh"),
        hinh = HINH_CANH[KIEU_CANH[d.canh.b] || "long"],
        nhat = new T.Color(c).lerp(new T.Color(0xffffff), 0.6);
      for (const b of [1, -1]) {
        const x = new T.Group();
        for (const [m, co, z] of [
          [kinh(c, 0.85), 1, 0],
          [kinh(nhat, 0.7), 0.6, 0.012],
          ...(d.canh.p >= 5 ? [[kinh(c, 0.28, { blending: T.AdditiveBlending }), 1.14, -0.02]] : []),
        ]) {
          const v = new T.Mesh(hinh, m);
          v.scale.set(co, co, 1);
          v.position.z = z;
          x.add(v);
        }
        x.scale.set(b * 0.85, 0.85, 1);
        x.rotation.y = b * 0.45;
        g.add(x);
      }
      g.scale.setScalar(0.75 + d.canh.p * 0.07);
      gan(g, "torso", 0.2, -0.16);
      m.canh = g;
    }
    if (d.ao.p >= 2 && !d.thoitrang.y)
      for (const [x, ben] of [
        ["vaiT", 1],
        ["vaiP", -1],
      ])
        gan(giapVai(mauBo("ao"), d.ao.b, d.ao.p, ben), x, 0.012);
    if (d.mu.p >= 3 && !d.thoitrang.y) {
      const g = new T.Group(),
        kim = vl(d.mu.p >= 4 ? 0xf0b93a : 0xd5dbe2),
        v = new T.Mesh(HINH_VAI.mien, kim),
        n = new T.Mesh(HINH_VAI.ngoc, sang(mauBo("mu")));
      n.position.set(0, 0.03, 0.24);
      g.add(v, n);
      gan(g, "dau", 0.315, 0.005);
    }
    if (d.vukhi.c >= 10) {
      const n = loai === "quat" || loai === "cung" ? 0.4 : 0.62,
        v = new T.Mesh(
          new T.SphereGeometry(1, 10, 8),
          kinh(d.vukhi.pm ? D.PHU_MA[d.vukhi.pm][2] : mauBo("vukhi"), (d.vukhi.pm ? 0.2 : 0.12) + (d.vukhi.c - 10) * 0.02, {
            blending: T.AdditiveBlending,
            side: T.FrontSide,
          }),
        );
      v.scale.set(0.05, n * 0.62, 0.05);
      v.position.y = { quat: 0.18, cung: 0, gay: 0.1, truong: 0.6, giao: 0.8, riu: 0.55, phattran: 0.55, dao: 0.24 }[loai] ?? 0.4;
      vk.add(v);
    }
    const cuong = Math.min(...Object.values(d).map((x) => x.c));
    if (cuong >= 10) {
      const v = new T.Mesh(
        new T.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ map: anhBo(d.ao.b, true), transparent: true, opacity: 0.8, depthWrite: false }),
      );
      v.position.y = 0.03;
      v.scale.setScalar(m.cao / 1.25);
      m.g.add(v);
      m.doMac.push(v);
    }
    const bo = Object.keys(D.BO).find((b) => Object.values(d).filter((x) => x.b === b).length >= 12);
    if (bo) {
      const g = new T.Group();
      for (let i = 0; i < 3; i++) {
        const v = new T.Sprite(new T.SpriteMaterial({ map: anhBo(bo, false), transparent: true, depthWrite: false }));
        v.position.set(Math.cos(i * 2.094) * 0.62, 0.62 + i * 0.12, Math.sin(i * 2.094) * 0.62);
        v.scale.setScalar(0.2);
        g.add(v);
      }
      g.scale.setScalar(m.cao / 1.25);
      m.g.add(g);
      m.doMac.push(g);
      m.an = g;
    }
  }
  // Vỗ cánh nhẹ: gọi mỗi khung hình.
  // Ảnh cả người đang mặc đồ, dùng ở bảng Trang bị. Chụp trên một khung vẽ dùng chung nên gọi nối đuôi nhau.
  let mayAnh = null,
    noi = Promise.resolve();
  const chupThan = (nv, p, d) =>
    (noi = noi
      .catch(() => {})
      .then(async () => {
        if (!mayAnh) {
          const ren = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }),
            canh = new T.Scene(),
            cam = new T.PerspectiveCamera(22, 0.8, 0.1, 20),
            n = new T.DirectionalLight(0xffffff, 2.1);
          ren.setSize(384, 480, false);
          n.position.set(-2, 3, 4);
          canh.add(new T.HemisphereLight(0xffffff, 0xb0a090, 1.9), n);
          cam.position.set(0, 1.05, 5.9);
          cam.lookAt(0, 0.86, 0);
          mayAnh = { ren, canh, cam };
        }
        const m = NhanVat.tao(nv, { ao: p });
        try {
          await mac(m, p, d);
          m.g.rotation.y = 0.42;
          vo(m, 0.35);
          m.choi("dung");
          m.buoc(0.4);
          mayAnh.canh.add(m.g);
          mayAnh.ren.render(mayAnh.canh, mayAnh.cam);
          return mayAnh.ren.domElement.toDataURL("image/webp", 0.9);
        } finally {
          m.bo();
        }
      }));
  const vo = (m, t) => {
    if (m.an) m.an.rotation.y = t * 1.1;
    if (m.canh) {
      const a = 0.45 + Math.sin(t * 4) * 0.22;
      m.canh.children[0].rotation.y = a;
      m.canh.children[1].rotation.y = -a;
    }
  };

  // ---------- Màn đấu ----------
  function tao(tg) {
    const sd = SanDau.tao(tg),
      tuyet = KHTuyet.tao(sd);
    let dang = null,
      cham = 0, // còn bao nhiêu giây quay chậm, lúc hạ kẻ địch cuối cùng
      nhanh = NhapVai.doc("kh-nhanh") || 2,
      tuDong = false,
      tua = false;
    const cho = (s) => sd.tung(() => {}, s);
    // Địch xếp cột bên trái, ta xếp cột bên phải: thú cưng hàng trước, người hàng sau, mỗi bên năm hàng dọc. Màn dọc thì hai cột sát nhau và giãn dài ra.
    const cx = (u) => {
      const doc = innerWidth < innerHeight,
        ben = u.phe === dang.phe ? 1 : -1,
        hg = u.o > 4 ? 1 : 0,
        l = (u.o % 5) - 2,
        boss = !u.trum && dang.s.u.some((x) => x.trum && x.phe === u.phe) ? 0.7 : 0;
      return V3(
        ben * ((doc ? 1.25 : 2.1) + hg * (doc ? 1.35 : 1.9) + (hg ? boss : -boss * 0.7) + (u.trum ? 0.45 : 0)) + l * (doc ? 0.12 : 0.34),
        0,
        l * (doc ? 1.75 : 1.45) + (boss && !hg ? Math.sign(l) * 1.05 : 0),
      );
    };
    const tamNguoi = (id) => {
      const x = dang.con.get(id);
      return V3(x.m.g.position.x, x.m.cao * 0.55, x.m.g.position.z);
    };
    async function dungCon(u) {
      const o = u.q && D.QUAI[u.q],
        cu = dang.con.get(u.id);
      if (cu) return cu;
      const m = await MoHinh.tao(o ? o.mo : u.tc ? D.PET[u.tc][1] : u.nv, {
        cao: o ? o.cao : u.tc ? D.PET[u.tc][2] * 1.15 : 1.3,
        mau: o?.sac,
        ao: u.p,
      });
      if (!dang) {
        m.bo();
        return null;
      }
      const p = cx(u);
      m.g.position.copy(p);
      m.g.rotation.y = u.phe === dang.phe ? -1.35 : 1.35;
      const nut = document.createElement("button");
      nut.type = "button";
      nut.className = `k-nguoi ${u.phe === dang.phe ? "ta" : "dich"}${u.trum ? " trum" : ""}${dang.minh.includes(u.id) ? " minh" : ""}`;
      nut.innerHTML = `<b></b><span class="vach"><i></i><u></u></span><s hidden></s><em></em><q hidden></q>`;
      nut.querySelector("b").textContent = u.ten;
      nut.style.setProperty("--h", MAUHE[u.hanh] || "#888");
      nut.onclick = () => dang?.bam?.(u.id);
      $("k-lop").append(nut);
      const x = { m, u: { ...u, tt: { ...u.tt } }, nut, goc: p };
      dang.con.set(u.id, x);
      sd.canh.add(m.g);
      if (u.nv && dang.do[u.id]) mac(m, u.p, dang.do[u.id]);
      if (u.hp <= 0) {
        m.choi("chet", { lap: false, tron: 0 });
        m.buoc(3);
      }
      the(x);
      return x;
    }
    function the(x) {
      if (dang?.minh.includes(x.u.id)) veToi();
      const { u, nut } = x,
        i = nut.querySelector("i"),
        k = Math.max(0, u.hp / u.max);
      i.style.width = k * 100 + "%";
      i.className = k < 0.25 ? "it" : k < 0.55 ? "vua" : "";
      nut.querySelector("u").style.width = Math.min(100, (u.khien / u.max) * 100) + "%";
      const van = nut.querySelector("s"); // trùm đang vận công: phần thế còn phải phá
      van.hidden = !u.van;
      if (u.van) van.style.setProperty("--k", (u.van / u.the) * 100 + "%");
      nut.classList.toggle("nga", u.hp <= 0);
      const tt = Object.keys(u.tt)
        .filter((t) => co(D.TT, t))
        .join(" ");
      if (nut.dataset.tt !== tt) {
        nut.dataset.tt = tt;
        nut.querySelector("em").innerHTML = tt
          ? tt
              .split(" ")
              .map((t) => `<span class="${D.TT[t].xau ? "xau" : "tot"}" title="${D.TT[t].ten}">${BT(D.TT[t].bt)}</span>`)
              .join("")
          : "";
      }
      nut.setAttribute(
        "aria-label",
        `${u.ten}, còn ${Math.round(k * 100)}% máu${
          tt
            ? ", " +
              tt
                .split(" ")
                .map((t) => D.TT[t].ten)
                .join(", ")
            : ""
        }`,
      );
    }
    function so(id, chu, lop = "") {
      const x = dang.con.get(id),
        d = document.createElement("div"),
        t = tamNguoi(id);
      t.y += x.m.cao * 0.35;
      const [l, m] = sd.man(t);
      d.className = "k-so " + lop;
      d.textContent = chu;
      d.style.left = l + (Math.random() - 0.5) * 34 + "px";
      d.style.top = m + (Math.random() - 0.5) * 14 + "px";
      $("k-lop").append(d);
      setTimeout(() => d.remove(), 1000);
    }
    const dong = (x, t, toc = 1.35) => {
      if (x.u.hp <= 0 && t !== "chet") return;
      x.m.choi(t, {
        lap: false,
        toc,
        xong: () => {
          if (x.u.hp > 0) x.m.choi("dung");
        },
      });
    };
    // Đếm đòn: một chiêu trúng từ ba đòn trở lên thì hiện tổng số đòn và tổng sát thương.
    let dem = { n: 0, v: 0 };
    const demDon = (v) => {
      const e = $("k-don");
      if (!v) {
        dem = { n: 0, v: 0 };
        return;
      }
      dem.n++;
      dem.v += v;
      if (dem.n < 3) return;
      e.innerHTML = `<b>${dem.n} đòn</b>${dem.v.toLocaleString("vi")}`;
      e.classList.remove("chay");
      void e.offsetWidth;
      e.classList.add("chay");
    };
    const chu = (t, ten = "") => {
      $("k-chu").textContent = t;
      $("k-chu").dataset.ten = ten;
    };
    // Góc trên trái: chân dung, máu, nội lực của nhân vật và thú cưng mình cầm.
    function veToi() {
      if (!dang) return;
      $("k-toi").innerHTML = dang.minh
        .map((id) => dang.con.get(id)?.u)
        .filter(Boolean)
        .map(
          (u) =>
            `<span class="${u.hp > 0 ? "" : "nga"}"><img src="${anhU(u)}" alt="${an(u.ten)}"><i><u style="width:${(Math.max(0, u.hp) / u.max) * 100}%"></u></i><i><u class="nl" style="width:${u.tc ? 100 : (u.nl / u.nlMax) * 100}%"></u></i>${u.tc ? "" : `<i><u class="no" style="width:${u.no}%"></u></i>`}</span>`,
        )
        .join("");
    }
    const veDot = (s) => {
      const n = Math.min(s.han, Math.max(1, s.kieu === "ngay" ? s.lan : s.hiep));
      $("k-dot").innerHTML =
        `Hiệp ${n}/${s.han}<small>${s.kieu === "ngay" ? KH.diemTrum(s).toLocaleString("vi") + " điểm" : s.soDot > 1 ? `Đợt ${Math.min(s.soDot, s.dot + 1)}/${s.soDot}` : an(dang.ten || "")}</small>`;
    };
    let caoNut = 0; // chiều cao khung chiêu, nhớ lại vì lúc diễn đòn nó đang ẩn
    const nghi = () => {
      if (!dang) return;
      const doc = innerWidth < innerHeight,
        ds = [];
      caoNut = $("k-nut").getBoundingClientRect().height || caoNut || (doc ? 240 : innerHeight < 440 ? 100 : 160);
      for (const { goc: p, m } of dang.con.values())
        ds.push(
          { x: p.x, y: 0, z: p.z },
          { x: p.x, y: (m.cao || 1.6) + 0.45, z: p.z },
          ...(m.cao > 2 ? [{ x: p.x + Math.sign(p.x) * m.cao * 0.28, y: m.cao * 0.6, z: p.z }] : []),
        );
      sd.nhinDu(doc ? { x: 0, y: 0, z: 0, xa: 10.4, cao: 9.5, goc: 0.95 } : { x: 0, y: 0.6, z: 0.2, xa: 11, cao: 9.6, goc: 0 }, ds, {
        tren: doc ? 84 : 58,
        duoi: caoNut + 14,
        ngang: doc ? 42 : 64,
      });
    };
    sd.doiMan = () => {
      if (!dang) return;
      caoNut = 0;
      for (const x of dang.con.values()) {
        x.goc = cx(x.u);
        x.m.g.position.copy(x.goc);
      }
      nghi();
    };

    // Mở màn: s là ván, phe là phe của mình, doMac là đồ để mặc lên người, theo số hiệu của từng nhân vật.
    async function mo(s, { phe = 0, doMac = {}, ten = "", nhac = "dau", minh = [], auto = false } = {}) {
      if (dang) dong_();
      dang = { s, phe, do: doMac, ten, minh, con: new Map(), bam: null, huy: null };
      tuDong = auto;
      $("k-lop").innerHTML = "";
      chu("");
      cham = 0;
      demDon(0);
      $("k-don").classList.remove("chay");
      $("k-nut").hidden = true;
      veToc();
      await sd.dung(s.nen);
      document.body.classList.add("dang-dau");
      $("tran").hidden = false;
      Nhac.nen(nhac);
      for (const q of new Set(s.cacDot.flat().map((u) => u.q))) if (q) MoHinh.nap(D.QUAI[q].mo).catch(() => {});
      await Promise.all(s.u.map(dungCon));
      if (!dang) return;
      veDot(s);
      sd.nhinNgay({ x: 0, y: 0.9, z: 0, xa: 9, cao: 2.6, goc: -0.35 });
      nghi();
      $("nv-man").classList.remove("toi");
      Nhac.phat("tang");
      for (const x of dang.con.values()) if (x.u.phe !== phe && x.u.hp > 0) dong(x, "vui", 1.6);
      await cho(0.7);
    }
    async function dien(kb, s) {
      // diễn một danh sách sự kiện rồi khớp lại theo ván s
      const d = dang;
      if (!d) return;
      d.s = s;
      $("k-nut").hidden = true;
      tua = false;
      $("k-tua").hidden = false;
      for (let i = 0; i < kb.length && dang === d; i++) await mot(kb[i], kb[i + 1], s);
      tua = false;
      $("k-tua").hidden = true;
      if (dang !== d) return;
      for (const u of s.u) {
        const x = d.con.get(u.id) || (u.hp > 0 ? await dungCon(u) : null);
        if (dang !== d) return;
        if (x) {
          x.u = { ...u, tt: { ...u.tt } };
          the(x);
        }
      }
      veDot(s);
    }
    const LAO = (x, dich) => {
      const p = x.goc,
        q = dich.goc,
        dx = q.x - p.x,
        dz = q.z - p.z,
        l = Math.hypot(dx, dz) || 1,
        k = Math.max(0.1, (l - 0.95 - dich.m.cao * 0.18) / l);
      return sd.tung((t) => x.m.g.position.set(p.x + dx * k * t, Math.sin(t * 3.14) * 0.35, p.z + dz * k * t), 0.2);
    };
    const VE = (x) => {
      const a = x.m.g.position.clone();
      return sd.tung((t) => x.m.g.position.set(a.x + (x.goc.x - a.x) * t, Math.sin(t * 3.14) * 0.3, a.z + (x.goc.z - a.z) * t), 0.22);
    };
    const gon = (n) => (n >= 1e4 ? Math.round(n / 1e3) + "k" : n.toLocaleString("vi"));
    let laoRa = null; // người đang áp sát địch, về chỗ khi hết đòn
    async function mot(e, sau, s) {
      const x = e.i === undefined ? null : dang.con.get(e.i);
      if (e.i !== undefined && !x) return;
      const conDon = sau && (sau.k === "mat" || sau.k === "ne") && sau.l !== undefined;
      if (laoRa && !["mat", "ne", "hoi", "chet", "song", "tt", "mien", "pha"].includes(e.k)) {
        VE(laoRa);
        laoRa = null;
        nghi();
      }
      if (e.k === "luot") {
        x.u.nl = e.nl;
        x.u.no = e.no;
        if (dang.minh.includes(e.i)) veToi();
        for (const y of dang.con.values()) y.nut.classList.toggle("nay", y === x);
      } else if (e.k === "chieu") {
        const C = D.CHIEU[e.ch];
        if (!C) return;
        const ds = e.ds.map((id) => dang.con.get(id)).filter(Boolean),
          lon = e.ch === x.u.x || e.ch.startsWith("van");
        demDon(0);
        if (x.u.van) {
          x.u.van = 0;
          the(x);
        }
        x.u.no = e.no;
        x.u.nl = e.nl;
        if (dang.minh.includes(e.i)) veToi();
        for (const y of dang.con.values()) y.nut.classList.toggle("nay", y === x);
        const phep = C.h === "thuong" && x.u.p ? { dao: "dien", y: "co", phap: "lua", cung: "bay" }[x.u.p] || "thuong" : C.h,
          kieu = SanDau.HE[phep][2];
        if (e.ch !== "thuong") chu(C.ten, x.u.ten);
        else chu("");
        x.nut.classList.add("noi");
        setTimeout(() => x.nut.classList.remove("noi"), 900);
        if (lon) {
          Nhac.phat("hoa");
          $("k-tuyet").innerHTML = `<img src="${anhU(x.u)}" alt=""><b>${an(C.ten)}</b>`;
          $("k-tuyet").style.setProperty("--h", MAUHE[x.u.hanh] || "#888");
          $("k-tuyet").classList.remove("chay");
          void $("k-tuyet").offsetWidth;
          $("k-tuyet").classList.add("chay");
          dong(x, "vui", 1.5);
          const o = tamNguoi(e.i);
          sd.nhin({ x: o.x * 0.75, y: 0.9, z: o.z * 0.75, xa: 7.5, cao: 5, lx: 0, ly: 0 });
          await sd.sang(o, "sang");
          if (!dang) return;
          nghi();
          await cho(0.12);
          if (ds.length && tuyet.co(e.ch)) {
            dong(x, "danh2", 1.4);
            await tuyet.dien(
              e.ch,
              x,
              tamNguoi(e.i),
              ds.map((y) => tamNguoi(y.u.id)),
            );
            return;
          }
        }
        if (!C.he) {
          dong(x, "vui", 1.6);
          await Promise.all(ds.map((y) => sd.sang(tamNguoi(y.u.id), C.h === "bay" ? "co" : C.h)));
          return;
        }
        if (!ds.length) return;
        if (C.muc === "1" && kieu === "lao") {
          dong(x, C.he > 1.4 ? "danh2" : "danh", 1.7);
          await LAO(x, ds[0]);
          laoRa = x;
        } else {
          dong(x, C.muc === "1" ? "danh" : "danh2", 1.6);
          await cho(0.16);
        }
        const to = lon ? 1.5 : C.muc === "1" ? 1 : 0.85,
          dau = C.muc === "ngau" ? ds.slice(0, 1) : ds;
        await Promise.all(dau.map((y) => sd.chieu(phep, tamNguoi(e.i), tamNguoi(y.u.id), to)));
        if (lon) sd.rung(0.4);
      } else if (e.k === "mat") {
        x.u.hp = e.hp;
        x.u.khien = e.khien;
        if (e.van !== undefined) x.u.van = e.van;
        the(x);
        if (e.lien) {
          so(e.i, `Liên kích ×${e.lien}`, "lien");
          Nhac.phat("batDuoc", 0.9 + e.lien * 0.15);
        }
        const tru = e.v + (e.do || 0);
        if (e.l > 0) {
          sd.no(tamNguoi(e.i), { mau: [0xffffff, 0xffd23f], n: 7, toc: 2.6, co: 0.34, song: 0.32 });
        }
        so(e.i, e.v ? "-" + tru : "Đỡ", e.tt ? "tt" : e.chi ? "chi" : e.he > 1 ? "khac" : x.u.phe === dang.phe ? "do" : "");
        if (!e.tt) Nhac.phat(e.chi ? "manh" : "trung");
        if (!e.tt && !e.phan && x.u.phe !== dang.phe) demDon(tru);
        if (e.hp > 0) dong(x, "dau", 1.7);
        sd.rung(e.chi ? 0.2 : 0.06);
        if (x.m.cao < 2)
          sd.tung((t) => {
            x.m.g.position.x = x.goc.x + Math.sin(t * 3.14) * 0.16 * Math.sign(x.goc.x);
          }, 0.18);
        await cho(conDon ? (sau.l !== e.l ? 0.1 : 0.03) : e.tt ? 0.3 : 0.2);
      } else if (e.k === "ne") {
        so(e.i, "Né", "ne");
        Nhac.phat("truot");
        await cho(conDon ? 0.05 : 0.2);
      } else if (e.k === "hoi") {
        x.u.hp = e.hp;
        the(x);
        so(e.i, "+" + e.v, "xanh");
        if (sau?.k !== "hoi") {
          Nhac.phat("hoi");
          await cho(0.18);
        }
      } else if (e.k === "khien") {
        x.u.khien = e.v;
        the(x);
        sd.vongNo(tamNguoi(e.i), 0x9fe8ff, 1.2, 0.4);
        if (sau?.k !== "khien") await cho(0.18);
      } else if (e.k === "tt") {
        x.u.tt[e.t] = e.n;
        the(x);
        so(e.i, D.TT[e.t].ten, D.TT[e.t].xau ? "ttx" : "ttt");
        if (sau?.k !== "tt") await cho(0.18);
        else await cho(0.04);
      } else if (e.k === "mien") so(e.i, "Kháng", "ne");
      else if (e.k === "het") {
        delete x.u.tt[e.t];
        the(x);
      } else if (e.k === "van") {
        x.u.van = x.u.the = e.v;
        the(x);
        chu(D.CHIEU[KH.theVan(x.u)].ten, `${x.u.ten} đang vận công`);
        Nhac.phat("tang");
        dong(x, "vui", 1);
        sd.rung(0.3);
        await sd.sang(tamNguoi(e.i), "rong");
        await cho(0.5);
      } else if (e.k === "pha") {
        x.u.van = 0;
        the(x);
        so(e.i, "Phá thế!", "lien");
        Nhac.phat("manh");
        sd.vongNo(tamNguoi(e.i), 0xc79aff, 2.4, 0.5);
        sd.rung(0.35);
        await cho(0.45);
      } else if (e.k === "hanh") {
        x.u.hanh = e.h;
        x.nut.style.setProperty("--h", MAUHE[e.h]);
        so(e.i, "Hoá " + D.HANH[e.h], "lien");
        sd.vongNo(tamNguoi(e.i), new T.Color(MAUHE[e.h]).getHex(), 2.2, 0.5);
        await cho(0.25);
      } else if (e.k === "no") x.u.no = e.no;
      else if (e.k === "ket") {
        x.u.tt[e.t] = 1;
        so(e.i, D.TT[e.t].ten, "ttx");
        Nhac.phat(e.t === "bang" ? "bang" : "giam");
        await cho(0.35);
      } else if (e.k === "chet") {
        x.u.hp = 0;
        x.u.tt = {};
        x.u.khien = x.u.van = 0;
        the(x);
        Nhac.phat("nga");
        const cuoi = x.u.phe !== dang.phe && s.win === dang.phe && ![...dang.con.values()].some((y) => y.u.phe !== dang.phe && y.u.hp > 0);
        if (cuoi && !tua) {
          // hạ kẻ cuối cùng: quay chậm, máy tiến lại gần
          cham = 0.75;
          sd.vongNo(tamNguoi(e.i), 0xffe28a, 3, 0.6);
          sd.rung(0.35);
          sd.nhin({ x: x.goc.x * 0.7, y: 0.9, z: x.goc.z * 0.7, xa: 7.4, cao: 4.4, lx: 0, ly: 0 });
        }
        x.m.choi("chet", { lap: false, toc: 1.5 });
        if (x.u.q)
          sd.tung(() => {}, 0.55)
            .then(() => {
              sd.no(tamNguoi(e.i), { mau: [0xffffff, 0xd9e6ff], n: 14, toc: 2, roi: -1 });
              return sd.tung((t) => x.m.g.scale.setScalar(Math.max(0.01, 1 - t)), 0.25);
            })
            .then(() => {
              x.m.g.visible = false;
              x.nut.hidden = true;
            });
        await cho(sau?.k === "chet" ? 0.05 : 0.3);
      } else if (e.k === "song") {
        x.u.hp = e.hp;
        the(x);
        sd.sang(tamNguoi(e.i), "sang");
        Nhac.phat("batDuoc");
        so(e.i, "Hồi sinh", "xanh");
        x.m.choi("dung");
        if (sau?.k !== "song") await cho(0.4);
      } else if (e.k === "dot") {
        chu("");
        bao(`Đợt ${e.v + 1}`, "vui");
        veDot(s);
        await cho(0.6);
        for (const [id, y] of dang.con)
          if (y.u.q && y.u.phe !== dang.phe && y.u.hp <= 0) {
            y.m.bo();
            y.nut.remove();
            dang.con.delete(id);
          }
        if (s.u.some((u) => u.trum && u.hp > 0 && u.phe !== dang.phe)) Nhac.nen("trum");
      } else if (e.k === "goi") {
        const y = await dungCon(e.u);
        if (!y) return;
        const g = y.m.g;
        Nhac.phat("thoat");
        sd.no(V3(y.goc.x, 0.5, y.goc.z), { mau: [0xffffff, 0xb9a4ff], n: 12, toc: 2.4 });
        sd.tung((t) => g.scale.setScalar(Math.max(0.01, t)), 0.28);
        if (sau?.k !== "goi") await cho(0.4);
      } else if (e.k === "ho") {
        so(e.i, "Hộ chủ!", "ttt");
        dong(x, "vui", 1.8);
        await sd.tung((t) => {
          x.m.g.position.y = Math.sin(t * 3.14) * 0.5;
        }, 0.22);
      } else if (e.k === "hiep") {
        chu("");
        Nhac.phat("mo");
      } else if (e.k === "set") {
        if (dang.con.get(e.d)) await sd.chieu("dien", tamNguoi(e.i), tamNguoi(e.d), 0.7);
      } else if (e.k === "xong") {
        if (laoRa) {
          VE(laoRa);
          laoRa = null;
          nghi();
        }
        chu("");
      }
    }

    // ---------- Chọn lệnh ----------
    // Trả về { ch, m }. han: số giây được nghĩ, hết giờ thì máy chọn hộ. Bị huỷ (dang.huy) thì trả về null.
    // Ra lệnh cho lần lượt các nhân vật mình cầm trước khi vào hiệp. Trả về { số hiệu: lệnh }; bật Auto thì để máy lo; bị huỷ thì null.
    async function lenh(s, ids, han = 0) {
      const ra = {},
        het = performance.now() + han * 1000,
        ds = ids.filter((id) => {
          const u = s.u[id];
          return u.hp > 0 && !u.tt.choang && !u.tt.bang;
        });
      for (let i = 0; i < ds.length; i++) {
        if (tuDong) break;
        const l = await chon(s, s.u[ds[i]], han ? Math.max(1, Math.ceil((het - performance.now()) / 1000)) : 0, i > 0);
        if (!l) return null;
        if (l.lai) i -= 2;
        else ra[ds[i]] = l;
      }
      if (dang) for (const x of dang.con.values()) x.nut.classList.remove("nay");
      return ra;
    }
    function chon(s, u, han = 0, luiDuoc = false) {
      return new Promise((xong) => {
        const d = dang,
          C = D.CHIEU;
        let ch = "thuong",
          hen = 0,
          dem = 0;
        const van = s.u.find((x) => x.van && x.hp > 0 && x.phe !== u.phe);
        chu(van ? "Phá thế hoặc Phòng thủ!" : "", van ? `${van.ten} sắp ra ${C[KH.theVan(van)].ten}` : "");
        const het = (l) => {
          clearInterval(dem);
          clearTimeout(hen);
          if (d.bam) {
            d.bam = null;
            d.huy = null;
            d.tuNut = null;
            d.phim = null;
            for (const x of d.con.values()) {
              x.nut.classList.remove("chon", "goi-y");
              x.nut.querySelector("q").hidden = true;
            }
            $("k-nut").hidden = true;
          }
          xong(l);
        };
        d.huy = () => het(null);
        const may = () => het(KH.mayNghi(s, Math.random, 1, u));
        d.tuNut = () => {
          if (tuDong) may();
        };
        for (const x of d.con.values()) x.nut.classList.toggle("nay", x.u.id === u.id);
        const muc = () => KH.nham(s, u, ch),
          canChon = () => ["1", "hang", "ta"].includes(C[ch].muc),
          goiY = () => {
            const ds = muc();
            if (C[ch].muc === "ta")
              return ds.reduce((a, b) => ((C[ch].hq.song ? b.hp <= 0 : b.hp > 0 && b.hp / b.max < a.hp / a.max) ? b : a));
            return (
              ds.find((x) => x.id === d.ngam) ||
              ds.reduce((a, b) => (KH.khac(u.hanh, b.hanh) * (1.6 - b.hp / b.max) > KH.khac(u.hanh, a.hanh) * (1.6 - a.hp / a.max) ? b : a))
            );
          };
        const ra = (m) => {
          if (C[ch].muc === "1" || C[ch].muc === "hang") d.ngam = m;
          Nhac.phat("bam");
          het({ ch, m });
        };
        const ve = () => {
          const n = $("k-nut"),
            ds = new Set(muc().map((x) => x.id)),
            can = canChon(),
            y = can ? goiY() : null;
          for (const x of d.con.values()) {
            const id = x.u.id;
            x.nut.classList.toggle("chon", can && ds.has(id));
            x.nut.classList.toggle("goi-y", y?.id === id);
            // Dự kiến sát thương: xanh là khắc được, đỏ là bị khắc
            const q = x.nut.querySelector("q"),
              n = x.u.phe !== u.phe ? KH.uocTinh(s, u, s.u[id], ch) : 0;
            q.hidden = !n;
            if (n) {
              const k = KH.khac(u.hanh, s.u[id].hanh);
              q.className = k > 1 ? "loi" : k < 1 ? "thiet" : "";
              q.textContent = (k > 1 ? "▲ " : k < 1 ? "▼ " : "") + (n >= s.u[id].hp + s.u[id].khien ? "Hạ được" : gon(n));
            }
          }
          $("k-mo").innerHTML =
            `<b>${an(C[ch].ten)}${u.cap?.[ch] ? ` cấp ${u.cap[ch]}` : ""}</b> ${moTa(ch, u.cap?.[ch])} <i>${can ? (C[ch].muc === "ta" ? "Bấm đồng đội" : "Bấm vào địch") + " hoặc bấm lại chiêu" : "Bấm lại để ra chiêu"}</i>`;
          n.querySelector(".k-ds").innerHTML = "";
          for (const k of u.tc ? ["thuong", ...u.ch] : ["thuong", ...u.ch, "thu", "dan", u.x]) {
            const c = C[k],
              b = document.createElement("button"),
              nghi_ = u.nghi[k] || 0,
              duoc = KH.dungDuoc(u, k);
            b.type = "button";
            b.className = `k-chieu${k === u.x ? " tuyet" : ""}${k === "dan" ? " dan" : ""}`;
            b.disabled = !duoc || !KH.nham(s, u, k).length;
            b.setAttribute("aria-pressed", k === ch);
            b.style.setProperty("--m", k === u.x ? `${u.no}%` : "100%");
            b.innerHTML = `${BT(k === "thuong" ? "vukhi" : c.bt)}<span>${an(k === "dan" ? "Hồi Đan" : c.ten)}</span>${nghi_ ? `<em>${nghi_}</em>` : c.nl ? `<small>${c.nl}</small>` : k === u.x && u.no < 100 ? `<small>${Math.floor(u.no)}%</small>` : ""}`;
            b.title = c.ten;
            b.onclick = () => {
              if (!d.bam) return;
              if (ch === k) return ra(canChon() ? goiY()?.id : muc()[0]?.id);
              ch = k;
              Nhac.phat("bam");
              ve();
            };
            n.querySelector(".k-ds").append(b);
          }
          $("k-lui").hidden = !luiDuoc;
          $("k-lui").onclick = () => het({ lai: true });
        };
        d.bam = (id) => {
          if (canChon() && muc().some((x) => x.id === id)) ra(id);
        };
        d.phim = (i) => $("k-nut").querySelectorAll(".k-chieu")[i]?.click();
        $("k-ai").innerHTML =
          `<img src="${anhU(u)}" alt=""><div><b>${an(u.ten)}</b>${u.tc ? "<small>Thú cưng</small>" : `<span class="vach nl"><i style="width:${(u.nl / u.nlMax) * 100}%"></i></span><small>Nội lực ${u.nl}/${u.nlMax}</small>`}</div>`;
        $("k-gio").textContent = "";
        $("k-nut").hidden = false;
        ve();
        if ($("k-nut").getBoundingClientRect().height !== caoNut) nghi();
        Nhac.phat("len");
        if (han) {
          let con = han;
          $("k-gio").textContent = con;
          dem = setInterval(() => {
            con--;
            $("k-gio").textContent = con;
            if (con <= 0) may();
          }, 1000);
        }
      });
    }
    function dong_() {
      if (!dang) return;
      const d = dang;
      d.huy?.();
      tuyet.xoa();
      dang = null;
      laoRa = null;
      for (const x of d.con.values()) x.m.bo();
      $("k-lop").innerHTML = "";
      $("tran").hidden = true;
      document.body.classList.remove("dang-dau");
    }
    const veToc = () => {
      $("k-toc").textContent = `×${nhanh}`;
      $("k-toc").classList.toggle("bat", nhanh > 1);
      $("k-auto").classList.toggle("bat", tuDong);
      $("k-auto").setAttribute("aria-pressed", tuDong);
    };
    $("k-toc").onclick = () => {
      nhanh = nhanh >= 3 ? 1 : nhanh + 1;
      NhapVai.ghi("kh-nhanh", nhanh);
      veToc();
    };
    $("k-auto").onclick = () => {
      tuDong = !tuDong;
      veToc();
      dang?.tuNut?.();
    };
    $("k-tua").onclick = () => {
      tua = true;
    };
    let gio = 0;
    return {
      mo,
      dien,
      lenh,
      nhan: chu,
      dong: dong_,
      sd,
      get dang() {
        return dang;
      },
      get tuDong() {
        return tuDong;
      },
      tatAuto() {
        tuDong = false;
        veToc();
      },
      chay: (g) => cho(g),
      buoc(dt) {
        gio += dt;
        if (cham > 0) cham -= dt;
        dt *= tua ? 14 : cham > 0 ? 0.35 : nhanh;
        sd.buoc(dt);
        for (const x of dang.con.values()) {
          x.m.buoc(dt);
          vo(x.m, gio);
        }
      },
      ve() {
        sd.ve();
        for (const x of dang.con.values()) {
          const g = x.m.g.position,
            [l, t] = sd.man(V3(g.x, x.m.cao + 0.12, g.z)),
            [, d] = sd.man(V3(g.x, 0, g.z));
          x.nut.style.transform = `translate(${l}px, ${t}px) translate(-50%, 0)`;
          x.nut.style.height = Math.max(44, d - t) + "px";
        }
      },
    };
  }
  // Một câu tả chiêu cho người chơi đọc.
  const MUC = {
    1: "một địch",
    hang: "cả hàng",
    het: "mọi địch",
    ngau: "địch ngẫu nhiên",
    ta: "một đồng đội",
    caTa: "cả đội",
    minh: "bản thân",
  };
  function moTa(k, cap = 0) {
    const c = D.CHIEU[k],
      h = c.hq,
      r = [],
      L = 1 + 0.03 * cap,
      pt = (x) => Math.round(x * 100) + "%";
    if (c.he) r.push(`Đánh ${MUC[c.muc]}${c.lan > 1 ? ` ${c.lan} đòn` : ""}, sức ${pt(c.he * L)}${c.lan > 1 ? " mỗi đòn" : ""}`);
    if (h.hoi) r.push(`Hồi ${pt(h.hoi * L)} máu cho ${MUC[c.muc]}`);
    if (h.song) r.push(`cứu người ngã dậy với ${pt(h.song)} máu`);
    if (h.giai) r.push("xoá trạng thái xấu");
    if (h.minh)
      r.push(`${c.muc === "caTa" ? "cả đội" : "bản thân"}: ${h.minh.map(([t, n]) => `${D.TT[t].ten.toLowerCase()} ${n} hiệp`).join(", ")}`);
    if (h.khien) r.push(`lá chắn ${pt(h.khien * L)} máu`);
    if (h.khienCa) r.push(`cả đội có lá chắn ${pt(h.khienCa)}`);
    for (const [t, p, n] of h.tt || []) r.push(`${p}% gây ${D.TT[t].ten.toLowerCase()} ${n} hiệp`);
    if (h.chi) r.push(`chí mạng +${h.chi}%`);
    if (h.xuyen) r.push(`bỏ qua ${pt(h.xuyen)} thủ`);
    if (h.ket) r.push(`đau thêm ${pt(h.ket)} khi địch yếu máu`);
    if (h.hut) r.push(`hút ${pt(h.hut)} máu`);
    if (h.hy) r.push(`mất ${pt(h.hy)} máu của mình`);
    if (h.hoiMinh) r.push(`tự hồi ${pt(h.hoiMinh)} máu`);
    if (h.no && k !== "thuong") r.push(`nộ +${h.no}`);
    if (h.goi) r.push(`gọi thêm ${h.goi} lính`);
    const s = r.join(", ");
    return s ? s[0].toUpperCase() + s.slice(1) + "." : "";
  }
  return { tao, mac, chupThan, vo, moTa, anhNv, anhU, MAUHE };
})();
