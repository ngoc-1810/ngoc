const $ = id => document.getElementById(id);
const giamDong = matchMedia("(prefers-reduced-motion: reduce)").matches;
const chonLua = { noi: Object.values(NOI).flat().find(n=>n.khu==="sai-gon"), xe: "v4", mau: 0, cuLy: 402, troi: "ngay", do: Object.fromEntries(Object.keys(DO).map(k => [k, 0])) };
const DO_CHOI = ["canh","vien","heo","tem","yen","gu","ao","non","kinh","mam", "phuoc", "guong", "den", "gam"]; // món chỉ để đẹp, còn lại là đồ máy
const phim = {}, kep = (v, a, b) => Math.max(a, Math.min(b, v)), goc = a => Math.atan2(Math.sin(a), Math.cos(a));
const taoThe = (the, thuocTinh) => Object.assign(document.createElement(the), thuocTinh);
let danPho, giaoThong, bongNang;
let nang, nangG, THREE, ve, canh, may, pho, troi, muiTen, bongMo, quangDen, am;
let trangThai = "gara", toi, doiThu = [], gio = 0, demNguoc = 0; // gara, dem (đếm ngược), dua, xong

// ---------- Gara ----------
function oChon(cha, ten, ds, dang, doi) {
  ds.forEach(([giaTri, chu, phu, mau], i) => {
    const l = taoThe("label"), o = taoThe("input", { type: "radio", name: ten, value: giaTri, checked: giaTri === dang });
    l.append(o, chu || "");
    if (phu) l.append(taoThe("small", { textContent: phu }));
    if (mau) { l.style.setProperty("--m", mau); o.ariaLabel = `Màu ${i + 1}`; }
    o.onchange = () => doi(giaTri);
    cha.append(l);
  });
}
function veMau() {
  $("chon-mau").querySelectorAll("label").forEach(l => l.remove());
  oChon($("chon-mau"), "mau", XE[chonLua.xe].mau.map((m, i) => [i, "", "", m]), chonLua.mau, i => { chonLua.mau = i; rap(); });
}
function nhomO(cha, ten, chu, ds, dang, doi) {
  const f = taoThe("fieldset");
  f.append(taoThe("legend", { textContent: chu }));
  cha.append(f);
  oChon(f, ten, ds, dang, doi);
  return f;
}
function veGara() {
  dieuKhienSan();
  oChon($("phan"), "phan", [["gara","Gara"],["xe","Kho xe"],["may","Độ máy"],["choi","Đồ chơi"],["ban-do","Đường đua"]], "gara", k => {
    $("gara").dataset.phan=k;
    $("cot").scrollTop=0;
    if(k==="xe") document.querySelector("[name=xe]:checked").scrollIntoView({block:"nearest"});
  });
  const noi = Object.values(NOI).flat();
  for (const [chu, ds] of Object.entries(NOI).reverse()) {
    const f = nhomO($("p-noi"), "noi", chu, ds.map(n => [noi.indexOf(n), n.ten, n.phu]), noi.indexOf(chonLua.noi), i => { chonLua.noi = noi[i]; doiKhu(); });
    if (ds[0].thang) nhomO(f, "cuLy", "Cự ly", [[402, "402 m"], [1000, "1.000 m"], [2000, "2.000 m"]], chonLua.cuLy, v => { chonLua.cuLy = v; if (chonLua.noi.thang) doiKhu(); });
  }
  nhomO($("p-troi"), "troi", "Trời", [["ngay", "Buổi sáng", "Đông đúc"], ["chieu", "Chiều tối", "Vừa phải"], ["dem", "Đêm khuya", "Rất vắng"]], chonLua.troi, k => { chonLua.troi = k; datTroi(); });
  const nhom = {};
  for (const [k, x] of Object.entries(XE)) (nhom[x.nhom] ??= []).push([k, x.ten, x.ghiChu]);
  for (const [chu, ds] of Object.entries(nhom)) nhomO($("p-xe"), "xe", chu, ds, chonLua.xe, doiXe);
  for (const [k, d] of Object.entries(DO)) nhomO($(DO_CHOI.includes(k) ? "p-choi" : "p-may"), k, d.ten, d.chon.map((m, i) => [i, m.ten]), chonLua.do[k], i => { chonLua.do[k] = i; if(["non","ao","kinh"].includes(k))hienNguoi(true); rap(); }).dataset.mon = k;
  veMau();
}
function rap() {
  const xe = rapXe(chonLua.xe, chonLua.do), toc = tocToiDa(xe), r = doXe(xe);
  $("bang-so").replaceChildren(...toc.map((_, i) => taoThe("td", { textContent: `Số ${i + 1}` })));
  $("bang-toc").replaceChildren(...toc.map(v => taoThe("td", { textContent: Math.round(v) })));
  $("bang").hidden = !!xe.cvt;
  bangXe(xe,r);
  document.querySelector('[data-mon="con"] legend').textContent = xe.cvt ? DO.con.tenGa : DO.con.ten;
  document.querySelector('[data-mon="sen"] legend').textContent = xe.cvt ? DO.sen.tenGa : DO.sen.ten;
  if (!pho) return;
  const cu = toi;
  toi = taoTay(xe, xe.mau[chonLua.mau]);
  if (cu) boTay(cu);
  xepHang(toi, 0);
}

