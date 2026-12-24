// Pháo Mây: điều khiển, lượt của máy, phát lại kịch bản, menu, phòng chơi cùng bạn. Luật ở luat.js, vẽ ở ve.js.
(() => {
  const { $, an, bao, bang, dongBang, veLai } = NhapVai, D = PMD, ve = PMVe.tao($("c")), GIO_LUOT = 25, KHOA = "ngoc.phao-may.1", ba = { trai: "M15 4L7 12l8 8", phai: "M9 4l8 8-8 8" };
  const mui = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const chonTrong = (ds, v, mac) => (Object.hasOwn(ds, v) ? v : mac), cu = NhapVai.doc(KHOA) || {};
  const hs = { nv: D.NHAN_VAT.includes(cu.nv) ? cu.nv : D.NHAN_VAT[0], vk: chonTrong(D.SUNG, cu.vk, "tao"), ban: chonTrong(D.BAN, cu.ban, "longcon"), so: [1, 2, 3, 4].includes(cu.so) ? cu.so : 2, may: ["de", "vua", "kho", "acmong"].includes(cu.may) ? cu.may : "vua", map: cu.map === "" || Object.hasOwn(D.BAN_DO, cu.map) ? cu.map : "", dong: [0, 1, 2, 3].includes(cu.dong) ? cu.dong : 2, sao: Array.isArray(cu.sao) ? cu.sao.slice(0, D.CHANG.length).map((x) => Math.max(0, Math.min(3, x | 0))) : [], thang: cu.thang | 0, sinh: Math.max(0, cu.sinh | 0) };
  const baO = (ds, kho, mac) => { const x = Array.isArray(ds) ? [...new Set(ds)].filter((k) => kho.includes(k)) : []; return x.length === 3 ? x : [...mac]; };
  hs.kn = baO(cu.kn, D.KY_CHON, D.KY_MAC); hs.dc = baO(cu.dc, Object.keys(D.DO), D.DO_MAC); hs.muc = [0, 1, 2].includes(cu.muc) ? cu.muc : 1;
  const luu = () => NhapVai.ghi(KHOA, hs), ngau = (a) => a[Math.floor(Math.random() * a.length)], hatMoi = () => 1 + Math.floor(Math.random() * 1e6);

  // ---------- Trạng thái ----------
  let s = null, dat = null, V = new Map(), dan = [], kich = null, hang = [], demo = true, khach = false, cauHinh = null, het = 0; // khach: ván do máy chủ phòng khác tính
  let minh = null, goc = 45, lucNay = 0, chieuLuc = 1, dangGiu = false, kn = "thuong", hoiDo = "", dongHo = 0, daBan = 0, may = null, keo = null, camTuDo = 0, tuXa = null, treLan = 0, daNem = 0, vet = null; let cot = null; const thung = new Map(); // kn: ô bắn đang chọn; hoiDo: đạo cụ đã bấm một lần, bấm lần nữa thì dùng. cot: cột trời đang đứng. vet: đường đạn phát trước của mình; thung: thùng tiếp tế đang hiện
  const giu = new Set(), dangDi = () => (giu.has("phai") ? 1 : 0) - (giu.has("trai") ? 1 : 0), luotToi = () => !!(s && minh && s.win === null && !kich && s.luot === minh.id && !daBan);
  const TTAI = Object.keys(D.TT), chepTT = (v, o) => { for (const k of TTAI) v[k] = o[k]; return v; };
  const hinhMoi = (o) => chepTT({ x: o.x, y: o.y, hp: o.hp, hien: o.hp, huong: o.huong, goc: o.goc, vk: o.vk, khien: o.khien, lua: o.lua, doc: o.doc, pose: "dung", ne: 0, giat: 0, vy: 0, yd: o.y, het: 0 }, o);
  function dongBo() { for (const o of s.ng) { const v = V.get(o.id); if (!v) V.set(o.id, hinhMoi(o)); else Object.assign(chepTT(v, o), { x: o.x, yd: o.y, hp: o.hp, huong: o.huong, goc: o.goc, vk: o.vk, khien: o.khien, lua: o.lua, doc: o.doc }); } for (const k of thung.keys()) if (!s.thung.some((c) => c.id === k)) thung.delete(k); for (const c of s.thung) thung.set(c.id, { ...c, yd: c.y, y: thung.get(c.id)?.y ?? c.y }); }

  function moVan(st, m) { // hiện một ván: ván mới, hoặc vào giữa chừng
    s = st; dat = m || PM.dungDat(s.map, s.hat); ve.dungDat(s.map, m ? m : dat, s.hat); if (!m) for (const [x, y, r] of s.ho) { PM.dao(dat, x, y, r); ve.khoet(x, y, r); }
    V = new Map(); dan = []; kich = null; hang = []; het = 0; tuXa = null; vet = null; thung.clear(); dongBo(); minh = demo ? null : s.ng.find((o) => (phong.net ? o.chu === phong.net.id : o.chu === "toi")) || null;
    document.body.classList.toggle("o-dau", demo); $("tran").hidden = demo; $("dau").hidden = !demo; $("noi-mo").hidden = !phong.net; Nhac.nen(D.BAN_DO[s.map].nhac); if (!demo) { dongBang(); $("choi-mang").close(); }
    vaoLuot();
  }
  function batDau(ch) { // máy mình tính ván: chơi một mình, hoặc là chủ phòng
    cauHinh = ch; khacMat(ch.ds); khach = false; demo = !!ch.demo; const { s: st, dat: m } = PM.vanMoi({ ...ch, hat: hatMoi(), map: ch.map || (ch.che === "phieu" ? D.CHANG[ch.chang].map : ngau(Object.keys(D.BAN_DO))) });
    moVan(st, m); if (phong.net?.host && !demo) for (const id of phong.nguoi.keys()) phong.gui(id, { k: "bd", s });
  }
  const ngauBa = (a) => { const b = [...a]; return [0, 1, 2].map(() => b.splice(Math.floor(Math.random() * b.length), 1)[0]); };
  const mayMoi = (phe, i, mu) => ({ phe, ten: D.TEN_MAY[(i * 5 + phe * 3 + 1) % 12], nv: D.NHAN_VAT[(i * 3 + phe * 7 + 2) % 12], vk: ngau(Object.keys(D.SUNG)), ban: ngau(Object.keys(D.BAN)), kn: ngauBa(D.KY_CHON), dc: ngauBa(Object.keys(D.DO)), may: mu });
  const khacMat = (ds) => { const doi_ = (k, kho) => { const da = new Set(ds.filter((d) => d.chu).map((d) => d[k])); for (const d of ds) if (!d.chu) { while (da.has(d[k])) d[k] = kho[(kho.indexOf(d[k]) + 1) % 12]; da.add(d[k]); } }; doi_("nv", D.NHAN_VAT); doi_("ten", D.TEN_MAY); }; // máy không trùng hình, trùng tên
  const toiMoi = () => ({ phe: 0, ten: $("ten-toi").value.trim().slice(0, 14) || "Bạn", nv: hs.nv, vk: hs.vk, ban: hs.ban, kn: hs.kn, dc: hs.dc, chu: "toi" });
  const chayDemo = () => { demo = true; batDau({ demo: true, che: "dau", ds: [0, 0, 1, 1].map((p, i) => mayMoi(p, i + Math.floor(Math.random() * 6), "kho")) }); };
  const dauMay = () => batDau({ che: "dau", map: hs.map, ds: [toiMoi(), ...Array.from({ length: hs.so - 1 }, (_, i) => mayMoi(0, i, hs.may)), ...Array.from({ length: hs.so }, (_, i) => mayMoi(1, i, hs.may))] });
  const phieuLuu = (chang) => batDau({ che: "phieu", chang, muc: hs.muc, ds: [toiMoi(), ...Array.from({ length: hs.dong }, (_, i) => mayMoi(0, i, "kho"))] });

  // ---------- Lượt ----------
  const datGio = (v) => { $("gio-so").querySelector("b").textContent = Math.abs(v).toFixed(1); $("gio-so").querySelector("i").style.cssText = `--g:${v}`; };
  function vaoLuot() {
    const c = PM.cot(s); if (c && !cot) ron(`${D.COT[c.l][0]}: ${D.COT[c.l][1]}`, "dai"); cot = c; dongBo(); veHang(); daBan = 0; may = null; kn = "thuong"; hoiDo = ""; dangGiu = false; thoiKeo(); lucNay = 0; datGio(s.gio); $("gio-so").setAttribute("aria-label", `Gió ${s.gio > 0 ? "sang phải" : "sang trái"} ${Math.abs(s.gio)}`);
    for (const v of V.values()) v.pose = v.hp > 0 ? "dung" : "chet"; if (s.win !== null) return ketThuc(); const o = PM.nguoiDi(s); dongHo = GIO_LUOT; camTuDo = 0; if (!anKhuat(o)) nhin(o);
    const ta = luotToi(); $("duoi").hidden = !ta;
    if (ta) { const k = D.SUNG[o.vk].goc; goc = Math.max(k[0], Math.min(k[1], o.goc)); Nhac.phat("len"); ron("Tới lượt bạn!"); veDuoi(); }
    else if (!khach && !(o.chu && o.chu !== "toi" && phong.nguoi.has(o.chu))) may = { t: 0, m: null, n: 0 };
    if (tuXa?.lan === s.lan) { const x = tuXa; tuXa = null; nhanBan(x.tu, x); }
  }
  const anKhuat = (o) => !!o && o.an > 0 && !!minh && o.phe !== minh.phe; // địch đang tàng hình: đừng để máy quay chỉ chỗ
  const nhin = (o) => { if (!o) return; ve.cam.dx = o.x; ve.cam.dy = PM.giua(o) - 40; };
  function banNgay(luc) {
    dangGiu = false; thoiKeo(); minh.lucTruoc = luc; daBan = 1; $("duoi").hidden = true; const lenh = { goc, luc: Math.round(luc * 10) / 10, vk: minh.vk, kn, huong: minh.huong, x: minh.x };
    if (khach) { const lan = s.lan; daBan = { t: 0, gui: () => phong.gui(chuPhong(), { k: "ban", lan, lenh }) }; daBan.gui(); } else thucHien(PM.ban(s, dat, lenh));
  }
  function dungNgay(k) { // dùng đạo cụ là hết lượt
    if (!luotToi() || !PM.san(minh, k)) return Nhac.phat("loi"); daBan = 1; $("duoi").hidden = true;
    if (khach) { const lan = s.lan, x = minh.x; daBan = { t: 0, gui: () => phong.gui(chuPhong(), { k: "dung", lan, lenh: { dung: k, x } }) }; daBan.gui(); } else thucHien(PM.dungDo(s, dat, k));
  }
  function boNgay() { if (!luotToi()) return; daBan = 1; $("duoi").hidden = true; if (khach) { const lan = s.lan; daBan = { t: 0, gui: () => phong.gui(chuPhong(), { k: "bo", lan }) }; daBan.gui(); } else thucHien(PM.boLuot(s, dat)); }
  const kbVet = (kb) => kb.some((e) => e.k === "ban" && e.i === minh?.id) && kb.find((e) => e.k === "dan" && e.h !== "bay")?.p;
  function thucHien(kb) { if (!kb) return; if (phong.net?.host && !demo) for (const id of phong.nguoi.keys()) phong.gui(id, { k: "kb", kb, s }); phat(kb); }
  function phat(kb) { vet = kbVet(kb) || vet; dan = []; may = null; $("duoi").hidden = true; kich = { kb: [...kb].sort((a, b) => a.t - b.t), i: 0, t: 0, du: 14, toc: s.ng.find((o) => o.id === kb[0]?.i)?.may || kb[0]?.k === "pow" ? 1.35 : 1 }; } // lượt máy chiếu nhanh hơn cho đỡ chờ
  function luotMay(dt) { // máy nghĩ, đi vài bước, chỉnh nòng rồi bắn; đếm theo giờ của ván
    const o = PM.nguoiDi(s), v = V.get(o.id); may.t += dt; if (may.t < 0.5) return;
    if (!may.m) { may.m = PM.mayNghi(s, dat); may.n = may.m.di || 0; may.t = 0.5; return; }
    if (may.n) { if (PM.buocDi(dat, o, Math.sign(may.n))) buocNhat(o); may.n -= Math.sign(may.n); Object.assign(v, { x: o.x, yd: o.y, huong: o.huong, pose: "di" }); if (!anKhuat(o)) nhin(o); may.t = 0.5; return; }
    v.pose = "dung"; const l = may.m.lenh; if (l) { v.huong = l.huong; v.goc += (l.goc - v.goc) * Math.min(1, dt * 7); } if (may.t < 1.1) return;
    thucHien(may.m.chieu ? PM.chieuTrum(s, dat, may.m.chieu) : may.m.dung ? PM.dungDo(s, dat, may.m.dung) : PM.ban(s, dat, l));
  }

  // ---------- Phát lại kịch bản ----------
  const buocNhat = (o) => { const kb = []; PM.nhat(s, o, kb); kb.forEach(viec); return kb.length; };
  const TIENG_MAU = { lua: "lua", doc: "doc", chi: "manh" };
  function viec(e) {
    const v = V.get(e.i), o = s.ng.find((x) => x.id === e.i);
    switch (e.k) {
      case "dan": dan.push({ e, t0: e.t, h: e.h, to: e.to, x: e.p[0], y: e.p[1], a: 0 }); break;
      case "ban": if (v) { v.pose = "ban"; v.het = 26; v.giat = 11; v.goc = e.g; v.huong = e.h; } if (e.i === minh?.id) daNem++; Nhac.phat("ban", 0.9 + Math.random() * 0.25); break;
      case "no": ve.khoet(e.x, e.y, e.ho); ve.no(e.x, e.y, e.r, e.l); Nhac.phat(e.r > 100 ? "noTo" : "no", 0.85 + Math.random() * 0.3); if (!camTuDo) { ve.cam.dx = e.x; ve.cam.dy = e.y - 40; } kich.nhin = 26; break;
      case "khoan": ve.khoet(e.x, e.y, e.ho); ve.tia(e.x, e.y, "#8a5c3c", 4, 3); break;
      case "nay": ve.tia(e.x, e.y, "#fff", 8, 3); Nhac.phat("trung", 1.5); break;
      case "mau": if (v) { v.hp = e.hp; v.ne = 13; v.pose = "dau"; v.het = 24; if (e.l === "khien") v.khien = 0; ve.bay(v.x, v.y - (o?.R || 24) * 2.2, "-" + e.v, e.l); Nhac.phat(TIENG_MAU[e.l] || "trung"); } break;
      case "hoi": if (v) { v.hp = e.hp; ve.bay(v.x, v.y - 60, "+" + e.v, "hoi"); ve.tia(v.x, v.y - 30, "#8df08a", 12, 2.4); Nhac.phat("hoi"); } break;
      case "chet": if (v) { v.hp = 0; v.pose = "chet"; v.het = 999; ve.bay(v.x, Math.min(PM.H - 60, v.y - 80), e.vuc ? "Rơi vực!" : "Hạ gục!", "to"); Nhac.phat("nga"); } break;
      case "roi": if (v) { v.x = e.x; v.yd = e.y; } break;
      case "toi": if (v) { if (e.day) v.x = e.x; else if (e.h) { v.x = e.x; v.huong = e.h; } else { v.x = e.x; v.y = e.y; ve.tia(e.x, e.y - 20, "#fff", 18, 4); Nhac.phat("truot"); if (e.may) ve.bay(e.x, e.y - 100, "Mây cứu!", "khien"); } v.yd = e.y; } break;
      case "dinh": if (v) { v[e.l] = 1; const c = e.l === "giamno" ? "Mất nộ" : D.TT[e.l]?.[0]; if (c) { ve.bay(v.x, v.y - 100, c + "!", "khien"); Nhac.phat(e.l === "bang" ? "bang" : "loi"); } } break;
      case "no+": if (v) { ve.bay(v.x, v.y - 90, "Nộ +50%", "chi"); ve.tia(v.x, v.y - 30, "#ff8a3c", 24, 4); Nhac.phat("tang"); } break;
      case "soi": if (v) { ve.tia(v.x, v.y - 30, "#fff2b0", 34, 6); for (const k of ["lua", "doc", "cam", "troi", "yeu", "mu"]) v[k] = 0; for (const x of s.ng) if (x.phe !== e.phe && V.get(x.id)) V.get(x.id).an = 0; Nhac.phat("tang"); } break;
      case "khien": if (v) { v.khien = 1; Nhac.phat("tang"); } break;
      case "thung": thung.set(e.id, { ...e, yd: e.y, y: thung.get(e.id)?.y ?? -60 }); if (e.y >= PM.H) thung.delete(e.id); break;
      case "nhat": if (thung.delete(e.id) && v) { Object.assign(v, { hp: e.hp, khien: e.khien }); ve.bay(e.x, e.y - 70, D.THUNG[e.l][0], "to"); ve.tia(e.x, e.y - 20, D.THUNG[e.l][1], 26, 4); Nhac.phat("tang"); } break;
      case "map": thung.clear(); vet = null; ve.dungDat(e.map, PM.dungDat(e.map, e.hat), e.hat); ron(D.BAN_DO[e.map].ten); Nhac.nen(D.BAN_DO[e.map].nhac); break;
      case "song": if (v) Object.assign(chepTT(v, {}), { hp: e.hp, hien: e.hp, mat: 0, pose: "dung", het: 0 }); break;
      case "sang": ve.tia(e.x, e.y, "#ffe27a", 16, 4); ve.bay(e.x, e.y - 20, "×1,5", "to"); Nhac.phat("trung", 1.8); break;
      case "set": ve.set(e.x, e.y); Nhac.phat("dien"); break;
      case "gio": ron("Lặng gió"); datGio(0); break;
      case "do": if (v && !anKhuat(o)) ve.bay(v.x, v.y - 96, e.ten, "khien"); break;
      case "pow": if (v) { ron(e.ten + "!", "pow"); ve.tia(v.x, v.y - 30, "#ffd23f", 34, 6); Nhac.phat("rong"); if (!camTuDo) { ve.cam.dx = v.x; ve.cam.dy = v.y - 60; } } break;
      case "dap": ve.rung(26); Nhac.phat("noTo", 0.8); break;
      case "ra": V.set(e.o.id, { ...hinhMoi(e.o), y: e.o.bay ? e.o.y : -80 }); if (D.QUAI[e.o.quai]?.trum) { ron(e.o.ten + " xuất hiện!", "pow"); Nhac.nen("trum"); ve.cam.dx = e.o.x; ve.cam.dy = e.o.y - 80; kich.nhin = 60; } break;
      case "dot": ron(`Đợt ${e.v + 1}${s.che === "sinh" ? "" : "/3"}`); Nhac.phat("chuong"); break;
      case "bo": if (v) ve.bay(v.x, v.y - 90, "Bỏ lượt"); break;
    }
  }
  function chayKich(n) {
    const k = kich; n *= k.toc; k.t += n; while (k.i < k.kb.length && k.kb[k.i].t <= k.t) viec(k.kb[k.i++]); if (k.nhin > 0) k.nhin -= n;
    for (let i = dan.length - 1; i >= 0; i--) { const d = dan[i], u = (k.t - d.t0) / 3, j = Math.floor(u), p = d.e.p; if (j * 2 + 3 >= p.length) { dan.splice(i, 1); continue; } const f = u - j, x = p[j * 2] + (p[j * 2 + 2] - p[j * 2]) * f, y = p[j * 2 + 1] + (p[j * 2 + 3] - p[j * 2 + 1]) * f; d.a = Math.atan2(p[j * 2 + 3] - p[j * 2 + 1], p[j * 2 + 2] - p[j * 2]); d.x = x; d.y = y; }
    if (dan.length && !camTuDo && !(k.nhin > 0)) { ve.cam.dx = dan[0].x; ve.cam.dy = dan[0].y; }
    if (k.i >= k.kb.length && !dan.length && (k.du -= n) <= 0) { kich = null; if (hang.length) nhanKich(hang.shift()); else vaoLuot(); }
  }

  // ---------- Kết thúc ----------
  function ketThuc() {
    if (demo) { het = 2.5; return; } $("duoi").hidden = true; const phe = minh ? minh.phe : 0, thang = s.win === phe, hoa = s.win === 2, phieu = s.che === "phieu", sinh = s.che === "sinh", kyLuc = sinh && s.dot > hs.sinh; let sao = 0; if (kyLuc) { hs.sinh = s.dot; luu(); } Nhac.nen(""); Nhac.phat(thang || kyLuc ? "thang" : "thua");
    for (const o of s.ng) if (o.hp > 0) V.get(o.id).pose = "vui";
    if (thang && minh) { hs.thang++; if (phieu) { sao = 1 + (minh.hp > 0 ? 1 : 0) + (minh.hp > minh.max * 0.5 ? 1 : 0); hs.sao[s.chang] = Math.max(hs.sao[s.chang] || 0, sao); for (let i = 0; i < D.CHANG.length; i++) hs.sao[i] ||= 0; } luu(); }
    const ds = s.ng.filter((o) => !o.quai || o.diem).sort((a, b) => b.diem - a.diem).slice(0, 8), xem = phong.net && !phong.net.host;
    bang(sinh ? (kyLuc ? `Kỷ lục mới: qua ${s.dot} đợt!` : `Qua ${s.dot} đợt, kỷ lục ${hs.sinh}`) : hoa ? "Hoà" : !minh ? (s.win ? "Đội đỏ thắng" : "Đội xanh thắng") : thang ? "Thắng rồi!" : "Thua mất rồi", (h) => {
      h.innerHTML = `${phieu ? `<p class="sao-to">${[1, 2, 3].map((i) => `<i class="${i <= sao ? "co" : ""}">★</i>`).join("")}</p>` : ""}<ol class="diem">${ds.map((o) => `<li class="${o === minh ? "toi" : ""} p${o.phe}"><b>${an(o.ten)}</b><span>${o.diem.toLocaleString("vi")} sát thương</span></li>`).join("")}</ol><div class="hang"></div>`; const hg = h.querySelector(".hang");
      const nut = (t, f, lop = "phu") => { const b = document.createElement("button"); b.type = "button"; b.className = lop; b.textContent = t; b.onclick = f; hg.append(b); };
      if (xem) hg.innerHTML = "<p>Chờ chủ phòng mở ván mới…</p>"; else { if (phieu && thang && s.chang < D.CHANG.length - 1) nut("Chặng sau", () => { const c = s.chang + 1; phong.net ? batPhong({ chang: c }) : phieuLuu(c); }, "chinh"); nut("Chơi lại", () => (phong.net ? batPhong() : batDau({ ...cauHinh, ds: cauHinh.ds.map((d) => (d.chu === "toi" ? toiMoi() : d)) })), phieu && thang && s.chang < D.CHANG.length - 1 ? "phu" : "chinh"); }
      nut("Đổi trang bị", () => moTrangBi()); nut(phong.net ? "Về phòng" : "Về menu", () => { dongBang(); veMenu(); });
    });
    if (sinh && !phong.net) thach.ket($("nv-bang").querySelector(".hang"), { w: 0, g: 0, h: s.dot });
  }
  function veMenu() { chayDemo(); veToi(); if (phong.net) $("choi-mang").showModal(); }

  // ---------- Bảng điều khiển ----------
  let tRon = 0; function ron(c, lop = "") { const h = $("bang-ron"); if (demo) return; h.textContent = c; h.className = "hien " + lop; tRon = 1.5; }
  // Mỗi người một thanh hành động như trò gốc: thanh đầy là tới lượt.
  function veHang() {
    const h = $("hang-luot"), ds = s.ng.filter((o) => o.hp > 0).sort((a, b) => a.phe - b.phe || a.id - b.id), ma = ds.map((o) => o.id + o.nv + o.quai).join();
    if (h.dataset.ma !== ma) { h.dataset.ma = ma; h.replaceChildren(...[0, 1].map((p) => { const u = document.createElement("li"); u.className = "p" + p; for (const o of ds) if (o.phe === p) { const d = document.createElement("div"); d.dataset.id = o.id; d.title = o.ten; d.append(PMVe.oHinh("nv", o.quai ? D.QUAI[o.quai].mo : o.nv, 24)); d.insertAdjacentHTML("beforeend", "<span><i></i></span>"); u.append(d); } return u; })); }
    for (const d of h.querySelectorAll("div")) { const o = ds.find((x) => String(x.id) === d.dataset.id); d.className = `${o === minh ? "toi" : ""} ${o.id === s.luot ? "luot" : ""} ${o.bang > 0 ? "bang" : ""}`; d.querySelector("i").style.width = (o.id === s.luot ? 100 : Math.max(4, 96 * (1 - o.cho / 1000))) + "%"; }
  }
  const oNut = (k, x) => `<button type="button" data-k="${k}">${BT(x.hinh)}<b>${an(x.ten)}</b><small>${x.gia}</small><em></em></button>`, O_BAN = () => ["thuong", "lien", "toa", ...minh.kn, ...(minh.ban ? ["thu"] : [])];
  function veDuoi() {
    if (!minh) return; const ma = [minh.kn, minh.dc, minh.ban].join(); if ($("ky").dataset.ma !== ma) { $("ky").dataset.ma = ma; $("ky").innerHTML = O_BAN().map((k) => oNut(k, PM.ky(minh, k))).join(""); $("dc").innerHTML = [...minh.dc, "bay"].map((k) => oNut(k, PM.ky(minh, k))).join(""); if (minh.ban) $("ky").lastChild.querySelector("svg").replaceWith(PMVe.oHinh("ban", minh.ban, 24)); }
    for (const b of document.querySelectorAll("#ky button, #dc button")) { const k = b.dataset.k, cho = minh.nguoi[k] || 0; b.disabled = !PM.san(minh, k); b.setAttribute("aria-pressed", k === kn || k === hoiDo); b.querySelector("em").textContent = cho > 0 ? Math.ceil(cho / PM.DIEM) : ""; }
    const p = $("pow"), no = Math.floor(minh.no), x = kn === "pow" ? { ten: "POW: " + D.SUNG[minh.vk].pow.ten, gia: 4, mo: "Tuyệt chiêu của khẩu súng." } : PM.ky(minh, hoiDo || kn);
    p.disabled = !PM.san(minh, "pow"); p.setAttribute("aria-pressed", kn === "pow"); p.style.setProperty("--no", no + "%"); p.querySelector("b").textContent = no >= 100 ? "POW" : no + "%";
    $("nhac-keo").innerHTML = minh.cam > 0 ? "<b>Bị câm lặng</b> Chỉ bắn thường được." : `<b>${an(x.ten)}</b> <i>${x.gia} điểm</i> ${an(x.mo)}${hoiDo ? " <u>Bấm lần nữa để dùng</u>" : ""}`;
    const u = $("luc").querySelector("u"); u.hidden = !minh.lucTruoc; u.style.left = (minh.lucTruoc || 0) + "%"; $("di-con").querySelector("i").style.width = (Math.max(0, minh.di) / PM.quangDi(minh)) * 100 + "%"; if ($("doi-sung").dataset.k !== minh.vk) { $("doi-sung").dataset.k = minh.vk; $("doi-sung").querySelector("canvas")?.remove(); $("doi-sung").prepend(PMVe.oHinh("dan", minh.vk, 40)); }
  }
  function datGoc(g) { const k = D.SUNG[minh.vk].goc; goc = Math.max(k[0], Math.min(k[1], g)); V.get(minh.id).goc = goc; }
  function chonO(k) { // chọn ô bắn, hoặc bấm đạo cụ hai lần để dùng
    if (!luotToi()) return; if (!PM.san(minh, k)) { const cho = minh.nguoi[k]; if (cho > 0) ron(`Chờ ${Math.ceil(cho / PM.DIEM)} điểm nữa`, "dai"); return Nhac.phat("loi"); }
    if (Object.hasOwn(D.DO, k) && minh.dc.includes(k)) { if (hoiDo === k) return dungNgay(k); hoiDo = k; } else { hoiDo = ""; kn = kn === k ? "thuong" : k; } Nhac.phat("bam"); veDuoi();
  }
  const giuNut = (id, ten) => { const b = $(id); b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); giu.add(ten); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(k, () => giu.delete(ten)); };
  giuNut("trai", "trai"); giuNut("phai", "phai");
  const nhanBanNut = () => { if (luotToi() && !dangGiu && !keo?.ngam) { dangGiu = true; lucNay = 0; chieuLuc = 1; } }, thaBanNut = () => { if (!dangGiu) return; if (luotToi() && lucNay > 4) banNgay(lucNay); dangGiu = false; };
  $("trai").innerHTML = mui(ba.trai); $("phai").innerHTML = mui(ba.phai); $("thoat").innerHTML = BT("thoat"); $("cai").innerHTML = BT("cai"); $("noi-mo").innerHTML = BT("chat"); $("phong").innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M7 10h6"/></svg>';
  $("ky").onclick = $("dc").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) chonO(b.dataset.k); }; $("pow").onclick = () => chonO("pow"); $("bo").onclick = boNgay; $("phong").onclick = () => { ve.cam.phong = ve.cam.phong < 0.9 ? 1 : 0.6; ve.doCo(); };
  $("doi-sung").onclick = () => moTrangBi("sung"); $("cai").onclick = () => moCaiDat(); $("thoat").onclick = () => bang("Thoát trận?", (h) => { h.innerHTML = '<p class="ghi-chu">Ván đang chơi sẽ mất.</p><div class="hang"><button class="chinh" type="button">Thoát</button><button class="phu" type="button" data-dong>Chơi tiếp</button></div>'; h.querySelector(".chinh").onclick = () => { dongBang(); if (phong.net) phong.ra(); veMenu(); }; });
  $("noi-mo").onclick = () => bang("Nhắn cả phòng", (h) => { h.innerHTML = `<div class="hang nhanh">${["Bắn đẹp!", "Cẩn thận!", "Cùng bắn trùm!", "Hehe 😆", "Ôi không 😱", "Cảm ơn ❤️"].map((x) => `<button class="phu" type="button">${x}</button>`).join("")}</div><form class="hang"><input class="o-nhap" maxlength="80" aria-label="Tin nhắn" placeholder="Nhắn gì đó…"><button class="chinh">Gửi</button></form>`; h.querySelector(".nhanh").onclick = (e) => { if (e.target.tagName === "BUTTON") { phong.noi(e.target.textContent); dongBang(); } }; h.querySelector("form").onsubmit = (e) => { e.preventDefault(); phong.noi(h.querySelector("input").value); dongBang(); }; });
  const PHIM = { ArrowLeft: "trai", KeyA: "trai", ArrowRight: "phai", KeyD: "phai", ArrowUp: "len", KeyW: "len", ArrowDown: "xuong", KeyS: "xuong" };
  addEventListener("keydown", (e) => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || demo || $("nv-bang").open || $("choi-mang").open) return; if (PHIM[e.code]) { giu.add(PHIM[e.code]); e.preventDefault(); } if (e.code === "Space") { e.preventDefault(); if (!e.repeat) nhanBanNut(); } if (e.repeat) return; if (e.code === "KeyQ") $("pow").click(); if (e.code === "KeyE") $("doi-sung").click(); if (e.code === "KeyP") boNgay(); const n = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus"].indexOf(e.code); if (n >= 0) document.querySelectorAll("#ky button, #dc button")[n]?.click(); });
  addEventListener("keyup", (e) => { if (PHIM[e.code]) giu.delete(PHIM[e.code]); if (e.code === "Space") thaBanNut(); }); addEventListener("blur", () => { giu.clear(); dangGiu = false; });
  // Kéo từ nhân vật mình rồi thả để bắn, kéo chỗ khác để ngó bản đồ, lăn chuột hoặc chụm hai ngón để phóng.
  const ngon = new Map(); let chum = 0; const phongTo = (k) => { ve.cam.phong = Math.max(0.6, Math.min(1.9, ve.cam.phong * k)); ve.doCo(); };
  // Kéo hết cỡ là lực 100. Đo theo cạnh ngắn của màn hình để máy nhỏ vẫn kéo đủ.
  const keoHet = () => Math.min(200, Math.min(innerWidth, innerHeight) * 0.42), KEO_IT = 14, thoiKeo = () => { if (keo?.ngam) { keo = null; lucNay = 0; } document.body.classList.remove("dang-keo"); };
  $("c").addEventListener("pointerdown", (e) => {
    if (demo) return; ngon.set(e.pointerId, [e.clientX, e.clientY]); $("c").setPointerCapture(e.pointerId);
    if (ngon.size === 2) { const [a, b] = [...ngon.values()]; chum = Math.hypot(a[0] - b[0], a[1] - b[1]); thoiKeo(); keo = null; return; }
    const [x, y] = ve.toi(e.clientX, e.clientY); keo = { ngam: luotToi() && !dangGiu && Math.hypot(x - minh.x, y - minh.y + 30) * ve.tl < 95, x: e.clientX, y: e.clientY }; if (keo.ngam) lucNay = 0;
  });
  $("c").addEventListener("pointermove", (e) => {
    if (!ngon.has(e.pointerId)) return; ngon.set(e.pointerId, [e.clientX, e.clientY]);
    if (ngon.size === 2) { const [a, b] = [...ngon.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (chum > 10) phongTo(d / chum); chum = d; return; }
    if (!keo) return; const dx = keo.x - e.clientX, dy = e.clientY - keo.y;
    if (keo.ngam) { // như ná cao su: đạn bay ngược hướng kéo
      if (!luotToi()) return; const xa = Math.hypot(dx, dy); lucNay = xa < KEO_IT ? 0 : Math.max(5, Math.min(100, (xa / keoHet()) * 100)); document.body.classList.toggle("dang-keo", lucNay > 0);
      if (lucNay) { if (Math.abs(dx) > 3) minh.huong = V.get(minh.id).huong = dx < 0 ? -1 : 1; datGoc((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI); }
    } else { camTuDo = 4; ve.cam.dx = ve.cam.x += dx / ve.tl; ve.cam.dy = ve.cam.y -= dy / ve.tl; keo.x = e.clientX; keo.y = e.clientY; }
  });
  for (const k of ["pointerup", "pointercancel"]) $("c").addEventListener(k, (e) => { ngon.delete(e.pointerId); if (k === "pointerup" && keo?.ngam && lucNay && luotToi()) banNgay(lucNay); thoiKeo(); keo = null; }); $("c").addEventListener("wheel", (e) => { if (!demo) phongTo(e.deltaY > 0 ? 0.92 : 1.08); }, { passive: true });

  // ---------- Vòng chạy ----------
  let truoc = performance.now(), guiHoi = 0;
  function khung(nay) {
    requestAnimationFrame(khung); const dt = Math.min(0.05, (nay - truoc) / 1000); truoc = nay; if (!s) return; const n = dt * 60; phong.buoc(dt);
    if (tRon > 0 && (tRon -= dt) <= 0) $("bang-ron").className = "";
    if (kich) chayKich(n); else if (het > 0) { if ((het -= dt) <= 0) chayDemo(); } else if (s.win === null) {
      if (may && (demo || phong.net || !$("nv-bang").open)) luotMay(dt);
      if (luotToi()) {
        const v = V.get(minh.id), h = dangDi(); v.pose = "dung"; if (h && !dangGiu && !keo?.ngam) { if (PM.buocDi(dat, minh, h)) { if (buocNhat(minh)) veDuoi(); v.pose = "di"; camTuDo = 0; } v.x = minh.x; v.yd = minh.y; v.huong = minh.huong; if (!camTuDo) nhin(minh); $("di-con").querySelector("i").style.width = (Math.max(0, minh.di) / PM.quangDi(minh)) * 100 + "%"; }
        const g = (giu.has("len") ? 1 : 0) - (giu.has("xuong") ? 1 : 0); if (g) datGoc(goc + g * dt * 34);
        if (dangGiu) { lucNay += chieuLuc * dt * 46; if (lucNay >= 100) { lucNay = 100; chieuLuc = -1; } if (lucNay <= 0) { lucNay = 0; chieuLuc = 1; } } document.body.classList.toggle("giu-luc", dangGiu); $("luc").querySelector("i").style.width = lucNay + "%";
      }
      if (phong.net || !$("nv-bang").open) dongHo -= dt; const o = PM.nguoiDi(s); // một mình thì mở bảng là dừng giờ
      if (dongHo <= 0 && luotToi()) { if (dangGiu || (keo?.ngam && lucNay)) banNgay(lucNay); else boNgay(); }
      else if (dongHo < -8 && !khach && o?.chu && o !== minh) thucHien(PM.boLuot(s, dat)); // bạn kia đứt mạng hoặc bỏ máy
      if (daBan?.gui && (daBan.t += dt) > 2.5) { daBan.t = 0; daBan.gui(); }
      if (khach && treLan && treLan > s.lan && (guiHoi += dt) > 3) { guiHoi = 0; phong.gui(chuPhong(), { k: "xin" }); }
      if (camTuDo > 0 && !keo) camTuDo -= dt;
    }
    for (const o of s.ng) { const v = V.get(o.id); if (!v) continue; if (v.y !== v.yd) { if (v.yd > v.y + 3) { v.vy = Math.min(22, v.vy + 0.7 * n); v.y = Math.min(v.yd, v.y + v.vy * n); } else { v.y = v.yd; v.vy = 0; } } else v.vy = 0; if (v.het > 0 && (v.het -= n) <= 0) v.pose = "dung"; const q = PM.co(dat, v.x, v.y) && !o.bay ? 1 : 0; let a = 0; if (q) { const m = (x) => { let y = v.y - 14; while (y < v.y + 16 && !PM.co(dat, x, y)) y++; return y; }; a = Math.atan2(m(v.x + 13) - m(v.x - 13), 26); } v.nghieng = (v.nghieng || 0) + (Math.max(-0.5, Math.min(0.5, a)) - (v.nghieng || 0)) * 0.2; }
    $("dong-ho").textContent = kich ? "" : Math.max(0, Math.ceil(dongHo)); $("dong-ho").classList.toggle("gap", !kich && dongHo < 6);
    for (const c of thung.values()) if (c.y < c.yd) c.y = Math.min(c.yd, c.y + 5 * n);
    let ngam = null; if (luotToi()) { const vk = D.SUNG[minh.vk], r = PM.thu(s, dat, minh, vk, goc, lucNay ? Math.max(8, lucNay) : minh.lucTruoc || 60, { diem: true, gio: false, max: lucNay ? 80 : 40 }); ngam = r.ds; }
    ve.ve({ ng: s.ng, V, cot, dan, ngam, thung, vet: luotToi() ? vet : null, luot: kich || s.win !== null ? -1 : s.luot, toi: minh?.id, mu: !!(minh && V.get(minh.id)?.mu > 0 && minh.hp > 0), phe: minh ? minh.phe : 0, keo: keo?.ngam && lucNay ? { luc: lucNay, truoc: minh.lucTruoc, dai: keoHet() } : null, gio: s.gio, le: demo ? 0 : $("duoi").hidden ? 0 : $("duoi").offsetHeight }, dt);
  }

  // ---------- Menu ----------
  const o = (loai, k, ten, mo, chon) => { const b = document.createElement("button"); b.type = "button"; b.className = "o"; b.dataset.k = k; b.setAttribute("aria-pressed", chon); b.append(PMVe.oHinh(loai, k)); b.insertAdjacentHTML("beforeend", `${ten ? `<b>${an(ten)}</b>` : ""}${mo ? `<small>${an(mo)}</small>` : ""}`); return b; };
  function moTrangBi(dang = "sung") {
    const trong = !demo && minh; bang("Trang bị", (h, the) => {
      if (the === "nv") { h.innerHTML = '<div class="luoi"></div>'; for (const k of D.NHAN_VAT) h.firstChild.append(o("nv", k, "", "", hs.nv === k)); h.firstChild.onclick = (e) => { const k = e.target.closest(".o")?.dataset.k; if (k) { hs.nv = k; if (trong) bao("Nhân vật mới dùng từ ván sau"); xong(); } }; }
      if (the === "sung") { h.innerHTML = `<p class="ghi-chu">${trong ? "Đổi súng thoải mái trong lượt của bạn." : "Súng nào cũng mở sẵn. POW là tuyệt chiêu khi nộ đầy."}</p><div class="luoi rong"></div>`; const l = h.querySelector(".luoi"); for (const [k, x] of Object.entries(D.SUNG)) { const b = o("dan", k, x.ten, x.mo, (trong ? minh.vk : hs.vk) === k); b.insertAdjacentHTML("beforeend", `<span class="chi-so"><i style="--v:${x.st * (x.lien || x.n || x.phan || 1) / 5.2}%">Sức</i><i style="--v:${x.r}%">Nổ</i><i style="--v:${x.ho * 1.1}%">Đào</i></span><small class="p">POW: ${an(x.pow.ten)}</small>`); l.append(b); } l.onclick = (e) => { const k = e.target.closest(".o")?.dataset.k; if (!k) return; hs.vk = k; if (trong) { if (!luotToi()) bao("Chờ tới lượt bạn mới đổi được súng"); else { minh.vk = V.get(minh.id).vk = k; datGoc(goc); veDuoi(); luu(); Nhac.phat("mo"); return dongBang(); } } xong(); }; }
      if (the === "ban") { h.innerHTML = '<p class="ghi-chu">Thú bay cạnh bạn, cho một nội tại và một kỹ năng riêng trong trận.</p><div class="luoi rong"></div>'; const l = h.querySelector(".luoi"); for (const [k, x] of Object.entries(D.BAN)) { const b = o("ban", k, x.ten, x.mo, hs.ban === k); b.insertAdjacentHTML("beforeend", `<small class="p">Kỹ năng: ${an(D.KY[x.kn].ten)}</small>`); l.append(b); } l.onclick = (e) => { const k = e.target.closest(".o")?.dataset.k; if (k) { hs.ban = k; if (trong) bao("Thú mới dùng từ ván sau"); xong(); } }; }
      if (the === "ky" || the === "dc") { const la = the === "ky", kho = la ? D.KY : D.DO, ds = la ? D.KY_CHON : Object.keys(D.DO), k3 = la ? "kn" : "dc"; h.innerHTML = `<p class="ghi-chu">${la ? "Súng nào cũng có Liên tục và Lan toả. Chọn thêm <b>ba kỹ năng</b> mang vào trận." : "Chọn <b>ba đạo cụ</b> mang vào trận. Dùng đạo cụ là hết lượt, nhưng tốn ít điểm nên sớm tới lượt lại."} Bấm món mới thì món chọn lâu nhất nhường chỗ.${trong ? " Đổi ở đây thì ván sau mới dùng." : ""}</p><div class="luoi rong"></div>`; const l = h.querySelector(".luoi"); for (const k of ds) { const x = kho[k], b = document.createElement("button"); b.type = "button"; b.className = "o"; b.dataset.k = k; b.setAttribute("aria-pressed", hs[k3].includes(k)); b.innerHTML = `${BT(x.hinh)}<b>${an(x.ten)}</b><small>${an(x.mo)}</small><small class="p">Tốn ${x.gia} điểm, chờ ${x.cho}</small>`; l.append(b); } l.onclick = (e) => { const k = e.target.closest(".o")?.dataset.k; if (k && !hs[k3].includes(k)) { hs[k3] = [...hs[k3].slice(1), k]; xong(); } }; }
    }, { the: trong ? [["sung", "Súng"], ["ky", "Kỹ năng"], ["dc", "Đạo cụ"], ["nv", "Nhân vật"], ["ban", "Thú"]] : [["nv", "Nhân vật"], ["sung", "Súng"], ["ky", "Kỹ năng"], ["dc", "Đạo cụ"], ["ban", "Thú"]], dang }); const xong = () => { Nhac.phat("bam"); luu(); veToi(); veLai(); };
  }
  const nhomNut = (ten, ds, v, dat_) => { const d = document.createElement("div"); d.className = "nhom"; d.innerHTML = `<b>${ten}</b><div class="hang"></div>`; for (const [k, t] of ds) { const b = document.createElement("button"); b.type = "button"; b.className = "phu"; b.textContent = t; b.setAttribute("aria-pressed", k === v); b.onclick = () => { Nhac.phat("bam"); dat_(k); }; d.lastChild.append(b); } return d; };
  const KHO_PL = [[0, "Dễ"], [1, "Thường"], [2, "Khó"]], MUC = [["de", "Dễ"], ["vua", "Vừa"], ["kho", "Khó"], ["acmong", "Ác mộng"]], DS_MAP = [["", "Ngẫu nhiên"], ...Object.entries(D.BAN_DO).map(([k, b]) => [k, b.ten])];
  function moDau() { bang("Đấu với máy", (h) => { const d = (k) => (v) => { hs[k] = v; luu(); veLai(); }; h.append(nhomNut("Số người mỗi đội", [1, 2, 3, 4].map((n) => [n, `${n} đấu ${n}`]), hs.so, d("so")), nhomNut("Máy", MUC, hs.may, d("may")), nhomNut("Bản đồ", DS_MAP, hs.map, d("map"))); const b = document.createElement("button"); b.type = "button"; b.className = "chinh to"; b.textContent = "Vào trận"; b.onclick = dauMay; h.append(b); }); }
  function moSinh() { bang("Sinh tồn", (h) => { h.innerHTML = `<p class="ghi-chu">Quái tới mãi không dứt, mỗi đợt một mạnh. Cứ 5 đợt gặp một trùm, hạ xong thì sang bản đồ mới và ai đã gục được đứng dậy. Kỷ lục của bạn: <b>${hs.sinh} đợt</b>.</p>`; h.append(nhomNut("Máy đi cùng", [[0, "Một mình"], [1, "1 bạn"], [2, "2 bạn"], [3, "3 bạn"]], hs.dong, (v) => { hs.dong = v; luu(); veLai(); })); const b = document.createElement("button"); b.type = "button"; b.className = "chinh to"; b.textContent = "Bắt đầu"; b.onclick = batSinh; h.append(b); }); }
  const batSinh = () => batDau({ che: "sinh", map: "", ds: [toiMoi(), ...Array.from({ length: hs.dong }, (_, i) => mayMoi(0, i, "kho"))] });
  const theChang = (h, chon) => { const l = document.createElement("div"); l.className = "luoi chang"; D.CHANG.forEach((c, i) => { const q = c.dot[2].find((x) => D.QUAI[x].trum), b = document.createElement("button"), m = D.BAN_DO[c.map]; b.type = "button"; b.className = "o"; b.style.cssText = `--a:${m.troi[0]};--b:${m.troi[1]}`; b.append(PMVe.oHinh("nv", D.QUAI[q].mo, 72)); b.insertAdjacentHTML("beforeend", `<b>${i + 1}. ${an(c.ten)}</b><small>Trùm: ${an(D.QUAI[q].ten)}</small><span class="sao">${[1, 2, 3].map((n) => `<i class="${n <= (hs.sao[i] || 0) ? "co" : ""}">★</i>`).join("")}</span>`); b.onclick = () => chon(i); l.append(b); }); h.append(l); };
  function moPhieu() { bang("Phiêu lưu", (h) => { h.append(nhomNut("Máy đi cùng", [[0, "Một mình"], [1, "1 bạn"], [2, "2 bạn"], [3, "3 bạn"]], hs.dong, (v) => { hs.dong = v; luu(); veLai(); }), nhomNut("Độ khó", KHO_PL, hs.muc, (v) => { hs.muc = v; luu(); veLai(); })); theChang(h, phieuLuu); }); }
  function moCaiDat() { bang("Cài đặt", (h) => { h.innerHTML = `<label class="keo">Tiếng <input id="cd-am" type="range" min="0" max="1" step=".05" value="${Nhac.am}"></label><label class="keo">Nhạc <input id="cd-nhac" type="range" min="0" max="1" step=".05" value="${Nhac.nhac}"></label>`; const f = () => Nhac.dat(+$("cd-am").value, +$("cd-nhac").value); $("cd-am").onchange = () => { f(); Nhac.phat("mo"); }; $("cd-nhac").oninput = f; }); }
  $("nut-cach").onclick = () => bang("Cách chơi", (h) => { h.innerHTML = `<ol class="cach"><li><b>Bắn.</b> Đặt ngón tay lên nhân vật, kéo ngược hướng muốn bắn như kéo ná, thả ra là bắn. Kéo càng dài đạn bay càng xa. Muốn thôi thì kéo về chỗ cũ rồi thả.</li><li><b>Xem gió.</b> Mũi tên giữa màn hình cho biết gió đẩy đạn về bên nào, số càng lớn đẩy càng mạnh.</li><li><b>Bàn phím.</b> ↑ ↓ ngắm, giữ phím cách lấy lực, ← → đi, 1–9, 0 và - chọn ô, Q bật POW, E đổi súng, P bỏ lượt.</li><li><b>Thanh hành động.</b> Mỗi người một thanh ở góc trái. Ai đầy trước thì tới lượt. Mỗi lượt làm một việc: bắn, dùng đạo cụ, bay hoặc bỏ lượt. Việc nào tốn nhiều điểm thì lâu tới lượt sau, nên đòn nhẹ có khi đánh được hai lần liền.</li><li><b>Kỹ năng.</b> Súng nào cũng có Liên tục và Lan toả, cộng ba kỹ năng bạn chọn và một kỹ năng của thú. Dùng xong phải chờ mới dùng lại được.</li><li><b>Đạo cụ.</b> Mang ba món vào trận. Bấm một lần để xem, bấm lần nữa để dùng.</li><li><b>Hiệu ứng.</b> Câm lặng: chỉ bắn thường được. Trói: không đi, không bay. Mù: chỉ thấy quanh mình. Vỡ giáp: nhận thêm 30% sát thương. Tàng hình: địch không thấy bạn.</li><li><b>Đi.</b> Hai nút mũi tên, mỗi lượt đi được một quãng ngắn.</li><li><b>POW.</b> Nộ tăng khi bắn trúng, khi bị đau và mỗi lượt. Đầy 100% thì bật POW để tung tuyệt chiêu.</li><li><b>Đào hố.</b> Bắn thủng đất dưới chân, đối thủ rơi khỏi bản đồ là thua ngay. Trong Phiêu lưu, bạn rơi thì mây đưa lên và mất 1/4 máu.</li><li><b>Cột trời.</b> Thỉnh thoảng giữa bản đồ có một cột đứng ba lượt. Lốc xoáy hất đạn lên cao, bay xa hơn. Cột nắng làm đạn bay qua đau gấp rưỡi. Nổ trong cột sét thì sét đánh thêm kẻ đứng gần. Vệt ngắm và máy đều tính theo cột.</li><li><b>Thùng tiếp tế.</b> Cứ 4 lượt có một thùng rơi xuống. Đi chạm vào hoặc bắn trúng để hồi 300 máu, đầy nộ, có khiên, hay phát sau đau gấp rưỡi.</li></ol><div class="hang"><button class="phu" type="button">Tập chơi từng bước ở trận sau</button></div>`; h.querySelector("button").onclick = () => { tapLai(); dongBang(); bao("Đã bật. Vào trận với máy là có chỉ dẫn."); }; });
  function veToi() { const b = $("toi"); b.replaceChildren(PMVe.oHinh("nv", hs.nv, 78), PMVe.oHinh("dan", hs.vk, 46), PMVe.oHinh("ban", hs.ban, 46)); b.insertAdjacentHTML("beforeend", `<span><b>${an(D.SUNG[hs.vk].ten)}</b>${an(D.BAN[hs.ban].ten)}<em>Bấm để đổi trang bị</em></span>`); }
  $("toi").onclick = () => moTrangBi("nv"); $("nut-dau").onclick = moDau; $("nut-phieu").onclick = moPhieu; $("nut-sinh").onclick = moSinh;

  // ---------- Chơi cùng bạn ----------
  // Chủ phòng tính mọi phát bắn rồi gửi kịch bản; khách chỉ gửi góc, lực, đồ dùng. Mỗi lượt có số thứ tự (s.lan) nên tin lỡ thì xin lại được cả ván.
  const cp = { che: "dau", map: "", so: 2, may: "vua", chang: 0, dong: 0, muc: 1 }; let pheToi = 0, caiPhong = null, xinLuc = 0;
  const chuPhong = () => [...phong.nguoi].find(([, x]) => x.cp)?.[0] ?? 0;
  const phong = NhapVai.phong({
    g: "phao-may", tenGame: "Pháo Mây", toiDa: 8,
    toi: () => { const v = minh && V.get(minh.id), r = { x: v ? Math.round(v.x) : 0, z: v ? Math.round(v.yd) : 0, h: v?.huong || 1, g: Math.round(goc), vg: demo ? "sanh" : "tran", nv: hs.nv, vk: hs.vk, ban: hs.ban, kn: hs.kn, dc: hs.dc, phe: pheToi }; if (phong.net?.host) { r.cp = cp; r.lan = !demo && s ? s.lan : 0; r.het = s?.win !== null; } return r; },
    moi(id, x) { if (x.cp && !phong.net?.host) { caiPhong = x.cp; treLan = Number(x.lan) || 0; if (treLan && !x.het && demo && !$("nv-bang").open && performance.now() - xinLuc > 3000) { xinLuc = performance.now(); phong.gui(id, { k: "xin" }); } } if (!demo && s && !kich) { const q = PM.nguoiDi(s), v = q && V.get(q.id); if (q && q.chu === id && v && q !== minh) { if (Math.abs(x.x - v.x) > 1) v.pose = "di"; else v.pose = "dung"; v.x = x.x; v.yd = x.z; v.huong = x.h < 0 ? -1 : 1; v.goc = x.g; } } veSanh(); },
    di(id) { if (s && !demo) { if (khach && caiPhong && !phong.nguoi.size) return; const q = s.ng.find((o_) => o_.chu === id); if (q && !khach) { q.chu = null; q.may = "kho"; if (s.luot === q.id && !kich) vaoLuot(); } } veSanh(); },
    rieng(tu, d) {
      if (phong.net.host) { if (d.k === "xin" && !demo && s) phong.gui(tu, { k: "bd", s }); if ((d.k === "ban" || d.k === "bo" || d.k === "dung") && !demo && s && d.lan === s.lan) { if (kich) tuXa = { tu, ...d }; else nhanBan(tu, d); } return; }
      if (d.k === "bd" && hopLe(d.s)) { khach = true; demo = false; guiHoi = 0; moVan(d.s); } if (d.k === "kb" && Array.isArray(d.kb) && hopLe(d.s) && !demo) { if (kich) hang.push(d); else nhanKich(d); }
    },
    chat(ten, chu) { bao(`${ten}: ${chu}`); const o_ = s?.ng.find((x) => x.ten === ten), v = o_ && V.get(o_.id); if (v && !demo) ve.bay(v.x, v.y - 100, chu.slice(0, 26), "khien"); Nhac.phat("bam"); },
    doi() { if (!phong.net) { caiPhong = null; treLan = 0; if (khach && !demo) { khach = false; dongBang(); chayDemo(); } else if (!demo && s) for (const o_ of s.ng) if (o_.chu && o_.chu !== "toi") { if (o_ === minh) o_.chu = "toi"; else { o_.chu = null; o_.may = "kho"; } } } veSanh(); },
  });
  const hopLe = (x) => x && Object.hasOwn(D.BAN_DO, x.map) && Array.isArray(x.ng) && Array.isArray(x.ho) && Array.isArray(x.thung) && x.thung.every((c) => c && Number.isFinite(c.x + c.y) && Object.hasOwn(D.THUNG, c.l)) && Number.isInteger(x.lan) && x.ng.every((o_) => Number.isFinite(o_.x + o_.y + o_.hp + o_.max + o_.R) && Object.hasOwn(D.SUNG, o_.vk) && (!o_.quai || Object.hasOwn(D.QUAI, o_.quai)) && (!o_.nv || D.NHAN_VAT.includes(o_.nv)) && (!o_.ban || Object.hasOwn(D.BAN, o_.ban)) && o_.nguoi && Array.isArray(o_.kn) && o_.kn.every((k) => D.KY_CHON.includes(k)) && Array.isArray(o_.dc) && o_.dc.every((k) => Object.hasOwn(D.DO, k)));
  function nhanKich(d) { if (d.s.lan <= s.lan) return; if (d.s.hat !== s.hat) { dat = PM.dungDat(d.s.map, d.s.hat); s.ho = []; } const cuHo = s.ho.length, lucCu = minh?.lucTruoc; if (d.s.lan > s.lan + 40 || d.s.ho.length < cuHo) return phong.gui(chuPhong(), { k: "xin" }); s = d.s; for (const [x, y, r] of s.ho.slice(cuHo)) PM.dao(dat, x, y, r); minh = s.ng.find((o_) => o_.chu === phong.net?.id) || null; if (minh) minh.lucTruoc = lucCu; daBan = 1; phat(d.kb); }
  function nhanBan(tu, d) { // chủ phòng: lệnh của khách. Đi lại từng bước theo luật nên khách không nhảy cóc được
    const o_ = PM.nguoiDi(s); if (!o_ || o_.chu !== tu || s.win !== null) return; if (d.k === "bo") return thucHien(PM.boLuot(s, dat)); const l = d.lenh; if (!l || typeof l !== "object") return;
    const dau = []; for (let k = 0; k < 200 && Number.isFinite(l.x) && Math.abs(l.x - o_.x) > 1 && PM.buocDi(dat, o_, Math.sign(l.x - o_.x)); k++) PM.nhat(s, o_, dau); const kb = (d.k === "dung" && PM.dungDo(s, dat, l.dung)) || (d.k === "dung" ? PM.boLuot(s, dat) : PM.ban(s, dat, l)); thucHien(kb && [...dau, ...kb]);
  }
  function batPhong(doi = {}) {
    Object.assign(cp, doi); const ds = [{ ...toiMoi(), chu: phong.net.id, phe: pheToi }, ...[...phong.nguoi].map(([id, x]) => ({ ten: x.ten, nv: D.NHAN_VAT.includes(x.nv) ? x.nv : D.NHAN_VAT[1], vk: x.vk, ban: x.ban, kn: x.kn, dc: x.dc, phe: x.phe ? 1 : 0, chu: id }))];
    if (cp.che === "phieu") { for (const x of ds) x.phe = 0; for (let i = 0; i < cp.dong; i++) ds.push(mayMoi(0, i, "kho")); return batDau({ che: "phieu", chang: cp.chang, muc: cp.muc, ds }); }
    if (cp.che === "sinh") { for (const x of ds) x.phe = 0; return batDau({ che: "sinh", map: "", ds }); }
    for (const p of [0, 1]) for (let i = ds.filter((x) => x.phe === p).length; i < cp.so; i++) ds.push(mayMoi(p, i, cp.may)); if (![0, 1].every((p) => ds.some((x) => x.phe === p))) return bao("Mỗi đội cần ít nhất một người"); batDau({ che: "dau", map: cp.map, ds });
  }
  let sanhCu = ""; function veSanh() {
    const n = phong.net, h = $("trong-phong"); $("tao").hidden = $("ma").parentElement.hidden = !!n; h.hidden = !n; if (!n) { h.innerHTML = sanhCu = ""; return; } $("nv-phong").textContent = n.host ? "Phòng đã mở. Gửi link mời, chọn kiểu chơi rồi bấm Bắt đầu." : "Đã vào phòng. Chọn đội rồi chờ chủ phòng bắt đầu.";
    const ch = n.host ? cp : caiPhong || cp, ds = [[n.id, { ten: $("ten-toi").value.trim() || "Bạn", phe: pheToi, nv: hs.nv }], ...phong.nguoi], ma = JSON.stringify([n.ma, ch, ds.map(([i, x]) => [i, x.ten, x.phe, x.nv])]); if (ma === sanhCu) return; sanhCu = ma;
    const phieu = ch.che !== "dau", cot = (p) => `<ul class="p${p}">${ds.filter(([, x]) => phieu || (x.phe ? 1 : 0) === p).map(([, x]) => `<li>${an(x.ten)}</li>`).join("") || "<li><i>Trống</i></li>"}</ul>`; h.innerHTML = `<div class="hang s-moi"><span>Mã phòng <b>${an(n.ma)}</b> · ${phong.dong}/8 người</span></div><div class="doi-hinh">${cot(0)}${phieu ? "" : cot(1)}</div><div class="chon"></div>`; phong.moi(h.querySelector(".s-moi")); const roi = document.createElement("button"); roi.type = "button"; roi.className = "phu"; roi.textContent = "Rời phòng"; roi.onclick = () => phong.ra("Bạn đã rời phòng."); h.querySelector(".s-moi").append(roi); const c = h.querySelector(".chon"), d = (k) => (v) => { cp[k] = v; veSanh(); };
    if (!phieu) { const b = document.createElement("button"); b.type = "button"; b.className = "phu"; b.textContent = "Đổi đội"; b.onclick = () => { pheToi = 1 - pheToi; veSanh(); }; c.append(b); }
    if (!n.host) { const p = document.createElement("p"); p.textContent = ch.che === "sinh" ? "Sinh tồn: cùng trụ càng nhiều đợt càng tốt" : phieu ? `Cùng đánh trùm: ${D.CHANG[ch.chang | 0]?.ten || ""}` : `Chia hai đội, bản đồ ${D.BAN_DO[ch.map]?.ten || "ngẫu nhiên"}`; c.append(p); return; }
    c.append(nhomNut("Kiểu chơi", [["dau", "Hai đội bắn nhau"], ["phieu", "Cùng đánh trùm"], ["sinh", "Sinh tồn"]], cp.che, d("che"))); if (cp.che === "phieu") c.append(nhomNut("Chặng", D.CHANG.map((x, i) => [i, `${i + 1}. ${x.ten}`]), cp.chang, d("chang")), nhomNut("Thêm máy đi cùng", [0, 1, 2, 3].map((x) => [x, String(x)]), cp.dong, d("dong")), nhomNut("Độ khó", KHO_PL, cp.muc, d("muc"))); else if (!phieu) c.append(nhomNut("Mỗi đội (thiếu thì máy vào)", [1, 2, 3, 4].map((x) => [x, String(x)]), cp.so, d("so")), nhomNut("Máy", MUC, cp.may, d("may")), nhomNut("Bản đồ", DS_MAP, cp.map, d("map")));
    const b = document.createElement("button"); b.type = "button"; b.className = "chinh to"; b.textContent = "Bắt đầu"; b.onclick = () => batPhong(); c.append(b);
  }
  $("tao").onclick = () => { Nhac.mo(); phong.vao(""); }; $("vao-phong").onclick = () => { const m = $("ma").value.trim(); Nhac.mo(); if (/^\d{6}$/.test(m)) phong.vao(m); else $("nv-phong").textContent = "Mã phòng gồm 6 chữ số."; };
  $("choi-mang").querySelector(".s-dong").onclick = () => $("choi-mang").close(); $("mo-mang").onclick = () => $("choi-mang").showModal();
  Phong.sanSang();
  const tapLai = TapChoi.tao({ ten: "phao-may", dang: () => luotToi() && !phong.net && !$("nv-bang").open, buoc: [
    { cham: "Đặt ngón tay lên nhân vật, kéo ngược hướng muốn bắn rồi thả. Kéo càng dài bay càng xa.", chuot: "Nhấn chuột vào nhân vật, kéo ngược hướng muốn bắn rồi thả. Kéo càng dài bay càng xa.", moc: () => daNem, xong: (m) => daNem > m, chi: () => ve.raMan(minh.x, minh.y - 30) },
    { cham: "Mỗi người có một thanh hành động. Thanh đầy là tới lượt. Kỹ năng càng tốn điểm thì thanh của bạn đầy lại càng lâu.", ...TapChoi.doc(8), chi: () => $("hang-luot") },
    { cham: "Đây là gió. Gió thổi về bên nào thì đạn bị đẩy về bên đó, số càng lớn càng mạnh.", ...TapChoi.doc(6), chi: () => $("gio-so") },
    { cham: "Vệt đỏ là đường đạn vừa rồi. Bắn hụt thì so với vệt đó: gần quá thì kéo dài hơn, xa quá thì kéo ngắn lại.", ...TapChoi.doc(7) },
    { cham: "Chọn một kỹ năng cho phát này, rồi kéo bắn như thường. Số nhỏ ở góc là điểm hành động phải tốn.", xong: () => kn !== "thuong", chi: () => $("ky") },
    { cham: "Hàng trên là đạo cụ: bấm một lần để xem, bấm lần nữa để dùng. Nút Bỏ lượt chỉ tốn 2 điểm.", ...TapChoi.doc(8), chi: () => $("dc") },
    { cham: "Thùng rơi từ trời là quà: đi chạm vào, hoặc bắn trúng là được.", ...TapChoi.doc(6) },
  ] });

  // Thách bạn ở Sinh tồn chơi một mình: cùng số máy đi cùng, ai qua nhiều đợt hơn thì thắng.
  const thach = Thach.tao({ game: "phao-may", ten: "Sinh tồn Pháo Mây", chu: (k) => `qua ${k.h} đợt`, cach: { doc: () => ({ dong: cauHinh.ds.length - 1 }), hop: (d) => [0, 1, 2, 3].includes(d.dong), moTa: (d) => (d.dong ? `Sinh tồn cùng ${d.dong} máy` : "Sinh tồn một mình"), dat: (d) => { hs.dong = d.dong; luu(); batSinh(); } } });
  window.phaoMay = { get s() { return s; }, get minh() { return minh; }, get kich() { return kich; }, get demo() { return demo; }, get khach() { return khach; }, get dat() { return dat; }, get thung() { return thung; }, phong, hs, cp, batDau, batPhong, dauMay, phieuLuu, luotToi, banNgay, datGoc, ve, get V() { return V; } }; // cho script thử
  veToi(); chayDemo(); requestAnimationFrame(khung);
})();
