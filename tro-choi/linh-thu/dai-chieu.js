// Linh Thú: màn diễn riêng của chiêu mạnh nhất mỗi hệ. Chỉ vẽ, không tính sát thương. Đồ nghề ở ../man-dien.js.
window.LTDai = (() => {
  const T = window.Pho3D,
    { H, V3, ng, em, hinhPhang } = ManDien,
    vanh = new T.TorusGeometry(1, 0.06, 6, 40),
    dom = new T.DodecahedronGeometry(1),
    ong = new T.CylinderGeometry(1, 1, 1, 18, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), // dài theo trục z
    canhHoa = hinhPhang([
      [0, 0],
      [0.12, 0.16],
      [0.09, 0.34],
      [0, 0.28],
      [-0.09, 0.34],
      [-0.12, 0.16],
    ]),
    saoDam = hinhPhang(
      Array.from({ length: 18 }, (_, i) => [Math.cos(i * 0.349) * (i & 1 ? 0.45 : 1), Math.sin(i * 0.349) * (i & 1 ? 0.45 : 1)]),
    ),
    kep = (x) => Math.max(0, Math.min(1, x));
  const NHIP = {
    // Siêu Thanh: các vòng âm thanh nở to dần, dồn dập xô tới
    async sieuam({ v, a, tam, n }) {
      const huong = tam.clone().sub(a),
        ds = Array.from({ length: n(12) }, (_, i) => {
          const o = v.ve(vanh, i % 3 ? 0xffffff : 0xffd98a, 0);
          o.quaternion.setFromUnitVectors(V3(0, 0, 1), huong.clone().normalize());
          return o;
        });
      await v.tung((k) => {
        ds.forEach((o, i) => {
          const t = kep(k * 1.8 - (i / ds.length) * 0.8);
          o.position.copy(a).addScaledVector(huong, t);
          o.scale.setScalar(0.25 + t * 1.5);
          o.material.opacity = Math.sin(t * Math.PI) * 0.9;
        });
        v.sd.rung(0.14 * k);
      }, 0.95);
      v.dap(tam, 0xffe9c0, 3);
    },
    // Bão Lửa: vòng cột lửa khép dần vào giữa rồi phụt lên
    async baolua({ v, tam, n }) {
      const cot = Array.from({ length: n(10) }, (_, i) => {
        const g = new T.Group();
        v.g.add(g);
        [
          [0xe8401c, 0.42, 1.5],
          [0xff9d2e, 0.3, 1.15],
          [0xffe98a, 0.17, 0.75],
        ].forEach(([c, r, h], j) => {
          const o = v.ve(H.sung, c, 0.8, { blending: T.NormalBlending }, g);
          o.scale.set(r / 0.16, h / 0.9, r / 0.16);
          o.renderOrder = 1 + j; // lõi vàng vẽ sau cùng để không bị vỏ đỏ che
        });
        g.userData.i = i;
        return g;
      });
      await v.tung((k) => {
        const r = 2.3 - em(kep(k * 1.4 - 0.2)) * 1.9;
        cot.forEach((g, i) => {
          const q = (i / cot.length) * 6.283 + k * 5;
          g.position.set(tam.x + Math.cos(q) * r, 0, tam.z + Math.sin(q) * r);
          const c = Math.min(1, k * 4) * (0.8 + Math.sin(k * 40 + i * 2) * 0.2) * (1 + kep(k * 3 - 2) * 1.6);
          g.scale.set(1, Math.max(0.01, c), 1);
        });
        v.sd.no(V3(tam.x + ng(r), 0.4, tam.z + ng(r)), { mau: [0xff5a1f, 0xffd23f], n: 2, toc: 1.5, co: 0.5, song: 0.6, roi: -3 });
      }, 1.15);
      v.dap(tam, 0xff6a1f, 3.2);
      for (const g of cot) for (const c of g.children) v.tan(c, 0.35);
    },
    // Thuỷ Pháo: luồng nước lớn phun thẳng, có vòng xoáy chạy dọc
    async thuyphao({ v, a, tam, n }) {
      const huong = tam.clone().sub(a),
        dai = huong.length(),
        g = new T.Group();
      v.g.add(g);
      g.position.copy(a);
      g.quaternion.setFromUnitVectors(V3(0, 0, 1), huong.normalize());
      const voi = [
          v.ve(ong, 0x1f7fe8, 0.75, { blending: T.NormalBlending }, g),
          v.ve(ong, 0x8fdcff, 0.65, { blending: T.NormalBlending }, g),
          v.ve(ong, 0xffffff, 0.8, {}, g),
        ],
        xoay = Array.from({ length: n(9) }, () => v.ve(vanh, 0xd8f4ff, 0.8, { blending: T.NormalBlending }, g));
      await v.tung((k) => {
        const t = em(kep(k * 3)),
          day = Math.min(1, k * 5, (1 - k) * 6) * (1 + Math.sin(k * 60) * 0.08);
        voi.forEach((o, i) => o.scale.set([0.62, 0.44, 0.2][i] * day, [0.62, 0.44, 0.2][i] * day, dai * t));
        xoay.forEach((o, i) => {
          const u = (i / xoay.length + k * 3) % 1;
          o.position.z = u * dai * t;
          o.scale.setScalar(0.72 * day);
        });
        if (t > 0.9) {
          v.sd.no(tam, { mau: [0x3aa8ff, 0xe8f8ff], n: 3, toc: 4, co: 0.5, song: 0.5, len: 1.6 });
          v.sd.rung(0.12);
        }
      }, 1.1);
      v.dap(tam, 0x3aa8ff, 3);
    },
    // Bão Hoa: cánh hoa cuộn thành kén quanh địch rồi bung ra
    async baohoa({ v, tam, n }) {
      const hoa = Array.from({ length: n(70) }, (_, i) =>
        v.ve(canhHoa, [0xff8fc4, 0xffd0e6, 0xb6f08a][i % 3], 1, { blending: T.NormalBlending }),
      );
      await v.tung((k) => {
        const bung = kep(k * 4 - 3);
        hoa.forEach((o, i) => {
          const y = (i + 0.5) / hoa.length,
            q = i * 2.4 + k * (10 + (i % 4)),
            r = Math.sin(y * Math.PI) * 1.35 * (0.4 + 0.6 * em(kep(k * 2))) + (1 - em(kep(k * 2.2))) * 3 + em(bung) * 3;
          o.position.set(tam.x + Math.cos(q) * r, 0.1 + y * 2.5, tam.z + Math.sin(q) * r);
          o.rotation.set(i + k * 9, -q, i * 1.7);
          o.material.opacity = 1 - bung * bung;
          o.scale.setScalar(1.3);
        });
      }, 1.35);
      v.dap(tam, 0xff9acb, 2.8);
      v.sd.no(tam, { mau: [0xff8fc4, 0xc8ff9a], n: 30, toc: 4, co: 0.4, song: 0.9, roi: 1 });
    },
    // Lôi Phạt: mây đen tụ trên đầu, sét con dò đường rồi tia lớn giáng xuống
    async loiphat({ v, tam, n }) {
      const may = Array.from({ length: n(14) }, (_, i) => {
        const o = v.dac(dom, i % 3 ? 0x4a4a68 : 0x6a6a90, null, 0x16162a);
        o.userData.d = [
          Math.cos(i * 2.4) * (0.4 + (i % 5) * 0.42),
          ng(0.25),
          Math.sin(i * 2.4) * (0.3 + (i % 5) * 0.3),
          0.5 + (i % 4) * 0.13,
        ];
        return o;
      });
      v.tung((k) => {
        const t = em(kep(k * 4)),
          mo = Math.min(1, (1 - k) * 5);
        may.forEach((o, i) => {
          const [x, y, z, c] = o.userData.d;
          o.position.set(tam.x + x * (2.6 - t * 1.4), 3.9 + y, tam.z + z * (2.6 - t * 1.4));
          o.scale.set(c * t * 1.35 + 0.01, c * t * 0.75 + 0.01, c * t + 0.01);
          o.rotation.y = i + k;
          o.material.opacity = mo;
        });
      }, 1.75);
      await v.nghi(0.45);
      for (let i = 0; i < 4; i++) {
        v.set(V3(tam.x + ng(1.8), 0.1, tam.z + ng(1.4)), 0xffe14a);
        await v.nghi(0.12);
      }
      const tia = v.ve(H.cot, 0xffffff, 1),
        quang = v.ve(H.cot, 0xffd93a, 0.45);
      for (const o of [tia, quang]) o.position.set(tam.x, 0, tam.z);
      v.tung((k) => {
        const r = (1 - k) * (0.8 + Math.sin(k * 50) * 0.2);
        tia.scale.set(0.22 * r, 4, 0.22 * r);
        quang.scale.set(0.6 * r, 4, 0.6 * r);
      }, 0.5).then(() => [tia, quang].forEach(v.bo));
      v.set(tam, 0xffffff);
      v.nut(tam, 0xffe14a, 2.4);
      v.dap(tam, 0xffe14a, 3.4);
    },
    // Bão Tuyết: hàng gai băng trồi lên chạy tới, nhốt địch trong khối băng rồi vỡ
    async baotuyet({ v, a, tam, n }) {
      const so = n(16),
        gai = Array.from({ length: so }, (_, i) => {
          const o = v.dac(H.sung, i & 1 ? 0xa8e8ff : 0xe4faff, null, 0x3a90c0),
            u = 0.18 + (i / so) * 0.72;
          o.position.set(a.x + (tam.x - a.x) * u + ng(0.3), 0, a.z + (tam.z - a.z) * u + ng(0.3));
          o.rotation.set(ng(0.35), ng(3), ng(0.35));
          o.userData.c = 1 + u * 1.1;
          return o;
        }),
        khoi = v.dac(H.da, 0xbdeeff, null, 0x2f86b8);
      khoi.position.set(tam.x, tam.y + 0.1, tam.z);
      khoi.material.opacity = 0.62;
      khoi.scale.setScalar(0.01);
      await v.tung((k) => {
        gai.forEach((o, i) => {
          const t = em(kep((k * 1.7 - (i / so) * 0.9) * 3));
          o.scale.set(1.5 * o.userData.c * t + 0.01, 1.2 * o.userData.c * t + 0.01, 1.5 * o.userData.c * t + 0.01);
        });
        const t = em(kep(k * 3 - 1.7));
        khoi.scale.set(1.15 * t + 0.01, 1.45 * t + 0.01, 1.15 * t + 0.01);
        v.sd.no(V3(tam.x + ng(3), 3.5, tam.z + ng(2)), { mau: [0xffffff, 0xcdf2ff], n: 2, toc: 1.4, co: 0.25, song: 1, roi: 3 });
      }, 1.1);
      await v.nghi(0.16);
      v.bo(khoi);
      v.sd.no(tam, { mau: [0xffffff, 0x9fe8ff], n: 50, toc: 6, co: 0.45, song: 0.7 });
      v.dap(tam, 0x9fe8ff, 3);
      for (const o of gai) v.tan(o, 0.5);
    },
    // Núi Lở: đất nứt, đá tảng rơi chồng lên nhau
    async nuilo({ v, tam, n }) {
      v.nut(tam, 0x5a3a1c, 3, 1.7);
      const da = Array.from({ length: n(16) }, (_, i) => {
        const o = v.dac(H.da, [0x9a7448, 0x7a5a38, 0xb8935e][i % 3], null, 0x2a1c0e),
          q = i * 2.4,
          r = 0.25 + (i % 5) * 0.3;
        o.userData = {
          x: tam.x + Math.cos(q) * r,
          z: tam.z + Math.sin(q) * r,
          y: 0.2 + (1 - r / 1.6) * 0.9,
          c: 0.34 + (i % 4) * 0.1,
          tre: i / 16,
        };
        o.visible = false;
        return o;
      });
      await v.tung((k) => {
        da.forEach((o) => {
          const d = o.userData,
            t = kep((k * 1.6 - d.tre * 0.6) * 1.3) ** 2;
          o.visible = t > 0;
          o.position.set(d.x, 8 - t * (8 - d.y), d.z);
          o.rotation.set(t * 6 + d.tre * 9, t * 4, 0);
          o.scale.setScalar(d.c);
          if (t >= 1 && !d.cham) {
            d.cham = 1;
            v.sd.rung(0.2);
            v.sd.no(o.position, { mau: [0xb98a4e, 0xe8cf9a], n: 5, toc: 2.4, co: 0.5, song: 0.5, sang: false });
            if ((d.tre * 16) % 3 < 1) Nhac.phat("trung");
          }
        });
      }, 1.15);
      v.dap(tam, 0xc89a5a, 3.2);
      for (const o of da) v.tan(o, 0.55);
    },
    // Lốc Trời: vòi rồng trắng nhấc bổng địch lên, xoay rồi thả rơi
    async loctroi({ v, x, tam }) {
      const loc = Array.from({ length: 13 }, (_, i) => v.ve(H.loc, i % 3 ? 0xe8f4ff : 0x9fc8f0, 0.7, { blending: T.NormalBlending })),
        g = x.d.g,
        q0 = g.rotation.y;
      await v.tung((k) => {
        const lon = Math.min(1, k * 4, (1 - k) * 5),
          len = Math.sin(kep(k * 1.12) * Math.PI);
        loc.forEach((o, i) => {
          const c = i / 12;
          o.position.set(tam.x + Math.sin(k * 13 + i * 0.5) * 0.2 * c, 0.08 + c * 4.4, tam.z + Math.cos(k * 13 + i * 0.5) * 0.2 * c);
          o.rotation.y = -k * 28 + i * 0.7;
          o.scale.setScalar(Math.max(0.01, lon * (0.5 + c * 1.5)));
          o.material.opacity = 0.7 * lon;
        });
        g.position.y = len * 1.5;
        g.rotation.y = q0 + k * 6.283 * 2;
        v.sd.no(V3(tam.x + ng(1.4), 0.1, tam.z + ng(1.4)), { mau: [0xffffff, 0xcfe8ff], n: 1, toc: 2, co: 0.4, song: 0.6, len: 2 });
      }, 1.35);
      g.position.y = 0;
      g.rotation.y = q0;
      v.dap(tam, 0xcfe8ff, 3);
    },
    // Bom Độc: quả bom tím ném cầu vồng, nổ thành đám mây độc sủi bọt
    async bomdoc({ v, a, tam, n }) {
      const bom = new T.Group();
      v.g.add(bom);
      v.dac(H.cau, 0x7a2fc0, bom, 0x3a1060);
      for (let i = 0; i < 7; i++) {
        const o = v.dac(H.cau, 0xc8f04a, bom, 0x5a8010);
        o.position.set(Math.cos(i * 2.4) * 0.8, ng(0.6), Math.sin(i * 2.4) * 0.8);
        o.scale.setScalar(0.24);
      }
      await v.tung((k) => {
        bom.position.lerpVectors(a, tam, k);
        bom.position.y += Math.sin(k * Math.PI) * 2.4;
        bom.rotation.set(k * 8, k * 5, 0);
        bom.scale.setScalar(0.2 + em(k) * 0.34);
        v.sd.no(bom.position, { mau: [0xb35cff, 0xd6ff5a], n: 1, toc: 0.6, co: 0.4, song: 0.5, sang: false });
      }, 0.65);
      v.bo(bom);
      v.dap(tam, 0xb35cff, 3.2);
      const may = Array.from({ length: n(16) }, (_, i) => v.dac(H.bongTron, [0x9b46dc, 0x6a2a9c, 0xb8e04a][i % 3]));
      v.tung((k) => {
        may.forEach((o, i) => {
          const q = i * 2.4,
            r = em(k) * (0.3 + (i % 4) * 0.42);
          o.position.set(tam.x + Math.cos(q) * r, 0.3 + (i % 5) * 0.35 * em(k) + k * 0.7, tam.z + Math.sin(q) * r);
          o.scale.setScalar((0.2 + (i % 3) * 0.16) * em(kep(k * 4)) + 0.01);
          o.material.opacity = 0.8 * (1 - k * k);
        });
      }, 1);
      await v.nghi(0.4);
    },
    // Đêm Vĩnh Hằng: cầu bóng tối nuốt trọn địch, những con mắt mở ra rồi tất cả sập vào tâm
    async demvinh({ v, tam }) {
      const cau = v.ve(H.bongTron, 0x0c0620, 0.93, { blending: T.NormalBlending }),
        vien = v.ve(H.bongTron, 0x8a4dff, 0.25),
        mat = Array.from({ length: 9 }, (_, i) => {
          const g = new T.Group();
          v.g.add(g);
          v.ve(H.cau, 0xff5ad0, 1, { blending: T.NormalBlending, depthTest: false }, g).scale.set(0.2, 0.1, 0.02);
          v.ve(H.cau, 0x16082c, 1, { blending: T.NormalBlending, depthTest: false }, g).scale.set(0.045, 0.1, 0.03);
          g.children[0].renderOrder = 7;
          g.children[1].renderOrder = 8;
          g.userData.p = [Math.cos(i * 2.4) * (0.25 + (i % 3) * 0.36), Math.sin(i * 2.4) * (0.25 + (i % 3) * 0.36)];
          return g;
        }),
        phai = V3(0, 0, 0),
        tren = V3(0, 0, 0),
        ra = V3(0, 0, 0);
      await v.tung((k) => {
        const lon = 1.55 * em(kep(k * 2.6)) * (1 - kep(k * 7 - 6)) + 0.01;
        for (const [o, h] of [
          [cau, 1],
          [vien, 1.1 + Math.sin(k * 30) * 0.03],
        ]) {
          o.position.copy(tam);
          o.scale.setScalar(lon * h);
        }
        v.sd.cam.matrixWorld.extractBasis(phai, tren, ra);
        mat.forEach((g, i) => {
          const mo = kep((k - 0.35 - i * 0.03) * 9) * (1 - kep(k * 9 - 7.6));
          g.position.copy(tam).addScaledVector(phai, g.userData.p[0]).addScaledVector(tren, g.userData.p[1]).addScaledVector(ra, 1.4);
          g.quaternion.copy(v.sd.cam.quaternion);
          g.scale.set(1.1, Math.max(0.01, mo * 1.1), 1.1);
        });
      }, 1.45);
      for (const o of [cau, vien, ...mat]) v.bo(o);
      v.sd.no(tam, { mau: [0x7a4dff, 0xff6adf, 0x1a0c38], n: 46, toc: 6, co: 0.6, song: 0.7 });
      v.dap(tam, 0x8a4dff, 3.4);
    },
    // Thiên Thạch: vòng sao mở trên trời, năm tảng đá lửa tím lần lượt lao xuống, tảng cuối to nhất
    async thienthach({ v, a, tam }) {
      const ben = Math.sign(a.x - tam.x) || 1,
        cua = [1, 0.72, 0.45].map((r, i) => {
          const o = v.ve(H.vong, i & 1 ? 0xffffff : 0x9a8aff, 0);
          o.position.set(tam.x + ben * 1.2, 4.6 + i * 0.12, tam.z - 1.2);
          o.userData.r = r * 2.2;
          return o;
        });
      v.tung((k) => {
        cua.forEach((o, i) => {
          o.scale.setScalar(o.userData.r * em(kep(k * 4)) + 0.01);
          o.rotation.set(0.35, k * (i & 1 ? 5 : -5), 0);
          o.material.opacity = Math.min(1, k * 5, (1 - k) * 4);
        });
      }, 1.7);
      await v.nghi(0.3);
      const roi = async (i) => {
        await v.nghi(i * 0.17);
        const lon = i === 4 ? 0.95 : 0.36,
          den = i === 4 ? tam : V3(tam.x + ng(1.7), 0.2, tam.z + ng(1.3)),
          tu = V3(tam.x + ben * 1.2 + ng(0.6), 4.7, tam.z - 1.2),
          da = v.dac(H.da, 0x5a4a9a, null, 0x3a1a80),
          lua = v.ve(H.bongTron, 0xa070ff, 0.35);
        await v.tung(
          (k) => {
            for (const o of [da, lua]) o.position.lerpVectors(tu, den, k * k);
            da.scale.setScalar(lon * em(kep(k * 3)) + 0.01);
            lua.scale.setScalar(lon * 1.3 * em(kep(k * 3)) + 0.01);
            da.rotation.set(k * 6, k * 4, 0);
            v.sd.no(da.position, { mau: [0x8a6aff, 0xff8a3f], n: 2, toc: 0.8, co: lon, song: 0.4, roi: -1 });
          },
          i === 4 ? 0.55 : 0.38,
        );
        v.bo(da);
        v.bo(lua);
        if (i < 4) {
          v.sd.vongNo(den, 0x9a8aff, 1.3);
          v.sd.rung(0.2);
          Nhac.phat("trung");
        }
      };
      await Promise.all([0, 1, 2, 3, 4].map(roi));
      v.nut(tam, 0x9a7aff, 3);
      v.dap(tam, 0x8a6aff, 3.8);
    },
    // Phá Sát: lao tới, tám cú đấm liên hồi rồi cú móc hất tung
    async phasat({ v, x, a, tam }) {
      const g = x.m.g,
        d = x.d.g,
        x0 = g.position.x,
        z0 = g.position.z,
        gan = 0.68;
      await v.tung((k) => {
        const t = em(k);
        g.position.set(x0 + (tam.x - x0) * gan * t, Math.sin(k * 3.14) * 0.35, z0 + (tam.z - z0) * gan * t);
        v.sd.no(V3(g.position.x, 0.2, g.position.z), { mau: [0xffe0b0, 0xff5a3c], n: 1, toc: 0.6, co: 0.5, song: 0.3 });
      }, 0.22);
      for (let i = 0; i < 8; i++) {
        const o = V3(tam.x + ng(0.55), tam.y + ng(0.5), tam.z + 0.3),
          sao = v.ve(saoDam, i & 1 ? 0xffe9b0 : 0xff6a3c, 0.9, { depthTest: false });
        sao.position.copy(o);
        sao.quaternion.copy(v.sd.cam.quaternion);
        sao.rotateZ(i);
        sao.renderOrder = 6;
        v.tung((k) => {
          sao.scale.setScalar(0.15 + em(k) * 0.55);
          sao.material.opacity = 0.9 * (1 - k);
          d.position.x = tam.x + Math.sin(k * 12) * 0.08 * (1 - k);
        }, 0.16).then(() => v.bo(sao));
        v.sd.no(o, { mau: [0xffffff, 0xff8a4a], n: 4, toc: 3.4, co: 0.3, song: 0.25 });
        v.sd.rung(0.12);
        if (i % 2 === 0) Nhac.phat("trung");
        await v.nghi(0.085);
      }
      v.sd.chem(tam, 0xff6a3c, 1.9, 3);
      v.dap(tam, 0xff5a3c, 3.4);
      v.nut(tam, 0xff7a4a, 2.4);
      v.tung((k) => {
        d.position.set(tam.x, Math.sin(k * 3.14) * 1.1, tam.z);
        g.position.set(tam.x * gan + x0 * (1 - gan) + (x0 - tam.x) * gan * k, 0, z0 + (tam.z - z0) * gan * (1 - k));
      }, 0.42);
      await v.nghi(0.12);
    },
  };
  return { tao: (sd) => ManDien.tao(sd, NHIP), NHIP };
})();
