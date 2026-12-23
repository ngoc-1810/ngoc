// Linh Thú Phiêu Lưu: đi lại, gặp linh thú, nói chuyện, đội hình, sách, bản đồ, chơi chung. Luật đánh ở loai.js, màn đấu ở tran-ve.js.
(async () => {
  const { $, an, bao, bang, thoai, man, dongBang } = NhapVai, { V, CAU, CAP_CAU, toi, cho, keTiep, THU_TU, laDem } = LTV, { anh, chip, vach, SAC } = LTTran, KHOA = "lt-luu", NV = ["male", "female"].flatMap((g) => [..."abcdef"].map((c) => `mini_${g}_${c}`)), KHOI = ["longcon", "echsuoi", "namcon"], GYM = THU_TU.filter((v) => V[v].gym), LIEN_MINH = GYM.slice(0, GYM.indexOf("dinh")), TOI_DA = 6;
  // Mười hai kiểu người chơi: ba bộ đồ, mỗi người một màu áo.
  const MAU_AO = [0xe8433a, 0x2f9e8f, 0x4a86e8, 0xf0902c, 0x7a5ad0, 0x3fae5f, 0xff6f9a, 0x24a3c8, 0xffffff, 0xd9b52a, 0xb0463a, 0x5f7de0], mac = (nv) => { const i = Math.max(0, NV.indexOf(nv)); return { ao: ["dauSi", "dauSi2", "dauSi3"][i % 3], mau: { a: MAU_AO[i] } }; }, anhNV = (nv) => { const { ao, mau } = mac(nv); return NhanVat.anh(nv, ao, mau); };
  const nhe = NhapVai.doc("ngoc.nhe") ?? (matchMedia("(pointer: coarse)").matches && (navigator.deviceMemory || 4) <= 4), ngauN = (n) => Math.floor(Math.random() * n), ten = (o) => LT.L(o.l).ten;
  const KEO_DAN = LT.DS.filter((l) => LT.L(l).tien), danNay = () => LTV.danNgay(NhapVai.homNay(), KEO_DAN), chuDan = () => { const d = danNay(); return `Hôm nay ${LT.L(d.l).ten} kéo đàn ở ${V[d.v].ten}`; };

  // ---------- Bản lưu ----------
  function docLuu() {
    const o = NhapVai.doc(KHOA) || {}, ds = (a, dk) => (Array.isArray(a) ? [...new Set(a.filter(dk))] : []), thu = (a) => (Array.isArray(a) ? a.map(LT.chuan).filter(Boolean) : []);
    const l = { nv: NV.includes(o.nv) ? o.nv : NV[ngauN(NV.length)], vung: Object.hasOwn(V, o.vung) ? o.vung : "lang", x: o.x, z: o.z, doi: thu(o.doi).slice(0, TOI_DA), kho: thu(o.kho), huy: ds(o.huy, (v) => GYM.includes(v)), ha: ds(o.ha, (v) => typeof v === "string"), thay: ds(o.thay, (v) => Object.hasOwn(LT.LOAI, v)), bat: ds(o.bat, (v) => Object.hasOwn(LT.LOAI, v)), than: ds(o.than, (v) => Object.hasOwn(LT.LOAI, v)), cuoi: Object.hasOwn(LT.LOAI, o.cuoi) ? o.cuoi : "", thap: Math.max(0, Math.floor(o.thap) || 0), kl: Number.isInteger(o.kl) ? o.kl : 0, klSo: Math.max(0, Math.floor(o.klSo) || 0) };
    for (const c of l.doi) if (c.hp <= 0) c.hp = LT.toiDa(c.l, c.c); return l;
  }
  let G = docLuu(), daBao = false;
  const luu = () => { if (tg.ta && !ban) { G.x = tg.ta.x; G.z = tg.ta.z; } if (!NhapVai.ghi(KHOA, G) && !daBao) { daBao = true; bao("Trình duyệt không cho lưu, đóng trang là mất tiến độ."); } };
  const thayLoai = (l) => { if (!G.thay.includes(l)) G.thay.push(l); }, them = (o) => { thayLoai(o.l); if (!G.bat.includes(o.l)) G.bat.push(o.l); if (G.doi.length < TOI_DA) { G.doi.push(o); return "đội"; } G.kho.push(o); return "kho"; };
  const hoiCa = () => { for (const c of [...G.doi, ...G.kho]) { c.hp = LT.toiDa(c.l, c.c); c.tt = null; } };

  // ---------- Thế giới ----------
  const tg = TheGioi.tao($("c"), { nhe }), DAU = LTTran.tao(tg); let ban = true, dung = null, ngua = null, hoanDau = 0, cau = null, phong = null, choMoi = null, hangTin = [], choTin = null, dichDau = null;
  const dk = NhapVai.dieuKhien(tg, { lam: phim });
  async function taoTa() { const cu = tg.ta, m = await tg.them({ mo: G.nv, ...mac(G.nv), cao: 1.25, x: cu?.x ?? 0, z: cu?.z ?? 0, h: cu?.h ?? 0, giu: true }); tg.ta = m; if (cu) tg.bo(cu); }
  async function taoTheo() { const cu = dung; dung = null; if (cu) tg.bo(cu); const o = G.doi[0]; if (!o || G.cuoi) return; const e = await tg.them({ mo: LT.L(o.l).mo, cao: Math.min(1.7, LT.L(o.l).cao), mau: SAC(o), x: tg.ta.x - 0.9, z: tg.ta.z + 0.3, theo: tg.ta }); if (!e) return; if (dung || G.cuoi) return tg.bo(e); dung = e; }
  async function taoNgua() { if (ngua) { tg.bo(ngua); ngua = null; } tg.ta.cuoi = false; tg.ta.y = 0; tg.tocDo = 1; veCuoi(); if (!G.cuoi) return taoTheo(); if (dung) { tg.bo(dung); dung = null; } const l = LT.L(G.cuoi), cao = Math.max(1.35, Math.min(2.2, l.cao)), e = await tg.them({ mo: l.mo, cao, mau: l.mau, x: tg.ta.x, z: tg.ta.z, h: tg.ta.h }); if (!e || !G.cuoi) { if (e) tg.bo(e); return; } if (ngua) tg.bo(ngua); ngua = e; tg.ta.cuoi = true; tg.ta.y = cao * 0.42; tg.tocDo = 1.65; veCuoi(); }

  async function vaoVung(ma, x, z) {
    ban = true; thuCan(); tg.dich(null); const v = V[ma]; G.vung = ma; for (const e of [...tg.vat]) if (e === dung) dung = null; else if (e === ngua) ngua = null;
    if (!await tg.vao(v)) return; Nhac.nen(v.nhac); if (!tg.ta) await taoTa(); if (!Number.isFinite(x) || tg.L.chan(x, z)) [x, z] = cho(ma); Object.assign(tg.ta, { x, z, cong: tg.L.loai(x, z) === 6 }); tg.nhay();
    await Promise.all([taoNgua(), ...(v.npc || []).filter((n) => !(n.thu && G.than.includes(n.thu))).map((n) => tg.them(n.thu ? { ...n, mo: LT.L(n.thu).mo, mau: LT.L(n.thu).mau, cao: 2.5, chan: true, lop: "than", nhan: `✦ ${n.ten}` } : { ...n, cao: 1.25, chan: true, lop: n.dau ? "dau-si" : "", h: 0.3 })), ...Array.from({ length: nhe ? 5 : 8 }, () => thaThu(true))]);
    for (const [id, o] of phong?.nguoi || []) nguoiMoi(id, o); nho.ve(); veHud(); const t = $("ten-vung"); t.textContent = v.ten; t.classList.add("hien"); setTimeout(() => t.classList.remove("hien"), 2200); hoanDau = 1; ban = false; luu();
  }
  const sang = (ma, x, z) => man(() => vaoVung(ma, x, z), V[ma].ten);
  tg.khiCong = (c) => { if (!ban) sang(c.den, ...toi(G.vung, c.den)); };

  // Thả một linh thú hoang vào bụi cỏ, xa người chơi một chút.
  async function thaThu(dau) {
    const v = V[G.vung]; if (!v.thu) return; const o = v.co[ngauN(v.co.length)], dan = danNay(), loai = Object.entries(LTV.thuCo(G.vung, laDem(Date.now()), dan)); let t = Math.random() * loai.reduce((a, [, n]) => a + n, 0); const l = loai.find(([, n]) => (t -= n) < 0)?.[0] || loai[0][0];
    let x, z, k = 0; do { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()); x = o[0] + Math.cos(a) * r * o[2]; z = o[1] + Math.sin(a) * r * (o[3] || o[2]); } while (++k < 20 && (tg.L.loai(x, z) !== 2 || (tg.ta && Math.hypot(x - tg.ta.x, z - tg.ta.z) < (dau ? 4 : 8)))); if (k >= 20) return;
    const c = v.cap[0] + ngauN(v.cap[1] - v.cap[0] + 1), s = Math.random() < (dan.v === G.vung && dan.l === l ? 1 / 20 : 1 / 60) ? ngauN(360) : undefined, i = LT.L(l);
    await tg.them({ mo: i.mo, cao: Math.min(1.7, i.cao), mau: SAC({ l, s }), x, z, h: Math.random() * 6, lang: { x: o[0], z: o[1], r: Math.min(o[2], o[3] || o[2]), loai: 2, toc: 0.9 }, nhan: `${s === undefined ? "" : "✦ "}${i.ten} · ${c}`, lop: "thu" + (G.bat.includes(l) ? " co" : ""), hoang: { l, c, s } });
  }

  // ---------- Câu cá ----------
  // cau: { t: giờ đã chờ, luc: lúc cá cắn, phao: hình cái phao }. Đếm theo giờ của game nên mở bảng hay chuyển vùng là dừng.
  const HAN_GIAT = 1.1, huongNuoc = () => { const t = tg.ta; for (let i = 0; i < 8; i++) { const a = t.h + ((i + 1) >> 1) * (i & 1 ? 0.785 : -0.785), x = t.x + Math.sin(a) * 1.15, z = t.z + Math.cos(a) * 1.15; if (tg.L.loai(x, z) === 3) return [t.x + Math.sin(a) * 1.6, t.z + Math.cos(a) * 1.6, a]; } return null; };
  function thaCau() {
    if (!G.doi.length) return bao("Cần có một linh thú đi cùng mới câu được."); const n = huongNuoc(); if (!n) return; dk.tha(); const T = window.Pho3D, phao = new T.Group();
    for (const [mau, y] of [[0xffffff, 0], [0xff4a3a, 0.09]]) { const m = new T.Mesh(new T.SphereGeometry(0.13, 12, 8), new T.MeshLambertMaterial({ color: mau, flatShading: true })); m.position.y = y; phao.add(m); }
    phao.position.set(n[0], 0.1, n[1]); tg.canh.add(phao); tg.ta.hd = n[2]; cau = { t: 0, luc: 1.5 + Math.random() * 3.5, phao }; Nhac.phat("thoat");
  }
  function thuCan() { if (!cau) return; cau.phao.removeFromParent(); for (const m of cau.phao.children) { m.geometry.dispose(); m.material.dispose(); } cau = null; }
  function buocCau(dt, d) {
    if (d.x || d.y) return thuCan(); const c = cau, truoc = c.t < c.luc; c.t += dt; const can = c.t >= c.luc; c.phao.position.y = can ? -0.05 + Math.sin(c.t * 34) * 0.05 : 0.1 + Math.sin(c.t * 3) * 0.03; if (can && truoc) Nhac.phat("trung");
    if (c.t > c.luc + HAN_GIAT) { thuCan(); bao("Cá thoát rồi! Thấy phao giật thì bấm ngay."); }
  }
  async function giat() {
    const som = cau.t < cau.luc; thuCan(); if (som) return bao("Giật sớm quá, chờ phao chìm xuống đã."); const loai = Object.entries(CAU); let t = Math.random() * loai.reduce((a, [, n]) => a + n, 0); const l = loai.find(([, n]) => (t -= n) < 0)?.[0] || "giotnuoc", cap = V[G.vung].cap || CAP_CAU[G.vung];
    await danhHoang(l, cap[0] + ngauN(cap[1] - cap[0] + 1), Math.random() < 1 / 20 ? ngauN(360) : undefined); // câu thì dễ gặp màu hiếm gấp ba trong cỏ
  }

  // ---------- Mục tiêu và chỉ đường ----------
  function mucTieu() {
    if (!G.doi.length) return { chu: "Tới gặp <b>Giáo sư Trầm</b> nhận linh thú đầu tiên", v: "lang", x: 19.8, z: 14 };
    if (G.bat.length < 2) return { chu: "Ra <b>Đồng Xanh</b>, lại gần linh thú trong cỏ rồi bấm Ném ngọc", v: "dong", x: 28, z: 31 };
    const g = GYM.find((v) => !G.huy.includes(v)); if (!g) return { chu: `Bạn là <b>nhà vô địch hai miền</b>. Sách: ${G.bat.length}/${LT.DS.length}, Tháp: tầng ${G.thap}` };
    const n = V[g].nha.find((n) => n.noi === "gym"), k = V[g].gym; return { chu: `Hạ <b>${k.ten}</b> ở ${V[g].ten} (hệ ${LT.HE[k.he]}, cấp ${k.doi.at(-1)[1]})`, v: g, x: n.x + (n.r >> 1) + 0.5, z: n.z + n.s + 0.5 };
  }
  function veHud() {
    const o = G.doi[0], m = mucTieu(), h = $("the-toi"); h.innerHTML = o ? `<img src="${anh(o.l)}" alt=""><span><b>${an(ten(o))}${o.s === undefined ? "" : " ✦"}</b>${vach(o.xp - LT.canXp(o.c), LT.canXp(o.c + 1) - LT.canXp(o.c))}<small>Cấp ${o.c} · Đội ${G.doi.length}/6 · Huy hiệu ${G.huy.length}/${GYM.length}</small></span>` : `<img src="${anhNV(G.nv)}" alt=""><span><b>Người mới</b><small>Chưa có linh thú</small></span>`;
    $("muc").innerHTML = m.chu; let d = null; if (m.v === G.vung) d = [m.x, m.z]; else if (m.v) { const k = keTiep(G.vung, m.v), c = V[G.vung].cong.find((c) => c.den === k), n = V[G.vung].npc?.find((n) => n.noi === "do"); d = c ? [c.x + c.r / 2, c.z + c.s / 2] : n ? [n.x, n.z] : null; }
    nho.dich(d);
  }
  const nho = NhapVai.banNho(tg);

  // ---------- Đấu ----------
  async function danh(o) { // o: tham số của DAU.dau, thêm b là đội địch
    ban = true; dk.tha(); $("nv-man").classList.add("toi"); await new Promise((r) => setTimeout(r, 260)); const a = o.a || G.doi;
    try { return await DAU.dau({ nen: V[G.vung].nen, ...o, a }); } finally { NhapVai.dongBang(); }
  }
  async function xong(r) { // trở lại bản đồ sau trận
    await man(async () => { DAU.dong(); Nhac.nen(V[G.vung].nhac); hoiCa(); hoanDau = 1.2; ban = false; await Promise.all([taoNgua()]); veHud(); luu(); }); return r;
  }
  async function thuong(r, nguoi) { // điểm kinh nghiệm, tiến hoá
    if (!r.thang) return; const xp = r.dich.reduce((t, c) => t + (c.hp <= 0 || r.bat ? LT.xpHa(c.l, c.c, nguoi) : 0), 0), tien = [];
    G.doi.forEach((c, j) => { const k = LT.them(c, Math.floor(xp * (r.ra.includes(j) ? 1 : 0.6))); if (k.len) { bao(`${ten(c)} lên cấp ${c.c}!`, "vui"); Nhac.phat("len"); } if (k.tien) tien.push([c, k.tien]); });
    bao(`+${xp} kinh nghiệm`); for (const [c, l] of tien) await tienHoa(c, l);
  }
  async function tienHoa(c, l) { const cu = c.l; DAU.dong(); await DAU.tienHoa(cu, l, c.s); LT.tienHoa(c, l); thayLoai(l); if (!G.bat.includes(l)) G.bat.push(l); }
  const nhay = () => { if (ban || cau || NhapVai.dangThoai() || $("nv-bang").open || !tg.phi(3.6, 1.5)) return; tg.tuDi = false; Nhac.phat("bay"); };
  // ---------- Ném ngọc ngay ngoài đồng ----------
  // Bắt được thì khỏi đánh; trượt thì con đó nổi giận và vào trận. Ném từ sau lưng dễ trúng gấp đôi.
  const thuGan = () => { let o = null, k = 6; for (const e of tg.vat) if (e.hoang) { const d = Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z); if (d < k) { k = d; o = e; } } return o; };
  const sauLung = (e) => Math.sin(e.h) * (tg.ta.x - e.x) + Math.cos(e.h) * (tg.ta.z - e.z) < -0.25 * Math.hypot(tg.ta.x - e.x, tg.ta.z - e.z);
  async function nemNgoc(e) {
    ban = true; dk.tha(); const T = window.Pho3D, { l, c, s } = e.hoang, ta = tg.ta, sau = sauLung(e), x0 = ta.x, z0 = ta.z, dx = e.x - x0, dz = e.z - z0, cao = e.cao * 0.6, tyLe = Math.min(1, (LT.L(l).de * 4 * (sau ? 2 : 1)) / 3 / 255) ** 0.25; e.lang = null; e.dangDi = 0; ta.hd = Math.atan2(dx, dz); if (!G.cuoi) { ta.m.choi("nem", { lap: false, toc: 1.3 }); ta.dien = 0.5; }
    const g = new T.Group(); g.add(new T.Mesh(new T.OctahedronGeometry(0.17), new T.MeshLambertMaterial({ color: 0x4fc3ff, emissive: 0x1d6a9a, flatShading: true })), new T.Mesh(new T.TorusGeometry(0.17, 0.028, 6, 18).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: 0xffc83d, emissive: 0x6a4500 }))); g.position.y = -9; tg.canh.add(g); Nhac.phat("nem");
    await tg.tung(() => {}, 0.16); await tg.tung((k) => { g.position.set(x0 + dx * k, 1 + (cao - 1) * k + Math.sin(k * 3.14) * 1.5, z0 + dz * k); g.rotation.x = k * 13; }, 0.28 + Math.hypot(dx, dz) * 0.05);
    Nhac.phat("thoat"); tg.vong(e.x, e.z, 0x8fe0ff, 1.6); await tg.tung((k) => e.m.g.scale.setScalar(Math.max(0.01, 1 - k)), 0.22); await tg.tung((k) => { g.position.y = cao * (1 - k * k) + 0.17; }, 0.25);
    let lac = 0; while (lac < 3 && Math.random() < tyLe) { lac++; Nhac.phat("bam"); await tg.tung((k) => { g.rotation.set(0, 0, Math.sin(k * 12.57) * 0.5 * (1 - k)); }, 0.5); } const duoc = lac === 3 && Math.random() < tyLe;
    g.removeFromParent(); g.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); hoanDau = 1; ban = false;
    if (duoc) { tg.vong(e.x, e.z, 0xffe14a, 2.6); Nhac.phat("batDuoc"); ta.m.choi("vui", { lap: false }); ta.dien = G.cuoi ? 0 : 0.8; tg.bo(e); thayLoai(l); await batDuoc({ bat: { l, c, s, hp: 1e9 } }); veHud(); luu(); return; }
    e.m.g.scale.setScalar(1); bao(lac ? "Suýt nữa! Nó thoát ra và nổi giận" : "Nó hất văng ngọc và lao tới!"); gapThu(e);
  }
  async function gapThu(e) {
    if (!G.doi.length) { hoanDau = 2; return thoai("Bạn", "Chưa có linh thú nào đi cùng, vào cỏ cao nguy hiểm lắm. Tới gặp Giáo sư Trầm ở Làng Khởi Nguyên đã."); }
    const { l, c, s } = e.hoang; tg.bo(e); await danhHoang(l, c, s);
  }
  async function danhHoang(l, c, s) {
    thayLoai(l); const r = await danh({ b: [LT.moi(l, c, undefined, s)], kho: 0.35 }); await batDuoc(r); await thuong(r); await xong(r); if (!r.thang && !r.chay) await veTram();
  }
  async function batDuoc(r) { if (!r.bat) return; const { l, c, s, hp } = r.bat, o = LT.moi(l, c, r.bat.ch, s); o.hp = Math.max(1, Math.min(hp, o.hp)); const moi = !G.bat.includes(l), noi = them(o); bao(`${ten(o)} đã vào ${noi}`, "vui"); if (moi) bao(`Sách linh thú: ${G.bat.length}/${LT.DS.length}`); }
  async function veTram() { tg.tuDi = false; const v = V[G.vung].nha?.some((n) => n.noi === "hoi") ? G.vung : "lang"; await sang(v, ...cho(v)); await thoai("Trạm Hồi Sức", "Cả đội đã khoẻ lại rồi. Thử đổi con có hệ khắc, hoặc cho ăn Kẹo Cấp trong Túi (miễn phí, bao nhiêu cũng được)."); }
  const doiNguoi = (ds, sucBang) => { const h = Math.max(...G.doi.map((c) => c.c)), tren = Math.max(...ds.map(([, c]) => c)), k = sucBang ? Math.max(0, h - tren) : 0; return ds.map(([l, c], i) => ({ ...LT.moi(l, Math.min(100, c + k)), ...(sucBang && (i === ds.length - 1 || ["dinh", "tinh"].includes(G.vung)) ? { g: ["mong", "khan", "dai", "com", "gai", "giap"][i % 6] } : {}) })); }; // thủ lĩnh cho con mạnh nhất mang vật giữ, nhà vô địch thì cả đội
  async function dauSi(n) {
    const ma = G.vung + ":" + n.ten, da = G.ha.includes(ma); n.thoi = true; const c = await thoai(n.ten, n.loi[0] + (da ? " Đấu lại không?" : ""), { chon: da ? ["Đấu", "Thôi"] : ["Đấu luôn!", "Để sau"], anh: NhanVat.anh(n.mo, n.ao) }); if (c) { hoanDau = 2; return; }
    const r = await danh({ b: doiNguoi(n.dau), kieu: "nguoi", ten: n.ten, kho: 0.6 }); if (r.thang && !da) G.ha.push(ma); await thuong(r, true); await xong(r); if (!r.thang) await veTram();
  }
  async function thuLinh() {
    const g = V[G.vung].gym, da = G.huy.includes(G.vung), a = NhanVat.anh(g.mo, g.ao), cuoi = G.vung === "dinh";
    if (!G.doi.length) return thoai(g.ten, "Bạn chưa có linh thú nào.", { anh: a });
    const du = LIEN_MINH.filter((v) => G.huy.includes(v)).length; if (cuoi && !da && du < LIEN_MINH.length) return thoai(g.ten, `Cần đủ ${LIEN_MINH.length} huy hiệu mới được thách đấu nhà vô địch. Bạn đang có ${du}.`, { anh: a });
    const c = await thoai(g.ten, da ? (cuoi ? `Chào nhà vô địch. Tháp Thử Thách đang chờ, kỷ lục của bạn là tầng ${G.thap}.` : "Lại muốn so tài nữa à? Lần này tôi mạnh ngang bạn.") : g.loi[0], { chon: da && cuoi ? ["Leo Tháp", "Đấu lại", "Thôi"] : ["Đấu!", "Để sau"], anh: a });
    if (da && cuoi && c === 0) return thap(); if (c !== 0 && !(da && cuoi && c === 1)) return;
    const r = await danh({ b: doiNguoi(g.doi, true), kieu: "nguoi", ten: g.ten, kho: 0.95, nhac: "trum" }), moi = r.thang && !da; if (moi) G.huy.push(G.vung); await thuong(r, true); await xong(r); if (!r.thang) return veTram();
    if (moi) { Nhac.phat("thang"); bao(`Nhận ${g.huy}!`, "vui"); await thoai(g.ten, g.loi[1], { anh: a }); if (cuoi) await thoai("Liên Minh", ["Bạn là nhà vô địch Liên Minh. Nhưng cổng phía đông vừa mở: ra Vịnh San Hô còn bốn vùng đất và bốn thủ lĩnh mạnh hơn.", "Rảnh thì leo Tháp Thử Thách trong Đại Điện xem tới tầng mấy."]); if (G.vung === "tinh") await thoai("Liên Minh", ["Cả hai miền đất đều biết tên bạn.", `Còn hai việc: gom đủ ${LT.DS.length} loài trong Sách, và leo Tháp Thử Thách ở Đỉnh Liên Minh.`]); }
  }
  async function thap() { // mỗi tầng một đội ngẫu nhiên, mạnh dần
    const h = Math.max(...G.doi.map((c) => c.c)), ds = LT.DS.filter((l) => !LT.L(l).tien); for (let t = 1; ; t++) {
      const b = Array.from({ length: Math.min(6, 2 + Math.floor(t / 3)) }, () => LT.moi(ds[ngauN(ds.length)], Math.max(5, Math.min(100, h - 6 + t)))), r = await danh({ b, kieu: "nguoi", ten: `Lính gác tầng ${t}`, kho: Math.min(1, 0.5 + t * 0.06), nhac: "trum", nen: ["thu", "nui", "ma", "lua", "tuyet"][t % 5] });
      if (r.thang && t > G.thap) G.thap = t; await thuong(r, true); await xong(r); if (!r.thang) { await thoai("Tháp Thử Thách", `Bạn dừng ở tầng ${t}. Kỷ lục: tầng ${G.thap}.`); return; } if (await thoai("Tháp Thử Thách", `Qua tầng ${t}! Kỷ lục: tầng ${G.thap}.`, { chon: ["Lên tầng " + (t + 1), "Nghỉ"] })) return;
    }
  }

  // ---------- Linh thú khổng lồ ----------
  // Mỗi ngày một con. Trong phòng thì mỗi người đánh trận của mình, sát thương cộng chung vào một thanh máu.
  const CUOI = LT.DS.filter((l) => !LT.L(l).tien), trumNay = () => LTV.trumNgay(NhapVai.homNay(), CUOI), tenKL = (l) => `${LT.L(l).ten} khổng lồ`, soVn = (n) => n.toLocaleString("vi");
  const KIET = "Đội bạn đã kiệt sức"; let kl = null, klCho = null, klMoi = null; // kl: trận đang đánh; klCho: đã nhận lời, chờ bắt đầu; klMoi: mình đang rủ
  function moKhongLo() {
    const l = trumNay(), i = LT.L(l), xong = G.kl === NhapVai.homNay(), khac = Object.keys(LT.HE).filter((a) => LT.heSo(a, i.he) > 1), ban = phong?.nguoi.size || 0;
    bang("Linh thú khổng lồ", (h) => {
      h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(l)}" alt=""><b>${an(tenKL(l))}</b><span>${i.he.map(chip).join("")}</span></div><div><p>${xong ? "Hôm nay bạn đã hạ nó và nhận quà rồi. Đánh lại vẫn có kinh nghiệm." : `Hạ nó lần đầu trong ngày thì được tặng một <b>${an(i.ten)} ✦ màu hiếm</b> cấp 50.`}</p><div class="hang"></div><p class="ghi-chu">Sợ hệ: ${khac.map(chip).join(" ")}</p><ul class="ghi-chu"><li>Cả đội được tính cấp 50, nên người mới cũng đánh được.</li><li>Nó không ngủ, không tê, không dính độc. Còn nửa máu thì nổi giận, đánh đau hơn.</li><li>Rủ bạn trong phòng thì mọi người cùng rút chung một thanh máu, ai ra đòn lúc nào cũng được.</li></ul><p class="ghi-chu">Mỗi ngày một con khác. Bạn đã hạ ${G.klSo} con khổng lồ.</p></div></div>`;
      const nut = (chu, lam, lop) => { const b = document.createElement("button"); b.type = "button"; b.className = lop; b.textContent = chu; b.onclick = lam; h.querySelector(".hang").append(b); };
      if (!G.doi.length) return nut("Nhận linh thú trước đã", () => { dongBang(); moDoi("free"); }, "chinh");
      nut("Đánh một mình", () => { dongBang(); danhKL(l, [], 1, ""); }, "chinh"); nut(ban ? `Rủ cả phòng (${ban} bạn)` : "Rủ bạn bè", () => { dongBang(); if (ban) ruKL(l); else $("choi-mang").showModal(); }, ban ? "chinh" : "phu");
    });
  }
  function ruKL(l) {
    const ai = [...phong.nguoi.keys()], tra = new Map(), ma = Math.random().toString(36).slice(2, 10); let di = false; const het = setTimeout(() => { di = true; dongBang(); }, 25000), theo = () => ai.filter((id) => tra.get(id) && phong.nguoi.has(id));
    klMoi = { ma, nhan(id, co) { if (!ai.includes(id) || tra.has(id)) return; tra.set(id, co); if (tra.size >= ai.length) { di = true; dongBang(); } else NhapVai.veLai(); } }; for (const id of ai) phong.gui(id, { k: "klm", l, ma });
    bang(`Rủ đánh ${tenKL(l)}`, (h) => { h.innerHTML = `<p class="ghi-chu">Đang chờ mọi người trả lời.</p><ul>${ai.map((id) => `<li>${an(phong.nguoi.get(id)?.ten || "Bạn")}: ${!tra.has(id) ? "đang hỏi…" : tra.get(id) ? "<b>sẵn sàng</b>" : "đang bận"}</li>`).join("")}</ul><div class="hang"><button class="chinh" type="button">Vào luôn</button><button class="phu" type="button" data-dong>Huỷ</button></div>`; h.querySelector(".chinh").onclick = () => { di = true; dongBang(); }; }, { dong() {
      clearTimeout(het); klMoi = null; const ds = di ? theo() : []; for (const id of ai) if (!ds.includes(id)) phong.gui(id, { k: "klh", ma }); if (!di) return; if (!ds.length) bao("Chưa ai rảnh, bạn đánh trước vậy.");
      for (const id of ds) phong.gui(id, { k: "klb", ma, l, ds: [phong.net.id, ...ds] }); danhKL(l, ds, ds.length + 1, ma);
    } });
  }
  // ban_: số hiệu các bạn cùng đánh. n: số người lúc bắt đầu, mọi máy phải dùng cùng một số để ra cùng một thanh máu.
  async function danhKL(l, ban_, n, ma) {
    const con = LT.khongLo(l, n), minh = { ten: "Bạn", m: 0 }, t = kl = { ma, l, n, max: con.hp, xong: false, tru: 0, minh, ban: new Map(ban_.map((id) => [id, { ten: phong.nguoi.get(id)?.ten || "Bạn", m: 0 }])), tong: () => [minh, ...t.ban.values()].reduce((a, x) => a + x.m, t.tru) };
    const chung = n > 1 ? { hang: [], bao: null, ke: () => [minh, ...t.ban.values()].map((x) => `${an(x.ten)} ${soVn(x.m)}`).join(" · "), gui(m) { if (m > 0) guiKL({ k: "kld", m }); } } : { hang: [], bao: null, ke: () => `Bạn ${soVn(minh.m)}`, gui() {} }, gui = chung.gui; chung.gui = (m) => { minh.m += m; gui(m); }; t.chung = chung; thayLoai(l);
    const r = await danh({ a: banDoi().map(LT.chuan), b: [con], kieu: "khonglo", ten: tenKL(l), kho: 0.8, nhac: "trum", nen: ["thu", "nui", "ma", "lua", "tuyet"][NhapVai.homNay() % 5], chung });
    if (r.thang) await thuong(r, true); await xong(r); t.xong = true; if (r.thang || t.tong() >= t.max) quaKL(t); else ketKL(t);
  }
  const guiKL = (d) => { for (const id of kl.ban.keys()) phong.gui(id, { ...d, ma: kl.ma }); };
  function rutKL(ten, m) { kl.chung.hang.push({ ten, m }); kl.chung.bao?.(); if (!kl.xong || kl.qua) return; if (kl.tong() >= kl.max) quaKL(kl); else if ($("nv-bang").open) NhapVai.veLai(); }
  function nhanKL(id, m) { const b = kl.ban.get(id); if (!b || b.roi) return; m = Math.max(0, Math.min(kl.max, Math.floor(m) || 0)); b.m += m; rutKL(b.ten, m); } // một bạn vừa gây m sát thương
  function roiKL(id) { const b = kl?.ban.get(id); if (!b || b.roi || kl.qua) return; b.roi = true; const m = Math.max(0, Math.floor(kl.max / kl.n) - b.m); kl.tru += m; bao(`${b.ten} rời trận, trùm mất phần máu của bạn ấy.`); rutKL(b.ten, m); }
  function quaKL(t) {
    if (t.qua) return; t.qua = true; if (t.minh.m > 0) { G.klSo++; if (G.kl !== NhapVai.homNay()) { G.kl = NhapVai.homNay(); const o = LT.moi(t.l, LT.CAP_KL, undefined, ngauN(360)); t.noi = them(o); Nhac.phat("batDuoc"); } veHud(); luu(); }
    if (ban || $("nv-bang").open && $("nv-bang").dataset.ten !== KIET) bao(`Cả nhóm đã hạ ${tenKL(t.l)}!${t.noi ? ` Bạn được tặng ${LT.L(t.l).ten} ✦, đã vào ${t.noi}.` : ""}`, "vui"); else ketKL(t);
  }
  function ketKL(t) {
    if ($("nv-bang").open) dongBang(); bang(t.qua ? `Đã hạ ${tenKL(t.l)}!` : KIET, (h) => {
      const ds = [t.minh, ...t.ban.values()].sort((a, b) => b.m - a.m), con = Math.max(0, t.max - t.tong());
      h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(t.l)}" alt=""><b>${an(tenKL(t.l))}</b>${vach(t.qua ? 0 : con, t.max)}</div><div><p>${t.noi ? `Quà hôm nay: <b>${an(LT.L(t.l).ten)} ✦ màu hiếm</b>, đã vào ${t.noi}.` : t.qua ? "Quà màu hiếm mỗi ngày chỉ có một lần. Mai có con khác." : t.n > 1 ? "Các bạn vẫn đang đánh. Họ hạ được thì bạn cũng có quà, cứ để bảng này mở hoặc đi chơi tiếp." : `Nó còn ${Math.ceil((con / t.max) * 100)}% máu. Thử đổi sang con có hệ khắc rồi đánh lại.`}</p><ol class="cong">${ds.map((x) => `<li><span>${an(x.ten)}</span><i><u style="width:${Math.min(100, (x.m / t.max) * 100)}%"></u></i><b>${soVn(x.m)}</b></li>`).join("")}</ol><div class="hang">${t.qua || t.n > 1 ? "" : '<button class="chinh" type="button">Đánh lại</button>'}<button class="phu" type="button" data-dong>Đóng</button></div></div></div>`;
      const b = h.querySelector(".chinh"); if (b) b.onclick = () => { dongBang(); danhKL(t.l, [], 1, ""); };
    });
  }
  async function riengKL(id, d) {
    const o = phong.nguoi.get(id), ma = String(d.ma);
    if (d.k === "klm") { if (!CUOI.includes(d.l)) return; if (ban || !G.doi.length || klCho || klMoi || NhapVai.dangThoai() || document.body.classList.contains("o-dau")) return phong.gui(id, { k: "klk", ma }); dongBang(); if ($("choi-mang").open) $("choi-mang").close(); dk.tha(); const t = klCho = { id, ma }, c = await thoai(o.ten, `Cùng mình đánh ${tenKL(d.l)} nhé! Ai cũng được tính cấp 50.`, { chon: ["Đi thôi!", "Để sau"] }); if (klCho !== t) return; if (c) klCho = null; else { bao("Chờ mọi người vào đủ…"); setTimeout(() => { if (klCho === t) klCho = null; }, 40000); } return phong?.gui(id, { k: c === 0 ? "klt" : "klk", ma }); }
    if (d.k === "klt" || d.k === "klk") { if (klMoi?.ma === ma) klMoi.nhan(id, d.k === "klt"); else if (d.k === "klt" && kl?.ma !== ma) phong.gui(id, { k: "klh", ma }); return; }
    if (d.k === "klh") { if (klCho?.id === id && klCho.ma === ma) { klCho = null; if (NhapVai.dangThoai()) NhapVai.huyThoai(); bao(`${o.ten} đã đi trước hoặc huỷ lời mời.`); } return; }
    if (d.k === "klb") {
      if (klCho?.id !== id || klCho.ma !== ma || !CUOI.includes(d.l) || !Array.isArray(d.ds)) return; klCho = null; const ds = [...new Set(d.ds)].slice(0, 8), ban_ = ds.filter((x) => x !== phong.net.id && phong.nguoi.has(x));
      if (ban || NhapVai.dangThoai()) { for (const x of ban_) phong.gui(x, { k: "klr", ma }); return; } dongBang(); return danhKL(d.l, ban_, ds.length, ma);
    }
    if (kl?.ma !== ma || !ma) return; if (d.k === "kld") nhanKL(id, d.m); if (d.k === "klr") roiKL(id);
  }

  // ---------- Nói chuyện, vào nhà ----------
  const CHU = { vien: "Vào Viện", hoi: "Hồi sức", kho: "Lấy đồ", nha: "Vào nhà", gym: "Thách đấu", do: "Đi đò", than: "Lại gần", ban: "Tương tác", giaosu: "Nói chuyện" };
  async function lam() {
    if (NhapVai.dangThoai()) return NhapVai.tiep(); if (cau && !ban) return giat(); const n = tg.gan; if (!n && !ban && !$("nv-bang").open) { const e = G.doi.length ? thuGan() : null; if (e) return nemNgoc(e); if (huongNuoc()) return thaCau(); } if (!n || ban || $("nv-bang").open) return; dk.tha(); const a = n.mo?.startsWith("mini") ? NhanVat.anh(n.mo, n.ao) : "";
    if (n.dau) return dauSi(n); if (n.noi === "gym") return thuLinh();
    if (n.noi === "giaosu") return giaoSu(a); if (n.noi === "vien") return moDoi("free"); if (n.noi === "kho") return moTui(); if (n.noi === "nha") return moTui("nv");
    if (n.noi === "hoi") { hoiCa(); Nhac.phat("hoi"); bao("Cả đội đã đầy máu", "vui"); veHud(); return moDoi("kho"); }
    if (n.noi === "do") { if (await thoai(n.ten, n.loi[0], { chon: ["Lên đò", "Thôi"], anh: a })) return; return G.vung === "cang" ? sang("dao", 20, 31) : sang("cang", 32.5, 24.5); }
    if (n.noi === "than") { if (!G.doi.length) return; if (await thoai(n.ten, "Linh thú huyền thoại đang nhìn bạn chằm chằm…", { chon: ["Thách đấu", "Lùi lại"], anh: anh(n.thu) })) return; thayLoai(n.thu); const c = Math.max(n.cap, Math.min(100, Math.max(...G.doi.map((c) => c.c)))), r = await danh({ b: [LT.moi(n.thu, c)], kho: 0.9, nhac: "trum" }); if (r.bat) { G.than.push(n.thu); tg.bo(n); } await batDuoc(r); await thuong(r); await xong(r); if (!r.thang && !r.chay) return veTram(); if (r.thang && !r.bat) await thoai(n.ten, "Nó gầm một tiếng rồi đứng dậy như chưa có gì xảy ra. Muốn bắt thì ném ngọc khi nó còn máu."); return; }
    if (n.noi === "ban") return voiBan(n.id); if (n.loi) return thoai(n.ten, n.loi, { anh: a });
  }
  async function giaoSu(a) {
    if (G.doi.length) return thoai("Giáo sư Trầm", ["Khắc hệ là quan trọng nhất: Nước dập Lửa, Lửa đốt Cỏ, Cỏ hút Nước. Mở Sách để xem cả bảng.", "Viện của tôi có mọi linh thú, thích con nào cứ lấy, không mất gì cả. Kẹo Cấp, Đá Tiến Hoá, ngọc, thuốc trong Túi cũng vậy."], { anh: a });
    await thoai("Giáo sư Trầm", ["Chào bạn! Vùng đất này đầy linh thú, mỗi con một hệ, một tính nết.", "Chọn một con để bắt đầu nhé. Hai con kia sau này vẫn lấy được miễn phí trong Viện."], { anh: a });
    const k = await new Promise((r) => { let c = -1; bang("Chọn bạn đồng hành", (h) => { h.innerHTML = `<div class="luoi khoi" style="--o:150px"></div>`; KHOI.forEach((l, i) => { const i2 = LT.L(l), b = document.createElement("button"); b.type = "button"; b.className = "o"; b.innerHTML = `<img src="${anh(l)}" alt=""><span>${i2.ten}</span><span>${i2.he.map(chip).join("")}</span><small>${an(i2.ta)}</small>`; b.onclick = () => { c = i; dongBang(); }; h.firstChild.append(b); }); }, { dong: () => r(c) }); }); if (k < 0) return;
    const o = LT.moi(KHOI[k], 5); them(o); Nhac.phat("batDuoc"); await taoTheo(); veHud(); luu(); await thoai("Giáo sư Trầm", [`${ten(o)} thích bạn rồi đấy. Nó sẽ đi theo sau lưng bạn.`, "Đi lên cổng phía bắc là Đồng Xanh. Chạm vào linh thú trong cỏ cao, đánh cho yếu rồi ném ngọc. Mũi tên vàng dưới chân chỉ đường cho bạn."], { anh: a });
  }

  // ---------- Bảng: đội, túi, sách, bản đồ, bạn bè, cài đặt ----------
  const oThu = (o, mo) => { const b = document.createElement("button"); b.type = "button"; b.className = "o"; b.innerHTML = `<img src="${anh(o.l)}" alt="" loading="lazy"><span>${an(ten(o))}${o.s === undefined ? "" : " ✦"}</span>${o.c ? `<small>Cấp ${o.c}</small>` : LT.L(o.l).he.map(chip).join("")}`; b.onclick = mo; return b; };
  function moDoi(the = "doi") {
    let xem = null; bang("Linh thú", (h, t, lai) => {
      if (xem) return chiTiet(h, xem, (x) => { xem = x; lai(x !== null); }); const l = document.createElement("div"); l.className = "luoi";
      if (t === "doi") { h.innerHTML = `<p class="ghi-chu">Con đứng đầu ra trận trước. Bấm vào một con để nâng cấp, đổi chiêu, tiến hoá.</p>`; for (const o of G.doi) l.append(oThu(o, () => { xem = o; lai(); })); if (!G.doi.length) h.innerHTML = `<p class="ghi-chu">Chưa có con nào. Tới gặp Giáo sư Trầm, hoặc mở thẻ Nhận miễn phí.</p>`; }
      else if (t === "kho") { h.innerHTML = `<p class="ghi-chu">${G.kho.length ? "Những con đang nghỉ trong kho." : "Kho trống. Đội đủ 6 con thì con bắt thêm vào đây."}</p>`; for (const o of G.kho) l.append(oThu(o, () => { xem = o; lai(); })); }
      else { h.innerHTML = `<p class="ghi-chu">Lấy con nào cũng được, bao nhiêu cũng được, không cần cấp hay huy hiệu.</p>`; for (const id of LT.DS) l.append(oThu({ l: id }, async () => { const c = Math.max(5, ...G.doi.map((c) => c.c)), dau = !G.doi.length, noi = them(LT.moi(id, c)); Nhac.phat("batDuoc"); bao(`${LT.L(id).ten} cấp ${c} đã vào ${noi}`, "vui"); if (dau) await taoTheo(); veHud(); luu(); })); }
      h.append(l);
    }, { the: [["doi", `Đội (${G.doi.length})`], ["kho", `Kho (${G.kho.length})`], ["free", "Nhận miễn phí"]], dang: the, dong: () => { taoNgua(); veHud(); luu(); } });
  }
  function chiTiet(h, o, ve) {
    const l = LT.L(o.l), doi = G.doi.includes(o), lai = () => { h.innerHTML = ""; chiTiet(h, o, ve); }, nut = (chu, lam, lop = "phu", tat = false) => { const b = document.createElement("button"); b.type = "button"; b.className = lop + " nho"; b.textContent = chu; b.disabled = tat; b.onclick = lam; return b; };
    h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(o.l)}" alt=""><b>${an(l.ten)}${o.s === undefined ? "" : " ✦"}</b><span>${l.he.map(chip).join("")}</span><small>Cấp ${o.c}</small>${vach(o.xp - LT.canXp(o.c), LT.canXp(o.c + 1) - LT.canXp(o.c))}<p class="ghi-chu">${an(l.ta)}</p></div><div><ul class="cs">${[["Máu", LT.toiDa(o.l, o.c), l.mauCs[0]], ["Công", LT.cs(o.l, o.c, "cong"), l.mauCs[1]], ["Thủ", LT.cs(o.l, o.c, "thu"), l.mauCs[2]], ["Tốc độ", LT.cs(o.l, o.c, "toc"), l.mauCs[3]]].map(([t, n, g]) => `<li><span>${t}</span><i><u style="width:${Math.min(100, g / 1.35)}%"></u></i><b>${n}</b></li>`).join("")}</ul><h3>Chiêu (bấm để đổi)</h3><div class="ch"></div><h3>Vật giữ (bấm để đổi)</h3><div class="ch vg"></div><div class="hang v"></div><div class="hang w"></div></div></div>`;
    const ch = h.querySelector(".ch"); for (let i = 0; i < 4; i++) { const c = o.ch[i] && LT.C(o.ch[i]), b = document.createElement("button"); b.type = "button"; b.className = "chieu"; b.style.setProperty("--h", c ? LTTran.mauHe(c.he) : "#999"); b.innerHTML = c ? `${BT(c.he)}<span><b>${an(c.ten)}</b><small>${c.luc ? "Lực " + c.luc : "Hỗ trợ"}</small></span>` : "<span><b>Ô trống</b></span>"; b.onclick = () => chonChieu(h, o, i, lai); ch.append(b); }
    const nutVat = (g, chon) => { const [t, m, bt] = LT.VAT[g] || ["Không mang gì", "Chọn một trong 12 món, miễn phí.", "tui"], b = document.createElement("button"); b.type = "button"; b.className = "chieu"; b.style.setProperty("--h", g ? "#b07a35" : "#999"); b.innerHTML = `${BT(bt)}<span><b>${t}</b><small>${m}</small></span>`; b.onclick = chon; return b; };
    h.querySelector(".vg").append(nutVat(o.g, () => { h.innerHTML = '<button class="phu nho" type="button">‹ Quay lại</button><p class="ghi-chu">Mỗi con mang một món, tự có tác dụng trong trận.</p><div class="ch"></div>'; h.firstChild.onclick = lai; for (const g of ["", ...Object.keys(LT.VAT)]) h.lastChild.append(nutVat(g, () => { if (g) o.g = g; else delete o.g; Nhac.phat("mo"); lai(); })); }));
    const keo = (n) => () => { const cu = o.c, d = Math.min(100, o.c + n); if (d === cu) return; o.c = d; o.xp = LT.canXp(d); o.hp = LT.toiDa(o.l, d); Nhac.phat("len"); bao(`${l.ten} lên cấp ${d}!`, "vui"); lai(); };
    h.querySelector(".v").append(nut("Kẹo +1 cấp", keo(1), "chinh", o.c >= 100), nut("Kẹo +10", keo(10), "chinh", o.c >= 100), nut("Tối đa", keo(100), "chinh", o.c >= 100)); if (l.tien) h.querySelector(".v").append(nut(`Tiến hoá: ${LT.L(l.tien.l).ten}`, () => { LT.tienHoa(o, l.tien.l); thayLoai(o.l); if (!G.bat.includes(o.l)) G.bat.push(o.l); Nhac.phat("batDuoc"); bao(`Đã thành ${ten(o)}!`, "vui"); lai(); }, "chinh"));
    const w = h.querySelector(".w"), chuyen = (a, b) => { a.splice(a.indexOf(o), 1); b.push(o); }; w.append(nut("‹ Quay lại", () => ve(null)));
    if (doi) w.append(nut("Đưa lên đầu", () => { G.doi.splice(G.doi.indexOf(o), 1); G.doi.unshift(o); ve(null); }, "phu", G.doi[0] === o), nut("Cất vào kho", () => { chuyen(G.doi, G.kho); ve(null); }, "phu", G.doi.length < 2)); else w.append(nut(G.doi.length < TOI_DA ? "Đưa vào đội" : "Đổi với con cuối đội", () => { if (G.doi.length >= TOI_DA) G.kho.push(G.doi.pop()); chuyen(G.kho, G.doi); ve(null); }));
    if (!doi) w.append(nut("Thả về rừng", async (e) => { if (e.target.dataset.chac) { G.kho.splice(G.kho.indexOf(o), 1); return ve(null); } e.target.dataset.chac = 1; e.target.textContent = "Bấm lần nữa để thả"; }));
    for (const [id, b] of phong?.nguoi || []) w.append(nut(`Tặng ${b.ten}`, () => { phong.gui(id, { k: "tang", o: { ...o } }); bao(`Đã tặng ${b.ten} một ${l.ten}`, "vui"); }));
  }
  function chonChieu(h, o, i, xongRoi) {
    h.innerHTML = `<p class="ghi-chu">Chiêu nào cũng học được ngay. Chiêu trùng hệ với ${an(ten(o))} mạnh thêm một nửa.</p><div class="ch"></div>`; const l = h.querySelector(".ch"); const v = document.createElement("button"); v.type = "button"; v.className = "phu nho"; v.textContent = "‹ Giữ như cũ"; v.onclick = xongRoi; h.prepend(v);
    for (const id of LT.hocDuoc(o.l).sort((a, b) => LT.L(o.l).he.includes(LT.C(b).he) - LT.L(o.l).he.includes(LT.C(a).he) || LT.C(b).luc - LT.C(a).luc)) { const c = LT.C(id), b = document.createElement("button"); b.type = "button"; b.className = "chieu"; b.disabled = o.ch.includes(id); b.style.setProperty("--h", LTTran.mauHe(c.he)); b.innerHTML = `${BT(c.he)}<span><b>${an(c.ten)}</b><small>${taChieu(c)}</small></span>`; b.onclick = () => { o.ch[Math.min(i, o.ch.length)] = id; Nhac.phat("mo"); xongRoi(); }; l.append(b); }
  }
  const taChieu = (c) => [c.luc ? `Lực ${c.luc}` : "Hỗ trợ", c.trung < 100 ? `trúng ${c.trung}%` : "", c.hq.uu ? "ra đòn trước" : "", c.hq.nghi ? "chờ 2 lượt" : "", c.hq.hut ? "hút máu" : "", c.hq.hoi ? `hồi ${c.hq.hoi * 100}% máu` : "", c.hq.nhieu ? "đánh 2–4 lần" : "", c.hq.tt ? `${c.hq.tt[1]}% ${LT.TT[c.hq.tt[0]]}` : "", c.hq.ta ? "tăng " + c.hq.ta.map(([k]) => LT.CS[k]).join(", ") : "", c.hq.dich ? `giảm ${c.hq.dich.map(([k]) => LT.CS[k]).join(", ")} địch` : ""].filter(Boolean).join(" · ");

  function moTui(the = "do") {
    bang("Túi đồ", (h, t, lai) => {
      const l = document.createElement("div"); l.className = "luoi"; const o = (hinh, chu, mo, lam, dang = false, mau = "") => { const b = document.createElement("button"); b.type = "button"; b.className = "o"; if (mau) b.style.setProperty("--mau", mau); b.setAttribute("aria-pressed", dang); b.innerHTML = `${hinh}<span>${an(chu)}</span><small>${an(mo)}</small>`; b.onclick = lam; l.append(b); };
      if (t === "do") {
        h.innerHTML = `<p class="ghi-chu">Tất cả miễn phí và dùng không bao giờ hết.</p>`; for (const k in LT.NGOC) o(`<i class="ngoc" style="--b:#${LTTran.MAUNGOC[k].toString(16)}"></i>`, LT.NGOC[k][0], "Dùng trong trận", () => bao("Chạm vào linh thú trong cỏ cao, rồi chọn Bắt / Túi"));
        o(BT("thuoc"), "Thuốc Tiên", "Đầy máu cả đội", () => { hoiCa(); Nhac.phat("hoi"); bao("Cả đội đã đầy máu", "vui"); }, false, "#38b53d"); o(BT("keo"), "Kẹo Cấp", "Lên cấp ngay", () => moDoi(), false, "#e0487a"); o(BT("da"), "Đá Tiến Hoá", "Tiến hoá ngay", () => moDoi(), false, "#5a7bd8"); o(BT("bando"), "Vé Dịch Chuyển", "Tới vùng bất kỳ", moBanDo, false, "#b07a35"); o(BT("sach"), "Sách Chiêu", "Đổi chiêu tự do", () => moDoi(), false, "#7a5ac8"); o(BT("dai"), "Vật Giữ", "12 món, chọn trong từng con", () => moDoi(), false, "#b07a35"); o(BT("nuoc"), "Cần Câu", "Đứng cạnh nước rồi bấm Câu cá", () => bao("Tới sát mép nước, bấm nút Câu cá. Phao chìm thì bấm Giật ngay."), false, "#2f8fe6");
      } else if (t === "cuoi") { h.innerHTML = `<p class="ghi-chu">Cưỡi thì đi nhanh gấp rưỡi. Bấm con nào là cưỡi con đó.</p>`; o(BT("chay"), "Đi bộ", "Không cưỡi", () => { G.cuoi = ""; lai(true); }, !G.cuoi); for (const id of LT.DS.filter((x) => LT.L(x).cao >= 1.2)) o(`<img src="${anh(id)}" alt="" loading="lazy">`, LT.L(id).ten, "", () => { G.cuoi = id; Nhac.phat("mo"); lai(true); }, G.cuoi === id); }
      else { h.innerHTML = `<p class="ghi-chu">Đổi nhân vật lúc nào cũng được.</p>`; for (const n of NV) o(`<img src="${anhNV(n)}" alt="">`, "Kiểu " + (NV.indexOf(n) + 1), "", () => { G.nv = n; lai(true); }, G.nv === n); }
      h.append(l);
    }, { the: [["do", "Vật phẩm"], ["cuoi", "Thú cưỡi"], ["nv", "Nhân vật"]], dang: the, dong: async () => { if (tg.ta.mo !== G.nv) await taoTa(); await taoNgua(); veHud(); luu(); } });
  }
  function moSach() {
    let xem = null; bang("Sách linh thú", (h, t, lai) => {
      if (t === "khac") { h.innerHTML = `<p class="ghi-chu">Hàng là hệ của chiêu, cột là hệ của con bị đánh. <b>2</b>: mạnh gấp đôi, <b>½</b>: còn một nửa.</p><div class="cuon"><table class="khac"><tr><th></th>${Object.keys(LT.HE).map((d) => `<th title="${LT.HE[d]}" style="--h:${LTTran.mauHe(d)}">${BT(d)}</th>`).join("")}</tr>${Object.keys(LT.HE).map((a) => `<tr><th style="--h:${LTTran.mauHe(a)}">${BT(a)}<span>${LT.HE[a]}</span></th>${Object.keys(LT.HE).map((d) => { const k = LT.heSo(a, [d]); return `<td class="${k > 1 ? "hai" : k < 1 ? "nua" : ""}">${k > 1 ? "2" : k < 1 ? "½" : ""}</td>`; }).join("")}</tr>`).join("")}</table></div>`; return; }
      if (xem) { const l = LT.L(xem), noi = THU_TU.filter((v) => V[v].thu?.[xem] || V[v].npc?.some((n) => n.thu === xem)).map((v) => V[v].ten), d = danNay(); for (const v of THU_TU) if (V[v].dem?.[xem]) noi.push(`${V[v].ten} (ban đêm)`); if (d.l === xem) noi.push(`${V[d.v].ten} (kéo đàn hôm nay)`); if (CAU[xem]) noi.push("câu ở vùng có nước"); h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(xem)}" alt=""><b>${l.ten}</b><span>${l.he.map(chip).join("")}</span></div><div><p>${an(l.ta)}</p><p class="ghi-chu">${noi.length ? `Gặp ở: ${noi.join(", ")}.` : "Không gặp ngoài hoang dã: nuôi cho tiến hoá, hoặc nhận miễn phí ở Viện Linh Thú."}${l.tien ? ` Tiến hoá thành ${LT.L(l.tien.l).ten} ở cấp ${l.tien.cap}.` : ""}</p><p class="ghi-chu">Sợ hệ: ${Object.keys(LT.HE).filter((a) => LT.heSo(a, l.he) > 1).map(chip).join(" ") || "không có"}</p><p class="ghi-chu">Chịu tốt: ${Object.keys(LT.HE).filter((a) => LT.heSo(a, l.he) < 1).map(chip).join(" ") || "không có"}</p><button class="phu nho" type="button">‹ Quay lại</button></div></div>`; h.querySelector("button").onclick = () => { xem = null; lai(); }; return; }
      h.innerHTML = `<p class="ghi-chu">Đã bắt ${G.bat.length}/${LT.DS.length}, đã gặp ${G.thay.length}.</p><div class="luoi"></div>`; for (const id of LT.DS) { const th = G.thay.includes(id), b = oThu({ l: id }, () => { xem = id; lai(); }); b.classList.toggle("bong-den", !th); if (!th) b.querySelector("span").textContent = "???"; b.insertAdjacentHTML("afterbegin", `<em>${LT.L(id).so}</em>`); if (G.bat.includes(id)) b.classList.add("da-bat"); h.lastChild.append(b); }
    }, { the: [["thu", "Linh thú"], ["khac", "Bảng khắc hệ"]] });
  }
  function moBanDo() {
    bang("Bản đồ", (h) => { h.innerHTML = `<p class="ghi-chu">Bấm một vùng để dịch chuyển tới đó ngay.</p><p class="dan-nay"><img src="${anh(danNay().l)}" alt=""><span><b>${chuDan()}.</b> Vào cỏ ở đó dễ gặp nó, màu hiếm nhiều gấp ba.</span></p><div class="ban-do luoi" style="--o:150px"></div>`; for (const ma of THU_TU) { const v = V[ma], b = document.createElement("button"); b.type = "button"; b.className = "o vung-" + v.nen; b.setAttribute("aria-pressed", ma === G.vung); b.innerHTML = `<span>${THU_TU.indexOf(ma) + 1}. ${v.ten}</span><small>${v.cap ? `Cấp ${v.cap[0]}–${v.cap[1]}` : ma === "lang" ? "Viện Linh Thú" : ""}${v.gym ? `${v.cap ? " · " : ""}${G.huy.includes(ma) ? "★ đã hạ" : "Nhà thi đấu"}` : ""}</small>`; b.onclick = () => { dongBang(); if (ma !== G.vung) Nhac.phat("cong"); sang(ma); }; h.lastChild.append(b); } });
  }
  function moCaiDat() {
    bang("Cài đặt", (h) => {
      h.innerHTML = `<div class="hang"><label>Tiếng động <input id="cd-am" type="range" min="0" max="1" step="0.05" value="${Nhac.am}"></label><label>Nhạc <input id="cd-nhac" type="range" min="0" max="1" step="0.05" value="${Nhac.nhac}"></label></div><div class="hang"><button class="phu nho" id="cd-nhe" type="button">Đồ hoạ: ${nhe ? "Nhẹ" : "Đẹp"} (bấm để đổi)</button><button class="phu nho" id="cd-xoa" type="button">Chơi lại từ đầu</button><a class="phu nho" href="../../index.html#game">Về trang chủ</a></div>
      <h3>Cách chơi</h3><ul class="ghi-chu"><li>Đi: kéo ngón ở nửa trái màn hình, hoặc phím WASD / mũi tên. Nút vàng hay phím E để nói chuyện, vào nhà.</li><li>Bấm dòng mục tiêu ở góc trái (phím G) để tự đi tới nơi, qua cả vùng khác. Kéo cần điều khiển là dừng. Lúc tự đi thì linh thú trong cỏ không chặn đường.</li><li>Một ngày trong game dài 24 phút. Đêm (18 giờ tới 6 giờ) có linh thú riêng. Mỗi ngày thật có một loài kéo đàn tới một vùng, xem trong Bản đồ.</li><li>Vuốt ở nửa phải màn hình, hoặc giữ chuột kéo, để xoay góc nhìn. Nút người lướt (phím F, phím cách) để nhảy qua nước và đá.</li><li>Tới gần linh thú hoang thì bấm Ném ngọc để bắt luôn, khỏi đánh. Vòng ra sau lưng nó thì dễ trúng gấp đôi. Trượt là nó nổi giận.</li><li>Chạm vào linh thú trong cỏ cao là vào trận. Đánh cho yếu máu rồi chọn Bắt / Túi để ném ngọc.</li><li>Đứng cạnh nước thì có nút Câu cá: chờ phao chìm rồi bấm Giật ngay. Câu dễ gặp màu hiếm gấp ba.</li><li>Mỗi con mang được một vật giữ, đổi trong bảng của từng con.</li><li>Chiêu có viền sáng là khắc hệ, đánh mạnh gấp đôi. Chiêu trùng hệ của linh thú mạnh thêm một nửa.</li><li>Nút Khổng lồ: mỗi ngày một con trùm, đánh một mình hoặc rủ cả phòng cùng rút chung một thanh máu. Hạ lần đầu trong ngày được một con màu hiếm.</li><li>Phím tắt: Q đội, B túi, L sách, M bản đồ, K linh thú khổng lồ, R cưỡi. Trong trận: phím 1–4 ra chiêu.</li><li>Thủ lĩnh và linh thú huyền thoại luôn mạnh ít nhất bằng con mạnh nhất của bạn.</li></ul><p class="ghi-chu">Linh thú, tên và bản đồ trong game do web này tự đặt. Mô hình 3D: Quaternius, Kenney (CC0). Biểu tượng: game-icons.net (CC BY 3.0).</p>`;
      const am = () => { Nhac.dat(+$("cd-am").value, +$("cd-nhac").value); }; $("cd-am").onchange = () => { am(); Nhac.phat("mo"); }; $("cd-nhac").oninput = am; $("cd-nhe").onclick = () => { NhapVai.ghi("ngoc.nhe", !nhe); luu(); location.reload(); };
      $("cd-xoa").onclick = (e) => { if (!e.target.dataset.chac) { e.target.dataset.chac = 1; e.target.textContent = "Xoá hết linh thú, bấm lần nữa để chắc chắn"; return; } localStorage.removeItem(KHOA); ban = true; removeEventListener("pagehide", luu); location.reload(); };
    });
  }

  // ---------- Chơi chung ----------
  const banDoi = () => G.doi.map((c) => ({ l: c.l, c: 50, ch: c.ch, ...(c.g ? { g: c.g } : {}), ...(c.s === undefined ? {} : { s: c.s }) }));
  function nguoiMoi(id, o) {
    const e = [...tg.vat].find((e) => e.id === id), nv = NV.includes(o.nv) ? o.nv : NV[0], cung = o.vg === G.vung; if (e && (!cung || e.mo !== nv)) { if (e.pet) tg.bo(e.pet); tg.bo(e); }
    if (!cung || ban && !tg.ta) return; if (e && e.mo === nv) { e.toi = [o.x, o.z]; const l = Object.hasOwn(LT.LOAI, o.l) ? o.l : ""; if (e.l !== l) { e.l = l; if (e.pet) { tg.bo(e.pet); e.pet = null; } if (l) tg.them({ mo: LT.L(l).mo, cao: Math.min(1.7, LT.L(l).cao), mau: LT.L(l).mau, x: e.x, z: e.z, theo: e }).then((p) => { if (!p) return; if (!tg.vat.has(e) || e.pet) tg.bo(p); else e.pet = p; }); } return; }
    if (dangTao.has(id)) return; dangTao.add(id); tg.them({ mo: nv, ...mac(nv), cao: 1.25, x: o.x, z: o.z, id, noi: "ban", ten: o.ten, lop: "ban" }).then(() => dangTao.delete(id));
  }
  const dangTao = new Set(), nguoiDi = (id) => { for (const e of [...tg.vat]) if (e.id === id) { if (e.pet) tg.bo(e.pet); tg.bo(e); } if (dichDau === id) nhanTin({ k: "thua" }); roiKL(id); };
  const nhanTin = (d) => { hangTin.push(d); choTin?.(); }, choKieu = (kieu) => new Promise((r) => { const xet = () => { const i = hangTin.findIndex((d) => d.k === kieu || d.k === "thua"); if (i < 0) return; choTin = null; clearTimeout(het); r(hangTin.splice(i, 1)[0]); }, het = setTimeout(() => { choTin = null; r(null); }, 70000); choTin = xet; xet(); });
  async function voiBan(id) { const o = phong.nguoi.get(id); if (!o) return; if (await thoai(o.ten, "Muốn làm gì cùng bạn này?", { chon: ["Thách đấu", "Thôi"] })) return; if (!G.doi.length) return bao("Bạn chưa có linh thú nào."); choMoi = id; phong.gui(id, { k: "moi" }); bao(`Đã gửi lời thách đấu tới ${o.ten}`); }
  async function dauBan(id, b, toiLa, hat) {
    dichDau = id; hangTin = []; const ds = (Array.isArray(b) ? b : []).slice(0, 6).map(LT.chuan).filter(Boolean).map((c) => LT.chuan({ ...c, c: 50, hp: undefined })), o = phong.nguoi.get(id); if (!ds.length || !o) { dichDau = null; return; }
    dongBang(); const r = await danh({ a: banDoi().map(LT.chuan), b: ds, kieu: "pvp", ten: o.ten, toi: toiLa, hat, nhac: "trum", mang: { gui: (d) => phong.gui(id, d), cho: choKieu } }); dichDau = null; bao(r.thang ? `Bạn đã thắng ${o.ten}!` : `${o.ten} đã thắng.`, r.thang ? "vui" : ""); await xong(r);
  }
  async function rieng(id, d) {
    const o = phong.nguoi.get(id); if (!o || !d || typeof d !== "object") return; if (/^kl/.test(d.k)) return riengKL(id, d);
    if (["lenh", "thay", "thua"].includes(d.k)) { if (dichDau === id) nhanTin(d); return; }
    if (d.k === "moi") { if (ban || NhapVai.dangThoai() || !G.doi.length) return phong.gui(id, { k: "ban" }); dongBang(); dk.tha(); const c = await thoai(o.ten, "Đấu với mình một trận nhé! Hai bên đều được tính cấp 50.", { chon: ["Nhận lời", "Để sau"] }); phong?.gui(id, c === 0 ? { k: "nhan", doi: banDoi() } : { k: "ban" }); return; }
    if (d.k === "ban") { if (choMoi === id) { choMoi = null; bao(`${o.ten} đang bận`); } return; }
    if (d.k === "nhan" && choMoi === id) { choMoi = null; if (ban) return phong.gui(id, { k: "ban" }); const hat = ngauN(2 ** 31); phong.gui(id, { k: "bat", doi: banDoi(), hat }); return dauBan(id, d.doi, 0, hat); }
    if (d.k === "bat" && !ban) return dauBan(id, d.doi, 1, Number(d.hat) | 0);
    if (d.k === "tang") { const c = LT.chuan(d.o); if (c) { bao(`${o.ten} tặng bạn ${ten(c)}, đã vào ${them(c)}`, "vui"); Nhac.phat("batDuoc"); veHud(); luu(); } }
  }
  phong = NhapVai.phong({ g: "lt", tenGame: "Linh Thú Phiêu Lưu", rieng, chat: NhapVai.chat, moi: nguoiMoi, di: nguoiDi, doi: () => vePhong(), toi: () => ({ vg: G.vung, x: +(tg.ta?.x || 0).toFixed(2), z: +(tg.ta?.z || 0).toFixed(2), nv: G.nv, l: G.doi[0]?.l || "" }) });
  const vePhong = () => NhapVai.vePhong(phong, V, (m) => { if (!ban) batDau().then(() => sang(m.vg, m.x, m.z)); });

  NhapVai.nutPhong(phong);

  // ---------- Nút, phím ----------
  const veCuoi = () => { $("cuoi").innerHTML = BT(G.cuoi ? "chay" : "cuoi"); }, doiCuoi = () => { if (ban) return; if (G.cuoi) { G.cuoiCu = G.cuoi; G.cuoi = ""; } else G.cuoi = G.cuoiCu || "soixam"; Nhac.phat("mo"); taoNgua(); luu(); };
  const MUC = [["doi", "Đội", () => moDoi()], ["tui", "Túi", () => moTui()], ["sach", "Sách", moSach], ["boss", "Khổng lồ", moKhongLo], ["ban", "Bạn bè", () => $("choi-mang").showModal()], ["cai", "Cài đặt", moCaiDat]];
  for (const [k, t, f] of MUC) { const b = document.createElement("button"); b.type = "button"; b.className = "lop"; b.style.position = "relative"; b.setAttribute("aria-label", t); b.innerHTML = BT(k); b.onclick = () => { if (!ban) { dk.tha(); f(); } }; $("thuc-don").append(b); }
  for (const id of ["the-toi", "muc", "ban-nho"]) $(id).classList.add("cham"); $("the-toi").onclick = () => !ban && moDoi(); $("ban-nho").onclick = () => !ban && moBanDo(); $("muc").onclick = tuDi; $("cuoi").onclick = doiCuoi; $("nhay").innerHTML = BT("tocBien"); $("nhay").onclick = nhay; $("noi-nut").onclick = lam;
  function tuDi() { if (ban) return; thuCan(); if (!nho.tuDi()) moBanDo(); }
  function phim(ma) {
    if (document.body.classList.contains("o-dau")) return; if ($("nv-bang").open || $("choi-mang").open) return; if (document.body.classList.contains("dang-dau")) { const k = /^Digit([1-4])$/.exec(ma)?.[1]; if (k && !$("d-nut").hidden) $("d-nut").querySelectorAll(".chieu")[k - 1]?.click(); return; }
    if (ma === "Space" && !nutCu && !NhapVai.dangThoai()) return nhay(); if (ma === "KeyE" || ma === "Space" || ma === "Enter") return lam(); if (ban || NhapVai.dangThoai()) return; ({ KeyQ: () => moDoi(), KeyB: () => moTui(), KeyL: moSach, KeyM: moBanDo, KeyK: moKhongLo, KeyG: tuDi, KeyR: doiCuoi, KeyF: nhay })[ma]?.();
  }

  // ---------- Vòng lặp ----------
  let truoc = performance.now(), demThu = 0, demLuu = 0, nutCu = "", gioCu = "", demCu = null;
  function khung(gio) {
    requestAnimationFrame(khung); const dt = Math.min(0.05, (gio - truoc) / 1000); truoc = gio; phong.buoc(dt);
    if (DAU.dang) { DAU.dang.buoc(dt); DAU.dang.ve(); return; } if (!tg.ta || !tg.L) return;
    const dau = document.body.classList.contains("o-dau"); tg.dung = ban || dau || NhapVai.dangThoai() || $("nv-bang").open || $("choi-mang").open; const lai = dk.doc(); if (cau && !tg.dung) buocCau(dt, lai); tg.buoc(dt, lai);
    if (ngua) { const t = tg.ta; Object.assign(ngua, { x: t.x, z: t.z, h: t.h, hd: t.hd, dangDi: t.dangDi }); ngua.nhac = t.nhac; ngua.m.g.position.set(t.x, t.nhac || 0, t.z); ngua.m.g.rotation.y = t.h; }
    const luc = Date.now(), dem = laDem(luc), chuGio = `${dem ? "☾" : "☀"} ${String(Math.floor(LTV.gio(luc))).padStart(2, "0")}:${String(Math.floor((luc / 1e4) % 6) * 10).padStart(2, "0")}`;
    if (chuGio !== gioCu) { gioCu = chuGio; $("ban-nho").dataset.gio = chuGio; tg.dem(LTV.toiTroi(luc)); } if (dem !== demCu && !dau) { if (demCu !== null) bao(dem ? "Đêm xuống, linh thú ban đêm bắt đầu ra cỏ" : "Trời sáng rồi, linh thú ban đêm về ngủ"); demCu = dem; }
    tg.ve(); if (dau) return; nho.buoc();
    let thu = null; const g = tg.dung ? null : tg.gan, chu = cau ? (cau.t < cau.luc ? "Đang câu…" : "Giật!") : g ? (g.dau ? "Đấu" : CHU[g.noi] || "Nói chuyện") : tg.dung ? "" : G.doi.length && (thu = thuGan()) ? (sauLung(thu) ? "Ném lén ×2" : "Ném ngọc") : huongNuoc() ? "Câu cá" : ""; if (chu !== nutCu) { nutCu = chu; $("noi-nut").hidden = !chu; $("noi-nut").classList.toggle("giat", chu === "Giật!"); $("noi-nut").innerHTML = chu ? BT(thu ? "ngoc" : !g || cau ? "nuoc" : g.dau || g.noi === "gym" ? "danh" : "noi") + chu : ""; }
    if (tg.dung) return; hoanDau -= dt; if ((demThu += dt) > 5) { demThu = 0; if ([...tg.vat].filter((e) => e.hoang).length < (nhe ? 5 : 8)) thaThu(); } if ((demLuu += dt) > 8) { demLuu = 0; luu(); }
    if (hoanDau > 0 || tg.ta.bay) return; for (const e of tg.vat) { const d = Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z); if (e.hoang && !tg.tuDi && d < 0.5 + e.cao * 0.25) { gapThu(e); return; } if (e.dau && !e.thoi && d < 1.9 && G.doi.length && !G.ha.includes(G.vung + ":" + e.ten)) { dk.tha(); dauSi(e); return; } }
  }

  // ---------- Mở đầu ----------
  for (const n of NV) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<img src="${anhNV(n)}" alt="Kiểu ${NV.indexOf(n) + 1}">`; b.setAttribute("aria-pressed", n === G.nv); b.onclick = () => { G.nv = n; for (const x of $("nhan-vat").children) x.setAttribute("aria-pressed", x === b); if (tg.ta) taoTa(); }; $("nhan-vat").append(b); }
  async function batDau() {
    if (!document.body.classList.contains("o-dau")) return; Nhac.mo(); if (tg.ta.mo !== G.nv) await taoTa(); document.body.classList.remove("o-dau"); $("dau").hidden = true; $("hud").hidden = $("goc-duoi").hidden = false; $("touch").hidden = !matchMedia("(pointer: coarse)").matches; Nhac.nen(V[G.vung].nhac); veHud(); luu(); if (G.doi.length) { bao(chuDan()); if (G.kl !== NhapVai.homNay()) bao(`${tenKL(trumNay())} đang chờ, hạ nó để nhận màu hiếm`); }
    if (matchMedia("(pointer: coarse)").matches) document.documentElement.requestFullscreen?.().catch(() => {}); if (!G.doi.length) thoai("Giáo sư Trầm", "Này bạn ơi, lại đây một chút! Đi theo mũi tên vàng nhé.", { anh: NhanVat.anh("mini_male_a", "giaoSu") });
  }
  $("choi").onclick = batDau; if (G.doi.length) $("choi").textContent = "Chơi tiếp"; addEventListener("pagehide", luu); document.addEventListener("visibilitychange", () => { if (document.hidden && !document.body.classList.contains("o-dau")) luu(); });
  addEventListener("touchstart", (e) => { if (e.pointerType !== "mouse" && $("touch").hidden && !document.body.classList.contains("o-dau")) $("touch").hidden = false; }, { passive: true });
  Phong.sanSang(); requestAnimationFrame(khung);
  window.linhThu = { tg, get G() { return G; }, DAU, vaoVung, phong, gapThu, danh, xong, thaCau, get cau() { return cau; }, get ban() { return ban; } };
  try { await vaoVung(G.vung, G.x, G.z); $("nv-man").classList.remove("toi"); $("choi").disabled = false; } catch (e) { $("nv-man").textContent = "Không tải được game. Kiểm tra mạng rồi tải lại trang."; throw e; }
})();
