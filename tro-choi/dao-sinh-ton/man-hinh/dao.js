// Dựng đảo: đất, sông biển, rừng, cỏ, bụi quả, đàn cá, trời ngày đêm, mưa.
const CANH_DAO = {
  ...DD.CANH.rung,
  lop: ["co", "la", "cat", "da"],
  mau: [0xb9d494, 0xa3ab84, 0xf2e6c8, 0xaeb0a4],
  xa: 620,
  nang: 4.7,
  dinh: 0x3f7fc0,
  chan: 0xbcd3da,
  co: { mau: 0xd2ecb0, day: 0.9, la: [0x6a942f, 0xa3a548], hoa: 0.04 },
};
// cao, tán của từng loài cây (m), để đặt bóng và để ong mắt máy quay khỏi thân
const CAY = {
  soi1: [11, 0.42],
  soi2: [15, 0.5],
  tan1: [12, 0.4],
  tan2: [17, 0.5],
  thong1: [13, 0.32],
  thong2: [19, 0.4],
  thong3: [8, 0.22],
  co1: [8.5, 0.2],
  co2: [5.5, 0.2],
};
const O = 14; // cạnh ô lưới tìm nhanh cây và bụi (m)
const luoiO = new Map(),
  buiQua = [],
  dan = []; // dan: đàn cá
let dat = null,
  rung = null,
  coXanh = null,
  bien = null,
  quaLuoi = null,
  caLuoi = null;
const oCua = (x, z) => Math.floor(x / O) * 4096 + Math.floor(z / O);
const themO = (v) => {
  const k = oCua(v.x, v.z);
  luoiO.has(k) ? luoiO.get(k).push(v) : luoiO.set(k, [v]);
};
function* quanh(x, z) {
  const i = Math.floor(x / O),
    j = Math.floor(z / O);
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) yield* luoiO.get((i + a) * 4096 + j + b) || [];
}
const caoDat = (x, z) => dat.cao(x, z);
const nuocTai = (x, z) => DH.nuoc(x, z, caoDat(x, z));