// ---------- Xe trong cảnh ----------
function taoTay(xe, mau, ao) {
  const mh = taoMoHinh(THREE, xe, mau, ao), ngoai = new THREE.Group(), nghiengG = new THREE.Group();
  if(!ao){mh.dongHo=taoDongHo(THREE,xe);mh.guong=guongChieuHau(THREE,{xe});mh.g.add(mh.dongHo.nhom,mh.guong)}
  const tam = (map, w, h, x, y, opacity, them) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity, ...them }));
    m.position.set(x, y, 0);
    return m;
  };
  const den = tam(quangDen, 13, 6, 8, .03, .5, { blending: THREE.AdditiveBlending });
  den.material.color.set(xe.mon.den.mau);
  const gam = xe.mon.gam.mau && tam(quangDen, 3.4, 2.2, .6, .025, 1, { blending: THREE.AdditiveBlending });
  if (gam) { gam.material.color.set(xe.mon.gam.mau); ngoai.add(gam); }
  nghiengG.add(mh.g);
  ngoai.add(nghiengG, tam(bongMo, 3.3, 1.45, .6, .015, 1), tam(bongMo, 1, .52, 0, .019, 1), tam(bongMo, 1, .52, 1.22*(xe.to||1), .019, 1), den);
  canh.add(ngoai);
  return { xe, mh, ngoai, nghiengG, den, gam, s: taoTrangThai(xe) };
}
function boTay(t) {
  t.ngoai.removeFromParent();
  giaiPhong(t.ngoai);
}
function giaiPhong(nhom){
  nhom.traverse(o=>{
    o.geometry?.dispose();
    if(o.material?.map && !o.material.map.userData.chung && ![bongMo,quangDen].includes(o.material.map))o.material.map.dispose();
    o.material?.dispose?.();
  });
}
// Xếp xe ở vạch xuất phát: 0 là bạn, 1 đến 3 là đối thủ. Bạn ở hàng sau để không ai che máy quay.
function xepHang(t, i) {
  // Đo từ vạch đầu thay vì dùng điểm cuối của vòng (có thể cách vạch chỉ vài cm).
  const dua=pho.lo.length>0,lui=dua&&i<2?1:0,p=dua?diem(pho.dau):pho.cho;
  const le=(dua&&i%2===0?-1:1)*Math.min(dua?1.5:3,p[2]/4);
  const x=p[0]-Math.sin(p[3])*le-4*lui*Math.cos(p[3]),z=p[1]+Math.cos(p[3])*le-4*lui*Math.sin(p[3]);
  Object.assign(t, { x,z, huong: p[3], lai: 0, nghieng: 0, nga: 0, le, qd: -lui * 4, i: dua ? (pho.dau-lui+pho.lo.length)%pho.lo.length : 0, lac: 0, xong: 0, di: 0, s: taoTrangThai(t.xe) });
  datXe(t, 0);
}
// Điểm thứ i trên đường đua: vòng kín thì quay lại đầu, đường một chiều thì dừng ở hai đầu.
const diem = i => { const n = pho.lo.length; return pho.lo[pho.vong ? ((i % n) + n) % n : kep(i, 0, n - 1)]; };
function datXe(t, dt) {
  const { s, mh } = t, boc = s.goc > .03 || s.keoLuc > .1;
  t.ngoai.position.set(t.x, 0, t.z);
  t.ngoai.rotation.y = -t.huong;
  t.nghiengG.rotation.x = t.nghieng;
  mh.g.rotation.z = s.goc;
  mh.hau.color.set((t===toi?phim.phanh:s.a < -2)?"#ff8c73":"#ff2419");
  if (t.gam && t.xe.mon.gam.doi) t.gam.material.color.setHSL(performance.now() / 4000 % 1, 1, .55);
  t.den.material.opacity = .27 * (kho.sangDen ?? 1) * Math.max(0, 1 - s.goc * 3);
  mh.banh[0].rotation.z -= s.v * dt / mh.ban;
  mh.banh[1].rotation.z -= s.v * dt / mh.ban * (s.goc > .05 ? .4 : 1);
  const nghiengNguoi = boc ? .045 - s.goc * .07 : kep(-s.v/850 + s.a*.002,-.06,.02);
  mh.nguoi.rotation.z += (nghiengNguoi - mh.nguoi.rotation.z) * Math.min(1,dt*8);
  mh.nguoi.rotation.x += (t.nghieng*.12-mh.nguoi.rotation.x) * Math.min(1,dt*6);
  mh.mu.rotation.y=-t.lai*.23;
  mh.mu.rotation.x=-t.nghieng*.32;
  mh.mu.rotation.z= -.24*s.goc + kep(s.a*.006,-.08,.06);
  mh.thanTren.rotation.x=t.nghieng*.115;
  if(!dt){mh.nguoi.rotation.set(0,0,0);mh.thanTren.visible=true;if(mh.dongHo)mh.guong.visible=mh.dongHo.nhom.visible=false;}
}

