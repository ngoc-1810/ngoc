// Khu Vườn Thiên Đường: luật. Hàm thuần: nhận vườn v và giờ t (giây), không đọc đồng hồ, không vẽ. Mỗi việc trả về null nếu không làm được.
((goc) => {
  const D = goc.VMD || require("./du-lieu/tat-ca.js"),
    { CAY, CHAU, MAY, MON, LAI } = D,
    co = Object.hasOwn,
    laMon = (k) => co(CAY, k) || co(MON, k) || co(LAI, k),
    so = (v, a, b, m) => (Number.isFinite(v) && v >= a && v <= b ? v : m),
    nguyen = (v, a, b, m) => (Number.isInteger(v) ? so(v, a, b, m) : m);
  const THU = 480,
    BAY = 150; // giây chờ giữa hai lần bạn nhỏ tặng quà, hai lần hộp quà bay qua
  const ngau = (v) => (v.hat = (v.hat * 16807) % 2147483647) / 2147483647,
    MAY_KHOA = Object.keys(MAY).filter((k) => !D.GIA.may[k]), // tầng mới chỉ có xưởng, chậu cho sẵn
    CHAU_KHOA = Object.keys(CHAU).filter((k) => !D.GIA.chau[k]),
    // Số trong [0, 1) tính từ hai số nguyên: hàng xóm và Hội vườn máy nào cũng ra giống nhau
    bam = (a, b) => {
      let x = Math.imul(a + 1, 2654435761) ^ Math.imul(b + 7, 1597334677);
      x = Math.imul(x ^ (x >>> 15), 2246822519);
      return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
    };
  // Món phải mở bằng vàng: loai là ô trong D.GIA (cay, chau, may, do, hay tên ô trong D.CANH; màu mây là may_mau)
  const giaMo = (loai, k) => (co(D.GIA, loai) && co(D.GIA[loai], k) ? D.GIA[loai][k] : 0),
    coMo = (v, loai, k) => !giaMo(loai, k) || !!v.mo[loai + "/" + k];
  function moKhoa(v, loai, k) {
    const g = giaMo(loai, k);
    if (!g || coMo(v, loai, k) || v.vang < g) return null;
    v.vang -= g;
    v.mo[loai + "/" + k] = 1;
    return { vang: -g };
  }
  const moHet = (v) => {
    for (const l in D.GIA) for (const k in D.GIA[l]) v.mo[l + "/" + k] = 1;
  };
  const DO_DAU = [
    ["den", "gieng"],
    ["coi", "chim"],
    ["dai", "du"],
    ["tuong", "cong"],
    ["leu", "dan"],
  ];
  const tangMoi = (i) => ({
    o: Array.from({ length: D.O }, () => ({ c: CHAU_KHOA[i % CHAU_KHOA.length], k: null, t: 0, xong: 0, n: 0, w: 0, b: -1 })),
    m: MAY_KHOA[i % MAY_KHOA.length],
    h: [],
    d: DO_DAU[i % DO_DAU.length].slice(),
    s: 0, // sao chậu
    x: 0, // cấp xưởng
  });
  const soCho = (g) => D.CHO + g.x; // số món xưởng nhận cùng lúc
  // Tác dụng k của đồ bày trên tầng g
  const bay = (g, k) => g.d.reduce((s, d) => s + (D.DO[d][2][k] || 0), 0);
  const TK = ["don", "khi", "ban", "giup", "lien", "dem", "hoi"]; // các số cộng dồn cho huy hiệu
  function moi(t, hat = 1) {
    const v = {
      v: 1,
      hat,
      vang: 100,
      diem: 0,
      kho: {},
      bo: D.BO.map(() => 0),
      tang: [0, 1, 2].map(tangMoi),
      don: [],
      khi: null,
      canh: { may: 0, troi: 0, rao: 3, thu: 0, ao: 0, toc: 0, non: 0, lung: 0, tay: 0 },
      viec: { ngay: 0, dem: {}, qua: 0 },
      st: {},
      thuT: 0, // giờ bạn nhỏ có quà tiếp
      bayT: t + 60, // giờ hộp quà bay ngang trời lần tới
      than: D.KHACH.map(() => 0), // số đơn đã giao cho từng khách
      hut: 0, // số lần có cơ hội mà chưa ra hoa lai
      moi: 1,
      mo: {}, // món đã mở bằng vàng, mã dạng "cay/xoai"
      boT: D.BO.map(() => 0), // tổng số bọ từng bắt, vì v.bo bị tiêu khi lên sao
      tk: Object.fromEntries(TK.map((k) => [k, 0])),
      sap: Array(D.SAP).fill(null), // gian hàng: { k, n, v, xong } hoặc null
      hoi: { tuan: 0, d: 0, qua: 0, cap: 1, ngay: 0 }, // ngay: vào hội từ ngày thứ mấy của tuần
      hx: { ky: 0, d: D.HANG_XOM.map(() => []) }, // đã giúp gì cho từng hàng xóm trong kỳ này
      dem: 0, // số ván Bắt bọ đêm đã nhận thưởng hôm nay
      huy: {},
    };
    v.kho.hong = 4;
    donMoi(v, t);
    return v;
  }
  // Đọc bản lưu: thứ gì hỏng thì bỏ riêng thứ đó, không mất cả vườn.
  function doc(x, t) {
    const v = moi(t, nguyen(x?.hat, 1, 2147483646, 1 + (Math.floor(t) % 1e9)));
    if (!x || typeof x !== "object" || x.v !== 1) return v;
    v.vang = Math.floor(so(x.vang, 0, 1e12, 100));
    v.diem = Math.floor(so(x.diem, 0, 1e12, 0));
    v.moi = x.moi ? 1 : 0;
    v.thuT = so(x.thuT, 0, t + THU, 0);
    v.bayT = so(x.bayT, 0, t + BAY, t + 60);
    v.kho = {};
    for (const k in x.kho || {}) if (laMon(k) && nguyen(x.kho[k], 1, 1e9, 0)) v.kho[k] = x.kho[k];
    v.bo = D.BO.map((_, i) => nguyen(x.bo?.[i], 0, 1e9, 0));
    v.than = D.KHACH.map((_, i) => nguyen(x.than?.[i], 0, 1e9, 0));
    v.hut = nguyen(x.hut, 0, 99, 0);
    if (Array.isArray(x.tang) && x.tang.length)
      v.tang = x.tang.slice(0, D.TANG).map((g, i) => {
        const m = tangMoi(i);
        if (co(MAY, g?.m)) m.m = g.m;
        m.s = nguyen(g?.s, 0, D.GIA_SAO.length, 0);
        m.x = nguyen(g?.x, 0, D.GIA_XUONG.length, 0);
        m.d = m.d.map((d, j) => (co(D.DO, g?.d?.[j]) ? g.d[j] : d));
        m.o.forEach((o, j) => {
          const y = g?.o?.[j];
          if (!y) return;
          if (co(CHAU, y.c)) o.c = y.c;
          if (co(CAY, y.k) && Number.isFinite(y.t) && Number.isFinite(y.xong))
            Object.assign(o, {
              k: y.k,
              t: Math.min(y.t, t),
              xong: Math.min(y.xong, t + CAY[y.k][1]),
              n: nguyen(y.n, 0, 9e9, 0),
              w: y.w ? 1 : 0,
              am: y.am ? 1 : 0,
              b: nguyen(y.b, -1, D.BO.length - 1, -1),
            });
        });
        m.h = (Array.isArray(g?.h) ? g.h : [])
          .slice(0, soCho(m))
          .filter((h) => co(MON, h?.k) && MON[h.k][6] === m.m && Number.isFinite(h.xong))
          .map((h) => ({ k: h.k, xong: Math.min(h.xong, t + soCho(m) * MON[h.k][2]) }));
        return m;
      });
    for (const k in v.canh) v.canh[k] = nguyen(x.canh?.[k], 0, D.CANH[k].ds.length - 1, v.canh[k]);
    if (x.viec && Number.isInteger(x.viec.ngay)) {
      v.viec.ngay = x.viec.ngay;
      v.viec.qua = nguyen(x.viec.qua, 0, 2 ** Object.keys(D.VIEC).length - 1, 0);
      for (const k in D.VIEC) if (nguyen(x.viec.dem?.[k], 1, 1e6, 0)) v.viec.dem[k] = x.viec.dem[k];
    }
    for (const k in x.st || {}) if (laMon(k) && nguyen(x.st[k], 1, 1e9, 0)) v.st[k] = x.st[k];
    const hopDon = (d) =>
      d &&
      Array.isArray(d.c) &&
      d.c.length &&
      d.c.every((c) => Array.isArray(c) && (co(CAY, c[0]) || co(MON, c[0])) && nguyen(c[1], 1, 99, 0));
    v.don = (Array.isArray(x.don) ? x.don : [])
      .filter(hopDon)
      .slice(0, 5)
      .map((d) => ({
        ai: nguyen(d.ai, 0, D.KHACH.length - 1, 0),
        c: d.c.slice(0, 3),
        v: nguyen(d.v, 1, 1e6, 10),
        t: so(d.t, 0, t + 60, 0),
      }));
    v.khi = hopDon(x.khi)
      ? {
          c: x.khi.c.slice(0, 6).map((c) => [c[0], c[1], c[2] ? 1 : 0]),
          v: nguyen(x.khi.v, 1, 1e7, 100),
          het: so(x.khi.het, 0, t + 14400, 0),
        }
      : null;
    for (const l in D.GIA) for (const k in D.GIA[l]) if (x.mo?.[l + "/" + k]) v.mo[l + "/" + k] = 1;
    v.boT = D.BO.map((_, i) => Math.max(v.bo[i], nguyen(x.boT?.[i], 0, 1e9, 0)));
    for (const k of TK) v.tk[k] = nguyen(x.tk?.[k], 0, 1e9, 0);
    if (!x.tk) v.tk.don = v.than.reduce((a, b) => a + b, 0); // bản lưu cũ chưa đếm riêng: lấy theo độ thân
    v.sap = Array.from({ length: nguyen(x.sap?.length, D.SAP, D.SAP + D.GIA_SAP.length, D.SAP) }, (_, i) => {
      const s = x.sap?.[i];
      return s && laMon(s.k) && nguyen(s.n, 1, 10, 0) && nguyen(s.v, 1, 1e7, 0) && Number.isFinite(s.xong)
        ? { k: s.k, n: s.n, v: s.v, xong: Math.min(s.xong, t + 10800) }
        : null;
    });
    v.hoi = {
      tuan: nguyen(x.hoi?.tuan, 0, 1e6, 0),
      d: nguyen(x.hoi?.d, 0, 1e9, 0),
      qua: nguyen(x.hoi?.qua, 0, 2 ** D.HOI_MOC.length - 1, 0),
      cap: nguyen(x.hoi?.cap, 1, 1e6, 1),
      ngay: nguyen(x.hoi?.ngay, 0, 6, 0),
    };
    v.hx = {
      ky: nguyen(x.hx?.ky, 0, 1e9, 0),
      d: D.HANG_XOM.map((_, i) =>
        (Array.isArray(x.hx?.d?.[i]) ? x.hx.d[i] : []).filter((n) => nguyen(n, 0, 999, -1) >= 0).slice(0, D.GIUP),
      ),
    };
    v.dem = nguyen(x.dem, 0, D.DEM, 0);
    for (const k in D.HUY) if (nguyen(x.huy?.[k], 1, 3, 0)) v.huy[k] = x.huy[k];
    v.hat = nguyen(x.hat, 1, 2147483646, v.hat);
    donMoi(v, t);
    return v;
  }
  const gia = (k) => (co(CAY, k) ? CAY[k][2] : co(LAI, k) ? LAI[k][6] : MON[k][3]),
    ten = (k) => (CAY[k] || LAI[k] || MON[k])[0],
    chin = (o, t) => !!o.k && t >= o.xong,
    giaiDoan = (o, t) => {
      if (!o.k) return 0;
      const p = (t - o.t) / Math.max(1, o.xong - o.t);
      return p >= 1 ? 4 : p > 0.6 ? 3 : p > 0.25 ? 2 : 1;
    };
  const coBo = (o, t) => o.b >= 0 && giaiDoan(o, t) >= 2,
    them = (v, k, n) => {
      v.kho[k] = (v.kho[k] || 0) + n;
      if (v.kho[k] <= 0) delete v.kho[k];
      if (n > 0) v.st[k] = (v.st[k] || 0) + n;
    },
    dem = (v, k, n = 1) => {
      v.viec.dem[k] = (v.viec.dem[k] || 0) + n;
    };
  const capCua = (diem) => Math.floor(Math.sqrt(diem / 40)) + 1,
    danh = (cap) => D.DANH[Math.min(D.DANH.length - 1, Math.floor(cap / 6))],
    thuong = (v, vang, diem) => {
      const c = capCua(v.diem);
      v.vang += vang;
      v.diem += diem;
      return { vang, diem, len: capCua(v.diem) > c ? capCua(v.diem) : 0 };
    };

  // ---------- Thời tiết và lai giống ----------
  // Trời lúc t: chỉ tính từ giờ nên máy nào cũng ra giống nhau. het: lúc đổi trời.
  function troi(t) {
    const i = Math.floor(t / D.LAU_TROI),
      ds = Object.keys(D.TROI).flatMap((k) => Array(D.TROI[k][2]).fill(k));
    return { k: ds[(((Math.imul(i + 1, 2654435761) >>> 0) ^ (i * 31)) >>> 9) % ds.length], het: (i + 1) * D.LAU_TROI };
  }
  // Mưa tưới mọi cây chưa tưới, trả về số cây.
  function mua(v, t) {
    if (troi(t).k !== "mua") return 0;
    let n = 0;
    for (const g of v.tang)
      for (const o of g.o)
        if (o.k && !o.w && !chin(o, t)) {
          uot(g, o, t);
          n++;
        }
    if (n) dem(v, "tuoi", n);
    return n;
  }
  const LAI_CAP = {};
  for (const k in LAI) LAI_CAP[LAI[k][1] + LAI[k][2]] = LAI_CAP[LAI[k][2] + LAI[k][1]] = k;
  // Chậu a và b cạnh nhau có hợp để lai không: trả về mã hoa lai.
  const hop = (a, b) => (a?.k && b?.k && LAI_CAP[a.k + b.k]) || null;
  // Hái ở chậu j: cây bên cạnh hợp và đã có nụ thì có cơ hội. Hụt sáu lần liền thì lần sau chắc chắn được.
  function thuLai(v, g, j, t) {
    const o = g.o[j],
      k = [g.o[j - 1], g.o[j + 1]].map((b) => (b && giaiDoan(b, t) >= 3 ? hop(o, b) : null)).find(Boolean);
    if (!k) return null;
    if (v.hut < 6 && ngau(v) >= (troi(t).k === "gio" ? 0.4 : 0.2) + (CHAU[o.c][4].lai || 0) + bay(g, "lai")) {
      v.hut++;
      return null;
    }
    v.hut = 0;
    them(v, k, 1);
    dem(v, "lai");
    return k;
  }
  // Gieo xen kẽ hai cây của hoa lai k vào tầng còn nhiều chậu trống nhất.
  function xen(v, k, t) {
    if (!co(LAI, k) || !coMo(v, "cay", LAI[k][1]) || !coMo(v, "cay", LAI[k][2])) return null;
    const trong = v.tang.map((g) => g.o.filter((o) => !o.k).length),
      n = Math.max(...trong),
      i = trong.indexOf(n);
    if (n < 2) return null;
    v.tang[i].o.forEach((_, j) => gieo(v, i, j, LAI[k][1 + (j % 2)], t));
    return { i, n };
  }

  // ---------- Khách quen ----------
  const mucThan = (v, ai) => D.THAN.filter((n) => v.than[ai] >= n).length;
  const traDon = (v, d) => Math.round(d.v * (1 + 0.05 * mucThan(v, d.ai)));
  // Thân thêm n; lên mức thì khách tặng một bông hoa lai.
  function thanThem(v, ai, n) {
    const m = mucThan(v, ai);
    v.than[ai] += n;
    if (mucThan(v, ai) === m) return {};
    const ds = Object.keys(LAI),
      k = ds[Math.floor(ngau(v) * ds.length)];
    them(v, k, 1);
    return { ai, than: mucThan(v, ai), hoa: k };
  }
  // Tặng khách bông hoa lai rẻ nhất trong kho, bằng hai lần giao đơn.
  function tangKhach(v, ai) {
    const k = Object.keys(LAI)
      .filter((x) => v.kho[x])
      .sort((a, b) => gia(a) - gia(b))[0];
    if (!k || !D.KHACH[ai]) return null;
    them(v, k, -1);
    return { k, ...thuong(v, 0, 10), ...thanThem(v, ai, 2) };
  }

  // ---------- Trên chậu ----------
  function gieo(v, i, j, k, t) {
    const o = v.tang[i]?.o[j];
    if (!o || o.k || !co(CAY, k) || !coMo(v, "cay", k)) return null;
    const c = CHAU[o.c][4],
      g = v.tang[i],
      tr = troi(t).k;
    Object.assign(o, {
      k,
      t,
      xong: t + CAY[k][1] * (1 - (c.nhanh || 0)) * (1 - bay(g, "nhanh")) * (1 - 0.02 * g.s) * (tr === "nang" ? 0.9 : 1),
      n: (o.n || 0) + 1,
      am: 0,
      w: 0,
      b: c.bo || bay(g, "bo") || tr === "suong" || ngau(v) < 0.3 ? Math.floor(ngau(v) * D.BO.length) : -1,
    });
    if (bay(g, "tu")) uot(g, o, t);
    return { k };
  }
  const uot = (g, o, t) => {
    o.w = 1;
    o.xong = Math.max(t, o.xong - (o.xong - o.t) * (0.15 + (CHAU[o.c][4].tuoi || 0) + bay(g, "tuoi")));
  };
  function tuoi(v, i, j, t, ho = false) {
    const o = v.tang[i]?.o[j];
    if (!o?.k || o.w || chin(o, t)) return null;
    uot(v.tang[i], o, t);
    if (!ho) dem(v, "tuoi");
    return { ...thuong(v, 0, 1) };
  }
  const themBo = (v, b, n) => {
    v.bo[b] += n;
    v.boT[b] += n;
  };
  function bat(v, i, j, t) {
    const o = v.tang[i]?.o[j];
    if (!o || !coBo(o, t)) return null;
    const b = o.b,
      n = CHAU[o.c][4].bo ? 2 : 1;
    o.b = -1;
    themBo(v, b, n);
    dem(v, "bo", n);
    return { b, n, ...thuong(v, 0, 2) };
  }
  function hai(v, i, j, t) {
    const o = v.tang[i]?.o[j];
    if (!o || !chin(o, t)) return null;
    const c = CHAU[o.c][4],
      g = v.tang[i],
      k = o.k,
      lai = thuLai(v, g, j, t);
    let n = 2;
    if (c.them && (c.them >= 1 || o.n % 3 === 0)) n++;
    if (bay(g, "bon") && o.n % 4 === 0) n++;
    Object.assign(o, { k: null, w: 0, b: -1 });
    them(v, k, n);
    dem(v, "hai", n);
    const diem = Math.max(1, Math.round((CAY[k][2] / 3) * (1 + bay(g, "diem") + (c.diem || 0) + 0.05 * g.s)));
    congHoi(v, diem * (1 + bay(g, "hoi")) * (chuDe(v.hoi.tuan).includes(k) ? 2 : 1));
    return {
      k,
      n,
      lai,
      ...thuong(v, Math.ceil(CAY[k][2] * ((c.vang || 0) + bay(g, "vang") + 0.05 * g.s + (troi(t).k === "cau" ? 0.25 : 0))), diem),
    };
  }
  // Chạm vào chậu: tự chọn việc hợp nhất. hat là hạt đang cầm.
  function cham(v, i, j, hat, t) {
    let r;
    if ((r = bat(v, i, j, t))) return { viec: "bo", ...r };
    if ((r = hai(v, i, j, t))) return { viec: "hai", ...r };
    if ((r = tuoi(v, i, j, t))) return { viec: "tuoi", ...r };
    if (hat && (r = gieo(v, i, j, hat, t))) return { viec: "gieo", ...r };
    return null;
  }
  const giaBot = (con) => Math.max(1, Math.ceil(con / 12));
  function bot(v, i, j, t) {
    const o = v.tang[i]?.o[j];
    if (!o?.k || chin(o, t)) return null;
    const g = giaBot(o.xong - t);
    if (v.vang < g) return null;
    v.vang -= g;
    o.xong = t;
    return { vang: -g };
  }
  function doiChau(v, i, c, j = -1) {
    const g = v.tang[i];
    if (!g || !co(CHAU, c) || !coMo(v, "chau", c)) return null;
    g.o.forEach((o, x) => {
      if (j < 0 || x === j) o.c = c;
    });
    return {};
  }

  // ---------- Máy ----------
  const cuoiHang = (g, t) => Math.max(t, ...g.h.map((h) => h.xong)),
    du = (v, c) => Object.entries(c).every(([k, n]) => (v.kho[k] || 0) >= n);
  function lam(v, i, k, t) {
    const g = v.tang[i],
      M = MON[k];
    if (!g || !M || M[6] !== g.m || g.h.length >= soCho(g) || !du(v, M[1])) return null;
    for (const x in M[1]) them(v, x, -M[1][x]);
    g.h.push({ k, xong: cuoiHang(g, t) + M[2] * (1 - bay(g, "xuong")) * (1 - 0.08 * g.x) });
    return { k };
  }
  function lay(v, i, t) {
    const g = v.tang[i],
      xong = g?.h.filter((h) => t >= h.xong) || [];
    if (!xong.length) return null;
    g.h = g.h.filter((h) => t < h.xong);
    let d = 0;
    for (const h of xong) {
      them(v, h.k, 1);
      d += Math.round(MON[h.k][3] / 4);
    }
    dem(v, "lam", xong.length);
    congHoi(v, d);
    return { ds: xong.map((h) => h.k), ...thuong(v, 0, d) };
  }
  function doiMay(v, i, m) {
    const g = v.tang[i];
    if (!g || !co(MAY, m) || !coMo(v, "may", m) || g.h.length) return null;
    g.m = m;
    return {};
  }
  function doiDo(v, i, j, k) {
    const g = v.tang[i];
    if (!g || !(j in g.d) || !co(D.DO, k) || !coMo(v, "do", k)) return null;
    g.d[j] = k;
    return {};
  }
  // Quà ngẫu nhiên: hoặc vàng, hoặc vài quả của một loại cây.
  function qua(v) {
    if (ngau(v) < 0.4) return thuong(v, 25 + capCua(v.diem) * 6, 5);
    const ds = Object.keys(CAY).filter((k) => CAY[k][1] <= 1000 && coMo(v, "cay", k)),
      k = ds[Math.floor(ngau(v) * ds.length)],
      n = 2 + Math.floor(ngau(v) * 3);
    them(v, k, n);
    return { k, n, ...thuong(v, 0, 5) };
  }
  function vuotThu(v, t) {
    if (t < v.thuT) return null;
    v.thuT = t + THU;
    return qua(v);
  }
  function nhatQua(v, t) {
    if (t < v.bayT) return null;
    v.bayT = t + BAY;
    return qua(v);
  }
  // Bạn nhỏ làm giúp một việc, mỗi loài một việc (thứ tự như D.CANH.thu). Trả về dạng như cham, thêm chỗ i, j; không có việc thì null.
  function thuGiup(v, hat, t) {
    const viec = [
      ["bo", (i, j) => bat(v, i, j, t)],
      ["tuoi", (i, j) => tuoi(v, i, j, t)],
      ["gieo", (i, j) => gieo(v, i, j, hat, t)],
      [
        "am",
        (i, j) => {
          const o = v.tang[i].o[j];
          if (!o.k || chin(o, t) || o.am) return null;
          o.am = 1; // mỗi cây chỉ được sưởi một lần
          o.xong = t + (o.xong - t) * 0.85;
          return {};
        },
      ],
      ["hai", (i, j) => hai(v, i, j, t)],
      ["lay", (i, j) => (j ? null : lay(v, i, t))],
      ["vang", (i, j) => (i || j ? null : thuong(v, 4 + capCua(v.diem), 1))],
    ][v.canh.thu];
    for (let i = 0; i < v.tang.length; i++)
      for (let j = 0; j < D.O; j++) {
        const r = viec[1](i, j);
        if (r) return { viec: viec[0], i, j, ...r };
      }
    return null;
  }
  const themTang = (v) => {
    const c = D.GIA_TANG[v.tang.length - 3];
    if (v.tang.length >= D.TANG || v.vang < c) return null;
    v.vang -= c;
    v.tang.push(tangMoi(v.tang.length));
    return {};
  };

  // ---------- Đơn hàng, khinh khí cầu, việc ngày ----------
  function chonMon(v, dai) {
    // Khách chỉ đòi món làm được: hạt chưa mở thì không ai hỏi tới
    const mo = (k) => coMo(v, "cay", k),
      mon = Object.keys(MON).filter((k) => v.tang.some((g) => g.m === MON[k][6]) && MON[k][2] <= dai && Object.keys(MON[k][1]).every(mo)),
      cay = Object.keys(CAY).filter((k) => CAY[k][1] <= dai * 2 && mo(k));
    const a = mon.length && ngau(v) < 0.45 ? mon : cay;
    return a[Math.floor(ngau(v) * a.length)];
  }
  function mot(v, n, dai, heSo) {
    const c = [];
    for (let i = 0; i < 20 && c.length < n; i++) {
      const k = chonMon(v, dai);
      if (!c.some((x) => x[0] === k)) c.push([k, co(CAY, k) ? 2 + Math.floor(ngau(v) * 3) : 1 + Math.floor(ngau(v) * 2)]);
    }
    return { c, v: Math.round(c.reduce((s, [k, m]) => s + gia(k) * m, 0) * heSo) };
  }
  // Ba ô đầu là đơn ngắn, hai ô cuối là đơn dài.
  const donO = (v, i, t) => {
    const vang = D.KHACH.map((_, a) => a).filter((a) => !v.don.some((d) => d.ai === a)); // ai đang không đứng ở sân
    return { ai: vang[Math.floor(ngau(v) * vang.length)], ...mot(v, 1 + Math.floor(ngau(v) * 3), i < 3 ? 130 : 900, 1.6), t };
  };
  function donMoi(v, t) {
    while (v.don.length < 5) v.don.push(donO(v, v.don.length, 0));
    if (!v.khi || t > v.khi.het) {
      const m = mot(v, 6, 700, 2.4);
      v.khi = { c: m.c.map(([k, n]) => [k, n + 1, 0]), v: Math.round(m.v * 1.2), het: t + 14400 };
    }
  }
  const thayDon = (v, i, t, cho) => {
    v.don[i] = donO(v, i, t + cho);
  };
  function giao(v, i, t) {
    const d = v.don[i];
    if (!d || t < d.t || !d.c.every(([k, n]) => (v.kho[k] || 0) >= n)) return null;
    for (const [k, n] of d.c) them(v, k, -n);
    const tra = traDon(v, d);
    thayDon(v, i, t, 4);
    dem(v, "don");
    v.tk.don++;
    congHoi(v, Math.round(d.v / 3) + 2);
    return { ...thuong(v, tra, Math.round(d.v / 3) + 2), ...thanThem(v, d.ai, 1) };
  }
  function boDon(v, i, t) {
    if (!v.don[i] || t < v.don[i].t) return null;
    thayDon(v, i, t, 20);
    return {};
  }
  function chat(v, i, t) {
    const c = v.khi?.c[i];
    if (!c || c[2] || (v.kho[c[0]] || 0) < c[1]) return null;
    them(v, c[0], -c[1]);
    c[2] = 1;
    if (v.khi.c.every((x) => x[2])) {
      const g = v.khi.v;
      v.khi = null;
      donMoi(v, t);
      v.tk.khi++;
      congHoi(v, g / 2);
      return { bay: 1, ...thuong(v, g, Math.round(g / 2)) };
    }
    return { ...thuong(v, gia(c[0]) * c[1], 3) };
  }
  const ban = (v, k, n) => {
    if (!(n > 0) || (v.kho[k] || 0) < n) return null;
    them(v, k, -n);
    return thuong(v, gia(k) * n, 0);
  };
  // Sang tuần thì khép Hội vườn cũ, trả về hạng và quà nếu tuần đó có chơi.
  function sangNgay(v, ngay) {
    if (v.viec.ngay !== ngay) {
      v.viec = { ngay, dem: {}, qua: 0 };
      v.dem = 0;
    }
    const tuan = tuanCua(ngay);
    if (v.hoi.tuan === tuan) return null;
    let r = null;
    if (v.hoi.d > 0) {
      const hang = bangHoi(v, 1).findIndex((x) => x.toi) + 1,
        [vang, hoa] = D.HOI_HANG[Math.min(hang, D.HOI_HANG.length) - 1];
      if (hang <= 3) v.tk.hoi++;
      r = { hang, hoa: hoaNgau(v, hoa), ...thuong(v, vang + 40 * v.hoi.cap, 50) };
    }
    v.hoi = { tuan, d: 0, qua: 0, cap: capCua(v.diem), ngay: (ngay + 3) % 7 };
    return r;
  }

  // ---------- Hội vườn tuần ----------
  const tuanCua = (ngay) => Math.floor((ngay + 3) / 7), // ngày 0 là thứ Năm 1/1/1970, tuần bắt đầu từ thứ Hai
    CAY_HOI = Object.keys(CAY).filter((k) => !D.GIA.cay[k] && CAY[k][1] <= 1400);
  // Ba cây được nhân đôi điểm: một ngắn, một vừa, một dài
  const chuDe = (tuan) => {
    const moc = (i) => Math.floor((i * CAY_HOI.length) / 3);
    return [0, 1, 2].map((i) => CAY_HOI[moc(i) + Math.floor(bam(tuan, i) * (moc(i + 1) - moc(i)))]);
  };
  const congHoi = (v, n) => {
      v.hoi.d += Math.round(n);
    },
    chuanHoi = (v) => ((2500 + 120 * v.hoi.cap) * (7 - v.hoi.ngay)) / 7, // theo cấp và số ngày còn lại lúc vào hội: người mới, người lâu, người vào muộn đều có đối thủ vừa sức
    mocHoi = (v) => D.HOI_MOC.map((m) => Math.round((m * chuanHoi(v)) / 10) * 10);
  // Bảng điểm lúc tuần đã qua phần p (0 tới 1). Hàng xóm do máy tính, nhích dần theo giờ.
  function bangHoi(v, p) {
    const c = chuanHoi(v),
      tu = v.hoi.ngay / 7,
      q = Math.max(0, Math.min(1, (p - tu) / (1 - tu)));
    return [
      { toi: 1, d: v.hoi.d },
      ...D.HANG_XOM.map((x, i) => {
        const h = 0.8 + 0.4 * bam(v.hoi.tuan, i + 20),
          nhanh = 0.7 + 0.8 * bam(v.hoi.tuan, i + 40); // dưới 1: chạy sớm, trên 1: về cuối mới bứt lên
        return { i, d: Math.round(c * x[1] * h * q ** nhanh) };
      }),
    ].sort((a, b) => b.d - a.d || (b.toi || 0) - (a.toi || 0));
  }
  function hoaNgau(v, n) {
    const ds = Object.keys(LAI);
    return Array.from({ length: n }, () => {
      const k = ds[Math.floor(ngau(v) * ds.length)];
      them(v, k, 1);
      return k;
    });
  }
  function nhanMoc(v, i) {
    const m = mocHoi(v)[i];
    if (!m || v.hoi.d < m || v.hoi.qua & (1 << i)) return null;
    v.hoi.qua |= 1 << i;
    return { hoa: hoaNgau(v, i > 2 ? 1 : 0), ...thuong(v, vangMoc(v, i), 15) };
  }
  const vangMoc = (v, i) => 80 * (i + 1) + 15 * v.hoi.cap * (i + 1);

  // ---------- Hàng xóm do máy trồng: vườn đổi mỗi bốn giờ, mỗi nhà nhận giúp D.GIUP việc ----------
  const KY = 14400;
  function kyHx(v, t) {
    const ky = Math.floor(t / KY);
    if (v.hx.ky !== ky) v.hx = { ky, d: D.HANG_XOM.map(() => []) };
    return ky;
  }
  function vuonHx(v, i, t) {
    const [, suc, canh, cay] = D.HANG_XOM[i],
      ky = kyHx(v, t),
      w = moi(t, 1 + ((ky * 7 + i) % 1e9));
    Object.assign(w.canh, canh);
    w.diem = Math.round(40 * (2 + suc * capCua(v.diem)) ** 2);
    w.tang = Array.from({ length: 3 + (i >> 1) }, (_, a) => tangMoi(a + i));
    w.tang.forEach((g, a) =>
      g.o.forEach((o, b) => {
        const r = (n) => bam(ky * 31 + i, a * 100 + b * 10 + n);
        if (r(0) < 0.2) return;
        Object.assign(o, {
          k: cay[Math.floor(r(1) * cay.length)],
          t: ky * KY - 3600 - r(2) * KY,
          xong: (ky + 1) * KY + 60 + r(3) * KY,
          w: r(4) < 0.35 ? 1 : 0,
          b: r(5) < 0.4 ? Math.floor(r(6) * D.BO.length) : -1,
        });
      }),
    );
    for (const m of v.hx.d[i]) {
      const o = w.tang[Math.floor(m / 12)]?.o[Math.floor((m % 12) / 2)];
      if (o) m % 2 ? (o.b = -1) : (o.w = 1);
    }
    return w;
  }
  function giupHx(v, i, viec, a, b, t) {
    const w = vuonHx(v, i, t),
      ds = v.hx.d[i];
    if (ds.length >= D.GIUP || !["tuoi", "bo"].includes(viec) || !giupHo(w, viec, a, b, t)) return null;
    ds.push(a * 12 + b * 2 + (viec === "bo" ? 1 : 0));
    const r = congGiup(v);
    if (viec === "bo") {
      const con = Math.floor(bam(kyHx(v, t), i * 50 + ds.length) * D.BO.length); // hàng xóm cho giữ lại một con
      themBo(v, con, 1);
      r.bo = con;
    }
    return ds.length < D.GIUP ? r : { ...r, qua: qua(v) };
  }

  // ---------- Lên sao chậu bằng bọ, nâng xưởng ----------
  // Sao thứ s+1 cần loài bọ thứ s
  const giaSao = (g) => (g.s < D.GIA_SAO.length ? { vang: D.GIA_SAO[g.s], bo: g.s, n: 5 + 3 * g.s } : null);
  function lenSao(v, i) {
    const g = v.tang[i],
      c = g && giaSao(g);
    if (!c || v.vang < c.vang || v.bo[c.bo] < c.n) return null;
    v.vang -= c.vang;
    v.bo[c.bo] -= c.n;
    g.s++;
    return { s: g.s };
  }
  function nangXuong(v, i) {
    const g = v.tang[i],
      c = g && D.GIA_XUONG[g.x];
    if (!c || v.vang < c) return null;
    v.vang -= c;
    g.x++;
    return { x: g.x };
  }

  // ---------- Gian hàng: bày tối đa mười món, đợi khách mua, được hơn bán thẳng 30%. Tắt máy vẫn bán ----------
  const lauSap = (k, n) => Math.min(10800, Math.round(60 + gia(k) * n * 1.2)),
    tienSap = (k, n) => Math.round(gia(k) * n * 1.3);
  function bayBan(v, i, k, n, t) {
    if (v.sap[i] !== null || !laMon(k) || !Number.isInteger(n) || n < 1 || n > 10 || (v.kho[k] || 0) < n) return null;
    them(v, k, -n);
    v.sap[i] = { k, n, v: tienSap(k, n), xong: t + lauSap(k, n) };
    return {};
  }
  function thuSap(v, i, t) {
    const s = v.sap[i];
    if (!s || t < s.xong) return null;
    v.sap[i] = null;
    v.tk.ban++;
    return thuong(v, s.v, 3);
  }
  function rutSap(v, i, t) {
    const s = v.sap[i];
    if (!s || t >= s.xong) return null;
    v.sap[i] = null;
    v.kho[s.k] = (v.kho[s.k] || 0) + s.n; // không qua them() để khỏi tính là vừa thu hoạch
    return {};
  }
  function themSap(v) {
    const c = D.GIA_SAP[v.sap.length - D.SAP];
    if (!c || v.vang < c) return null;
    v.vang -= c;
    v.sap.push(null);
    return {};
  }

  // ---------- Hái liền tay, Bắt bọ đêm, huy hiệu ----------
  // n: số cây vừa hái liền một mạch. Cứ sáu cây thì thưởng, càng dài càng nhiều.
  function lienTay(v, n) {
    v.tk.lien = Math.max(v.tk.lien, n);
    return n > 0 && n % 6 === 0 ? thuong(v, Math.min(5, n / 6) * (3 + Math.floor(capCua(v.diem) / 2)), 2) : null;
  }
  // ds: số con bắt được theo loài, diem: điểm của ván. Ba ván đầu mỗi ngày có thưởng.
  function xongDem(v, ds, diem) {
    v.tk.dem = Math.max(v.tk.dem, diem);
    if (v.dem >= D.DEM) return { het: 1 };
    v.dem++;
    const bo = D.BO.map((_, i) => Math.min(6, Math.ceil((ds[i] || 0) / 2)));
    bo.forEach((n, i) => themBo(v, i, n));
    return { bo, ...thuong(v, Math.min(80, diem) * (2 + Math.floor(capCua(v.diem) / 4)), Math.min(40, diem)) };
  }
  const tong = (o, ds) => Object.keys(ds).reduce((s, k) => s + (o[k] || 0), 0);
  const demHuy = (v, k) =>
    ({
      hai: () => tong(v.st, CAY),
      mon: () => tong(v.st, MON),
      lai: () => Object.keys(LAI).filter((x) => v.st[x]).length,
      bo: () => v.boT.reduce((a, b) => a + b, 0),
      than: () => v.than.filter((_, i) => mucThan(v, i) >= 3).length,
      sao: () => v.tang.reduce((s, g) => s + g.s, 0),
    })[k]?.() ?? v.tk[k];
  function nhanHuy(v, k) {
    const m = v.huy[k] || 0;
    if (!co(D.HUY, k) || m >= 3 || demHuy(v, k) < D.HUY[k][2][m]) return null;
    v.huy[k] = m + 1;
    return { muc: m + 1, ...thuong(v, D.HUY_VANG[m], 20 * (m + 1)) };
  }
  const thuongViec = 120;
  function nhanViec(v, i) {
    const k = Object.keys(D.VIEC)[i];
    if (!k || v.viec.qua & (1 << i) || (v.viec.dem[k] || 0) < D.VIEC[k][1]) return null;
    v.viec.qua |= 1 << i;
    return thuong(v, thuongViec + capCua(v.diem) * 10, 30);
  }

  // ---------- Thăm vườn bạn: gửi gọn, đọc lại có kiểm ----------
  const chup = (v, t) => ({
    t: Math.round(t),
    d: v.diem,
    ca: Object.values(v.canh),
    g: v.tang.map((g) => [
      g.m,
      g.h.length,
      g.o.map((o) => (o.k ? [o.c, o.k, Math.round(o.t), Math.round(o.xong), o.w, o.b] : [o.c])),
      g.d,
      g.s,
    ]),
  });
  // Đồng hồ hai máy có thể lệch nhau nên dời mọi mốc về giờ của máy này.
  function moAnh(a, t) {
    if (!a || !Array.isArray(a.g) || !Number.isFinite(a.t)) return null;
    const l = t - a.t;
    return doc(
      {
        v: 1,
        hat: 1,
        diem: a.d,
        canh: Object.fromEntries(Object.keys(D.CANH).map((k, i) => [k, a.ca?.[i]])),
        tang: a.g.map((g) => ({
          m: g?.[0],
          h: [],
          d: g?.[3],
          s: g?.[4],
          o: (Array.isArray(g?.[2]) ? g[2] : []).map((o) =>
            Array.isArray(o) ? { c: o[0], k: o[1], t: o[2] + l, xong: o[3] + l, w: o[4], b: o[5] } : {},
          ),
        })),
      },
      t,
    );
  }
  // Bạn làm hộ: chỉ tưới và bắt bọ, đồ thuộc về chủ vườn.
  function giupHo(v, viec, i, j, t) {
    return viec === "tuoi" ? tuoi(v, i, j, t, true) : viec === "bo" ? bat(v, i, j, t) : null;
  }
  const congGiup = (v) => {
    dem(v, "giup");
    v.tk.giup++;
    return thuong(v, 5, 4);
  };
  const ra = {
    moi,
    doc,
    gieo,
    tuoi,
    bat,
    hai,
    cham,
    bot,
    giaBot,
    doiChau,
    lam,
    lay,
    doiMay,
    doiDo,
    vuotThu,
    nhatQua,
    thuGiup,
    themTang,
    giao,
    boDon,
    chat,
    ban,
    sangNgay,
    nhanViec,
    chup,
    moAnh,
    giupHo,
    congGiup,
    gia,
    ten,
    chin,
    giaiDoan,
    coBo,
    capCua,
    danh,
    du,
    donMoi,
    laMon,
    troi,
    mua,
    hop,
    xen,
    mucThan,
    traDon,
    tangKhach,
    giaMo,
    coMo,
    moKhoa,
    moHet,
    soCho,
    giaSao,
    lenSao,
    nangXuong,
    tienSap,
    lauSap,
    bayBan,
    thuSap,
    rutSap,
    themSap,
    tuanCua,
    chuDe,
    mocHoi,
    vangMoc,
    bangHoi,
    nhanMoc,
    kyHx,
    vuonHx,
    giupHx,
    lienTay,
    xongDem,
    demHuy,
    nhanHuy,
  };
  if (typeof module !== "undefined") module.exports = ra;
  else goc.VM = ra;
})(globalThis);