function dungDao() {
  let hatGiong = 11;
  const rnd = () => (hatGiong = (hatGiong * 16807) % 2147483647) / 2147483647,
    nhom = new T.Group(),
    segs = muc.gan ? 360 : 230,
    B = DH.CO / segs;
  // độ cao theo đúng lưới, dùng chung cho cây, đất và luật đi lại
  const H = (x, z) => DH.cao(x, z),
    doc = (x, z) => Math.hypot(H(x + 2, z) - H(x - 2, z), H(x, z + 2) - H(x, z - 2)) / 4;
  const loai = new Map(),
    bong = [],
    them = (ten, c, o) => (loai.get(ten) || loai.set(ten, { ten, xa: "anh", ds: [], ...o }).get(ten)).ds.push(c),
    mau = (a, b) => {
      const v = 0.74 + a * 0.36;
      return new T.Color(v * (0.92 + b * 0.22), v, v * (0.8 + a * 0.14));
    };
  const rai = (n, ok, datVao) => {
    for (let i = 0, thu = 0; i < n && thu < n * 14; thu++) {
      const x = (rnd() - 0.5) * 960,
        z = (rnd() - 0.5) * 960,
        a = rnd(),
        b = rnd(),
        c = rnd(),
        h = H(x, z);
      if (h < 0.35) continue;
      const v = DH.vung(x, z, h);
      if (!ok(v, x, z, a, h)) continue;
      datVao(x, z, h, a, b, c, v);
      i++;
    }
  };
  const day = (x, z) => DH.nhieuLop(x * 0.02 + 40, z * 0.02, 3);
  // cây cao
  const LOAI_CAY = {
    rung: ["soi2", "tan2", "soi1", "tan1", "co1", "soi2", "tan2"],
    nui: ["thong1", "thong2", "thong3"],
    dong: ["soi1", "tan1"],
    bai: ["co1", "co2", "co1"],
    dam: ["tan1", "co1", "soi1"],
    song: ["tan1", "co1", "soi1"],
  };
  rai(
    2700,
    (v, x, z, a) =>
      ({ rung: a < 0.72 + day(x, z), nui: a < 0.3, dong: a < 0.035, bai: a < 0.12, dam: a < 0.4, song: a < 0.2 })[v] && doc(x, z) < 1,
    (x, z, h, a, b, c, v) => {
      const ds = LOAI_CAY[v],
        ten = ds[Math.floor(b * ds.length)],
        s = (v === "rung" ? 0.95 : 0.8) + c * 0.6,
        [cao, r] = CAY[ten],
        sy = s * (0.92 + a * 0.25);
      them(ten, { x, y: h - 0.15, z, s, sy, ry: b * 40, mau: mau(c, b) });
      bong.push({ x, z, r: cao * 0.33 * s, h: cao * s });
      themO({ x, z, k: "cay", r: r * s });
    },
  );
  // dương xỉ lớn: món ăn và chỗ nấp
  rai(
    1900,
    (v, x, z, a) => (v === "rung" || v === "dam" || v === "song") && a > 0.35 - day(x, z) && doc(x, z) < 0.8,
    (x, z, h, a, b, c) => {
      const s = 0.8 + c * 1.1;
      them("duongxi", { x, y: h - 0.05, z, s, ry: b * 6.28, mau: mau(b, c) }, { xa: 60, bong: false });
      themO({ x, z, k: "duong", r: 0, tam: 0.9 * s });
    },
  );
  rai(
    520,
    (v) => v === "rung" || v === "dong" || v === "song",
    (x, z, h, a, b, c) => {
      them(["bui1", "bui3", "bui2"][Math.floor(b * 3)], { x, y: h - 0.05, z, s: 0.8 + c * 0.7, ry: a * 6.28, mau: mau(c, a) }, { xa: 120 });
    },
  );
  // bụi quả: ăn hết thì chờ mọc lại
  rai(
    130,
    (v, x, z) => (v === "rung" || v === "dong" || v === "song") && doc(x, z) < 0.5,
    (x, z, h, a, b, c) => {
      const s = 1 + c * 0.4;
      them("bui2", { x, y: h - 0.05, z, s, ry: a * 6.28, mau: mau(0.8, 0.4) }, { xa: 120 });
      const bq = { x, z, k: "qua", r: 0, tam: 1.1 * s, s, con: 1, cho: 0, i: buiQua.length };
      buiQua.push(bq);
      themO(bq);
    },
  );
  rai(
    70,
    (v, x, z) => v === "rung" && doc(x, z) < 0.35,
    (x, z, h, a, b, c) => them("caydo", { x, y: h - 0.08, z, s: 0.6 + c * 0.4, ry: b * 6.28 }, { xa: 130 }),
  );
  // chỗ trú: vòng bụi gai có một lối vào, bên trong có dương xỉ và hai bụi quả
  DH.TRU.forEach(([X, Z], t) => {
    const cua = t * 1.7;
    for (let i = 0; i < 17; i++) {
      const a = cua + 0.5 + (i / 16) * 5.3,
        r = DH.TRU_R - 0.6 + (i % 3) * 0.45,
        x = X + Math.cos(a) * r,
        z = Z + Math.sin(a) * r;
      them(i % 2 ? "bui1" : "bui3", { x, y: H(x, z) - 0.1, z, s: 1.25 + (i % 4) * 0.14, ry: i * 2.1, mau: mau(0.25, 0.1) }, { xa: 120 });
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + t,
        r = 4.4 + (i % 3) * 0.9, // chừa giữa trống cho máy quay
        x = X + Math.cos(a) * r,
        z = Z + Math.sin(a) * r;
      them("duongxi", { x, y: H(x, z) - 0.05, z, s: 1.3, ry: i, mau: mau(0.6, 0.5) }, { xa: 60, bong: false });
      themO({ x, z, k: "duong", r: 0, tam: 1.2 });
    }
    for (const a of [cua + 2.6, cua + 4]) {
      const x = X + Math.cos(a) * 5.6,
        z = Z + Math.sin(a) * 5.6;
      them("bui2", { x, y: H(x, z) - 0.05, z, s: 1.1, ry: a, mau: mau(0.8, 0.4) }, { xa: 120 });
      const bq = { x, z, k: "qua", r: 0, tam: 1.3, s: 1.1, con: 1, cho: 0, i: buiQua.length };
      buiQua.push(bq);
      themO(bq);
    }
  });
  const lop = DD.napDat(kho, CANH_DAO.lop),
    vatDa = DD.vatDat(kho, lop, { tang: true, da: 0.35, mau: CANH_DAO.mau }),
    vat = DD.vatDat(kho, lop, { mau: CANH_DAO.mau, da: 0.13, boNuoc: true }),
    da = [1, 2, 3].map((i) => ({ ten: "da" + i, hinh: DD.daTang(kho, i), vat: vatDa, xa: "gon", ds: [] })),
    soi = da.map((d, i) => ({ ten: "soi-" + i, hinh: [d.hinh[1]], vat: vatDa, xa: 55, bong: false, ds: [] }));
  rai(
    240,
    (v, x, z, a) => a < { nui: 1, rung: 0.18, dong: 0.1, bai: 0.12, song: 0.3, dam: 0 }[v],
    (x, z, h, a, b, c) => {
      const s = 0.6 + c * c * 2.2;
      da[Math.floor(b * 3)].ds.push({ x, y: h + 0.25 * s, z, s: 1.45 * s, sy: 1.45 * s * (0.8 + b * 0.35), ry: a * 90 });
      themO({ x, z, k: "da", r: 1.15 * s });
    },
  );
  rai(
    700,
    () => true,
    (x, z, h, a, b, c) => soi[Math.floor(b * 3)].ds.push({ x, y: h, z, s: 0.06 + a * a * 0.3, ry: c * 6.28 }),
  );
  // đất: lá mục dưới tán, cát ở bãi và ven sông
  const tan = DD.phu(segs + 1, DH.CO, bong, 6);
  dat = DD.luoiDat(
    kho,
    DH.CO,
    segs,
    H,
    (x, z, h, d, i) => {
      const e = DH.bo(x, z),
        cat = Math.max(1 - muot(22, 52, e + DH.nhieu(x * 0.05, z * 0.05) * 10), (1 - muot(0.2, 1.5, h)) * 0.75);
      return [kep(tan[i] * 1.5 * (1 - DH.dong(x, z)) + DH.dam(x, z) * 0.6, 0, 1), cat, muot(24, 60, h) * 0.5];
    },
    bong,
    -15.9,
  );
  const luoi = new T.Mesh(dat.g, vat);
  luoi.receiveShadow = true;
  nhom.add(luoi);
  bien = DD.nuoc(kho, dat, { nong: 0x3a8f84, tham: 0x0c3a4e });
  nhom.add(bien);
  rung = DD.rung(kho, nhom, [...loai.values(), ...da, ...soi]);
  coXanh = DD.co(
    kho,
    nhom,
    dat,
    (i) => {
      const x = (i % dat.n) * B - DH.CO / 2,
        z = Math.floor(i / dat.n) * B - DH.CO / 2,
        h = dat.H[i];
      return h < 0.25
        ? 0
        : kep((1 - dat.W[i * 4 + 1] * 1.8) * (0.45 + DH.dong(x, z) * 0.55) * (1 - dat.W[i * 4] * 0.45), 0, 1) * (h > 45 ? 0.15 : 1);
    },
    { ...CANH_DAO.co, to: 0.8, cao: 1.1 },
  );
  // quả đỏ trên bụi
  const M = new T.Matrix4(),
    SO_QUA = 16;
  quaLuoi = new T.InstancedMesh(
    new T.SphereGeometry(0.045, 6, 5),
    new T.MeshStandardMaterial({ color: 0xc2182b, roughness: 0.35 }),
    buiQua.length * SO_QUA,
  );
  for (const b of buiQua) {
    b.ma = [];
    for (let i = 0; i < SO_QUA; i++) {
      const a = rnd() * 6.28,
        k = 0.45 + rnd() * 0.45,
        y = 0.35 + rnd() * 0.75;
      M.makeTranslation(b.x + Math.cos(a) * k * b.s, H(b.x, b.z) + y * b.s, b.z + Math.sin(a) * k * b.s);
      b.ma.push(M.clone());
      quaLuoi.setMatrixAt(b.i * SO_QUA + i, M);
    }
  }
  quaLuoi.frustumCulled = false;
  nhom.add(quaLuoi);
  // cá: từng đàn bơi vòng tròn
  for (let thu = 0; dan.length < 26 && thu < 9000; thu++) {
    const x = (rnd() - 0.5) * 980,
      z = (rnd() - 0.5) * 980,
      h = H(x, z),
      e = DH.bo(x, z);
    if (h > -1.1 || e < -26 || dan.some((d) => Math.hypot(d.x - x, d.z - z) < 34)) continue;
    dan.push({ x, z, y: Math.max(h * 0.45, -1.1), con: 1, cho: 0, a: rnd() * 6 });
  }
  const than = new T.SphereGeometry(0.17, 8, 6).scale(0.42, 0.7, 1.9),
    duoi = new T.ConeGeometry(0.13, 0.26, 4)
      .rotateX(-Math.PI / 2 + Math.PI)
      .scale(0.3, 1, 1)
      .translate(0, 0, -0.42);
  caLuoi = new T.InstancedMesh(
    gop([than, duoi]),
    new T.MeshStandardMaterial({ color: 0x8fa3ad, roughness: 0.3, metalness: 0.4 }),
    dan.length * SO_CA,
  );
  caLuoi.frustumCulled = false;
  nhom.add(caLuoi);
  scene.add(nhom);
}
const SO_CA = 6;
function gop(ds) {
  const g = new T.BufferGeometry(),
    id = [];
  let n = 0;
  for (const h of ds) {
    for (const i of h.index.array) id.push(i + n);
    n += h.attributes.position.count;
  }
  for (const k of ["position", "normal"])
    g.setAttribute(k, new T.BufferAttribute(new Float32Array(ds.flatMap((h) => [...h.attributes[k].array])), 3));
  g.setIndex(id);
  return g;
}

