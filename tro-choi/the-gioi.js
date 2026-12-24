// Thế giới 3D cho game nhập vai, máy quay sau lưng nhân vật và xoay được: dựng vùng đất từ vài dòng dữ liệu, đi lại, nhân vật, cổng sang vùng khác.
// Phần đầu (luoi) là phép tính thuần, chạy được trong Node để kiểm tra bản đồ có đi tới được mọi nơi hay không.
((root) => {
  const ngau = (h) => () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hatChu = (s) => { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h; };
  // Loại ô: 0 đất trống, 1 đường, 2 cỏ cao, 3 nước, 4 vật cản, 5 trước cửa nhà, 6 cổng sang vùng khác.
  // v: { rong, dai, duong: [[bề ngang, x, z, x, z...]], nuoc/co: [[x, z, rx, rz]], nha: [{x, z, r, s, ...}], cong: [{x, z, r, s, den, toi}], rung: 0..1 }
  function luoi(v) {
    const W = v.rong, H = v.dai, o = new Uint8Array(W * H), rn = ngau(hatChu(v.ma || v.ten)), i = (x, z) => z * W + x, trong = (x, z) => x >= 0 && z >= 0 && x < W && z < H;
    const elip = (ds, loai, dk) => { for (const [cx, cz, rx, rz = rx] of ds || []) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (trong(x, z) && ((x + 0.5 - cx) / rx) ** 2 + ((z + 0.5 - cz) / rz) ** 2 <= 1 && dk(o[i(x, z)])) o[i(x, z)] = loai; };
    const kc = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
    elip(v.nuoc, 3, () => true);
    elip(v.co, 2, (c) => c === 0);
    const cau = [];
    for (const [r, ...d] of v.duong || []) for (let k = 0; k + 3 < d.length; k += 2) for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (kc(x + 0.5, z + 0.5, d[k], d[k + 1], d[k + 2], d[k + 3]) <= r / 2) { if (o[i(x, z)] === 3) cau.push([x, z, Math.abs(d[k + 2] - d[k]) > Math.abs(d[k + 3] - d[k + 1])]); o[i(x, z)] = 1; }
    for (const n of v.nha || []) { for (let z = n.z; z < n.z + n.s; z++) for (let x = n.x; x < n.x + n.r; x++) if (trong(x, z)) o[i(x, z)] = 4; const cx = n.x + (n.r >> 1); if (trong(cx, n.z + n.s)) o[i(cx, n.z + n.s)] = 5; }
    // bìa vùng đất: hai lớp cây, chừa cổng
    const cay = [], bia = (x, z) => x < 2 || z < 2 || x >= W - 2 || z >= H - 2;
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (bia(x, z) && o[i(x, z)] !== 3) { o[i(x, z)] = 4; cay.push([x + 0.3 + rn() * 0.4, z + 0.3 + rn() * 0.4, 0.85 + rn() * 0.4, rn() * 6.3, rn()]); }
    for (const c of v.cong || []) for (let z = c.z; z < c.z + c.s; z++) for (let x = c.x; x < c.x + c.r; x++) if (trong(x, z)) o[i(x, z)] = 6;
    const trongCong = (x, z) => (v.cong || []).some((c) => x > c.x - 0.6 && x < c.x + c.r + 0.6 && z > c.z - 0.6 && z < c.z + c.s + 0.6);
    const cayBia = cay.filter(([x, z]) => !trongCong(x, z)); for (const [x, z] of cay) if (trongCong(x, z) && o[i(x | 0, z | 0)] === 4) o[i(x | 0, z | 0)] = 1;
    // cây, đá rải trong vùng: tránh sát đường, cửa nhà, cổng để không bít lối
    const sat = (x, z) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (trong(x + a, z + b) && [1, 5, 6].includes(o[i(x + a, z + b)])) return true; return false; };
    const giu = v.npc || [], cayTrong = [], da = [], hoa = [];
    for (let z = 2; z < H - 2; z++) for (let x = 2; x < W - 2; x++) {
      if (o[i(x, z)] !== 0 || sat(x, z) || giu.some((n) => Math.hypot(n.x - x - 0.5, n.z - z - 0.5) < 2)) continue;
      const cum = 0.5 + 0.5 * Math.sin(x * 0.55 + rn() * 0.6) * Math.cos(z * 0.47 + W), t = rn();
      if (t < (v.rung ?? 0.1) * cum * 1.6) { o[i(x, z)] = 4; cayTrong.push([x + 0.5, z + 0.5, 0.85 + rn() * 0.45, rn() * 6.3, rn()]); }
      else if (t > 1 - (v.da ?? 0.012)) { o[i(x, z)] = 4; da.push([x + 0.5, z + 0.5, 0.8 + rn() * 0.7, rn() * 6.3]); }
      else if (t > 0.86 && t < 0.9) hoa.push([x + rn(), z + rn(), 0.7 + rn() * 0.5, rn() * 6.3, rn()]);
    }
    const loai = (x, z) => (trong(Math.floor(x), Math.floor(z)) ? o[i(Math.floor(x), Math.floor(z))] : 4);
    const chan = (x, z, r = 0.28, boi) => { for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const c = loai(x + a, z + b); if (c === 4 || (c === 3 && !boi)) return true; } return false; }; // boi: lướt được trên nước
    // Từ một điểm có đi bộ tới điểm kia không (dùng trong bài kiểm tra).
    function toi(ax, az) { const da = new Uint8Array(W * H), hang = [[Math.floor(ax), Math.floor(az)]]; da[i(...hang[0])] = 1; while (hang.length) { const [x, z] = hang.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = x + a, n = z + b; if (trong(m, n) && !da[i(m, n)] && o[i(m, n)] !== 4 && o[i(m, n)] !== 3) { da[i(m, n)] = 1; hang.push([m, n]); } } } return (x, z) => !!(trong(Math.floor(x), Math.floor(z)) && da[i(Math.floor(x), Math.floor(z))]); }
    return { W, H, o, loai, chan, toi, cau, cayBia, cayTrong, da, hoa };
  }
  // Cổng của các vùng: khai một lần ở mỗi bên trong `lien`, [hướng B/N/T/D, vị trí dọc cạnh, vùng bên kia]. Trả về cách tính chỗ đứng.
  function noiVung(V) {
    for (const ma in V) { const v = V[ma]; v.ma = ma; v.cong = (v.lien || []).map(([h, p, den]) => ({ den, huong: h, ...(h === "B" ? { x: p - 1.5, z: 0, r: 3, s: 1.6 } : h === "N" ? { x: p - 1.5, z: v.dai - 1.6, r: 3, s: 1.6 } : h === "T" ? { x: 0, z: p - 1.5, r: 1.6, s: 3 } : { x: v.rong - 1.6, z: p - 1.5, r: 1.6, s: 3 }) })); }
    // Chỗ đứng khi đi từ vùng a sang vùng b
    function toi(a, b) { const [h, p] = V[b].lien.find(([, , d]) => d === a) || ["", 0], v = V[b]; return h === "B" ? [p, 3] : h === "N" ? [p, v.dai - 3] : h === "T" ? [3, p] : h === "D" ? [v.rong - 3, p] : cho(b); }
    // Chỗ đứng khi dịch chuyển tới: trước nhà hồi sức, không có thì giữa đường.
    function cho(b) { const v = V[b], n = (v.nha || []).find((n) => n.noi === "hoi"); return n ? [n.x + (n.r >> 1) + 0.5, n.z + n.s + 0.6] : v.lien.length ? toi(v.lien[0][2], b) : [v.duong[0][1], v.duong[0][2] - 2]; }
    // Từ vùng a muốn tới vùng b thì sang vùng nào kế tiếp; không có đường thì null.
    function keTiep(a, b) { const truoc = { [a]: "" }, hang = [a]; for (const v of hang) for (const [, , d] of V[v].lien) if (!(d in truoc)) { truoc[d] = v; hang.push(d); } let v = b; while (truoc[v] && truoc[v] !== a) v = truoc[v]; return v in truoc && v !== a ? v : null; }
    return { toi, cho, keTiep };
  }
  if (typeof module === "object") { module.exports = { luoi, ngau, noiVung }; return; }

  // ---------- Phần vẽ ----------
  const T = root.Pho3D, O = 20; // O: điểm ảnh mỗi ô trên tấm nền
  const NEN = {
    // gach: lát đá cả vùng, trồng cây trong bồn. ngoai: màu đất ngoài thành.
    thanh: { gach: 1, dat: "#c3bcae", dat2: "#b2aa9b", duong: "#e4dac4", vien: "#8c8272", ngoai: "#7cae58", co: 0x5f9a3c, troi: 0xcfe6f2, nang: 0xffeecb, cay: [["tree_oak", { leafsGreen: 0xf59bbb }], ["tree_fat", { leafsGreen: 0xf27fa8 }], ["tree_pine", {}]], hoa: ["flower_red", "bush"] },
    co: { dat: "#7cc152", dat2: "#6db246", duong: "#e2c691", vien: "#c9a86c", co: 0x4f9a35, troi: 0xbfe4f5, nang: 0xfff0d0, cay: [["tree_oak", {}], ["tree_fat", {}]], hoa: ["flower_red", "bush"] },
    rung: { dat: "#5a9a4a", dat2: "#4b8840", duong: "#b89a6a", vien: "#8f7447", co: 0x357a35, troi: 0x9cc4b0, nang: 0xe6f2d0, cay: [["tree_dark", { leafsDark: 0x2f7a3f }], ["tree_pine", {}], ["tree_oak", { leafsGreen: 0x478f38 }]], hoa: ["mushroom_red", "bush"] },
    cat: { dat: "#ecd08f", dat2: "#e2c17a", duong: "#f6e4b8", vien: "#d3ad68", co: 0xb5a13c, troi: 0xfbe3b8, nang: 0xffe2a8, cay: [["cactus", { leafsGreen: 0x4f9a4a }], ["tree_palm", {}]], hoa: ["rock_small", "cactus"] },
    tuyet: { dat: "#eef5fb", dat2: "#dfeaf4", duong: "#cdd9e6", vien: "#b3c4d6", co: 0xa9cfe0, troi: 0xdceaf6, nang: 0xf4f8ff, cay: [["tree_pine", { leafsDark: 0xd9ecf4 }], ["tree_pine_tall", { leafsDark: 0xb8d8e4 }]], hoa: ["rock_small", "crystal"] },
    nui: { dat: "#a39a86", dat2: "#958b76", duong: "#cbbf9f", vien: "#857a62", co: 0x7d8f45, troi: 0xc5d2de, nang: 0xfff2dc, cay: [["rock_tall", { grass: 0x8c9a60 }], ["tree_pine", {}]], hoa: ["rock_small", "crystal_rock"] },
    ma: { toi: 1, dat: "#5c5a70", dat2: "#504e64", duong: "#8b86a0", vien: "#6b6684", co: 0x5b4a86, troi: 0x4a4668, nang: 0xb9b4ff, cay: [["tree_dark", { leafsDark: 0x4a3f6e, woodBarkDark: 0x3c3546 }], ["obelisk", {}]], hoa: ["mushroom_red", "stump"] },
    lua: { dat: "#6e5149", dat2: "#5f443d", duong: "#a88470", vien: "#7d5a4b", co: 0xc2562a, troi: 0xd9a58a, nang: 0xffcfa0, cay: [["rock_tall", { dirt: 0x5e433b, grass: 0xc2562a }], ["stump", { woodBark: 0x4a352e }]], hoa: ["rock_small", "crystal_rock"] },
    dao: { dat: "#f6b8cf", dat2: "#f0a8c3", duong: "#f3dfc4", vien: "#d9b894", co: 0xe07fa6, troi: 0xfbe3ee, nang: 0xfff0ea, cay: [["tree_oak", { leafsGreen: 0xf58fb5 }], ["tree_fat", { leafsGreen: 0xf7a9c6 }]], hoa: ["flower_red", "bush"] },
    thu: { dat: "#c9a84f", dat2: "#bb9840", duong: "#e6cf9d", vien: "#bd9a5a", co: 0xb5822c, troi: 0xf4ddb8, nang: 0xffe0b0, cay: [["tree_autumn", {}], ["tree_oak", { leafsGreen: 0xd9772f }], ["tree_fat", { leafsGreen: 0xc9512c }]], hoa: ["mushroom_red", "bush"] },
    bien: { dat: "#f7e6ad", dat2: "#efd791", duong: "#fff6dc", vien: "#dcc07c", co: 0x3fa889, troi: 0xb5ecf5, nang: 0xfff6dc, cay: [["tree_palm", {}], ["rock_tall", { dirt: 0xe58a7d, grass: 0xf7a99a }]], hoa: ["rock_small", "flower_red"] },
    may: { dat: "#8b949c", dat2: "#7d868f", duong: "#c3c9ce", vien: "#e0a832", co: 0x74913f, troi: 0xb9c4c6, nang: 0xfff0d8, cay: [["tree_dark", { leafsDark: 0x6f7a4a, woodBarkDark: 0x4a4038 }], ["satellite_dish", { metal: 0x7f93a3, metalDark: 0x5c6b78, dark: 0x3f4a55 }, 1.7], ["generator", { metal: 0xb8602a, metalRed: 0x6b3a26, metalDark: 0x55606b, dark: 0x3f4a55, _defaultMat: 0x5c6b78 }, 0.9]], hoa: ["barrels", "stump"] },
    keo: { dat: "#ffd3e6", dat2: "#ffc2da", duong: "#fff4d6", vien: "#e79a5a", co: 0x5fcfb0, troi: 0xffe3f1, nang: 0xfff2ea, cay: [["ice_cream", {}], ["cupcake", {}]], hoa: ["donut", "flower_red"] },
    tinh: { toi: 1, dat: "#3d3f78", dat2: "#34366a", duong: "#8f92d8", vien: "#5f62ad", co: 0x3f7fc9, troi: 0x23214f, nang: 0xc9ccff, cay: [["tree_dark", { leafsDark: 0x5a4fc9, woodBarkDark: 0x2f2a55 }], ["crystal_rock", { rock: 0x5557a0, rockTrack: 0x6d70bd, crystal: 0x9ff0ff }, 0.9], ["crystal", {}, 1.2]], hoa: ["crystal", "rock_small"] },
  };

  // Lát phiến đá so le từ ô (x0, z0), mỗi phiến rộng `co` ô.
  function latDa(g, x0, z0, w, h, co, mau, mach, rn) { for (let j = 0; j < h / co; j++) for (let i = j & 1 ? -0.5 : 0; i < w / co; i++) { const x = Math.max(x0, x0 + i * co), x1 = Math.min(x0 + w, x0 + (i + 1) * co), z = z0 + j * co; g.globalAlpha = 1; g.fillStyle = mach; g.fillRect(x * O, z * O, (x1 - x) * O, co * O); g.fillStyle = mau[Math.floor(rn() * mau.length)]; g.fillRect(x * O + 1, z * O + 1, (x1 - x) * O - 1, co * O - 1); } }
  function veNen(v, L, n) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), rn = ngau(5); c.width = L.W * O; c.height = L.H * O;
    g.fillStyle = n.dat; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = n.dat2; g.globalAlpha = 0.35;
    for (let i = 0; i < L.W * L.H * 0.7; i++) { g.beginPath(); g.ellipse(rn() * c.width, rn() * c.height, (0.3 + rn()) * O, (0.2 + rn() * 0.6) * O, rn() * 3, 0, 7); g.fill(); }
    if (n.gach) latDa(g, 0, 0, L.W, L.H, 1, [n.dat, n.dat2, "#cbc5b8", "#bab3a4"], n.vien, rn);
    g.globalAlpha = 0.55; for (const [x, z, rx, rz = rx] of v.co || []) { g.beginPath(); g.ellipse(x * O, z * O, (rx + 0.3) * O, (rz + 0.3) * O, 0, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = "#ecd9a2"; for (const [x, z, rx, rz = rx] of v.nuoc || []) { g.beginPath(); g.ellipse(x * O, z * O, (rx + 0.75) * O, (rz + 0.75) * O, 0, 0, 7); g.fill(); }
    g.lineCap = g.lineJoin = "round";
    for (const [k, mau] of [[0.55, n.vien], [0.2, n.duong]]) for (const [r, ...d] of v.duong || []) { g.strokeStyle = mau; g.lineWidth = (r + k) * O; g.beginPath(); for (let i = 0; i < d.length; i += 2) g.lineTo(d[i] * O, d[i + 1] * O); g.stroke(); }
    if (n.gach) for (let z = 0; z < L.H; z++) for (let x = 0; x < L.W; x++) if (L.loai(x, z) === 1) latDa(g, x, z, 1, 1, 0.5, [n.duong, "#efe6d2", "#d8cdb5"], "#a4977f", rn);
    for (const h of v.nha || []) { g.fillStyle = n.duong; g.beginPath(); g.ellipse((h.x + h.r / 2) * O, (h.z + h.s + 0.3) * O, h.r * 0.5 * O, 1.1 * O, 0, 0, 7); g.fill(); }
    for (let i = 0; i < L.W * L.H * 2; i++) { const x = rn() * L.W, z = rn() * L.H, l = L.loai(x, z); if (l === 3 || l === 4) continue; g.fillStyle = l === 1 ? n.vien : n.dat2; g.globalAlpha = 0.5; g.fillRect(x * O, z * O, 2 + rn() * 2, 1 + rn() * 2); }
    if (n.gach) { g.globalAlpha = 1; for (const [x, z] of L.cayTrong) { g.fillStyle = "#8a8073"; g.beginPath(); g.arc(x * O, z * O, 0.72 * O, 0, 7); g.fill(); g.fillStyle = "#7fae52"; g.beginPath(); g.arc(x * O, z * O, 0.56 * O, 0, 7); g.fill(); } }
    g.globalAlpha = 1; for (const [x, z, s] of [...L.cayBia, ...L.cayTrong, ...L.da]) { const r = g.createRadialGradient(x * O, z * O, 0, x * O, z * O, s * O * 0.9); r.addColorStop(0, "rgba(20,40,20,.42)"); r.addColorStop(1, "rgba(20,40,20,0)"); g.fillStyle = r; g.fillRect((x - s) * O, (z - s) * O, s * 2 * O, s * 2 * O); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  // Mặt đất thật: chỉ vẽ mặt nạ (đỏ: đường, lục: bóng gốc cây, lam: bờ nước), vân đất do canh-that.js pha.
  async function vatNen(v, L, n) {
    if (!(await CanhThat.nap())) return null;
    const k = 8, c = document.createElement("canvas"), g = c.getContext("2d"); c.width = L.W * k; c.height = L.H * k; g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "lighter"; g.lineCap = g.lineJoin = "round";
    const e = (x, z, rx, rz) => { g.beginPath(); g.ellipse(x * k, z * k, rx * k, rz * k, 0, 0, 7); };
    for (const [x, z, rx, rz = rx] of v.nuoc || []) for (const r of [1.2, 0.9, 0.6]) { g.fillStyle = "rgb(0 0 90)"; e(x, z, rx + r, rz + r); g.fill(); }
    if (!n.gach) { for (const r of [0.75, 0.4, 0.05]) for (const [b, ...d] of v.duong || []) { g.globalCompositeOperation = "lighten"; g.strokeStyle = `rgb(${r > 0.7 ? 80 : r > 0.3 ? 165 : 255} 0 0)`; g.lineWidth = (b + r) * k; g.beginPath(); for (let i = 0; i < d.length; i += 2) g.lineTo(d[i] * k, d[i + 1] * k); g.stroke(); }
      for (const h of v.nha || []) for (const [r, m] of [[0.5, 90], [0.2, 180], [0, 255]]) { g.fillStyle = `rgb(${m} 0 0)`; e(h.x + h.r / 2, h.z + h.s + 0.3, h.r * 0.42 + r, 0.8 + r); g.fill(); } }
    g.globalCompositeOperation = "lighter"; const bong = (x, z, r, m) => { const q = g.createRadialGradient(x * k, z * k, 0, x * k, z * k, r * k); q.addColorStop(0, `rgb(0 ${m} 0)`); q.addColorStop(1, "rgb(0 0 0)"); g.fillStyle = q; g.fillRect((x - r) * k, (z - r) * k, r * 2 * k, r * 2 * k); };
    for (const [x, z, s] of [...L.cayBia, ...L.cayTrong, ...L.da]) bong(x, z, s * 1.3, 150); for (const [x, z, rx, rz = rx] of v.co || []) { g.fillStyle = "rgb(0 50 0)"; e(x, z, rx + 0.2, rz + 0.2); g.fill(); }
    for (const h of v.nha || []) { g.fillStyle = "rgb(0 110 0)"; g.fillRect((h.x - 0.1) * k, (h.z - 0.1) * k, (h.r + 0.2) * k, (h.s + 0.2) * k); }
    const t = new T.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return CanhThat.datNen(n, v.nen, { matNa: t, rong: L.W, dai: L.H, gach: n.gach ? veNen(v, L, n) : null });
  }

  const gio = CanhXa.gio;
  function veNuoc(v, L, n) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), k = 4; c.width = L.W * k; c.height = L.H * k;
    g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#fff"; for (const [x, z, rx, rz = rx] of v.nuoc) { g.beginPath(); g.ellipse(x * k, z * k, rx * k, rz * k, 0, 0, 7); g.fill(); }
    const m = new T.CanvasTexture(c), f = new T.Color(n.troi), song = CanhThat.co && CanhThat.anhSong(), dem = { value: 0 };
    const vl = new T.ShaderMaterial({ transparent: true, uniforms: { m: { value: m }, t: gio, f: { value: f }, sN: { value: song || null }, dem }, vertexShader: "varying vec2 u; varying vec3 w; void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: song ? `uniform sampler2D m, sN; uniform float t, dem; uniform vec3 f; varying vec2 u; varying vec3 w; void main(){ float a = texture2D(m, u).r; if (a < .36) discard; vec2 q = w.xz * .16; vec3 n = texture2D(sN, q + vec2(t * .018, t * .011)).xyz + texture2D(sN, q * 1.9 - vec2(t * .014, -t * .02)).xyz - 1.; n = normalize(vec3(n.x * .75, 1.6, n.y * .75));
        vec3 v = normalize(cameraPosition - w), h = normalize(v + normalize(vec3(-.4, .85, .4))); float s = smoothstep(.36, .85, a), fr = .06 + .94 * pow(1. - max(0., dot(n, v)), 4.); vec3 c = mix(vec3(.1, .3, .27), vec3(.012, .1, .16), s) * (1. - dem * .7); c = mix(c, f * (1. - dem * .75), clamp(fr + n.x * .18, 0., .8)); c += vec3(1., .95, .85) * pow(max(0., dot(n, h)), 180.) * (1.4 - dem);
        c = mix(c, vec3(.8, .9, .92) * (1. - dem * .7), smoothstep(.46, .38, a + sin(t * 1.4 + w.x * 2.3 + w.z * 1.7) * .02) * .55); gl_FragColor = vec4(c, mix(.5, .94, s));\n#include <colorspace_fragment>\n}` : "uniform sampler2D m; uniform float t; uniform vec3 f; varying vec2 u; varying vec3 w; void main(){float a=texture2D(m,u).r; if(a<.4)discard; float s=sin(w.x*2.1+t*1.3+sin(w.z*1.7+t))*sin(w.z*2.6-t*.9+sin(w.x*1.3)); vec3 c=mix(vec3(.36,.78,.86),vec3(.12,.46,.74),smoothstep(.5,1.,a)); c+=.09*smoothstep(.45,.9,s); float b=smoothstep(.4,.46+.05*sin(t*1.6+w.x*3.+w.z*2.),a); c=mix(vec3(.95,.99,1.),c,b); gl_FragColor=vec4(c,.93); \n#include <colorspace_fragment>\n\n}" });
    const p = new T.Mesh(new T.PlaneGeometry(L.W, L.H).rotateX(-Math.PI / 2).translate(L.W / 2, 0.035, L.H / 2), vl); p.renderOrder = 1; p.name = "nuoc"; return p;
  }
  function bui(n, ds) { // cỏ cao: mỗi bụi 7 lá, đung đưa theo gió
    const p = [], c = [], rn = ngau(3);
    for (let i = 0; i < 7; i++) { const a = rn() * 6.3, r = rn() * 0.3, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.45 + rn() * 0.35, b = rn() * 3.1, dx = Math.cos(b) * 0.1, dz = Math.sin(b) * 0.1, l = (rn() - 0.5) * 0.3; p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + l, h, z + l * 0.6); c.push(0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 1.25, 1.25, 1.05); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const that = CanhThat.co, hinh = that ? CanhThat.hinhCo(rn) : g, vl = new T.MeshLambertMaterial({ color: n.co, vertexColors: true, side: T.DoubleSide, emissive: new T.Color(n.co).multiplyScalar(that ? 0.05 : 0.42) });
    vl.onBeforeCompile = (s) => { s.uniforms.t = gio; s.vertexShader = "uniform float t;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.x += sin(t*1.8+instanceMatrix[3].x*1.7+instanceMatrix[3].z)*.12*position.y; transformed.z += cos(t*1.4+instanceMatrix[3].z*1.3)*.07*position.y;"); };
    const m = new T.InstancedMesh(hinh, vl, ds.length), q = new T.Matrix4(); m.receiveShadow = true;
    ds.forEach(([x, z, s, r], i) => m.setMatrixAt(i, q.makeRotationY(r).scale(new T.Vector3(s, s, s)).setPosition(x, 0, z))); return m;
  }

  // ---------- Nhà ----------
  const VL = new Map(), vl = (mau, o = {}) => { const k = mau + JSON.stringify(o); if (!VL.has(k)) VL.set(k, CanhThat.van(CanhXa.xuyen(new T.MeshLambertMaterial({ color: mau, flatShading: true, ...o })))); return VL.get(k); };
  function khoi(g, hinh, mau, x, y, z, ry = 0, o) { const m = new T.Mesh(hinh, vl(mau, o)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; }
  const hop = (a, b, c) => new T.BoxGeometry(a, b, c), tru = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n);
  function maiDoc(r, s, h) { const a = r / 2, b = s / 2, p = [-a, 0, b, a, 0, b, a, h, 0, -a, 0, b, a, h, 0, -a, h, 0, a, 0, -b, -a, 0, -b, -a, h, 0, a, 0, -b, -a, h, 0, a, h, 0, -a, 0, -b, -a, 0, b, -a, h, 0, a, 0, b, a, 0, -b, a, h, 0, -a, 0, -b, a, 0, -b, a, 0, b, -a, 0, -b, a, 0, b, -a, 0, b], uv = [], g = new T.BufferGeometry(); for (let k = 0; k < p.length; k += 3) uv.push(p[k] * 1.6, (1 - p[k + 1] / h) * 4); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }
  // Mái đình: bốn góc cong vút lên.
  function maiCong(r, s, h, tren = 0.35) {
    const N = 6, p = [], uv = [], d = (u, k) => { const [cx, cz] = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [a, b])[k], [ex, ez] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][k], x = cx + (ex - cx) * u, z = cz + (ez - cz) * u, g = Math.abs(u * 2 - 1) ** 3; return [x, z, g]; };
    for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) {
      const f = (u, t) => { const [x, z, g] = d(u, k), co = 1 - t * (1 - tren), y = h * (t ** 0.62) + g * h * 0.42 * (1 - t) ** 2; return [x * (r / 2) * co * (1 + g * 0.07 * (1 - t)), y, z * (s / 2) * co * (1 + g * 0.07 * (1 - t))]; };
      const a = f(i / N, j / 4), b = f((i + 1) / N, j / 4), c = f((i + 1) / N, (j + 1) / 4), e = f(i / N, (j + 1) / 4); p.push(...a, ...b, ...c, ...a, ...c, ...e); const w = Math.round((k & 1 ? s : r) * 3) / N, u0 = i * w, u1 = u0 + w, v0 = j, v1 = j + 1; uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  }
  // Ngói ống: vân sống ngói chạy dọc mái, tô theo màu mái.
  const NGOI = new Map(); let vanNgoi = null; function ngoi(mau) {
    if (!vanNgoi) { const c = document.createElement("canvas"), v = c.getContext("2d"); c.width = c.height = 32; const q = v.createLinearGradient(0, 0, 32, 0); q.addColorStop(0, "#6a6a6a"); q.addColorStop(0.5, "#fff"); q.addColorStop(1, "#6a6a6a"); v.fillStyle = q; v.fillRect(0, 0, 32, 32); v.fillStyle = "rgba(0,0,0,.3)"; v.fillRect(0, 27, 32, 5); vanNgoi = new T.CanvasTexture(c); vanNgoi.wrapS = vanNgoi.wrapT = T.RepeatWrapping; vanNgoi.colorSpace = T.SRGBColorSpace; vanNgoi.anisotropy = 8; }
    if (!NGOI.has(mau)) NGOI.set(mau, CanhThat.van(CanhXa.xuyen(new T.MeshLambertMaterial({ color: mau, map: vanNgoi, side: T.DoubleSide })), [3, 0.6])); return NGOI.get(mau);
  }
  const lopMai = (g, r, s, h, tren, mau, y) => { const m = khoi(g, maiCong(r, s, h, tren), mau, 0, y, 0); m.material = ngoi(mau); return m; };
  // Cổng tam quan ở lối sang vùng khác. ngang: đường đi theo trục x. chu: tên vùng bên kia.
  function tamQuan(c, chu) {
    const g = new T.Group(), k = new T.Group(); g.add(k); for (const x of [-1.95, 1.95]) { khoi(k, hop(0.62, 0.4, 0.62), 0xb9b2a4, x, 0.2, 0); khoi(k, tru(0.17, 0.2, 3.1, 10), 0xb3352a, x, 1.75, 0); khoi(k, new T.SphereGeometry(0.2, 8, 6).scale(1, 1.25, 1), 0xff5a3c, x * 0.72, 2.12, 0, 0, { emissive: 0xa02a10 }); }
    khoi(k, hop(4.7, 0.2, 0.3), 0x8c2f22, 0, 2.62, 0); khoi(k, hop(4.3, 0.16, 0.26), 0xe2b04a, 0, 3.24, 0); lopMai(k, 5.6, 1.7, 0.85, 0.3, 0x2f7a72, 3.3); khoi(k, hop(1.9, 0.14, 0.2), 0xe2b04a, 0, 4.14, 0);
    bien(k, chu, 2.94, 0.18); const m = k.children.at(-1).clone(); m.rotation.y = Math.PI; m.position.z = -0.18; k.add(m); if (c.s > c.r) k.rotation.y = Math.PI / 2; g.position.set(c.x + c.r / 2, 0, c.z + c.s / 2); return g;
  }
  function bien(g, chu, y, z) { // tấm hoành phi ghi tên nhà
    const c = document.createElement("canvas"), v = c.getContext("2d"); c.width = 512; c.height = 96; v.fillStyle = "#5e1a14"; v.fillRect(0, 0, 512, 96); v.strokeStyle = "#f2c14e"; v.lineWidth = 8; v.strokeRect(6, 6, 500, 84); v.fillStyle = "#ffe08a"; v.textAlign = "center"; v.textBaseline = "middle"; v.font = '700 46px "Be Vietnam Pro", system-ui, sans-serif'; v.fillText(chu, 256, 51, 470);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(2.1, 0.4), CanhXa.xuyen(new T.MeshLambertMaterial({ map: t }))); m.position.set(0, y, z); g.add(m);
  }
  // Đèn đêm: cửa sổ, lồng đèn sáng dần khi trời tối, trước cửa có vệt sáng hắt ra đường.
  const DEN = [[0x8fd0ee, 0x1d3a4a, 0xffb84a], [0xffe2a0, 0x6a4410, 0xffb84a], [0xff5a3c, 0xa02a10, 0xff6a2a]], VET = (() => { const c = document.createElement("canvas"), v = c.getContext("2d"); c.width = c.height = 64; const q = v.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "#ffc15a"); q.addColorStop(1, "#000"); v.fillStyle = q; v.fillRect(0, 0, 64, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }); })();
  const thapDen = (m) => { VET.opacity = m * 0.6; for (const [mau, ngay, toi] of DEN) vl(mau, { emissive: ngay }).emissive.set(ngay).lerp(new T.Color(toi), m); };
  function dungNha(n) {
    const g = new T.Group(), r = n.r, s = n.s, mai = n.mai ?? 0xd9573f, tuong = n.tuong ?? 0xfaf0dc, z1 = s / 2;
    const cua = (y = 0.95, rong = 0.9, mau = 0x7a4a2c) => { khoi(g, hop(rong, y * 1.55, 0.12), mau, 0, y * 0.78, z1 - 0.12); khoi(g, new T.SphereGeometry(0.05, 6, 5), 0xf5d76a, rong * 0.3, y * 0.78, z1 - 0.03); };
    const cuaSo = (x, y) => { khoi(g, hop(0.72, 0.72, 0.08), 0xffffff, x, y, z1 - 0.14); khoi(g, hop(0.56, 0.56, 0.1), 0x8fd0ee, x, y, z1 - 0.13, 0, { emissive: 0x1d3a4a }); };
    if (n.kieu === "dinh") { // nhà mái cong phương Đông
      const tang = n.tang || 1; khoi(g, hop(r, 0.3, s), 0xb9b2a4, 0, 0.15, 0); let y = 0.3, a = r - 0.8, b = s - 0.8;
      for (let t = 0; t < tang; t++) { const h = t ? 1.1 : 1.9; khoi(g, hop(a - 0.5, h, b - 0.5), n.tuong ?? 0xf3e3c3, 0, y + h / 2, 0, 0, { emissive: 0x2e2618 }); for (const i of [-1, -0.36, 0.36, 1]) for (const k of [-1, 1]) khoi(g, tru(0.11, 0.13, h, 8), 0xb3352a, (i * (a - 0.2)) / 2, y + h / 2, (k * (b - 0.2)) / 2); y += h; lopMai(g, a + 1.3, b + 1.3, 1.05, t === tang - 1 ? 0.12 : 0.62, mai, y - 0.05); y += t === tang - 1 ? 1 : 0.62; a *= 0.72; b *= 0.72; }
      khoi(g, new T.SphereGeometry(0.2, 8, 6), 0xf2c14e, 0, y + 0.05, 0); khoi(g, hop(1.2, 1.5, 0.12), 0x8c2f22, 0, 1.05, z1 - 0.62);
      for (const x of [-1, 1]) { khoi(g, new T.SphereGeometry(0.2, 8, 6).scale(1, 1.2, 1), 0xff5a3c, (x * (r - 1.2)) / 2, 1.75, z1 - 0.1, 0, { emissive: 0xa02a10 }); khoi(g, tru(0.03, 0.05, 0.22, 6), 0xf2c14e, (x * (r - 1.2)) / 2, 1.42, z1 - 0.1); for (const i of [0, 1]) khoi(g, hop(0.9, 0.9, 0.06), i ? 0xffe2a0 : 0x7a2f22, (x * (r - 0.8)) / 4 + x * 0.18, 1.25, z1 - 0.63 + i * 0.012, 0, i ? { emissive: 0x6a4410 } : {}).scale.setScalar(i ? 0.82 : 1); for (const i of [-1, 0, 1]) { khoi(g, hop(0.05, 0.76, 0.05), 0x7a2f22, (x * (r - 0.8)) / 4 + x * 0.18 + i * 0.2, 1.25, z1 - 0.6); khoi(g, hop(0.76, 0.05, 0.05), 0x7a2f22, (x * (r - 0.8)) / 4 + x * 0.18, 1.25 + i * 0.2, z1 - 0.6); } }
      khoi(g, hop(1.7, 0.16, 0.5), 0xcfc8b8, 0, 0.08, z1 + 0.2); if (n.ten) bien(g, n.ten, 2.02, z1 - 0.54);
    } else if (n.kieu === "thanh") { // lâu đài phương Tây
      khoi(g, hop(r - 1, 2.6, s - 1), 0xc9cbd2, 0, 1.3, 0); for (let i = 0; i < r - 1; i++) khoi(g, hop(0.5, 0.4, 0.4), 0xb8bac2, -r / 2 + 1 + i, 2.8, z1 - 0.7);
      for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const X = (x * (r - 1)) / 2, Z = (z * (s - 1)) / 2; khoi(g, tru(0.75, 0.85, 3.8, 10), 0xd9dbe2, X, 1.9, Z); khoi(g, new T.ConeGeometry(0.98, 1.7, 10), mai, X, 4.6, Z); }
      khoi(g, hop(1.3, 1.7, 0.2), 0x6b4326, 0, 0.85, z1 - 0.45); khoi(g, tru(0.9, 0.9, 2, 10), 0xe4e6ec, 0, 3.4, 0); khoi(g, new T.ConeGeometry(1.15, 1.9, 10), mai, 0, 5.3, 0);
    } else if (n.kieu === "dau") { // nhà thi đấu
      khoi(g, hop(r, 0.35, s), 0xe8e2d4, 0, 0.17, 0); khoi(g, hop(r - 0.6, 2.4, s - 0.6), tuong, 0, 1.5, 0); khoi(g, new T.SphereGeometry(Math.min(r, s) * 0.46, 16, 8, 0, 6.3, 0, 1.45), mai, 0, 2.6, 0);
      for (const x of [-0.42, -0.22, 0.22, 0.42]) khoi(g, tru(0.17, 0.2, 2.4, 10), 0xffffff, x * r, 1.5, z1 - 0.1); khoi(g, hop(r - 0.2, 0.35, 0.8), mai, 0, 2.75, z1 - 0.2); cua(1.25, 1.5, 0x3b4a66);
      khoi(g, new T.TorusGeometry(0.42, 0.11, 8, 20), 0xf7d154, 0, 3.55, z1 - 0.1);
    } else {
      const hoi = n.kieu === "hoi", go = 0x8a5a36, nep = 0xfffaf0, h = 1.4;
      khoi(g, hop(r - 0.2, 0.26, s - 0.2), 0xb9b2a4, 0, 0.13, 0); khoi(g, hop(r - 0.5, 1.9, s - 0.5), tuong, 0, 0.95, 0); khoi(g, hop(r - 0.44, 0.5, s - 0.44), hoi ? 0xf0a39a : 0xc9a27a, 0, 0.5, 0);
      for (const x of [-1, 1]) for (const z of [-1, 1]) khoi(g, hop(0.18, 1.9, 0.18), go, (x * (r - 0.5)) / 2, 0.95, (z * (s - 0.5)) / 2);
      // mái ngói, viền mái, nóc
      khoi(g, maiDoc(r + 0.3, s + 0.4, h), mai, 0, 1.85, 0).material = ngoi(mai); khoi(g, hop(r + 0.42, 0.14, 0.14), nep, 0, 1.86, s / 2 + 0.2); khoi(g, hop(r + 0.42, 0.14, 0.14), nep, 0, 1.86, -s / 2 - 0.2); khoi(g, hop(r + 0.5, 0.2, 0.3), nep, 0, 1.85 + h, 0);
      // ô cửa mái nhô ra trước, trạm hồi sức thì gắn dấu cộng
      const zm = s * 0.27; khoi(g, hop(1.25, 1, s * 0.4), tuong, 0, 2.45, zm); const nho = khoi(g, maiDoc(s * 0.5, 1.75, 0.62), mai, 0, 2.93, zm); nho.rotation.y = Math.PI / 2; nho.material = ngoi(mai); khoi(g, hop(0.16, 0.14, s * 0.52), nep, 0, 3.56, zm);
      const zt = zm + s * 0.2; if (hoi) { khoi(g, tru(0.42, 0.42, 0.08, 20), 0xffffff, 0, 2.5, zt + 0.02).rotation.x = Math.PI / 2; for (const [a, b] of [[0.18, 0.58], [0.58, 0.18]]) khoi(g, hop(a, b, 0.08), mai, 0, 2.5, zt + 0.08); } else { khoi(g, hop(0.62, 0.62, 0.08), nep, 0, 2.5, zt); khoi(g, hop(0.48, 0.48, 0.1), 0x8fd0ee, 0, 2.5, zt + 0.01, 0, { emissive: 0x1d3a4a }); }
      cua(0.95, hoi ? 1.3 : 0.9, hoi ? 0x5a8fb0 : 0x7a4a2c); khoi(g, hop(1.9, 0.12, 0.5), 0xcfc8b8, 0, 0.06, z1 + 0.15); if (hoi) khoi(g, hop(0.05, 1.45, 0.14), nep, 0, 0.74, z1 - 0.11);
      for (let k = 0; k < 6; k++) khoi(g, hop(0.32, 0.06, 0.62), k % 2 ? nep : mai, -0.8 + k * 0.32, 1.56, z1 + 0.12).rotation.x = 0.42; // mái hiên sọc
      for (const x of [-1, 1]) { const X = x * r * 0.33; cuaSo(X, 1.15); khoi(g, hop(0.05, 0.6, 0.12), nep, X, 1.15, z1 - 0.12); khoi(g, hop(0.86, 0.18, 0.24), go, X, 0.72, z1 - 0.02); for (let k = 0; k < 4; k++) khoi(g, new T.SphereGeometry(0.11, 6, 5), [0xff7a8a, 0xffd35a, 0xffffff, 0xff9ad0][k], X - 0.3 + k * 0.2, 0.87, z1); }
      khoi(g, hop(0.4, 1, 0.4), 0xb0694a, r * 0.3, 3, -s * 0.15); khoi(g, hop(0.52, 0.14, 0.52), 0x8a4a34, r * 0.3, 3.52, -s * 0.15);
      if (hoi && n.ten) bien(g, n.ten, 1.86, s / 2 + 0.29);
    }
    const vet = new T.Mesh(new T.PlaneGeometry(r + 1.6, 4.2).rotateX(-Math.PI / 2), VET); vet.position.set(0, 0.05, z1 + 1); g.add(vet); g.position.set(n.x + r / 2, 0, n.z + s / 2); return g;
  }

  const cachDat = (cam, d) => { const n = cam.getWorldDirection(new T.Vector3()).setY(0).normalize(); return n.dot(d.clone().sub(cam.position)); }; // khoảng cách trên mặt đất theo hướng máy nhìn

  // ---------- Cả thế giới ----------
  function tao(canvas, { nhe = false, nhanVao = document.body, khoa = null } = {}) {
    const ren = new T.WebGLRenderer({ canvas, antialias: !MucHinh.cao && MucHinh.tuy.rang !== 0, powerPreference: "high-performance" }), min = ren.getContext().getContextAttributes().antialias; let cao, sieu;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    const canh = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.3, 330), troi = new T.HemisphereLight(0xffffff, 0x9a8f7a, 2.1), nang = new T.DirectionalLight(0xffffff, 2.3);
    Object.assign(nang.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 }); nang.shadow.bias = -0.0006; nang.shadow.normalBias = 0.03;
    canh.add(troi, nang, nang.target);
    const nhom = document.createElement("div"); nhom.className = "tg-nhan"; nhanVao.append(nhom);
    let L = null, v = null, dat = null, lan = 0, thu = 1, sang = null, toi_ = 0, xaCanh = null, goc = khoa?.goc ?? 0, ngh = khoa?.ngh ?? 0.27, tuTay = 0; const vat = new Set(), p3 = new T.Vector3(), tam = new T.Vector3(), mat = { x: 0, z: 0 };
    const tg = { ren, canh, cam, vat, ta: null, get L() { return L; }, get vung() { return v; }, thu: (k) => { thu = Math.max(0.65, Math.min(1.6, thu * k)); }, gan: null, khiCong: null, dung: false, tocDo: 1, tuDi: false, get goc() { return goc; } };
    // khoa: { goc, ngh, xa, fov } là máy quay đứng yên một hướng, nhìn từ trên xuống như trò gốc; không có thì xoay được.
    // Vuốt để xoay máy quay quanh nhân vật (điểm ảnh).
    tg.xoayCam = (dx, dy) => { if (khoa) return; goc -= dx * 0.0062; ngh = Math.max(0.1, Math.min(1.2, ngh + dy * 0.0045)); tuTay = 2.5; }; NhanVat.nhe = nhe; // người và thú giữ nét vẽ lúc mở trang
    // Mức Cao: quầng sáng, bóng khe và khử răng cưa bằng bộ hậu kỳ chung (do-hoa.js).
    const st = { phang: true, phoi: 1.02, sang: 1, dem: false, nang: new T.Vector3(-0.38, 0.84, 0.38), nguong: [0.9, 1.7], quang: 1.1 }, khoHk = { T, renderer: ren, muc: {}, khiDoi: new Set() }; let hk = null, quaHk = false;
    tg.chieu = (canh, cam) => (quaHk ? hk.ve(canh, cam) : ren.render(canh, cam));
    function apMuc() {
      nhe = MucHinh.muc === "thap"; cao = MucHinh.cao; sieu = MucHinh.cuc; ren.setPixelRatio(MucHinh.net());
      nang.castShadow = !nhe && MucHinh.tuy.bong !== 0; nang.shadow.mapSize.setScalar(Math.min(MucHinh.tuy.bong || (cao ? 4096 : 2048), ren.capabilities.maxTextureSize)); nang.shadow.map?.dispose(); nang.shadow.map = null;
      Object.assign(khoHk.muc, DoHoa.chonMuc(), { hau: cao }); quaHk = cao || !min; // khung vẽ mở ở mức Cao không tự khử răng cưa nên mức thấp hơn vẫn phải đi qua hậu kỳ
      if (hk) for (const f of khoHk.khiDoi) f(); else if (quaHk) { hk = DoHoa.hauKy(khoHk, st); hk.bat({ tia: false }); }
      if (!quaHk) ren.toneMapping = T.NoToneMapping;
    }
    apMuc();
    function co() { const w = innerWidth, h = innerHeight; ren.setPixelRatio(MucHinh.net()); ren.setSize(w, h, false); hk?.co(); cam.aspect = w / h; cam.fov = khoa ? khoa.fov : w < h ? 58 : 45; cam.updateProjectionMatrix(); }
    addEventListener("resize", co); co();
    tg.co = co;
    // Đổi đồ hoạ giữa ván: dựng lại cảnh của vùng, còn người, quái, nhiệm vụ, trận đang đánh thì giữ nguyên. tg.khiDoi: sàn đấu (san-dau.js) dựng lại phần của nó.
    tg.khiDoi = new Set();
    let mucCanh = MucHinh.muc;
    MucHinh.khiDoi = async () => { apMuc(); co(); if (mucCanh === MucHinh.muc) return; mucCanh = MucHinh.muc; /* chỉ chỉnh lẻ từng mục thì cảnh vẫn dùng được */ CanhThat.doi(); VL.clear(); NGOI.clear(); for (const e of vat) if (e.lot) e.lot.visible = nhe; for (const f of tg.khiDoi) f(nhe); if (v) await tg.vao(v, true); };

    let lanDung = 0, nheVung = nhe; // nheVung: mức lúc mới vào vùng. Đồ vật chặn lối phải giữ nguyên chỗ, không thì người chơi kẹt trong đó
    tg.vao = async (vung, giu = false) => { // giu: vẫn vùng này, chỉ dựng lại cảnh
      const so = giu ? lan : ++lan, ld = ++lanDung; const o = luoi(vung); if (!giu) { for (const e of [...vat]) if (e !== tg.ta) tg.bo(e); v = vung; L = o; nheVung = nhe; }
      const n = NEN[v.nen] || NEN.co, g = new T.Group(), rn = ngau(9);
      const nen = new T.Mesh(new T.PlaneGeometry(L.W, L.H).rotateX(-Math.PI / 2).translate(L.W / 2, 0, L.H / 2), (await vatNen(v, L, n)) || new T.MeshLambertMaterial({ map: veNen(v, L, n) })); nen.receiveShadow = true; g.add(nen);
      const xa = new T.Mesh(new T.PlaneGeometry(L.W + 300, L.H + 300).rotateX(-Math.PI / 2).translate(L.W / 2, -0.03, L.H / 2), (await CanhThat.datNen(n.gach ? { ...n, dat: n.ngoai } : n, n.gach ? "co" : v.nen)) || new T.MeshLambertMaterial({ color: n.ngoai || n.dat2 })); xa.receiveShadow = true; g.add(xa);
      if (v.canhVat) g.add(v.canhVat(v, o, nheVung)); // đồ vật riêng của từng trò
      if (v.nuoc?.length) g.add(veNuoc(v, L, n));
      for (const h of v.nha || []) g.add(dungNha(h));
      if (L.cau.length) for (const [x, z, ngang] of L.cau) for (let i = 0; i < 3; i++) khoi(g, hop(ngang ? 0.29 : 1.02, 0.09, ngang ? 1.02 : 0.29), i & 1 ? 0xa9764a : 0xb98556, x + (ngang ? 0.18 + i * 0.32 : 0.5), 0.07, z + (ngang ? 0.5 : 0.18 + i * 0.32));
      if (v.tamQuan) for (const c of v.cong || []) g.add(tamQuan(c, v.tamQuan[c.den])); else for (const c of v.cong || []) for (const [a, b] of c.r > c.s ? [[c.x - 0.1, c.z + c.s / 2], [c.x + c.r + 0.1, c.z + c.s / 2]] : [[c.x + c.r / 2, c.z - 0.1], [c.x + c.r / 2, c.z + c.s + 0.1]]) { khoi(g, tru(0.14, 0.17, 1.9, 8), 0xe9dfc8, a, 0.95, b); khoi(g, new T.SphereGeometry(0.24, 10, 8), 0xffd35a, a, 2.05, b, 0, { emissive: 0x9a6a10 }); }
      const bo = [];
      for (let z = 0; z < L.H; z++) for (let x = 0; x < L.W; x++) if (L.loai(x, z) === 2) for (let i = 0; i < (nhe ? 2 : 4); i++) bo.push([x + rn(), z + rn(), 0.8 + rn() * 0.5, rn() * 6.3]);
      if (bo.length) g.add(bui(n, bo));
      const thap = []; if (!/tuyet|keo|tinh|cat|thanh/.test(v.nen)) for (let i = 0; i < L.W * L.H * (nhe ? 0.4 : sieu ? 5 : cao ? 3 : 1.7); i++) { const x = rn() * L.W, z = rn() * L.H; if (L.loai(x, z) === 0) thap.push([x, z, 0.24 + rn() * 0.2, rn() * 6.3]); } if (thap.length) g.add(bui(n, thap)); // cỏ thấp rải khắp nơi
      const ngoai = []; for (let i = 0; i < (nhe ? 130 : CanhThat.co && !cao ? 170 : 340); i++) { const a = rn() * 6.3, d = 1.5 + rn() ** 1.4 * (CanhThat.co ? 13 : 20), x = Math.cos(a) > 0 ? L.W + d : -d, z = -16 + rn() * (L.H + 32); ngoai.push(i & 1 ? [x, z, 0.9 + rn() * 0.5, rn() * 6, rn()] : [-16 + rn() * (L.W + 32), rn() < 0.5 ? -d : L.H + d, 0.9 + rn() * 0.5, rn() * 6, rn()]); }
      const tat = [...L.cayBia, ...L.cayTrong, ...ngoai], k = n.cay.length;
      await Promise.all([
        ...n.cay.map(([m, mau, cao], i) => MoHinh.rai(m, tat.filter((c) => Math.min(k - 1, Math.floor(c[4] ** 1.4 * k)) === i), { cao: cao || (m === "cactus" ? 1.6 : m === "stump" ? 0.7 : m === "obelisk" ? 1.5 : m === "tree_palm" ? 3.2 : 2.7), mau, xuyen: true }).then((x) => g.add(x))),
        MoHinh.rai("rock_large", L.da, { cao: 0.8, mau: { grass: n.co } }).then((x) => g.add(x)),
        ...n.hoa.map((m, i) => MoHinh.rai(m, L.hoa.filter((c) => (c[4] < 0.5) === !i), { cao: /flower|mush/.test(m) ? 0.42 : 0.34, bong: false }).then((x) => g.add(x))),
      ]);
      if (so !== lan) return false;
      if (ld !== lanDung) return true; // đổi mức trong lúc nạp: lượt dựng sau sẽ thay cảnh
      const cu = dat; if (cu) { canh.remove(cu); cu.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material?.map?.isCanvasTexture) o.material.map.dispose(); }); }
      dat = g; canh.add(g); canh.background = new T.Color(); canh.fog = new T.Fog(n.troi, 26, 92); sang = n; xaCanh?.bo(); xaCanh = CanhXa.tao(n, v.nen, { nhe }); canh.add(xaCanh.g); tg.dem(toi_);
      return true;
    };
    // Trời tối dần: k từ 0 (ban ngày) tới 1 (nửa đêm). Vùng vốn đã tối thì chỉ tối thêm một ít.
    tg.dem = (k) => {
      toi_ = k; if (!sang) return; const n = sang, m = k * (n.toi ? 0.4 : 1);
      const nuoc = dat?.getObjectByName("nuoc"); if (nuoc) nuoc.material.uniforms.dem.value = m; thapDen(m); canh.background.set(n.troi).lerp(new T.Color(0x14286a), m * 0.88); canh.fog.color.copy(canh.background); xaCanh?.dem(m); nang.color.set(n.nang).lerp(new T.Color(0x7f9dff), m * 0.95); troi.color.set(0xffffff).lerp(new T.Color(0x5f7cf5), m * 0.95);
      const that = CanhThat.co; troi.intensity = (n.toi ? 1.5 : that ? 1.55 : 2.1) * (1 - m * (that ? 0.12 : 0.42)); nang.intensity = (n.toi ? 1.4 : that ? 3.3 : 2.3) * (1 - m * (that ? 0.45 : 0.55)); // cảnh thật: nắng gắt hơn, bóng râm sâu hơn
    };
    const BONG = new T.CircleGeometry(0.3, 14).rotateX(-Math.PI / 2), VL_BONG = new T.MeshBasicMaterial({ color: 0x0c1a10, transparent: true, opacity: 0.3, depthWrite: false }); // máy yếu không đổ bóng thật thì lót một vệt tròn
    // Thêm nhân vật, quái, linh thú. lang: {x, z, r, loai} là đi lang thang trong vùng tròn, chỉ giẫm loại ô đó.
    tg.them = async (o) => {
      const so = lan, m = await MoHinh.tao(o.mo, { cao: o.cao || 1.15, mau: o.mau, ao: o.ao });
      if (so !== lan && !o.giu) { m.bo(); return null; }
      const e = { h: 0, vx: 0, vz: 0, toc: 0, ...o, m }; e.m.g.position.set(e.x, 0, e.z); e.m.g.rotation.y = e.h; { const b = (e.lot = new T.Mesh(BONG, VL_BONG)); b.visible = nhe; b.scale.setScalar(e.cao || 1.15); b.position.y = 0.03; m.g.add(b); } canh.add(m.g); vat.add(e); if (e.ten || e.nhan) tg.nhan(e, e.nhan || e.ten); return e;
    };
    tg.nhan = (e, chu, lop = e.lop || "") => { e.el ??= nhom.appendChild(document.createElement("div")); e.el.className = lop; e.el.textContent = chu; };
    tg.bo = (e) => { e.m?.bo(); e.el?.remove(); vat.delete(e); };
    // Đang tự đi thì lách qua người đứng giữa đường, khỏi kẹt.
    const vuong = (e, x, z) => L.chan(x, z, 0.28, e.boi) || (!(tg.tuDi && e === tg.ta) && [...vat].some((o) => o !== e && o.chan && Math.hypot(o.x - x, o.z - z) < 0.62 && Math.hypot(o.x - x, o.z - z) < Math.hypot(o.x - e.x, o.z - e.z)));
    // Đi theo hướng (dx, dz), vướng thì trượt theo cạnh.
    tg.di = (e, dx, dz, toc, dt) => {
      const l = Math.hypot(dx, dz); if (l < 0.05) { e.dangDi = 0; return false; }
      const b = toc * Math.min(1, l) * dt, nx = e.x + (dx / l) * b, nz = e.z + (dz / l) * b; let d = false;
      if (!vuong(e, nx, e.z)) { e.x = nx; d = true; } if (!vuong(e, e.x, nz)) { e.z = nz; d = true; }
      e.hd = Math.atan2(dx, dz); e.dangDi = d ? toc * Math.min(1, l) : 0; return d;
    };
    const xoay = (e, dt) => { if (e.hd === undefined) return; let d = ((e.hd - e.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; e.h += d * Math.min(1, dt * 12); };
    function lang(e, dt) {
      if (e.dich) { if (Math.hypot(e.dich[0] - e.x, e.dich[1] - e.z) < 0.25 || (e.luc -= dt) < 0) { e.dich = null; e.luc = 1 + Math.random() * 3; e.dangDi = 0; } else { const x = e.x, z = e.z, [a, b] = e.dich; tg.di(e, a - e.x > 0 ? Math.min(1, a - e.x) : Math.max(-1, a - e.x), b - e.z > 0 ? Math.min(1, b - e.z) : Math.max(-1, b - e.z), e.lang.toc || 1.3, dt); if (e.lang.loai && L.loai(e.x, e.z) !== e.lang.loai) { e.x = x; e.z = z; e.dich = null; e.luc = 0.4; e.dangDi = 0; } } }
      else if ((e.luc = (e.luc ?? Math.random() * 3) - dt) < 0) { const a = Math.random() * 6.3, r = Math.random() * e.lang.r; e.dich = [e.lang.x + Math.cos(a) * r, e.lang.z + Math.sin(a) * r]; e.luc = 4; }
    }
    tg.mat = mat;
    // Chỉ đường: tính khoảng cách mọi ô tới đích, mũi tên vàng dưới chân trỏ theo lối đi bộ được. Cỏ cao và cổng tính xa gấp bốn nên lối đi bám theo đường.
    const ten = new T.Mesh(new T.ConeGeometry(0.2, 0.5, 3).rotateX(Math.PI / 2).scale(1, 0.3, 1), new T.MeshBasicMaterial({ color: 0xffc928, fog: false })); ten.visible = false; canh.add(ten); let xaDich = null, noi = null;
    tg.dich = (o) => { // o: [x, z] hoặc null
      xaDich = null; noi = o; ganNhat = 1e9; if (!o || !L) return; const d = new Int16Array(L.W * L.H).fill(-1), hang = [[[Math.floor(o[0]), Math.floor(o[1])]]]; // hang[k]: các ô cách đích k
      for (let k = 0; k < hang.length; k++) for (const [x, z] of hang[k] || []) { if (d[z * L.W + x] >= 0) continue; d[z * L.W + x] = k; for (const [a, b] of KE) { const m = x + a, n = z + b, l = L.loai(m, n); if ((l !== 3 || tg.ta?.boi) && l !== 4 && d[n * L.W + m] < 0) (hang[k + (l === 2 || l === 6 ? 4 : 1)] ??= []).push([m, n]); } } xaDich = d;
    };
    const KE = [[1, 0], [-1, 0], [0, 1], [0, -1]], xa = (x, z) => (!xaDich || x < 0 || z < 0 || x >= L.W || z >= L.H ? -1 : xaDich[z * L.W + x]);
    const oKe = (x, z) => { let t = null, k = xa(x, z); for (const [a, b] of KE) { const n = xa(x + a, z + b); if (n >= 0 && n < k) { k = n; t = [x + a, z + b]; } } return t; }; // ô kế tiếp trên lối tới đích
    // Tự đi: nhắm ô xa nhất trên lối mà đi thẳng tới được. Tới nơi, hoặc hơn một giây không gần thêm được ô nào, thì dừng.
    let ket = 0, ganNhat = 0;
    function tuBuoc(ta, dt) {
      let o = [Math.floor(ta.x), Math.floor(ta.z)], nham = null; const con = xa(...o); if (ta.cong) return null; // đang đứng trong cổng, chờ sang vùng rồi đi tiếp
      if (con < ganNhat) { ganNhat = con; ket = 0; } else ket += dt; const cuoi = [noi?.[0] - ta.x, noi?.[1] - ta.z]; if (con < 0 || ket > 1.2 || (con === 0 && (tg.gan || Math.hypot(...cuoi) < 0.3))) { tg.tuDi = false; ket = 0; ganNhat = 1e9; return null; }
      if (con === 0) nham = cuoi; // đã vào ô đích: đi nốt tới đúng chỗ
      for (let i = 0; i < 6 && (o = oKe(...o)); i++) { const dx = o[0] + 0.5 - ta.x, dz = o[1] + 0.5 - ta.z, n = Math.ceil(Math.hypot(dx, dz) * 4); let thong = true; for (let j = 1; j <= n && thong; j++) thong = !vuong(ta, ta.x + (dx * j) / n, ta.z + (dz * j) / n); if (i && !thong) break; nham = [dx, dz]; }
      const l = Math.hypot(...nham) || 1, k = Math.min(1, l / (6.4 * tg.tocDo * dt)) / l; return { x: nham[0] * k, y: nham[1] * k, chay: true };
    }
    function chi(ta) {
      let x = Math.floor(ta.x), z = Math.floor(ta.z); ten.visible = xa(x, z) > 2 && !tg.dung; if (!ten.visible) return;
      for (let i = 0, o; i < 4 && (o = oKe(x, z)); i++) [x, z] = o;
      const g = Math.atan2(x + 0.5 - ta.x, z + 0.5 - ta.z), r = 1 + Math.sin(gio.value * 5) * 0.08; ten.position.set(ta.x + Math.sin(g) * r, 0.14, ta.z + Math.cos(g) * r); ten.rotation.y = g;
    }
    // Vừa sang vùng mới: máy quay tới ngay, đứng ở phía thoáng nhất và nhìn vào giữa vùng.
    tg.nhay = () => {
      const { x, z } = tg.ta; mat.x = x; mat.z = z; let hay = -1e9; const giua = Math.atan2(x - L.W / 2, z - L.H / 2);
      if (!khoa) for (let i = 0; i < 8; i++) { const a = giua + (i * Math.PI) / 4; let d = Math.cos(a - giua) * 2; for (let k = 1; k < 7; k++) if (L.loai(x + Math.sin(a) * k, z + Math.cos(a) * k) === 4) d -= 1.2; if (d > hay) { hay = d; goc = a; } }
      if (!khoa) ngh = 0.27; tuTay = 0; if (tg.ta.hd === undefined) tg.ta.h = goc + Math.PI;
    };
    // Việc diễn dần theo thời gian: viec(k) với k từ 0 tới 1.
    const viecs = []; tg.tung = (viec, dai) => new Promise((xong) => viecs.push({ viec, dai, t: 0, xong }));
    const VONG = new T.RingGeometry(0.8, 1, 32).rotateX(-Math.PI / 2);
    tg.vong = (x, z, mau = 0xffffff, r = 1.4) => { const m = new T.Mesh(VONG, new T.MeshBasicMaterial({ color: mau, transparent: true, depthWrite: false })); m.position.set(x, 0.07, z); canh.add(m); return tg.tung((k) => { m.scale.setScalar(0.2 + k * r); m.material.opacity = 0.8 * (1 - k); if (k >= 1) { m.removeFromParent(); m.material.dispose(); } }, 0.45); };
    // Khinh công: bay vọt theo hướng đang nhìn, qua được nước, đá, cây, mái nhà. Chỉ đáp xuống chỗ trống mà từ đó đi bộ về được. Trả về lời hứa xong khi chạm đất, hoặc null.
    tg.phi = (xa, cao) => {
      const e = tg.ta; if (!e || e.bay || tg.dung) return null; const a = e.hd ?? e.h, sx = Math.sin(a), sz = Math.cos(a), veDuoc = L.toi(e.x, e.z); let d = xa; while (d > 0.6 && (vuong(e, e.x + sx * d, e.z + sz * d) || !veDuoc(e.x + sx * d, e.z + sz * d))) d -= 0.25;
      if (d <= 0.6) d = 0; const x = e.x, z = e.z, h = cao * (0.55 + (0.45 * d) / xa); e.bay = true; e.h = a; tg.vong(x, z); return tg.tung((k) => { e.x = x + sx * d * k; e.z = z + sz * d * k; e.nhac = h * 4 * k * (1 - k); }, 0.42 + d * 0.055).then(() => { e.bay = false; e.nhac = 0; if (tg.ta === e) tg.vong(e.x, e.z, 0xfff0c0, 1.8); });
    };
    tg.buoc = (dt, dk) => {
      gio.value += dt; for (const x of [...viecs]) { x.t += dt; const k = Math.min(1, x.t / x.dai); x.viec(k); if (k >= 1) { viecs.splice(viecs.indexOf(x), 1); x.xong(); } }
      const ta = tg.ta; if (!L || !ta) return;
      if (tg.tuDi && dk && !tg.dung) { if (dk.x || dk.y) tg.tuDi = false; else dk = tuBuoc(ta, dt) || dk; }
      if (dk && !tg.dung && !ta.bay) { const s = Math.sin(goc), c_ = Math.cos(goc), [hx, hz] = tg.tuDi ? [dk.x, dk.y] : [dk.x * c_ + dk.y * s, dk.y * c_ - dk.x * s]; tuTay -= dt; // đẩy cần theo hướng máy quay đang nhìn
        if (khoa); else if (tuTay < 0 && !tg.tuDi) goc -= dk.x * dt * 0.75; else if (tuTay < 0 && ta.hd !== undefined) goc += (((ta.hd + Math.PI - goc) % 6.2832 + 9.4248) % 6.2832 - 3.1416) * Math.min(1, dt * 1.1);
        tg.di(ta, hx, hz, (dk.chay ? 6.4 : 4.2) * tg.tocDo, dt); const c = (v.cong || []).find((c) => ta.x > c.x && ta.x < c.x + c.r && ta.z > c.z && ta.z < c.z + c.s); if (c && !ta.cong) { ta.cong = true; tg.khiCong?.(c); } else if (!c) ta.cong = false; } else ta.dangDi = 0;
      let gan = null, kc = 1.45;
      for (const e of vat) {
        if (e.lang && !tg.dung) lang(e, dt);
        if (e.toi) { const k = Math.min(1, dt * 9), dx = e.toi[0] - e.x, dz = e.toi[1] - e.z, d = Math.hypot(dx, dz); if (d > 6) { e.x = e.toi[0]; e.z = e.toi[1]; } else { e.x += dx * k; e.z += dz * k; } e.dangDi = d > 0.05 ? 4 : 0; if (d > 0.05) e.hd = Math.atan2(dx, dz); }
        if (e.theo) { /* cho: [lệch phải, lùi sau] so với người đi trước */ const o = e.theo, [r, l] = e.cho || [0.75 + (e.cao || 1) * 0.35, 0.2], tx = o.x + Math.cos(o.h) * r - Math.sin(o.h) * l, tz = o.z - Math.sin(o.h) * r - Math.cos(o.h) * l, dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz); if (d > 9) { e.x = tx; e.z = tz; } if (d > (e.dangDi ? 0.15 : 0.6)) { const s = Math.min(1, d) * Math.max(3.6, (o.dangDi || 0) * 1.25); /* đi bên phải chủ, không đứng giữa chủ và máy quay */ e.x += (dx / d) * s * dt; e.z += (dz / d) * s * dt; e.hd = Math.atan2(dx, dz); e.dangDi = s; } else e.dangDi = 0; }
        xoay(e, dt); const g = e.m.g; g.position.x = e.x; g.position.z = e.z; g.position.y = (e.y || 0) + (e.nhac || 0); g.rotation.y = e.h;
        if (e.dien > 0) e.dien -= dt; else if (e.xa !== true) { e.m.choi(e.cuoi ? "ngoi" : e.bay ? "bay" : e.dangDi > 5 ? "chay" : e.dangDi > 0.1 ? "di" : "dung", { toc: e.dangDi > 0.1 ? Math.max(0.8, e.dangDi / (e.dangDi > 5 ? 5.5 : 3.2)) : 1 }); }
        const d = Math.hypot(e.x - ta.x, e.z - ta.z); e.xa = false; if (d < 24) e.m.buoc(dt); g.visible = d < 44;
        if (e.noi && e !== ta && d < kc) { kc = d; gan = e; }
      }
      for (const h of v.nha || []) if (h.noi) { const d = Math.hypot(h.x + (h.r >> 1) + 0.5 - ta.x, h.z + h.s + 0.4 - ta.z); if (d < kc) { kc = d; gan = h; } }
      tg.gan = gan; chi(ta);
      mat.x += (ta.x - mat.x) * Math.min(1, dt * 7); mat.z += (ta.z - mat.z) * Math.min(1, dt * 7);
      const doc = innerHeight > innerWidth, xa = (khoa ? khoa.xa * (doc ? 1.18 : 1) : doc ? 8.8 : 6.9) * thu * (ta.cuoi ? 1.16 : 1), y = 1.15 + (ta.y || 0) * 0.6 + (ta.nhac || 0) * 0.45;
      cam.position.set(mat.x + Math.sin(goc) * Math.cos(ngh) * xa, y + Math.sin(ngh) * xa, mat.z + Math.cos(goc) * Math.cos(ngh) * xa); cam.lookAt(mat.x, y + 0.5 - (khoa ? 0.5 : ngh * 0.4), mat.z); tam.set(mat.x, y, mat.z); xaCanh?.theo(cam, tam);
      const tx = mat.x - Math.sin(goc) * 7, tz = mat.z - Math.cos(goc) * 7; nang.target.position.set(tx, 0, tz); nang.position.set(tx - 9, 20, tz + 9);
    };
    tg.ve = () => {
      const w = innerWidth, h = innerHeight, tl = ren.getPixelRatio(); p3.copy(tam).project(cam); CanhXa.che.value.set(((p3.x + 1) / 2) * w * tl, ((p3.y + 1) / 2) * h * tl, cachDat(cam, tam), Math.min(w, h) * 0.3 * tl); tg.chieu(canh, cam); CanhXa.che.value.w = 0;
      for (const e of vat) if (e.el) { p3.set(e.x, (e.y || 0) + (e.cao || 1.15) + 0.28, e.z).project(cam); const an = p3.z > 1 || Math.abs(p3.x) > 1.1 || Math.abs(p3.y) > 1.1 || (tg.ta && Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z) > 17); e.el.hidden = an; if (!an) e.el.style.transform = `translate(${((p3.x + 1) / 2) * w}px, ${((1 - p3.y) / 2) * h}px) translate(-50%, -100%)`; }
    };
    // Bản đồ nhỏ: vẽ lưới ô vào một canvas.
    tg.banDo = (c) => { const g = c.getContext("2d"), n = NEN[v.nen] || NEN.co, mau = [n.dat, n.duong, "#" + new T.Color(n.co).getHexString(), "#3d9bd0", "#2f5a34", n.duong, "#ffd35a"]; c.width = L.W; c.height = L.H; for (let z = 0; z < L.H; z++) for (let x = 0; x < L.W; x++) { g.fillStyle = mau[L.loai(x, z)]; g.fillRect(x, z, 1, 1); } for (const h of v.nha || []) { g.fillStyle = "#" + new T.Color(h.mai ?? 0xd9573f).getHexString(); g.fillRect(h.x, h.z, h.r, h.s); } };
    return tg;
  }
  root.TheGioi = { luoi, ngau, noiVung, tao, NEN, vl, khoi, dungNha };
})(globalThis);