// ---------- Khu phố ----------
let luot = 0; // lần chọn mới nhất; lần cũ tải xong muộn thì bỏ
async function doiKhu() {
  const noi = chonLua.noi, so = ++luot, cu = pho;
  $("vao-dua").disabled = true;
  $("tai").textContent = noi.khu ? "Đang dựng phố…" : "Đang tải bản đồ thật…";
  let moi;
  try {
    if (noi.khu) {
      if (!BAN_DO[noi.khu]) await new Promise(xong => document.head.append(taoThe("script", { src: `ban-do/${noi.khu}.js`, onload: xong, onerror: xong })));
      await new Promise(r => setTimeout(r, 30)); // cho dòng chữ kịp hiện
      if (so !== luot) return;
      gieo(7);
      moi = dungPho(THREE, BAN_DO[noi.khu]);
    } else moi = await moNoi(noi);
  } catch (e) {
    console.error(e);
    if (so === luot) { setTimeout(()=>{if(so===luot && pho)$("tai").textContent=""},4500); if(pho){chonLua.noi=pho.noi;document.querySelectorAll("[name=noi]").forEach(o=>o.checked=Object.values(NOI).flat()[o.value]===pho.noi)} $("tai").textContent = e.khongDuong ? "Chỗ này không có đường cho xe chạy. Chọn chỗ khác nhé." : "Không tải được bản đồ. Kiểm tra mạng rồi chọn lại, hoặc chọn Hồ Gươm, Cầu Rồng, Bến Thành."; $("vao-dua").disabled = !pho; }
    return;
  }
  if (so !== luot) { moi.bo ? moi.bo() : boPho(moi.nhom); return; }
  if (cu) { canh.remove(cu.nhom); cu.bo ? cu.bo() : boPho(cu.nhom); }
  pho = moi;
  pho.noi=noi;
  canh.add(pho.nhom);
  if (pho.lo.length) { // tốc độ vào cua cho đối thủ: cua gắt thì phải hãm từ xa
    const n = pho.lo.length;
    pho.toc = pho.lo.map((_, i) => Math.sqrt(5.6 * 20 / Math.max(.013, Math.abs(goc(diem(i + 3)[3] - diem(i - 2)[3])))));
    for (let k = (pho.vong ? 2 : 1) * n; k--;) { const i = k % n; pho.toc[i] = Math.min(pho.toc[i], Math.sqrt(pho.toc[pho.vong ? (i + 1) % n : Math.min(n - 1, i + 1)] ** 2 + 2 * 5 * 4)); }
  }
  veBanDo();
  datTroi();
  rap();
  $("vao-dua").textContent = pho.lo.length ? "Vào đua" : "Chạy";
  $("tai").textContent = "";
  $("vao-dua").disabled = false;
}
// Mở một chỗ bất kỳ trên thế giới, kèm đường đua nếu chỗ đó có mốc.
async function moNoi(noi) {
  const tg = taoTheGioi(THREE, ...(noi.toa || noi.moc[0]), !!noi.moc);
  if (noi.moc) {
    tg.vong = !!noi.vong;
    tg.lo = chiaDeu(await tg.timDuong(noi.moc, tg.vong), tg.vong);
    if (!tg.vong) { // chừa chỗ lấy đà và chỗ phanh sau vạch đích
      tg.dau = 6;
      if (noi.thang) tg.lo.length = Math.min(tg.lo.length, 6 + Math.round((chonLua.cuLy + 600) / 4));
    }
    tg.dai = tg.vong ? tg.lo.length * 4 : noi.thang ? chonLua.cuLy : (tg.lo.length - 6 - 30) * 4;
    const p = tg.lo[tg.dau];
    await tg.moO(p[0], p[1], p[3]);
    return tg;
  }
  await tg.moO(0, 0);
  tg.cho = duongGanNhat(tg, 0, 0);
  if (!tg.cho) { tg.bo(); throw Object.assign(new Error("không có đường"), { khongDuong: true }); }
  return tg;
}
// Chỗ đặt xe trên con đường gần (x, z) nhất: [x, z, bề rộng, hướng].
function duongGanNhat(p, x, z, huong = 0) {
  let tot = [1e9];
  for (const d of p.duong) for (let i = 1; i < d.p.length; i++) {
    const [ax, az] = d.p[i - 1], dx = d.p[i][0] - ax, dz = d.p[i][1] - az, t = kep(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), kc = Math.hypot(x - ax - dx * t, z - az - dz * t) + (d.r < 5 ? 120 : d.r < 8 ? 30 : 0);
    if (kc < tot[0]) { let h = Math.atan2(dz, dx); if (!d.mot && Math.cos(h - huong) < 0) h += Math.PI; tot = [kc, [ax + dx * t, az + dz * t, d.r, goc(h)]]; }
  }
  return tot[1];
}
let nenBanDo;
const TL = .8; // điểm ảnh trên mỗi mét của bản đồ nhỏ
function veBanDo() {
  const [x0, z0, x1, z1] = pho.khung;
  nenBanDo = Object.assign(taoThe("canvas", { width: (x1 - x0) * TL, height: (z1 - z0) * TL }), { x0, z0 });
  const g = nenBanDo.getContext("2d"), net = (ds, mau, day) => { g.strokeStyle = mau; g.lineWidth = day; g.beginPath(); ds.forEach(q => g.lineTo(q[0], q[1])); g.stroke(); };
  g.scale(TL, TL); g.translate(-x0, -z0); g.lineJoin = g.lineCap = "round";
  g.fillStyle = "#1d5f8c";
  for (const [p] of pho.nuocPoly) { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.fill(); }
  for (const d of pho.duong) net(d.p, "#5d7589", d.r);
  if (pho.lo.length) net(pho.vong ? [...pho.lo, pho.lo[0]] : pho.lo, "#7cc7f7", 11);
}