function anQua(b, dt) {
  b.con -= dt / 9;
  if (b.con > 0) return;
  b.con = 0;
  b.cho = 80;
  const M = new T.Matrix4().makeScale(0, 0, 0);
  b.ma.forEach((_, i) => quaLuoi.setMatrixAt(b.i * b.ma.length + i, M));
  quaLuoi.instanceMatrix.needsUpdate = true;
}
const mtCa = new T.Matrix4(),
  qCa = new T.Quaternion(),
  vCa = new T.Vector3(),
  sCa = new T.Vector3(),
  OY = new T.Vector3(0, 1, 0);
function buocDao(dt) {
  for (const b of buiQua)
    if (b.cho > 0 && (b.cho -= dt) <= 0) {
      b.con = 1;
      b.ma.forEach((m, i) => quaLuoi.setMatrixAt(b.i * b.ma.length + i, m));
      quaLuoi.instanceMatrix.needsUpdate = true;
    }
  dan.forEach((d, k) => {
    if (d.cho > 0 && (d.cho -= dt) <= 0) d.con = 1;
    const gan = d.con > 0 && Math.hypot(d.x - camera.position.x, d.z - camera.position.z) < 90;
    d.a += dt * 0.5;
    for (let i = 0; i < SO_CA; i++) {
      const a = d.a + i * 1.05 + Math.sin(d.a * 0.7 + i) * 0.3,
        r = 1.3 + (i % 3) * 0.55,
        nhay = i === 0 ? Math.max(0, Math.sin(d.a * 1.7) - 0.93) * 14 : 0;
      vCa.set(d.x + Math.cos(a) * r, d.y + nhay * -d.y * 1.4, d.z - Math.sin(a) * r);
      mtCa.compose(vCa, qCa.setFromAxisAngle(OY, a + Math.PI), sCa.setScalar(gan ? 1 + (i % 2) * 0.35 : 0));
      caLuoi.setMatrixAt(k * SO_CA + i, mtCa);
    }
  });
  caLuoi.instanceMatrix.needsUpdate = true;
}

