// Bắc Nam Truyền Kỳ: đồ vật dựng thêm cho từng vùng (đèn đá, bụi trúc, bia mộ, san hô…). Thế giới gọi KHCanh.dung sau khi tính xong bản đồ ô.
// Mỗi món là vài mảnh: [hình, màu, [x, y, z], [xoay x, y, z], màu phát sáng]. Cùng một món thì vẽ chung một lần cho nhẹ máy.
window.KHCanh = (() => {
  const T = window.Pho3D,
    hop = (a, b, c) => new T.BoxGeometry(a, b, c),
    tru = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n),
    non = (r, h, n = 7) => new T.ConeGeometry(r, h, n),
    cau = (r, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 9, 7).scale(sx, sy, sz),
    pha = (r, y = 2) => new T.OctahedronGeometry(r).scale(1, y, 1),
    vong = (r, d, g = 6.3) => new T.TorusGeometry(r, d, 6, 16, g);
  // Tán trúc: nhiều lá nhọn toả ra, thay cho khối tròn khi bật cảnh thật.
  function tan(r, dep, n = 46) {
    if (!CanhThat.bat) return cau(r, 1, dep, 1);
    const p = [], v = (x, y, z) => p.push(x, y, z);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, k = Math.sqrt((i + 0.5) / n), x = Math.cos(a) * r * k, z = Math.sin(a) * r * k, y = (1 - k * k) * r * dep * (i % 3 ? 1 : -0.6), h = a + Math.sin(i * 7) * 0.8, l = 0.26 + (i % 5) * 0.03, dx = Math.cos(h) * l, dz = Math.sin(h) * l, bx = -Math.sin(h) * 0.035, bz = Math.cos(h) * 0.035, g = [x + dx * 0.4, y + 0.02, z + dz * 0.4], t = [x + dx, y - 0.12, z + dz];
      for (const m of [1, -1]) v(x, y, z), v(g[0] + bx * m, g[1], g[2] + bz * m), v(...t), v(x, y, z), v(...t), v(g[0] - bx * m, g[1], g[2] - bz * m);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  }
  const MON = {
    denda: (lua = 0xffb84a) => [
      [hop(0.5, 0.14, 0.5), 0x9c968a, [0, 0.07, 0]],
      [tru(0.1, 0.13, 0.6), 0xb0aa9d, [0, 0.42, 0]],
      [hop(0.38, 0.08, 0.38), 0x9c968a, [0, 0.76, 0]],
      [hop(0.24, 0.24, 0.24), 0xffe2a0, [0, 0.92, 0], , lua],
      [non(0.4, 0.26, 4), 0x7d776c, [0, 1.16, 0], [0, Math.PI / 4, 0]],
    ],
    longden: () => [
      [tru(0.05, 0.07, 2), 0x6b3a26, [0, 1, 0]],
      [hop(0.8, 0.06, 0.06), 0x6b3a26, [0.28, 1.94, 0]],
      [cau(0.2, 1, 1.25, 1), 0xff5a3c, [0.58, 1.6, 0], , 0xa02a10],
      [tru(0.08, 0.08, 0.06), 0xf2c14e, [0.58, 1.86, 0]],
      [tru(0.02, 0.05, 0.22), 0xf2c14e, [0.58, 1.26, 0]],
    ],
    sap: () => [
      [hop(1.1, 0.5, 0.6), 0x9a6238, [0, 0.25, 0]],
      ...[-0.5, 0.5].map((x) => [tru(0.04, 0.04, 1.5), 0x6b3a26, [x, 0.75, -0.25]]),
      [hop(1.35, 0.06, 0.95), 0xd9483a, [0, 1.52, 0.05], [0.28, 0, 0]],
      [hop(0.42, 0.065, 0.97), 0xfff0d8, [0, 1.523, 0.05], [0.28, 0, 0]],
      ...[-0.35, 0, 0.35].map((x, i) => [cau(0.12), [0xff9a2e, 0xe8433a, 0x8ed34a][i], [x, 0.58, 0.05]]),
    ],
    bunhin: () => [
      [tru(0.04, 0.05, 1.5), 0x7a5230, [0, 0.75, 0]],
      [tru(0.035, 0.035, 1.1), 0x7a5230, [0, 1.05, 0], [0, 0, Math.PI / 2]],
      [hop(0.42, 0.5, 0.22), 0xc4553a, [0, 0.95, 0]],
      [cau(0.18), 0xf0d9a0, [0, 1.42, 0]],
      [non(0.36, 0.26, 14), 0xe2b85a, [0, 1.62, 0]],
    ],
    rom: () => [
      [cau(0.6, 1, 0.9, 1), 0xe8c25a, [0, 0.38, 0]],
      [non(0.4, 0.5, 10), 0xd9ae44, [0, 0.98, 0]],
      [vong(0.55, 0.03), 0xa87f2a, [0, 0.55, 0], [Math.PI / 2, 0, 0]],
    ],
    truc: () =>
      [
        [0, 0, 3.4],
        [0.24, 0.12, 2.9],
        [-0.2, 0.2, 3.1],
        [0.08, -0.26, 2.6],
      ].flatMap(([x, z, h], i) => [
        [tru(0.055, 0.07, h), i & 1 ? 0x7fb84a : 0x5f9f3c, [x, h / 2, z], [z * 0.2, 0, -x * 0.25]],
        [tan(0.55, 0.5), i & 1 ? 0x4f9a3a : 0x68b045, [x * 1.9, h * 0.94, z * 1.9]],
        [tan(0.42, 0.5, 34), 0x7cc455, [x * 1.6 + 0.18, h * 0.68, z * 1.6]],
      ]),
    congdo: () => [
      ...[-0.75, 0.75].map((x) => [tru(0.09, 0.11, 2), 0xd9402e, [x, 1, 0]]),
      [hop(2.1, 0.15, 0.2), 0x2f2a33, [0, 2.06, 0]],
      [hop(1.85, 0.11, 0.14), 0xd9402e, [0, 1.93, 0]],
      [hop(1.6, 0.1, 0.12), 0xd9402e, [0, 1.6, 0]],
    ],
    thuyen: () => [
      [cau(0.8, 0.5, 0.34, 1.25), 0x8a5a34, [0, 0.12, 0]],
      [hop(0.55, 0.05, 1.3), 0xb98556, [0, 0.36, 0]],
      [tru(0.035, 0.035, 1.6), 0x6b3a26, [0, 1.1, 0]],
      [hop(0.03, 0.9, 0.75), 0xfff2dc, [0, 1.35, 0.38]],
    ],
    cotgay: () => [
      [hop(0.8, 0.18, 0.8), 0xd9bd84, [0, 0.09, 0]],
      [tru(0.26, 0.3, 1.3, 10), 0xe8d3a0, [0, 0.82, 0]],
      [tru(0.2, 0.28, 0.3, 6), 0xd9bd84, [0.05, 1.55, 0], [0.2, 0, 0.25]],
      [tru(0.25, 0.25, 0.9, 10), 0xe0c890, [0.75, 0.25, 0.3], [Math.PI / 2, 0, 0.6]],
    ],
    hugom: () => [
      [cau(0.24, 1, 1.15, 1), 0xb5623a, [0, 0.27, 0]],
      [tru(0.13, 0.1, 0.14), 0xd98a52, [0, 0.58, 0]],
      [cau(0.17, 1, 1.1, 1), 0xd98a52, [0.38, 0.19, 0.12]],
      [vong(0.235, 0.025), 0xf0d9a0, [0, 0.32, 0], [Math.PI / 2, 0, 0]],
    ],
    xequang: () => [
      [hop(0.8, 0.42, 0.55), 0x6f7a86, [0, 0.45, 0]],
      ...[-0.26, 0.26].flatMap((x) => [0.3, -0.3].map((z) => [tru(0.14, 0.14, 0.07, 12), 0x3a4048, [x, 0.14, z], [Math.PI / 2, 0, 0]])),
      ...[-0.2, 0.08, 0.26].map((x, i) => [
        pha(0.17, 1.1),
        [0xffd24a, 0x7fd8ff, 0xffb02e][i],
        [x, 0.72, (i - 1) * 0.12],
        ,
        i === 1 ? 0x1a5a80 : 0x6a4a00,
      ]),
      [hop(0.07, 0.03, 1.8), 0x5a4a3a, [0, 0.02, 0], [0, Math.PI / 2, 0]],
    ],
    nguoituyet: () => [
      [cau(0.42), 0xffffff, [0, 0.36, 0]],
      [cau(0.29), 0xffffff, [0, 0.92, 0]],
      [non(0.045, 0.22), 0xff8a2e, [0, 0.93, 0.36], [Math.PI / 2, 0, 0]],
      ...[-0.1, 0.1].map((x) => [cau(0.035), 0x26303c, [x, 1.02, 0.26]]),
      [vong(0.24, 0.06), 0xe0453a, [0, 0.7, 0], [Math.PI / 2, 0, 0]],
      [tru(0.17, 0.19, 0.2, 12), 0x2f4a7a, [0, 1.24, 0]],
    ],
    cotbang: (m = 0x9fe4ff, s = 0x1f7fb0) => [
      [pha(0.26, 3.2), m, [0, 0.7, 0], , s],
      [pha(0.18, 2.6), m, [0.3, 0.4, 0.1], [0, 0, -0.35], s],
      [pha(0.15, 2.4), m, [-0.26, 0.32, 0.14], [0.2, 0, 0.4], s],
    ],
    biamo: () => [
      [hop(0.7, 0.14, 0.45), 0x5f5b70, [0, 0.07, 0]],
      [hop(0.5, 0.75, 0.14), 0x8b879c, [0, 0.5, 0], [-0.06, 0, 0.05]],
      [tru(0.25, 0.25, 0.14, 14), 0x8b879c, [0.02, 0.88, 0.02], [Math.PI / 2 - 0.06, 0, 0]],
      [hop(0.06, 0.4, 0.02), 0x4a465c, [0, 0.55, 0.1]],
    ],
    maTroi: () => [
      [cau(0.16, 1, 1.4, 1), 0x7dffce, [0, 1.1, 0], , 0x2fd89a],
      [non(0.13, 0.42), 0xb8ffe6, [0, 1.42, 0], , 0x4fe0b0],
      [cau(0.17), 0xd8d2c4, [0.1, 0.12, 0]],
      [cau(0.13), 0xe8e2d4, [-0.18, 0.1, 0.12]],
    ],
    dungnham: () => [
      [tru(0.85, 0.95, 0.12, 9), 0x3a2622, [0, 0.03, 0]],
      [tru(0.62, 0.62, 0.05, 11), 0xff8a2a, [0, 0.09, 0], , 0xff5a10],
      [non(0.17, 0.62), 0xffc04a, [0.1, 0.38, 0], , 0xff8a10],
      [non(0.11, 0.42), 0xff7a2a, [-0.24, 0.28, 0.14], , 0xff4a08],
    ],
    canhco: (m = 0xc4302a) => [
      [tru(0.045, 0.055, 2.5), 0x4a3226, [0, 1.25, 0]],
      [hop(0.62, 1.05, 0.03), m, [0.34, 1.85, 0]],
      [tru(0.17, 0.17, 0.035, 14), 0xf6c94f, [0.34, 1.9, 0], [Math.PI / 2, 0, 0]],
      [non(0.08, 0.2), 0xf6c94f, [0, 2.58, 0]],
    ],
    sanho: () => [
      ...[
        [0, 0, 0.9, 0],
        [0.2, 0.06, 0.65, -0.45],
        [-0.2, 0, 0.7, 0.5],
        [0.04, -0.18, 0.55, 0.15],
      ].map(([x, z, h, r], i) => [tru(0.05, 0.09, h), [0xff6f91, 0xff9a6a, 0xff5a7a, 0xffb08a][i], [x, h / 2, z], [0, 0, r]]),
      ...[
        [0, 0.95, 0],
        [0.36, 0.66, 0.06],
        [-0.37, 0.7, 0],
      ].map((p, i) => [cau(0.13), [0xff8fa8, 0xffb48a, 0xff7a94][i], p]),
    ],
    trai: () => [
      [cau(0.42, 1, 0.35, 0.85), 0xe0b4e8, [0, 0.12, 0]],
      [cau(0.42, 1, 0.2, 0.85), 0xf4d4f8, [0, 0.46, -0.25], [-0.9, 0, 0]],
      [cau(0.14), 0xffffff, [0, 0.32, 0.05], , 0x8fa8c8],
    ],
    dabay: () => [
      [new T.DodecahedronGeometry(0.42), 0x5a5cb0, [0, 1.3, 0]],
      [pha(0.2, 2), 0xb6f4ff, [0, 1.85, 0], , 0x3fb8e8],
      [vong(0.72, 0.035), 0xffd76a, [0, 1.3, 0], [1.25, 0.3, 0], 0xa87a10],
      [new T.DodecahedronGeometry(0.16), 0x7a7cd0, [0.7, 0.75, 0.1]],
    ],
  };
  // Mỗi vùng: món dựng dọc đường, rồi các món rải trong đồng [tên, số lượng, ...thông số].
  const VUNG = {
    thanh: [["longden"], ["sap", 7], ["denda", 6]],
    co: [["denda"], ["rom", 12], ["bunhin", 7], ["canhco", 4, 0x3f7fd6]],
    rung: [["denda"], ["truc", 34], ["canhco", 3, 0x2f8a4a]],
    dao: [["denda"], ["congdo", 7], ["thuyen", 5], ["longden", 6]],
    cat: [
      ["canhco", 0, 0xe0862a],
      ["cotgay", 13],
      ["hugom", 14],
    ],
    nui: [["denda"], ["xequang", 11], ["cotbang", 9, 0xffd24a, 0x8a5a00]],
    tuyet: [
      ["denda", 0, 0x7fd8ff],
      ["nguoituyet", 9],
      ["cotbang", 15],
    ],
    ma: [["maTroi"], ["biamo", 24], ["cotbang", 7, 0xb48aff, 0x5a2fc0]],
    lua: [["dungnham"], ["cotbang", 12, 0xff8a4a, 0xc03a08], ["canhco", 6]],
    bien: [["trai"], ["sanho", 22], ["thuyen", 6]],
    tinh: [
      ["cotbang", 0, 0xb6f4ff, 0x3f9ae0],
      ["dabay", 18],
      ["denda", 5, 0x9a8aff],
    ],
  };
  // Chọn chỗ đặt trên ô đất trống; đặt xong thì ô đó thành vật cản. Đường, cửa nhà, cổng không bao giờ bị chiếm.
  function cho(v, L, nhe) {
    const [doc, ...rai] = VUNG[v.nen],
      rn = TheGioi.ngau(v.ten.length * 131 + v.rong),
      gan = (x, z, r, ds) => ds.some((n) => Math.hypot(n.x - x, n.z - z) < r),
      vuong = [...(v.npc || []), ...(v.trum ? [v.trum] : []), ...(v.cong || []).map((c) => ({ x: c.x + c.r / 2, z: c.z + c.s / 2 }))],
      cua = (v.nha || []).map((n) => ({ x: n.x + n.r / 2, z: n.z + n.s + 0.6 })),
      da = [],
      ra = [],
      dat = (ten, thong, x, z, h) => {
        L.o[z * L.W + x] = 4;
        da.push({ x: x + 0.5, z: z + 0.5 });
        ra.push([ten, thong, x + 0.5, z + 0.5, h]);
      },
      trong = [],
      ven = [];
    for (let z = 3; z < L.H - 3; z++)
      for (let x = 3; x < L.W - 3; x++) {
        if (L.loai(x, z) !== 0 || gan(x + 0.5, z + 0.5, 2.4, vuong) || gan(x + 0.5, z + 0.5, 2.6, cua)) continue;
        const canh = [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ].find(([a, b]) => L.loai(x + a, z + b) === 1);
        (canh ? ven : trong).push([x, z, canh ? Math.atan2(-canh[1], canh[0]) : rn() * 6.3, rn()]);
      }
    for (const [x, z, h] of ven) if (!gan(x + 0.5, z + 0.5, 6, da)) dat(doc[0], doc.slice(2), x, z, h);
    trong.sort((a, b) => a[3] - b[3]);
    for (const [ten, n, ...thong] of rai)
      for (let i = nhe ? n >> 1 : n; i > 0 && trong.length;) {
        const [x, z, h] = trong.pop();
        if (L.loai(x, z) !== 0 || gan(x + 0.5, z + 0.5, ten === "truc" ? 1.1 : 2.3, da)) continue;
        dat(ten, thong, x, z, /sap|congdo|bunhin|nguoituyet|biamo|trai/.test(ten) ? (h - 3.15) * 0.15 : h);
        i--;
      }
    return ra;
  }
  function dung(v, L, nhe) {
    const g = new T.Group(),
      nhom = new Map(),
      m = new T.Matrix4(),
      a = new T.Matrix4(),
      e = new T.Euler();
    for (const c of cho(v, L, nhe)) {
      const k = c[0] + c[1];
      nhom.has(k) ? nhom.get(k).push(c) : nhom.set(k, [c]);
    }
    for (const ds of nhom.values())
      for (const [hinh, mau, vt, xoay = [0, 0, 0], sang] of MON[ds[0][0]](...ds[0][1])) {
        a.makeRotationFromEuler(e.set(...xoay)).setPosition(...vt);
        hinh.applyMatrix4(a);
        const x = new T.InstancedMesh(hinh, TheGioi.vl(mau, sang ? { emissive: sang } : {}), ds.length);
        ds.forEach(([, , px, pz, h], i) => x.setMatrixAt(i, m.makeRotationY(h).setPosition(px, 0, pz)));
        x.castShadow = x.receiveShadow = true;
        g.add(x);
      }
    return g;
  }
  return { dung, cho, VUNG };
})();