// ---------- Vào đua ----------
function vaoDua() {
  canh.add(toi.ngoai);
  toi.mh.nguoi.visible=toi.den.visible=true;
  am ??= taoAmThanh();
  am.ac.resume();
  $("ket-qua").close();
  $("tai").textContent="";
  document.body.className = "";
  $("pho").textContent = $("lon").textContent = "";
  doiThu.forEach(boTay);
  xepHang(toi, 0);
  const mau = XE[chonLua.xe].mau;
  doiThu = !pho.lo.length ? [] : [.9, .95, .99].map((gioi, i) => Object.assign(taoTay(rapXe(chonLua.xe, chonLua.do), mau[(chonLua.mau + i + 1) % mau.length], ["#6b2d2d", "#2f5a3a", "#5a4a86"][i]), { gioi }));
  doiThu.forEach((t, i) => xepHang(t, i + 1));
  document.body.classList.toggle("tu-do", !pho.lo.length);
  document.body.classList.toggle("tay-ga", !!toi.xe.cvt);
  trangThai = pho.lo.length ? "dem" : "dua"; demNguoc = 3.6; gio = 0;
  Object.assign(toi, { boc: 0, bocDai: 0, bocNhat: 0, tocNhat: 0 });
  may.userData.huong = toi.huong;
  danPho??=taoDanPho(THREE,canh,bongMo,quangDen);
  giaoThong=taoGiaoThong(pho,danPho,chonLua.troi,toi);
  giaoThong.capNhat(0,doiThu);
}
function veGaraLai() {
  $("ket-qua").close();
  doiThu.forEach(boTay);
  doiThu = [];
  am?.tiengPho();
  giaoThong=null;
  trangThai = "gara";
  if(net<1){net=1;giat=0;coMan()}
  document.body.className = "gara";
  for (const k in phim) phim[k] = 0;
  xepHang(toi, 0);
  xem.daVe=null;
}
function dap(huong) {
  if (trangThai !== "gara" && !toi.nga && dapSo(toi.s, toi.xe, huong)) am.so();
}
function nga(chu) {
  toi.nga = 2;
  am.nga();
  $("lon").textContent = chu;
}
function veDuong() { // dựng xe lại ở vòng đua, vào sẵn số 1
  const p = pho.lo.length ? pho.lo[toi.i] : duongGanNhat(pho, toi.x, toi.z, toi.huong), s = taoTrangThai(toi.xe);
  if (!p) return veGaraLai();
  s.so = 1; s.vt = toi.xe.hop.indexOf(1);
  Object.assign(toi, { x: p[0], z: p[1], huong: p[3], nghieng: 0, nga: 0, lai: 0, boc: 0, bocDai: 0, s });
  may.userData.huong = p[3];
  $("lon").textContent = "";
}

function buocToi(dt) {
  const t = toi, s = t.s, di = trangThai !== "dem", c = Math.cos(t.huong), n = Math.sin(t.huong);
  if (t.nga) {
    t.nga -= dt;
    s.v = Math.max(0, s.v - 9 * dt); s.ga = 0; s.tua += (1200 - s.tua) * dt * 3; s.goc = Math.max(0, s.goc - dt * 3);
    t.nghieng += (1.35 * Math.sign(t.nghieng || 1) - t.nghieng) * Math.min(1, dt * 7);
    if (!pho.chamNha(t.x + c * 1.3, t.z + n * 1.3)) { t.x += c * s.v * dt; t.z += n * s.v * dt; }
    if (t.nga <= 0) veDuong();
    return;
  }
  const d = t.d = pho.tim(t.x, t.z), giuSo = s.so;
  if (!di) s.so = 0; // đèn chưa xanh thì bóp côn, chỉ rồ ga
  const loi = tienXe(s, t.xe, { ga: phim.ga, phanh: phim.phanh, keo: !!phim.keo && di, can: d.kc > 0 ? Math.min(2.2, .5 + d.kc * .3) * Math.min(1, s.v / 8) : 0 }, dt);
  s.so = giuSo;
  if (loi) return nga("Lật xe!");
  t.lai += ((phim.phai || 0) - (phim.trai || 0) - t.lai) * Math.min(1, dt * 7);
  const lui = s.v < .1 && phim.phanh && !phim.ga && di, v = lui ? -1.2 : s.v; // đứng yên giữ phanh thì dắt lùi
  const quay = t.lai * Math.min(Math.abs(v) / 3.2, (s.goc > .05 ? 2.4 : 7.8 * t.xe.bamDuong) / Math.max(v, 1)) * (lui ? -1 : 1);
  t.huong = goc(t.huong + quay * dt);
  t.nghieng += (Math.atan(quay * v / G) - t.nghieng) * Math.min(1, dt * 8);
  let x = t.x + c * v * dt, z = t.z + n * v * dt;
  const mui = lui ? -.4 : 1.45;
  if(di&&!lui&&s.v>0&&giaoThong){
    const gioiHan=giaoThong.canDuong(x+c*mui,z+n*mui,t.huong);
    if(s.v>gioiHan){
      s.v=Math.min(s.v,gioiHan+.85);
      x=t.x+c*s.v*dt;z=t.z+n*s.v*dt;
    }
  }
  if (d.kc > -.4 && pho.chamNha(x + c * mui, z + n * mui)) { if (s.v > 7) nga("Tông nhà!"); else s.v = 0; }
  else if (d.kc > 2.6 && pho.chamNuoc(x, z)) nga("Rớt xuống nước!");
  else if (pho.ngoai(x, z)) { if (pho.capNhat) s.v = 0; else veDuong(); } // ô phía trước chưa tải xong thì dừng chờ
  else { t.x = x; t.z = z; }
  if (s.goc > .12) { t.boc += dt; t.bocDai += s.v * dt; t.bocNhat = Math.max(t.bocNhat, t.boc); } else if (!s.goc) t.boc = t.bocDai = 0;
  t.tocNhat = Math.max(t.tocNhat, s.v * 3.6);
  t.di += s.v * dt;
  if (pho.lo.length) tinhTien(t);
}
// Vị trí trên vòng đua: chỉ dò quanh chỗ cũ nên chạy tắt không được tính.
function tinhTien(t) {
  const n = pho.lo.length;
  let gan = 1e9, k = 0;
  for (let j = -6; j < 26; j++) { if (!pho.vong && (t.i + j < 0 || t.i + j >= n)) continue; const p = diem(t.i + j), kc = (p[0] - t.x) ** 2 + (p[1] - t.z) ** 2; if (kc < gan) { gan = kc; k = j; } }
  t.lac = Math.sqrt(gan);
  if (t.lac < 26) { t.i = (t.i + k + n) % n; t.qd += k * 4; }
}
function buocDoiThu(t, dt) {
  const n = pho.lo.length, o = Math.floor(t.qd / 4), i = o + pho.dau, u = t.qd / 4 - o, p = diem(i), q = diem(i + 1), s = t.s;
  if (trangThai === "dem") return;
  const muon = pho.toc[pho.vong ? (i + 1 + n) % n : kep(i + 1, 0, n - 1)] * t.gioi;
  tuSo(s, t.xe);
  tienXe(s, t.xe, { ga: !t.xong && s.v < muon ? t.gioi : 0, phanh: t.xong || s.v > muon + 1 ? .75 : 0 }, dt);
  s.goc = Math.min(s.goc, .3);
  t.qd += s.v * dt;
  const h = p[3] + goc(q[3] - p[3]) * u, quay = goc(h - t.huong) / dt, le = t.le * kep(p[2] / 7, .4, 1.2);
  t.huong = h;
  t.x = p[0] + (q[0] - p[0]) * u - Math.sin(h) * le;
  t.z = p[1] + (q[1] - p[1]) * u + Math.cos(h) * le;
  t.nghieng += (kep(Math.atan(quay * s.v / G), -.8, .8) - t.nghieng) * Math.min(1, dt * 5);
  if (!t.xong && t.qd >= pho.dai) t.xong = gio;
}

