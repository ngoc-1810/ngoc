// Giao hàng: chỉ có khi chạy tự do trên bản đồ thật. Mỗi đơn dẫn đường theo phố thật, giao xong nhận đơn mới, trễ 3 đơn là hết ca.
const GIAO = { bat: false, don: null, lo: null, i: 0, so: 0, tre: 0, tien: 0, cho: 0, tim: 0, lechTu: 0, daNga: false, moc: null };
const HANG = ["Phở bò", "Bún chả", "Cơm tấm", "Bánh mì", "Trà sữa", "Cà phê sữa đá", "Bánh xèo", "Hủ tiếu", "Chè ba màu", "Gà rán", "Bánh kem", "Hoa tươi", "Thuốc tây", "Sách cũ", "Áo dài"];
const nghin = t => `${Math.round(t / 1000)}k`;
// Đơn dài bao nhiêu mét, đã giao mấy đơn: ra số giây được phép và tiền công. Càng nhiều đơn càng gấp.
function giaDon(dai, so) {
  return { gio: Math.round((18 + dai / 8.5) * Math.max(.6, 1 - so * .04)), gia: Math.round(12 + dai / 40) * 1000 };
}
// Tiền nhận: còn nhiều giờ thì khách cho thêm tới 40%, mỗi lần té đổ hàng còn 70%.
const tienNhan = (gia, conLai, te) => Math.round(gia * (1 + .4 * Math.max(0, conLai)) * .7 ** te / 1000) * 1000;
function chonKhach(pho, x, z) {
  const ds = pho.duong.filter(d => d.r >= 5 && !d.ham && !d.cau && !d.caoTai).flatMap(d => d.p).filter(q => { const k = Math.hypot(q[0] - x, q[1] - z); return k > 220 && k < 650 && !pho.ngoai(q[0], q[1]); });
  return ds[Math.floor(Math.random() * ds.length)];
}
// Vị trí trên lộ trình: chỉ dò quanh chỗ cũ để đường vòng lại gần nhau không nhảy cóc. Trả về [chỉ số, cách bao nhiêu mét].
function viTriLo(lo, i, x, z) {
  let tot = [i, Infinity];
  for (let k = Math.max(0, i - 10); k < Math.min(lo.length, i + 50); k++) { const d = Math.hypot(lo[k][0] - x, lo[k][1] - z); if (d < tot[1]) tot = [k, d]; }
  return tot;
}
const timLo = async (x, z) => chiaDeu(await pho.timDuong([pho.nguoc(toi.x, toi.z), pho.nguoc(x, z)], false, true), false);
async function nhanDon() {
  const ma = ++GIAO.tim, noi = pho;
  for (let lan = 0; lan < 6; lan++) {
    const q = chonKhach(noi, toi.x, toi.z);
    if (!q) break;
    const lo = await timLo(q[0], q[1]).catch(() => null);
    if (ma !== GIAO.tim) return; // đã nghỉ hoặc đổi chỗ trong lúc tìm đường
    if (!lo || lo.length < 45 || lo.length > 450) continue;
    const [x, z, r, h] = lo.at(-1), le = Math.max(0, r / 2 - 1.4), { gio, gia } = giaDon(lo.length * 4, GIAO.so);
    GIAO.lo = lo; GIAO.i = 0; GIAO.lechTu = 0;
    GIAO.don = { ten: HANG[Math.floor(Math.random() * HANG.length)], duong: noi.tenPho(x, z)?.replace(/[<>&]/g, "") || "khách", x: x - Math.sin(h) * le, z: z + Math.cos(h) * le, gio, con: gio, gia, te: 0 };
    datMoc(GIAO.don, caoPho(x, z, h)); luaMuiTen = -1; am?.bip(false);
    toi.canhBao = { chu: `Đơn mới: ${GIAO.don.ten} tới ${GIAO.don.duong}, ${nghin(gia)}`, den: performance.now() + 4000 };
    return;
  }
  batGiao(false); baoLai("Quanh đây không có khách, chạy chỗ khác rồi thử lại");
}
function datMoc(don, y) {
  if (!GIAO.moc) {
    const nhat = veTranh(THREE, 4, 64, g => { const m = g.createLinearGradient(0, 0, 0, 64); m.addColorStop(0, "rgba(255,255,255,0)"); m.addColorStop(1, "#fff"); g.fillStyle = m; g.fillRect(0, 0, 4, 64); }, false), v = o => new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o });
    const cot = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 34, 20, 1, true).translate(0, 17, 0), v({ map: nhat, fog: false }));
    const vong = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.3, 32).rotateX(-Math.PI / 2).translate(0, .07, 0), v({ opacity: .9 }));
    const goi = new THREE.Mesh(new THREE.BoxGeometry(1, .8, 1), new THREE.MeshBasicMaterial({ color: 0xffc46b }));
    GIAO.moc = Object.assign(new THREE.Group(), { userData: { cot, goi } }); GIAO.moc.add(cot, vong, goi); canh.add(GIAO.moc);
  }
  GIAO.moc.position.set(don.x, y, don.z); GIAO.moc.visible = true;
}
function boDon() { GIAO.tim++; GIAO.don = GIAO.lo = null; GIAO.cho = 0; if (GIAO.moc) GIAO.moc.visible = false; }
function batGiao(bat) {
  boDon(); GIAO.bat = bat;
  if (bat) { GIAO.so = GIAO.tre = GIAO.tien = 0; nhanDon(); }
  $("giao-hang").textContent = bat ? "Nghỉ giao" : "Giao hàng"; $("giao-hang").setAttribute("aria-pressed", bat);
}
function hetCa() { // trễ 3 đơn hoặc bấm Nghỉ giao
  const { so, tre, tien } = GIAO; batGiao(false);
  if (!so && !tre) return;
  let cu = 0; try { cu = +localStorage.getItem("phoviet.giao") || 0; if (tien > cu) localStorage.setItem("phoviet.giao", tien); } catch {}
  for (const k in phim) phim[k] = 0;
  trangThai = "xong"; $("nhac").textContent = $("lon").textContent = "";
  if (so) globalThis.HoSo?.ghi({ game: "dua-xe", thang: false, kl: cu > 0 && tien > cu }, 500);
  $("ket-qua").querySelector("h2").textContent = "Hết ca giao hàng";
  $("ket-qua").querySelector("dl").innerHTML = [["Đơn đã giao", so], ["Đơn bị trễ", tre], ["Tiền công", `${tien.toLocaleString("vi-VN")}đ`], ["Ca cao nhất", tien > cu ? "Kỷ lục mới!" : `${cu.toLocaleString("vi-VN")}đ`]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
  THACH.ket(null); $("dua-lai").textContent = "Ca mới"; $("ket-qua").showModal();
}
function chayGiao(dt, t) { // mỗi khung hình, khi không mở hộp thoại
  if (!GIAO.bat || trangThai !== "dua") return;
  const d = GIAO.don;
  if (!d) { if (GIAO.cho > 0 && (GIAO.cho -= dt) <= 0) nhanDon(); return; }
  d.con -= dt;
  GIAO.moc.userData.goi.position.y = 2.6 + (giamDong ? 0 : Math.sin(t / 380) * .25); GIAO.moc.userData.goi.rotation.y = t / 900;
  if (toi.nga && !GIAO.daNga) { d.te++; baoLai("Đổ hàng! Khách chỉ trả 70%"); }
  GIAO.daNga = !!toi.nga;
  const kc = Math.hypot(d.x - toi.x, d.z - toi.z), [i, lech] = viTriLo(GIAO.lo, GIAO.i, toi.x, toi.z);
  GIAO.moc.userData.cot.material.opacity = kep(kc / 130, .16, .7); // xa thì rõ để tìm, gần thì nhạt cho khỏi che đường
  if (lech < 30) { GIAO.i = i; GIAO.lechTu = 0; }
  else if ((GIAO.lechTu += dt) > 3) { // đi lệch: chỉ lại đường từ chỗ đang đứng
    GIAO.lechTu = -5; const ma = GIAO.tim;
    timLo(d.x, d.z).then(lo => { if (ma === GIAO.tim && lo.length > 1) { GIAO.lo = lo; GIAO.i = 0; luaMuiTen = -1; } }).catch(() => {});
  }
  const xong = kc < 9 && toi.s.v < 3 && !toi.nga;
  if (!xong && d.con > 0) { if (kc < 30 && toi.s.v >= 3) baoLai("Tới nơi rồi, phanh lại để giao"); return; }
  const tien = xong ? tienNhan(d.gia, d.con / d.gio, d.te) : 0;
  if (xong) { GIAO.so++; GIAO.tien += tien; } else GIAO.tre++;
  am?.bip(xong); boDon(); toi.canhBao = null;
  const chu = xong ? `+${nghin(tien)}` : `Trễ ${GIAO.tre}/3`; $("lon").textContent = chu;
  setTimeout(() => { if ($("lon").textContent === chu) $("lon").textContent = ""; }, 1600);
  if (GIAO.tre > 2) hetCa(); else GIAO.cho = 2;
}
function chuGiao() { // dòng góc trái khi đang giao
  const d = GIAO.don;
  if (!d) return `Chờ đơn · ${GIAO.so} đơn, ${nghin(GIAO.tien)}`;
  const s = Math.max(0, Math.ceil(d.con)), m = Math.max(Math.hypot(d.x - toi.x, d.z - toi.z), (GIAO.lo.length - 1 - GIAO.i) * 4);
  return `<b${s < 11 ? ' class="gap"' : ""}>${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}</b> · ${Math.round(m / 10) * 10} m<i>${d.ten} → ${d.duong} · ${nghin(tienNhan(d.gia, d.con / d.gio, d.te))}</i>`;
}
function veGiao(g) { // lộ trình và nhà khách trên bản đồ nhỏ, g đã xoay theo máy quay
  const d = GIAO.don; if (!d) return;
  g.strokeStyle = "#ffa62b"; g.lineWidth = 6; g.lineJoin = g.lineCap = "round"; g.beginPath();
  for (let k = GIAO.i; k < GIAO.lo.length; k += 2) g.lineTo((GIAO.lo[k][0] - toi.x) * TL, (GIAO.lo[k][1] - toi.z) * TL);
  const x = (d.x - toi.x) * TL, z = (d.z - toi.z) * TL, k = Math.min(1, 134 / Math.hypot(x, z)); // xa quá thì ghim ở mép
  if (k === 1) g.lineTo(x, z); g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(x * k, z * k, 12, 0, 7); g.fill(); g.fillStyle = "#ff7a1a"; g.beginPath(); g.arc(x * k, z * k, 8, 0, 7); g.fill();
}
