// Dựng phố 3D từ dữ liệu bản đồ: cả một khu trong thư mục ban-do, hoặc từng ô nhỏ do the-gioi.js tải về.
const BAN_DO = {};
const CHU_HIEU = ["PHỞ BÒ", "CÀ PHÊ", "TẠP HÓA", "NHÀ THUỐC", "SỬA XE", "BÁNH MÌ", "CẮT TÓC", "TRÀ SỮA", "BÚN CHẢ", "ĐIỆN MÁY", "CƠM TẤM", "HẢI SẢN", "TRÀ ĐÁ", "MAY ĐO", "VÀNG BẠC", "NHÀ NGHỈ"];
const CHU_HIEU_TAY = ["CAFE", "HOTEL", "BAR", "PHARMACY", "PIZZA", "BAKERY", "BOOKS", "BANK", "MARKET", "FLOWERS", "SALON", "RAMEN", "OPTICS", "BURGER", "SHOES", "GALLERY"];
let nn = Math.random;
const gieo = h => { nn = () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; // cùng hạt thì ra cùng con phố
const ngau = (a, b) => a + nn() * (b - a), chon = ds => ds[Math.floor(nn() * ds.length)];
const kho = { lop: {}, hinh: {}, mauLop: new Map() }; // chất liệu và hình dùng chung cho mọi ô phố
const dungChung = (nhom, ten, tao) => nhom[ten] ??= Object.assign(tao(), { userData: { chung: true } });
const boPho = nhom => nhom.traverse(o => { if (!o.geometry?.userData.chung) o.geometry?.dispose(); if (o.material?.userData.rieng) { o.material.map?.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); });

// Làm mềm góc rồi chia đều 4 m một điểm: [x, z, bề rộng đường, hướng].
function chiaDeu(lo, vong) {
  const ke = (ds, i) => vong ? ds[(i + 1) % ds.length] : ds[i + 1];
  for (let k = 0; k < 2; k++) lo = lo.flatMap((a, i) => { const b = ke(lo, i); if (!b) return [a]; const d = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, t = Math.min(.25, 7 / d); return [t, 1 - t].map(u => a.map((v, j) => v + (b[j] - v) * u)); });
  const deu = []; let du = 0;
  lo.forEach((a, i) => { const b = ke(lo, i); if (!b) return; const L = Math.hypot(b[0]-a[0], b[1]-a[1]); for (; du < L; du += 4) deu.push(a.map((v, j) => v + (b[j] - v) * du / L)); du -= L; });
  deu.forEach((p, i) => { const q = ke(deu, i); p[3] = q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : deu[i - 1][3]; });
  return deu;
}

function veTranh(THREE, w, h, ve, lap = true) {
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  ve(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (lap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Mỗi bộ gồm ảnh ban ngày và ảnh phần phát sáng (đèn trong nhà, biển hiệu).
function boMatTien(THREE) {
  kho.phatSang = [];
  const O = 128, hai = (w, h, o) => {
    const viec = []; // ghi lại để hai ảnh khớp nhau từng ô
    const ngay = veTranh(THREE, w, h, g => { for (let y = 0; y < h / O; y++) for (let x = 0; x < w / O; x++) { g.save(); g.translate(x * O, y * O); viec.push(o(g, x, y)); g.restore(); } });
    const dem = veTranh(THREE, w, h, g => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); let i = 0; for (let y = 0; y < h / O; y++) for (let x = 0; x < w / O; x++) { g.save(); g.translate(x * O, y * O); viec[i++]?.(g); g.restore(); } });
    const m = new THREE.MeshLambertMaterial({ map: ngay, emissiveMap: dem, emissive: 0xffffff, vertexColors: true }); kho.phatSang.push(m); return m;
  };
  const o = (g, m, x, y, w, h) => { g.fillStyle = m; g.fillRect(x, y, w, h); };

  const tren = hai(1024, 1024, g => {
    o(g, "#f4f1ea", 0, 0, O, O); o(g, "#d9d4c8", 0, 118, O, 10); o(g, "#fff", 0, 114, O, 4);
    const kieu = nn(), sang = nn() < .42, den = chon(["#ffcf87", "#ffe2b0", "#cfe6ff"]), chop = chon(["#3f6b57", "#5b4632", "#37566f", "#7a3c2c"]);
    if (kieu < .5) { // cửa sổ lá sách
      o(g, "#fff", 34, 24, 60, 76); o(g, sang ? den : "#33475a", 40, 30, 48, 64);
      for (const x of [14, 90]) { o(g, chop, x, 26, 24, 72); for (let i = 0; i < 9; i++) o(g, "rgba(0,0,0,.28)", x + 2, 30 + i * 7.5, 20, 2); }
      o(g, "#fff", 62, 30, 3, 64);
      return g => sang && (o(g, den, 40, 30, 22, 64), o(g, den, 65, 30, 23, 64));
    }
    // ban công
    o(g, sang ? den : "#2c3d4d", 24, 18, 80, 86); o(g, "#fff", 62, 18, 4, 86); o(g, "#fff", 24, 42, 80, 3);
    o(g, "#e6e1d6", 6, 100, 116, 8);
    for (let x = 8; x < 122; x += 8) o(g, "#2a2f36", x, 70, 2, 32);
    o(g, "#2a2f36", 6, 68, 116, 3);
    if (nn() < .5) for (let i = 0; i < 12; i++) { g.fillStyle = chon(["#3f7d3c", "#57994a", "#2f6434", "#d9506a"]); g.beginPath(); g.arc(ngau(12, 116), ngau(58, 80), ngau(4, 9), 0, 7); g.fill(); }
    else { o(g, "#e9ecee", 84, 4, 34, 20); g.fillStyle = "#6d7780"; g.beginPath(); g.arc(96, 14, 7, 0, 7); g.fill(); }
    return g => sang && (o(g, den, 24, 18, 38, 50), o(g, den, 66, 18, 38, 50));
  });

  const tiem = dsChu => hai(2048, 128, (g, x) => {
    const nen = chon(["#c22a24", "#0c5aa6", "#117a4b", "#d98a12", "#5b2a86", "#12212e", "#f3f1ec"]), chu = nen === "#f3f1ec" ? "#c22a24" : chon(["#fff", "#ffe45c"]), mo = nn() < .68;
    o(g, "#cfc8ba", 0, 0, O, O);
    if (mo) {
      o(g, "#4a3c30", 6, 40, 116, 88); o(g, "#f2cf95", 10, 44, 108, 76);
      for (let i = 0; i < 16; i++) o(g, chon(["#b5482f", "#33658a", "#e6b23a", "#4f7d4a", "#f7f3e8", "#6b4a35"]), ngau(12, 100), 56 + Math.floor(i / 5) * 20, ngau(6, 16), 14);
      o(g, "#3a2f27", 10, 112, 108, 12);
    } else { o(g, "#8d979e", 6, 40, 116, 86); for (let y = 42; y < 126; y += 5) o(g, "rgba(0,0,0,.2)", 6, y, 116, 1.5); }
    const hieu = g => { o(g, nen, 2, 4, 124, 33); g.fillStyle = chu; g.font = "700 22px 'Be Vietnam Pro', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(dsChu[x], 64, 21, 114); };
    hieu(g);
    return g => { g.globalAlpha = .8; hieu(g); if (mo) { g.globalAlpha = .62; o(g, "#ffc877", 10, 44, 108, 68); } };
  });

  const kinh = hai(1024, 1024, g => {
    const v = []; o(g, "#31495f", 0, 0, O, O);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { const s = nn() < .3; o(g, s ? "#ffe7ba" : chon(["#4d7391", "#456882", "#5a829f"]), x * 32 + 2, y * 64 + 5, 28, 50); if (s) v.push([x, y]); }
    return g => v.forEach(([x, y]) => o(g, "#e9c88c", x * 32 + 2, y * 64 + 5, 28, 50));
  });
  const be = new THREE.MeshLambertMaterial({ vertexColors: true });
  return { tren, ...phoViet(THREE), tang1tay: tiem(CHU_HIEU_TAY), kinh, lancan: be, mai: be };
}

function dungPho(THREE, bd) {
  const nhom = new THREE.Group(), cap = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] / 10, a[i + 1] / 10]); return r; };
  const duong = bd.duong.map(([r, t, cau, mot, p, he]) => ({ r: r / 10, ten: bd.pho[t], cau, mot, p: cap(p), he }));

  // Các lớp sát đất vẽ lần lượt theo thứ tự, không cần so độ sâu nên không bị nhấp nháy.
  let thuTu = -50;
  const nhieu = (a, b) => () => veTranh(THREE, 256, 256, g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 2600; i++) { g.globalAlpha = Math.random() * .35; g.fillRect(Math.random() * 256, Math.random() * 256, ngau(1, 3), ngau(1, 3)); } });
  const lop = (dinh, mau, map, o = 7) => {
    const tt = thuTu++; // đếm cả lớp trống để mọi ô xếp lớp giống nhau
    if (!dinh.length) return;
    const g = new THREE.BufferGeometry(), n = dinh.length / 2, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { pos[i*3] = dinh[i*2]; pos[i*3+2] = dinh[i*2+1]; uv[i*2] = dinh[i*2] / o; uv[i*2+1] = dinh[i*2+1] / o; }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const m = new THREE.Mesh(g, kho.lop[tt] ??= new THREE.MeshBasicMaterial({ color: mau, map: map?.() || null, side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    if (!kho.mauLop.has(m.material)) { kho.mauLop.set(m.material, new THREE.Color(mau)); m.material.color.multiplyScalar(kho.sangLop ?? 1); if (mau === 0x2c6184) kho.nuoc = m.material; }
    m.renderOrder = tt; nhom.add(m); return m;
  };
  const dai = (ra, p, r, tron = true) => {
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i-1], [bx, bz] = p[i], L = Math.hypot(bx-ax, bz-az) || 1, nx = (bz-az) / L * r, nz = -(bx-ax) / L * r;
      ra.push(ax+nx, az+nz, bx+nx, bz+nz, bx-nx, bz-nz, ax+nx, az+nz, bx-nx, bz-nz, ax-nx, az-nz);
    }
    if (tron) for (const [x, z] of p) for (let k = 0; k < 10; k++) ra.push(x, z, x + Math.cos(k*.6283)*r, z + Math.sin(k*.6283)*r, x + Math.cos((k+1)*.6283)*r, z + Math.sin((k+1)*.6283)*r);
    return ra;
  };
  const dacDay = (p, lo = []) => {
    const v = q => q.map(([x, z]) => new THREE.Vector2(x, z)), a = v(p), b = lo.map(v), tat = [a, ...b].flat();
    return THREE.ShapeUtils.triangulateShape(a, b).flatMap(t => t.flatMap(i => [tat[i].x, tat[i].y]));
  };
  const [x0, z0, x1, z1] = bd.nen || [-bd.rong - 400, -bd.cao - 400, bd.rong + 400, bd.cao + 400], nuocPoly = bd.nuoc.map(([p, d]) => [cap(p), d.map(cap)]);
  lop([x0, z0, x1, z0, x1, z1, x0, z0, x1, z1, x0, z1], 0x8a8078, nhieu("#ffffff", "#b9b2a8"), 5);
  lop(bd.xanh.flatMap(p => dacDay(cap(p))), 0x4d6b3d, nhieu("#ffffff", "#8fae70"), 6);
  lop((bd.cat || []).flatMap(p => dacDay(cap(p))), 0xd9c49a, nhieu("#ffffff", "#e6d3ac"), 4);
  lop(nuocPoly.flatMap(([p, d]) => dacDay(p, d)), 0x2c6184, nhieu("#c9dcea", "#ffffff"), 40);
  lop(nuocPoly.flatMap(([, d]) => d.flatMap(p => dacDay(p))), 0x4d6b3d);
  lop(duong.reduce((ra, d) => dai(ra, d.p, d.r/2 + (d.he ?? 2.6)), []), 0xc2c1c2, ()=>gachHe(THREE), 3.8);
  lop(duong.reduce((ra, d) => dai(ra, d.p, d.r/2 + .22), []), 0x989699);
  lop(duong.reduce((ra, d) => dai(ra, d.p, d.r/2), []), 0xd8deef, ()=>nhuaDuong(THREE), 5.8);
  const vach = [], vang = [];
  for (const d of duong) {
    if (d.r < 7) continue;
    const lan = d.mot ? Math.max(2, Math.round(d.r / 3.4)) : 2;
    for (let i = 1; i < d.p.length; i++) {
      const [ax, az] = d.p[i-1], [bx, bz] = d.p[i], L = Math.hypot(bx-ax, bz-az), tx = (bx-ax) / L, tz = (bz-az) / L;
      for (let k = 1; k < lan; k++) { const o = (k / lan - .5) * d.r; for (let s = 2; s + 2.5 < L; s += 6.5) dai(d.mot ? vach : vang, [[ax + tx*s + tz*o, az + tz*s - tx*o], [ax + tx*(s+2.5) + tz*o, az + tz*(s+2.5) - tx*o]], .07, false); }
    }
  }
  // Vạch qua đường ở đầu đoạn phố lớn
  for(const d of duong)if(d.r>=8&&!d.cau){
    const [a,b]=d.p;
    if(!b)continue;
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(L<35)continue;
    const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
    for(let j=-d.r/2+.8;j<d.r/2-.5;j+=.88){
      const p=t=>[a[0]+u*t-v*j,a[1]+v*t+u*j];
      dai(vach,[p(7),p(9.6)],.22,false);
    }
  }
  lop(vach, 0xc4c5c6,nhieu("#ededeb","#888888")); lop(vang, 0xe4b547);

  // Nhà: gom theo ô 160 m để máy chỉ vẽ phần đang nhìn thấy.
  const bo = kho.bo ??= boMatTien(THREE), khoi = new Map(), mauTuong = ["#f3e3b8", "#e9c576", "#c4ddcb", "#eccabb", "#f1efe8", "#c2d6e2", "#d4cfc6", "#f0d9a6"].map(c => new THREE.Color(c)), trang = new THREE.Color("#fff");
  const tuong = (loai, a, b, y0, y1, u0, u1, v0, v1, mau) => {
    const k = `${loai}|${Math.floor(a[0] / 160)}|${Math.floor(a[1] / 160)}`;
    const q = khoi.get(k) || khoi.set(k, { pos: [], nor: [], uv: [], col: [], idx: [] }).get(k), n = q.pos.length / 3;
    const L = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, nx = (b[1]-a[1]) / L, nz = -(b[0]-a[0]) / L;
    q.pos.push(b[0], y0, b[1], a[0], y0, a[1], a[0], y1, a[1], b[0], y1, b[1]);
    q.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); q.idx.push(n, n+1, n+2, n, n+2, n+3);
    for (let i = 0; i < 4; i++) { q.nor.push(nx, 0, nz); q.col.push(mau.r, mau.g, mau.b); }
  };
  const nha = [], cua=[];
  const tiem = bd.tay ? "tang1tay" : "tang1", mauMai = ["#9a4b35", "#8d8f92", "#6e7a86", "#b7aea0"].map(c => new THREE.Color(c));
  for (const [cao, p0] of bd.nha) {
    let p = cap(p0), S = 0;
    p.forEach((b, i) => { const a = p.at(i - 1); S += a[0]*b[1] - b[0]*a[1]; });
    if (S < 0) p.reverse();
    const mau = chon(mauTuong), tang = Math.max(1, Math.round(cao / 3.4) - 1), hang = Math.floor(ngau(0, 8)) / 8;
    p.forEach((b, i) => {
      const a = p.at(i - 1), L = Math.hypot(b[0]-a[0], b[1]-a[1]); if (L < .3) return;
      const n = Math.max(1, Math.round(L / 4)), u = Math.floor(ngau(0, 16));
      if (cao > 32) return tuong("kinh", a, b, 0, cao, 0, n / 8, 0, cao / 27, trang);
      const dan=!bd.tay && cao<=22 && (u<8 || cao<9);
      if(dan&&L>=3.2){
        const tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
        for(let t=0;t<L-3;t+=12){
          const l=Math.min(12,L-t),u=t+l/2;
          cua.push({x:a[0]+tx*u+tz*.97,z:a[1]+tz*u-tx*.97,u:tx,v:tz,l,nha:true});
        }
      }
      tuong(dan?"cuaNha":tiem, a, b, 0, 3.6, u / 16, (u + n) / 16, 0, 1, trang);
      tuong(bd.tay?"tren":dan?"lauNha":"nhaViet", a, b, 3.6, Math.max(cao, 6.8), u / 8, (u + n) / 8, hang, hang + tang / 8, mau);
    });
    // Mái: nhìn thấy khi đứng xa hoặc trên cao.
    const tam = p.length < 40 ? dacDay(p) : [], mm = chon(mauMai), km = `mai|${Math.floor(p[0][0] / 160)}|${Math.floor(p[0][1] / 160)}`, qm = khoi.get(km) || khoi.set(km, { pos: [], nor: [], uv: [], col: [], idx: [] }).get(km), yM = cao > 32 ? cao : Math.max(cao, 6.8);
    for (let i = 0; i < tam.length; i += 6) { // ngửa mặt lên trời
      const n = qm.pos.length / 3, [ax, az, bx, bz, cx, cz] = tam.slice(i, i + 6), xuoi = (bx-ax) * (cz-az) - (cx-ax) * (bz-az) < 0;
      qm.pos.push(ax, yM, az, bx, yM, bz, cx, yM, cz); qm.idx.push(...(xuoi ? [n, n+1, n+2] : [n, n+2, n+1]));
      for (let k = 0; k < 3; k++) { qm.nor.push(0, 1, 0); qm.uv.push(0, 0); qm.col.push(mm.r, mm.g, mm.b); }
    }
    const xs = p.map(q => q[0]), zs = p.map(q => q[1]);
    nha.push({ p, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) });
  }
  const be = new THREE.Color("#d9dde2");
  for (const d of duong) if (d.cau) for (let i = 1; i < d.p.length; i++) for (const s of [1, -1]) {
    const [ax, az] = d.p[i-1], [bx, bz] = d.p[i], L = Math.hypot(bx-ax, bz-az) || 1, o = (d.r/2 + 2.5) * s, nx = (bz-az) / L * o, nz = -(bx-ax) / L * o;
    // Game không có cao độ, nên cầu vượt trên cạn để trống lan can cho đường bên dưới đi qua; cầu qua nước mới có.
    for (let u = 0, k = bd.nen ? Math.ceil(L / 8) : 1; u < k; u++) {
      const diem = t => [ax+nx + (bx-ax)*t, az+nz + (bz-az)*t], a = diem(u / k), b = diem((u + 1) / k), g = diem((u + .5) / k);
      if (bd.nen && !nuocPoly.some(([p]) => trongVung(p, ...g))) continue;
      tuong("lancan", a, b, 0, 1.05, 0, 1, 0, 1, be); tuong("lancan", b, a, 0, 1.05, 0, 1, 0, 1, be);
    }
  }
  for (const [k, q] of khoi) {
    const g = new THREE.BufferGeometry(); g.setIndex(q.idx);
    for (const [ten, a, n] of [["position", q.pos, 3], ["normal", q.nor, 3], ["uv", q.uv, 2], ["color", q.col, 3]]) g.setAttribute(ten, new THREE.Float32BufferAttribute(a, n));
    const matNha=new THREE.Mesh(g, bo[k.split("|")[0]]);
    matNha.castShadow=true;nhom.add(matNha);
  }

  // Cây, gom theo ô như nhà.
  const gop = ds => { // nối nhiều khối thành một, mỗi khối một màu
    const pos = [], nor = [], col = [];
    for (const [g0, m, ...dich] of ds) { const g = g0.index ? g0.toNonIndexed() : g0; g.translate(...dich); const c = new THREE.Color(m); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); for (const [t, a] of [["position", pos], ["normal", nor], ["color", col]]) g.setAttribute(t, new THREE.Float32BufferAttribute(a, 3)); return g;
  };
  // Cây: thân và tán lá ghép từ nhiều tấm lá mỏng xoay các hướng, nhẹ hơn khối đặc mà giống cây thật hơn.
  const thanMau = dungChung(kho.hinh, "than", () => gop([[new THREE.CylinderGeometry(.11, .2, 3.6, 7, 1, true), "#5f4c3d", 0, 1.8, 0], [new THREE.CylinderGeometry(.05, .1, 2.2, 5, 1, true).rotateZ(-.6), "#5f4c3d", .6, 4.1, 0], [new THREE.CylinderGeometry(.05, .1, 2.2, 5, 1, true).rotateZ(.6).rotateY(.7), "#5f4c3d", -.5, 4.1, .4]]));
  const tanMau = dungChung(kho.hinh, "tan", () => {
    const pos = [], nor = [], uv = [], col = [], v = new THREE.Vector3(), tam = new THREE.Vector3(0, 4.9, 0);
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, y = 1 - i / 21 * 2, r = Math.sqrt(1 - y * y), g = new THREE.PlaneGeometry(2.5, 2.1).rotateX(ngau(-.9, .9)).rotateY(a + ngau(-.6, .6)).translate(Math.cos(a) * r * 1.5, 5 + y * 1.25, Math.sin(a) * r * 1.5).toNonIndexed(), q = g.attributes.position;
      pos.push(...q.array); uv.push(...g.attributes.uv.array);
      for (let k = 0; k < q.count; k++) { v.fromBufferAttribute(q, k).sub(tam).normalize(); nor.push(v.x, v.y, v.z); const s = .62 + (v.y + 1) * .24; col.push(s, s, s); }
    }
    const g = new THREE.BufferGeometry(); for (const [t, a, n] of [["position", pos, 3], ["normal", nor, 3], ["uv", uv, 2], ["color", col, 3]]) g.setAttribute(t, new THREE.Float32BufferAttribute(a, n)); return g;
  });
  kho.la ??= new THREE.MeshLambertMaterial({ vertexColors: true, alphaTest: .5, side: THREE.DoubleSide, map: veTranh(THREE, 256, 256, g => {
    for (let i = 0; i < 420; i++) { const r = Math.sqrt(nn()) * 108, a = nn() * 7; g.fillStyle = chon(["#3f7034", "#4f8440", "#2f5a2c", "#64984c", "#3a6630", "#789f4e"]); g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(nn() * 7); g.beginPath(); g.ellipse(0, 0, ngau(8, 15), ngau(4, 7), 0, 0, 7); g.fill(); g.restore(); }
  }, false) });
  const loMau = kho.lo ??= new THREE.MeshLambertMaterial({ vertexColors: true }), oCay = new Map();
  for (const c of cap(bd.cay)) { const k = Math.floor(c[0] / 160) + "|" + Math.floor(c[1] / 160); (oCay.get(k) || oCay.set(k, []).get(k)).push(c); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), truc = new THREE.Vector3(0, 1, 0);
  const rai = (g, m, ds, nhuom) => { if (!ds.length) return {}; const im = new THREE.InstancedMesh(g, m, ds.length); ds.forEach(([x, z, s = 1, xoay = 0], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(truc, xoay), new THREE.Vector3(s, s, s)))); if (nhuom) ds.forEach((_, i) => im.setColorAt(i, new THREE.Color(chon(["#ffffff", "#d8433f", "#4f74c4", "#4a4f55", "#b9c2c9", "#7a2a2a"])))); im.castShadow=m===loMau||m===kho.la;im.computeBoundingSphere(); nhom.add(im); return im; };
  for (const ds of oCay.values()) { const d = ds.map(([x, z]) => [x, z, ngau(.8, 1.5), ngau(0, 6)]); rai(thanMau, loMau, d); rai(tanMau, kho.la, d); }

  // Vòng đua.
  const lo = []; for (let i = 0; i < (bd.lo || []).length; i += 3) lo.push([bd.lo[i] / 10, bd.lo[i+1] / 10, bd.lo[i+2] / 10]);
  const deu = lo.length ? chiaDeu(lo, true) : [];

  // Cột đèn, quầng sáng và dây điện dọc vòng đua.
  const den = [...(bd.den || [])], day = [];
  for (let i = 0, s = 1; i < deu.length; i += 8, s = -s) { const [x, z, r, h] = deu[i], o = (r/2 + .8) * s; den.push([x - Math.sin(h)*o, z + Math.cos(h)*o, 1, -h + (s > 0 ? 0 : Math.PI)]); }
  const cot = dungChung(kho.hinh, "cot", () => gop([[new THREE.CylinderGeometry(.06, .1, 7.4, 6), "#59636d", 0, 3.7, 0], [new THREE.BoxGeometry(.07, .07, 1.7), "#59636d", 0, 7.3, -.8], [new THREE.BoxGeometry(.22, .1, .6), "#59636d", 0, 7.28, -1.6]]));
  rai(cot, loMau, den);
  rai(dungChung(kho.hinh, "bong", () => new THREE.BoxGeometry(.2, .04, .55).translate(0, 7.2, -1.6)), kho.bong ??= new THREE.MeshBasicMaterial({ color: 0xffe1a8 }), den);
  const tron = () => veTranh(THREE, 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,205,130,.75)"); r.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, false);
  rai(dungChung(kho.hinh, "quang", () => new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI/2).translate(0, .02, -2.4)), kho.quang ??= new THREE.MeshBasicMaterial({ map: tron(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), den);
  if (!bd.tay) for (let i = 2; i < den.length; i++) { const a = den[i-2], b = den[i]; if (Math.hypot(a[0]-b[0], a[1]-b[1]) > 75 || (den[i][4] !== den[i-2][4])) continue; for (let w = 0; w < 4; w++) { const y = 5.6 + w*.28, v = ngau(.5, 1.1); let tr; for (let k = 0; k <= 8; k++) { const t = k/8, q = [a[0]+(b[0]-a[0])*t, y - v*4*t*(1-t), a[1]+(b[1]-a[1])*t]; if (tr) day.push(...tr, ...q); tr = q; } } }
  const gDay = new THREE.BufferGeometry(); gDay.setAttribute("position", new THREE.Float32BufferAttribute(day, 3));
  nhom.add(new THREE.LineSegments(gDay, kho.day ??= new THREE.LineBasicMaterial({ color: 0x14181d })));
  if (bd.ten) danhThang(THREE, bd, nhom, duong);

  // Xe máy dựng trên vỉa hè.
  if (bd.xeDau?.length) rai(dungChung(kho.hinh, "xeDau", () => gop([[new THREE.CylinderGeometry(.28, .28, .09, 10).rotateX(Math.PI / 2), "#15171a", -.6, .28, 0], [new THREE.CylinderGeometry(.28, .28, .09, 10).rotateX(Math.PI / 2), "#15171a", .6, .28, 0], [new THREE.BoxGeometry(.75, .3, .24), "#a9b0b6", -.35, .62, 0], [new THREE.BoxGeometry(.7, .1, .24), "#1b1d20", -.35, .82, 0], [new THREE.BoxGeometry(.5, .07, .28), "#22262a", .1, .36, 0], [new THREE.BoxGeometry(.1, .65, .34).rotateZ(.25), "#a9b0b6", .4, .68, 0], [new THREE.BoxGeometry(.2, .16, .26), "#a9b0b6", .34, 1.02, 0], [new THREE.BoxGeometry(.05, .05, .62), "#15171a", .28, 1.08, 0]])), loMau, bd.xeDau, true);

  // Biển hiệu mang tên địa điểm có thật trên bản đồ: [x, z, hướng, bề rộng, độ cao, tên].
  if (bd.bien?.length) {
    const HANG = 16, pos = [], uv = [], idx = [], map = veTranh(THREE, 1024, 1024, g => bd.bien.forEach(([, , , , , ten], i) => {
      const x = (i % 2) * 512, y = Math.floor(i / 2) * 64, nen = chon(["#b3231f", "#0c4f93", "#0f6b41", "#c9780c", "#4d2474", "#14222e", "#f4f2ec", "#f4f2ec"]);
      g.fillStyle = nen; g.fillRect(x, y, 512, 64); g.fillStyle = nen === "#f4f2ec" ? chon(["#b3231f", "#0c4f93", "#14222e"]) : "#fff";
      g.font = "700 38px 'Be Vietnam Pro', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ten, x + 256, y + 34, 488);
    }), false);
    bd.bien.forEach(([x, z, h, w, y], i) => {
      const n = pos.length / 3, tx = Math.cos(h), tz = Math.sin(h), u = (i % 2) / 2, v = 1 - Math.floor(i / 2) / HANG, c = w / 8;
      for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x + tx*w/2*s, y + t*c, z + tz*w/2*s); uv.push(u + (s + 1) / 4, v - (1 - t) / HANG); }
      idx.push(n, n+1, n+2, n, n+2, n+3);
    });
    const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, color: kho.sangBien || 0xffffff }); m.userData.rieng = true; nhom.add(new THREE.Mesh(g, m));
  }

  // Tra cứu nhanh theo ô 24 m.
  const O = 24, oDuong = new Map(), oNha = new Map(), them = (m, x0, x1, z0, z1, v) => { for (let i = Math.floor(x0/O); i <= Math.floor(x1/O); i++) for (let j = Math.floor(z0/O); j <= Math.floor(z1/O); j++) { const k = i * 4096 + j; (m.get(k) || m.set(k, []).get(k)).push(v); } };
  for (const d of duong) for (let i = 1; i < d.p.length; i++) { const a = d.p[i-1], b = d.p[i], r = d.r/2 + 12; them(oDuong, Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r, [a, b, d]); }
  for (const n of nha) them(oNha, n.x0, n.x1, n.z0, n.z1, n);
  const trong = (p, x, z) => { let t = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0]-p[i][0]) * (z-p[i][1]) / (p[j][1]-p[i][1]) + p[i][0]) t = !t; return t; };
  const o = (m, x, z) => m.get(Math.floor(x/O) * 4096 + Math.floor(z/O)) || [];
  const khu = {
    nhom, nha, cua, lo: deu, vong: true, dau: 0, dai: deu.length * 4, duong, nuocPoly, ten: bd.ten,
    // Con đường gần nhất: kc là khoảng cách tới mép đường, âm là đang ở trong lòng đường.
    tim(x, z) {
      let tot = { kc: 1e9 };
      for (const [a, b, d] of o(oDuong, x, z)) { const dx = b[0]-a[0], dz = b[1]-a[1], t = Math.max(0, Math.min(1, ((x-a[0])*dx + (z-a[1])*dz) / (dx*dx + dz*dz || 1))), kc = Math.hypot(x-a[0]-dx*t, z-a[1]-dz*t) - d.r/2; if (kc < tot.kc) tot = { kc, d, x: a[0]+dx*t, z: a[1]+dz*t, huong: Math.atan2(dz, dx) }; }
      return tot;
    },
    chamNha: (x, z) => o(oNha, x, z).some(n => x > n.x0 && x < n.x1 && z > n.z0 && z < n.z1 && trong(n.p, x, z)),
    chamNuoc: (x, z) => nuocPoly.some(([p, d]) => trong(p, x, z) && !d.some(q => trong(q, x, z))),
    ngoai: (x, z) => Math.abs(x) > bd.rong - 6 || Math.abs(z) > bd.cao - 6,
    khung: bd.nen || [-bd.rong, -bd.cao, bd.rong, bd.cao],
  };
  const bong=deu.length?khanGia(THREE,rai,deu,khu.tim,khu.chamNha,khu.chamNuoc):[];
  for(const a of oCay.values())for(const [x,z] of a)bong.push([x,z,1.05]);
  for(const [x,z] of den)bong.push([x,z,.37]);
  const ao=kho.ao??=new THREE.MeshBasicMaterial({map:bongMo,transparent:true,depthWrite:false,opacity:.88});
  rai(dungChung(kho.hinh,"bongDat",()=>new THREE.PlaneGeometry(6,4).rotateX(-Math.PI/2).translate(0,.01,0)),ao,bong);
  return khu;
}