// ---------- Màn hình ----------
const so1 = v => v.toFixed(1).replace(".", ","), chuGio = t => `${Math.floor(t / 60)}:${so1(t % 60).padStart(4, "0")}`;
const dat = (id, chu) => { if ($(id).textContent !== chu) $(id).textContent = chu; };
const cham = matchMedia("(pointer: coarse)");
let nhacTu = 0, nhacCu = "";
function loiNhac(dt) {
  const s = toi.s, len = cham.matches ? "Lên số" : "E", ve_ = cham.matches ? "Về số" : "Q";
  let chu = "", ngay = true; // ngay: hiện liền, không chờ
  if (toi.nga || trangThai === "xong") chu = "";
  else if (pho.capNhat && pho.ngoai(toi.x + Math.cos(toi.huong) * 3, toi.z + Math.sin(toi.huong) * 3)) chu = "Đang tải đường phía trước…";
  else if (!s.so) chu = `Đang ở số N. Bấm ${toi.xe.con ? ve_ : len} để vào số 1`;
  else if (trangThai === "dem") chu = toi.xe.cvt ? "Chờ đèn" : "Vào số 1 rồi, chờ đèn";
  else if (toi.boc > .25) chu = `Bốc đầu ${so1(toi.boc)} giây, ${Math.round(toi.bocDai)} m`;
  else if (toi.lac > 26) chu = cham.matches ? "Lạc đường. Chạm vào đây để về vòng đua" : "Lạc đường. Bấm R để về vòng đua";
  else {
    ngay = false;
    if (toi.xe.cvt) chu = "";
    else if (s.tua > toi.xe.cat - 400 && s.ga > .8 && s.so < toi.xe.ti.length) chu = `Hết số ${s.so} rồi, lên số (${len})`;
    else if (s.so > 1 && s.ga > .8 && s.v < vTheoTua(toi.xe, s.so, toi.xe.bam)) chu = `Máy ì, về số (${ve_})`;
  }
  nhacTu = chu === nhacCu ? nhacTu + dt : 0;
  nhacCu = chu;
  dat("nhac", ngay || nhacTu > .45 ? chu : "");
  $("nhac").style.pointerEvents = toi.lac > 26 ? "auto" : "";
}
let luc = 0;
function veHud(dt) {
  const s = toi.s, truocToi = d => d.xong || toi.xong ? (d.xong || 1e9) < (toi.xong || 1e9) : d.qd > toi.qd;
  toi.hang = 1 + doiThu.filter(truocToi).length;
  const hang = `${toi.hang}<small>/${doiThu.length + 1}</small>`;
  if ($("hang").innerHTML !== hang) $("hang").innerHTML = hang;
  $("gio").innerHTML = !pho.lo.length ? `${so1(toi.di / 1000)} km` : `${chuGio(gio)} <i>còn ${so1(Math.max(0, pho.dai - toi.qd) / 1000)} km</i>`;
  if (pho.tenPho) { if ((luc += dt) > .3) { luc = 0; const ten = pho.tenPho(toi.x, toi.z); if (ten) dat("pho", ten); } }
  else if (toi.d?.kc < 6 && toi.d.d.ten) dat("pho", toi.d.d.ten);
  dat("toc", String(Math.round(s.v * 3.6)));
  dat("so", toi.xe.cvt ? "D" : s.so ? String(s.so) : "N");
  $("kim").style.strokeDasharray = `${kep(s.tua / toi.xe.cat * 92, 0, 100)} 200`;
  $("dong-ho").classList.toggle("cat", s.tua > toi.xe.cat - 400);
  loiNhac(dt);
  const g = $("ban-do").getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 300, 300);
  g.translate(150, 150); g.rotate(-may.userData.huong - Math.PI / 2);
  g.drawImage(nenBanDo, -(toi.x - nenBanDo.x0) * TL, -(toi.z - nenBanDo.z0) * TL);
  g.fillStyle = "#ffd66b";
  for (const t of doiThu) { g.beginPath(); g.arc((t.x - toi.x) * TL, (t.z - toi.z) * TL, 7, 0, 7); g.fill(); }
  g.rotate(toi.huong); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(13, 0); g.lineTo(-9, 9); g.lineTo(-5, 0); g.lineTo(-9, -9); g.fill();
}
function datMay(dt, t) {
  const u = may.userData, doc = innerHeight > innerWidth;
    u.huong = goc(u.huong + goc(toi.huong - u.huong) * Math.min(1, dt * 4.5));
  const nguoiLai=gocLai&&!toi.nga;
  toi.mh.thanTren.visible=!nguoiLai;
  toi.mh.guong.visible=toi.mh.dongHo.nhom.visible=nguoiLai;
  document.body.classList.toggle("tren-xe",nguoiLai);
  if(nguoiLai)datMat(toi,may,doc,dt,t);
  else{
    const v = toi.s.v, r = (doc ? 5.25 : 4.35) + v * .03, c = Math.cos(u.huong), n = Math.sin(u.huong), rung = giamDong ? 0 : Math.min(.025, v * .0007), hong = Math.min(1, toi.s.goc * 1.6) * 2.1; // bốc đầu thì máy quay lách sang bên cho thấy bánh trước
    may.position.set(toi.x + c * (.6 - r) - n * hong + (Math.random() - .5) * rung, (doc ? 2.15 : 1.8) + (Math.random() - .5) * rung, toi.z + n * (.6 - r) + c * hong);
    may.lookAt(toi.x + c * 5, 1 + toi.s.goc * .5, toi.z + n * 5);
    if (!giamDong) may.rotateZ(toi.nghieng*.095);
    may.fov = (doc ? 70 : 60) + (giamDong ? 0 : Math.min(16, v * .42));
  }
  may.updateProjectionMatrix();
  troi.position.copy(may.position);
}
function datMuiTen(t) { // mũi tên chỉ đường nằm trên mặt đường phía trước
  muiTen.visible = trangThai !== "gara" && pho.lo.length > 0;
  if (!muiTen.visible) return;
  const M = new THREE.Matrix4();
  for (let k = 0; k < 9; k++) { const p = diem(Math.ceil(toi.i / 3) * 3 + 3 + k * 3); muiTen.setMatrixAt(k, M.makeRotationY(-p[3]).setPosition(p[0], .04, p[1])); }
  muiTen.instanceMatrix.needsUpdate = true;
  muiTen.material.opacity = .8 + (giamDong ? 0 : Math.sin(t / 160) * .15);
}

