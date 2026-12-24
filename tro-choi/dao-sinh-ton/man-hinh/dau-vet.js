// Dấu chân, vết máu trên đất và vùng di cư. Mỗi máy tự vẽ dấu của các con quanh mình, không gửi qua mạng.
// Bình thường dấu chân chỉ là vệt đất sẫm; đang đánh hơi thì sáng lên để lần theo.
const DAU_LAU = 100; // giây một dấu còn thấy
const VE_DAU = {
  // vẽ trong ô 64×64, mũi chân hướng lên trên
  ba(x) {
    for (const g of [-0.5, 0, 0.5]) {
      x.save();
      x.translate(32, 42);
      x.rotate(g);
      x.beginPath();
      x.ellipse(0, -19, 5, 17, 0, 0, 7);
      x.fill();
      x.restore();
    }
    x.beginPath();
    x.ellipse(32, 45, 10, 11, 0, 0, 7);
    x.fill();
  },
  vuot(x) {
    for (const [a, b, r] of [
      [14, 27, 6],
      [25, 16, 7],
      [39, 16, 7],
      [50, 27, 6],
      [32, 42, 13],
    ]) {
      x.beginPath();
      x.ellipse(a, b, r, r * 1.15, 0, 0, 7);
      x.fill();
    }
  },
  tron(x) {
    x.beginPath();
    x.ellipse(32, 36, 21, 21, 0, 0, 7);
    x.fill();
    for (const a of [18, 32, 46]) {
      x.beginPath();
      x.ellipse(a, a === 32 ? 12 : 17, 6, 6, 0, 0, 7);
      x.fill();
    }
  },
  mau(x) {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        r = i * 1.9;
      x.beginPath();
      x.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, i ? 7 - i * 0.4 : 13, 0, 7);
      x.fill();
    }
  },
};
const MAU_DAU = { dat: new T.Color(0x1d140c), theo: new T.Color(0xffb545), du: new T.Color(0xff4a30), mau: new T.Color(0x4a0705) };
const dauO = {}; // kiểu -> { luoi, ds: vòng dấu, i: chỗ ghi kế tiếp }
let dauSang = false,
  dauT = 0;
function dungDau() {
  for (const k in VE_DAU) {
    const v = document.createElement("canvas"),
      x = ((v.width = v.height = 64), v.getContext("2d")),
      n = k === "mau" ? 220 : 260;
    x.filter = "blur(1.2px)";
    x.fillStyle = "#fff";
    VE_DAU[k](x);
    const luoi = new T.InstancedMesh(
      new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(Math.PI),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(v),
        transparent: true,
        opacity: k === "mau" ? 0.85 : 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
      n,
    );
    luoi.frustumCulled = false;
    luoi.count = 0;
    luoi.setColorAt(0, MAU_DAU.dat);
    scene.add(luoi);
    dauO[k] = { luoi, n, ds: [], i: 0 };
  }
}
const kieuChan = (L) => (L.nhom === "thu" && !L.hinh.nang && !L.hinh.an_co ? "vuot" : L.hinh.kieu === "4" ? "tron" : "ba");
const mauDau = (d) => (d.k === "mau" ? MAU_DAU.mau : !dauSang || d.toi ? MAU_DAU.dat : d.du ? MAU_DAU.du : MAU_DAU.theo);
const mD = new T.Matrix4(),
  mD2 = new T.Matrix4(),
  tD = new T.Vector3(),
  bD = new T.Vector3(),
  nD_ = new T.Vector3();
function themDau(k, x, z, goc, to, c) {
  const h = caoDat(x, z);
  if (h < 0.02) return; // dưới nước thì không còn dấu
  const o = dauO[k],
    i = o.i,
    d = { k, luc: tg.luc, toi: c === tg.toi, du: !!tg.toi && c.L.an !== "co" && c.loai !== tg.toi.loai && manh(c) > manh(tg.toi) * 0.9 };
  nD_.set(caoDat(x - 0.4, z) - caoDat(x + 0.4, z), 0.8, caoDat(x, z - 0.4) - caoDat(x, z + 0.4)).normalize();
  tD.set(Math.sin(goc), 0, Math.cos(goc))
    .addScaledVector(nD_, -(Math.sin(goc) * nD_.x + Math.cos(goc) * nD_.z))
    .normalize();
  bD.crossVectors(nD_, tD);
  mD.makeBasis(bD, nD_, tD).setPosition(x, h + 0.02, z);
  o.luoi.setMatrixAt(i, mD.multiply(mD2.makeScale(to, 1, to)));
  o.luoi.setColorAt(i, mauDau(d));
  o.ds[i] = d;
  o.i = (i + 1) % o.n;
  o.luoi.count = o.ds.length;
  o.luoi.instanceMatrix.needsUpdate = o.luoi.instanceColor.needsUpdate = true;
}
const vungMau = (c, k = 1) =>
  themDau("mau", c.x + rd(-0.3, 0.3) * c.cs.co, c.z + rd(-0.3, 0.3) * c.cs.co, rd(-3, 3), (0.18 + caoCua(c) * 0.3) * k * rd(0.7, 1.2), c);