// Mỗi khu một công trình dễ nhận ra.
function danhThang(THREE, bd, nhom, duong) {
  const hop = (w, h, d, mau, x, y, z, sang = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: mau, emissive: mau, emissiveIntensity: sang })); m.position.set(x, y, z); return m; };
  const g = new THREE.Group();
  if (bd.ten.startsWith("Hồ Gươm")) { // Tháp Rùa
    for (const [w, d, h, y, cua] of [[7, 5.2, 3.6, 0, 3], [5.4, 4, 3, 3.6, 3], [4, 3, 2.6, 6.6, 1]]) {
      g.add(hop(w, h, d, "#b9b09a", 0, y + h/2, 0, .12), hop(w + .4, .25, d + .4, "#8f8873", 0, y + h, 0));
      for (let i = 0; i < cua; i++) for (const s of [1, -1]) g.add(hop(.95, h * .62, .08, "#ffc469", (i - (cua-1)/2) * w / (cua + .3), y + h * .36, s * d/2, .9));
    }
    const mai = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.7, 4).rotateY(Math.PI/4), new THREE.MeshLambertMaterial({ color: "#6e685a" })); mai.position.y = 10; g.add(mai);
    g.position.set(-76, 0, 128);
  } else if (bd.ten.startsWith("Cầu Rồng")) { // thân rồng uốn giữa hai làn cầu
    const p = duong.filter(d => d.cau && d.ten === "Cầu Rồng").flatMap(d => d.p), t = p.reduce((a, b) => b[0] < a[0] ? b : a), e = p.reduce((a, b) => b[0] > a[0] ? b : a);
    const giua = u => { const x = t[0] + (e[0]-t[0])*u, gan = p.filter(q => Math.abs(q[0] - x) < 90); const z = gan.map(q => q[1]); return [x, gan.length ? (Math.min(...z) + Math.max(...z)) / 2 : t[1] + (e[1]-t[1])*u]; };
    const a = giua(0), b = giua(1), diem = []; for (let i = 0; i <= 80; i++) { const u = i/80; diem.push(new THREE.Vector3(a[0]+(b[0]-a[0])*u, 1.5 + 11 * Math.abs(Math.sin(u * Math.PI * 4)) + u*3, a[1]+(b[1]-a[1])*u)); }
    const vang = new THREE.MeshLambertMaterial({ color: "#f2b53a", emissive: "#d98a12", emissiveIntensity: .55 });
    const cong = new THREE.CatmullRomCurve3(diem); g.add(new THREE.Mesh(new THREE.TubeGeometry(cong, 240, 1.3, 8), vang));
    for (let i = 2; i < 80; i++) { const v = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.5, 4), vang); v.position.copy(diem[i]).y += 1.8; g.add(v); }
    const dau = new THREE.Group(), cuoi = diem.at(-1), khoiDau = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), vang); m.position.set(x, y, z); dau.add(m); };
    khoiDau(4.4, 3, 3.2, 1.5, 1, 0); khoiDau(3.6, 1, 2.4, 4.6, 1.9, 0); khoiDau(3, .7, 2.2, 4.2, -.3, 0); for (const s of [1, -1]) { khoiDau(2.6, .4, .4, -.6, 3, s); dau.add(Object.assign(hop(.7, .7, .3, "#ffffff", 2.6, 2, s * 1.65, 1))); }
    dau.position.copy(cuoi); dau.rotation.y = -Math.atan2(b[1]-a[1], b[0]-a[0]); g.add(dau);
  } else { // tháp đồng hồ chợ Bến Thành
    const n = bd.nha.map(([c, p]) => [c, p]).filter(([c, p]) => c === 8 && Math.hypot(p[0]/10 + 454, p[1]/10 - 464) < 25)[0];
    if (n) {
      const p = []; for (let i = 0; i < n[1].length; i += 2) p.push([n[1][i]/10, n[1][i+1]/10]);
      const gan = duong.filter(d => /Quách Thị Trang|Lê Lợi|Phan Bội Châu/.test(d.ten)).flatMap(d => d.p), cx = p.reduce((t, q) => t + q[0], 0) / p.length, cz = p.reduce((t, q) => t + q[1], 0) / p.length;
      const canh = p.map((q, i) => { const r = p[(i+1) % p.length]; return { x: (q[0]+r[0])/2, z: (q[1]+r[1])/2, L: Math.hypot(q[0]-r[0], q[1]-r[1]) }; }).filter(c => c.L > 12).sort((u, v) => Math.min(...gan.map(q => Math.hypot(q[0]-u.x, q[1]-u.z))) - Math.min(...gan.map(q => Math.hypot(q[0]-v.x, q[1]-v.z))))[0];
      g.add(hop(8, 13, 8, "#f0dfb0", 0, 6.5, 0, .15), hop(9, .6, 9, "#b5553a", 0, 13.2, 0), hop(5.5, 4, 5.5, "#f0dfb0", 0, 15.4, 0, .15));
      const mai = new THREE.Mesh(new THREE.ConeGeometry(5, 3, 4).rotateY(Math.PI/4), new THREE.MeshLambertMaterial({ color: "#b5553a" })); mai.position.y = 18.9; g.add(mai);
      for (const [x, z, r] of [[0, 4.06, 0], [4.06, 0, Math.PI/2], [0, -4.06, Math.PI], [-4.06, 0, -Math.PI/2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshBasicMaterial({ color: "#fff6dc" })); m.position.set(x, 10.4, z); m.rotation.y = r; g.add(m); for (const [w, h, q] of [[.16, 1.2, 0], [.16, .9, 1.9]]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h/2, .03), new THREE.MeshBasicMaterial({ color: "#222" })); k.position.copy(m.position); k.rotation.set(0, r, -q); g.add(k); } }
      g.position.set(canh.x, 0, canh.z); g.rotation.y = -Math.atan2(canh.z - cz, canh.x - cx);
    }
  }
  nhom.add(g);
}