// ---------- Trời ----------
// Một ngày trên đảo dài 16 phút. Mặt trời đứng yên một chỗ (bóng cây nướng sẵn vào đất), chỉ đổi màu và độ sáng.
const GIO_MOI_GIAY = 24 / (16 * 60);
const MOC_TROI = [
  [4.8, { dinh: 0x1c2a48, chan: 0x5d5668, am: 0x8f86b0, nang: 1.1, phoi: 1.5, xa: 480 }],
  [5.8, { dinh: 0x4f6b9a, chan: 0xe0a884, am: 0xffb27c, nang: 2.4, phoi: 1.15, xa: 460 }],
  [7.4, { dinh: 0x3f7fc0, chan: 0xbcd3da, am: 0xffe2b8, nang: 4.7, phoi: 0.92, xa: 620 }],
  [16, { dinh: 0x3f7fc0, chan: 0xbcd3da, am: 0xffe2b8, nang: 4.7, phoi: 0.92, xa: 620 }],
  [18, { dinh: 0x3f6296, chan: 0xf0ae78, am: 0xffa65c, nang: 4, phoi: 1.02, xa: 540 }],
  [19.3, { dinh: 0x1c2a48, chan: 0x6a5560, am: 0x9a86a0, nang: 1.1, phoi: 1.5, xa: 480 }],
];
const laDem = () => tg.gio < 4.8 || tg.gio >= 19.3;
let troiCu = "",
  phoiGoc = 1;
