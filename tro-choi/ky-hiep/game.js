// Bắc Nam Truyền Kỳ: đi lại, đội hình, trang bị, nhiệm vụ, phụ bản, tháp, hầm mộ, tỷ thí, chơi chung. Luật đánh ở luat.js, màn đấu ở tran-ve.js.
(async () => {
  const { $, an, bao, bang, thoai, man, dongBang, homNay } = NhapVai, { V, toi, cho, keTiep, THU_TU, CHUYEN, BUOC } = KHV, D = KHD, { anhNv, MAUHE } = KHTran, KHOA = "kh-luu", MUC = ["Thường", "Khó", "Ác mộng"], GIO = 25, co = Object.hasOwn;
  const nhe = NhapVai.doc("ngoc.nhe") ?? (matchMedia("(pointer: coarse)").matches && (navigator.deviceMemory || 4) <= 4), ngauN = (n) => Math.floor(Math.random() * n), so = (v, a, b, m = a) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : m), mau = (x) => "#" + x.toString(16).padStart(6, "0");

  // ---------- Bản lưu ----------
  function docLuu() {
    const o = NhapVai.doc(KHOA) || {}, doi = (Array.isArray(o.doi) ? o.doi : ["kiem", "tang", "phap", "y", "cung"].map((p, i) => (i ? { p } : { p, nv: D.NV[ngauN(D.NV.length)], ten: "Bạn" }))).slice(0, 5).map(KH.chuanNguoi);
    return { doi: doi.length ? doi : [KH.chuanNguoi({})], do: KH.chuanDo(o.do), c: so(o.c, 1, 100), xp: so(o.xp, 0, 1e9), vung: co(V, o.vung) ? o.vung : "thanh", x: o.x, z: o.z, b: so(o.b, 0, BUOC.length), dem: so(o.dem, 0, 99), sao: D.PHUBAN.map((_, i) => [0, 1, 2].map((m) => so(o.sao?.[i]?.[m], 0, 3))), thap: so(o.thap, 0, 9999), ham: so(o.ham, 0, 9999), thang: so(o.thang, 0, 1e6), tp: co(D.TRAN, o.tp) ? o.tp : "tudo", ngay: { d: so(o.ngay?.d, 0, 1e6), diem: so(o.ngay?.diem, 0, 1e9), kl: so(o.ngay?.kl, 0, 1e9) }, cuoi: !!o.cuoi, moi: o.moi !== false };
  }
  let G = docLuu(), daBao = false; const tg = TheGioi.tao($("c"), { nhe }), DAU = KHTran.tao(tg); let ban = true, dung = null, ngua = null, hoanDau = 0, phong = null, tran = null, moiCho = null, oCho = null, treo = false, doan = [];
  const luu = () => { if (tg.ta && !ban) { G.x = tg.ta.x; G.z = tg.ta.z; } if (!NhapVai.ghi(KHOA, G) && !daBao) { daBao = true; bao("Trình duyệt không cho lưu, đóng trang là mất tiến độ."); } };
  const tenToi = () => ($("ten-toi").value.trim() || "Chủ trận").slice(0, 14), toiId = () => phong?.net?.id ?? "toi", sucDo = () => KH.sucDo(G.do), // Mỗi người chơi cầm một nhân vật và một thú cưng (chu là số hiệu người chơi). Bốn người còn lại trong đội là trợ thủ, máy đánh.
    capDoi = (o, c, t, pet, chu) => [KH.taoNguoi(o, c, t, { chu, coThu: 1 }), KH.taoThu(pet, c, t, { chu })], caDoi = (doi, c, t, pet, chu) => [...capDoi(doi[0], c, t, pet, chu), ...doi.slice(1).map((o) => KH.taoNguoi(o, c, t))];
  const doiTran = (them = [], c = G.c, d = G.do) => caDoi(G.doi, c, KH.congDo(d, them, G.tp), d.pet.b, toiId());
  const lucChien = () => doiTran().reduce((t, u) => t + Math.round(u.max / 3 + u.cong * 4 + u.thu * 2 + u.chi * 8 + u.ne * 8), 0);

  // ---------- Thế giới ----------
  const dk = NhapVai.dieuKhien(tg, { lam: phim }), nho = NhapVai.banNho(tg);
  async function taoTa() { const cu = tg.ta, m = await tg.them({ mo: G.doi[0].nv, ao: G.doi[0].p, cao: 1.25, x: cu?.x ?? 0, z: cu?.z ?? 0, h: cu?.h ?? 0, giu: true }); tg.ta = m; if (cu) { tg.bo(cu); m.cuoi = cu.cuoi; m.y = cu.y; } await macTa(); }
  const macTa = () => { doan.forEach((e, i) => G.doi[i + 1] && KHTran.mac(e.m, G.doi[i + 1].p, G.do)); return tg.ta && KHTran.mac(tg.ta.m, G.doi[0].p, G.do); };
  // Cả đoàn đi theo ngoài bản đồ: thú cưng bên cạnh, trợ thủ phía sau. Máy yếu thì chỉ hiện hai trợ thủ. Cưỡi thú thì đi một mình.
  let lanDoan = 0; async function taoTheo() {
    const so_ = ++lanDoan; for (const e of [dung, ...doan]) if (e) tg.bo(e); dung = null; doan = []; if (G.cuoi) return; const [, mo, cao] = D.PET[G.do.pet.b], ta = tg.ta;
    const ds = await Promise.all([tg.them({ mo, cao, x: ta.x - 0.9, z: ta.z + 0.3, theo: ta }), ...G.doi.slice(1, nhe ? 3 : 5).map((o, i) => tg.them({ mo: o.nv, ao: o.p, cao: 1.2, x: ta.x, z: ta.z, theo: ta, cho: [[-0.75, 0.75, -0.75, 0.75][i], 1.15 + (i >> 1) * 1.05] }))]);
    if (so_ !== lanDoan) { for (const e of ds) if (e) tg.bo(e); return; } [dung, ...doan] = ds; doan = doan.filter(Boolean); doan.forEach((e, i) => KHTran.mac(e.m, G.doi[i + 1].p, G.do));
  }
  async function taoNgua() { if (ngua) { tg.bo(ngua); ngua = null; } tg.ta.cuoi = false; tg.ta.y = 0; tg.tocDo = 1; veCuoi(); await taoTheo(); if (!G.cuoi) return; const [, mo, cao] = D.THU[G.do.thu.b], e = await tg.them({ mo, cao, x: tg.ta.x, z: tg.ta.z, h: tg.ta.h }); if (!e || !G.cuoi) { if (e) tg.bo(e); return; } if (ngua) tg.bo(ngua); ngua = e; tg.ta.cuoi = true; tg.ta.y = cao * 0.42; tg.tocDo = 1.65; veCuoi(); }
  async function vaoVung(ma, x, z) {
    ban = true; const v = V[ma]; G.vung = ma; for (const e of [...tg.vat]) { if (e === dung) dung = null; else if (e === ngua) ngua = null; } doan = [];
    if (!await tg.vao(v)) return; Nhac.nen(v.nhac); if (!tg.ta) await taoTa(); if (!Number.isFinite(x) || tg.L.chan(x, z)) [x, z] = cho(ma); Object.assign(tg.ta, { x, z, cong: tg.L.loai(x, z) === 6 }); tg.nhay(); const t = v.trum && D.QUAI[v.trum.q];
    await Promise.all([taoNgua(), ...(v.npc || []).map((n) => tg.them({ ...n, noi: n.noi || "ke", cao: 1.25, chan: true, lop: n.noi === "chuyen" || n.noi === "quangia" ? "chuyen" : "", h: 0.3 })), ...(t ? [tg.them({ ...v.trum, mo: t.mo, mau: t.sac, cao: Math.min(2.7, t.cao), chan: true, noi: "trum", nhan: `${t.ten} · ${v.cap[1]}`, lop: "trum", h: 0.3 })] : []), ...Array.from({ length: nhe ? 5 : 8 }, () => thaQuai(true))]);
    for (const [id, o] of phong?.nguoi || []) nguoiMoi(id, o); nho.ve(); veHud(); const h = $("ten-vung"); h.textContent = v.ten; h.classList.add("hien"); setTimeout(() => h.classList.remove("hien"), 2200); hoanDau = 1; ban = false; luu();
  }
  const sang = (ma, x, z) => man(() => vaoVung(ma, x, z), V[ma].ten); tg.khiCong = (c) => { if (!ban) sang(c.den, ...toi(G.vung, c.den)); };
  const chonQuai = (v) => { const ds = Object.entries(v.quai); let t = Math.random() * ds.reduce((a, [, n]) => a + n, 0); return (ds.find(([, n]) => (t -= n) < 0) || ds[0])[0]; };
  async function thaQuai(dau) { // thả một nhóm quái (hiện một con) đi lang thang trong bãi cỏ, xa người chơi một chút
    const v = V[G.vung]; if (!v.quai) return; const o = v.co[ngauN(v.co.length)], q = chonQuai(v), i = D.QUAI[q]; let x, z, k = 0;
    do { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()); x = o[0] + Math.cos(a) * r * o[2]; z = o[1] + Math.sin(a) * r * (o[3] || o[2]); } while (++k < 20 && (tg.L.loai(x, z) !== 2 || (tg.ta && Math.hypot(x - tg.ta.x, z - tg.ta.z) < (dau ? 4 : 8)))); if (k >= 20) return;
    const c = v.cap[0] + ngauN(v.cap[1] - v.cap[0] + 1); await tg.them({ mo: i.mo, cao: i.cao, mau: i.sac, x, z, h: Math.random() * 6, lang: { x: o[0], z: o[1], r: Math.min(o[2], o[3] || o[2]), loai: 2, toc: 0.9 }, nhan: `${i.ten} · ${c}`, lop: "quai", quai: { q, c } });
  }

  // ---------- Nhiệm vụ ----------
  const quaiGan = () => { const xa = (e) => Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z); return [...tg.vat].filter((e) => e.quai).sort((a, b) => xa(a) - xa(b))[0]; };
  function mucTieu() {
    if (G.moi) return { chu: "Nói chuyện với <b>Quản Gia Trầm</b>", v: "thanh", x: 21.4, z: 23.6 }; const b = BUOC[G.b]; if (!b) return { chu: `Truyện chính đã xong. <b>Tháp</b> tầng ${G.thap}, <b>Hầm Mộ</b> tầng ${G.ham}, tỷ thí thắng ${G.thang}` };
    const v = V[b.v], ten = `<b>${v.ten}</b>`; if (b.k === "noi") { const n = v.npc.find((n) => n.noi === "chuyen"); return { chu: `Tới ${ten} gặp <b>${n.ten}</b>`, v: b.v, x: n.x, z: n.z + 0.8 }; }
    if (b.k === "quai") { const q = (b.v === G.vung && quaiGan()) || { x: v.co[0][0], z: v.co[0][1] }; return { chu: `Hạ quái trong cỏ ở ${ten} (${G.dem}/${b.n} nhóm)`, v: b.v, x: q.x, z: q.z }; } if (b.k === "trum") return { chu: `Hạ <b>${D.QUAI[v.trum.q].ten}</b> ở ${v.ten}`, v: b.v, x: v.trum.x, z: v.trum.z };
    const n = v.nha.find((n) => n.noi === "phuban"); return { chu: `Qua phụ bản <b>${D.PHUBAN[b.p].ten}</b>, vào Điện Phụ Bản ở Thiên Phong Thành`, v: b.v, x: n.x + (n.r >> 1) + 0.5, z: n.z + n.s + 0.5 };
  }
  // Xong một bước: k là loại việc, dung_ so với bước đang chờ. Thưởng cấp và nâng đồ vừa đủ để đi tiếp.
  async function buocXong(k, dung_ = () => true) {
    const b = BUOC[G.b]; if (!b || G.moi || b.k !== k || !dung_(b)) return; if (b.n && ++G.dem < b.n) { veHud(); return luu(); } G.b++; G.dem = 0;
    const [a, z] = V[CHUYEN[b.i].v].cap, ds = BUOC.filter((x) => x.i === b.i), cap = Math.round(a + ((z - a) * (ds.indexOf(b) + 1)) / ds.length); if (k !== "noi") {
      const p = Math.min(5, Math.floor(cap / 17)), c = Math.floor(cap * 0.16); if (G.c < cap) { G.c = cap; G.xp = KH.canXp(cap); Nhac.phat("len"); bao(`Thưởng nhiệm vụ: cả đội lên cấp ${cap}`, "vui"); }
      if (Object.values(G.do).some((m) => m.p < p || m.c < c)) { for (const m of Object.values(G.do)) { m.p = Math.max(m.p, p); m.c = Math.max(m.c, c); } macTa(); bao(`Thưởng nhiệm vụ: đồ lên phẩm ${D.PHAM[p][0]}, cường hoá +${c}`); }
    }
    veHud(); luu(); if (ds.at(-1) === b) { const n = V[CHUYEN[b.i].v].npc.find((n) => n.noi === "chuyen"); await thoai(n.ten, CHUYEN[b.i].ket, { anh: anhNv(n.mo, n.ao) }); if (G.b === BUOC.length) await thoai("Quản Gia Trầm", ["Bắc và Nam đã yên. Tên bạn được khắc trên cổng Thiên Phong Thành.", "Còn Tháp Thông Thiên và Hầm Mộ thì không có điểm cuối. Thử xem đi được tới đâu nhé."], { anh: anhNv("mini_male_a") }); }
  }
  function veHud() {
    const m = mucTieu(), xp = KH.canXp(G.c), sau = KH.canXp(Math.min(100, G.c + 1)); $("the-toi").innerHTML = `<img src="${anhNv(G.doi[0].nv, G.doi[0].p, G.do)}" alt=""><span><b>${D.PHAI[G.doi[0].p].ten}</b><span class="vach"><i style="width:${G.c >= 100 ? 100 : Math.max(0, Math.min(100, ((G.xp - xp) / (sau - xp)) * 100))}%"></i></span><small>Cấp ${G.c} · Lực chiến <b>${lucChien().toLocaleString("vi")}</b></small></span>`;
    $("muc").innerHTML = m.chu; $("muc").classList.toggle("vao-pb", !G.moi && BUOC[G.b]?.k === "pb"); let d = null; if (m.v === G.vung) d = [m.x, m.z]; else if (m.v) { const k = keTiep(G.vung, m.v), c = V[G.vung].cong.find((c) => c.den === k); d = c ? [c.x + c.r / 2, c.z + c.s / 2] : null; } nho.dich(d);
  }

  // ---------- Trận đấu ----------
  // Máy mình tính cả trận, gửi kịch bản cho bạn trong phòng. ban_: danh sách id người chơi khác, mac: đồ theo số hiệu nhân vật.
  async function danh(s, { mac = {}, ten = "", nhac = "dau", ban_ = [], gioi = 0.6 } = {}) {
    ban = true; dk.tha(); dongBang(); if ($("choi-mang").open) $("choi-mang").close(); $("nv-man").textContent = ""; $("nv-man").classList.add("toi"); await new Promise((r) => setTimeout(r, 240)); const minh = toiId(), t = (tran = { chu: true, s, ban_, thieu: new Set(), lenh: {}, du: null, thoat: false, mac, ten, nhac });
    for (const u of s.u) if (u.p && u.phe === 0 && !mac[u.id]) mac[u.id] = G.do; const cam = s.u.filter((u) => u.chu === minh).map((u) => u.id), phat = (kb) => { for (const id of t.ban_) phong.gui(id, { k: "sk", kb, s }); };
    try {
      for (const id of ban_) phong.gui(id, { k: "bd", s, mac, ten, nhac }); await DAU.mo(s, { phe: 0, doMac: mac, ten, nhac, minh: cam, auto: treo });
      while (s.win === null && !t.thoat) { // mỗi vòng một hiệp: gom lệnh của mình và của bạn, tính cả hiệp, gửi đi rồi diễn
        t.lenh = {}; t.thieu = new Set(t.ban_.filter((id) => s.u.some((u) => u.chu === id && u.hp > 0))); let het = 0; const khach = new Promise((r) => { t.du = () => { if (!t.thieu.size || t.thoat) { clearTimeout(het); r(); } }; if (t.thieu.size) het = setTimeout(r, (GIO + 30) * 1000); else r(); });
        const l = await DAU.lenh(s, cam, ban_.length ? GIO : 0); if (t.thoat) break; if (t.thieu.size) DAU.nhan("Chờ bạn ra lệnh…"); await khach; if (t.thoat) break;
        const kb = KH.hiep(s, { ...t.lenh, ...l }, Math.random, (u) => (u.phe === 0 || u.chu != null || s.kieu === "pvp" ? 1 : u.trum ? 0.85 : gioi)); phat(kb); await DAU.dien(kb, s);
      }
      if (t.thoat) { s.win = 1; for (const id of t.ban_) phong.gui(id, { k: "thoi" }); } await ketMan(s.win === 0, t.thoat);
    } catch (e) { s.win ??= 1; console.error(e); bao("Trận đấu gặp lỗi, về lại bản đồ."); } finally { tran = null; } return s.win === 0;
  }
  async function ketMan(thang, thoat) { if (thoat) return; Nhac.nen(""); Nhac.phat(thang ? "thang" : "thua"); for (const x of DAU.dang?.con.values() || []) if (x.u.hp > 0) x.m.choi("vui"); $("k-chu").textContent = thang ? "Chiến thắng!" : "Thất bại"; $("k-chu").dataset.ten = ""; DAU.sd.nhin({ x: thang ? 1.6 : 0, xa: 8.5, cao: 2.6, goc: 0.1 }); await DAU.chay(1.4); }
  // Máy người khác tính, mình chỉ diễn lại và gửi lệnh của các nhân vật mình cầm.
  const vanDung = (s) => Array.isArray(s?.u) && s.u.length > 0 && s.u.length <= 60 && s.u.every((u) => u && (u.q ? co(D.QUAI, u.q) : u.tc ? co(D.PET, u.tc) : D.NV.includes(u.nv) && co(D.PHAI, u.p)));
  async function theo(chu, d) {
    if (!vanDung(d.s)) return; const u0 = d.s.u; const minh = toiId(), cam = u0.filter((u) => u.chu === minh).map((u) => u.id), phe = u0[cam[0]]?.phe ?? 0, mac = Object.fromEntries(Object.entries(d.mac || {}).map(([i, x]) => [i, KH.chuanDo(x)]));
    ban = true; dk.tha(); dongBang(); if ($("choi-mang").open) $("choi-mang").close(); $("nv-man").textContent = ""; $("nv-man").classList.add("toi"); const t = (tran = { chu: false, chuTran: chu, hang: [], tin: null, thoat: false }); let s = d.s, im = 0;
    const lay = () => new Promise((r) => { if (t.hang.length || t.thoat) return r(t.hang.shift() ?? null); const het = setTimeout(() => { t.tin = null; r(null); }, 30000); t.tin = () => { clearTimeout(het); t.tin = null; r(t.hang.shift() ?? null); }; });
    try {
      await DAU.mo(s, { phe, doMac: mac, ten: String(d.ten || "").slice(0, 40), nhac: d.nhac === "trum" ? "trum" : "dau", minh: cam });
      while (s.win === null && !t.thoat) {
        if (s.cho && !t.hang.length) { const l = await DAU.lenh(s, cam, GIO); if (t.thoat) break; if (l) { phong.gui(chu, { k: "lenh", lan: s.lan, l }); DAU.nhan("Chờ cả đội ra lệnh…"); } }
        const m = await lay(); if (t.thoat) break; if (!m) { if (++im > 3) { bao("Mất liên lạc với chủ trận."); t.thoat = true; } else phong.gui(chu, { k: "xin" }); continue; } im = 0; if (!Array.isArray(m.kb) || !vanDung(m.s)) continue; s = m.s; await DAU.dien(m.kb, s);
      }
      await ketMan(s.win === phe, t.thoat);
    } catch (e) { console.error(e); bao("Trận đấu gặp lỗi, về lại bản đồ."); } finally { tran = null; } return { thang: s.win === phe && !t.thoat, s };
  }
  $("k-thoat").onclick = () => { if (!tran) return; const t = tran; bang("Thoát trận?", (h) => { h.innerHTML = '<p class="ghi-chu">Trận này sẽ tính là thua.</p><div class="hang"><button class="chinh" type="button">Thoát</button><button class="phu" type="button" data-dong>Đánh tiếp</button></div>'; h.querySelector(".chinh").onclick = () => { dongBang(); t.thoat = true; if (!t.chu) phong?.gui(t.chuTran, { k: "roi" }); t.du?.(); t.tin?.(); DAU.dang?.huy?.(); }; }); };
  const veBanDo = () => man(async () => { DAU.dong(); Nhac.nen(V[G.vung].nhac); hoanDau = 1.4; ban = false; veHud(); luu(); });
  function thuong(s) { const xp = KH.xpTran(s), len = KH.themXp(G, xp); bao(`+${xp.toLocaleString("vi")} kinh nghiệm`); if (len) { bao(`Cả đội lên cấp ${G.c}!`, "vui"); Nhac.phat("len"); } }
  const quai5 = (c, ds, manh, dau) => ds.map((q) => KH.taoQuai(q, c, KH.gCap(c), (0.35 + G.doi.length * 0.13) * manh, (0.6 + G.doi.length * 0.08) * dau));
  // Khinh công. Đáp trúng quái là tập kích: vào trận khi địch đã mất một phần tư máu.
  function nhay() {
    if (ban || NhapVai.dangThoai() || $("nv-bang").open) return; const p = tg.phi(6.2, 2.6); if (!p) return; tg.tuDi = false; Nhac.phat("bay");
    p.then(() => { if (ban || !tg.ta) return; Nhac.phat("bam"); const q = [...tg.vat].find((e) => e.quai && Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z) < 1 + e.cao * 0.3); if (q) { bao("Tập kích! Địch mất một phần tư máu", "vui"); gapQuai(q, true); } });
  }
  async function gapQuai(e, tapKich) {
    const v = V[G.vung], { q, c } = e.quai; tg.bo(e); const ds = [q, ...Array.from({ length: 4 + ngauN(4) }, () => chonQuai(v))], s = KH.vanMoi({ phe0: doiTran(), phe1: quai5(c, ds, 2 + c / 40, 6 / ds.length), nen: v.nen, ten: v.ten }); if (tapKich) for (const u of s.u) if (u.phe === 1) u.hp = Math.ceil(u.hp * 0.75); const thang = await danh(s, { ten: v.ten }); if (thang) thuong(s); await veBanDo(); if (thang) await buocXong("quai", (b) => b.v === G.vung); else { tatTreo(); await loiKhuyen(); }
  }
  async function danhTrum() {
    const v = V[G.vung], t = D.QUAI[v.trum.q]; if (await thoai(t.ten, G.b > BUOC.findIndex((b) => b.k === "trum" && b.v === G.vung) ? "Ngươi lại tới à? Lần này ta không nương tay đâu!" : "Kẻ nào dám bước vào đất của ta?", { chon: ["Thách đấu", "Lùi lại"], anh: `anh/${v.trum.q}.webp` })) return;
    const linh = Object.keys(v.quai), dich = quai5(v.cap[1], [v.trum.q, linh[0], linh[1]], 1.15 + v.cap[1] / 90, 1.4), s = KH.vanMoi({ phe0: doiTran(), phe1: dich, nen: v.nen }); s.linh = dich.slice(1); const thang = await danh(s, { ten: t.ten, nhac: "trum" }); if (thang) thuong(s); await veBanDo(); if (thang) await buocXong("trum", (b) => b.v === G.vung); else await loiKhuyen();
  }
  const loiKhuyen = () => { tg.tuDi = false; return thoai("Quản Gia Trầm", sucDo() < 0.9 ? "Đồ của đội còn yếu lắm. Mở Trang bị, chọn một bộ rồi bấm Mặc cả bộ là có ngay 18 món Vô Song +16, không mất gì cả." : G.c < 100 ? "Đồ đã tốt rồi, giờ mở Đội hình uống Đan Thăng Cấp cho cả đội, cũng miễn phí." : "Thử đổi phái có hành khắc với địch, hoặc thêm một Y Sư giữ máu cho cả đội nhé.", { anh: anhNv("mini_male_a") }); };

  // Phụ bản. ruPhong: rủ mọi người trong phòng cùng đi.
  async function phuBan(i, muc, ruPhong) {
    const p = D.PHUBAN[i], theo_ = ruPhong ? await ru({ k: "ru", loai: "pb", i, muc }, `Rủ cả phòng vào ${p.ten}`) : []; if (!theo_) return; const cap = muc ? Math.max(p.cap, G.c) : G.c, minh = doiTran([], cap), khachU = theo_.flatMap((x) => capDoi({ ...x.n, ten: x.ten }, cap, KH.congDo(x.d, [], G.tp), x.d.pet.b, x.id)), phe0 = [...minh.slice(0, 2), ...khachU, ...minh.slice(2, Math.max(2, 6 - theo_.length))], [a, ...dot] = KH.doPhuBan(i, muc, cap, Math.max(sucDo(), ...theo_.map((x) => KH.sucDo(x.d))), phe0.filter((u) => u.p).length);
    const s = KH.vanMoi({ phe0, phe1: a, dot, nen: p.nen }), mac = Object.fromEntries(theo_.map((x, j) => [2 + j * 2, x.d])); if (theo_.length) s.u[0].ten = tenToi();
    s.pb = [i, muc]; const thang = await danh(s, { mac, ten: `${p.ten} · ${MUC[muc]}`, ban_: theo_.map((x) => x.id) }); await xongPhuBan(s, thang);
  }
  async function xongPhuBan(s, thang) {
    const [i, muc] = s.pb, chet = s.u.filter((u) => u.phe === 0 && u.p && u.hp <= 0).length, sao = thang ? (chet ? (chet > 2 ? 1 : 2) : 3) : 0; if (thang) { G.sao[i][muc] = Math.max(G.sao[i][muc], sao); thuong(s); bao(`${D.PHUBAN[i].ten}: ${"★".repeat(sao)}${"☆".repeat(3 - sao)}`, "vui"); }
    await veBanDo(); if (thang) await buocXong("pb", (b) => b.p === i); else await loiKhuyen();
  }
  async function leoThap() {
    for (let t = G.thap + 1; ; t++) { const s = KH.vanMoi({ phe0: doiTran(), phe1: KH.doThap(t, G.doi.length), nen: ["co", "rung", "cat", "nui", "tuyet", "ma", "lua", "bien", "may", "tinh"][Math.floor((t - 1) / 5) % 10] }); s.linh = s.u.filter((u) => u.phe === 1 && !u.trum); const thang = await danh(s, { ten: `Tháp Thông Thiên · tầng ${t}`, nhac: t % 5 ? "dau" : "trum", gioi: 0.8 }); if (thang) { G.thap = t; thuong(s); } await veBanDo(); if (!thang) { await thoai("Người Giữ Tháp", `Bạn dừng trước tầng ${t}. Kỷ lục: tầng ${G.thap}. Lần sau leo tiếp từ đây.`); return; } if (await thoai("Người Giữ Tháp", `Qua tầng ${t}!${(t + 1) % 5 ? "" : " Tầng kế tiếp có trùm."}`, { chon: [`Lên tầng ${t + 1}`, "Nghỉ"] })) return; }
  }
  async function hamMo() { // đi sâu dần, máu giữ nguyên giữa các tầng, mỗi tầng chọn một phước lành
    const them = []; let mau_ = null;
    for (let t = 1; ; t++) {
      const phe0 = doiTran(them); if (mau_) phe0.forEach((u, i) => { u.hp = Math.max(1, Math.round(Math.min(1, mau_[i] + 0.25) * u.max)); }); const s = KH.vanMoi({ phe0, phe1: KH.doHam(t, G.c, sucDo(), G.doi.length), nen: "ma" }); s.linh = s.u.filter((u) => u.phe === 1 && !u.trum); const thang = await danh(s, { ten: `Hầm Mộ · tầng ${t}`, nhac: t % 4 ? "dau" : "trum", gioi: 0.8 });
      if (!thang) { await veBanDo(); return void (await thoai("Người Canh Mộ", `Bạn xuống được ${t - 1} tầng. Kỷ lục: ${G.ham} tầng.`)); } G.ham = Math.max(G.ham, t); thuong(s); mau_ = s.u.filter((u) => u.phe === 0).map((u) => u.hp / u.max); luu(); const ds = [...D.PHUOC].sort(() => Math.random() - 0.5).slice(0, 3); let c = ds[0], ra_ = false;
      await new Promise((r) => bang(`Qua tầng ${t}. Chọn một phước lành`, (h) => { h.innerHTML = `<div class="luoi phuoc">${ds.map((x) => `<button class="o" type="button">${BT(x[2])}<span>${x[0]}</span></button>`).join("")}</div><p class="ghi-chu">Phước lành cộng dồn tới hết chuyến. Cả đội hồi 25% máu, người đã ngã đứng dậy.</p><div class="hang"><button class="phu" type="button" data-ra>Dừng lại, về thành</button></div>`; [...h.querySelectorAll(".o")].forEach((b, i) => { b.onclick = () => { c = ds[i]; dongBang(); }; }); h.querySelector("[data-ra]").onclick = () => { ra_ = true; dongBang(); }; }, { dong: r }));
      if (ra_) return veBanDo(); them.push(c[1]);
    }
  }
  // Tỷ thí: mọi người tính cấp 100, đồ Vô Song +16 theo bộ đang mặc.
  const doTy = (d) => Object.fromEntries(Object.entries(KH.chuanDo(d)).map(([o, m]) => [o, { ...m, p: 5, c: D.CUONG }])), doiTy = (doi, d, chu, tp, them) => caDoi(doi, 100, KH.congDo(d, them, tp), d.pet.b, chu);
  async function tyThi(id) {
    const d0 = doTy(G.do); let doi1, d1, ten, tp1; const nguoi = id !== undefined; if (nguoi) { const x = await ru({ k: "ru", loai: "pvp" }, "Mời tỷ thí", [id]); if (!x) return; if (!x.length) return bao("Bạn ấy chưa sẵn sàng."); doi1 = x[0].doi; d1 = doTy(x[0].d); ten = x[0].ten; tp1 = x[0].tp; } else { const bo = Object.keys(D.BO), b = bo[ngauN(bo.length)], c = bo[ngauN(bo.length)], P = Object.keys(D.PHAI).sort(() => Math.random() - 0.5); ten = D.TEN_BAN[ngauN(D.TEN_BAN.length)]; tp1 = Object.keys(D.TRAN)[ngauN(Object.keys(D.TRAN).length)]; d1 = doTy(Object.fromEntries(Object.keys(D.O).map((o, i) => [o, { b: o === "pet" ? Object.keys(D.PET)[ngauN(12)] : i % 3 ? b : c }]))); doi1 = P.slice(0, 5).map((p, i) => KH.chuanNguoi({ p, ten: i ? "" : ten, nv: D.NV[ngauN(12)] })); }
    const s = KH.vanMoi({ phe0: doiTy(G.doi, d0, toiId(), G.tp), phe1: doiTy(doi1, d1, nguoi ? id : null, tp1), kieu: "pvp", nen: "co" }), mac = Object.fromEntries(s.u.map((u) => [u.id, u.phe ? d1 : d0]));
    if (nguoi) { s.u[0].ten = tenToi(); s.u.find((u) => u.phe).ten = ten; }
    const thang = await danh(s, { mac, ten: nguoi ? `${tenToi()} tỷ thí ${ten}` : `Tỷ thí với ${ten}`, nhac: "trum", ban_: nguoi ? [id] : [], gioi: 1 }); if (thang) G.thang++; bao(thang ? `Bạn đã thắng ${ten}!` : `${ten} đã thắng.`, thang ? "vui" : ""); await veBanDo();
  }

  // Săn trùm ngày: 12 hiệp gây càng nhiều sát thương càng tốt. Cùng một ngày thì ai cũng gặp cùng một trùm.
  let thach = null, vuaSan = null; const soVn = (n) => n.toLocaleString("vi");
  async function sanTrum(ngay = homNay()) {
    const t = KH.trumNgay(ngay, G.doi.length), d0 = doTy(G.do), [a, ...dot] = t.dot, ten = D.QUAI[t.q].ten, s = KH.vanMoi({ phe0: doiTy(G.doi, d0, toiId(), G.tp, [t.phuoc[1]]), phe1: a, dot, kieu: "ngay", nen: "lua", han: KH.HAN_NGAY });
    await danh(s, { ten: `Săn trùm ngày · ${ten}`, nhac: "trum", gioi: 1 }); const diem = KH.diemTrum(s), moi = diem > G.ngay.kl; if (ngay === homNay()) G.ngay = { d: ngay, diem: Math.max(diem, G.ngay.d === ngay ? G.ngay.diem : 0), kl: G.ngay.kl }; G.ngay.kl = Math.max(G.ngay.kl, diem); luu(); await veBanDo(); vuaSan = ngay;
    bang("Săn trùm ngày", (h) => { h.innerHTML = `<div class="tt-lon"><img src="anh/${t.q}.webp" alt=""><div><b>${soVn(diem)} điểm${moi ? " · Kỷ lục mới!" : ""}</b><p class="ghi-chu">Hạ ${ten} ${s.dot} lần. Kỷ lục của bạn: ${soVn(G.ngay.kl)} điểm.</p></div></div><div class="hang ket-nut"><button class="chinh" type="button">Đánh lại</button><button class="phu" type="button" data-dong>Đóng</button></div>`; h.querySelector(".chinh").onclick = () => { dongBang(); sanTrum(ngay); }; thach?.ket(h.querySelector(".ket-nut"), { w: 0, g: 0, h: Math.min(99999, Math.floor(diem / 10)) }); });
  }

  // ---------- Chơi chung ----------
  // Rủ: gửi lời mời, chờ trả lời. Trả về danh sách người nhận lời, hoặc null nếu huỷ.
  function ru(tin, ten, ai = [...phong.nguoi.keys()]) {
    return new Promise((xong) => {
      const nhan = [], tra = new Set(); let di = false; moiCho = { tin, nhan(id, d) { if (!ai.includes(id) || tra.has(id)) return; tra.add(id); if (d.k === "theo" && nhan.length < 4) nhan.push({ id, ten: (phong.nguoi.get(id)?.ten || "Bạn").slice(0, 14), n: KH.chuanNguoi(d.n), doi: (Array.isArray(d.doi) ? d.doi : [{}]).slice(0, 5).map(KH.chuanNguoi), d: KH.chuanDo(d.d), tp: co(D.TRAN, d.tp) ? d.tp : "tudo" }); if (tra.size >= ai.length) { di = true; dongBang(); } else NhapVai.veLai(); } };
      for (const id of ai) phong.gui(id, tin); const het = setTimeout(() => { di = true; dongBang(); }, 25000);
      bang(ten, (h) => { h.innerHTML = `<p class="ghi-chu">Đang chờ mọi người trả lời. Ai nhận lời thì hiện ở đây.</p><ul>${ai.map((id) => `<li>${an(phong.nguoi.get(id)?.ten || "Bạn")}: ${nhan.some((x) => x.id === id) ? "<b>sẵn sàng</b>" : tra.has(id) ? "đang bận" : "đang hỏi…"}</li>`).join("")}</ul><div class="hang"><button class="chinh" type="button">Vào luôn</button><button class="phu" type="button" data-dong>Huỷ</button></div>`; h.querySelector(".chinh").onclick = () => { di = true; dongBang(); }; }, { dong() { clearTimeout(het); moiCho = null; for (const id of ai) if (!di || !nhan.some((x) => x.id === id)) phong?.gui(id, { k: "khong" }); xong(di ? nhan.filter((x) => phong.nguoi.has(x.id)) : null); } });
    });
  }
  async function rieng(id, d) {
    const o = phong.nguoi.get(id); if (!o || !d || typeof d !== "object") return; d = JSON.parse(JSON.stringify(d).replace(/[<>]/g, "")); // chữ của máy khác có thể đi vào innerHTML
    if (d.k === "ru") { if (ban || NhapVai.dangThoai() || oCho !== null || document.body.classList.contains("o-dau")) return phong.gui(id, { k: "ban" }); const pb = d.loai === "pb" && D.PHUBAN[d.i]; if (!pb && d.loai !== "pvp") return; dongBang(); if ($("choi-mang").open) $("choi-mang").close(); dk.tha(); oCho = id; const c = await thoai(o.ten, pb ? `Đi phụ bản ${pb.ten} (${MUC[d.muc] || MUC[0]}) cùng mình nhé!` : "Tỷ thí với mình một trận nhé! Hai bên đều cấp 100, đồ Vô Song +16.", { chon: ["Đi thôi!", "Để sau"] }); if (oCho !== id) return; if (c) oCho = null; else setTimeout(() => { if (oCho === id && !tran) oCho = null; }, 40000); phong.gui(id, c === 0 ? { k: "theo", n: G.doi[0], doi: pb ? undefined : G.doi, d: G.do, tp: G.tp } : { k: "ban" }); return; }
    if (d.k === "theo" || d.k === "ban") return moiCho?.nhan(id, d); if (d.k === "khong") { if (oCho === id && !tran) { oCho = null; if (NhapVai.dangThoai()) NhapVai.huyThoai(); bao(`${o.ten} đã đi trước hoặc huỷ lời mời.`); } return; }
    if (d.k === "bd") { if (oCho !== id || tran) return; oCho = null; const r = await theo(id, d); if (!r) return; if (Array.isArray(r.s.pb) && D.PHUBAN[r.s.pb[0]] && [0, 1, 2].includes(r.s.pb[1])) await xongPhuBan(r.s, r.thang); else { if (r.thang) G.thang++; bao(r.thang ? `Bạn đã thắng ${o.ten}!` : `${o.ten} đã thắng.`, r.thang ? "vui" : ""); await veBanDo(); } return; }
    if (!tran) return; if (tran.chu) { if (d.k === "lenh" && d.lan === tran.s.lan && tran.thieu.has(id)) { for (const u of tran.s.u) if (u.chu === id && d.l?.[u.id]) tran.lenh[u.id] = { ch: d.l[u.id].ch, m: d.l[u.id].m }; tran.thieu.delete(id); tran.du(); } if (d.k === "xin" && tran.ban_.includes(id)) phong.gui(id, { k: "sk", kb: [], s: tran.s }); if (d.k === "roi") boNguoi(id); }
    else if (tran.chuTran === id) { if (d.k === "sk") { tran.hang.push(d); tran.tin?.(); DAU.dang?.huy?.(); } if (d.k === "thoi") { bao(`${o.ten} đã rời trận.`); thoiTheo(); } }
  }
  function boNguoi(id) { if (!tran?.chu || !tran.ban_.includes(id)) return; tran.ban_ = tran.ban_.filter((x) => x !== id); for (const u of tran.s.u) if (u.chu === id) u.chu = null; tran.thieu.delete(id); tran.du?.(); bao("Máy đánh thay người vừa rời trận."); }
  const thoiTheo = () => { if (!tran || tran.chu) return; tran.thoat = true; tran.tin?.(); DAU.dang?.huy?.(); };
  const macBan = (o) => { const [vk, ao, canh, sang] = Array.isArray(o.m) ? o.m : []; return KH.chuanDo(Object.fromEntries(Object.keys(D.O).map((k) => [k, { b: k === "vukhi" ? vk : k === "canh" ? canh : ao, p: 5, c: sang ? 16 : 0 }]))); };
  const dangTao = new Set(); function nguoiMoi(id, o) {
    const e = [...tg.vat].find((e) => e.id === id), nv = D.NV.includes(o.nv) ? o.nv : D.NV[0], p = co(D.PHAI, o.p) ? o.p : "kiem", cung = o.vg === G.vung; if (e && (!cung || e.mo !== nv)) tg.bo(e); if (!cung || !tg.ta) return; const mac = JSON.stringify([p, o.m]);
    if (e && e.mo === nv) { e.toi = [o.x, o.z]; if (e.mac !== mac) { e.mac = mac; e.p = p; KHTran.mac(e.m, p, macBan(o)); } return; } if (dangTao.has(id)) return; dangTao.add(id); tg.them({ mo: nv, ao: p, p, cao: 1.25, x: o.x, z: o.z, id, noi: "ban", ten: o.ten, lop: "ban" }).then((x) => { dangTao.delete(id); if (x) { x.mac = mac; KHTran.mac(x.m, p, macBan(o)); } });
  }
  function nguoiDi(id) { for (const e of [...tg.vat]) if (e.id === id) tg.bo(e); if (oCho === id) oCho = null; boNguoi(id); if (tran && !tran.chu && tran.chuTran === id) thoiTheo(); moiCho?.nhan(id, { k: "ban" }); }
  phong = NhapVai.phong({ g: "kh", tenGame: "Bắc Nam Truyền Kỳ", rieng, chat: NhapVai.chat, moi: nguoiMoi, di: nguoiDi, doi: () => NhapVai.vePhong(phong, V, (m) => { if (!ban) batDau().then(() => sang(m.vg, m.x, m.z)); }), toi: () => ({ vg: G.vung, x: +(tg.ta?.x || 0).toFixed(2), z: +(tg.ta?.z || 0).toFixed(2), nv: G.doi[0].nv, p: G.doi[0].p, m: [G.do.vukhi.b, G.do.ao.b, G.do.canh.b, Object.values(G.do).every((x) => x.c >= 10) ? 1 : 0] }) }); NhapVai.nutPhong(phong);
  async function voiBan(id) { const o = phong.nguoi.get(id); if (!o) return; const c = await thoai(o.ten, "Muốn làm gì cùng bạn này?", { chon: ["Tỷ thí", "Rủ đi phụ bản", "Thôi"] }); if (c === 0) tyThi(id); if (c === 1) moThuThach("pb"); }

  // ---------- Nói chuyện, vào nhà ----------
  const CHU = { phuban: "Phụ bản", thap: "Vào tháp", doi: "Đội hình", ren: "Rèn đồ", hoi: "Nghỉ chân", pvp: "Tỷ thí", ham: "Xuống mộ", trum: "Thách đấu", ban: "Tương tác" };
  async function lam() {
    if (NhapVai.dangThoai()) return NhapVai.tiep(); const n = tg.gan; if (!n || ban || $("nv-bang").open) return; dk.tha(); const a = n.mo?.startsWith("mini") ? anhNv(n.mo, n.ao || co(D.PHAI, n.p) && n.p || "lao") : "";
    if (n.noi === "trum") return danhTrum(); if (n.noi === "ban") return voiBan(n.id); if (n.noi === "doi") return moDoi(); if (n.noi === "ren") return moDo(); if (n.noi === "phuban") return moThuThach("pb"); if (["thap", "ham", "pvp"].includes(n.noi)) return moThuThach(n.noi); if (n.noi === "quangia") return quanGia(a);
    if (n.noi === "hoi") { Nhac.phat("hoi"); return thoai(n.ten, "Cứ nghỉ chân thoải mái. Đội của bạn luôn đầy máu trước mỗi trận, hết đan dược thì có đan dược."); }
    if (n.noi === "chuyen") { const b = BUOC[G.b]; await thoai(n.ten, n.loi, { anh: a }); if (b?.k === "noi" && b.v === G.vung) { if (G.moi) G.moi = false; await buocXong("noi", (x) => x.v === G.vung); await thoai(n.ten, `Hạ giúp 3 nhóm quái trong cỏ, rồi tới ${D.QUAI[V[G.vung].trum.q].ten}. Mũi tên vàng dưới chân sẽ chỉ đường.`, { anh: a }); } return; }
    if (n.loi) return thoai(n.ten, n.loi, { anh: a });
  }
  async function quanGia(a) {
    if (!G.moi) { const c = await thoai("Quản Gia Trầm", "Hôm nay làm gì đây? Muốn đổi phái, mặc đồ hay lên cấp thì cứ nói, tất cả đều miễn phí.", { chon: ["Đội hình", "Trang bị", "Phụ bản", "Thôi"], anh: a }); return [moDoi, moDo, () => moThuThach("pb")][c]?.(); }
    await thoai("Quản Gia Trầm", ["Chào mừng tới Thiên Phong Thành, nơi hiệp khách đất Bắc và cao thủ đất Nam ngồi chung một bàn.", "Bạn cầm một nhân vật và một thú cưng, bốn trợ thủ đi cùng tự biết đánh. Đổi phái hay học chiêu của phái khác lúc nào cũng được.", "Trong thành không có tiền. Trang bị, thú cưng, đan thăng cấp: lấy bao nhiêu tuỳ ý."], { anh: a });
    const c = await thoai("Quản Gia Trầm", "Bạn muốn đi từ đầu cho vui, hay lấy luôn đồ xịn?", { chon: ["Từ từ mạnh lên", "Cho tôi đồ xịn nhất"], anh: a }); G.moi = false; if (c === 1) { macBo("huyetlong", 5, D.CUONG); G.c = 100; G.xp = KH.canXp(100); await macTa(); bao("Cả đội cấp 100, đủ 18 món Vô Song +16", "vui"); Nhac.phat("len"); } veHud(); luu(); await thoai("Quản Gia Trầm", "Việc đầu tiên: bác Hans ở Bình Nguyên Lạc Nhạn, ra cổng phía tây, đang khổ vì nhớt. Đi theo mũi tên vàng nhé.", { anh: a });
  }

  // ---------- Đội hình ----------
  const hanh = (h) => `<span class="hanh" style="--h:${MAUHE[h]}">${D.HANH[h]}</span>`, doiXong = () => { veHud(); luu(); };
  function moDoi(i = 0) {
    let the = "phai"; bang("Đội hình", (h) => {
      i = Math.min(i, G.doi.length - 1); const o = G.doi[i], P = D.PHAI[o.p], lai = () => NhapVai.veLai(), u = doiTran().filter((x) => x.p)[i], duTn = KH.diemTn(G.c) - KH.tong(KH.tnCua(o, G.c)), duKn = KH.diemKn(G.c) - KH.tong(Object.values(KH.knCua(o, G.c)));
      h.innerHTML = `<div class="doi-h"></div><div class="hang"><button class="phu nho" data-t="phai" type="button">Đổi phái</button><button class="phu nho" data-t="tiem" type="button">Tiềm năng${duTn ? ` (${duTn})` : ""}</button><button class="phu nho" data-t="chieu" type="button">Chọn chiêu</button><button class="phu nho" data-t="kn" type="button">Kỹ năng${duKn ? ` (${duKn})` : ""}</button><button class="phu nho" data-t="tran" type="button">Trận pháp</button><button class="phu nho" data-t="cap" type="button">Lên cấp</button>${i ? '<button class="phu nho" data-bo type="button">Cho nghỉ</button>' : ""}</div><div class="s"></div>`;
      for (let k = 0; k < 5; k++) { const x = G.doi[k], b = document.createElement("button"); b.type = "button"; b.className = "o" + (x ? "" : " trong"); b.innerHTML = x ? `<img src="${anhNv(x.nv, x.p, G.do)}" alt=""><span>${an(D.PHAI[x.p].ten)}</span><small>${k ? "Trợ thủ" : "Bạn cầm"}</small>` : "<span>+ Tuyển</span>"; b.setAttribute("aria-pressed", k === i); b.onclick = () => { if (!x) { const co_ = G.doi.map((y) => y.p), p = Object.keys(D.PHAI).find((p) => !co_.includes(p)); G.doi.push(KH.chuanNguoi({ p })); i = G.doi.length - 1; the = "phai"; Nhac.phat("mo"); doiXong(); } else i = k; lai(); }; h.firstChild.append(b); }
      for (const b of h.querySelectorAll("[data-t]")) { b.setAttribute("aria-pressed", b.dataset.t === the); if (b.dataset.t === the) b.className = "chinh nho"; b.onclick = () => { the = b.dataset.t; lai(); }; } const bo = h.querySelector("[data-bo]"); if (bo) bo.onclick = () => { G.doi.splice(i, 1); i = 0; doiXong(); lai(); }; const s = h.querySelector(".s");
      if (the === "phai") {
        s.innerHTML = `<div class="chi-so">${[["Máu", u.max], ["Công", Math.round(u.cong)], ["Thủ", Math.round(u.thu)], ["Nhanh", Math.round(u.nhanh)], ["Chí mạng", Math.round(u.chi) + "%"], ["Né", Math.round(u.ne) + "%"]].map(([t, v]) => `<div>${t}<b>${v.toLocaleString("vi")}</b></div>`).join("")}</div><h3>Môn phái (đổi lúc nào cũng được)</h3><div class="luoi phai" style="--o:180px"></div><h3>Ngoại hình</h3><div class="ngoai"></div>`;
        for (const [k, p] of Object.entries(D.PHAI)) { const b = document.createElement("button"); b.type = "button"; b.className = "o"; b.setAttribute("aria-pressed", k === o.p); b.innerHTML = `<img src="${anhNv(p.nv, k)}" alt=""><b>${p.ten}</b><span>${hanh(p.hanh)} ${p.phe === "bac" ? "Bắc phái" : "Nam phái"}</span><small>${p.ta}</small>`; b.onclick = () => { const cu = D.PHAI[o.p]; if (o.ten === cu.ten) o.ten = p.ten; if (o.nv === cu.nv) o.nv = p.nv; o.p = k; o.ch = [...p.ch]; delete o.tn; delete o.kn; delete o.td; if (!i) taoTa(); Nhac.phat("mo"); doiXong(); lai(); }; s.querySelector(".phai").append(b); }
        for (const n of D.NV) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<img src="${anhNv(n, o.p, G.do)}" alt="Kiểu ${D.NV.indexOf(n) + 1}">`; b.setAttribute("aria-pressed", n === o.nv); b.onclick = () => { o.nv = n; if (!i) taoTa(); doiXong(); lai(); }; s.querySelector(".ngoai").append(b); }
      } else if (the === "chieu") {
        s.innerHTML = `<p class="ghi-chu">Mang 5 chiêu, học được chiêu của mọi phái. Tuyệt chiêu theo phái, dùng khi nộ đầy. Đang mang ${o.ch.length}/5.</p><div class="luoi" style="--o:230px"><div class="o mon-chieu tuyet">${BT(D.CHIEU[P.x].bt)}<span>${D.CHIEU[P.x].ten} · tuyệt chiêu</span><small>${KHTran.moTa(P.x)}</small></div></div>`;
        for (const p of [P, ...Object.values(D.PHAI).filter((x) => x !== P)]) { const t = document.createElement("h3"), g = document.createElement("div"); t.textContent = p.ten; g.className = "luoi"; g.style.setProperty("--o", "230px"); s.append(t, g); for (const c of p.ch) { const C = D.CHIEU[c], b = document.createElement("button"); b.type = "button"; b.className = "o mon-chieu"; b.setAttribute("aria-pressed", o.ch.includes(c)); b.innerHTML = `${BT(C.bt)}<span>${C.ten} · ${C.nl} nội lực${C.cho ? ` · chờ ${C.cho}` : ""}</span><small>${KHTran.moTa(c)}</small>`; b.onclick = () => { if (o.ch.includes(c)) { if (o.ch.length < 2) return bao("Phải giữ ít nhất một chiêu."); o.ch = o.ch.filter((x) => x !== c); } else { if (o.ch.length >= 5) return bao("Đã đủ 5 chiêu, bỏ bớt một chiêu trước."); o.ch.push(c); } Nhac.phat("bam"); luu(); lai(); }; g.append(b); } }
      } else if (the === "tiem") {
        const tn = KH.tnCua(o, G.c), sua = (j, n) => { const v = [...tn], w = Math.max(0, Math.min(v[j] + n, v[j] + duTn)); v[j] = w; o.tn = v; Nhac.phat("bam"); doiXong(); lai(); };
        s.innerHTML = `<p class="ghi-chu">Mỗi cấp được 4 điểm. Còn <b>${duTn}</b> điểm. Cộng lại lúc nào cũng được, không mất gì.${o.tn ? "" : " Đang tự chia theo phái."}</p><div class="diem"></div><div class="hang"><button class="phu" type="button" data-tu>Tự chia theo phái</button><button class="phu" type="button" data-xoa>Rút hết điểm</button></div><div class="chi-so">${[["Máu", u.max], ["Công", Math.round(u.cong)], ["Thủ", Math.round(u.thu)], ["Nhanh", Math.round(u.nhanh)], ["Né", Math.round(u.ne) + "%"], ["Nội lực", u.nlMax]].map(([t, v]) => `<div>${t}<b>${v.toLocaleString("vi")}</b></div>`).join("")}</div>`;
        Object.values(D.TIEM).forEach(([ten, ta], j) => { const e = document.createElement("div"); e.innerHTML = `<div><b>${ten}</b><small>${ta}</small></div>${[-10, -1].map((n) => `<button type="button" data-n="${n}" ${tn[j] ? "" : "disabled"} aria-label="${ten} bớt ${-n}">${n === -1 ? "−" : "−10"}</button>`).join("")}<em>${tn[j]}</em>${[1, 10].map((n) => `<button type="button" data-n="${n}" ${duTn ? "" : "disabled"} aria-label="${ten} thêm ${n}">+${n === 1 ? "" : n}</button>`).join("")}`; for (const b of e.querySelectorAll("button")) b.onclick = () => sua(j, Number(b.dataset.n)); s.querySelector(".diem").append(e); });
        s.querySelector("[data-tu]").onclick = () => { delete o.tn; doiXong(); lai(); }; s.querySelector("[data-xoa]").onclick = () => { o.tn = tn.map(() => 0); doiXong(); lai(); };
      } else if (the === "kn") {
        const kn = KH.knCua(o, G.c), td = KH.tdCua(o), sua = (k, n) => { const v = { ...kn }; v[k] = Math.max(0, Math.min(KH.CAP_KN, (v[k] || 0) + Math.min(n, duKn))); o.kn = v; Nhac.phat("bam"); doiXong(); lai(); };
        s.innerHTML = `<p class="ghi-chu">Còn <b>${duKn}</b> điểm kỹ năng. Mỗi cấp chiêu mạnh thêm 3%. Rút ra cộng lại lúc nào cũng được.${o.kn ? "" : " Đang tự chia theo phái."}</p><div class="hang"><button class="phu nho" type="button" data-tu>Tự chia theo phái</button><button class="phu nho" type="button" data-xoa>Rút hết điểm</button></div><h3>Chiêu tự động</h3><p class="ghi-chu">Tự tung thêm ở ba hiệp đầu, không tốn nội lực, không mất lượt.</p><div class="hang td">${[0, 1, 2].map((j) => `<label>Hiệp ${j + 1}<select data-j="${j}"><option value="">Không</option>${Object.keys(D.CHIEU).filter(KH.tuDong).map((k) => `<option value="${k}" ${td[j] === k ? "selected" : ""}>${D.CHIEU[k].ten}</option>`).join("")}</select></label>`).join("")}</div><h3>Chiêu chủ động</h3><div class="diem"></div><h3>Chiêu bị động (luôn có tác dụng)</h3><div class="diem"></div>`;
        const [g1, g2] = s.querySelectorAll(".diem"), dong = (g, k, ten, ta, bt) => { const e = document.createElement("div"); e.innerHTML = `${BT(bt)}<div><b>${ten}</b><small>${ta}</small></div><button type="button" data-n="-1" ${kn[k] ? "" : "disabled"} aria-label="${ten} bớt một cấp">−</button><em>${kn[k] || 0}<i>/${KH.CAP_KN}</i></em><button type="button" data-n="1" ${duKn && (kn[k] || 0) < KH.CAP_KN ? "" : "disabled"} aria-label="${ten} thêm một cấp">+</button>`; for (const b of e.querySelectorAll("button")) b.onclick = () => sua(k, Number(b.dataset.n)); g.append(e); };
        for (const k of [...o.ch, P.x]) dong(g1, k, D.CHIEU[k].ten, KHTran.moTa(k, kn[k]), D.CHIEU[k].bt); for (const [k, [ten, ta, bt]] of Object.entries(D.BI_DONG)) dong(g2, k, ten, `${ta} mỗi cấp`, bt);
        for (const e of s.querySelectorAll("select")) e.onchange = () => { o.td = [...s.querySelectorAll("select")].map((x) => x.value || null); doiXong(); }; s.querySelector("[data-tu]").onclick = () => { delete o.kn; delete o.td; doiXong(); lai(); }; s.querySelector("[data-xoa]").onclick = () => { o.kn = {}; doiXong(); lai(); };
      } else if (the === "tran") {
        s.innerHTML = '<p class="ghi-chu">Trận pháp áp cho cả đội, trong mọi trận. Hàng trước: Kiếm Khách, Võ Tăng, Thích Khách, Hiệp Sĩ, Cuồng Chiến. Hàng sau: Đạo Sĩ, Y Sư, Pháp Sư, Cung Thủ. Đổi lúc nào cũng được.</p><div class="luoi" style="--o:230px"></div>';
        for (const [k, [ten, ta, bt]] of Object.entries(D.TRAN)) { const b = document.createElement("button"); b.type = "button"; b.className = "o mon-chieu"; b.setAttribute("aria-pressed", k === G.tp); b.innerHTML = `${BT(bt)}<span>${ten}</span><small>${ta}</small>`; b.onclick = () => { G.tp = k; Nhac.phat("mo"); doiXong(); lai(); }; s.lastChild.append(b); }
      } else { s.innerHTML = `<div class="tt-lon">${BT("thuoc")}<div><b>Cả đội cấp ${G.c}</b><p class="ghi-chu">Đánh quái cũng lên cấp. Uống đan thì lên ngay, miễn phí, không giới hạn. Uống nhầm thì chọn hạ cấp.</p></div></div><div class="hang">${[["+1 cấp", 1], ["+10 cấp", 10], ["Lên thẳng cấp 100", 100], ["−10 cấp", -10], ["Về cấp 1", -100]].map(([t, n]) => `<button class="${n > 0 ? "chinh" : "phu"}" type="button" data-n="${n}">${t}</button>`).join("")}</div>`; for (const b of s.querySelectorAll("[data-n]")) b.onclick = () => { G.c = so(G.c + Number(b.dataset.n), 1, 100); G.xp = KH.canXp(G.c); Nhac.phat("len"); doiXong(); lai(); }; }
    });
  }

  // ---------- Trang bị ----------
  function macBo(b, p, c) { for (const o in D.O) G.do[o] = { ...G.do[o], b: o === "pet" || o === "thu" ? G.do[o].b : b, p, c }; }
  let ngocChon = "hong";
  function moDo(o = "") {
    bang("Trang bị", (h, the) => {
      const lai = () => NhapVai.veLai(), doi = () => { macTa(); doiXong(); lai(); }, tenMon = (k) => (k === "pet" ? D.PET[G.do[k].b][0] : k === "thu" ? D.THU[G.do[k].b][0] : D.BO[G.do[k].b].ten);
      if (the === "bo") {
        h.innerHTML = `<p class="ghi-chu">Bấm một bộ là mặc đủ 18 món Vô Song +16. Cả đội dùng chung bộ này. Muốn trộn hai bộ thì sang thẻ Từng món.</p><div class="luoi bo-ds"></div>`; const dem = KH.congDo(G.do).dem;
        for (const [k, b] of Object.entries(D.BO)) { const e = document.createElement("button"); e.type = "button"; e.className = "o"; e.style.setProperty("--b", mau(b.mau)); e.setAttribute("aria-pressed", (dem[k] || 0) >= 12); e.innerHTML = `<b>${b.ten}</b><small>Đang mặc ${dem[k] || 0}/16</small><small>6 món: ${b.b1[0]}</small><small>12 món: ${b.b2[0]}</small>`; e.onclick = () => { macBo(k, 5, D.CUONG); bao(`Đã mặc cả bộ ${b.ten}`, "vui"); Nhac.phat("tien"); doi(); }; h.lastChild.append(e); }
      } else if (the === "mon" && o) {
        const m = G.do[o], [ten, cs] = D.O[o], kho = o === "pet" ? D.PET : o === "thu" ? D.THU : D.BO, TEN = { mau: "Máu", cong: "Công", thu: "Thủ", nhanh: "Nhanh", nl: "Nội lực", chi: "Chí mạng", ne: "Né" };
        h.innerHTML = `<div class="hang"><button class="phu nho" type="button" data-lui>‹ Tất cả ô</button><b>${ten} ${tenMon(o)} +${m.c}</b><span class="ghi-chu">${Object.entries(cs).map(([k, v]) => `${TEN[k]} +${k === "chi" || k === "ne" ? Math.round(v * KH.diemMon(m)) : Math.round(v * KH.diemMon(m) * 100)}%`).join(", ")}</span></div><h3>${o === "pet" ? "Chọn thú cưng" : o === "thu" ? "Chọn thú cưỡi" : "Chọn bộ"}</h3><div class="luoi" style="--o:104px"></div>${o === "pet" ? '<h3>Tư chất</h3><div class="luoi tc" style="--o:150px"></div><h3>Chiêu của thú (mang tối đa ba, Hộ Chủ có sẵn)</h3><div class="luoi ch" style="--o:230px"></div>' : ""}<h3>${o === "pet" ? "Số sao" : "Phẩm chất"}</h3><div class="pham"></div><h3>Cường hoá +${m.c}, luôn thành công</h3><div class="hang"><button class="phu" data-c="-1" type="button">−1</button><button class="chinh" data-c="1" type="button">+1</button><button class="chinh" data-c="16" type="button">Lên +16</button></div>`;
        h.querySelector("[data-lui]").onclick = () => { o = ""; lai(); }; const l = h.querySelector(".luoi"); for (const [k, b] of Object.entries(kho)) { const e = document.createElement("button"); e.type = "button"; e.className = "o"; e.setAttribute("aria-pressed", k === m.b); if (kho === D.BO) { e.style.setProperty("--mau", mau(b.mau)); e.innerHTML = `${BT(o)}<span>${b.ten}</span>`; } else e.innerHTML = `<img src="anh/${o}-${k}.webp" alt=""><span>${b[0]}</span>${o === "pet" ? `<small>${{ danh: "Đánh phụ", hoi: "Hồi máu", khien: "Lá chắn", no: "Tăng nộ" }[b[3]]}</small>` : ""}`; e.onclick = () => { m.b = k; Nhac.phat("mo"); if (kho !== D.BO && !ban) taoNgua(); doi(); }; l.append(e); }
        if (o === "pet") {
          for (const [k, [ten, ta]] of Object.entries(D.TU_CHAT)) { const e = document.createElement("button"); e.type = "button"; e.className = "o"; e.setAttribute("aria-pressed", k === m.tc); e.innerHTML = `<span>${ten}</span><small>${ta}</small>`; e.onclick = () => { m.tc = k; Nhac.phat("mo"); doi(); }; h.querySelector(".tc").append(e); }
          for (const k of D.HOC_THU) { const C = D.CHIEU[k], e = document.createElement("button"); e.type = "button"; e.className = "o mon-chieu"; e.setAttribute("aria-pressed", m.ch.includes(k)); e.innerHTML = `${BT(C.bt)}<span>${C.ten}${C.cho ? ` · chờ ${C.cho}` : ""}</span><small>${KHTran.moTa(k)}</small>`; e.onclick = () => { if (m.ch.includes(k)) { if (m.ch.length < 2) return bao("Phải giữ ít nhất một chiêu."); m.ch = m.ch.filter((x) => x !== k); } else { if (m.ch.length > 2) return bao("Đã đủ 3 chiêu, bỏ bớt một chiêu trước."); m.ch.push(k); } Nhac.phat("bam"); doi(); }; h.querySelector(".ch").append(e); }
        }
        D.PHAM.forEach(([t, c], i) => { const e = document.createElement("button"); e.type = "button"; e.style.setProperty("--p", c); e.textContent = o === "pet" ? "★".repeat(i + 1) : t; e.setAttribute("aria-label", t); e.setAttribute("aria-pressed", i === m.p); e.onclick = () => { m.p = i; Nhac.phat("bam"); doi(); }; h.querySelector(".pham").append(e); }); for (const e of h.querySelectorAll("[data-c]")) e.onclick = () => { m.c = so(m.c + Number(e.dataset.c), 0, D.CUONG); Nhac.phat("tien"); doi(); };
      } else if (the === "ngoc") {
        const oN = KH.O_BO, dem = Object.fromEntries(Object.keys(D.NGOC).map((k) => [k, oN.reduce((t, k2) => t + G.do[k2].n.filter((x) => x === k).length, 0)])), vien = (k) => (k ? `<i class="ngoc" style="--n:${D.NGOC[k][2]}"></i>` : '<i class="ngoc"></i>');
        h.innerHTML = `<p class="ghi-chu">Mỗi món có hai lỗ, tất cả 32 viên. Chọn loại ngọc rồi bấm vào lỗ để khảm. Bấm lại đúng loại đó thì gỡ ra. Lực chiến: <b>${lucChien().toLocaleString("vi")}</b>.</p><div class="luoi loai" style="--o:104px"></div><div class="hang"><button class="chinh nho" type="button" data-het>Khảm hết ${D.NGOC[ngocChon][0]}</button><button class="phu nho" type="button" data-trong>Chỉ lấp lỗ trống</button><button class="phu nho" type="button" data-go>Gỡ hết</button></div><div class="luoi kham" style="--o:104px"></div>`;
        for (const [k, [ten, ta]] of Object.entries(D.NGOC)) { const e = document.createElement("button"); e.type = "button"; e.className = "o"; e.setAttribute("aria-pressed", k === ngocChon); e.innerHTML = `${vien(k)}<span>${ten}</span><small>${ta}</small><small>Đang khảm ${dem[k]}</small>`; e.onclick = () => { ngocChon = k; Nhac.phat("bam"); lai(); }; h.querySelector(".loai").append(e); }
        for (const k of oN) { const m = G.do[k], e = document.createElement("div"); e.className = "o"; e.innerHTML = `<span>${D.O[k][0]}</span><div>${m.n.map((x, i) => `<button type="button" data-i="${i}" aria-label="${D.O[k][0]}, lỗ ${i + 1}: ${x ? D.NGOC[x][0] : "trống"}">${vien(x)}</button>`).join("")}</div>`; for (const b of e.querySelectorAll("button")) b.onclick = () => { const i = Number(b.dataset.i); m.n[i] = m.n[i] === ngocChon ? null : ngocChon; Nhac.phat(m.n[i] ? "tien" : "bam"); doi(); }; h.querySelector(".kham").append(e); }
        const het = (f) => () => { for (const k of oN) G.do[k].n = G.do[k].n.map(f); Nhac.phat("tien"); doi(); }; h.querySelector("[data-het]").onclick = het(() => ngocChon); h.querySelector("[data-trong]").onclick = het((x) => x || ngocChon); h.querySelector("[data-go]").onclick = het(() => null);
      } else if (the === "ep") {
        const ten = (k) => (co(D.BI_DONG, k) ? D.BI_DONG[k][0] : D.CHIEU[k].ten), toi = G.doi[0], nhom = [["Bị động, cả đội đều được", Object.keys(D.BI_DONG)], [`Chiêu ${an(toi.ten)} đang mang`, [...toi.ch, D.PHAI[toi.p].x]], ["Chiêu khác", Object.keys(D.CHIEU).filter((k) => D.CHIEU[k].p && !toi.ch.includes(k) && k !== D.PHAI[toi.p].x)]];
        h.innerHTML = `<p class="ghi-chu">Năm món dưới đây mỗi món ép được một chiêu. Món đạt Vô Song +16 thì chiêu đó thêm ${D.EP} cấp, vượt được mức ${KH.CAP_KN}. Nhiều món ép cùng một chiêu thì cộng dồn.</p><div class="hang"><button class="chinh nho" type="button" data-tu>Tự ép theo phái</button><button class="phu nho" type="button" data-go>Gỡ hết</button></div><div class="diem ep"></div>`;
        for (const o2 of D.O_EP) { const m = G.do[o2], e = document.createElement("div"); e.innerHTML = `${BT(o2)}<div><b>${D.O[o2][0]} ${tenMon(o2)}</b><small>${m.k ? `${ten(m.k)} +${Math.floor(D.EP * KH.diemMon(m) + 1e-9)} cấp` : "Chưa ép"}</small></div><select aria-label="Chiêu ép vào ${D.O[o2][0]}"><option value="">Không ép</option>${nhom.map(([t, ds]) => `<optgroup label="${t}">${ds.map((k) => `<option value="${k}" ${k === m.k ? "selected" : ""}>${ten(k)}</option>`).join("")}</optgroup>`).join("")}</select>`; e.querySelector("select").onchange = (x) => { m.k = x.target.value || null; Nhac.phat("tien"); doi(); }; h.querySelector(".ep").append(e); }
        h.querySelector("[data-tu]").onclick = () => { const kn = KH.knCua(toi, G.c), manh = [...toi.ch].sort((a, b) => (kn[b] || 0) - (kn[a] || 0) || D.CHIEU[b].he * D.CHIEU[b].lan - D.CHIEU[a].he * D.CHIEU[a].lan); [manh[0], "cuongthan", "thietgiap", "binhkhi", "binhkhi"].forEach((k, i) => { G.do[D.O_EP[i]].k = k; }); Nhac.phat("tien"); doi(); }; h.querySelector("[data-go]").onclick = () => { for (const k of D.O_EP) G.do[k].k = null; doi(); };
      } else {
        h.innerHTML = `<p class="ghi-chu">Lực chiến cả đội: <b>${lucChien().toLocaleString("vi")}</b>. Bấm một ô để đổi món, phẩm chất, cường hoá.</p><div class="luoi do-luoi"></div>`; for (const k in D.O) { const m = G.do[k], e = document.createElement("button"); e.type = "button"; e.className = "o"; e.style.setProperty("--p", D.PHAM[m.p][1]); if (co(D.BO, m.b)) e.style.setProperty("--b", mau(D.BO[m.b].mau)); e.innerHTML = `${BT(k)}<em>+${m.c}</em><span>${D.O[k][0]}</span><small>${tenMon(k)}</small>`; e.onclick = () => { o = k; lai(); }; h.lastChild.append(e); }
      }
    }, { the: [["mon", "Từng món"], ["bo", "Cả bộ"], ["ngoc", "Khảm ngọc"], ["ep", "Ép chiêu"]], dang: o ? "mon" : "bo" });
  }

  // ---------- Thử thách ----------
  function moThuThach(dang = "pb") {
    bang("Thử thách", (h, the) => {
      const dong = !!phong.nguoi.size, vao = (f) => () => { dongBang(); f(); };
      if (the === "pb") {
        h.innerHTML = `<p class="ghi-chu">Mỗi phụ bản ba đợt, đợt cuối gặp trùm. Khó và Ác mộng mạnh theo đội của bạn.${dong ? " Đang ở trong phòng: bấm vào sẽ hỏi rủ bạn bè đi cùng." : ""}</p><div class="pb"></div>`;
        D.PHUBAN.forEach((p, i) => { const e = document.createElement("div"), t = p.dot[2][0]; e.innerHTML = `<img class="vung-${p.nen}" src="anh/${t}.webp" alt=""><div><b>${i + 1}. ${p.ten}</b><small>Cấp ${p.cap} · Trùm: ${D.QUAI[t].ten} ${hanh(D.QUAI[t].hanh)}</small></div><div class="muc-ds">${MUC.map((m, k) => `<button type="button">${m}<small>${"★".repeat(G.sao[i][k])}${"☆".repeat(3 - G.sao[i][k])}</small></button>`).join("")}</div>`; [...e.querySelectorAll("button")].forEach((b, k) => { b.onclick = vao(async () => { let r = false; if (phong.nguoi.size) { const c = await thoai("Quản Gia Trầm", `Vào ${p.ten} (${MUC[k]}) với ai?`, { chon: ["Rủ cả phòng", "Đi một mình", "Thôi"] }); if (c === 2) return; r = c === 0; } phuBan(i, k, r); }); }); h.lastChild.append(e); });
      } else if (the === "ngay") {
        const t = KH.trumNgay(homNay()), q = D.QUAI[t.q], n = G.ngay.d === homNay() ? G.ngay.diem : 0;
        h.innerHTML = `<div class="tt-lon"><img src="anh/${t.q}.webp" alt=""><div><b>Hôm nay: ${q.ten} ${hanh(q.hanh)}</b><p class="ghi-chu">Có ${KH.HAN_NGAY} hiệp để gây càng nhiều sát thương càng tốt. Hạ được thì nó đứng dậy, mạnh hơn. Cả đội tính cấp 100, đồ Vô Song +16, hôm nay được thêm: <b>${t.phuoc[0]}</b>. Mỗi ngày một trùm khác, đánh lại bao nhiêu lần cũng được.</p><p class="ghi-chu">Hôm nay: <b>${soVn(n)}</b> điểm · Kỷ lục: <b>${soVn(G.ngay.kl)}</b> điểm</p></div></div><div class="hang"><button class="chinh" type="button">Săn trùm</button></div>`; h.querySelector(".chinh").onclick = vao(() => sanTrum());
      } else {
        const [bt, ten, ta, nut, f] = { thap: ["thap", `Kỷ lục: tầng ${G.thap}`, "Mỗi tầng một đội quái mạnh hơn, năm tầng gặp một trùm. Không có điểm cuối, lần sau leo tiếp từ tầng đang dừng.", `Leo tầng ${G.thap + 1}`, leoThap], ham: ["ma", `Kỷ lục: ${G.ham} tầng`, "Máu không hồi đầy giữa các tầng, chỉ hồi 25%. Qua mỗi tầng chọn một trong ba phước lành, cộng dồn tới hết chuyến. Mỗi chuyến bắt đầu lại từ tầng 1.", "Xuống mộ", hamMo], pvp: ["pvp", `Đã thắng ${G.thang} trận`, "Đấu 5 với 5. Hai bên đều cấp 100, đồ Vô Song +16, chỉ khác phái, chiêu và bộ đồ. Trong phòng thì bấm tên bạn bè để mời.", "Đấu với máy", () => tyThi()] }[the];
        h.innerHTML = `<div class="tt-lon">${BT(bt)}<div><b>${ten}</b><p class="ghi-chu">${ta}</p></div></div><div class="hang"><button class="chinh" type="button">${nut}</button></div>`; h.querySelector(".chinh").onclick = vao(f); if (the === "pvp") for (const [id, o] of phong.nguoi) { const b = document.createElement("button"); b.type = "button"; b.className = "phu"; b.textContent = `Mời ${o.ten}`; b.onclick = vao(() => tyThi(id)); h.querySelector(".hang").append(b); }
        if (the === "thap" && G.thap) { const b = document.createElement("button"); b.type = "button"; b.className = "phu"; b.textContent = "Leo lại từ tầng 1"; b.onclick = () => { G.thap = 0; luu(); NhapVai.veLai(); }; h.querySelector(".hang").append(b); }
      }
    }, { the: [["pb", "Phụ bản"], ["thap", "Tháp"], ["ham", "Hầm Mộ"], ["pvp", "Tỷ thí"], ["ngay", "Trùm ngày"]], dang });
  }
  function moBanDo() { bang("Bản đồ", (h) => { h.innerHTML = `<p class="ghi-chu">Bấm một vùng để dịch chuyển tới đó ngay.</p><div class="ban-do luoi" style="--o:150px"></div>`; for (const ma of THU_TU) { const v = V[ma], b = document.createElement("button"); b.type = "button"; b.className = "o vung-" + v.nen; b.setAttribute("aria-pressed", ma === G.vung); b.innerHTML = `<span>${v.ten}</span><small>${v.cap ? `Cấp ${v.cap[0]}–${v.cap[1]} · ${D.QUAI[v.trum.q].ten}` : "Phụ bản, tháp, lò rèn"}</small>`; b.onclick = () => { dongBang(); if (ma !== G.vung) Nhac.phat("cong"); sang(ma); }; h.lastChild.append(b); } }); }
  function moCaiDat() {
    bang("Cài đặt", (h) => {
      h.innerHTML = `<div class="hang"><label>Tiếng động <input id="cd-am" type="range" min="0" max="1" step="0.05" value="${Nhac.am}"></label><label>Nhạc <input id="cd-nhac" type="range" min="0" max="1" step="0.05" value="${Nhac.nhac}"></label></div><div class="hang"><button class="phu nho" id="cd-nhe" type="button">Đồ hoạ: ${nhe ? "Nhẹ" : "Đẹp"} (bấm để đổi)</button><button class="phu nho" id="cd-xoa" type="button">Chơi lại từ đầu</button><a class="phu nho" href="../../index.html#game">Về trang chủ</a></div>
      <h3>Cách chơi</h3><ul class="ghi-chu"><li>Đi: kéo ngón ở nửa trái màn hình, hoặc phím WASD / mũi tên. Nút vàng hay phím E để nói chuyện, vào nhà. Chạm vào quái là vào trận.</li><li>Vuốt ở nửa phải màn hình, hoặc giữ chuột kéo, để xoay góc nhìn. Quạt sáng trên bản đồ nhỏ là hướng đang nhìn.</li><li>Khinh công: nút người lướt, phím F hoặc phím cách. Bay qua được nước, cây, mái nhà. Đáp trúng quái là tập kích, địch vào trận mất sẵn một phần tư máu.</li><li>Bấm dòng mục tiêu ở góc trái (phím G) để tự đi tới nơi, qua cả vùng khác. Bước hạ quái thì tự đi săn tới khi đủ. Kéo cần điều khiển là dừng.</li><li>Auto (nút đồng hồ, phím Z): tự tìm quái trong vùng, tự đánh liên tục. Kéo cần là dừng.</li><li>Trận đấu theo hiệp, tối đa 30 hiệp. Đầu hiệp chọn chiêu cho nhân vật rồi cho thú cưng, bấm vào địch để nhắm. Xong thì cả hai bên cùng ra đòn, ai nhanh đi trước, nhanh hơn hẳn thì có thể đánh hai lần.</li><li>Thú cưng đứng trước mặt bạn, thỉnh thoảng tự đỡ đòn. Lệnh Hộ Chủ thì cả hiệp đó đỡ thay.</li><li>Tiềm năng, kỹ năng, chiêu bị động và chiêu tự động nằm trong bảng Đội hình.</li><li>Trong trận: Auto là máy đánh thay, Bỏ qua là lướt nhanh tới hết hiệp.</li><li>Số nhỏ ở góc chiêu là nội lực phải tốn. Đánh và bị đánh đều tăng nộ, đủ 100% thì ra được tuyệt chiêu.</li><li>Ngũ hành: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thuỷ, Thuỷ khắc Hoả, Hoả khắc Kim. Khắc thì đau thêm 30%.</li><li>Hồi Đan miễn phí, dùng xong chờ 4 hiệp. Hồi 45% máu cho một người còn đứng.</li><li>Phím tắt: Q đội hình, B trang bị, T thử thách, M bản đồ, R cưỡi thú. Trong trận: phím 1–9 chọn chiêu, bấm lần nữa để ra đòn.</li></ul><p class="ghi-chu">Nhân vật, tên và bản đồ trong game do web này tự đặt. Mô hình 3D: Quaternius, Kenney (CC0). Biểu tượng: game-icons.net (CC BY 3.0).</p>`;
      const am = () => { Nhac.dat(+$("cd-am").value, +$("cd-nhac").value); }; $("cd-am").onchange = () => { am(); Nhac.phat("mo"); }; $("cd-nhac").oninput = am; $("cd-nhe").onclick = () => { NhapVai.ghi("ngoc.nhe", !nhe); luu(); location.reload(); }; let hoi = false; $("cd-xoa").onclick = (e) => { if (!hoi) { hoi = true; e.target.textContent = "Mất hết tiến độ. Bấm lần nữa để chắc chắn"; return; } localStorage.removeItem(KHOA); ban = true; removeEventListener("pagehide", luu); location.reload(); };
    });
  }

  // ---------- Nút, phím ----------
  const veCuoi = () => { $("cuoi").innerHTML = BT(G.cuoi ? "chay" : "cuoi"); }, doiCuoi = () => { if (ban) return; G.cuoi = !G.cuoi; Nhac.phat("mo"); taoNgua(); luu(); };
  const NUT = [["nhom", "Đội", () => moDoi()], ["ao", "Đồ", () => moDo()], ["phuban", "Thử thách", () => moThuThach()], ["dongho", "Auto", batTreo], ["ban", "Bạn bè", () => $("choi-mang").showModal()], ["cai", "Cài đặt", moCaiDat]];
  for (const [k, t, f] of NUT) { const b = document.createElement("button"); b.type = "button"; b.className = "lop"; b.style.position = "relative"; b.setAttribute("aria-label", t); b.innerHTML = BT(k); if (f === batTreo) b.id = "nut-treo"; b.onclick = () => { if (!ban) { dk.tha(); f(); } }; $("thuc-don").append(b); }
  for (const id of ["the-toi", "muc", "ban-nho"]) $(id).classList.add("cham"); $("the-toi").onclick = () => !ban && moDoi(); $("muc").onclick = tuDi; $("ban-nho").onclick = () => !ban && moBanDo(); $("cuoi").onclick = doiCuoi; $("nhay").innerHTML = BT("tocBien"); $("nhay").onclick = nhay; $("noi-nut").onclick = lam; $("k-auto").addEventListener("click", () => { if (!DAU.tuDong) tatTreo(); });
  function tuDi() { if (ban) return; if ($("muc").classList.contains("vao-pb")) return moThuThach("pb"); if (!nho.tuDi()) moBanDo(); }
  const sanQuai = () => !G.moi && BUOC[G.b]?.k === "quai" && BUOC[G.b].v === G.vung; // bước hạ quái: tới bãi rồi thì tự đi săn tiếp
  // Auto treo máy: tự tìm quái trong vùng, tự đánh, đánh xong đi tìm tiếp. Kéo cần điều khiển, thua trận hay bấm lại là dừng.
  function tatTreo() { if (!treo) return; treo = false; tg.tuDi = false; nutTreo(); veHud(); }
  function batTreo() { if (treo) { bao("Đã dừng Auto"); return tatTreo(); } if (ban || G.moi) return; if (!V[G.vung].quai) return bao("Trong thành không có quái. Mở Bản đồ, chọn một vùng rồi bật Auto."); treo = true; nutTreo(); bao("Auto: tự tìm quái và tự đánh. Kéo cần để dừng.", "vui"); }
  const nutTreo = () => { const b = $("nut-treo"); b.classList.toggle("bat", treo); b.setAttribute("aria-pressed", treo); };
  function phim(ma) {
    if (document.body.classList.contains("o-dau") || $("nv-bang").open || $("choi-mang").open) return; if (DAU.dang) { const k = /^Digit([1-9])$/.exec(ma)?.[1]; if (k) DAU.dang.phim?.(k - 1); if (ma === "KeyA") $("k-auto").click(); return; }
    if (ma === "Space" && !tg.gan && !NhapVai.dangThoai()) return nhay(); if (ma === "KeyE" || ma === "Space" || ma === "Enter") return lam(); if (ban || NhapVai.dangThoai()) return; ({ KeyQ: () => moDoi(), KeyB: () => moDo(), KeyT: () => moThuThach(), KeyM: moBanDo, KeyG: tuDi, KeyR: doiCuoi, KeyZ: batTreo, KeyF: nhay })[ma]?.();
  }

  // ---------- Vòng lặp ----------
  let truoc = performance.now(), demThu = 0, demLuu = 0, demSan = 0, nutCu = "", dongGio = 0;
  function khung(gio) {
    requestAnimationFrame(khung); const dt = Math.min(0.05, (gio - truoc) / 1000); truoc = gio; dongGio += dt; phong.buoc(dt); if (DAU.dang) { DAU.buoc(dt); DAU.ve(); return; } if (!tg.ta || !tg.L) return;
    const dau = document.body.classList.contains("o-dau"); tg.dung = ban || dau || NhapVai.dangThoai() || $("nv-bang").open || $("choi-mang").open; tg.buoc(dt, dk.doc()); for (const e of tg.vat) KHTran.vo(e.m, dongGio);
    if (ngua) { const t = tg.ta; Object.assign(ngua, { x: t.x, z: t.z, h: t.h, hd: t.hd, dangDi: t.dangDi }); ngua.nhac = t.nhac; ngua.m.g.position.set(t.x, t.nhac || 0, t.z); ngua.m.g.rotation.y = t.h; }
    tg.ve(); if (dau) return; nho.buoc(); const g = tg.dung ? null : tg.gan, chu = g ? CHU[g.noi] || "Nói chuyện" : ""; if (chu !== nutCu) { nutCu = chu; $("noi-nut").hidden = !chu; $("noi-nut").innerHTML = chu ? BT(g.noi === "trum" ? "danh" : "noi") + chu : ""; }
    if (tg.dung) return; hoanDau -= dt; if ((demThu += dt) > 5) { demThu = 0; if ([...tg.vat].filter((e) => e.quai).length < (nhe ? 5 : 8)) thaQuai(); } if ((demLuu += dt) > 8) { demLuu = 0; luu(); }
    if (treo) { const c = dk.doc(); if (c.x || c.y) { bao("Đã dừng Auto"); tatTreo(); } else { if ((demSan += dt) > 0.4) { demSan = 0; const q = quaiGan(); if (q) { nho.dich([q.x, q.z]); tg.tuDi = true; } } } }
    else if (tg.tuDi) { if (!sanQuai()) return; if ((demSan += dt) > 0.4) { demSan = 0; const q = quaiGan(); if (q) nho.dich([q.x, q.z]); } }
    if (tg.ta.bay || (hoanDau > 0 && !tg.tuDi)) return; for (const e of tg.vat) if (e.quai && Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z) < 0.5 + e.cao * 0.25) { gapQuai(e); return; }
  }

  // ---------- Mở đầu ----------
  for (const n of D.NV) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<img src="${anhNv(n, G.doi[0].p, G.do)}" alt="Kiểu ${D.NV.indexOf(n) + 1}">`; b.setAttribute("aria-pressed", n === G.doi[0].nv); b.onclick = () => { G.doi[0].nv = n; for (const x of $("nhan-vat").children) x.setAttribute("aria-pressed", x === b); if (tg.ta) taoTa(); }; $("nhan-vat").append(b); }
  async function batDau() {
    if (!document.body.classList.contains("o-dau")) return; Nhac.mo(); if (tg.ta.mo !== G.doi[0].nv) await taoTa(); document.body.classList.remove("o-dau"); $("dau").hidden = true; $("hud").hidden = $("goc-duoi").hidden = false; $("touch").hidden = !matchMedia("(pointer: coarse)").matches; Nhac.nen(V[G.vung].nhac); veHud(); luu();
    if (matchMedia("(pointer: coarse)").matches) document.documentElement.requestFullscreen?.().catch(() => {}); if (G.moi) thoai("Quản Gia Trầm", "Hiệp khách ơi, lại đây một chút! Đi theo mũi tên vàng nhé.", { anh: anhNv("mini_male_a") });
  }
  $("choi").onclick = batDau; if (!G.moi) $("choi").textContent = "Chơi tiếp"; addEventListener("pagehide", luu); document.addEventListener("visibilitychange", () => { if (document.hidden && !document.body.classList.contains("o-dau")) luu(); });
  addEventListener("touchstart", () => { if ($("touch").hidden && !document.body.classList.contains("o-dau")) $("touch").hidden = false; }, { passive: true });
  Phong.sanSang(); requestAnimationFrame(khung);
  window.kyHiep = { tg, get G() { return G; }, DAU, vaoVung, phong, gapQuai, danh, phuBan, leoThap, hamMo, tyThi, sanTrum, doiTran, macBo, macTa, taoTa, moDo, moDoi, moThuThach, veHud, get ban() { return ban; }, get tran() { return tran; } }; // cho script thử
  try { await vaoVung(G.vung, G.x, G.z); $("nv-man").classList.remove("toi"); $("choi").disabled = false; } catch (e) { $("nv-man").textContent = "Không tải được game. Kiểm tra mạng rồi tải lại trang."; throw e; }
  thach = Thach.tao({ game: "ky-hiep", ten: "Săn trùm Bắc Nam Truyền Kỳ", chu: (k) => `${soVn(k.h * 10)} điểm`, cach: { doc: () => (vuaSan === null ? null : { ng: vuaSan }), hop: (d) => Number.isInteger(d.ng) && d.ng >= 0 && d.ng < 1e6, moTa: (d) => D.QUAI[KH.trumNgay(d.ng).q].ten, dat: async (d) => { await batDau(); if (NhapVai.dangThoai()) NhapVai.huyThoai(); sanTrum(d.ng); } } });
})();