let truoc = 0, du = 0, giat = 0, net = 1;
function khung(t) {
  requestAnimationFrame(khung);
  const that = (t - truoc) / 1000, dt = Math.min(.1, that);
  truoc = t;
  if (!pho) return;
  if(trangThai==="gara"){
    if(pho.nhom.visible)am?.cap(toi.s,toi.xe,false);
    pho.nhom.visible=false;
    veSan();
    return;
  }
  pho.nhom.visible=true;
  if (!$("the-gioi").open) {
    if (trangThai === "dem") {
      demNguoc -= dt;
      const chu = demNguoc <= .6 ? "ĐI!" : String(Math.ceil(demNguoc - .6));
      if ($("lon").textContent !== chu) { $("lon").textContent = chu; am.bip(chu === "ĐI!"); }
      if (demNguoc <= .6) { trangThai = "dua"; setTimeout(() => { if ($("lon").textContent === "ĐI!") $("lon").textContent = ""; }, 900); }
    }
    for (du += dt; du >= 1 / 120; du -= 1 / 120) {
      if (trangThai === "dua") gio += 1 / 120;
      buocToi(1 / 120);
      for (const d of doiThu) buocDoiThu(d, 1 / 120);
    }
    datXe(toi, dt);
    doiThu.forEach(d => datXe(d, dt));
    veHud(dt);
    if (trangThai === "dua" && pho.lo.length && toi.qd >= pho.dai) ketThuc();
    const doiO=pho.capNhat?.(toi.x, toi.z, toi.huong);
    if(doiO){veBanDo();datTroi()}
    giaoThong?.capNhat(dt,doiThu,doiO,gocLai);
  }
  am?.cap(toi.s, toi.xe, trangThai !== "gara" && !toi.nga && !document.hidden && !$("the-gioi").open);
  am?.tiengPho(!document.hidden&&!$("the-gioi").open?giaoThong?.xe:[],toi);
  kho.nuoc?.map.offset.set(t / 60000, t / 90000);
  datMay(dt, t);
  datMuiTen(t);
  capNang();
  soiGuong(toi,t);
  ve.render(canh, may);
  // Máy yếu thì giảm độ nét cho đỡ giật.
  giat = that > .03 && that < .5 ? giat + 1 : Math.max(0, giat - .5);
  if (giat > 50 && net > .5) { net *= .8; giat = 0; coMan(); }
}
function ketThuc() {
  toi.xong = gio;
  veHud(0);
  for (const k in phim) phim[k] = 0;
  trangThai = "xong";
  $("nhac").textContent = "";
  $("ket-qua").querySelector("h2").textContent = toi.hang === 1 ? "Về nhất!" : `Về thứ ${toi.hang}`;
  $("ket-qua").querySelector("dl").innerHTML = [["Thời gian", chuGio(gio)], ["Tốc độ cao nhất", `${Math.round(toi.tocNhat)} km/h`], ["Bốc đầu lâu nhất", toi.bocNhat ? `${so1(toi.bocNhat)} giây` : "Chưa bốc"]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  $("ket-qua").showModal();
}
function coMan() {
  xem.daVe=null;
  ve.setPixelRatio(Math.min(devicePixelRatio, 1.75) * net);
  ve.setSize(innerWidth, innerHeight, false);
  may.aspect = innerWidth / innerHeight;
}

// Đổ bóng trên lớp nền phẳng, tập trung bóng ở 45 m đường ngay trước xe.
function capNang(){
  const bat=chonLua.troi!=="dem" && net>.65;
  if(nang.castShadow!==bat){
    nang.castShadow=bat;
    bongNang.visible=bat;
  }
  const [,,x,y,z]=TROI[chonLua.troi].nang;
  const a=Math.round(toi.x+Math.cos(toi.huong)*17), b=Math.round(toi.z+Math.sin(toi.huong)*17);
  nang.target.position.set(a,0,b);
  nang.position.set(a+x*75,y*75,b+z*75);
  bongNang.position.set(a,.009,b);
  bongNang.material.opacity=chonLua.troi==="ngay"?.39:.21;
}
// ---------- Trời ----------
// chan: chân trời, cao: đỉnh trời, cam: ráng chiều; lop: độ sáng mặt đường, dem: độ sáng cửa sổ và biển hiệu.
const TROI = {
  ngay: { chan: "#c3d8e6", cao: "#2f74bd", cam: "#fff3d6", nang: [0xfff1d8, 2.9, -.5, .9, .35], vom: [0xd4e6fa, 0x8d8371, 2.1], lop: 1.45, dem: .05, den: 0 },
  chieu: { chan: "#b28880", cao: "#173a6b", cam: "#ffb27c", nang: [0xffb27a, 2.1, -1, .55, .35], vom: [0xa9c6f0, 0x6a5240, 1.7], lop: .84, dem: 1, den: 1 },
  dem: { chan: "#1d2a3d", cao: "#060d1c", cam: "#5a4438", nang: [0x8fb0e8, .45, -.6, .8, .3], vom: [0x5f7fb0, 0x3a3128, .75], lop: .5, dem: 1.25, den: 1 },
};
function datTroi() {
  if (!troi) return;
  const t = TROI[chonLua.troi], c = new THREE.Color(), [chan, cao, cam] = [t.chan, t.cao, t.cam].map(m => new THREE.Color(m)), p = troi.geometry.attributes.position, m = troi.geometry.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = kep(p.getY(i) / 400, 0, 1), tay = kep(-p.getX(i) / 400, 0, 1) ** 2 * kep(1 - y * 3, 0, 1) * kep(y * 14, 0, 1);
    c.copy(chan).lerp(cao, Math.min(1, y * 1.7)).lerp(cam, tay * .9);
    m.setXYZ(i, c.r, c.g, c.b);
  }
  m.needsUpdate = true;
  canh.fog.color.copy(chan);
  nang.color.set(t.nang[0]); nang.intensity = t.nang[1]; nang.position.set(...t.nang.slice(2));
  nangG.color.set(t.vom[0]); nangG.groundColor.set(t.vom[1]); nangG.intensity = t.vom[2];
  kho.sangLop = t.lop; kho.sangBien = t.dem < .5 ? 0xffffff : 0xd9d9d9;
  for (const [vl, mau] of kho.mauLop) vl.color.copy(mau).multiplyScalar(t.lop);
  for (const vl of kho.phatSang || []) vl.emissiveIntensity = t.dem;
  if(kho.cuaTiem){
    const {tang1,mo,sang,dong}=kho.cuaTiem;
    const khuya=chonLua.troi==="dem";
    tang1.map=khuya?dong:mo;
    tang1.emissiveMap=khuya?dong:sang;
    if(khuya)tang1.emissiveIntensity=.24;
    pho?.nhom.traverse(o=>{if(o.userData.khanGia)o.visible=!khuya});
  }
  if (kho.quang) kho.quang.opacity = t.den*.32;
  kho.sangDen = t.den ? 1 : .25; // đèn pha ban ngày mờ hẳn
}