function troiLuc() {
  const g = tg.gio,
    mua = tg.mua > 0,
    dem = laDem();
  const chinh = dem ? 0 : Math.round(g * 9); // chừng 4 giây đổi một lần, đủ mượt mà không tốn máy
  const ma = dem + "|" + (g > 7.4 && g < 16 ? 7 : chinh) + "|" + mua;
  if (ma === troiCu) return;
  troiCu = ma;
  let o = {};
  if (!dem) {
    const i =
        kep(
          MOC_TROI.findIndex(([m]) => m > g),
          1,
          MOC_TROI.length - 1,
        ) || MOC_TROI.length - 1,
      [a, A] = MOC_TROI[i - 1],
      [b, B] = MOC_TROI[i],
      t = kep((g - a) / (b - a), 0, 1),
      c = new T.Color();
    for (const k in A) o[k] = ["dinh", "chan", "am"].includes(k) ? c.set(A[k]).lerp(new T.Color(B[k]), t).getHex() : tron(A[k], B[k], t);
  }
  let cfg = { ...CANH_DAO, ...o, dem };
  if (dem) Object.assign(cfg, { gan: 20, xa: 460 });
  if (mua) {
    Object.assign(cfg, { mayDay: true, phu: 1, uot: 1, gan: 8, xa: dem ? 280 : 360 });
    if (!dem)
      Object.assign(cfg, {
        dinh: new T.Color(cfg.dinh).lerp(new T.Color(0x67747f), 0.75).getHex(),
        chan: new T.Color(cfg.chan).lerp(new T.Color(0x9ca8b0), 0.7).getHex(),
        nang: cfg.nang * 0.4,
        phoi: 1.2,
      });
  }
  st.dat(cfg);
  phoiGoc = st.phoi;
  hat.dat(mua ? "mua" : "bui");
}
// Giông: trời mưa thì thỉnh thoảng chớp loé, tia sét đánh ở xa, sấm tới sau. Ai chọn giảm chuyển động thì chỉ nghe sấm.
const set = { sau: 6, t: 9, luoi: null, giam: matchMedia("(prefers-reduced-motion: reduce)").matches };
function danhSet() {
  const a = mq.ngang + Math.PI + rd(-0.5, 0.5), // phía trước máy quay
    xa = rd(260, 420),
    X = camera.position.x + Math.sin(a) * xa,
    Z = camera.position.z + Math.cos(a) * xa,
    P = [],
    nga = [Math.cos(a), -Math.sin(a)];
  const tia = (x, y, lech, rong, doan) => {
    for (let i = 0; i < doan; i++) {
      const x2 = x + rd(-9, 9) + lech,
        y2 = y - rd(9, 15);
      const o = (u, v) => P.push(X + nga[0] * u, v, Z + nga[1] * u);
      (o(x - rong, y), o(x + rong, y), o(x2 - rong, y2), o(x2 - rong, y2), o(x + rong, y), o(x2 + rong, y2));
      if (rong > 0.5 && Math.random() < 0.22) tia(x2, y2, rd(-7, 7), rong * 0.4, 5);
      x = x2;
      y = y2;
    }
  };
  tia(0, 175, rd(-2, 2), 0.9, 17);
  if (!set.luoi) {
    set.luoi = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xdfe8ff, side: T.DoubleSide, fog: false }));
    scene.add(set.luoi);
  }
  set.luoi.geometry.dispose();
  set.luoi.geometry = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(P, 3));
  set.luoi.frustumCulled = false;
  set.t = 0;
  Tieng3.sam(xa / 340, 1.2 - xa / 700);
}
function buocSet(dt) {
  if (tg.mua > 4 && (set.sau -= dt) < 0) {
    set.sau = rd(9, 24);
    danhSet();
  }
  set.t += dt;
  const k = set.t > 0.5 ? 0 : Math.max(0, 1 - set.t / 0.12, 0.7 * (1 - Math.abs(set.t - 0.24) / 0.16)); // loé hai nhịp
  st.phoi = phoiGoc * heDem * (1 + (set.giam ? 0 : k * (laDem() ? 1.6 : 0.8)));
  if (set.luoi) set.luoi.visible = !set.giam && k > 0;
}
function buocTroi(dt) {
  tg.gio = (tg.gio + dt * GIO_MOI_GIAY) % 24;
  if (tg.mua > 0) {
    if ((tg.mua -= dt) <= 0) tg.muaSau = rd(240, 480);
  } else if ((tg.muaSau -= dt) <= 0) tg.mua = rd(60, 110);
  troiLuc();
  buocDem(dt);
  buocSet(dt);
  DD.G.uGio.value += dt * (tg.mua > 0 ? 1.5 : 1);
  hat.step(dt);
}
