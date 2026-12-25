// Solo: luật đấu. Chạy từng khung 1/60 giây, không ngẫu nhiên, không đụng màn hình, chạy được trong Node.
((root) => {
  const D =
    globalThis.LDD ||
    (require("./du-lieu/vo-si.js"),
    require("./du-lieu/chieu.js"),
    require("./du-lieu/hoa-than.js"),
    require("./du-lieu/trang-bi.js"),
    require("./du-lieu/truyen.js"),
    require("./du-lieu/tru-dai.js"),
    globalThis.LDD);
  const N = {
      trai: 1,
      phai: 2,
      nhay: 4,
      thu: 8,
      danh: 16,
      c1: 32,
      c2: 64,
      tuyet: 128,
      tro: 256,
      luot: 512,
      hien: 1024,
      w: 2048,
      vung: 4096,
    }, // vung: đỡ mà không canh nhịp, chỉ máy đánh dùng
    BAM = ["nhay", "danh", "c1", "c2", "tuyet", "tro", "luot", "hien"], // nút tính lúc vừa bấm, nhớ lại vài khung cho dễ liền chiêu
    // giữ S (thu) hay W rồi bấm thì ra chiêu khác. W một mình không làm gì.
    KEM_S = { danh: "sj", c1: "c2", tuyet: "si", tro: "so" },
    KEM_W = { danh: "wj", c1: "wu", tuyet: "wi", tro: "wo", luot: "wl" },
    TON = { tuyet: 100, si: 100, wi: 200, wo: 50 }, // khí phải trả
    NHO = 8,
    SAN = 760, // sàn rộng từ -SAN tới SAN
    ROI = 0.72,
    KHI = 100, // một vạch khí
    KHI_MAX = 300,
    GIAY = 60, // một hiệp dài mấy giây
    THANG = 2,
    HIEN = 540, // hiện thân kéo dài mấy khung
    CHO_TRO = 600,
    TRON = 7, // vừa đỡ trong mấy khung này mà đòn tới là đỡ trọn
    CHO_TRON = 32, // nhả ra bấm lại sớm hơn chừng này thì không có đỡ trọn, để bấm loạn không ăn
    LIEN_MAX = 20;
  const kep = (x, a, b) => Math.max(a, Math.min(b, x));

  // Đòn thường của mỗi người: ba nhát liền, nhát thứ tư hất bay; và một đòn trên không.
  // càng bị đánh liền càng ít đau. Nhân dần chứ không dùng luỹ thừa: trình duyệt khác nhau làm tròn luỹ thừa khác nhau, đấu hai máy sẽ lệch.
  const GIAM = [1];
  while (GIAM.length < 13) GIAM.push(Math.max(0.3, GIAM.at(-1) * 0.9));
  const DON = {};
  for (const id of D.DS) {
    const t = D.VO_SI[id].tam,
      nhat = (dung, f, dang, sat, day, choang, ke, xa = 0) => ({
        dung,
        dang: [
          [0, dang[0]],
          [f, dang[1]],
          [f + 7, dang[1]],
          [dung, "dung"],
        ],
        viec: [
          { f: f - 2, den: f + 3, l: "lao", v: 3.4 },
          { f, den: f + 4, l: "don", h: [0, t + xa, 20, 160], sat, day, choang },
        ],
        ke,
      });
    DON[id] = {
      a1: nhat(20, 5, ["gom", "vuon"], 28, [2.4, 0], 17, "a2"),
      a2: nhat(21, 6, ["nhun", "da"], 28, [2.4, 0], 18, "a3"),
      a3: nhat(24, 7, ["giuong", "vung"], 34, [2.6, 0], 21, "a4", 6),
      a4: nhat(34, 9, ["giuong", "hat"], 46, [6, 9.5], 26, null, 12),
      kh: {
        dung: 24,
        dang: [
          [0, "gom"],
          [5, "da"],
          [16, "da"],
          [24, "roi"],
        ],
        viec: [{ f: 5, den: 13, l: "don", h: [-14, t * 0.92, -30, 120], sat: 42, day: [4, 0], choang: 22 }],
        ke: "kh2",
      },
      // nhát nối trên không: đòn không vừa trúng mà bấm đánh tiếp. Giữ hai người lơ lửng một nhịp.
      kh2: {
        dung: 24,
        dang: [
          [0, "giuong"],
          [6, "vung"],
          [16, "vung"],
          [24, "roi"],
        ],
        viec: [
          { f: 1, l: "nhay", v: [4, 5.5] },
          { f: 5, den: 12, l: "don", h: [-14, t, -40, 130], sat: 40, day: [4, 6], choang: 24 },
        ],
      },
      // đòn lướt: đang lướt mà bấm đánh. Đòn bổ: đang ở trên không mà bấm chiêu, cắm chéo xuống.
      lu: {
        dung: 27,
        dang: [
          [0, "luot"],
          [4, "vuon"],
          [15, "vuon"],
          [27, "dung"],
        ],
        viec: [
          { f: 1, den: 10, l: "lao", v: 11 },
          { f: 4, den: 12, l: "don", h: [-6, t * 0.95, 10, 150], sat: 50, day: [3, 9], choang: 26 },
        ],
      },
      bo: {
        dung: 60,
        dang: [
          [0, "giuong"],
          [6, "bo"],
          [60, "bo"],
        ],
        viec: [
          { f: 5, l: "nhay", v: [8, -13] },
          { f: 5, den: 60, l: "don", h: [-20, t * 0.85, -34, 120], sat: 56, day: [5, 0], choang: 24 },
        ],
      },
      ...Object.fromEntries(["c1", "c2", "tuyet", "sj", "wj", "wu", "si", "wi"].map((k) => [k, D.VO_SI[id][k]])),
      // vòng ra sau lưng địch
      wo: {
        dung: 18,
        dang: [
          [0, "nhun"],
          [6, "luot"],
          [18, "dung"],
        ],
        viec: [
          { f: 2, l: "an", dai: 10 },
          { f: 9, l: "bien", x: 60 },
        ],
      },
      // vật: túm người đang đứng hay đang đỡ rồi quẳng đi. Đỡ không chặn được, hụt thì hở lâu.
      wl: {
        dung: 40,
        dang: [
          [0, "gom"],
          [6, "day"],
          [14, "gio"],
          [22, "bo"],
          [32, "bo"],
          [40, "dung"],
        ],
        viec: [
          { f: 4, den: 7, l: "lao", v: 5 },
          { f: 7, den: 10, l: "don", h: [-6, 66, 0, 150], sat: 66, day: [8, 10], choang: 28, pha: 1, vat: 1 },
        ],
      },
    };
  }
  // Đòn f đang ra. f.hoa: ra lúc đang biến hình nên lấy trong bộ chiêu của dạng thứ hai.
  const donCua = (f) => (f.hoa && D.HOA[f.id][f.don]) || DON[f.id][f.don];
  // tổng phần cộng thêm của hai món đang đeo
  // phuc: phúc lộc nhận được ở Trụ đài, cùng kiểu số với trang bị
  const cong = (f, k) => f.do.reduce((a, m) => a + (D.DO[m][k] || 0), f.phuc?.[k] || 0);
  // con: phần máu lúc vào trận (0..1), không ghi là đầy
  function nguoi({ id, tro, do: mon = [], kim = 1, phuc = null, con }, phe) {
    const f = {
      id,
      tro,
      phe,
      kim,
      phuc,
      thang: 0,
      khi: 0,
      con: null,
      ky: { sat: 0, lien: 0, tron: 0, vat: 0 },
      do: [...new Set(mon)].filter((m) => D.DO[m]).slice(0, 2),
    };
    f.max = Math.round(D.VO_SI[id].mau * (1 + cong(f, "mau_")) * kim);
    f.bua = cong(f, "bua");
    if (con > 0 && con < 1) f.con = Math.max(1, Math.round(f.max * con));
    return f;
  }
  function xepHiep(st) {
    st.ng.forEach((f, i) =>
      Object.assign(f, {
        x: i ? 170 : -170,
        y: 0,
        vx: 0,
        vy: 0,
        h: i ? -1 : 1,
        mau: f.con ?? f.max, // đấu đồng đội: người thắng giữ máu còn lại sang hiệp sau
        tt: "dung",
        t: 0,
        don: null,
        trung: {},
        cham: 0,
        choang: 0,
        vo: 0,
        giap: 0,
        an: 0,
        loan: 0, // còn loạn hướng mấy khung
        trao: 0, // còn chờ tráo bóng mấy khung
        quan: 0, // còn vướng lưới mấy khung: đi chậm, không nhảy, không lướt
        chay: 0, // còn cháy mấy khung
        khien: 0, // lớp che chịu đòn thay máu, mòn dần
        phan: 0, // còn thế phản đòn mấy khung
        tang: 0, // còn mạnh tay mấy khung
        tich: 0, // số nhịp đã tích, nhiều nhất 3
        om: 0, // đang túm được địch
        cuaSo: 0, // còn mấy khung để đỡ trọn
        choTron: 0,
        lien: 0,
        dau: 0,
        the: 100,
        hien: 0, // còn biến hình mấy khung
        hoa: 0, // đòn đang ra thuộc bộ chiêu của dạng biến hình
        choTro: 0,
        choLuot: 0,
        nhayCon: 1,
        cho2: 0,
        dem: {},
        gan: {},
        cu: 0,
      }),
    );
    for (const f of st.ng) f.khi = Math.max(f.khi, cong(f, "dau"));
    Object.assign(st, { vat: [], tro: [], gio: GIAY * 60, pha: "vao", tp: 0, dung: 0, dien: null });
  }
  // a, b: { id: võ sĩ, tro: võ sĩ trợ chiến, do: [hai món trang bị], doi: [những người vào sau, cùng kiểu] }. Có doi thì ai gục là thay người, hết người là thua.
  // la: luật lạ (D.LA). can: thắng mấy hiệp là xong trận.
  function tao(a, b, san = 0, { la = "", can = THANG } = {}) {
    const st = {
      ng: [nguoi(a, 0), nguoi(b, 1)],
      hiep: 1,
      san,
      so: 0,
      sk: [],
      thang: null,
      tap: false,
      la: D.LA[la] ? la : "",
      can,
      doi: a.doi ? [[...a.doi], [...b.doi]] : null,
    };
    xepHiep(st);
    return st;
  }
  const dichCua = (st, a) => st.ng[1 - a.phe],
    chamDat = (f) => f.y <= 0;
  function vaoTt(f, tt) {
    f.tt = tt;
    f.t = 0;
  }
  function ra(st, f, k) {
    f.don = k;
    f.hoa = f.hien > 0 ? 1 : 0;
    f.trung = {};
    f.cham = f.om = 0;
    vaoTt(f, "don");
    if (chamDat(f)) f.vx = 0;
    // chiêu kết của dạng biến hình: không tốn khí, ra xong thì trở lại như cũ
    if (f.hoa && k === "tuyet") f.hien = D.HOA[f.id].tuyet.dung + 1;
    else f.khi -= TON[k] || 0;
    if (TON[k] >= KHI) {
      st.dien = { i: f.phe, k, t: 42 };
      st.sk.push({ l: "tuyet", i: f.phe });
    } else st.sk.push({ l: "ra", k, i: f.phe, x: f.x, y: f.y });
  }
  const laCua = (st, k, md) => D.LA[st.la]?.[k] ?? md;
  // nguon: { phe, h, x }. Trả về true nếu có chạm (trúng hoặc bị đỡ).
  function trung(st, nguon, f, d, x, y) {
    if (f.vo > 0 || f.an > 0 || f.tt === "nga" || f.mau <= 0) return false;
    const cua = st.ng[nguon.phe];
    if (d.vat && !["dung", "di", "thu", "choang", "don"].includes(f.tt)) return false; // đang khựng hay đang bay thì không túm được
    if (f.trao > 0) {
      // tráo bóng: đánh trúng cái bóng, người thật đã đứng sau lưng
      f.trao = 0;
      st.sk.push({ l: "trao", i: f.phe, x: f.x, y: f.y + 80 });
      f.x = kep(cua.x - cua.h * 62, -SAN, SAN);
      f.y = f.vx = f.vy = 0;
      f.h = cua.x >= f.x ? 1 : -1;
      f.vo = 20;
      f.don = null;
      vaoTt(f, "dung");
      if (cua.tt !== "nga" && cua.mau > 0) {
        cua.don = null;
        cua.choang = 28;
        cua.loan = Math.max(cua.loan, 120);
        vaoTt(cua, chamDat(cua) ? "trung" : "bay");
      }
      return true;
    }
    if (f.phan > 0 && nguon.gan) {
      // thế phản đòn: kẻ đánh giáp lá cà lãnh lại đòn
      f.phan = 0;
      f.vo = Math.max(f.vo, 14);
      f.cham = 1;
      st.sk.push({ l: "phan", i: f.phe, x, y });
      trung(st, { phe: f.phe, h: f.h, x: f.x, day: Math.sign(cua.x - f.x) || f.h }, cua, f.phanDon, cua.x, cua.y + 90);
      return true;
    }
    const goc =
        d.sat *
        (cua.tang > 0 ? 1.2 : 1) *
        (1 + (d.nhanTich || 0) * cua.tich) *
        D.VO_SI[cua.id].sat *
        cua.kim *
        (cua.hien > 0 ? 1.12 : 1) *
        (nguon.phu ? 0.75 : 1) *
        laCua(st, "sat", 1) *
        (1 + cong(cua, "sat") + (nguon.thuong ? cong(cua, "thuong") : 0)),
      nhanKhi = 1 + cong(cua, "khi");
    if (f.tt === "thu" && !d.pha && Math.sign(nguon.x - f.x || -f.h) === f.h) {
      if (f.cuaSo > 0) {
        // đỡ trọn: không mất gì, được khí, kẻ đánh giáp lá cà bị khựng (đang ra tuyệt kỹ thì không khựng)
        f.cung = 6;
        f.khi = Math.min(KHI_MAX, f.khi + 20);
        f.the = 100;
        f.ky.tron++;
        st.dung = Math.max(st.dung, 9);
        st.sk.push({ l: "tron", x, y, i: f.phe });
        if (nguon.gan && !(TON[cua.don] >= KHI) && cua.giap <= 0 && cua.mau > 0) {
          cua.don = null;
          cua.vx = -cua.h * 3;
          cua.choang = 26;
          vaoTt(cua, chamDat(cua) ? "trung" : "bay");
        }
        return true;
      }
      f.mau = Math.max(1, f.mau - goc * (cong(f, "do") ? 0.06 : 0.12));
      f.the -= goc * 0.42 * (d.tho || 1) * (1 - cong(f, "do"));
      f.vx = -f.h * Math.min(6, d.day[0] * 0.8 + 1);
      f.cung = 9;
      cua.khi = Math.min(KHI_MAX, cua.khi + goc * 0.1 * nhanKhi);
      st.dung = Math.max(st.dung, 3);
      st.sk.push({ l: "do", x, y, i: f.phe });
      if (f.the <= 0) {
        f.the = 100;
        f.choang = 66;
        vaoTt(f, "choang");
        st.sk.push({ l: "vothu", x: f.x, y: 100, i: f.phe });
      }
      return true;
    }
    let sat = goc * GIAM[Math.min(f.lien, 12)] * (f.giap > 0 ? 0.6 : 1);
    const che = f.khien > 0;
    if (che) {
      const an = Math.min(f.khien, sat);
      f.khien -= an;
      sat -= an;
      if (f.khien <= 0) st.sk.push({ l: "no", k: "manh", x: f.x, y: f.y + 80, r: 60, h: f.h });
    }
    f.mau = st.tap ? Math.max(1, f.mau - sat) : Math.max(0, f.mau - sat);
    cua.khi = Math.min(KHI_MAX, cua.khi + sat * (cua.hien > 0 ? 0 : 0.3 * nhanKhi));
    if (cua.mau > 0) cua.mau = Math.min(cua.max, cua.mau + sat * (cong(cua, "hut") + (d.hutMau || 0)));
    if (f.mau <= 0 && f.bua) {
      f.bua = 0;
      f.mau = Math.round(f.max * 0.08);
      f.lien = LIEN_MAX; // bật ra như lúc bị đánh liền quá lâu
      st.sk.push({ l: "bua", i: f.phe, x: f.x, y: f.y + 80 });
    }
    f.khi = Math.min(KHI_MAX, f.khi + sat * 0.22 * (1 + cong(f, "khi")));
    if (d.hutKhi) {
      const k = Math.min(f.khi, d.hutKhi);
      f.khi -= k;
      cua.khi = Math.min(KHI_MAX, cua.khi + k);
    }
    for (const k of ["loan", "quan", "chay"]) if (d[k]) f[k] = Math.max(f[k], d[k]);
    if (nguon.thuong && cong(cua, "chay")) f.chay = Math.max(f.chay, cong(cua, "chay"));
    f.lien++;
    cua.ky.sat += sat;
    if (d.vat) cua.ky.vat++;
    if (f.lien > cua.ky.lien) cua.ky.lien = f.lien;
    f.dau += sat;
    st.dung = Math.max(st.dung, Math.min(10, 3 + Math.floor(d.sat / 16)));
    st.sk.push({ l: "trung", x, y, sat, i: f.phe, manh: d.sat >= 60, lien: f.lien, no: d.no, vat: d.vat, tong: f.dau });
    if ((f.giap > 0 || (che && f.khien > 0)) && f.mau > 0) return true;
    const huong = nguon.day || nguon.h,
      hat = d.day[1] > 0 || !chamDat(f) || f.mau <= 0;
    f.h = -huong;
    f.don = null;
    f.vx = huong * d.day[0];
    f.choang = Math.max(9, Math.round(d.choang * Math.max(0.55, 1 - f.lien * 0.035)));
    if (hat) {
      f.vy = d.day[1] < 0 && f.mau > 0 ? d.day[1] : Math.max(d.day[1], f.mau <= 0 ? 8 : 4.5) * Math.max(0.6, 1 - f.lien * 0.03);
      f.y = Math.max(f.y, 0.1);
      vaoTt(f, "bay");
    } else vaoTt(f, "trung");
    if (f.lien >= LIEN_MAX) {
      // đánh liền quá lâu thì địch tự bật ra, để không ai bị nhốt mãi
      f.vo = 70;
      f.vx = huong * 9;
      f.vy = 9;
      f.y = Math.max(f.y, 0.1);
      vaoTt(f, "bay");
    }
    return true;
  }
  const chamHop = (f, x0, x1, y0, y1) => f.x + 24 > x0 && f.x - 24 < x1 && f.y + (f.tt === "nga" ? 40 : 150) > y0 && f.y < y1;
  // Thả một vật. o: ai thả (phe, phu, h). s: số liệu trong chieu.js.
  function thaVat(st, o, s, x, y) {
    const { f: _, l: __, neu: ___, ...r } = s;
    if (r.ghim || r.nam) {
      // mỗi bên giữ nhiều nhất năm vật nằm chờ trên sân
      const cu = st.vat.filter((v) => v.phe === o.phe && (v.ghim || v.nam) && !v.het);
      if (cu.length > 4) cu[0].het = 1;
    }
    st.vat.push({
      ...r,
      so: ++st.so,
      phe: o.phe,
      phu: o.phu,
      h: o.h,
      t: 0,
      trung: -999,
      daTrung: 0,
      v0: s.v,
      x,
      y,
      vx: o.h * s.v[0],
      vy: s.v[1],
    });
    st.sk.push({ l: "tha", k: s.k, x, y });
  }
  const cuaTa = (st, a) =>
    st.vat.filter((o) => o.phe === a.phe && !o.het && !o.quay && !o.dinhNguoi && (o.nam || o.ghim || (o.song > 90 && !o.nha)));
  // Chạy các việc của chiêu ở khung hiện tại, cho võ sĩ và cho người trợ chiến.
  function chayViec(st, a, m) {
    const d = dichCua(st, a);
    m.viec.forEach((v, k) => {
      const trong = a.t >= v.f && a.t <= (v.den ?? v.f);
      if (!trong || (v.neu && !a[v.neu])) return; // neu: chỉ làm khi đã túm được (om) hay đã trúng (cham)
      if (v.l === "lao") a.vx = a.h * v.v;
      else if (v.l === "nhay") {
        a.vx = a.h * v.v[0];
        a.vy = v.v[1];
        a.y = Math.max(a.y, 0.1);
      } else if (v.l === "giap") a.giap = v.dai;
      else if (v.l === "trao") a.trao = v.dai;
      else if (v.l === "an") a.an = v.dai;
      else if (v.l === "bien") {
        a.x = kep(d.x + (d.x >= a.x ? 1 : -1) * v.x, -SAN, SAN);
        a.h = d.x >= a.x ? 1 : -1;
        a.y = v.y || 0;
        a.vy = 0;
      } else if (v.l === "khien") a.khien = Math.max(a.khien || 0, v.sat);
      else if (v.l === "tang") a.tang = v.dai;
      else if (v.l === "tich") a.tich = kep((a.tich || 0) + v.n, 0, 3);
      else if (v.l === "phan") ((a.phan = v.dai), (a.phanDon = v.don));
      else if (v.l === "hoi") a.mau > 0 && (a.mau = Math.min(a.max, a.mau + v.mau));
      else if (v.l === "xoayMat") a.h = d.x >= a.x ? 1 : -1;
      else if (v.l === "bay") ((a.vy = ROI + (v.v || 0)), (a.y = Math.max(a.y, 0.1)));
      else if (v.l === "ap") a.vx = kep((d.x - a.h * 58 - a.x) * 0.3, -22, 22);
      else if (v.l === "doi") {
        if (d.vo <= 0 && d.an <= 0) [a.x, d.x, a.h] = [d.x, a.x, -a.h];
      } else if (v.l === "toi") {
        // hiện ra ở chỗ vật của mình gần địch nhất, không có vật nào thì tới trước mặt
        const o = st.vat
          .filter((q) => q.phe === a.phe && q.k === v.k)
          .sort((p, q) => Math.abs(p.x - d.x) - Math.abs(q.x - d.x) || p.so - q.so)[0];
        a.x = kep(o ? o.x : a.x + a.h * v.x, -SAN, SAN);
        if (o) o.het = 1;
        a.h = d.x >= a.x ? 1 : -1;
      } else if (v.l === "goi") {
        // gọi mọi vật đang nằm chờ bay về tay, hay bay tới địch
        for (const o of cuaTa(st, a))
          Object.assign(o, {
            ve2: v.toi,
            nam: 0,
            ghim: 0,
            g: 0,
            cho: 0,
            ve: 0,
            daTrung: 0,
            t: 0,
            song: 90,
            sat: v.sat,
            day: v.day,
            choang: v.choang,
          });
      } else if (v.l === "kich") {
        for (const o of cuaTa(st, a)) Object.assign(o, { het: 1, tach: [v.no] });
      } else if (v.l === "giu") {
        // địch bị túm đi theo tay mình
        if (d.vo > 0 || !["trung", "bay", "choang"].includes(d.tt)) return void (a.om = 0);
        d.x = kep(d.x + (a.x + a.h * v.x - d.x) * 0.35, -SAN, SAN);
        d.y = Math.max(0, d.y + (a.y + v.y - d.y) * 0.35);
        d.vx = d.vy = 0;
        d.choang = 6;
        d.don = null;
        d.tt = "trung";
      } else if (v.l === "vat") {
        thaVat(st, a, v, v.theo === undefined ? a.x + a.h * v.x : d.x + v.theo * a.h, (v.theo === undefined && !v.dat ? a.y : 0) + v.y);
      } else if (v.l === "don" || v.l === "tom") {
        if (a.t === v.f && v.no)
          st.sk.push({
            l: "no",
            k: v.no,
            x: a.x + (a.h * (v.h[0] + v.h[1])) / 2,
            y: a.y + (v.h[2] + v.h[3]) / 2,
            r: (v.h[1] - v.h[0]) / 2,
            h: a.h,
          });
        const luc = a.trung[k];
        if (luc !== undefined && !(v.nhip && a.t - luc >= v.nhip)) return;
        const [p, q] = [a.x + a.h * v.h[0], a.x + a.h * v.h[1]],
          x0 = Math.min(p, q),
          x1 = Math.max(p, q);
        if (!chamHop(d, x0, x1, a.y + v.h[2], a.y + v.h[3])) return;
        // đòn đánh cả hai phía thì đẩy địch ra xa mình, không theo hướng mặt
        const nguon = {
          phe: a.phe,
          phu: a.phu,
          gan: !a.phu,
          thuong: a.don?.[0] === "a",
          h: a.h,
          x: a.x,
          day: v.h[0] < -30 ? Math.sign(d.x - a.x) || a.h : a.h,
        };
        if (trung(st, nguon, d, v, kep(d.x, x0, x1), kep(a.y + 90, d.y + 30, d.y + 140))) {
          a.trung[k] = a.t;
          a.cham = 1;
          if (v.l === "tom" && ["trung", "bay"].includes(d.tt) && d.mau > 0) a.om = 1;
        }
      }
    });
  }
  function buocVat(st, o) {
    if (o.het) return tanVat(st, o);
    o.t++;
    const cho = o.cho || 0,
      d = st.ng[1 - o.phe],
      chu = st.ng[o.phe];
    if (o.dinhNguoi) {
      // bom dính: bám theo địch tới lúc nổ
      o.x = d.x;
      o.y = d.y + 80;
      if (o.t >= o.song) ((o.het = 1), tanVat(st, o));
      return;
    }
    if (o.t <= (o.treo || 0)) return; // còn lơ lửng chờ
    if (o.quay) {
      // bay vòng quanh chủ hay quanh địch. Nhân ma trận quay bằng số viết sẵn: sin, cos mỗi trình duyệt làm tròn một khác, đấu hai máy sẽ lệch.
      const c = o.quanh ? d : chu;
      o.u ??= [o.quay * o.goc[0], o.quay * o.goc[1]];
      const [p, q] = o.u,
        k = o.co2 || 1;
      o.u = [(p * 0.9959527 - q * 0.0898785) * k, (p * 0.0898785 + q * 0.9959527) * k];
      o.x = c.x + o.u[0];
      o.y = Math.max(o.r[1], c.y + 85 + o.u[1] * 0.8);
      if (!o.quanh && ["trung", "bay", "nga"].includes(chu.tt)) o.het = 1; // chủ trúng đòn thì vòng vật tắt
    }
    if (o.duoi) {
      o.vx = kep(o.vx + kep((d.x - o.x) * 0.03, -o.duoi, o.duoi), -11, 11);
      if (!o.dat) o.vy = kep(o.vy + kep((d.y + 85 - o.y) * 0.03, -o.duoi, o.duoi), -9, 9);
    }
    if (o.bamx) o.vx = kep(d.x - o.x, -o.bamx, o.bamx);
    if (o.ve2) {
      const c = o.ve2 === "chu" ? chu : d;
      o.vx = kep((c.x - o.x) * 0.3, -17, 17);
      o.vy = kep((c.y + 90 - o.y) * 0.3, -12, 12);
      if (o.ve2 === "chu" && Math.abs(c.x - o.x) < 34) o.het = 1;
    }
    if (o.nha && o.t % o.nha.moi === 0) thaVat(st, { phe: o.phe, phu: o.phu, h: d.x >= o.x ? 1 : -1 }, o.nha, o.x, o.y + (o.nha.y || 0));
    if (o.ve) o.vx = o.h * o.v0[0] * (1 - o.t / (o.song * 0.5)); // rìu bay chậm dần rồi quay về
    if (o.g) o.vy -= o.g;
    o.x += o.vx;
    o.y += o.vy;
    const chua = !["nga"].includes(d.tt) && d.vo <= 0 && d.an <= 0;
    if (o.hutv && o.t > cho && chua && d.giap <= 0 && Math.abs(d.x - o.x) < 280)
      d.x = kep(d.x + kep(o.x - d.x, -o.hutv, o.hutv), -SAN, SAN);
    if (o.tuong && o.t > cho + 1) {
      // tường: chặn địch và chặn vật bay của địch, nhảy qua được
      if (chamHop(d, o.x - o.r[0], o.x + o.r[0], 0, o.y + o.r[1]) && d.an <= 0)
        d.x = kep(o.x + (d.x >= o.x ? 1 : -1) * (o.r[0] + 24), -SAN, SAN);
      for (const p of st.vat)
        if (
          p.phe !== o.phe &&
          !p.tuong &&
          !p.nam &&
          !p.quay &&
          !p.het &&
          Math.abs(p.x - o.x) < p.r[0] + o.r[0] &&
          p.y - p.r[1] < o.y + o.r[1]
        ) {
          p.het = 1;
          p.tach = null;
          if (--o.tuong <= 0) o.het = 1;
        }
    }
    const rong = o.tuong ? 6 : 0; // tường đã đẩy địch ra sát mép, phải nới một chút mới chạm
    if (
      o.dua &&
      o.daTrung &&
      chua &&
      ["trung", "bay", "choang"].includes(d.tt) &&
      chamHop(d, o.x - o.r[0] - 20, o.x + o.r[0] + 20, o.y - o.r[1], o.y + o.r[1])
    )
      d.x = kep(d.x + o.vx, -SAN, SAN);
    if (
      o.t > cho &&
      (o.nhip ? o.t - o.trung >= o.nhip : !o.daTrung) &&
      chamHop(d, o.x - o.r[0] - rong, o.x + o.r[0] + rong, o.y - o.r[1], o.y + o.r[1])
    ) {
      const nguon = {
        phe: o.phe,
        phu: o.phu,
        h: o.h,
        x: o.vx ? d.x - Math.sign(o.vx) * 10 : st.ng[o.phe].x,
        day: o.quay ? Math.sign(d.x - chu.x) || o.h : o.hut ? Math.sign(o.x + o.vx * 4 - d.x) || o.h : Math.sign(o.vx) || o.h,
      };
      if (o.bam) {
        if (d.tt === "thu" || !chua) o.het = d.tt === "thu" ? 1 : 0;
        else Object.assign(o, { dinhNguoi: 1, t: 0, song: o.bam });
      } else if (trung(st, nguon, d, o, d.x, kep(o.y, d.y + 30, d.y + 140))) {
        o.trung = o.t;
        o.daTrung++;
        if (chu.tt === "don") chu.cham = 1;
        if (!o.nhip && !o.cho && !o.dua) o.het = 1;
      }
    }
    if (o.y - o.r[1] < 0 && o.vy < 0) {
      if (o.nay > 0) {
        o.nay--;
        o.y = o.r[1];
        o.vy *= -0.8;
      } else if (o.ghim) Object.assign(o, { nam: 1, vx: 0, vy: 0, g: 0, y: o.r[1], t: 0, song: o.ghim, ghim: 0 });
      else o.het = 1;
    }
    if (o.nay > 0 && Math.abs(o.x) > SAN) ((o.x = kep(o.x, -SAN, SAN)), (o.vx *= -1), o.nay--);
    if (o.t >= cho + o.song || Math.abs(o.x) > SAN + 420) o.het = 1;
    if (o.het) tanVat(st, o);
  }
  function tanVat(st, o) {
    st.sk.push({ l: "tan", k: o.k, chay: o.chay && 1, muc: o.muc, x: o.x, y: Math.max(10, o.y), vo: o.vo && 1 });
    for (const m of o.tach || []) thaVat(st, o, m, o.x + (m.x || 0) * o.h, Math.max(m.r[1] + 1, o.y + (m.y || 0)));
  }
  function buocNguoi(st, f, bam) {
    const V = D.VO_SI[f.id],
      d = st.ng[1 - f.phe],
      roi = ROI * laCua(st, "roi", 1),
      toc = V.toc * (f.hien > 0 ? 1.18 : 1) * (1 + cong(f, "toc")) * laCua(st, "toc", 1) * (f.quan > 0 ? 0.45 : 1),
      huong = ((bam & N.phai ? 1 : 0) - (bam & N.trai ? 1 : 0)) * (f.loan > 0 ? -1 : 1);
    f.t++;
    for (const k of ["vo", "giap", "an", "hien", "choTro", "choLuot", "loan", "trao", "cho2", "quan", "phan", "tang", "cuaSo", "choTron"])
      if (f[k] > 0) f[k]--;
    if (f.khien > 0) f.khien = Math.max(0, f.khien - 0.3);
    if (f.chay > 0) {
      // cháy làm mất máu dần nhưng không hạ gục
      f.chay--;
      if (f.mau > 1) f.mau = Math.max(1, f.mau - 0.22);
    }
    if (st.pha === "danh" && laCua(st, "khi", 0)) f.khi = Math.min(KHI_MAX, f.khi + laCua(st, "khi", 0));
    if (f.tt !== "thu") f.the = Math.min(100, f.the + 0.32);
    const co = (k) => f.dem[k] > 0,
      dung = (k) => (f.dem[k] = 0);
    const dat = chamDat(f),
      ranh = ["dung", "di", "khong", "thu"].includes(f.tt) && !(f.tt === "thu" && f.cung > 0),
      m = f.tt === "don" ? donCua(f) : null,
      // trúng rồi thì được huỷ đòn đang đánh để nối đòn mạnh hơn: đòn thường, chiêu, tuyệt kỹ
      bac = !m ? 0 : TON[f.don] >= KHI ? 9 : ["c1", "c2", "wu"].includes(f.don) ? 2 : ["sj", "wj"].includes(f.don) ? 1.5 : 1,
      noi = (b) => ranh || (m && f.cham && bac < b);
    if (f.cung > 0) f.cung--;
    const goiTk = ["wi", "si", "tuyet"].find((k) => co(k) && (f.hien > 0 || f.khi >= TON[k])),
      tk = goiTk && f.hien > 0 ? "tuyet" : goiTk;

    if (co("tro") && ["trung", "bay", "choang"].includes(f.tt) && f.khi >= KHI && f.mau > 0) {
      // thoát thân: tốn một vạch khí, hất địch ra
      dung("tro");
      f.khi -= KHI;
      f.vo = 34;
      f.lien = f.dau = 0;
      f.vy = 6;
      f.y = Math.max(f.y, 0.1);
      f.vx = -f.h * 6;
      vaoTt(f, "khong");
      st.sk.push({ l: "thoat", i: f.phe, x: f.x, y: f.y + 80 });
      if (Math.abs(d.x - f.x) < 190 && d.tt !== "nga") {
        d.don = null;
        d.vx = Math.sign(d.x - f.x || 1) * 9;
        d.choang = 24;
        vaoTt(d, chamDat(d) ? "trung" : "bay");
      }
    } else if (co("hien") && f.khi >= KHI_MAX && !(f.hien > 0) && (noi(3) || (m && bac === 1 && f.t < 9))) {
      dung("hien");
      f.khi = 0;
      f.hien = Math.round(HIEN * (1 + cong(f, "hien")));
      f.vo = 26;
      f.don = null;
      vaoTt(f, dat ? "dung" : "khong");
      st.sk.push({ l: "hien", i: f.phe, x: f.x, y: f.y + 80 });
      st.dung = 18;
      if (Math.abs(d.x - f.x) < 170 && d.vo <= 0 && d.tt !== "nga") {
        d.don = null;
        d.vx = Math.sign(d.x - f.x || 1) * 10;
        d.choang = 20;
        vaoTt(d, chamDat(d) ? "trung" : "bay");
      }
    } else if (tk && dat && noi(3)) {
      dung(goiTk);
      f.h = d.x >= f.x ? 1 : -1;
      ra(st, f, tk);
    } else if (co("wl") && ranh && dat && !(f.choVat > 0)) {
      dung("wl");
      f.h = d.x >= f.x ? 1 : -1;
      ra(st, f, "wl");
      f.choVat = 50;
    } else if (co("wo") && ranh && dat && f.khi >= TON.wo) {
      dung("wo");
      ra(st, f, "wo");
    } else if ((co("sj") || co("wj")) && dat && noi(1.5) && !(f.cho2 > 0)) {
      const k = co("sj") ? "sj" : "wj";
      dung(k);
      if (ranh) f.h = huong || (d.x >= f.x ? 1 : -1);
      ra(st, f, k);
      f.cho2 = 40;
    } else if ((co("c1") || co("c2") || co("wu")) && dat && noi(2) && !(f.cho > 0)) {
      const k = ["wu", "c2", "c1"].find(co);
      dung(k);
      if (ranh) f.h = huong || (d.x >= f.x ? 1 : -1);
      ra(st, f, k);
      f.cho = 34;
    } else if (co("danh") && f.tt === "luot" && dat) {
      dung("danh");
      ra(st, f, "lu");
    } else if ((co("c1") || co("c2")) && !dat && f.y > 30 && f.vy < 9 && (f.tt === "khong" || (m && f.don.startsWith("kh") && f.cham))) {
      dung("c1");
      dung("c2");
      f.h = huong || (d.x >= f.x ? 1 : -1);
      ra(st, f, "bo");
    } else if (co("danh") && (ranh || (m?.ke && f.cham && f.t > 8) || (m?.ke && dat && f.t > m.dung - 7))) {
      dung("danh");
      if (ranh && huong) f.h = huong;
      ra(st, f, ranh ? (dat ? "a1" : "kh") : m.ke);
    } else if ((co("tro") || co("so")) && ranh && f.choTro <= 0 && f.tro) {
      const don = co("so") ? "c2" : "c1"; // giữ S thì trợ chiến ra chiêu hai
      dung("tro");
      dung("so");
      f.choTro = f.choTroMax = Math.round(CHO_TRO * (1 - cong(f, "tro")));
      const h = d.x >= f.x ? 1 : -1;
      st.tro.push({
        phe: f.phe,
        phu: 1,
        id: f.tro,
        don,
        x: kep(f.x - h * 20, -SAN, SAN),
        y: 0,
        vx: 0,
        vy: 0,
        h,
        t: -14,
        trung: {},
        cham: 0,
        giap: 0,
        an: 0,
      });
      st.sk.push({ l: "goi", i: f.phe, x: f.x, y: 80 });
    } else if (co("luot") && f.choLuot <= 0 && !(f.quan > 0) && (ranh || (m && f.cham && bac < 3))) {
      dung("luot");
      f.don = null;
      f.choLuot = 34;
      const h = huong || f.h;
      f.h = h;
      f.vx = h * 13;
      if (!dat) f.vy = 1.5;
      f.vo = Math.max(f.vo, 9);
      vaoTt(f, "luot");
      st.sk.push({ l: "luot", i: f.phe, x: f.x, y: f.y, h });
      if (cong(f, "phao"))
        st.vat.push({
          k: "phao",
          so: ++st.so,
          phe: f.phe,
          h,
          t: 0,
          trung: -999,
          daTrung: 0,
          x: f.x,
          y: 40,
          vx: 0,
          vy: 0,
          r: [52, 60],
          cho: 12,
          song: 10,
          sat: 30,
          day: [3, 0],
          choang: 18,
        });
    } else if (co("nhay") && !(f.quan > 0) && (ranh || (f.tt === "don" && bac < 2 && f.cham)) && (dat || f.nhayCon > 0)) {
      dung("nhay");
      if (!dat) f.nhayCon--;
      f.don = null;
      f.vy = dat ? 13.6 : 12;
      f.y = Math.max(f.y, 0.1);
      f.vx = huong * toc * 1.1;
      vaoTt(f, "khong");
      st.sk.push({ l: "nhay", i: f.phe, x: f.x, y: f.y });
    }
    if (f.cho > 0) f.cho--;
    if (f.choVat > 0) f.choVat--;

    if (f.tt === "don") {
      const n = donCua(f);
      if (f.y <= 0) f.vx *= 0.8;
      chayViec(st, f, n);
      if (f.tt === "don" && f.t >= n.dung) {
        f.don = null;
        vaoTt(f, f.y > 0 ? "khong" : "dung");
      }
    } else if (f.tt === "trung" || f.tt === "choang") {
      f.vx *= 0.86;
      if (--f.choang <= 0) {
        f.lien = f.dau = 0;
        vaoTt(f, "dung");
      }
    } else if (f.tt === "nga") {
      f.vx *= 0.8;
      if (f.t > 30 && f.mau > 0) {
        f.vo = 18;
        f.lien = f.dau = 0;
        vaoTt(f, "dung");
      }
    } else if (f.tt === "luot") {
      f.vx *= 0.93;
      if (f.t >= 14) vaoTt(f, f.y > 0 ? "khong" : "dung");
    } else if (["dung", "di", "thu"].includes(f.tt) && f.y <= 0) {
      if (f.cung > 0 || bam & N.thu) {
        if (f.tt !== "thu") {
          vaoTt(f, "thu");
          f.cuaSo = f.choTron > 0 || bam & N.vung ? 0 : TRON + cong(f, "tron");
          f.choTron = CHO_TRON;
          f.h = d.x >= f.x ? 1 : -1;
        }
        f.vx *= 0.8;
      } else if (huong) {
        if (f.tt !== "di") vaoTt(f, "di");
        f.h = huong;
        f.vx = huong * toc;
      } else {
        if (f.tt !== "dung") vaoTt(f, "dung");
        f.vx *= 0.6;
        f.h = d.x >= f.x ? 1 : -1;
      }
    } else if (f.tt === "khong" && huong) f.vx += (huong * toc * 1.1 - f.vx) * 0.12;

    f.x = kep(f.x + f.vx, -SAN, SAN);
    if (f.y > 0 || f.vy > 0) {
      f.vy -= roi * (f.tt === "bay" ? 0.82 : 1);
      f.y += f.vy;
      if (f.y <= 0) {
        f.y = f.vy = 0;
        f.nhayCon = 1;
        if (f.tt === "bay") {
          vaoTt(f, "nga");
          st.sk.push({ l: "nga", i: f.phe, x: f.x });
        } else if (f.tt === "khong" || (f.tt === "don" && (f.don.startsWith("kh") || f.don === "bo"))) {
          f.don = null;
          vaoTt(f, "dung");
          st.sk.push({ l: "cham", i: f.phe, x: f.x });
        }
      }
    }
  }
  function buocTro(st, a) {
    a.t++;
    const m = DON[a.id][a.don];
    if (a.t < 0) return;
    if (a.giap > 0) a.giap--;
    if (a.an > 0) a.an--;
    if (a.y <= 0) a.vx *= 0.8;
    chayViec(st, a, m);
    a.x = kep(a.x + a.vx, -SAN, SAN);
    if (a.y > 0 || a.vy > 0) {
      a.vy -= ROI;
      a.y = Math.max(0, a.y + a.vy);
      if (!a.y) a.vy = 0;
    }
    if (a.t > m.dung + 8) a.het = 1;
  }
  function thayNguoi(st) {
    const con = st.ng.map((f, i) => i === st.ket || st.doi[i].length > 0);
    if (!con[0] || !con[1]) {
      st.pha = "xong";
      st.thang = con[0] ? 0 : con[1] ? 1 : -1;
      return;
    }
    st.ng = st.ng.map((f, i) => {
      if (i === st.ket) return ((f.con = Math.min(f.max, f.mau + f.max * 0.2)), f);
      return Object.assign(nguoi(st.doi[i].shift(), i), { thang: f.thang, khi: f.khi });
    });
    st.hiep++;
    xepHiep(st);
  }
  // Một khung. b0, b1: các nút đang giữ của hai bên (cộng các số trong N).
  function buoc(st, b0, b1) {
    st.sk = [];
    st.ng.forEach((f, i) => {
      const b = i ? b1 : b0;
      for (const k of BAM)
        if (b & N[k] && !(f.cu & N[k])) {
          let m = (b & N.w && KEM_W[k]) || (b & N.thu && KEM_S[k]) || k;
          if (f.y > 0 && k !== "tuyet") m = k; // trên không thì chỉ có đòn không và đòn bổ
          if (m === "wl" && !["dung", "di", "thu"].includes(f.tt)) m = k; // đang ra đòn thì W+L vẫn là lướt để huỷ đòn
          if (k === "tro" && ["trung", "bay", "choang"].includes(f.tt)) m = k; // đang bị đánh thì luôn là thoát thân
          f.dem[m] = NHO;
          if (k === "danh" || k === "nhay") f.gan[k] = 5;
        }
      // bấm Đánh và Nhảy gần như cùng lúc, đủ ba vạch khí: biến hình
      if (f.gan.danh > 0 && f.gan.nhay > 0 && f.khi >= KHI_MAX) {
        f.dem.hien = NHO;
        f.dem.danh = f.dem.sj = f.dem.wj = f.dem.nhay = f.gan.danh = 0;
      }
      f.cu = b;
    });
    if (st.dien) {
      if (--st.dien.t <= 0) st.dien = null;
      return st.sk;
    }
    if (st.dung > 0) {
      st.dung--;
      return st.sk;
    }
    st.tp++;
    const danh = st.pha === "danh";
    if (st.pha === "vao" && st.tp >= 100) {
      st.pha = "danh";
      st.tp = 0;
      for (const f of st.ng) f.dem = {};
      st.sk.push({ l: "batdau" });
    }
    st.ng.forEach((f, i) => buocNguoi(st, f, danh && f.mau > 0 ? (i ? b1 : b0) : ((f.dem = {}), 0)));
    const [a, b] = st.ng;
    if (!a.y && !b.y && !a.an && !b.an && a.tt !== "nga" && b.tt !== "nga" && a.tt !== "luot" && b.tt !== "luot") {
      const k = 46 - Math.abs(a.x - b.x);
      if (k > 0) {
        const h = Math.sign(a.x - b.x) || (a.phe ? 1 : -1);
        a.x = kep(a.x + (h * k) / 2, -SAN, SAN);
        b.x = kep(b.x - (h * k) / 2, -SAN, SAN);
      }
    }
    for (const t of st.tro) buocTro(st, t);
    st.tro = st.tro.filter((t) => !t.het);
    for (const o of [...st.vat]) buocVat(st, o); // vật mới tách ra thì khung sau mới chạy
    st.vat = st.vat.filter((o) => !o.het);
    for (const f of st.ng) for (const o of [f.dem, f.gan]) for (const k in o) if (o[k] > 0) o[k]--;
    if (danh) {
      if (st.tap) {
        // tập đánh: không hết giờ, thôi đánh một lúc thì máu và khí đầy lại
        for (const f of st.ng) if (!f.lien) Object.assign(f, { mau: Math.min(f.max, f.mau + 8), khi: Math.min(KHI_MAX, f.khi + 2) });
      } else {
        st.gio--;
        if (a.mau <= 0 || b.mau <= 0 || st.gio <= 0) {
          const ta = a.mau / a.max,
            t = b.mau / b.max;
          st.ket = ta === t ? -1 : ta > t ? 0 : 1;
          if (st.ket >= 0) st.ng[st.ket].thang++;
          st.pha = "het";
          st.tp = 0;
          st.sk.push({ l: "het", i: st.ket, hetGio: st.gio <= 0 });
        }
      }
    } else if (st.pha === "het" && st.tp >= 150) {
      if (st.doi) return (thayNguoi(st), st.sk);
      const x = st.ng.findIndex((f) => f.thang >= st.can);
      if (x >= 0 || st.hiep >= 5) {
        st.pha = "xong";
        st.thang = x >= 0 ? x : a.thang === b.thang ? -1 : a.thang > b.thang ? 0 : 1;
      } else {
        st.hiep++;
        xepHiep(st);
      }
    }
    return st.sk;
  }

  // ---------- Máy đánh ----------
  // Bộ số học được: cho máy tự đấu khoảng 50.000 trận, rồi lấy điểm giữa bộ viết tay và bộ học được (đi xa hơn thì Mai, Ảnh Đăng thắng quá 67%). H truyền vào taoMay để so hai bộ với nhau.
  const HOC = {
    luotDanh: 0.33,
    khongC1: 0.145,
    noiTuyet: 0.46,
    noiChieu: 0.635,
    cho: 3,
    choThem: 8,
    tamDo: 189.5,
    do: 0.62,
    giuDo: 13,
    ne: 0.25,
    vat: 0.595,
    hien: 0.455,
    tuyetXa: 0.055,
    goiTro: 0.14,
    thuong: 0.68,
    banXa: 0.515,
    xong: 0.14,
    luiXa: 0.28,
    c1Xa: 0.23,
    luot: 0.325,
    nhay: 0.395,
    lui: 0.08,
  };
  // kho 0..1: càng cao phản xạ càng nhanh, đỡ nhiều hơn, liền chiêu dài hơn. rn: hàm ngẫu nhiên.
  function taoMay(i, kho, rn, H = HOC) {
    let ke = 0,
      giu = 0,
      nhip = 0;
    const tuyetNao = (f) => (f.khi >= TON.wi && rn() < 0.35 ? N.w | N.tuyet : rn() < 0.5 ? N.thu | N.tuyet : N.tuyet);
    return (st) => {
      const f = st.ng[i],
        d = st.ng[1 - i],
        V = D.VO_SI[f.id];
      nhip++;
      if (st.pha !== "danh") return 0;
      if (nhip % 2) return giu; // nhả nút một khung để lần bấm sau được tính
      const xa = Math.abs(d.x - f.x),
        toi = d.x >= f.x ? N.phai : N.trai,
        lui = toi === N.phai ? N.trai : N.phai,
        vatToi = st.vat.some(
          (o) =>
            o.phe !== i &&
            !o.nam &&
            !o.quay &&
            !o.nha &&
            !o.dinhNguoi &&
            Math.abs(o.x - f.x) < 150 + Math.abs(o.vx) * 9 &&
            (o.vx === 0 || Math.sign(f.x - o.x) === Math.sign(o.vx)),
        ),
        bi = ["trung", "bay", "choang"].includes(f.tt);
      if (f.tt === "luot" && xa < 150 && rn() < H.luotDanh + kho * 0.4) return N.danh;
      if (f.tt === "khong" && f.vy < 2 && f.y > 60 && xa < 230 && rn() < kho * H.khongC1) return N.c1;
      if (bi) return f.khi >= 200 && f.lien > 4 && rn() < 0.05 * kho ? N.tro : 0;
      // đang trúng thì nối đòn
      if (f.tt === "don" && f.cham) {
        if (rn() > 0.25 + kho * 0.75) return 0;
        if (f.khi >= KHI && (f.don === "a3" || f.don[0] === "c") && rn() < 0.12 + kho * H.noiTuyet) return tuyetNao(f);
        if (f.don === "a3" && rn() < H.noiChieu) return [N.c1, N.c2, N.thu | N.danh, N.w | N.danh, N.w | N.c1][Math.floor(rn() * 5)];
        if (f.don === "sj" || f.don === "wj") return rn() < 0.6 ? N.c1 : N.c2;
        return N.danh;
      }
      if (nhip < ke) return giu;
      ke = nhip + H.cho + Math.floor((1 - kho) * 22 + rn() * H.choThem);
      giu = 0;
      const nguy = (d.tt === "don" && xa < H.tamDo) || vatToi;
      if (nguy && rn() < 0.12 + kho * H.do) {
        ke = nhip + H.giuDo;
        if (rn() < H.ne) return N.luot | (rn() < 0.5 ? toi : lui);
        // máy giỏi mới canh được nhịp đỡ trọn, còn lại là đỡ thường
        return (giu = N.thu | (rn() < (kho - 0.6) * 0.45 ? 0 : N.vung));
      }
      if (d.tt === "thu" && xa < 72 && f.tt !== "khong" && rn() < 0.1 + kho * H.vat) return N.w | N.luot; // địch co đỡ thì vật
      if (f.khi >= KHI_MAX && rn() < 0.2 + kho * H.hien) return N.hien;
      if (f.hien > 0 && f.hien < 170 && xa < 240) return N.tuyet; // sắp hết biến hình thì tung chiêu kết
      if (d.tt === "choang" && f.khi >= KHI && xa < 200) return tuyetNao(f);
      if (f.khi >= TON.wo + KHI && xa > 240 && rn() < H.tuyetXa * kho) return N.w | N.tro;
      if (f.choTro <= 0 && xa < 420 && rn() < 0.1 + kho * H.goiTro) return N.tro;
      if (xa < V.tam + 6 && Math.abs(d.y - f.y) < 90)
        return rn() < H.thuong ? N.danh : [N.c2, N.c1, N.thu | N.danh, N.w | N.danh][Math.floor(rn() * 4)];
      const r = rn();
      if (V.xa && xa > 130 && r < H.banXa) return r < 0.14 ? N.w | N.c1 : N.c1;
      if (xa > 110 && xa < 230 && r > 1 - H.xong) return N.w | N.danh;
      if (V.xa && xa < 260 && r > 1 - H.luiXa) return (giu = lui);
      if (xa > 170 && r < H.c1Xa) return N.c1;
      if (xa > 210 && r < H.luot) return N.luot | toi;
      if (r < H.nhay) return N.nhay | (giu = toi);
      if (r > 1 - H.lui) giu = lui;
      else giu = toi;
      return giu;
    };
  }
  const api = { D, N, DON, donCua, SAN, KHI, KHI_MAX, HIEN, CHO_TRO, LIEN_MAX, TON, TRON, cong, tao, buoc, taoMay, HOC };
  if (typeof module === "object") module.exports = api;
  else root.LD = api;
})(globalThis);
