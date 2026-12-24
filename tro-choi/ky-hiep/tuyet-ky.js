// Bắc Nam Truyền Kỳ: màn diễn riêng của từng tuyệt kỹ. Chỉ vẽ, không tính sát thương. Đồ nghề ở ../man-dien.js.
window.KHTuyet = (() => {
  const T = window.Pho3D,
    { H, V3, ng, em, LEN, nam } = ManDien;
  // Bàn tay úp: lòng bàn tay và năm ngón, ngón chỉ về phía xa máy quay.
  const banTay = () => {
    const s = new T.Shape(),
      ngon = [
        [-0.62, 0.55, 0.92],
        [-0.22, 0.62, 1.16],
        [0.2, 0.62, 1.1],
        [0.58, 0.5, 0.84],
      ];
    s.moveTo(-0.5, -0.8);
    s.lineTo(-0.82, 0.4);
    for (const [x, y, dai] of ngon) {
      s.lineTo(x - 0.17, y);
      s.lineTo(x - 0.15, y + dai);
      s.quadraticCurveTo(x, y + dai + 0.2, x + 0.15, y + dai);
      s.lineTo(x + 0.17, y);
    }
    s.lineTo(0.8, 0.1);
    s.lineTo(1.3, 0.5);
    s.quadraticCurveTo(1.5, 0.42, 1.36, 0.22);
    s.lineTo(0.72, -0.5);
    s.lineTo(0.5, -0.8);
    s.closePath();
    return nam(
      new T.ExtrudeGeometry(s, {
        depth: 0.22,
        bevelEnabled: true,
        bevelSize: 0.08,
        bevelThickness: 0.08,
        bevelSegments: 2,
        curveSegments: 5,
      }),
    );
  };
  // Vòng bát quái: tám quẻ quanh hình thái cực.
  let anhBatQuai = null;
  const batQuai = () => {
    if (anhBatQuai) return anhBatQuai;
    const c = document.createElement("canvas"),
      g = c.getContext("2d");
    c.width = c.height = 512;
    g.translate(256, 256);
    g.strokeStyle = g.fillStyle = "#fff";
    g.lineWidth = 8;
    for (const r of [248, 142, 96]) {
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.stroke();
    }
    [7, 3, 5, 1, 6, 2, 4, 0].forEach((q, i) => {
      g.save();
      g.rotate((i * Math.PI) / 4);
      for (let j = 0; j < 3; j++) {
        const y = -170 - j * 24;
        if ((q >> j) & 1) g.fillRect(-46, y, 92, 14);
        else {
          g.fillRect(-46, y, 38, 14);
          g.fillRect(8, y, 38, 14);
        }
      }
      g.restore();
    });
    g.beginPath();
    g.arc(0, 0, 92, -Math.PI / 2, Math.PI / 2);
    g.arc(0, 46, 46, Math.PI / 2, -Math.PI / 2, true);
    g.arc(0, -46, 46, Math.PI / 2, -Math.PI / 2);
    g.fill();
    return (anhBatQuai = new T.CanvasTexture(c));
  };
  const NHIP = {
    // Vạn Kiếm Quy Tông: kiếm bay lên xoè quạt sau lưng rồi trút xuống
    async kiemX({ v, a, ds, n }) {
      const kiem = Array.from({ length: n(22) }, () => v.kiem(0xffc860, 0xdfe8f5)),
        bat = kiem.map((k, i) => {
          const g = Math.PI * (0.08 + 0.84 * (i / (kiem.length - 1))),
            r = i % 2 ? 2.5 : 1.8;
          return V3(a.x + Math.cos(g) * r, 0.7 + Math.sin(g) * r, a.z - 0.4);
        });
      await v.tung((k) => {
        kiem.forEach((o, i) => {
          const t = em(Math.min(1, k * 1.5));
          o.position.set(a.x + (bat[i].x - a.x) * t, 0.2 + (bat[i].y - 0.2) * t, bat[i].z);
          o.rotation.z = (a.x - bat[i].x) * 0.35 * t;
          o.scale.setScalar(0.3 + t * 0.8);
        });
      }, 0.55);
      await v.mua(kiem, bat, ds, 0.55);
    },
    // Như Lai Thần Chưởng: bàn tay vàng khổng lồ giáng xuống
    async tangX({ v, tam, ds }) {
      const co = Math.max(1.5, v.rong(ds) * 0.75),
        tay = v.dac(v.rieng(banTay()), 0xffc02e),
        bong = v.ve(H.dia, 0xffd45a, 0.3);
      bong.position.set(tam.x, 0.05, tam.z);
      await v.tung((k) => {
        const t = k < 0.55 ? 0 : ((k - 0.55) / 0.45) ** 2;
        tay.position.set(tam.x, 5.4 - em(Math.min(1, k * 2)) * 2 - t * 3.1, tam.z + 0.3);
        tay.scale.setScalar(co * em(Math.min(1, k * 2.4)));
        bong.scale.setScalar(co * (0.4 + k));
      }, 0.85);
      v.dap(tam, 0xffc93c, co * 2.2);
      v.nut(tam, 0xffb020, co * 2);
      v.tan(tay, 0.45);
      v.tan(bong, 0.2);
      await v.nghi(0.12);
    },
    // Cửu Thiên Huyền Lôi: trận bát quái xoay dưới chân, chín tia sét
    async daoX({ v, tam, ds }) {
      const co = Math.max(2.4, v.rong(ds) + 0.6),
        tran = v.ve(H.dia, 0x6f8dff, 0, { map: batQuai() });
      tran.position.set(tam.x, 0.07, tam.z);
      v.tung((k) => {
        tran.rotation.y = k * 2.4;
        tran.scale.setScalar(co * em(Math.min(1, k * 4)));
        tran.material.opacity = Math.min(1, k * 5, (1 - k) * 4);
      }, 1.5);
      await v.nghi(0.35);
      for (let i = 0; i < 9; i++) {
        const o = i % 2 ? V3(tam.x + ng(co * 0.8), 0.1, tam.z + ng(co * 0.8)) : ds[(i / 2) % ds.length];
        v.set(o, i % 2 ? 0x8fa4ff : 0xffffff);
        await v.nghi(0.085);
      }
    },
    // Vạn Vật Sinh Sôi: hoa sen nở dưới chân từng người
    async yX({ v, ds }) {
      const hoa = ds.map((o) => {
        const g = new T.Group();
        for (let i = 0; i < 16; i++) {
          const c = v.ve(H.canhSen, i < 8 ? 0xf27ab4 : 0xffc6de, 0.92, { blending: T.NormalBlending }, g),
            x = new T.Group();
          x.rotation.y = (i / 8) * 6.28 + (i < 8 ? 0 : 0.39);
          x.add(c);
          g.add(x);
          c.userData.nga = i < 8 ? 1.25 : 0.8;
        }
        g.position.set(o.x, 0.06, o.z);
        v.g.add(g);
        const cot = v.ve(H.cot, 0x9dffb0, 0);
        cot.position.set(o.x, 0, o.z);
        return { g, cot, o };
      });
      await v.tung((k) => {
        const t = em(Math.min(1, k * 1.8));
        for (const { g, cot, o } of hoa) {
          g.scale.setScalar(0.95 * t);
          g.rotation.y = k * 1.2;
          for (const x of g.children) x.children[0].rotation.x = x.children[0].userData.nga * t;
          cot.scale.set(0.55, 2.6 * t, 0.55);
          cot.material.opacity = 0.13 * Math.sin(k * 3.14);
          if (Math.random() < 0.35)
            v.sd.no(V3(o.x + ng(0.6), 0.3, o.z + ng(0.6)), { mau: [0xffc2de, 0xb6ffc2], n: 1, toc: 0.5, co: 0.35, song: 0.9, roi: -2 });
        }
      }, 0.95);
      for (const { g } of hoa) for (const x of g.children) v.tan(x.children[0], 0.4);
    },
    // Thập Diện Mai Phục: người biến mất, mười đường chém từ mười phía
    async thichX({ v, x, ds }) {
      const o = ds[0];
      v.sd.no(V3(x.goc.x, 0.8, x.goc.z), { mau: [0x6a45c9, 0x2a1840], n: 22, toc: 2, co: 0.7, sang: false });
      x.m.g.visible = false;
      try {
        for (let i = 0; i < 10; i++) {
          const g = i * 2.51,
            d = V3(Math.cos(g), 0.35 * Math.sin(i * 1.7), Math.sin(g)),
            t0 = o.clone().addScaledVector(d, -2.6),
            vet = v.ve(H.vet, i & 1 ? 0xff7ae0 : 0xc9a4ff, 1, { depthTest: false });
          vet.renderOrder = 6;
          vet.position.copy(o);
          vet.quaternion.copy(v.sd.cam.quaternion);
          vet.rotateZ(g);
          vet.scale.set(0.1, 2.4, 1);
          v.tung((k) => {
            vet.scale.x = 0.2 + em(k) * 2.7;
            vet.material.opacity = 1 - k * k;
          }, 0.32).then(() => v.bo(vet));
          v.sd.no(t0.lerp(o, 0.6), { mau: [0x7a4dff, 0xff6adf], n: 4, toc: 1.5, co: 0.35, song: 0.3 });
          if (i % 3 === 0) Nhac.phat("trung");
          await v.nghi(0.075);
        }
      } finally {
        x.m.g.visible = true;
      }
      v.sd.chem(o, 0xc9a4ff, 1.9, 4);
      v.dap(o, 0x8a5aff, 2.4);
    },
    // Phán Quyết: thanh gươm ánh sáng cắm giữa trận địch
    async hiepX({ v, tam, ds }) {
      const co = 3.6,
        guom = v.kiem(0xffc040, 0xffe9b0),
        r = v.rong(ds) + 0.8,
        cot = v.ve(H.cot, 0xfff2b0, 0);
      guom.rotation.x = Math.PI;
      cot.position.set(tam.x, 0, tam.z);
      await v.tung((k) => {
        const t = k < 0.5 ? 0 : ((k - 0.5) * 2) ** 3;
        guom.scale.setScalar(co * em(Math.min(1, k * 2.5)));
        guom.position.set(tam.x, 8 - t * 4.7, tam.z);
        cot.scale.set(0.5 + k, 9, 0.5 + k);
        cot.material.opacity = 0.12 * k;
      }, 0.75);
      v.dap(tam, 0xfff2a8, r * 1.6);
      v.nut(tam, 0xffe27a, r * 1.5);
      v.tung((k) => {
        cot.scale.set(1.5 + k * r, 9, 1.5 + k * r);
        cot.material.opacity = 0.2 * (1 - k);
      }, 0.5).then(() => v.bo(cot));
      for (const c of guom.children) v.tan(c, 0.8);
      await v.nghi(0.12);
    },
    // Tận Thế: thiên thạch rơi chéo, đất nứt lửa
    async phapX({ v, a, tam, ds }) {
      const co = Math.max(1.2, v.rong(ds) * 0.5),
        g = new T.Group(),
        ben = Math.sign(a.x - tam.x) || 1,
        tu = V3(tam.x + ben * 6, 11, tam.z - 4);
      v.g.add(g);
      v.dac(H.da, 0x7a3a20, g, 0x8a2606);
      v.ve(H.bongTron, 0xff5a10, 0.22, {}, g).scale.setScalar(1.18);
      v.ve(H.bongTron, 0xff8a1f, 0.1, {}, g).scale.setScalar(1.42);
      g.scale.setScalar(co);
      await v.tung((k) => {
        const t = k * k;
        g.position.lerpVectors(tu, tam, t);
        g.rotation.set(k * 5, k * 3, 0);
        v.sd.no(g.position, { mau: [0xff5a1f, 0xffd23f, 0x4a2a22], n: 5, toc: 1.4, co: co * 0.9, song: 0.5, roi: -1 });
      }, 0.85);
      v.bo(g);
      v.dap(tam, 0xff6a1f, co * 3.4);
      v.nut(tam, 0xff5a1a, co * 3);
      v.sd.no(tam, { mau: [0xff5a1f, 0xffd23f, 0x6a3a2a], n: 46, toc: 6, co: 0.95, song: 0.8, len: 1.6 });
      await v.nghi(0.12);
    },
    // Vũ Điệu Mũi Tên: cả bó tên vút lên trời rồi đổ xuống
    async cungX({ v, a, ds, n }) {
      const ten = Array.from({ length: n(30) }, () => v.ten(0xc8ff8a)),
        bat = ten.map((_, i) =>
          V3(a.x + Math.cos(i * 2.4) * (0.4 + i * 0.05), 3.4 + (i % 5) * 0.28, a.z + Math.sin(i * 2.4) * (0.4 + i * 0.05)),
        );
      await v.tung((k) => {
        ten.forEach((o, i) => {
          const t = em(Math.max(0, Math.min(1, k * 1.7 - (i / ten.length) * 0.7))),
            g = i * 2.4 + t * 5,
            r = (0.3 + i * 0.05) * t;
          o.visible = t > 0.02;
          o.position.set(a.x + Math.cos(g) * r, 0.6 + (bat[i].y - 0.6) * t, a.z + Math.sin(g) * r);
        });
      }, 0.6);
      ten.forEach((o, i) => bat[i].copy(o.position));
      await v.mua(ten, bat, ds, 0.6);
    },
    // Cuồng Phong Tử Chiến: lốc đỏ cuốn theo ba lưỡi rìu
    async cuongX({ v, tam, ds }) {
      const r = Math.max(1.3, v.rong(ds) * 0.7),
        loc = Array.from({ length: 11 }, (_, i) => v.ve(H.loc, i % 3 ? 0xff5a3c : 0xffd0a0, 0.75)),
        riu = Array.from({ length: 3 }, () => {
          const g = new T.Group();
          v.g.add(g);
          v.dac(H.canDai, 0x8a5a34, g, 0x3a1c08);
          for (const b of [1, -1]) {
            const l = v.dac(H.riu, 0xe8edf2, g, 0x803020);
            l.position.set(b * 0.02, 0.45, 0);
            l.rotation.y = b > 0 ? 0 : Math.PI;
          }
          return g;
        });
      await v.tung((k) => {
        const lon = Math.min(1, k * 4, (1 - k) * 4);
        loc.forEach((o, i) => {
          const c = i / 10;
          o.position.set(tam.x + Math.sin(k * 14 + i * 0.5) * 0.16, 0.12 + c * 4.2, tam.z + Math.cos(k * 14 + i * 0.5) * 0.16);
          o.rotation.y = -k * 26 + i * 0.7;
          o.scale.setScalar(r * (0.3 + c * 0.95) * Math.max(0.01, lon));
          o.material.opacity = 0.75 * lon;
        });
        riu.forEach((o, i) => {
          const g = -k * 20 + i * 2.09;
          o.position.set(tam.x + Math.cos(g) * r * 1.05, 1 + i * 0.5, tam.z + Math.sin(g) * r * 1.05);
          o.rotation.set(0, -g, k * 34);
          o.scale.setScalar(1.1 * Math.max(0.01, lon));
        });
        v.sd.no(V3(tam.x + ng(r), 0.1, tam.z + ng(r)), {
          mau: [0xd8b48a, 0xff7a5a],
          n: 1,
          toc: 2,
          co: 0.6,
          song: 0.5,
          len: 2,
          sang: false,
        });
      }, 1.05);
      v.dap(tam, 0xff5a3c, r * 1.9);
    },
    // Long Đảm Phá Trận: rồng ánh sáng lượn xuyên trận địch
    async giaoX({ v, a, tam, ds, n }) {
      const so = n(34),
        r = Math.max(1, v.rong(ds) * 0.75),
        b = Math.sign(tam.x - a.x) || 1,
        duong = new T.CatmullRomCurve3([
          V3(a.x, 0.6, a.z),
          V3(a.x + b * 0.6, 3.2, a.z - 0.8),
          V3(tam.x - b * r, 1.6, tam.z - r),
          V3(tam.x + b * r * 0.7, 0.9, tam.z - r * 0.3),
          V3(tam.x + b * r * 0.5, 1, tam.z + r),
          V3(tam.x - b * r, 1.1, tam.z + r * 0.5),
          V3(tam.x, 1.6, tam.z - r * 0.4),
          V3(tam.x + b * r, 5, tam.z - r),
          V3(tam.x + b * 3, 10, tam.z - 3),
        ]),
        dau = new T.Group(),
        than = Array.from({ length: so }, (_, i) => v.dac(H.da, i % 2 ? 0xffb03a : 0xff7a2a, null, 0xa04008)),
        huong = V3(0, 0, 0);
      v.g.add(dau);
      v.dac(H.cau, 0xffc04a, dau, 0xb05008).scale.set(0.3, 0.42, 0.28);
      v.dac(H.sung, 0xffd98a, dau, 0xb07020).scale.set(1.3, 0.75, 1.1);
      than.forEach((o, i) => {
        if (i % 2) return;
        const vay = v.dac(H.sung, 0xd8281e, o, 0x801008); // vây lưng
        vay.position.y = 0.6;
        vay.scale.set(2.2, 1.5, 2.2);
      });
      for (const s of [1, -1]) {
        const rau = v.dac(H.sung, 0xfff2cf, dau, 0x907040);
        rau.position.set(s * 0.2, 0.3, 0);
        rau.rotation.z = -s * 2.1;
        rau.scale.set(0.22, 1, 0.22);
        const bom = v.dac(H.sung, 0xd8281e, dau, 0x801008);
        bom.position.set(s * 0.18, -0.2, 0);
        bom.rotation.z = -s * 2.4;
        bom.scale.set(1.3, 0.8, 0.8);
        const o = v.dac(H.sung, 0xfff2cf, dau, 0x907040),
          mat = v.ve(H.cau, 0xffffff, 1, {}, dau);
        o.position.set(s * 0.16, -0.1, 0.16);
        o.rotation.set(-2.5, 0, s * 0.35);
        o.scale.set(0.5, 0.75, 0.5);
        mat.position.set(s * 0.17, 0.18, 0.2);
        mat.scale.setScalar(0.07);
      }
      const dat = (o, t) => {
        o.visible = t > 0 && t < 1;
        if (o.visible) duong.getPoint(t, o.position);
      };
      await v.tung((k) => {
        const t = k * 1.28;
        dat(dau, t);
        if (dau.visible) dau.quaternion.setFromUnitVectors(LEN, duong.getTangent(t, huong));
        than.forEach((o, i) => {
          dat(o, t - 0.012 - i * 0.0085);
          o.scale.setScalar(0.34 * (1 - i / so) ** 0.7 + 0.05);
        });
        if (dau.visible) v.sd.no(dau.position, { mau: [0xff8a3f, 0xffe28a], n: 2, toc: 0.8, co: 0.6, song: 0.4, roi: 0 });
      }, 1.25);
      v.dap(tam, 0xff9a3f, r * 1.8);
    },
    // Thiên Âm Bát Khúc: bảy dây đàn căng ngang trời, mỗi lần gảy một vòng sóng âm quét qua trận địch
    async tienX({ v, a, tam, ds }) {
      const r = v.rong(ds) + 1,
        MAU = [0xffd75a, 0xff9ad0, 0x9fe8ff],
        day = Array.from({ length: 7 }, (_, i) => {
          const o = v.ve(H.ten, i % 2 ? 0xffffff : 0xffe28a, 0.9);
          o.rotation.z = Math.PI / 2;
          return o;
        }),
        giua = V3((a.x + tam.x) / 2, 0, (a.z + tam.z) / 2),
        dai = Math.abs(a.x - tam.x) + r * 2;
      await v.tung((k) => {
        const t = em(k);
        day.forEach((o, i) => {
          o.position.set(giua.x, 1.1 + i * 0.32 * t, giua.z - 0.6 - i * 0.12);
          o.scale.set(0.7, Math.max(0.01, dai * t), 0.7);
        });
      }, 0.35);
      for (let i = 0; i < 6; i++) {
        const o = day[(i * 3) % 7],
          y = o.position.y,
          m = MAU[i % 3],
          vong = v.ve(H.vong, m, 0.95);
        v.tung((k) => (o.position.y = y + Math.sin(k * 38) * 0.14 * (1 - k)), 0.4);
        v.tung((k) => {
          vong.position.set(a.x + (tam.x - a.x) * em(k), 0.25 + Math.sin(k * 3.14) * 0.7, a.z + (tam.z - a.z) * em(k));
          vong.scale.setScalar(0.4 + r * 1.2 * k);
          vong.material.opacity = 0.95 * (1 - k * k);
        }, 0.5).then(() => v.bo(vong));
        v.sd.no(V3(a.x, 1, a.z), { mau: [m, 0xffffff], n: 5, toc: 2.4, co: 0.4, song: 0.6, roi: -1 });
        Nhac.phat("tien", [0.6, 0.75, 0.9, 0.8, 1, 1.2][i]);
        await v.nghi(0.12);
      }
      v.dap(tam, 0xffd75a, r * 1.7);
      for (const o of day) v.tan(o, 0.35);
      await v.nghi(0.1);
    },
    // Vạn Độc Triều Dâng: bong bóng độc phồng lên khắp sàn rồi vỡ
    async vanDoc({ v, tam, ds, n }) {
      const r = v.rong(ds) + 1.2,
        ao = v.ve(H.dia, 0x7a3fc0, 0, { blending: T.NormalBlending }),
        bong = Array.from({ length: n(18) }, (_, i) => {
          const o = v.ve(H.cau, i % 2 ? 0x9a3ff0 : 0x8fd03a, 0.62, { blending: T.NormalBlending }),
            g = i * 2.4,
            k = Math.sqrt((i + 1) / 18) * r;
          o.position.set(tam.x + Math.cos(g) * k, 0, tam.z + Math.sin(g) * k);
          return o;
        });
      ao.position.set(tam.x, 0.05, tam.z);
      await v.tung((k) => {
        ao.scale.setScalar(r * 1.2 * em(k));
        ao.material.opacity = 0.55 * Math.min(1, k * 3);
        bong.forEach((o, i) => {
          const t = Math.max(0, Math.min(1, k * 1.8 - (i / bong.length) * 0.8));
          o.scale.setScalar(0.01 + 0.42 * em(t));
          o.position.y = t * 1.2;
        });
      }, 0.85);
      for (const o of bong) {
        v.sd.no(o.position, { mau: [0xb35cff, 0xd6ff5a], n: 3, toc: 2.4, co: 0.4, song: 0.4 });
        v.bo(o);
      }
      v.dap(tam, 0xa04aff, r * 1.6);
      v.tan(ao, 0.6);
    },
    // Tuyết Táng: gai băng trồi lên thành rừng
    async vanBang({ v, tam, ds, n }) {
      const r = v.rong(ds) + 1.1,
        gai = Array.from({ length: n(22) }, (_, i) => {
          const o = v.dac(H.sung, i % 3 ? 0xbfeaff : 0xffffff, null, 0x3a8fd0),
            g = i * 2.4,
            k = Math.sqrt((i + 0.5) / 22) * r;
          o.position.set(tam.x + Math.cos(g) * k, 0, tam.z + Math.sin(g) * k);
          o.rotation.set(ng(0.35), 0, ng(0.35));
          o.userData.c = 1 + Math.random() * 1.3;
          return o;
        });
      await v.tung((k) => {
        gai.forEach((o, i) => {
          const t = em(Math.max(0, Math.min(1, k * 2.2 - (i / gai.length) * 1.2)));
          o.scale.set(1.5, 0.01 + o.userData.c * 1.5 * t, 1.5);
        });
        v.sd.no(V3(tam.x + ng(r), 2.6, tam.z + ng(r)), { mau: [0xffffff, 0xbfeaff], n: 1, toc: 0.8, co: 0.35, song: 0.7 });
      }, 0.8);
      v.dap(tam, 0x9fe8ff, r * 1.6);
      for (const o of gai) v.tan(o, 0.5);
    },
    // Phần Thiên Hoả Hải: cột lửa cuộn thành vòng, khép lại giữa trận
    async vanLua({ v, tam, ds, n }) {
      const r = v.rong(ds) + 1.5,
        cot = Array.from({ length: n(9) }, (_, i) => v.ve(H.cot, i % 2 ? 0xff4a10 : 0xff8a1f, 0.26));
      v.nut(tam, 0xff6a1a, r * 1.4, 1.3);
      await v.tung((k) => {
        cot.forEach((o, i) => {
          const g = (i / cot.length) * 6.283 + k * 5,
            q = r * (1.25 - k * 0.95);
          o.position.set(tam.x + Math.cos(g) * q, 0, tam.z + Math.sin(g) * q);
          o.scale.set(0.34, 0.01 + 3.2 * Math.min(1, k * 3), 0.34);
          v.sd.no(V3(o.position.x, 0.3 + Math.random() * 2, o.position.z), {
            mau: [0xff5a1f, 0xffd23f],
            n: 1,
            toc: 1.2,
            co: 0.7,
            song: 0.4,
            roi: -2,
          });
        });
      }, 0.95);
      v.dap(tam, 0xff6a1f, r * 1.9);
      v.sd.no(tam, { mau: [0xff5a1f, 0xffd23f, 0x6a3a2a], n: 36, toc: 6, co: 0.9, song: 0.7, len: 1.6 });
      for (const o of cot) v.tan(o, 0.3);
    },
    // Nhiếp Hồn Đại Pháp: hồn phách bị kéo khỏi thân, xoáy về phía trùm
    async vanHon({ v, a, ds, n }) {
      const hon = ds.flatMap((o) =>
        Array.from({ length: n(5) }, (_, i) => ({
          o,
          i,
          m: v.ve(H.cau, i % 2 ? 0x8a4aff : 0xe04ac0, 0.9, { blending: T.NormalBlending }),
        })),
      );
      await v.tung((k) => {
        for (const { o, i, m } of hon) {
          const t = Math.max(0, k * 1.5 - i * 0.1),
            q = Math.min(1, t) ** 2,
            g = t * 9 + i * 1.3;
          m.position.set(
            o.x + (a.x - o.x) * q + Math.cos(g) * 0.45 * (1 - q),
            0.6 + t * 0.9 * (1 - q) + q * 0.7,
            o.z + (a.z - o.z) * q + Math.sin(g) * 0.45 * (1 - q),
          );
          m.scale.setScalar(0.2 * (1 - q * 0.5));
        }
      }, 1.05);
      for (const { m } of hon) v.bo(m);
      v.dap(a, 0x8a5aff, 2.2);
      for (const o of ds) v.sd.no(o, { mau: [0x7a4dff, 0xff6adf], n: 7, toc: 2.6, co: 0.5, song: 0.4 });
    },
    // Thiên Lôi Liên Kích: mười tia sét đuổi theo từng người
    async vanLoi({ v, ds }) {
      for (let i = 0; i < 10; i++) {
        const o = ds[i % ds.length];
        v.set(V3(o.x + ng(0.2), 0.1, o.z + ng(0.2)), i % 3 ? 0xffe14a : 0xffffff);
        await v.nghi(0.08);
      }
    },
    // Nhất Đao Lưỡng Đoạn: một vệt chém dài xẻ ngang cả hàng
    async vanTram({ v, x, tam, ds }) {
      const r = v.rong(ds) + 1.6,
        vet = v.ve(H.vet, 0xff5a5a, 1, { depthTest: false }),
        sang = v.ve(H.vet, 0xffffff, 1, { depthTest: false });
      v.sd.no(V3(x.goc.x, 0.9, x.goc.z), { mau: [0xff5a5a, 0xffffff], n: 20, toc: 3, co: 0.5 });
      await v.nghi(0.3);
      for (const [o, cao] of [
        [vet, 7],
        [sang, 3],
      ]) {
        o.renderOrder = 6;
        o.position.copy(tam);
        o.quaternion.copy(v.sd.cam.quaternion);
        o.rotateZ(1.15);
        o.scale.set(0.1, cao, 1);
      }
      await v.tung((k) => {
        vet.scale.x = 0.2 + em(k) * r * 1.5;
        sang.scale.x = 0.2 + em(k) * r * 1.7;
      }, 0.16);
      v.dap(tam, 0xff4a4a, r * 1.4);
      v.tan(vet, 0.45);
      v.tan(sang, 0.3);
    },
    // Thiên Địa Chấn: đất nứt, đá trồi lên khắp nơi
    async vanCong({ v, tam, ds, n }) {
      const r = v.rong(ds) + 1.2;
      v.nut(tam, 0xc079ff, r * 1.5, 1.4);
      const da = Array.from({ length: n(14) }, () => {
        const o = v.dac(H.da, 0x5d5068, null, 0x2a1248),
          g = ng(3.14),
          k = Math.sqrt(Math.random()) * r;
        o.position.set(tam.x + Math.cos(g) * k, -1, tam.z + Math.sin(g) * k);
        o.userData.c = 0.3 + Math.random() * 0.4;
        o.rotation.set(ng(1), ng(3), ng(1));
        return o;
      });
      v.sd.rung(0.5);
      await v.tung((k) => {
        da.forEach((o, i) => {
          const t = Math.max(0, Math.min(1, k * 2 - i / da.length));
          o.scale.set(o.userData.c * 0.7, o.userData.c * 2.2 * em(t) + 0.01, o.userData.c * 0.7);
          o.position.y = 0;
        });
      }, 0.6);
      v.dap(tam, 0x9a5aff, r * 1.6);
      v.tung((k) => da.forEach((o) => (o.position.y = -k * 2)), 0.5).then(() => da.forEach(v.bo));
    },
  };

  return { tao: (sd) => ManDien.tao(sd, NHIP), NHIP };
})();
