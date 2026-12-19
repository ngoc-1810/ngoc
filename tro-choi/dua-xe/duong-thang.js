// Đường thử thẳng tắp, dựng trong máy nên không cần mạng. Cảnh hai bên lặp lại và trượt theo xe
// để 20 km vẫn nhẹ như 1 km. Trả về cùng các hàm với dungPho.
function taoDuongThang(THREE, dai, canh) {
  const RONG = 18, LAP = 200, DAU = 24, CUOI = dai + 700; // có 700 m sau vạch đích để phanh
  const mau = { "cao-toc": { dat: "#58733f", xa: "#58733f" }, bien: { dat: "#cdbb8c", xa: "#2c6d93" }, "sa-mac": { dat: "#c09a62", xa: "#c09a62" } }[canh];
  const nhom = new THREE.Group(), doan = new THREE.Group(); nhom.add(doan);
  const vl = (color, them = {}) => new THREE.MeshLambertMaterial({ color, ...them });
  const them = (geo, m, x, y, z, cha = doan) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.receiveShadow = true; cha.add(o); return o; };
  const san = (dai, rong, m, x, y, z) => them(new THREE.PlaneGeometry(dai, rong).rotateX(-Math.PI / 2), m, x, y, z);
  // Nhân một hình theo danh sách [x, y, z, cỡ], lặp lại mỗi 200 m.
  const rai = (geo, m, ds) => {
    const o = new THREE.InstancedMesh(geo, m, ds.length * 8), M = new THREE.Matrix4();
    for (let k = 0; k < 8; k++) ds.forEach(([x, y, z, co = 1], i) => o.setMatrixAt(k * ds.length + i, M.makeScale(co, co, co).setPosition(x + (k - 2) * LAP, y * co, z)));
    o.frustumCulled = false; doan.add(o);
  };
  const L = LAP * 8, giua = LAP * 2;
  if (canh === "cao-toc") { const co = coThat(THREE); co.repeat.set(6000 / 8, 5000 / 8); san(6000, 5000, vetLon(vl("#95a083", { map: co })), giua, -.12, 0); }
  else san(6000, 5000, vl(mau.dat), giua, -.12, 0);
  if (canh === "bien") san(L, 760, vl(mau.xa), giua, -.07, -420);
  const nhua = nhuaDuong(THREE); nhua.repeat.set(L / 10, RONG / 10);
  san(L, RONG + 4, vl("#8f9194"), giua, -.03, 0);
  san(L, RONG, vl(0x8f949f, { map: nhua }), giua, 0, 0);
  const son = vl("#f2f2ea"), thep = vl("#b9c0c6"), dem = vl("#7e878e");
  for (const z of [-1, 1]) {
    san(L, .18, son, giua, .012, z * (RONG / 2 - .5));
    them(new THREE.BoxGeometry(L, .34, .07), thep, giua, .68, z * (RONG / 2 + .9));
  }
  const hai = f => [-1, 1].flatMap(f), day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  rai(new THREE.PlaneGeometry(4, .15).rotateX(-Math.PI / 2), son, hai(z => day(20, i => [i * 10, .012, z * 3])));
  rai(new THREE.BoxGeometry(.1, .85, .1), dem, hai(z => day(50, i => [i * 4, .42, z * (RONG / 2 + .97)])));
  rai(new THREE.CylinderGeometry(.07, .12, 9, 6), dem, hai(z => day(5, i => [i * 40, 4.5, z * (RONG / 2 + 1.6)])));
  rai(new THREE.BoxGeometry(.28, .1, 2.6), dem, hai(z => day(5, i => [i * 40, 9, z * (RONG / 2 + .4)])));
  const bongDen = new THREE.MeshBasicMaterial({ color: "#ffe9b8" });
  rai(new THREE.BoxGeometry(.22, .05, .9), bongDen, hai(z => day(5, i => [i * 40, 8.93, z * (RONG / 2 - .4)])));
  const c = taoThe("canvas", { width: 64, height: 64 }), g = c.getContext("2d"), t = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  t.addColorStop(0, "#3a2f1d"); t.addColorStop(1, "#000"); g.fillStyle = t; g.fillRect(0, 0, 64, 64);
  const quang = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  rai(new THREE.PlaneGeometry(30, 16).rotateX(-Math.PI / 2), quang, hai(z => day(5, i => [i * 40, .02, z * 5])));
  // Cây, dừa hoặc đá tùy cảnh.
  const r = day(18, () => [ngau(0, LAP), 0, (ngau(14, 69)) * (canh === "bien" || ngau(0, 1) < .5 ? 1 : -1), ngau(.75, 1.45)]);
  const tren = (ds, y) => ds.map(([x, , z, co]) => [x, y, z, co]);
  if (canh === "sa-mac") {
    rai(new THREE.DodecahedronGeometry(1.5), vl("#94683f", { flatShading: true }), tren(r, .5));
    rai(new THREE.CylinderGeometry(.22, .26, 3, 7), vl("#4c7a46"), tren(r.map(([x, y, z, co]) => [(x + 71) % LAP, y, -z, co]), 1.5));
  } else {
    const cao = canh === "bien" ? 7 : 3.4, than = vl("#6f553b"), la = vl(canh === "bien" ? "#4f8a3c" : "#3d7034", { flatShading: true });
    if (canh === "bien" || hinhThap) rai(new THREE.CylinderGeometry(.13, .22, cao, 6), than, tren(r, cao / 2));
    else { const c = cayMau(THREE); rai(c.than, c.lo, tren(r, 0)); }
    if (canh === "bien") rai(new THREE.ConeGeometry(2.5, 1.1, 7), la, tren(r, cao + .1));
    else if (hinhThap) rai(new THREE.IcosahedronGeometry(2.2, 1), la, tren(r, cao + 1)); // đồ họa thấp: cây khối
    else { const c = cayMau(THREE); rai(c.tan, c.la, tren(r, 0)); }
  }
  // Cổng báo mỗi km, vạch xuất phát và vạch đích kẻ ca-rô.
  const bang = (chu, x) => {
    const c = taoThe("canvas", { width: 1024, height: 128 }), g = c.getContext("2d");
    g.fillStyle = "#0b5a3c"; g.fillRect(0, 0, 1024, 128); g.fillStyle = "#fff"; g.font = "700 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(chu, 512, 68);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    them(new THREE.PlaneGeometry(13, 1.63), new THREE.MeshBasicMaterial({ map }), x, 7.2, 0, nhom).rotation.y = -Math.PI / 2;
    them(new THREE.BoxGeometry(.2, 1.8, 20), dem, x + .15, 7.2, 0, nhom);
    for (const z of [-10, 10]) them(new THREE.BoxGeometry(.3, 8.1, .3), dem, x + .15, 4.05, z, nhom);
  };
  const km = dai / 1000;
  bang(`XUẤT PHÁT · ${km} KM`, DAU + 12);
  for (let i = 1; i < km; i++) bang(`KM ${i} · CÒN ${km - i} KM`, DAU + i * 1000);
  bang("VỀ ĐÍCH", DAU + dai);
  for (const x of [DAU, DAU + dai]) for (let i = 0; i < RONG; i++) {
    const o = them(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), son, x + i % 2, .014, i - RONG / 2 + .5, nhom); o.receiveShadow = false;
  }
  const d = { p: [[-80, 0], [CUOI, 0]], r: RONG, ten: "" }, o = [];
  for (let x = 0; x < CUOI - 60; x += 4) o.push([x, 0, RONG, 0, d]);
  let moc = 0;
  return {
    nhom, lo: o, vong: false, dau: DAU / 4, dai, duong: [d], nuocPoly: [], tong: "Tông lan can!",
    get khung() { return [moc - 500, -60, moc + 1100, 60]; }, // bản đồ nhỏ chỉ vẽ khúc quanh xe
    tim: (x, z) => ({ kc: Math.abs(z) - RONG / 2, diem: Math.abs(z), d, x, z: 0, huong: 0 }),
    caoTai: () => 0,
    chamNha: (x, z) => Math.abs(z) > RONG / 2 + .7,
    chamNuoc: () => false,
    ngoai: x => x < -70 || x > CUOI - 10,
    tenPho: x => `Km ${Math.max(0, (x - DAU) / 1000).toFixed(1).replace(".", ",")}`,
    capNhat(x) {
      doan.position.x = Math.floor(x / LAP) * LAP;
      quang.visible = !!kho.quang?.opacity; bongDen.color.set(quang.visible ? "#ffe9b8" : "#8d9296");
      const m = Math.floor(x / 400) * 400, doi = m !== moc; moc = m; return doi;
    },
    bo() { nhom.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); o.dispose?.(); }); },
  };
}
