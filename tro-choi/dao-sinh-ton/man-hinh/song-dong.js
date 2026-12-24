// Đảo sống động: đom đóm ban đêm, bầy chim vụt bay khi có con chạy ngang rừng. Chim bay lên cũng là dấu hiệu chỗ đó đang có biến.
const SO_CHIM = 14,
  chim = { luoi: null, t: 99, cho: 20, ds: [], x: 0, z: 0 },
  domDom = { diem: null, n: 0, sang: 0 };
const mC = new T.Matrix4(),
  mC2 = new T.Matrix4();
function dungSongDong() {
  // chim: thân nhọn, hai cánh hơi chếch lên; đổi dấu chiều cao của cả con là cánh vỗ lên xuống
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [0, 0, 0.32, 0.05, 0, -0.1, -0.05, 0, -0.1, 0, 0, 0.12, 0.55, 0.3, -0.08, 0, 0, -0.12, 0, 0, 0.12, 0, 0, -0.12, -0.55, 0.3, -0.08],
      3,
    ),
  );
  chim.luoi = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: 0x1b2024, side: T.DoubleSide }), SO_CHIM);
  chim.luoi.frustumCulled = false;
  chim.luoi.visible = false;
  scene.add(chim.luoi);
  // đom đóm: chấm sáng cộng màu, trôi trong khối 36 m quanh máy quay
  const v = document.createElement("canvas"),
    x = ((v.width = v.height = 32), v.getContext("2d")),
    q = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  q.addColorStop(0, "rgba(255,255,220,1)");
  q.addColorStop(0.25, "rgba(215,255,110,.75)");
  q.addColorStop(1, "rgba(120,220,40,0)");
  x.fillStyle = q;
  x.fillRect(0, 0, 32, 32);
  domDom.n = muc.khoi ? 26 : 60;
  const d = new T.BufferGeometry();
  domDom.goc = Float32Array.from({ length: domDom.n * 3 }, () => Math.random());
  d.setAttribute("position", new T.BufferAttribute(new Float32Array(domDom.n * 3), 3));
  d.setAttribute("color", new T.BufferAttribute(new Float32Array(domDom.n * 3), 3));
  domDom.diem = new T.Points(
    d,
    new T.PointsMaterial({
      map: new T.CanvasTexture(v),
      size: 0.17,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  domDom.diem.frustumCulled = false;
  domDom.diem.visible = false;
  scene.add(domDom.diem);
}
function baoChim(c) {
  // bay lên từ ngọn cây gần nhất
  let cay = null,
    gan = 1e9;
  for (const o of quanh(c.x, c.z))
    if (o.k === "cay") {
      const d = Math.hypot(o.x - c.x, o.z - c.z);
      if (d < gan) {
        gan = d;
        cay = o;
      }
    }
  if (!cay) return;
  const a0 = Math.atan2(cay.x - c.x, cay.z - c.z);
  Object.assign(chim, { t: 0, x: cay.x, z: cay.z, y: caoDat(cay.x, cay.z) + 6 });
  chim.ds = Array.from({ length: SO_CHIM }, () => ({
    a: a0 + rd(-1.1, 1.1),
    v: rd(7, 11),
    len: rd(2.2, 4.2),
    p: rd(0, 6),
    x: rd(-2.5, 2.5),
    y: rd(-1.5, 2),
    z: rd(-2.5, 2.5),
  }));
  chim.luoi.visible = true;
  Tieng3.phat("chim", { x: cay.x, z: cay.z, L: { kt: [0, 0, 0, 0, 1] } });
}
function buocSongDong(dt) {
  chim.t += dt;
  if (chim.t < 10) {
    const co = Math.min(1, (10 - chim.t) / 2);
    chim.ds.forEach((b, i) => {
      const a = b.a + Math.sin(chim.t * 0.5 + b.p) * 0.5,
        vo = Math.sin(chim.t * 17 + b.p);
      b.x += Math.sin(a) * b.v * dt;
      b.z += Math.cos(a) * b.v * dt;
      b.y += b.len * dt * Math.max(0.1, 1 - chim.t * 0.12);
      mC.makeRotationY(a)
        .multiply(mC2.makeScale(co, co * vo, co))
        .setPosition(chim.x + b.x, chim.y + b.y, chim.z + b.z);
      chim.luoi.setMatrixAt(i, mC);
    });
    chim.luoi.instanceMatrix.needsUpdate = true;
  } else {
    chim.luoi.visible = false;
    if ((chim.cho -= dt) < 0 && !laDem() && tg.mua <= 0) {
      const c = tg.con.find(
        (c) =>
          c.cs &&
          !c.chet &&
          !c.bay &&
          !c.boi &&
          c.cs.nang > 40 &&
          c.v > c.cs.chay * 0.65 &&
          xa2(c, camera.position) < 90 &&
          DH.dong(c.x, c.z) < 0.4,
      );
      chim.cho = c ? rd(25, 60) : 1;
      if (c) baoChim(c);
    }
  }
  const muon = laDem() && tg.mua <= 0 && !dangLan ? 1 : 0;
  domDom.sang += (muon - domDom.sang) * Math.min(1, dt * 0.7);
  domDom.diem.visible = domDom.sang > 0.02;
  if (!domDom.diem.visible) return;
  const P = domDom.diem.geometry.attributes.position,
    M = domDom.diem.geometry.attributes.color,
    g = domDom.goc,
    L = 36,
    t = tg.luc,
    k = camera.position;
  for (let i = 0; i < domDom.n; i++) {
    const a = g[i * 3],
      b = g[i * 3 + 1],
      c = g[i * 3 + 2],
      u = a * 900 + Math.sin(t * 0.31 + b * 40) * 2.5,
      w = b * 900 + Math.cos(t * 0.27 + a * 40) * 2.5,
      X = u - Math.floor((u - k.x) / L + 0.5) * L,
      Z = w - Math.floor((w - k.z) / L + 0.5) * L,
      h = caoDat(X, Z),
      s = h < -0.5 || h > 24 ? 0 : domDom.sang * Math.max(0, Math.sin(t * (0.8 + c) + c * 50)) ** 2;
    P.setXYZ(i, X, Math.max(0, h) + 0.4 + c * 1.9 + Math.sin(t * 0.9 + a * 30) * 0.25, Z);
    M.setXYZ(i, s, s, s);
  }
  P.needsUpdate = M.needsUpdate = true;
}
