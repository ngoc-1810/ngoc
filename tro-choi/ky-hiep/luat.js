// Bắc Nam Truyền Kỳ: luật đánh. Mỗi lệnh tính xong cả lượt rồi trả về danh sách sự kiện { k, ... } để màn đấu diễn lại; phòng cùng bạn gửi chính danh sách đó.
((goc) => {
  const D = goc.KHD || require("./du-lieu.js"), { CHIEU, PHAI, O, BO, TT } = D, co = Object.hasOwn;
  const kep = (v, a, b) => Math.max(a, Math.min(b, v)), nguyen = (v, a, b, m = a) => (Number.isFinite(+v) ? kep(Math.floor(+v), a, b) : m);
  const LEN = (c) => 1 + 0.06 * (c - 1), canXp = (c) => Math.round(30 * (c - 1) ** 2), O_BO = Object.keys(O).filter((o) => o !== "pet" && o !== "thu");
  const diemMon = (m) => (m ? ((1 + m.p) / 6) * (0.45 + (0.55 * m.c) / D.CUONG) : 0); // 0,075 món trắng +0 tới 1 món Vô song +16
  const sucDo = (d) => Object.keys(O).reduce((t, o) => t + diemMon(d[o]), 0) / 18;

  // ---------- Đọc dữ liệu lạ (bản lưu, bạn trong phòng) ----------
  function chuanDo(d) {
    const ra = {}; for (const o in O) { const m = d?.[o], kho = o === "pet" ? D.PET : o === "thu" ? D.THU : BO, dau = Object.keys(kho)[0]; ra[o] = { b: co(kho, m?.b) ? m.b : dau, p: nguyen(m?.p, 0, 5), c: nguyen(m?.c, 0, D.CUONG) }; } return ra;
  }
  function chuanNguoi(n) {
    const p = co(PHAI, n?.p) ? n.p : "kiem", ch = [...new Set((Array.isArray(n?.ch) ? n.ch : []).filter((k) => co(CHIEU, k) && CHIEU[k].p && !k.endsWith("X")))].slice(0, 5);
    for (const k of PHAI[p].ch) if (ch.length < 5 && !ch.includes(k)) ch.push(k); return { ten: String(n?.ten || PHAI[p].ten).slice(0, 14), p, nv: D.NV.includes(n?.nv) ? n.nv : PHAI[p].nv, ch };
  }

  // ---------- Chỉ số ----------
  function congDo(d, them = [], tp = "tudo") { // cộng 18 món, thưởng bộ, phước lành và trận pháp
    const t = { mau: 0, cong: 0, thu: 0, nhanh: 0, nl: 0, chi: 0, ne: 0, hut: 0, phan: 0, chiHe: 0, hoisinh: 0, khang: 0, xuyen: 0, hoiHe: 0, hoiLuot: 0, noHe: 0, set: 0 }, dem = {}, gop = (x, k = 1) => { for (const i in x) t[i] += x[i] * k; };
    if (d) { for (const o in O) gop(O[o][1], diemMon(d[o])); for (const o of O_BO) dem[d[o].b] = (dem[d[o].b] || 0) + 1; for (const b in dem) { if (dem[b] >= 6) gop(BO[b].b1[1]); if (dem[b] >= 12) gop(BO[b].b2[1]); } }
    for (const x of them) gop(x); t.dem = dem; t.tp = D.TRAN[tp]; return t;
  }
  const PHU = ["hut", "phan", "chiHe", "hoisinh", "khang", "xuyen", "hoiHe", "hoiLuot", "noHe", "set"];
  function taoNguoi(n, c, t, them = {}) {
    const P = PHAI[n.p], [mau, cong, thu, nhanh, chi, ne] = P.cs, f = LEN(c), u = { ten: n.ten, p: n.p, nv: n.nv, hanh: P.hanh, hang: P.hang, c, ch: [...n.ch], x: P.x, max: Math.round(mau * f * (1 + t.mau)), cong: cong * f * (1 + t.cong), thu: thu * f * (1 + t.thu), nhanh: nhanh * (1 + t.nhanh), chi: chi + t.chi, ne: Math.min(45, ne + t.ne), nlMax: Math.round(100 * (1 + t.nl)), hoiNl: 17 * (1 + t.nl * 0.6), no: 30, ...them };
    for (const k of PHU) if (t[k]) u[k] = t[k];
    const h = t.tp?.[3 + P.hang]; for (const k in h) if (k === "mau") u.max = Math.round(u.max * (1 + h[k])); else if (k === "cong" || k === "thu" || k === "nhanh") u[k] *= 1 + h[k]; else u[k] = (u[k] || 0) + h[k]; return u;
  }
  function taoQuai(q, c, g, manh = 1, dau = 1) { // g: sức trang bị 0..1 tương đương người chơi
    const o = D.QUAI[q], f = LEN(c); return { ten: o.ten, q, hanh: o.hanh, hang: o.mau > 5 ? 0 : o.ch.some((k) => /phap|nhotdoc|tru|laser|hoiQuai/.test(k)) ? 1 : 0, c, ch: [...o.ch], trum: o.mau > 5 ? 1 : 0, max: Math.round(520 * f * (1 + 2.9 * g) * o.mau * manh), cong: 108 * f * (1 + 3 * g) * o.cong * dau, thu: 62 * f * (1 + 2.9 * g) * o.thu, nhanh: o.nhanh * (1 + 0.3 * g), chi: 6 + 14 * g, ne: 3 + 5 * g, nlMax: 100, hoiNl: 100, no: 0 };
  }

  // ---------- Ván ----------
  // phe0, phe1: danh sách đơn vị. dot: các đợt quái tới sau. han: hết số lượt này thì xử theo máu còn lại.
  function vanMoi({ phe0, phe1, dot = [], han = 300, kieu = "quai", nen = "co", ten = "" }) {
    const s = { u: [], lan: 0, luot: -1, win: null, dot: 0, cacDot: dot, soDot: dot.length + 1, han, kieu, nen, ten, kho: 1 };
    for (const [p, ds] of [phe0, phe1].entries()) for (const x of ds) them(s, x, p); return s;
  }
  function them(s, x, phe) {
    const cho = s.u.filter((u) => u.phe === phe && u.hp > 0).map((u) => u.o), u = { ...x, id: s.u.length, phe, hp: x.hp ?? x.max, nl: x.nlMax, khien: 0, tt: {}, nghi: {}, cho: 10000 / x.nhanh * (0.85 + ((s.u.length * 7) % 5) * 0.06) };
    // Ô đứng 0..2 hàng trước, 3..5 hàng sau; hàng mình đầy thì sang hàng kia.
    const uuTien = u.hang ? [4, 3, 5, 1, 0, 2] : [1, 0, 2, 4, 3, 5]; u.o = uuTien.find((o) => !cho.includes(o)) ?? 0; u.hang = u.o > 2 ? 1 : 0; s.u.push(u); return u;
  }
  const song = (s, phe) => s.u.filter((u) => u.hp > 0 && (phe === undefined || u.phe === phe)), nguoiDi = (s) => s.u[s.luot] || null;
  // Thứ tự các lượt sắp tới, để vẽ hàng chờ.
  function thuTu(s, n = 8) { const h = song(s).map((u) => ({ id: u.id, cho: u.id === s.luot ? -1 : u.cho, b: buoc(u) })), ra = []; while (ra.length < n && h.length) { const a = h.reduce((x, y) => (y.cho < x.cho ? y : x)); ra.push(a.id); a.cho = Math.max(0, a.cho) + a.b; } return ra; }
  const buoc = (u) => 10000 / (u.nhanh * (u.tt.nhanh ? 1.35 : 1) * (u.tt.cham ? 0.68 : 1));

  function noThem(u, v) { u.no = Math.min(100, u.no + v * (1 + (u.noHe || 0))); }
  function hoi(u, v, kb, he = 0) { if (u.hp <= 0) return; v = Math.min(u.max - u.hp, Math.round(v * (1 + he))); if (v <= 0) return; u.hp += v; kb.push({ k: "hoi", i: u.id, v, hp: u.hp }); }
  function tru(s, tu, x, v, kb, e = {}) { // trừ máu thật, tính khiên, hồi sinh, chết
    if (x.hp <= 0) return 0; v = Math.max(1, Math.round(v)); let do_ = 0; if (x.khien > 0) { do_ = Math.min(x.khien, v); x.khien -= do_; v -= do_; } const that = Math.min(v, x.hp); x.hp -= that; noThem(x, (that / x.max) * 70); if (tu && tu.phe !== x.phe) tu.diem = (tu.diem || 0) + that + do_;
    kb.push({ k: "mat", i: x.id, v, hp: x.hp, khien: x.khien, do: do_, ...e }); if (x.hp > 0) return that;
    if (x.hoisinh) { x.hp = Math.round(x.max * x.hoisinh); x.hoisinh = 0; x.tt = {}; kb.push({ k: "song", i: x.id, hp: x.hp, bo: 1 }); return that; }
    x.tt = {}; x.khien = 0; x.no = 0; kb.push({ k: "chet", i: x.id }); return that;
  }
  const khac = (a, b) => (D.KHAC[a] === b ? 1.3 : D.KHAC[b] === a ? 0.8 : 1);
  const giaTri = (u, x, he, xuyen = 0) => { const c = u.cong * (u.tt.cong ? 1.35 : 1) * (u.tt.yeu ? 0.7 : 1), t = x.thu * (x.tt.thu ? 1.45 : 1) * (x.tt.phagiap ? 0.6 : 1) * (1 - Math.min(0.9, xuyen + (u.xuyen || 0))); return ((he * c * c) / (c + t)) * khac(u.hanh, x.hanh); };
  const oChi = (u, hq) => kep(u.chi + (hq.chi || 0), 0, 95) / 100, oNe = (u, x) => (x.tt.choang || x.tt.bang ? 0 : kep(x.ne + (x.tt.ne ? 40 : 0), 0, 70) / 100);
  function danh(s, u, x, he, hq, kb, rn, e) {
    if (x.hp <= 0 || u.hp <= 0) return 0; if (rn() < oNe(u, x)) { kb.push({ k: "ne", i: x.id, ...e }); return 0; }
    let v = giaTri(u, x, he, hq.xuyen) * (0.94 + rn() * 0.12), chi = 0; if (rn() < oChi(u, hq)) { v *= 1.6 + (u.chiHe || 0); chi = 1; } if (hq.ket && x.hp < x.max * 0.35) v *= 1 + hq.ket;
    const that = tru(s, u, x, v, kb, { chi, he: khac(u.hanh, x.hanh), ...e }), hut = (hq.hut || 0) + (u.hut || 0); if (hut && that) hoi(u, that * hut, kb);
    const p = (x.phan || 0) + (x.tt.phan ? 0.3 : 0); if (p && that && x.hp > 0) tru(s, x, u, Math.min(that * p, u.max * 0.12), kb, { phan: 1 }); return that;
  }
  function dat(s, x, t, n, kb) { // gắn trạng thái
    if (x.hp <= 0) return; if (TT[t].ket) { if (x.mien > 0) return kb.push({ k: "mien", i: x.id }); x.mien = 3; } x.tt[t] = Math.max(x.tt[t] || 0, n); x.vua = [...(x.vua || []), t]; kb.push({ k: "tt", i: x.id, t, n: x.tt[t] });
  }
  const trung = (x, pt, t) => (pt / 100) * (TT[t].ket && x.trum ? 0.4 : 1) * (1 - (x.khang || 0) / 100);

  // ---------- Lệnh ----------
  const dungDuoc = (u, k) => k === "thuong" || (k === "dan" ? !!u.p && !u.nghi.dan : k === u.x ? u.no >= 100 && !u.tt.cam : u.ch.includes(k) && !u.nghi[k] && !u.tt.cam && u.nl >= CHIEU[k].nl);
  const nham = (s, u, k) => { // những người có thể chọn làm mục tiêu
    const C = CHIEU[k]; if (C.muc === "minh" || C.muc === "caTa") return [u]; if (C.muc === "ta") return s.u.filter((x) => x.phe === u.phe && (x.hp > 0 || (C.hq.song && !x.hoiroi)));
    const d = song(s, 1 - u.phe), n = u.tt.khieu && s.u[u.ai]?.hp > 0 && C.muc !== "het" && C.muc !== "ngau" ? [s.u[u.ai]] : null; return n || d;
  };
  function ra(s, lenh, rn = Math.random) {
    const u = nguoiDi(s), kb = []; if (!u || s.win !== null) return kb;
    const k = typeof lenh?.ch === "string" && co(CHIEU, lenh.ch) && dungDuoc(u, lenh.ch) ? lenh.ch : "thuong", C = CHIEU[k], hq = C.hq, chon = nham(s, u, k); let m = chon.find((x) => x.id === lenh?.m) || [...chon].sort((a, b) => a.hp - b.hp)[0]; if (!m) return tiep(s, kb, rn);
    if (k === u.x) u.no = 0; else { u.nl -= C.nl; if (C.cho) u.nghi[k] = C.cho + 1; noThem(u, 14); } if (hq.no) noThem(u, hq.no);
    const dich = C.muc === "hang" ? song(s, m.phe).filter((x) => x.hang === m.hang) : C.muc === "het" ? song(s, 1 - u.phe) : C.muc === "caTa" ? s.u.filter((x) => x.phe === u.phe && (x.hp > 0 || hq.song)) : C.muc === "ngau" ? [] : [m];
    const chieu = { k: "chieu", i: u.id, ch: k, ds: dich.map((x) => x.id), no: u.no, nl: u.nl }; kb.push(chieu); if (hq.hy) { const v = Math.min(u.hp - 1, Math.round(u.max * hq.hy)); if (v > 0) { u.hp -= v; kb.push({ k: "mat", i: u.id, v, hp: u.hp, khien: u.khien, do: 0, phan: 1 }); } }
    const trungDs = new Set();
    if (C.he) for (let l = 0; l < C.lan; l++) { const ds = C.muc === "ngau" ? [song(s, 1 - u.phe)].map((d) => d[Math.floor(rn() * d.length)]).filter(Boolean) : dich; for (const x of ds) { if (C.muc === "ngau") chieu.ds.push(x.id); if (danh(s, u, x, C.he, hq, kb, rn, { l })) trungDs.add(x); } }
    if (!C.he) for (const x of dich) { if (x.hp <= 0) { if (hq.song) { x.hp = Math.round(x.max * hq.song); x.tt = {}; x.no = 0; x.cho = buoc(x); kb.push({ k: "song", i: x.id, hp: x.hp }); } continue; } if (hq.giai) for (const t in x.tt) if (TT[t].xau) { delete x.tt[t]; kb.push({ k: "het", i: x.id, t }); } if (hq.hoi) hoi(x, x.max * hq.hoi, kb, u.hoiHe); else if (hq.song) hoi(x, x.max * 0.35, kb, u.hoiHe); }
    for (const [t, pt, n] of hq.tt || []) for (const x of trungDs) if (x.hp > 0 && rn() < trung(x, pt, t)) { if (t === "khieu") x.ai = u.id; dat(s, x, t, n, kb); }
    const ta = C.muc === "caTa" ? song(s, u.phe) : [u]; for (const [t, n] of hq.minh || []) for (const x of ta) dat(s, x, t, n, kb);
    const kh = (x, h) => { x.khien = Math.max(x.khien, Math.round(u.max * h)); kb.push({ k: "khien", i: x.id, v: x.khien }); }; if (hq.khien) for (const x of ta) kh(x, hq.khien); if (hq.khienCa) for (const x of song(s, u.phe)) kh(x, hq.khienCa); if (hq.hoiMinh) hoi(u, u.max * hq.hoiMinh, kb, u.hoiHe);
    if (hq.goi) for (let j = 0; j < hq.goi && song(s, u.phe).length < 6; j++) { const l = s.linh?.[j % s.linh.length]; if (l) { const x = them(s, { ...l, hp: undefined }, u.phe); x.cho += 2000; kb.push({ k: "goi", u: { ...x } }); } }
    if (u.set && C.he && rn() < u.set) { const d = song(s, 1 - u.phe); if (d.length) { const x = d[Math.floor(rn() * d.length)]; kb.push({ k: "set", i: u.id, d: x.id }); tru(s, u, x, giaTri(u, x, 0.7), kb); } }
    return tiep(s, kb, rn);
  }
  // Hết lượt người đang đi: trừ thời hạn trạng thái, xét thắng thua, tìm người kế và xử việc đầu lượt.
  function tiep(s, kb = [], rn = Math.random) {
    let u = nguoiDi(s);
    for (let v = 0; v < 200; v++) {
      if (u) { if (u.hp > 0) for (const t in u.tt) if (!u.vua?.includes(t) && --u.tt[t] <= 0) { delete u.tt[t]; kb.push({ k: "het", i: u.id, t }); } } for (const x of s.u) x.vua = []; if (u) { u.cho = buoc(u); if (u.mien > 0) u.mien--; }
      if (xetHet(s, kb)) return kb;
      u = song(s).reduce((a, b) => (b.cho < a.cho ? b : a)); const t = u.cho; for (const x of song(s)) x.cho = Math.max(0, x.cho - t); s.luot = u.id; s.lan++;
      for (const k in u.nghi) if (--u.nghi[k] <= 0) delete u.nghi[k]; u.nl = Math.min(u.nlMax, Math.round(u.nl + u.hoiNl)); const c = u.trum ? 0.018 : 0.06;
      if (u.tt.doc) tru(s, null, u, u.max * c, kb, { tt: "doc" }); if (u.hp > 0 && u.tt.chay) tru(s, null, u, u.max * c, kb, { tt: "chay" }); if (u.hp <= 0) continue;
      if (u.tt.hoidan) hoi(u, u.max * 0.08, kb); if (u.hoiLuot) hoi(u, u.max * u.hoiLuot, kb, u.hoiHe);
      if (u.tt.choang || u.tt.bang) { kb.push({ k: "ket", i: u.id, t: u.tt.choang ? "choang" : "bang" }); continue; }
      if (u.pet && rn() < 0.35) { petLam(s, u, kb, rn); if (xetHet(s, kb)) return kb; if (u.hp <= 0) continue; }
      kb.push({ k: "luot", i: u.id, nl: u.nl, no: u.no }); return kb;
    }
    s.win = 1; return kb;
  }
  function petLam(s, u, kb, rn) {
    const [, , , viec, h] = D.PET[u.pet]; if (viec === "danh") { const d = song(s, 1 - u.phe), x = d[Math.floor(rn() * d.length)]; if (!x) return; kb.push({ k: "pet", i: u.id, d: x.id, h }); tru(s, u, x, giaTri(u, x, 0.75), kb); return; }
    const y = song(s, u.phe).reduce((a, b) => (b.hp / b.max < a.hp / a.max ? b : a)); kb.push({ k: "pet", i: u.id, d: y.id, h }); if (viec === "hoi") hoi(y, y.max * 0.12, kb); else if (viec === "khien") { y.khien = Math.max(y.khien, Math.round(y.max * 0.12)); kb.push({ k: "khien", i: y.id, v: y.khien }); } else for (const x of song(s, u.phe)) { noThem(x, 15); kb.push({ k: "no", i: x.id, no: x.no }); }
  }
  function xetHet(s, kb) {
    if (s.win !== null) return true; const a = song(s, 0).length, b = song(s, 1).length;
    if (!a) s.win = 1; else if (!b) { if (!s.cacDot.length) s.win = 0; else { const d = s.cacDot.shift(); s.dot++; kb.push({ k: "dot", v: s.dot }); for (const x of song(s, 0)) { hoi(x, x.max * 0.25, kb); x.tt = Object.fromEntries(Object.entries(x.tt).filter(([t]) => !TT[t].xau)); } for (const x of d) kb.push({ k: "goi", u: { ...them(s, x, 1) }, dot: 1 }); if (d[0].trum) s.linh = d.slice(1); } }
    if (s.win === null && s.lan >= s.han) { const m = (p) => song(s, p).reduce((t, x) => t + x.hp / x.max, 0) / s.u.filter((x) => x.phe === p).length; s.win = s.kieu === "ngay" || (s.kieu === "pvp" && m(0) >= m(1)) ? 0 : 1; }
    if (s.win === null) return false; s.luot = -1; kb.push({ k: "xong", win: s.win }); return true;
  }

  // ---------- Máy ----------
  // gioi 0..1: càng cao càng ít chọn bừa.
  function mayNghi(s, rn = Math.random, gioi = 1) {
    const u = nguoiDi(s); if (!u) return null; let nhat = null, diem = -Infinity; const dich = song(s, 1 - u.phe), ta = song(s, u.phe), tb = dich.reduce((t, x) => t + x.max, 0) / (dich.length || 1);
    for (const k of new Set([...u.ch, u.x, "dan", "thuong"].filter(Boolean))) {
      if (!dungDuoc(u, k)) continue; const C = CHIEU[k], hq = C.hq;
      for (const m of nham(s, u, k)) {
        const ds = C.muc === "hang" ? dich.filter((x) => x.hang === m.hang) : C.muc === "het" || C.muc === "ngau" ? dich : C.muc === "caTa" ? ta : [m]; let v = 0;
        if (C.he) for (const x of ds) {
          const n = C.muc === "ngau" ? C.lan / dich.length : C.lan, dm = giaTri(u, x, C.he, hq.xuyen) * n * (1 + oChi(u, hq) * 0.6) * (1 - oNe(u, x)) * (hq.ket && x.hp < x.max * 0.35 ? 1 + hq.ket : 1), con = x.hp + x.khien;
          v += Math.min(dm, con) + (dm >= con ? Math.min(tb, x.max) * 0.35 + x.cong * 0.6 : (1 - con / x.max) * dm * 0.25);
          for (const [t, pt, n2] of hq.tt || []) { const p = trung(x, pt, t); if (x.tt[t] || (TT[t].ket && x.mien > 0)) continue; v += p * n2 * ({ choang: 1.1, bang: 1.1, doc: 0, chay: 0, cham: 0.35, cam: x.p ? 0.5 : 0.3, phagiap: 0.4, yeu: 0.35, khieu: ta.some((y) => y.hp < y.max * 0.5 && y !== u) && u.hp > u.max * 0.4 ? 0.6 : 0.12 }[t] || 0) * x.cong * 0.55; if (t === "doc" || t === "chay") v += p * n2 * Math.min(x.hp, x.max * (x.trum ? 0.018 : 0.06)); }
        }
        const giup = C.muc === "caTa" ? ta : C.muc === "minh" ? [u] : C.muc === "ta" ? [m] : [];
        if (hq.hoi || hq.song) for (const x of C.muc === "ta" ? [m] : s.u.filter((y) => y.phe === u.phe)) { if (x.hp <= 0) { if (hq.song) v += x.max * 0.9; continue; } const thieu = x.max - x.hp, h = x.max * (hq.hoi || 0.35) * (1 + (u.hoiHe || 0)); v += Math.min(thieu, h) * (x.hp < x.max * 0.35 ? 1.5 : x.hp < x.max * 0.6 ? 0.85 : 0.35); }
        if (hq.khien) for (const x of C.he ? [u] : giup) v += Math.max(0, u.max * hq.khien - x.khien) * (x.hp < x.max * 0.7 ? 0.7 : 0.4);
        if (hq.giai) for (const x of ta) for (const t in x.tt) if (TT[t].xau) v += x.cong * 0.45; for (const [t, n] of hq.minh || []) for (const x of giup) if (!x.tt[t]) v += x.cong * n * ({ cong: 0.3, nhanh: 0.26, thu: 0.16, ne: 0.2, phan: 0.12, hoidan: x.hp < x.max * 0.75 ? 0.25 : 0.02 }[t] || 0);
        if (hq.goi && s.linh?.length) v += ta.length < 4 ? u.cong * 2.2 : 0; if (hq.hy) v -= u.hp < u.max * 0.3 ? 1e9 : u.max * hq.hy * 0.5; v -= C.nl * u.cong * 0.004; if (k === u.x) v *= 1.15;
        v *= 1 + (rn() - 0.5) * (1.1 - gioi); if (v > diem) { diem = v; nhat = { ch: k, m: m.id }; }
      }
    }
    return nhat || { ch: "thuong", m: dich[0]?.id };
  }

  // ---------- Dựng trận ----------
  const gCap = (c) => 0.05 + (0.5 * c) / 100; // sức trang bị của quái theo cấp vùng
  // muc: 0 theo cấp phụ bản, 1 khó, 2 ác mộng: hai mức sau lên theo sức đội người chơi. dong: số người trong đội
  function doPhuBan(i, muc, c, suc, dong = 5) { const p = D.PHUBAN[i], cap = muc ? Math.max(p.cap, c) : p.cap, g = muc ? Math.max(gCap(p.cap), suc) * [0, 0.85, 1.02][muc] : gCap(cap), manh = [1.05, 1.35, 1.6][muc] * (0.35 + dong * 0.13), dau = [1.4, 1.75, 2.3][muc] * (0.6 + dong * 0.08); return p.dot.map((d) => d.map((q) => taoQuai(q, cap, g, manh, dau))); }
  function doThap(t, dong = 5) { const rn = ngau(t * 97 + 5), cap = Math.min(100, 5 + t * 3), g = Math.min(1, t / 34) * 0.95, manh = (0.35 + dong * 0.13) * (t > 32 ? 1.06 ** (t - 32) : 1), kho = Object.keys(D.QUAI), th = kho.filter((q) => D.QUAI[q].mau < 5), tr = kho.filter((q) => D.QUAI[q].mau > 5), n = 3 + (t % 3), a = Array.from({ length: t % 5 ? n : 2 }, () => th[Math.floor(rn() * th.length)]); if (t % 5 === 0) a.unshift(tr[(t / 5 - 1) % tr.length]); return a.map((q) => taoQuai(q, cap, g, manh, (0.6 + dong * 0.08) * (1 + t * 0.02))); }
  function doHam(t, c, suc, dong = 5) { const rn = ngau(Math.floor(Math.random() * 1e9)), kho = Object.keys(D.QUAI), th = kho.filter((q) => D.QUAI[q].mau < 5), tr = kho.filter((q) => D.QUAI[q].mau > 5), a = Array.from({ length: t % 4 ? 3 + (t > 6) : 1 }, () => th[Math.floor(rn() * th.length)]); if (t % 4 === 0) a.unshift(tr[Math.floor(rn() * tr.length)]); return a.map((q) => taoQuai(q, Math.max(5, c), suc * Math.min(1.1, 0.6 + t * 0.05), (0.35 + dong * 0.13) * (0.85 + t * 0.06), (0.6 + dong * 0.08) * (0.9 + t * 0.13))); }
  // Săn trùm ngày: ai cũng cấp 100, đồ Vô Song +16, nên cùng một ngày thì điểm so được với nhau. Hạ được trùm thì nó đứng dậy, mạnh hơn.
  const HAN_NGAY = 60, LAN_NGAY = 12;
  function trumNgay(ngay, dong = 5) {
    const tr = Object.keys(D.QUAI).filter((q) => D.QUAI[q].mau > 5), q = tr[ngay % tr.length], phuoc = D.PHUOC[(ngay * 5 + Math.floor(ngay / 10)) % D.PHUOC.length];
    return { q, phuoc, dot: Array.from({ length: LAN_NGAY }, (_, i) => [taoQuai(q, 100, 1, (9.5 / D.QUAI[q].mau) * 0.85 * 1.2 ** i * (0.35 + dong * 0.13), 2 * 1.25 ** i * (0.6 + dong * 0.08))]) };
  }
  const diemTrum = (s) => s.u.filter((u) => u.phe === 1 && u.trum).reduce((t, u) => t + u.max - u.hp, 0);
  const ngau = (h) => () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const xpTran = (s) => Math.round(s.u.filter((u) => u.phe === 1 && u.hp <= 0).reduce((t, u) => t + (u.trum ? 16 : 3) * (6 + u.c * 1.3), 0));
  function themXp(o, xp) { const cu = o.c; o.xp = Math.max(canXp(o.c), nguyen(o.xp, 0, 1e9)) + xp; while (o.c < 100 && o.xp >= canXp(o.c + 1)) o.c++; if (o.c >= 100) o.xp = canXp(100); return o.c - cu; }

  const PM = { LEN, canXp, diemMon, sucDo, chuanDo, chuanNguoi, congDo, taoNguoi, taoQuai, vanMoi, song, nguoiDi, thuTu, dungDuoc, nham, khac, giaTri, ra, tiep, mayNghi, gCap, doPhuBan, trumNgay, diemTrum, HAN_NGAY, doThap, doHam, ngau, xpTran, themXp };
  goc.KH = PM; if (typeof module !== "undefined") module.exports = PM;
})(typeof window === "undefined" ? globalThis : window);
