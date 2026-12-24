// Luật của Hòn Đảo Sinh Tồn, chạy được trong Node. Một con vật là { loai, lon: 0..1, mau, suc, doi, khat, chay (máu mất mỗi giây), doc, choang, cham, gay (giây chân gãy còn lại), bun (giây lớp bùn còn dính), gia: 0..1 (từ Đầu đàn tới Lão làng), bn: { k, n } bản năng đang làm, tho: 0..100 hơi thở khi lặn, dot: [mã đột biến], bu: { … } }.
(function (root, tao) {
  if (typeof module !== "undefined") module.exports = tao(require("./du-lieu/tat-ca.js"));
  else root.Luat = tao({ LOAI, DOT_BIEN, MON, DAO, BAN_NANG });
})(typeof window === "undefined" ? globalThis : window, ({ LOAI, DOT_BIEN, MON, DAO, BAN_NANG }) => {
  const kep = (x, a, b) => Math.max(a, Math.min(b, x));
  // Bốn giai đoạn. Mỗi giai đoạn sau mở một kỹ năng và cho chọn một đột biến.
  const GIAI_DOAN = [
    { ten: "Con non", tu: 0 },
    { ten: "Thiếu niên", tu: 0.25 },
    { ten: "Trưởng thành", tu: 0.6 },
    { ten: "Đầu đàn", tu: 1 },
  ];
  const giaiDoan = (lon) => (lon >= 1 ? 3 : lon >= 0.6 ? 2 : lon >= 0.25 ? 1 : 0);
  const LON_HET = 15 * 60; // giây để lớn hết cỡ khi không ăn đủ món; ăn đủ ba món thì còn khoảng một nửa
  const GIA_HET = 10 * 60; // giây sống ở mức Đầu đàn để thành Lão làng, ăn đủ món thì còn khoảng một nửa
  const DOI_HET = 480,
    KHAT_HET = 360,
    NHO_MON = 240; // giây: no tới đói lả, no nước tới khát khô, thời gian một món còn tác dụng

  // Con to thì lúc mới nở càng bé so với bố mẹ.
  const coNguoi = (loai, lon) => {
    const d = kep(0.42 - 0.065 * Math.log10(LOAI[loai].nang), 0.13, 0.42);
    return d + (1 - d) * Math.pow(lon, 0.85);
  };
  const he = (con, k, mac = 1) =>
    (con.dot || []).reduce((s, d) => {
      const h = DOT_BIEN[d]?.h[k];
      return h === undefined ? s : k === "giap" ? s + h : s * h;
    }, mac);
  // Chỉ số lúc này: tính từ độ lớn, đột biến, thế đang dùng (bu) và chấn thương.
  function chiSo(con) {
    const L = LOAI[con.loai],
      bu = con.bu || {},
      dd = giaiDoan(con.lon) === 3 ? 1.1 : 1,
      k = con.kim || 1,
      gia = con.gia || 0; // càng già càng lực lưỡng, chỉ chậm đi chút ít
    return {
      mau: Math.round(L.mau * (0.14 + 0.86 * Math.pow(con.lon, 1.15)) * he(con, "mau") * dd * k * (1 + 0.15 * gia)),
      can: L.can * (0.18 + 0.82 * con.lon) * he(con, "can") * dd * k * (bu.can || 1) * (1 + 0.12 * gia),
      chay:
        L.chay *
        (0.68 + 0.32 * Math.min(1, con.lon * 1.6)) *
        he(con, "toc") *
        (bu.toc || 1) *
        (con.gay > 0 ? 0.5 : con.cham > 0 ? 0.6 : 1) *
        (con.doc > 0 ? 0.85 : 1) *
        (1 - 0.04 * gia),
      di: L.di * (0.62 + 0.38 * con.lon),
      suc: 100 * he(con, "suc"),
      giap: 1 - (1 - (L.giap || 0)) * (1 - he(con, "giap", 0)) * (1 - (bu.giap || 0)),
      nang: L.nang * Math.pow(coNguoi(con.loai, con.lon), 2.4) * (1 + 0.15 * gia),
      co: coNguoi(con.loai, con.lon) * (1 + 0.06 * gia),
    };
  }
  const suc = (con) => {
    const c = chiSo(con);
    return Math.sqrt(c.mau * c.can);
  }; // sức mạnh, để thú máy so đánh hay chạy
  const taoCon = (loai, lon, dot = []) => {
    const con = {
      loai,
      lon,
      dot,
      doi: 80,
      khat: 80,
      chay: 0,
      doc: 0,
      choang: 0,
      cham: 0,
      gay: 0,
      bun: 0,
      gia: 0,
      tho: 100,
      bu: null,
      mon: {},
      hoi: [0, 0, 0],
    };
    con.mau = chiSo(con).mau;
    con.suc = chiSo(con).suc;
    return con;
  };
  const soMon = (con) => LOAI[con.loai].mon.filter((m) => con.mon[m] > 0).length;

  // Một nhịp sống. o: { chay: 0..1 gắng sức, nghi, boi, lan, bay, nhanh: số nhân lớn, doi: số nhân đói khát, mua }. Trả về danh sách việc vừa xảy ra: "doan" (lên giai đoạn), "lao" (thành Lão làng), "chet".
  function song(con, dt, o = {}) {
    const viec = [],
      c = chiSo(con),
      truoc = giaiDoan(con.lon),
      L = LOAI[con.loai],
      kho = o.doi ?? 1;
    if (con.mau <= 0) return viec;
    con.doi = Math.max(0, con.doi - (100 / DOI_HET) * dt * kho * he(con, "doi") * (o.nghi ? 0.6 : 1 + (o.chay || 0) * 0.5));
    con.khat = Math.max(0, con.khat - (100 / KHAT_HET) * dt * kho * he(con, "khat") * (o.nghi ? 0.6 : 1 + (o.chay || 0) * 0.6));
    for (const m in con.mon) con.mon[m] = Math.max(0, con.mon[m] - dt);
    const ton = (o.chay || 0) * 7 + (o.boi && !L.boi ? 3 : 0) + (o.bay ? 1.6 : 0);
    con.suc = kep(con.suc + (ton ? -ton : (o.nghi ? 22 : 10) * (con.khat > 0 ? 1 : 0.4)) * dt, 0, c.suc);
    // mất máu: đói lả, khát khô, chảy máu (chạy thì ra nhiều hơn), độc
    let mat =
      (con.doi <= 0 ? c.mau * 0.006 : 0) + (con.khat <= 0 ? c.mau * 0.009 : 0) + con.chay * (1 + (o.chay || 0)) + con.doc * he(con, "doc");
    if (o.boi && !L.boi && con.suc <= 0) mat += c.mau * 0.02; // kiệt sức giữa dòng thì chết đuối
    if (con.bun > 0) con.bun = Math.max(0, con.bun - dt * (o.boi ? 60 : o.mua ? 4 : 1)); // bùn trôi khi bơi hay gặp mưa
    const lanh = he(con, "hoi") * (o.nghi ? 3 : 1) * (con.bun > 0 ? 1.5 : 1);
    con.chay = Math.max(0, con.chay - (con.chay * 0.1 + c.mau * 0.0006) * lanh * dt);
    con.doc = Math.max(0, con.doc - (con.doc * 0.08 + c.mau * 0.0005) * dt);
    if (con.doc < 0.05) con.doc = 0;
    if (con.chay < 0.05) con.chay = 0;
    if (!mat && con.doi > 15 && con.khat > 15) con.mau = Math.min(c.mau, con.mau + c.mau * 0.004 * lanh * dt);
    con.mau = Math.min(c.mau, con.mau - mat * dt);
    for (const k of ["choang", "cham"]) con[k] = Math.max(0, con[k] - dt);
    con.gay = Math.max(0, con.gay - lanh * dt);
    con.tho = kep(con.tho + (o.lan ? -100 / L.lan : 30) * dt, 0, 100);
    con.hoi = con.hoi.map((t) => Math.max(0, t - dt));
    if (con.bu && (con.bu.con -= dt) <= 0) con.bu = null;
    if (con.lon < 1 && con.doi > 0 && con.khat > 0) {
      const cu = c.mau;
      con.lon = Math.min(1, con.lon + (dt / LON_HET) * (1 + 0.4 * soMon(con)) * he(con, "lon") * (o.nhanh ?? 1));
      con.mau += chiSo(con).mau - cu; // lớn thêm thì máu tăng theo
      if (giaiDoan(con.lon) > truoc) viec.push("doan");
    } else if (con.gia < 1 && con.doi > 0 && con.khat > 0) {
      con.gia = Math.min(1, con.gia + (dt / GIA_HET) * (1 + 0.4 * soMon(con)) * (o.nhanh ?? 1));
      if (con.gia >= 1) viec.push("lao");
    }
    if (con.mau <= 0) {
      con.mau = 0;
      viec.push("chet");
    }
    return viec;
  }

  // Dùng kỹ năng thứ i được không: undefined là được, không thì là lý do.
  function vuong(con, i) {
    const k = LOAI[con.loai].ky[i];
    if (giaiDoan(con.lon) < i) return `Mở khi thành ${GIAI_DOAN[i].ten}`;
    if (con.hoi[i] > 0) return "Chưa hồi xong";
    if (con.suc < k.suc) return "Hết sức, đi chậm lại hoặc nằm nghỉ";
    if (con.choang > 0) return "Đang choáng";
  }
  const dung = (con, i) => {
    const k = LOAI[con.loai].ky[i];
    con.suc -= k.suc;
    con.hoi[i] = k.hoi;
    return k;
  };
  // Thế và tiếng gầm: đổi chỉ số trong k.t giây.
  function doiThe(con, k) {
    con.bu = { con: k.t, dai: k.t, can: k.can, toc: k.toc, giap: k.giap, an: k.an, cui: k.cui };
    const c = chiSo(con);
    if (k.hoiMau) con.mau = Math.min(c.mau, con.mau + c.mau * k.hoiMau);
    if (k.hoiSuc) con.suc = Math.min(c.suc, con.suc + k.hoiSuc);
  }
  // Đòn k của a trúng b. luc: có {nuoc, bay, rinh} lúc ra đòn, dau: số nhân theo mức khó của đảo. Trả về máu mất.
  function trung(a, b, k, luc = {}) {
    const ca = chiSo(a),
      cb = chiSo(b),
      lon = ca.nang / cb.nang;
    let x = (k.x || 1) * (luc.nuoc && k.nuoc ? k.nuoc : 1) * (luc.bay && k.bayManh ? k.bayManh : 1) * (luc.rinh && k.anManh ? k.anManh : 1);
    if (k.choangManh && b.choang > 0) x *= k.choangManh;
    if (k.ketLieu && b.mau < cb.mau / 3) x *= k.ketLieu;
    const m = Math.max(1, ca.can * x * (luc.dau || 1) * (1 - cb.giap));
    b.mau = Math.max(0, b.mau - m);
    const lonA = 0.3 + 0.7 * a.lon;
    if (k.mau) b.chay = Math.min(cb.mau * 0.04, b.chay + k.mau * 0.35 * lonA);
    if (k.doc) b.doc = Math.min(cb.mau * 0.04, b.doc + (k.doc * 0.6 + (k.docPhan || 0) * cb.mau) * lonA);
    if (k.choang && lon > 0.12) b.choang = Math.max(b.choang, k.choang * Math.min(1, 0.4 + lon * 0.5)); // con quá to thì không choáng
    if (k.choang && lon > 2 && !LOAI[b.loai].bay) b.gay = Math.max(b.gay, 40); // bị con to gấp đôi quật ngã thì gãy chân
    if (k.cham) b.cham = Math.max(b.cham, k.cham);
    return m;
  }

  // Chạm đất ở tốc độ v (m/s, đo vuông góc với mặt đất). Con nhẹ chịu được cú ngã cao hơn. Trả về máu mất.
  function nga(con, v) {
    const c = chiSo(con),
      qua = v - (12 - 1.3 * Math.log10(c.nang + 1));
    if (qua <= 0) return 0;
    const m = c.mau * Math.min(1, qua * 0.07);
    con.mau = Math.max(0, con.mau - m);
    if (qua > 1.5) con.gay = Math.max(con.gay, 60);
    return m;
  }
  // Tốc độ bật lên khi nhảy: con càng nặng nhảy càng thấp.
  const nhay = (con) => 6.6 - 0.8 * Math.log10(chiSo(con).nang + 1);

  // ---------- Ăn uống ----------
  // Món này con vật có ăn được không: thịt thì loài ăn thịt nào cũng ăn, cây thì loài ăn cỏ nào cũng ăn, ăn đúng ba món mới lớn nhanh.
  const THIT = ["long", "thu", "bo", "ca"],
    anDuoc = (loai, mon) => {
      const a = LOAI[loai].an;
      return a === "tap" || (a === "thit") === THIT.includes(mon);
    };
  const daDay = (con) => chiSo(con).nang * 0.12 + 0.3; // kg thịt đủ no
  // Ăn trong dt giây. con_: số kg còn lại (cây thì vô hạn). Trả về số kg đã ăn.
  function anMon(con, mon, dt, con_ = Infinity) {
    const day = daDay(con),
      kg = Math.min(day * 0.14 * dt, con_);
    con.doi = Math.min(100, con.doi + (kg / day) * 100);
    if (LOAI[con.loai].mon.includes(mon)) con.mon[mon] = Math.min(NHO_MON, (con.mon[mon] || 0) + (kg / day) * NHO_MON * 2.5);
    return kg;
  }
  const uong = (con, dt) => {
    con.khat = Math.min(100, con.khat + 16 * dt);
  };

  // ---------- Đột biến, đời sau ----------
  const baDotBien = (con, rnd) => {
    const ds = Object.keys(DOT_BIEN).filter((d) => !con.dot.includes(d));
    for (let i = ds.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [ds[i], ds[j]] = [ds[j], ds[i]];
    }
    return ds.slice(0, 3);
  };
  const doiSau = (con, rnd) => taoCon(con.loai, 0.15, con.dot.length ? [con.dot[Math.floor(rnd() * con.dot.length)]] : []); // con cái giữ một đột biến của bố mẹ
  // Kêu doạ thì con kia có sợ không. tl: sức mình chia sức nó, bay: số con theo mình, mau: phần máu nó còn lại. Càng đông, nó càng yếu thì càng dễ sợ.
  const soDoa = (tl, bay, mau) => tl * (1 + 0.15 * Math.min(4, bay)) * (1.35 - 0.6 * mau) >= 1;
  // ---------- Bản năng ----------
  // Con mới nở được dạy lần lượt uống, ăn, tìm chỗ trú; sau đó bốc ngẫu nhiên trong những việc hợp loài và hợp tuổi, không lặp lại việc vừa xong.
  const DAU_DOI = ["uong", "no", "tru"];
  const banNangHop = (con, boi = {}) => Object.keys(BAN_NANG).filter((k) => BAN_NANG[k].hop?.(LOAI[con.loai], con, boi) ?? true);
  function banNangMoi(con, rnd, boi = {}, tranh = con.bn?.k) {
    const ds = banNangHop(con, boi).filter((k) => k !== tranh && !(k === "mon" && soMon(con) === 3)),
      dau = con.lon < 0.25 && DAU_DOI[con.bx || 0];
    con.bn = { k: dau && dau !== tranh && ds.includes(dau) ? dau : ds[Math.floor(rnd() * ds.length)], n: 0 };
    return con.bn;
  }
  // Vừa làm được việc k. dat: đặt thẳng số đã có thay vì cộng thêm. Xong thì trả về hổ phách được thưởng, chưa xong thì 0.
  function ghiBanNang(con, k, n = 1, dat = false) {
    const b = con.bn;
    if (!b || b.k !== k || b.n >= BAN_NANG[k].can) return 0;
    b.n = Math.min(BAN_NANG[k].can, dat ? Math.max(b.n, n) : b.n + n);
    if (b.n < BAN_NANG[k].can) return 0;
    con.bx = (con.bx || 0) + 1;
    return BAN_NANG[k].tien;
  }
  // Làm xong một bản năng thì lớn thêm chút ít. Trả về true nếu vì thế mà lên giai đoạn.
  function lonThem(con) {
    const g = giaiDoan(con.lon),
      cu = chiSo(con).mau;
    if (con.lon < 1) con.lon = Math.min(1, con.lon + 0.015);
    else con.gia = Math.min(0.999, con.gia + 0.03); // bước cuối luôn để song() báo
    con.mau += chiSo(con).mau - cu;
    return giaiDoan(con.lon) > g;
  }
  // Thú chúa: con già khoẻ khác thường, ngang sức người chơi tới gấp rưỡi, không có con nào vừa thì lấy loài gần sức nhất. Trả về tên loài.
  function chonChua(con, rnd) {
    const toi = suc(con),
      ds = Object.keys(LOAI)
        .filter((k) => k !== con.loai && LOAI[k].an !== "co" && !LOAI[k].boi && !LOAI[k].bay)
        .map((k) => [k, suc(taoChua(k)) / toi]);
    const vua = ds.filter(([, t]) => t > 0.8 && t < 1.6);
    return vua.length
      ? vua[Math.floor(rnd() * vua.length)][0]
      : ds.sort((a, b) => Math.abs(Math.log(a[1])) - Math.abs(Math.log(b[1])))[0][0];
  }
  const taoChua = (loai) => Object.assign(taoCon(loai, 1, ["mau", "giap", "mui"]), { gia: 1 });
  // Kỷ lục từng loài. Trả về những mục vừa vượt.
  function ghiKyLuc(so, con) {
    const cu = so[con.loai] || {},
      moi = { lau: Math.round(con.tuoi || 0), ha: con.ha || 0, doi: con.doi_ || 1, g: con.gia >= 1 ? 4 : giaiDoan(con.lon) },
      vuot = Object.keys(moi).filter((k) => moi[k] > (Number(cu[k]) || 0));
    so[con.loai] = Object.fromEntries(Object.keys(moi).map((k) => [k, Math.max(moi[k], Number(cu[k]) || 0)]));
    return vuot;
  }

  // Bản lưu do người chơi sửa hoặc hỏng thì bỏ.
  function docLuu(o) {
    if (!o || !LOAI[o.loai] || !(Number.isFinite(o.lon) && o.lon >= 0 && o.lon <= 1)) return null;
    const con = taoCon(
        o.loai,
        o.lon,
        (Array.isArray(o.dot) ? o.dot : []).filter((d, i, a) => DOT_BIEN[d] && a.indexOf(d) === i).slice(0, 5),
      ),
      c = chiSo(con),
      so = (v, a, b, m) => (Number.isFinite(v) ? kep(v, a, b) : m);
    Object.assign(con, {
      mau: so(o.mau, 1, c.mau, c.mau),
      doi: so(o.doi, 0, 100, 60),
      khat: so(o.khat, 0, 100, 60),
      suc: c.suc,
      gay: so(o.gay, 0, 60, 0),
      gia: o.lon >= 1 ? so(o.gia, 0, 1, 0) : 0,
    });
    con.mau = so(o.mau, 1, chiSo(con).mau, chiSo(con).mau);
    for (const m of LOAI[o.loai].mon) con.mon[m] = so(o.mon?.[m], 0, NHO_MON, 0);
    return Object.assign(con, {
      x: so(o.x, -600, 600, null),
      z: so(o.z, -600, 600, null),
      tuoi: so(o.tuoi, 0, 1e7, 0),
      ha: so(o.ha, 0, 1e6, 0),
      doi_: so(o.doi_, 1, 999, 1),
      gio: so(o.gio, 0, 24, 8),
      cho: so(o.cho, 0, 5, 0),
      to: !!o.to,
      dao: Object.hasOwn(DAO, o.dao) ? o.dao : "hoang",
      bx: so(o.bx, 0, 1e6, 0),
      bn: o.bn && Object.hasOwn(BAN_NANG, o.bn.k) ? { k: o.bn.k, n: so(o.bn.n, 0, BAN_NANG[o.bn.k].can, 0) } : null,
    });
  }
  return {
    GIAI_DOAN,
    LON_HET,
    GIA_HET,
    NHO_MON,
    THIT,
    giaiDoan,
    coNguoi,
    chiSo,
    suc,
    taoCon,
    soMon,
    song,
    vuong,
    dung,
    doiThe,
    trung,
    nga,
    nhay,
    anDuoc,
    daDay,
    anMon,
    uong,
    soDoa,
    baDotBien,
    doiSau,
    docLuu,
    banNangHop,
    banNangMoi,
    ghiBanNang,
    lonThem,
    chonChua,
    taoChua,
    ghiKyLuc,
    he,
    MON,
  };
});
