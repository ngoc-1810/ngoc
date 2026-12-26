// Bắc Nam Truyền Kỳ: luật đánh. Đánh theo hiệp: hai bên ra lệnh xong, hiep() tính cả hiệp rồi trả về danh sách sự kiện { k, ... } để màn đấu diễn lại; phòng cùng bạn gửi chính danh sách đó.
((goc) => {
  const D = goc.KHD || require("./du-lieu/tat-ca.js"),
    { CHIEU, PHAI, O, BO, TT } = D,
    co = Object.hasOwn;
  const kep = (v, a, b) => Math.max(a, Math.min(b, v)),
    nguyen = (v, a, b, m = a) => (Number.isFinite(+v) ? kep(Math.floor(+v), a, b) : m);
  const LEN = (c) => 1 + 0.06 * (c - 1),
    canXp = (c) => Math.round(30 * (c - 1) ** 2),
    O_BO = Object.keys(O).filter((o) => o !== "pet" && o !== "thu");
  const diemMon = (m) => (m ? ((1 + m.p) / 6) * (0.45 + (0.55 * m.c) / D.CUONG) : 0); // 0,075 món trắng +0 tới 1 món Vô song +16
  const sucDo = (d) => Object.keys(O).reduce((t, o) => t + diemMon(d[o]), 0) / 18;

  // ---------- Đọc dữ liệu lạ (bản lưu, bạn trong phòng) ----------
  const epDuoc = (k) => typeof k === "string" && (co(D.BI_DONG, k) || (co(CHIEU, k) && !!CHIEU[k].p));
  function chuanDo(d) {
    // n: hai viên ngọc, k: chiêu ép, pm: phù ma, l: ba dòng chỉ số tự chọn (null là theo bộ); thú cưng thì ch: chiêu đã học, tc: tư chất
    const ra = {};
    for (const o in O) {
      const m = d?.[o],
        kho = o === "pet" ? D.PET : o === "thu" ? D.THU : BO,
        dau = Object.keys(kho)[0];
      ra[o] = { b: co(kho, m?.b) ? m.b : dau, p: nguyen(m?.p, 0, 5), c: nguyen(m?.c, 0, D.CUONG) };
      if (o === "pet") {
        const ch = [...new Set(Array.isArray(m?.ch) ? m.ch : [])].filter((k) => D.HOC_THU.includes(k)).slice(0, 3);
        ra[o].ch = ch.length ? ch : [...D.CHIEU_THU[D.PET[ra[o].b][3]]];
        ra[o].tc = co(D.TU_CHAT, m?.tc) ? m.tc : "deu";
      } else if (o !== "thu") {
        ra[o].n = [0, 1].map((i) => (typeof m?.n?.[i] === "string" && co(D.NGOC, m.n[i]) ? m.n[i] : null));
        ra[o].pm = typeof m?.pm === "string" && co(D.PHU_MA, m.pm) ? m.pm : null;
        ra[o].l = Array.isArray(m?.l) && m.l.length === 3 && m.l.every((k) => typeof k === "string" && co(D.DONG, k)) ? [...m.l] : null;
        if (o === "thoitrang") {
          // y: dáng y phục, nh: màu nhuộm. Chỉ để ngắm, null là theo phái và theo bộ.
          ra[o].y = typeof m?.y === "string" && co(D.TRANG, m.y) ? m.y : null;
          ra[o].nh = typeof m?.nh === "string" && co(D.NHUOM, m.nh) ? m.nh : null;
        }
        if (D.O_EP.includes(o)) ra[o].k = epDuoc(m?.k) ? m.k : null;
      }
    }
    return ra;
  }
  // Ba dòng chỉ số có sẵn của một món: ô khác hay bộ khác thì dòng khác.
  const DONG_K = Object.keys(D.DONG),
    dongCua = (o, m) => m.l || [0, 3, 7].map((x) => DONG_K[(O_BO.indexOf(o) * 3 + Object.keys(BO).indexOf(m.b) * 4 + x) % DONG_K.length]);
  // Đồ của một đồng đội: cùng phẩm và cường hoá với đồ của bạn, còn bộ, ngọc, phù thì theo ý họ.
  function doBan(n, d) {
    const [, ng, pm] = D.DO_PHAI[n.p] || D.DO_CHUNG;
    return Object.fromEntries(
      Object.entries(d).map(([o, m]) => [
        o,
        o === "pet" || o === "thu"
          ? m
          : {
              ...m,
              b: n.bo,
              l: null,
              n: m.n.map((x) => x && ng),
              pm: m.pm && pm,
              ...(o === "thoitrang" ? { y: null, nh: null } : {}),
              ...(m.k && co(CHIEU, m.k) && !n.ch.includes(m.k) ? { k: "cuongthan" } : {}),
            },
      ]),
    );
  }
  function chuanNguoi(n) {
    const p = co(PHAI, n?.p) ? n.p : "kiem",
      ch = [...new Set((Array.isArray(n?.ch) ? n.ch : []).filter((k) => co(CHIEU, k) && CHIEU[k].p && !k.endsWith("X")))].slice(0, 5);
    for (const k of PHAI[p].ch) if (ch.length < 5 && !ch.includes(k)) ch.push(k);
    const ra = {
      ten: String(n?.ten || PHAI[p].ten).slice(0, 14),
      p,
      nv: D.NV.includes(n?.nv) ? n.nv : PHAI[p].nv,
      ch,
      bo: typeof n?.bo === "string" && co(BO, n.bo) ? n.bo : (D.DO_PHAI[p] || D.DO_CHUNG)[0],
    }; // tn: điểm tiềm năng, kn: cấp chiêu, td: chiêu tự động đầu trận. Không có thì chia theo phái.
    if (Array.isArray(n?.tn)) ra.tn = TN.map((_, i) => nguyen(n.tn[i], 0, 400));
    if (n?.kn && typeof n.kn === "object")
      ra.kn = Object.fromEntries(
        Object.keys(n.kn)
          .filter((k) => co(BI_DONG, k) || (co(CHIEU, k) && CHIEU[k].p))
          .map((k) => [k, nguyen(n.kn[k], 0, CAP_KN)]),
      );
    if (Array.isArray(n?.td)) ra.td = [0, 1, 2].map((i) => (tuDong(n.td[i]) ? n.td[i] : null));
    return ra;
  }
  // ---------- Tiềm năng, cấp chiêu, chiêu tự động ----------
  const { BI_DONG, TIEM } = D,
    TN = Object.keys(TIEM),
    CAP_KN = 10,
    diemTn = (c) => c * 4,
    diemKn = (c) => 10 + Math.floor(c * 0.9),
    tong = (ds) => ds.reduce((t, x) => t + x, 0);
  const tuDong = (k) =>
    typeof k === "string" && co(CHIEU, k) && !!CHIEU[k].p && !k.endsWith("X") && !CHIEU[k].he && !!(CHIEU[k].hq.minh || CHIEU[k].hq.khien); // chiêu trợ lực mới đặt tự động được
  function chiaTn(p, c) {
    const t = diemTn(c),
      h = D.PHEP.includes(p)
        ? [0, 0.35, 0.15, 0.4, 0.1]
        : p === "tang" || p === "hiep"
          ? [0.25, 0.45, 0.1, 0, 0.2]
          : [0.45, 0.25, 0.25, 0, 0.05],
      ra = h.map((x) => Math.floor(x * t));
    ra[1] += t - tong(ra);
    return ra;
  }
  function chiaKn(n, c) {
    const P = PHAI[n.p],
      ds = [
        ...n.ch,
        P.x,
        ...(n.p === "tang" || n.p === "hiep"
          ? ["cuongthan", "thietgiap", "binhkhi", "duongsinh"]
          : D.PHEP.includes(n.p)
            ? ["binhkhi", "cuongthan", "noicong", "phagiap"]
            : ["binhkhi", "cuongthan", "nhanluc", "phagiap"]),
      ],
      t = diemKn(c);
    return Object.fromEntries(ds.map((k, i) => [k, Math.min(CAP_KN, Math.floor((t + ds.length - 1 - i) / ds.length))]));
  }
  // Bảng điểm đang dùng: tự chia, hoặc vừa hạ cấp nên thừa điểm, thì chia lại theo phái.
  const tnCua = (n, c) => (n.tn && tong(n.tn) <= diemTn(c) ? n.tn : chiaTn(n.p, c)),
    knCua = (n, c) => (n.kn && tong(Object.values(n.kn)) <= diemKn(c) ? n.kn : chiaKn(n, c)),
    tdCua = (n) => n.td || [...n.ch, null, null, null].filter((k) => k === null || tuDong(k)).slice(0, 3);

  // ---------- Chỉ số ----------
  function congDo(d, them = [], tp = "tudo") {
    // cộng 18 món, thưởng bộ, phước lành và trận pháp
    const t = {
        mau: 0,
        cong: 0,
        thu: 0,
        nhanh: 0,
        nl: 0,
        chi: 0,
        ne: 0,
        hut: 0,
        phan: 0,
        chiHe: 0,
        hoisinh: 0,
        khang: 0,
        xuyen: 0,
        hoiHe: 0,
        hoiLuot: 0,
        noHe: 0,
        set: 0,
      },
      dem = {},
      ep = {},
      gop = (x, k = 1) => {
        for (const i in x) t[i] += x[i] * k;
      };
    if (d) {
      for (const o in O) gop(O[o][1], diemMon(d[o]));
      for (const o of O_BO) dem[d[o].b] = (dem[d[o].b] || 0) + 1;
      for (const b in dem) {
        if (dem[b] >= 6) gop(BO[b].b1[1]);
        if (dem[b] >= 12) gop(BO[b].b2[1]);
      }
      for (const o of O_BO) {
        const m = d[o],
          he = diemMon(m);
        for (const n of m.n || []) if (n) gop(D.NGOC[n][3]);
        for (const k of dongCua(o, m)) gop(D.DONG[k][1], he);
        if (m.pm) gop(D.PHU_MA[m.pm][3], he);
      }
      for (const o of D.O_EP) if (d[o].k) ep[d[o].k] = (ep[d[o].k] || 0) + Math.floor(D.EP * diemMon(d[o]) + 1e-9);
    }
    for (const x of them) gop(x);
    t.dem = dem;
    t.ep = ep;
    t.pet = d?.pet;
    t.tp = D.TRAN[tp];
    return t;
  }
  // Đánh theo hiệp thì ai cũng ra đòn liền một lượt, nên máu phải dày để trận kéo dài vài hiệp. Đã đo bằng test, sửa thì đo lại.
  const DAY = 2,
    QM = 1.4,
    QC = 2.4;
  const PHU = ["hut", "phan", "chiHe", "hoisinh", "khang", "xuyen", "hoiHe", "hoiLuot", "noHe", "set"];
  function taoNguoi(n, c, t, them = {}) {
    const tn = tnCua(n, c),
      kn = { ...knCua(n, c) },
      r = { mau: 1, cong: 1, thu: 1, nhanh: 1, nl: 1 },
      gop = (x, k) => {
        for (const i in x)
          if (i in r) r[i] += x[i] * k;
          else t[i] += x[i] * k;
      };
    t = { ...t };
    for (const k in t.ep) if (t.ep[k]) kn[k] = (kn[k] || 0) + t.ep[k];
    TN.forEach((k, i) => {
      if (k !== (D.PHEP.includes(n.p) ? "suc" : "tri")) gop(TIEM[k][2], tn[i]);
    });
    for (const k in kn) if (co(BI_DONG, k)) gop(BI_DONG[k][3], kn[k]);
    const P = PHAI[n.p],
      [mau, cong, thu, nhanh, chi, ne] = P.cs,
      f = LEN(c),
      u = {
        ten: n.ten,
        p: n.p,
        nv: n.nv,
        hanh: P.hanh,
        hang: P.hang,
        c,
        ch: [...n.ch],
        x: P.x,
        max: Math.round(DAY * mau * f * (1 + t.mau) * r.mau),
        cong: cong * f * (1 + t.cong) * r.cong,
        thu: thu * f * (1 + t.thu) * r.thu,
        nhanh: nhanh * (1 + t.nhanh) * r.nhanh,
        chi: chi + t.chi,
        ne: Math.min(45, ne + t.ne),
        nlMax: Math.round(100 * (1 + t.nl) * r.nl),
        hoiNl: 17 * (1 + t.nl * 0.6) * r.nl,
        no: 30,
        cap: Object.fromEntries([...n.ch, P.x, ...tdCua(n)].filter((k) => k && kn[k]).map((k) => [k, kn[k]])),
        td: tdCua(n),
        ...them,
      };
    for (const k of PHU) if (t[k]) u[k] = t[k];
    const h = t.tp?.[3 + P.hang];
    for (const k in h)
      if (k === "mau") u.max = Math.round(u.max * (1 + h[k]));
      else if (k === "cong" || k === "thu" || k === "nhanh") u[k] *= 1 + h[k];
      else u[k] = (u[k] || 0) + h[k];
    return u;
  }
  // Thú cưng ra trận: ăn theo đồ của chủ, đứng trước mặt chủ. them() cho đứng ngay sau chủ trong danh sách.
  const HANH_THU = {
    lua: "hoa",
    rong: "hoa",
    sang: "kim",
    dien: "kim",
    nuoc: "thuy",
    bang: "thuy",
    ma: "thuy",
    co: "moc",
    doc: "moc",
    dat: "tho",
    dau: "tho",
  };
  function taoThu(k, c, t, them = {}) {
    const [ten, , , viec, h] = D.PET[k],
      f = LEN(c),
      nang = viec === "danh" ? [420, 92, 50] : [520, 74, 62],
      [, , m, cg, th, nh, ci] = D.TU_CHAT[t.pet?.tc || "deu"];
    return {
      ten,
      tc: k,
      hanh: HANH_THU[h],
      hang: 0,
      c,
      ch: ["hochu", ...(t.pet?.ch || D.CHIEU_THU[viec])],
      max: Math.round(DAY * nang[0] * f * (1 + t.mau) * m),
      cong: nang[1] * f * (1 + t.cong) * cg,
      thu: nang[2] * f * (1 + t.thu) * th,
      nhanh: 104 * (1 + t.nhanh) * nh,
      chi: 8 + ci + t.chi,
      ne: Math.min(45, 5 + t.ne),
      nlMax: 100,
      hoiNl: 100,
      no: 0,
      ...them,
    };
  }
  function taoQuai(q, c, g, manh = 1, dau = 1) {
    // g: sức trang bị 0..1 tương đương người chơi
    const o = D.QUAI[q],
      f = LEN(c);
    return {
      ten: o.ten,
      q,
      hanh: o.hanh,
      hang: o.mau > 5 ? 0 : o.ch.some((k) => /phap|nhotdoc|tru|laser|hoiQuai/.test(k)) ? 1 : 0,
      c,
      ch: [...o.ch],
      trum: o.mau > 5 ? 1 : 0,
      max: Math.round(QM * 520 * f * (1 + 2.9 * g) * o.mau * manh),
      cong: QC * 108 * f * (1 + 3 * g) * o.cong * dau,
      thu: 62 * f * (1 + 2.9 * g) * o.thu,
      nhanh: o.nhanh * (1 + 0.3 * g),
      chi: 6 + 14 * g,
      ne: 3 + 5 * g,
      nlMax: 100,
      hoiNl: 100,
      no: 0,
    };
  }

  // ---------- Ván ----------
  // phe0, phe1: danh sách đơn vị. dot: các đợt quái tới sau. han: hết số hiệp này thì xử theo máu còn lại, sang đợt mới thì đếm lại (trừ săn trùm ngày). s.cho: đang chờ hai bên ra lệnh.
  function vanMoi({ phe0, phe1, dot = [], han = 30, kieu = "quai", nen = "co", ten = "" }) {
    const s = {
      u: [],
      lan: 1,
      hiep: 1,
      cho: true,
      hang: [],
      luot: -1,
      win: null,
      dot: 0,
      cacDot: dot,
      soDot: dot.length + 1,
      han,
      kieu,
      nen,
      ten,
      kho: 1,
    };
    for (const [p, ds] of [phe0, phe1].entries()) for (const x of ds) them(s, x, p);
    return s;
  }
  function them(s, x, phe) {
    const cho = s.u.filter((u) => u.phe === phe && u.hp > 0).map((u) => u.o),
      u = { ...x, id: s.u.length, phe, hp: x.hp ?? x.max, nl: x.nlMax, khien: 0, tt: {}, nghi: {} },
      chu = x.tc && s.u.at(-1);
    // Ô đứng 0..4 hàng trước, 5..9 hàng sau; hàng mình đầy thì sang hàng kia. Ai có thú cưng thì đứng sau, thú đứng ngay trước mặt.
    const giua = [2, 1, 3, 0, 4],
      sau = giua.map((o) => o + 5);
    if (chu) {
      u.cua = chu.id;
      u.o = chu.o % 5;
    } else
      u.o =
        (u.coThu ? sau.filter((o) => !cho.includes(o - 5)) : u.hang ? [...sau, ...giua] : [...giua, ...sau]).find(
          (o) => !cho.includes(o),
        ) ?? 0;
    u.hang = u.o > 4 ? 1 : 0;
    s.u.push(u);
    return u;
  }
  const song = (s, phe) => s.u.filter((u) => u.hp > 0 && (phe === undefined || u.phe === phe)),
    nguoiDi = (s) => s.u[s.luot] || null;
  const toc = (u) => u.nhanh * (u.tt.nhanh ? 1.35 : 1) * (u.tt.cham ? 0.68 : 1);
  // Thứ tự ra tay trong một hiệp: ai thủ thì thủ trước, còn lại nhanh trước chậm sau. Nhanh hơn mặt bằng thì có cơ hội đánh thêm lần nữa ở cuối hiệp.
  function xep(s, lenh, rn) {
    const ds = song(s),
      tb = ds.reduce((t, u) => t + toc(u), 0) / ds.length,
      ra = [];
    for (const u of ds) {
      const t = toc(u);
      if (u.van) {
        ra.push([u.id, -1]); // đang vận công: đi cuối cùng, một lần
        continue;
      }
      ra.push([u.id, t * (0.9 + rn() * 0.2) + (["thu", "hochu"].includes(lenh[u.id]?.ch) ? 1e6 : 0)]);
      if (rn() < kep((t / tb - 1) * 1.5, 0, 0.75)) ra.push([u.id, t * 0.4]);
    }
    return ra.sort((a, b) => b[1] - a[1]).map(([id]) => id);
  }

  function noThem(u, v) {
    u.no = Math.min(100, u.no + v * (1 + (u.noHe || 0)));
  }
  function hoi(u, v, kb, he = 0, tu = null) {
    // tu: người chữa, để cuối trận kể công
    if (u.hp <= 0) return;
    v = Math.min(u.max - u.hp, Math.round(v * (1 + he)));
    if (v <= 0) return;
    u.hp += v;
    if (tu) tu.cuu = (tu.cuu || 0) + v;
    kb.push({ k: "hoi", i: u.id, v, hp: u.hp });
  }
  function tru(s, tu, x, v, kb, e = {}) {
    // trừ máu thật, tính khiên, hồi sinh, chết
    if (x.hp <= 0) return 0;
    v = Math.max(1, Math.round(v));
    let do_ = 0;
    if (x.khien > 0) {
      do_ = Math.min(x.khien, v);
      x.khien -= do_;
      v -= do_;
    }
    const that = Math.min(v, x.hp);
    x.hp -= that;
    noThem(x, (that / x.max) * 70);
    if (tu && tu.phe !== x.phe) tu.diem = (tu.diem || 0) + that + do_;
    x.chiu = (x.chiu || 0) + that + do_;
    const van = x.van;
    if (van) x.van = Math.max(0, van - that - do_);
    kb.push({ k: "mat", i: x.id, v, hp: x.hp, khien: x.khien, do: do_, ...(van ? { van: x.van } : {}), ...e });
    if (x.hp > 0) {
      if (van && !x.van) phaThe(s, x, kb);
      return that;
    }
    x.van = 0;
    if (x.hoisinh) {
      x.hp = Math.round(x.max * x.hoisinh);
      x.hoisinh = 0;
      x.tt = {};
      kb.push({ k: "song", i: x.id, hp: x.hp, bo: 1 });
      return that;
    }
    x.tt = {};
    x.khien = 0;
    x.no = 0;
    kb.push({ k: "chet", i: x.id });
    return that;
  }
  const LIEN = 0.1; // mỗi nhịp liên kích đau thêm 10%, tối đa bốn nhịp
  const khac = (a, b) => (D.KHAC[a] === b ? 1.3 : D.KHAC[b] === a ? 0.8 : 1);
  const giaTri = (u, x, he, xuyen = 0) => {
    const c = u.cong * (u.tt.cong ? 1.35 : 1) * (u.tt.yeu ? 0.7 : 1),
      t = x.thu * (x.tt.thu ? 1.45 : 1) * (x.tt.phagiap ? 0.6 : 1) * (1 - Math.min(0.9, xuyen + (u.xuyen || 0)));
    return ((he * c * c) / (c + t)) * khac(u.hanh, x.hanh);
  };
  const oChi = (u, hq) => kep(u.chi + (hq.chi || 0), 0, 95) / 100,
    oNe = (u, x) => (x.tt.choang || x.tt.bang ? 0 : kep(x.ne + (x.tt.ne ? 40 : 0), 0, 70) / 100);
  function danh(s, u, x, he, hq, kb, rn, e) {
    if (x.hp <= 0 || u.hp <= 0) return 0;
    if (rn() < oNe(u, x)) {
      kb.push({ k: "ne", i: x.id, ...e });
      return 0;
    }
    let v = giaTri(u, x, he, hq.xuyen) * (0.94 + rn() * 0.12),
      chi = 0;
    if (rn() < oChi(u, hq)) {
      v *= 1.6 + (u.chiHe || 0);
      chi = 1;
    }
    if (hq.ket && x.hp < x.max * 0.35) v *= 1 + hq.ket;
    if (hq.don && x.tt.thu) v *= 0.5;
    // Liên kích: trong một hiệp, người sau đánh cùng một địch mà hành người trước sinh ra hành mình thì đau thêm, cộng dồn.
    const tr = x.noi?.lan === s.lan ? x.noi : null,
      n = !tr ? 0 : tr.i === u.id ? tr.n : u.hanh && D.SINH[tr.h] === u.hanh ? Math.min(4, tr.n + 1) : 0;
    x.noi = { lan: s.lan, i: u.id, h: u.hanh, n };
    v *= 1 + LIEN * n;
    const that = tru(s, u, x, v, kb, { chi, he: khac(u.hanh, x.hanh), ...(n && tr.i !== u.id ? { lien: n } : {}), ...e }),
      hut = (hq.hut || 0) + (u.hut || 0);
    if (hut && that) hoi(u, that * hut, kb, 0, u);
    const p = (x.phan || 0) + (x.tt.phan ? 0.3 : 0);
    if (p && that && x.hp > 0) tru(s, x, u, Math.min(that * p, u.max * 0.12), kb, { phan: 1 });
    return that;
  }
  // Trùm vận công: đầu hiệp 3, 7, 11… trùm gồng tới cuối hiệp rồi bung Thiên Địa Chấn. u.van là phần thế còn lại,
  // đánh hết phần đó hoặc làm trùm choáng, đóng băng thì phá được: trùm mất lượt và vỡ giáp.
  const VAN = 0.12,
    theVan = (u) => (co(D.VAN_TRUM, u.q || "") ? D.VAN_TRUM[u.q] : "vanCong");
  function phaThe(s, x, kb) {
    x.van = 0;
    x.vo = 1;
    kb.push({ k: "pha", i: x.id });
    for (const y of song(s, 1 - x.phe)) noThem(y, 12); // phá được thế thì cả đội lên tinh thần
    dat(s, x, "phagiap", 2, kb);
  }
  function dat(s, x, t, n, kb) {
    // gắn trạng thái
    if (x.hp <= 0) return;
    if (TT[t].ket) {
      if (x.mien > 0) return kb.push({ k: "mien", i: x.id });
      x.mien = 3;
      if (x.van) phaThe(s, x, kb);
    }
    x.tt[t] = Math.max(x.tt[t] || 0, n);
    x.vua = [...(x.vua || []), t];
    kb.push({ k: "tt", i: x.id, t, n: x.tt[t] });
  }
  const trung = (x, pt, t) => (pt / 100) * (TT[t].ket && x.trum ? 0.4 : 1) * (1 - (x.khang || 0) / 100);

  // ---------- Lệnh ----------
  const cap = (u, k) => 1 + 0.03 * (u.cap?.[k] || 0); // mỗi cấp chiêu mạnh thêm 3%
  const dungDuoc = (u, k) =>
    k === "thuong" ||
    (k === "thu" && !!u.p) ||
    (k === "dan"
      ? !!u.p && !u.nghi.dan
      : k === u.x
        ? u.no >= 100 && !u.tt.cam
        : u.ch.includes(k) && !u.nghi[k] && !u.tt.cam && u.nl >= CHIEU[k].nl);
  const nham = (s, u, k) => {
    // những người có thể chọn làm mục tiêu
    const C = CHIEU[k];
    if (C.muc === "minh" || C.muc === "caTa") return [u];
    if (C.muc === "ta") return s.u.filter((x) => x.phe === u.phe && (x.hp > 0 || (C.hq.song && !x.hoiroi)));
    const d = song(s, 1 - u.phe),
      n = u.tt.khieu && s.u[u.ai]?.hp > 0 && C.muc !== "het" && C.muc !== "ngau" ? [s.u[u.ai]] : null;
    return n || d;
  };
  function ra(s, lenh, rn = Math.random) {
    const u = nguoiDi(s),
      kb = [];
    if (!u || s.win !== null) return kb;
    const k = u.van ? theVan(u) : typeof lenh?.ch === "string" && co(CHIEU, lenh.ch) && dungDuoc(u, lenh.ch) ? lenh.ch : "thuong",
      C = CHIEU[k],
      hq = C.hq,
      chon = nham(s, u, k);
    let m = chon.find((x) => x.id === lenh?.m) || [...chon].sort((a, b) => a.hp - b.hp)[0];
    if (!m) return tiep(s, kb, rn);
    if (u.td?.[s.lan - 1] && u.daTd !== s.lan) {
      u.daTd = s.lan;
      phep(s, u, u.td[s.lan - 1], u, kb, rn);
    } // chiêu tự động của ba hiệp đầu, không tốn gì
    u.van = 0;
    if (k === u.x) u.no = 0;
    else {
      u.nl -= C.nl;
      if (C.cho) u.nghi[k] = C.cho + 1;
      noThem(u, 14);
    }
    if (hq.no) noThem(u, hq.no);
    phep(s, u, k, m, kb, rn);
    if (u.set && C.he && rn() < u.set) {
      const d = song(s, 1 - u.phe);
      if (d.length) {
        const x = d[Math.floor(rn() * d.length)];
        kb.push({ k: "set", i: u.id, d: x.id });
        tru(s, u, x, giaTri(u, x, 0.7), kb);
      }
    }
    return tiep(s, kb, rn);
  }
  function phep(s, u, k, m, kb, rn) {
    // một chiêu gây ra những gì
    const C = CHIEU[k],
      hq = C.hq,
      L = cap(u, k);
    if (C.muc === "1") {
      const ho = s.u.find((y) => y.cua === m.id && y.hp > 0 && !y.tt.choang && !y.tt.bang);
      if (ho && (ho.tt.ho || rn() < 0.15)) {
        kb.push({ k: "ho", i: ho.id, d: m.id });
        m = ho;
      }
    } // thú cưng nhảy ra đỡ thay chủ
    const dich =
      C.muc === "hang"
        ? song(s, m.phe).filter((x) => x.hang === m.hang)
        : C.muc === "het"
          ? song(s, 1 - u.phe)
          : C.muc === "caTa"
            ? s.u.filter((x) => x.phe === u.phe && (x.hp > 0 || hq.song))
            : C.muc === "ngau"
              ? []
              : [m];
    const chieu = { k: "chieu", i: u.id, ch: k, ds: dich.map((x) => x.id), no: u.no, nl: u.nl };
    kb.push(chieu);
    if (hq.hy) {
      const v = Math.min(u.hp - 1, Math.round(u.max * hq.hy));
      if (v > 0) {
        u.hp -= v;
        kb.push({ k: "mat", i: u.id, v, hp: u.hp, khien: u.khien, do: 0, phan: 1 });
      }
    }
    const trungDs = new Set();
    if (C.he)
      for (let l = 0; l < C.lan; l++) {
        const ds = C.muc === "ngau" ? [song(s, 1 - u.phe)].map((d) => d[Math.floor(rn() * d.length)]).filter(Boolean) : dich;
        for (const x of ds) {
          if (C.muc === "ngau") chieu.ds.push(x.id);
          if (danh(s, u, x, C.he * L, hq, kb, rn, { l })) trungDs.add(x);
        }
      }
    if (!C.he)
      for (const x of dich) {
        if (x.hp <= 0) {
          if (hq.song) {
            x.hp = Math.round(x.max * hq.song);
            x.tt = {};
            x.no = 0;
            kb.push({ k: "song", i: x.id, hp: x.hp });
          }
          continue;
        }
        if (hq.giai)
          for (const t in x.tt)
            if (TT[t].xau) {
              delete x.tt[t];
              kb.push({ k: "het", i: x.id, t });
            }
        if (hq.hoi) hoi(x, x.max * hq.hoi * L, kb, u.hoiHe, u);
        else if (hq.song) hoi(x, x.max * 0.35, kb, u.hoiHe, u);
      }
    for (const [t, pt, n] of hq.tt || [])
      for (const x of trungDs)
        if (x.hp > 0 && rn() < trung(x, pt, t)) {
          if (t === "khieu") x.ai = u.id;
          dat(s, x, t, n, kb);
        }
    const ta = C.muc === "caTa" ? song(s, u.phe) : [u];
    for (const [t, n] of hq.minh || []) for (const x of ta) dat(s, x, t, n, kb);
    const kh = (x, h) => {
      x.khien = Math.max(x.khien, Math.round(u.max * h * L));
      kb.push({ k: "khien", i: x.id, v: x.khien });
    };
    if (hq.khien) for (const x of ta) kh(x, hq.khien);
    if (hq.khienCa) for (const x of song(s, u.phe)) kh(x, hq.khienCa);
    if (hq.hoiMinh) hoi(u, u.max * hq.hoiMinh, kb, u.hoiHe, u);
    if (hq.goi)
      for (let j = 0; j < hq.goi && song(s, u.phe).length < 8; j++) {
        const l = s.linh?.[j % s.linh.length];
        if (l) {
          const x = them(s, { ...l, hp: undefined }, u.phe);
          kb.push({ k: "goi", u: { ...x } });
        }
      }
  }
  // Cả hiệp: lenh là { số hiệu: { ch, m } }, ai không có lệnh thì máy đánh. gioi(u): độ khôn của máy cho người đó.
  function hiep(s, lenh = {}, rn = Math.random, gioi = () => 1) {
    if (s.win !== null) return [];
    s.cho = false;
    s.hang = xep(s, lenh, rn);
    const kb = tiep(s, [], rn);
    while (s.win === null && !s.cho) {
      const u = nguoiDi(s),
        l = lenh[u.id];
      kb.push(...ra(s, l || mayNghi(s, rn, gioi(u)), rn));
    }
    return kb;
  }
  // Hết lượt người đang đi: trừ thời hạn trạng thái, xét thắng thua, tìm người kế và xử việc đầu lượt. Hết người thì hết hiệp, chờ lệnh mới.
  function tiep(s, kb = [], rn = Math.random) {
    let u = nguoiDi(s);
    for (;;) {
      if (u) {
        if (u.hp > 0)
          for (const t in u.tt)
            if (!u.vua?.includes(t) && --u.tt[t] <= 0) {
              delete u.tt[t];
              kb.push({ k: "het", i: u.id, t });
            }
      }
      for (const x of s.u) x.vua = [];
      if (u?.mien > 0) u.mien--;
      if (xetHet(s, kb)) return kb;
      do u = s.u[s.hang.shift()];
      while (u && u.hp <= 0);
      if (!u) {
        s.luot = -1;
        s.lan++;
        s.hiep++;
        s.cho = true;
        if (!xetHet(s, kb)) {
          kb.push({ k: "hiep", v: s.hiep });
          for (const x of song(s))
            if (x.xoay) {
              x.hanh = D.SINH[x.hanh]; // Ngũ Hành Ma Tôn: mỗi hiệp đổi hành một lần
              kb.push({ k: "hanh", i: x.id, h: x.hanh });
            }
          const tr = s.hiep % 4 === 3 && song(s).find((x) => x.trum);
          if (tr) {
            tr.van = Math.round(tr.max * VAN);
            tr.the = tr.van;
            kb.push({ k: "van", i: tr.id, v: tr.van });
          }
        }
        return kb;
      }
      s.luot = u.id;
      for (const k in u.nghi) if (--u.nghi[k] <= 0) delete u.nghi[k];
      u.nl = Math.min(u.nlMax, Math.round(u.nl + u.hoiNl));
      const c = u.trum ? 0.018 : 0.06;
      if (u.tt.doc) tru(s, null, u, u.max * c, kb, { tt: "doc" });
      if (u.hp > 0 && u.tt.chay) tru(s, null, u, u.max * c, kb, { tt: "chay" });
      if (u.hp <= 0) continue;
      if (u.tt.hoidan) hoi(u, u.max * 0.08, kb);
      if (u.hoiLuot) hoi(u, u.max * u.hoiLuot, kb, u.hoiHe);
      const vo = u.vo;
      u.vo = 0;
      if (u.tt.choang || u.tt.bang) {
        kb.push({ k: "ket", i: u.id, t: u.tt.choang ? "choang" : "bang" });
        continue;
      }
      if (vo) continue; // vừa bị phá thế
      kb.push({ k: "luot", i: u.id, nl: u.nl, no: u.no });
      return kb;
    }
  }
  function xetHet(s, kb) {
    if (s.win !== null) return true;
    const a = song(s, 0).length,
      b = song(s, 1).length;
    if (!a) s.win = 1;
    else if (!b) {
      if (!s.cacDot.length) s.win = 0;
      else {
        const d = s.cacDot.shift();
        s.dot++;
        s.hang = [];
        s.hiep = 0;
        kb.push({ k: "dot", v: s.dot });
        for (const x of song(s, 0)) {
          hoi(x, x.max * 0.25, kb);
          x.tt = Object.fromEntries(Object.entries(x.tt).filter(([t]) => !TT[t].xau));
        }
        for (const x of d) kb.push({ k: "goi", u: { ...them(s, x, 1) }, dot: 1 });
        if (d[0].trum) s.linh = d.slice(1);
      }
    }
    if (s.win === null && (s.kieu === "ngay" ? s.lan : s.hiep) > s.han) {
      const m = (p) => song(s, p).reduce((t, x) => t + x.hp / x.max, 0) / s.u.filter((x) => x.phe === p).length;
      s.win = s.kieu === "ngay" || (s.kieu === "pvp" && m(0) >= m(1)) ? 0 : 1;
    }
    if (s.win === null) return false;
    s.luot = -1;
    kb.push({ k: "xong", win: s.win });
    return true;
  }

  // ---------- Máy ----------
  // gioi 0..1: càng cao càng ít chọn bừa. 2: chấm điểm xong còn đánh thử vài nước tốt nhất rồi mới chọn (nghiSau).
  function mayNghi(s, rn = Math.random, gioi = 1, u = nguoiDi(s)) {
    if (!u) return null;
    if (gioi > 1) return nghiSau(s, u);
    return chamNuoc(s, rn, gioi, u)[0] || { ch: "thuong", m: song(s, 1 - u.phe)[0]?.id };
  }
  // Đánh thử: mỗi nước chép trận ra, đi nước đó rồi để máy thường đánh tiếp hết khoảng một hiệp rưỡi, xem bên nào khoẻ hơn.
  // Mọi nước thử với cùng dãy số để nước hơn là do hay chứ không do may.
  const THU = { nuoc: 5, lan: 4, sau: 1.5 };
  function nghiSau(s, u) {
    const ds = chamNuoc(s, () => 0.5, 1, u);
    if (ds.length < 2 || u !== nguoiDi(s) || u.van) return ds[0] || { ch: "thuong", m: song(s, 1 - u.phe)[0]?.id };
    const sucBen = (t, p) => song(t, p).reduce((a, x) => a + (0.35 + x.hp / x.max + (0.3 * Math.min(x.khien, x.max)) / x.max) * x.cong, 0),
      chep = JSON.stringify(s),
      buoc = Math.ceil(song(s).length * THU.sau);
    let hay = ds[0],
      nhat = -Infinity;
    ds.slice(0, THU.nuoc).forEach((l, thu) => {
      let d = 0;
      for (let i = 0; i < THU.lan; i++) {
        const t = JSON.parse(chep),
          rn = ngau(i * 7919 + 17);
        ra(t, l, rn);
        for (let b = 0; b < buoc && t.win === null; b++) {
          if (t.cho) {
            t.cho = false;
            t.hang = xep(t, {}, rn);
            tiep(t, [], rn);
            continue;
          }
          ra(t, mayNghi(t, rn, 1), rn);
        }
        const a = sucBen(t, u.phe),
          b = sucBen(t, 1 - u.phe);
        d += t.win === null ? (a - b) / (a + b || 1) : t.win === u.phe ? 1.2 : -1.2;
      }
      d -= thu * 0.004; // ngang nhau thì tin điểm chấm
      if (d > nhat) [nhat, hay] = [d, l];
    });
    return hay;
  }
  // Chấm điểm mọi nước của u, tốt nhất đứng đầu.
  function chamNuoc(s, rn, gioi, u) {
    const nuoc = [];
    const dich = song(s, 1 - u.phe),
      ta = song(s, u.phe),
      tb = dich.reduce((t, x) => t + x.max, 0) / (dich.length || 1);
    for (const k of new Set([...u.ch, u.x, "dan", "thuong"].filter(Boolean))) {
      if (!dungDuoc(u, k)) continue;
      const C = CHIEU[k],
        hq = C.hq;
      for (const m of nham(s, u, k)) {
        const ds =
          C.muc === "hang"
            ? dich.filter((x) => x.hang === m.hang)
            : C.muc === "het" || C.muc === "ngau"
              ? dich
              : C.muc === "caTa"
                ? ta
                : [m];
        let v = 0;
        if (C.he)
          for (const x of ds) {
            const n = C.muc === "ngau" ? C.lan / dich.length : C.lan,
              dm =
                giaTri(u, x, C.he, hq.xuyen) *
                n *
                (1 + oChi(u, hq) * 0.6) *
                cap(u, k) *
                (1 - oNe(u, x)) *
                (hq.ket && x.hp < x.max * 0.35 ? 1 + hq.ket : 1),
              con = x.hp + x.khien;
            if (x.van) v += Math.min(dm, x.van) * 0.6;
            v += Math.min(dm, con) + (dm >= con ? Math.min(tb, x.max) * 0.35 + x.cong * 0.6 : (1 - con / x.max) * dm * 0.25);
            for (const [t, pt, n2] of hq.tt || []) {
              const p = trung(x, pt, t);
              if (x.tt[t] || (TT[t].ket && x.mien > 0)) continue;
              v +=
                p *
                n2 *
                ({
                  choang: 1.1,
                  bang: 1.1,
                  doc: 0,
                  chay: 0,
                  cham: 0.35,
                  cam: x.p ? 0.5 : 0.3,
                  phagiap: 0.4,
                  yeu: 0.35,
                  khieu: ta.some((y) => y.hp < y.max * 0.5 && y !== u) && u.hp > u.max * 0.4 ? 0.6 : 0.12,
                }[t] || 0) *
                x.cong *
                0.55;
              if (t === "doc" || t === "chay") v += p * n2 * Math.min(x.hp, x.max * (x.trum ? 0.018 : 0.06));
            }
          }
        const giup = C.muc === "caTa" ? ta : C.muc === "minh" ? [u] : C.muc === "ta" ? [m] : [];
        if (hq.hoi || hq.song)
          for (const x of C.muc === "ta" ? [m] : s.u.filter((y) => y.phe === u.phe)) {
            if (x.hp <= 0) {
              if (hq.song) v += x.max * 0.9;
              continue;
            }
            const thieu = x.max - x.hp,
              h = x.max * (hq.hoi || 0.35) * (1 + (u.hoiHe || 0));
            v += Math.min(thieu, h) * (x.hp < x.max * 0.35 ? 1.5 : x.hp < x.max * 0.6 ? 0.85 : 0.35);
          }
        if (hq.khien) for (const x of C.he ? [u] : giup) v += Math.max(0, u.max * hq.khien - x.khien) * (x.hp < x.max * 0.7 ? 0.7 : 0.4);
        if (hq.giai) for (const x of ta) for (const t in x.tt) if (TT[t].xau) v += x.cong * 0.45;
        for (const [t, n] of hq.minh || [])
          for (const x of giup)
            if (!x.tt[t])
              v +=
                x.cong *
                n *
                ({
                  cong: 0.3,
                  nhanh: 0.26,
                  thu: 0.16,
                  ne: 0.2,
                  phan: 0.12,
                  ho: s.u[u.cua]?.hp > 0 && s.u[u.cua].hp < s.u[u.cua].max * 0.45 ? 1.5 : 0,
                  hoidan: x.hp < x.max * 0.75 ? 0.25 : 0.02,
                }[t] || 0);
        if (hq.goi && s.linh?.length) v += ta.length < 4 ? u.cong * 2.2 : 0;
        if (hq.hy) v -= u.hp < u.max * 0.3 ? 1e9 : u.max * hq.hy * 0.5;
        v -= C.nl * u.cong * 0.004;
        if (k === u.x) v *= 1.15;
        // Quân lệnh của người chơi: { k: "don" | "giu", m: địch đang nhắm }
        if (s.ql && u.phe === 0 && v > 0) {
          if (s.ql.k === "don" && C.he && m.id === s.ql.m && (C.muc === "1" || C.muc === "hang")) v *= 1.8;
          if (s.ql.k === "giu") v *= C.he ? 0.75 : 1.9;
        }
        v *= 1 + (rn() - 0.5) * (1.1 - gioi);
        if (v > -1e8) nuoc.push([v, { ch: k, m: m.id }]);
      }
    }
    return nuoc.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  }

  // ---------- Dựng trận ----------
  const gCap = (c) => 0.05 + (0.5 * c) / 100; // sức trang bị của quái theo cấp vùng
  // muc: 0 theo cấp phụ bản, 1 khó, 2 ác mộng: hai mức sau lên theo sức đội người chơi. dong: số người trong đội
  function doPhuBan(i, muc, c, suc, dong = 5) {
    const p = D.PHUBAN[i],
      cap = muc ? Math.max(p.cap, c) : p.cap,
      g = muc ? Math.max(gCap(p.cap), suc) * [0, 0.85, 1.02][muc] : gCap(cap),
      manh = [1.05, 1.55, 1.6][muc] * (0.35 + dong * 0.13),
      dau = [1.4, 2.1, 2.25][muc] * (0.6 + dong * 0.08);
    return p.dot.map((d) => d.map((q) => taoQuai(q, cap, g, manh, dau)));
  }
  function doThap(t, dong = 5) {
    const rn = ngau(t * 97 + 5),
      cap = Math.min(100, 5 + t * 3),
      g = Math.min(1, t / 34) * 0.95,
      manh = (0.35 + dong * 0.13) * (t > 32 ? 1.06 ** (t - 32) : 1),
      kho = Object.keys(D.QUAI),
      th = kho.filter((q) => D.QUAI[q].mau < 5),
      tr = kho.filter((q) => D.QUAI[q].mau > 5),
      n = 3 + (t % 3),
      a = Array.from({ length: t % 5 ? n : 2 }, () => th[Math.floor(rn() * th.length)]);
    if (t % 5 === 0) a.unshift(tr[(t / 5 - 1) % tr.length]);
    return a.map((q) => taoQuai(q, cap, g, manh, (0.6 + dong * 0.08) * (1 + t * 0.02)));
  }
  function doHam(t, c, suc, dong = 5) {
    const rn = ngau(Math.floor(Math.random() * 1e9)),
      kho = Object.keys(D.QUAI),
      th = kho.filter((q) => D.QUAI[q].mau < 5),
      tr = kho.filter((q) => D.QUAI[q].mau > 5),
      a = Array.from({ length: t % 4 ? 3 + (t > 6) : 1 }, () => th[Math.floor(rn() * th.length)]);
    if (t % 4 === 0) a.unshift(tr[Math.floor(rn() * tr.length)]);
    return a.map((q) =>
      taoQuai(
        q,
        Math.max(5, c),
        suc * Math.min(1.1, 0.6 + t * 0.05),
        (0.35 + dong * 0.13) * (0.85 + t * 0.06),
        (0.6 + dong * 0.08) * (0.9 + t * 0.13),
      ),
    );
  }
  // Săn trùm ngày: ai cũng cấp 100, đồ Vô Song +16, nên cùng một ngày thì điểm so được với nhau. Hạ được trùm thì nó đứng dậy, mạnh hơn.
  const HAN_NGAY = 12,
    LAN_NGAY = 12;
  function trumNgay(ngay, dong = 5) {
    const tr = Object.keys(D.QUAI).filter((q) => D.QUAI[q].mau > 5),
      q = tr[ngay % tr.length],
      phuoc = D.PHUOC[(ngay * 5 + Math.floor(ngay / 10)) % D.PHUOC.length];
    return {
      q,
      phuoc,
      dot: Array.from({ length: LAN_NGAY }, (_, i) => [
        taoQuai(q, 100, 1, (9.5 / D.QUAI[q].mau) * 0.85 * 1.2 ** i * (0.35 + dong * 0.13), 2 * 1.25 ** i * (0.6 + dong * 0.08)),
      ]),
    };
  }
  const diemTrum = (s) => s.u.filter((u) => u.phe === 1 && u.trum).reduce((t, u) => t + u.max - u.hp, 0);
  const ngau = (h) => () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const xpTran = (s) =>
    Math.round(s.u.filter((u) => u.phe === 1 && u.hp <= 0).reduce((t, u) => t + (u.trum ? 16 : 3) * (6 + u.c * 1.3), 0));
  function themXp(o, xp) {
    const cu = o.c;
    o.xp = Math.max(canXp(o.c), nguyen(o.xp, 0, 1e9)) + xp;
    while (o.c < 100 && o.xp >= canXp(o.c + 1)) o.c++;
    if (o.c >= 100) o.xp = canXp(100);
    return o.c - cu;
  }

  // ---------- Bang hội ----------
  // cong: cống hiến, giu: các thành đang giữ, ngay: ngày d đã làm được gì (v) và đã giữ thành chưa (giu).
  function chuanBang(b) {
    const ds = (a, kho, n) => [...new Set(Array.isArray(a) ? a : [])].filter((k) => typeof k === "string" && co(kho, k)).slice(0, n),
      v = b?.ngay?.v,
      tp = ds(b?.tp, D.TAM_PHAP, 3);
    return {
      ten: String((typeof b?.ten === "string" && b.ten.trim()) || "Bang Bắc Nam").slice(0, 18),
      mau: nguyen(b?.mau, 0, D.CO_BANG.mau.length - 1),
      hinh: nguyen(b?.hinh, 0, D.CO_BANG.hinh.length - 1),
      cong: nguyen(b?.cong, 0, 1e7),
      tp: Array.isArray(b?.tp) ? tp : ["khi", "luc", "thanh2"],
      giu: ds(b?.giu, D.THANH, 10),
      ngay: {
        d: nguyen(b?.ngay?.d, 0, 1e6),
        v: Object.fromEntries(Object.keys(D.VIEC_BANG).map((k) => [k, nguyen(v?.[k], 0, 99)])),
        giu: !!b?.ngay?.giu,
      },
    };
  }
  const boc = (ds, rn) => ds.splice(Math.floor(rn() * ds.length), 1)[0],
    viecBang = (ngay) => {
      const rn = ngau(ngay * 31 + 7),
        ds = Object.keys(D.VIEC_BANG);
      return [0, 1, 2].map(() => boc(ds, rn));
    };
  const vayThanh = (ngay, giu) =>
    giu.length
      ? boc(
          Object.keys(D.THANH).filter((k) => giu.includes(k)),
          ngau(ngay * 17 + 3),
        )
      : null; // thành bị vây hôm nay
  // Đội giữ thành, giữ cứ điểm: cấp 100, đồ Vô Song +16. Trả về đội và đồ đang mặc.
  function doDich({ chu, phai, bo, tp, luat = {}, suc, dong, hat }) {
    const mac = chuanDo(
        Object.fromEntries(Object.keys(O).map((o, i) => [o, { b: o === "pet" ? "doi" : bo[i % 3 ? 0 : 1], p: 5, c: D.CUONG }])),
      ),
      t = congDo(mac, [luat], tp),
      m = suc * (0.35 + dong * 0.13),
      c = suc * (0.6 + dong * 0.08);
    const ds = phai.flatMap((p, i) => {
      const n = taoNguoi(chuanNguoi({ p, ten: i ? "" : chu, nv: D.NV[(hat + i * 7) % 12] }), 100, t, i ? {} : { coThu: 1 });
      return i ? [n] : [n, taoThu("doi", 100, t)];
    });
    for (const u of ds) {
      u.max = Math.round(u.max * m);
      u.cong *= c;
    }
    return { ds, mac };
  }
  function doThanh(ma, dong = 5, vay = false) {
    const [, chu, phai, bo, tp, , luat, suc] = D.THANH[ma];
    return doDich({ chu, phai, bo, tp, luat, suc: suc * (vay ? 1.08 : 1), dong, hat: ma.length * 5 + ma.charCodeAt(0) });
  }

  // ---------- Quốc chiến ----------
  // Chiến dịch t: cu {cứ điểm: [nước giữ, quân 0..100]}, luot, nham: nơi địch sắp đánh, mau: máu đội mình 0..1, xong: null | 1 thắng | 0 hoà | -1 thua.
  const CU = Object.keys(D.CU_DIEM),
    QC_LUOT = 12,
    KINH = ["bac", "nam"],
    qcTuoi = (t, phe) => CU.filter((k) => t.cu[k][0] !== phe && D.CU_DIEM[k][6].some((x) => t.cu[x][0] === phe)); // nơi nước này đánh tới được
  function qcNham(t, phe, rn) {
    // máy thích nơi ít quân, nơi đang thuộc nước kia và kinh thành
    const ds = qcTuoi(t, phe);
    return ds.sort((a, b) => diemCu(t, b) - diemCu(t, a))[rn() < 0.7 ? 0 : Math.floor(rn() * ds.length)] ?? null;
  }
  const diemCu = (t, k) => 100 - t.cu[k][1] + (t.cu[k][0] >= 0 ? 15 : 0) + (KINH.includes(k) ? 20 : 0);
  function qcMoi(nuoc, rn = Math.random, thang = 0) {
    // thang: số chiến dịch đã thắng, càng thắng nhiều địch càng mạnh
    const t = {
      cu: Object.fromEntries(CU.map((k) => [k, [D.CU_DIEM[k][3], D.CU_DIEM[k][4]]])),
      luot: 1,
      mau: 1,
      xong: null,
      nham: null,
      kho: Math.min(10, thang),
    };
    t.nham = qcNham(t, 1 - nuoc, rn);
    return t;
  }
  function qcDem(t, nuoc) {
    return CU.filter((k) => t.cu[k][0] === nuoc).length;
  }
  // Hết một lượt. viec: {k: cứ điểm vừa đánh hoặc vừa giữ, thang, mau} hoặc null khi nghỉ. Trả về các tin chiến sự và quân công được.
  function qcQua(t, nuoc, viec, rn = Math.random) {
    const dich = 1 - nuoc,
      tin = [],
      ten = (k) => D.CU_DIEM[k][0],
      giu = !!viec && t.cu[viec.k][0] === nuoc;
    let cong = 0;
    const chiem = (k, phe) => {
        t.cu[k] = [phe, 45];
        if (k === KINH[dich]) t.xong = 1;
        if (k === KINH[nuoc]) t.xong = -1;
      },
      danh = (k, phe, mat) => {
        t.cu[k][1] -= Math.round(mat);
        const lay = t.cu[k][1] <= 0;
        if (lay) chiem(k, phe);
        tin.push([
          phe === nuoc ? 1 : -1,
          lay ? `${D.NUOC[phe][0]} chiếm được ${ten(k)}.` : `${D.NUOC[phe][0]} đánh ${ten(k)}, quân giữ còn ${t.cu[k][1]}.`,
        ]);
      };
    if (viec) {
      t.mau = kep(viec.mau, 0.1, 1);
      cong = viec.thang ? (KINH.includes(viec.k) && !giu ? 60 : 25) : 8;
      if (giu) {
        if (viec.thang) {
          t.cu[viec.k][1] = Math.min(100, t.cu[viec.k][1] + 15);
          tin.push([1, `Bạn giữ vững ${ten(viec.k)}.`]);
        } else {
          chiem(viec.k, dich);
          tin.push([-1, `${ten(viec.k)} rơi vào tay ${D.NUOC[dich][0]}.`]);
        }
      } else if (viec.thang) {
        chiem(viec.k, nuoc);
        tin.push([1, `Bạn chiếm được ${ten(viec.k)}!`]);
      } else {
        t.cu[viec.k][1] = Math.max(10, t.cu[viec.k][1] - 30);
        tin.push([0, `Bạn chưa hạ được ${ten(viec.k)}, quân giữ còn ${t.cu[viec.k][1]}.`]);
      }
    } else for (const k of CU) if (t.cu[k][0] === nuoc) t.cu[k][1] = Math.min(100, t.cu[k][1] + 12);
    t.mau = Math.min(1, t.mau + (viec ? 0.35 : 1));
    // quân ta tự đánh một nơi, rồi tới quân địch đánh nơi đã nhắm (nếu bạn không giữ ở đó)
    if (t.xong === null && viec) {
      const k = qcNham(t, nuoc, rn);
      if (k) danh(k, nuoc, 10 + rn() * 14);
    }
    if (t.xong === null && t.nham && !(giu && viec.k === t.nham) && qcTuoi(t, dich).includes(t.nham)) danh(t.nham, dich, 34 + rn() * 20);
    if (t.xong === null && ++t.luot > QC_LUOT) t.xong = Math.sign(qcDem(t, nuoc) - qcDem(t, dich));
    if (t.xong !== null) t.nham = null;
    else {
      for (const k of CU) if (t.cu[k][0] >= 0) t.cu[k][1] = Math.min(100, t.cu[k][1] + 4);
      t.nham = qcNham(t, dich, rn);
    }
    return { tin, cong };
  }
  // Đội trấn giữ (hoặc đội địch kéo tới, khi mình giữ): càng nhiều quân càng khó, chiến dịch càng về cuối càng gắt.
  function qcDich(t, k, nuoc, dong = 5, rn = Math.random) {
    const chu = t.cu[k][0],
      giu = chu === nuoc,
      quan = giu ? 60 : t.cu[k][1],
      bo = Object.keys(D.BO),
      tps = Object.keys(D.TRAN),
      phai = Object.keys(D.PHAI),
      phe = giu ? 1 - nuoc : chu,
      tuong = phe < 0 ? "Đầu Lĩnh Cướp" : D.NUOC[phe][4][Math.floor(rn() * 4)];
    return {
      tuong,
      ...doDich({
        chu: tuong,
        phai: [0, 1, 2, 3, 4].map(() => boc(phai, rn)),
        bo: [boc(bo, rn), boc(bo, rn)],
        tp: tps[Math.floor(rn() * tps.length)],
        suc: 0.62 + quan * 0.0032 + t.luot * 0.006 + t.kho * 0.025 + (KINH.includes(k) && !giu ? 0.06 : 0),
        dong,
        hat: Math.floor(rn() * 12),
      }),
    };
  }
  function chuanQc(q) {
    const t = q?.t,
      o = t && typeof t === "object" && t.cu,
      nuoc = q?.nuoc === 0 || q?.nuoc === 1 ? q.nuoc : null,
      ra = { nuoc, cong: nguyen(q?.cong, 0, 1e7), thang: nguyen(q?.thang, 0, 1e6), t: null };
    if (nuoc === null || !o || !CU.every((k) => Array.isArray(o[k]) && [-1, 0, 1].includes(o[k][0]) && Number.isFinite(o[k][1]))) return ra;
    ra.t = {
      cu: Object.fromEntries(CU.map((k) => [k, [o[k][0], nguyen(o[k][1], 1, 100)]])),
      luot: nguyen(t.luot, 1, QC_LUOT),
      mau: Number.isFinite(t.mau) ? kep(t.mau, 0.1, 1) : 1,
      xong: null,
      kho: nguyen(t.kho, 0, 10),
      nham: CU.includes(t.nham) ? t.nham : null,
    };
    return ra;
  }

  // Sát thương dự kiến của chiêu k lên x, chưa tính chí mạng và may rủi. Để người chơi thấy trước khi bấm.
  function uocTinh(s, u, x, k) {
    const C = CHIEU[k],
      hq = C.hq;
    if (!C.he || x.hp <= 0) return 0;
    let v = giaTri(u, x, C.he * cap(u, k), hq.xuyen) * (C.muc === "ngau" ? C.lan / song(s, x.phe).length : C.lan);
    if (hq.ket && x.hp < x.max * 0.35) v *= 1 + hq.ket;
    return Math.round(v);
  }

  // ---------- Võ Đài ----------
  // vd: { d: điểm, cao: bậc cao nhất từng tới, chuoi: thắng liền }
  const bacVoDai = (d) => D.VO_DAI.findLastIndex((b) => d >= b[1]);
  function chuanVoDai(v) {
    const d = nguyen(v?.d, 0, 99999);
    return { d, cao: Math.max(bacVoDai(d), nguyen(v?.cao, 0, D.VO_DAI.length - 1)), chuoi: nguyen(v?.chuoi, 0, 9999) };
  }
  // Tính điểm sau một trận, sửa thẳng vào vd. Thua thì không rớt khỏi bậc đang đứng. Trả về { diem, thuong: KNB lên bậc mới }.
  function quaVoDai(vd, thang) {
    const cu = vd.d,
      san = D.VO_DAI[bacVoDai(cu)][1];
    vd.chuoi = thang ? vd.chuoi + 1 : 0;
    vd.d = thang ? Math.min(99999, cu + 25 + Math.min(4, vd.chuoi - 1) * 5) : Math.max(san, cu - 15);
    let thuong = 0;
    for (const b = bacVoDai(vd.d); vd.cao < b;) thuong += D.VO_DAI[++vd.cao][3];
    return { diem: vd.d - cu, thuong };
  }
  function doVoDai(d, dong = 5, rn = Math.random) {
    const phai = Object.keys(D.PHAI),
      bo = Object.keys(BO),
      tps = Object.keys(D.TRAN),
      chu = D.TEN_BAN[Math.floor(rn() * D.TEN_BAN.length)];
    return {
      chu,
      ...doDich({
        chu,
        phai: [0, 1, 2, 3, 4].map(() => boc(phai, rn)),
        bo: [boc(bo, rn), boc(bo, rn)],
        tp: tps[Math.floor(rn() * tps.length)],
        suc: D.VO_DAI[bacVoDai(d)][2],
        dong,
        hat: Math.floor(rn() * 12),
      }),
    };
  }

  // ---------- Ngũ Hành Trận ----------
  // Năm cửa đi theo thứ tự tuỳ chọn. Qua cửa nào được ấn hành đó; ấn khắc hành của cửa đang đánh thì cả đội mạnh thêm. Mỗi ngày một cửa Thịnh.
  const NGU = Object.keys(D.HANH),
    AN = 0.25, // đánh đúng thế khắc: công, thủ của cả đội nhân thêm từng này
    themAn = (ds) => ds.map((u) => ({ ...u, cong: u.cong * (1 + AN), thu: u.thu * (1 + AN) })),
    cuaThinh = (ngay) => NGU[Math.floor(ngau(ngay * 13 + 1)() * 5)],
    anKhac = (an, h) => an.some((x) => D.KHAC[x] === h);
  function doCua(h, buoc, thinh, c, suc, dong = 5, rn = Math.random) {
    // buoc 0..4: cửa đi sau thì khó hơn. Bốn quái cùng hành, một con đứng đầu to khoẻ hơn.
    const kho = Object.keys(D.QUAI).filter((q) => D.QUAI[q].hanh === h && D.QUAI[q].mau < 5),
      manh = (0.35 + dong * 0.13) * (0.9 + c / 28) * (1 + buoc * 0.1) * (thinh ? 1.35 : 1),
      dau = (0.6 + dong * 0.08) * (1.15 + c / 200) * (1 + buoc * 0.08) * (thinh ? 1.25 : 1);
    return [0, 1, 2, 3].map((i) => {
      const u = taoQuai(kho[Math.floor(rn() * kho.length)], Math.max(5, c), suc, manh * (i ? 1 : 2.2), dau * (i ? 1 : 1.25));
      if (!i) u.ten = "Hộ Pháp " + D.HANH[h];
      return u;
    });
  }
  // Ma Tôn yếu đi theo số cửa đã đánh đúng thế khắc (dung 0..4).
  function doMaTon(dung, c, suc, dong = 5) {
    const u = taoQuai(
      "thienma",
      Math.max(5, c),
      suc,
      (0.35 + dong * 0.13) * (1 + c / 80) * (1 - dung * 0.09),
      (0.6 + dong * 0.08) * (1.5 + c / 90) * (1 - dung * 0.09),
    );
    return [{ ...u, ten: "Ngũ Hành Ma Tôn", hanh: "kim", xoay: 1 }];
  }
  const chuanNguHanh = (o) => ({ d: nguyen(o?.d, 0, 1e6), qua: nguyen(o?.qua, 0, 1e6), kl: nguyen(o?.kl, 0, 999) }); // d: ngày đã nhận thưởng, kl: ít hiệp nhất

  // ---------- Vạn Yêu Lục ----------
  const mocYeu = (q) => D.MOC_YEU[D.QUAI[q].mau > 5 ? "trum" : "thuong"],
    chuanYeu = (o) => Object.fromEntries(Object.keys(D.QUAI).flatMap((q) => (nguyen(o?.[q], 0, 1e6) ? [[q, nguyen(o[q], 0, 1e6)]] : [])));
  // Ghi quái vừa hạ trong ván s vào sổ. Trả về các mốc vừa đạt [[quái, số, KNB]].
  function ghiYeu(yeu, s) {
    const dat_ = [];
    for (const u of s.u)
      if (u.phe === 1 && u.q && u.hp <= 0) {
        const n = (yeu[u.q] = (yeu[u.q] || 0) + 1);
        for (const [m, k] of mocYeu(u.q)) if (n === m) dat_.push([u.q, m, k]);
      }
    return dat_;
  }

  // Kỳ ngộ: kn[i] là lựa chọn thứ mấy (1–3) ở chuyện thứ i, 0 là chưa gặp.
  const demDuc = (kn) => {
    const n = { nghia: 0, tri: 0, dung: 0, tong: 0 };
    D.KY_NGO.forEach((k, i) => {
      const c = k[5][kn[i] - 1];
      if (c) {
        n[c[1]]++;
        n.tong++;
      }
    });
    return n;
  };
  const coHieu = (k, kn) => {
    const n = demDuc(kn);
    return co(D.DANH_HIEU, k) && Object.entries(D.DANH_HIEU[k][1]).every(([d, x]) => n[d] >= x);
  };

  const PM = {
    theVan,
    uocTinh,
    bacVoDai,
    chuanVoDai,
    quaVoDai,
    doVoDai,
    AN,
    themAn,
    cuaThinh,
    anKhac,
    doCua,
    doMaTon,
    chuanNguHanh,
    mocYeu,
    chuanYeu,
    ghiYeu,
    demDuc,
    coHieu,
    dongCua,
    doBan,
    chuanBang,
    viecBang,
    vayThanh,
    doThanh,
    QC_LUOT,
    qcTuoi,
    qcMoi,
    qcDem,
    qcQua,
    qcDich,
    chuanQc,
    epDuoc,
    O_BO,
    LEN,
    canXp,
    diemMon,
    sucDo,
    chuanDo,
    chuanNguoi,
    congDo,
    taoNguoi,
    taoThu,
    taoQuai,
    vanMoi,
    song,
    nguoiDi,
    dungDuoc,
    nham,
    khac,
    giaTri,
    ra,
    hiep,
    CAP_KN,
    diemTn,
    diemKn,
    tnCua,
    knCua,
    tdCua,
    tuDong,
    tong,
    mayNghi,
    gCap,
    doPhuBan,
    trumNgay,
    diemTrum,
    HAN_NGAY,
    doThap,
    doHam,
    ngau,
    xpTran,
    themXp,
  };
  goc.KH = PM;
  if (typeof module !== "undefined") module.exports = PM;
})(typeof window === "undefined" ? globalThis : window);
