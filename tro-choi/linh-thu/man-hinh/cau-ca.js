// Linh Thú: câu cá.

// cau: { t: giờ đã chờ, luc: lúc cá cắn, phao: hình cái phao }. Đếm theo giờ của game nên mở bảng hay chuyển vùng là dừng.
const HAN_GIAT = 1.1,
  huongNuoc = () => {
    const t = tg.ta;
    for (let i = 0; i < 8; i++) {
      const a = t.h + ((i + 1) >> 1) * (i & 1 ? 0.785 : -0.785),
        x = t.x + Math.sin(a) * 1.15,
        z = t.z + Math.cos(a) * 1.15;
      if (tg.L.loai(x, z) === 3) return [t.x + Math.sin(a) * 1.6, t.z + Math.cos(a) * 1.6, a];
    }
    return null;
  };
function thaCau() {
  if (!G.doi.length) return bao("Cần có một linh thú đi cùng mới câu được.");
  const n = huongNuoc();
  if (!n) return;
  dk.tha();
  const T = window.Pho3D,
    phao = new T.Group();
  for (const [mau, y] of [
    [0xffffff, 0],
    [0xff4a3a, 0.09],
  ]) {
    const m = new T.Mesh(new T.SphereGeometry(0.13, 12, 8), new T.MeshLambertMaterial({ color: mau, flatShading: true }));
    m.position.y = y;
    phao.add(m);
  }
  phao.position.set(n[0], 0.1, n[1]);
  tg.canh.add(phao);
  tg.ta.hd = n[2];
  cau = { t: 0, luc: 1.5 + Math.random() * 3.5, phao };
  Nhac.phat("thoat");
}
function thuCan() {
  if (!cau) return;
  cau.phao.removeFromParent();
  for (const m of cau.phao.children) {
    m.geometry.dispose();
    m.material.dispose();
  }
  cau = null;
}
function buocCau(dt, d) {
  if (d.x || d.y) return thuCan();
  const c = cau,
    truoc = c.t < c.luc;
  c.t += dt;
  const can = c.t >= c.luc;
  c.phao.position.y = can ? -0.05 + Math.sin(c.t * 34) * 0.05 : 0.1 + Math.sin(c.t * 3) * 0.03;
  if (can && truoc) Nhac.phat("trung");
  if (c.t > c.luc + HAN_GIAT) {
    thuCan();
    bao("Cá thoát rồi! Thấy phao giật thì bấm ngay.");
  }
}
async function giat() {
  const som = cau.t < cau.luc;
  thuCan();
  if (som) return bao("Giật sớm quá, chờ phao chìm xuống đã.");
  demViec("cau");
  const loai = Object.entries(CAU);
  let t = Math.random() * loai.reduce((a, [, n]) => a + n, 0);
  const l = loai.find(([, n]) => (t -= n) < 0)?.[0] || "giotnuoc",
    cap = V[G.vung].cap || CAP_CAU[G.vung];
  await danhHoang(l, cap[0] + ngauN(cap[1] - cap[0] + 1), Math.random() < 1 / 20 ? ngauN(360) : undefined); // câu thì dễ gặp màu hiếm gấp ba trong cỏ
}