// ---------- Bản đồ thế giới ----------
let bdTG, ghim;
async function moBanDo() {
  const hop = $("the-gioi"), bao = chu => { $("tg-bao").textContent = chu; };
  for (const k in phim) phim[k] = 0;
  hop.showModal();
  const day = pho?.nguoc && toi ? pho.nguoc(toi.x, toi.z) : chonLua.noi.toa || [10.90396, 106.84979];
  try {
    if (!window.maplibregl) {
      bao("Đang tải bản đồ…");
      document.head.append(taoThe("link", { rel: "stylesheet", href: "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css" }));
      await new Promise((r, loi) => document.head.append(taoThe("script", { src: "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js", onload: r, onerror: loi })));
    }
  } catch { return bao("Không tải được bản đồ. Kiểm tra mạng rồi mở lại."); }
  if (!bdTG) {
    bdTG = new maplibregl.Map({ container: "tg-ban-do", style: "https://tiles.openfreemap.org/styles/liberty", center: [day[1], day[0]], zoom: 14 });
    bdTG.addControl(new maplibregl.NavigationControl({ showCompass: false }));
    ghim = new maplibregl.Marker({ color: "#d3202a" }).setLngLat([day[1], day[0]]).addTo(bdTG);
    bdTG.on("click", e => { ghim.setLngLat(e.lngLat); chonLua.tenTim = ""; bao("Đã ghim. Bấm Chạy ở đây để tới."); });
  } else { bdTG.resize(); ghim.setLngLat([day[1], day[0]]); bdTG.jumpTo({ center: [day[1], day[0]], zoom: 14 }); }
  chonLua.tenTim = "";
  bao("Chạm vào chỗ muốn tới, hoặc gõ tên để tìm.");
}
$("tg-tim").onsubmit = async e => {
  e.preventDefault();
  const chu = $("tg-chu").value.trim();
  if (!chu || !bdTG) return;
  $("tg-bao").textContent = "Đang tìm…";
  $("tg-kq").replaceChildren();
  try {
    const c = bdTG.getCenter(), r = await (await fetch(`https://photon.komoot.io/api/?limit=5&lat=${c.lat.toFixed(2)}&lon=${c.lng.toFixed(2)}&q=${encodeURIComponent(chu)}`)).json();
    $("tg-bao").textContent = r.features.length ? "Chọn một kết quả:" : "Không thấy chỗ nào. Thử tên khác.";
    $("tg-kq").replaceChildren(...r.features.map(({ properties: p, geometry: { coordinates: [lo, la] } }) => {
      const n = taoThe("button", { type: "button", textContent: [...new Set([p.name, p.district, p.city, p.state, p.country].filter(Boolean))].join(", ") });
      n.onclick = () => { ghim.setLngLat([lo, la]); bdTG.jumpTo({ center: [lo, la], zoom: 15 }); chonLua.tenTim = p.name || ""; $("tg-kq").replaceChildren(); $("tg-bao").textContent = "Đã ghim. Bấm Chạy ở đây để tới."; };
      return n;
    }));
  } catch { $("tg-bao").textContent = "Không tìm được lúc này. Chạm thẳng vào bản đồ cũng được."; }
};
$("tg-chay").onclick = async () => {
  if (!ghim) return;
  const { lat, lng } = ghim.getLngLat().wrap();
  $("the-gioi").close();
  if (trangThai !== "gara") veGaraLai();
  document.querySelectorAll("[name=noi]").forEach(o => { o.checked = false; });
  const noi = chonLua.noi = { ten: chonLua.tenTim || "Chỗ đã ghim", toa: [lat, lng] };
  await doiKhu();
  if (chonLua.noi === noi && pho?.cho && !$("vao-dua").disabled && !$("tai").textContent) vaoDua();
};
$("tg-dong").onclick = () => $("the-gioi").close();
$("mo-ban-do").onclick = $("ban-do-hud").onclick = moBanDo;