function buocDau(dt) {
  for (const c of tg.con) {
    if (!c.cs || c.chet || c.bay || c.boi || xa2(c, camera.position) > 100) continue;
    if (c.chay > 0 && (c.mauT = (c.mauT || 0) + dt * (0.8 + c.v * 0.25)) > 1) {
      c.mauT = 0;
      vungMau(c);
    }
    if (ran(c) || c.nhayV || c.v < 0.3) continue;
    const cao = caoCua(c),
      bon = c.L.hinh.kieu !== "2" && c.L.hinh.kieu !== "bay";
    if ((c.dauX = (c.dauX || 0) + c.v * dt) < cao * (bon ? 0.7 : 1.1)) continue;
    c.dauX = 0;
    c.dauB = !c.dauB;
    const b = c.L.kt[3] * c.cs.co * 0.55 * (c.dauB ? 1 : -1);
    themDau(kieuChan(c.L), c.x + Math.cos(c.goc) * b, c.z - Math.sin(c.goc) * b, c.goc, 0.06 + cao * (bon ? 0.2 : 0.28), c);
  }
  if ((dauT -= dt) > 0 && dauSang === hoiT > 0) return;
  dauT = 2;
  dauSang = hoiT > 0;
  for (const k in dauO) if (k !== "mau") Object.assign(dauO[k].luoi.material, { depthTest: !dauSang, opacity: dauSang ? 0.9 : 0.62 }); // sáng xuyên qua cỏ
  for (const o of Object.values(dauO)) {
    o.ds.forEach((d, i) => {
      if (tg.luc - d.luc > DAU_LAU) o.luoi.setMatrixAt(i, mD.makeScale(0, 0, 0));
      o.luoi.setColorAt(i, mauDau(d));
    });
    o.luoi.instanceMatrix.needsUpdate = o.luoi.instanceColor.needsUpdate = true;
  }
}

// ---------- Vùng di cư ----------
// Cỏ cây tươi tốt nhất đảo nằm ở một vùng, vài phút đổi một lần. Đàn ăn cỏ kéo tới, thú dữ theo sau. Ở trong vùng thì lớn nhanh gấp rưỡi.
const DI_CU = { r: 70, lau: 300, cho: [...DH.DONG.map(([x, z]) => [x, z]), [-190, 225], [60, 150], [-60, 110], [300, 95]] };
const trongDiCu = (c) => !!tg.diCu && Math.hypot(c.x - tg.diCu.x, c.z - tg.diCu.z) < DI_CU.r;
const HUONG = ["nam", "đông nam", "đông", "đông bắc", "bắc", "tây bắc", "tây", "tây nam"];
const huongToi = (c, o) => HUONG[Math.round(Math.atan2(o.x - c.x, o.z - c.z) / (Math.PI / 4) + 8) % 8];
function doiDiCu(x, z, con = DI_CU.lau) {
  tg.diCu = { x, z, con };
  const c = tg.toi;
  if (c && !c.chet)
    bao(
      trongDiCu(c)
        ? "Các đàn thú đang kéo tới chỗ bạn"
        : `Các đàn thú di cư về phía ${huongToi(c, tg.diCu)}, cách ${Math.round(xa2(c, tg.diCu))} m. Tới đó lớn nhanh gấp rưỡi`,
      6,
    );
}
function buocDiCu(dt) {
  if (tg.diCu && (tg.diCu.con -= dt) > 0) return;
  if (Mang.khach) return; // chủ phòng chọn vùng
  doiDiCu(...lay1(DI_CU.cho.filter(([x, z]) => !tg.diCu || Math.hypot(x - tg.diCu.x, z - tg.diCu.z) > 150)));
}