// ---------- Điều khiển ----------
const BAN_PHIM = { KeyW: "ga", ArrowUp: "ga", KeyS: "phanh", ArrowDown: "phanh", KeyA: "trai", ArrowLeft: "trai", KeyD: "phai", ArrowRight: "phai", Space: "keo" };
addEventListener("keydown", e => {
  if (trangThai === "gara" || trangThai === "xong" || $("the-gioi").open) return;
  if (BAN_PHIM[e.code]) { phim[BAN_PHIM[e.code]] = 1; e.preventDefault(); }
  else if (e.repeat) return;
  else if (e.code === "KeyC") doiGocLai();
  else if (e.code === "KeyE") dap(1);
  else if (e.code === "KeyQ") dap(-1);
  else if (e.code === "KeyR" && trangThai === "dua") veDuong();
  else if (e.code === "KeyM") { am.im = !am.im; am.tat(am.im); }
});
addEventListener("keyup", e => { if (BAN_PHIM[e.code]) phim[BAN_PHIM[e.code]] = 0; });
addEventListener("blur", () => { am?.tiengPho(); for (const k in phim) phim[k] = 0; });
for (const n of document.querySelectorAll("#nut button")) {
  const k = n.dataset.phim, bat = v => {
    n.classList.toggle("nhan", v);
    if (k === "len" || k === "ve") { if (v) dap(k === "len" ? 1 : -1); } else phim[k] = v ? 1 : 0;
  };
  n.onpointerdown = e => { e.preventDefault(); n.setPointerCapture(e.pointerId); bat(true); };
  n.onpointerup = n.onpointercancel = () => bat(false);
  n.oncontextmenu = e => e.preventDefault();
}
$("nhac").onclick = () => { if (toi.lac > 26) veDuong(); };
$("vao-dua").onclick = $("dua-lai").onclick = vaoDua;
$("ve-gara").onclick = $("kq-gara").onclick = veGaraLai;
$("ket-qua").addEventListener("cancel", veGaraLai);

(async () => {
  khoiPhuc();
  veGara();
  rap();
  THREE = Pho3D;
  taoSan(THREE);
  try { ve = new THREE.WebGLRenderer({ canvas: $("man"), alpha:true, antialias: true, powerPreference: "high-performance" }); } catch { $("tai").textContent = "Trình duyệt này không chạy được 3D (WebGL)."; return; }
  await Promise.allSettled([taiPho,document.fonts.load("700 22px 'Be Vietnam Pro'", "Ở"), document.fonts.load("700 74px 'Saira Condensed'")]);
  canh = new THREE.Scene();
  canh.fog = new THREE.FogExp2(0x8d9bb5, .005);
  may = new THREE.PerspectiveCamera(60, 1, .065, 460);
  canh.add(nangG = new THREE.HemisphereLight(0xa9c6f0, 0x6a5240, 1.7), nang = new THREE.DirectionalLight(0xffb27a, 2.1));
  ve.shadowMap.enabled=true;
  ve.shadowMap.type=THREE.PCFSoftShadowMap;
  nang.shadow.mapSize.setScalar(cham.matches?768:1536);
  Object.assign(nang.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:.5,far:170});
  nang.shadow.camera.updateProjectionMatrix();
  nang.shadow.bias=-.00022;
  bongNang=new THREE.Mesh(new THREE.PlaneGeometry(140,140).rotateX(-Math.PI/2),new THREE.ShadowMaterial({color:0x131e31,transparent:true,depthWrite:false}));
  bongNang.receiveShadow=true;bongNang.visible=false;bongNang.renderOrder=-2;
  canh.add(nang.target,bongNang);
  const gT = new THREE.SphereGeometry(400, 32, 24);
  gT.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(gT.attributes.position.count * 3), 3));
  troi = new THREE.Mesh(gT, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
  troi.renderOrder = -100; troi.frustumCulled = false;
  const toa = (a, b) => veTranh(THREE, 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, false);
  bongMo = toa("rgba(0,0,0,.9)", "rgba(0,0,0,0)");
  quangDen = toa("rgba(255,240,205,.55)", "rgba(255,240,205,0)");
  const mt = new THREE.Shape([[-1.4, -1.3], [.3, 0], [-1.4, 1.3], [-.1, 1.3], [1.6, 0], [-.1, -1.3]].map(q => new THREE.Vector2(...q)));
  muiTen = new THREE.InstancedMesh(new THREE.ShapeGeometry(mt).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7cc7f7, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 9);
  muiTen.frustumCulled = false;
  canh.add(troi, muiTen);
  datTroi();
  addEventListener("resize", coMan);
  coMan();
  requestAnimationFrame(khung);
  doiKhu();
})();
