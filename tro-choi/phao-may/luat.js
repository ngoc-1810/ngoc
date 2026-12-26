// Pháo Mây: luật chơi, không đụng tới màn hình nên thử được bằng Node. Chủ phòng (hoặc máy mình khi chơi một mình) gọi các hàm này,
// mỗi hàm trả về "kịch bản" là danh sách việc xảy ra theo nhịp (60 nhịp một giây) để mọi máy phát lại giống nhau.
(function (goc) {
  const D = typeof require === "function" && typeof module !== "undefined" ? require("./du-lieu/tat-ca.js") : goc.PMD;
  const W = 1800,
    H = 900,
    TRONG = 0.25,
    NHANH = 21.5,
    GIO = 0.0135,
    MAU = 1000,
    DIEM = 120; // trọng lực và tốc độ tính theo điểm ảnh mỗi nhịp; DIEM: một điểm hành động bằng bao nhiêu số chờ
  const RAD = Math.PI / 180,
    kep = (v, a, b) => Math.max(a, Math.min(b, v));
  const rung = (hat) => {
    let h = (Math.abs(hat | 0) % 2147483646) + 1;
    return () => ((h = (h * 16807) % 2147483647) - 1) / 2147483646;
  };

  // ---------- Địa hình: mỗi điểm ảnh một byte, 1 là đất ----------
  function dungDat(map, hat) {
    const m = new Uint8Array(W * H),
      rn = rung(hat * 31 + 7),
      song = Array.from({ length: 5 }, (_, i) => [rn() * 6.28, ((1.2 + i * 1.1 + rn()) * 2 * Math.PI) / W, 1 / (i + 1)]);
    const nhap = (x) => song.reduce((t, [p, f, a]) => t + Math.sin(p + x * f) * a, 0) / 2.2; // khoảng -1 tới 1
    const cot = (x, a, b) => {
      for (let y = Math.max(0, a | 0); y < Math.min(H, b); y++) m[y * W + x] = 1;
    };
    const khoi = (cx, cy, rx, day, nhan = 14) => {
      for (let x = Math.max(0, (cx - rx) | 0); x < Math.min(W, cx + rx); x++) {
        const u = (x - cx) / rx,
          d = Math.sqrt(1 - u * u);
        cot(x, cy + nhap(x * 1.7) * nhan * d - Math.min(1, d * 3) * 4, cy + 8 + day * d * (0.82 + 0.18 * nhap(x * 5)));
      }
    };
    const nen = (f) => {
      for (let x = 0; x < W; x++) cot(x, f(x), H);
    };
    switch (D.BAN_DO[map].kieu) {
      case "doi":
        nen((x) => 610 + nhap(x) * 120);
        khoi(W / 2, 370, 150, 60);
        break;
      case "nui":
        nen((x) => 690 - 300 * Math.exp(-(((x - W / 2) / 260) ** 2)) + nhap(x) * 60);
        break;
      case "lom":
        nen((x) => 480 + 250 * Math.exp(-(((x - W / 2) / 330) ** 2)) + nhap(x) * 38);
        khoi(W / 2, 430, 130, 55);
        break;
      case "song":
        nen((x) => 640 + Math.sin(x / 105 + rn.length) * 46 + nhap(x) * 50);
        khoi(430, 400, 150, 55);
        khoi(W - 430, 400, 150, 55);
        break;
      case "bac":
        nen((x) => {
          const u = Math.abs(x - W / 2);
          return u > 620 ? 640 : 640 - Math.floor((620 - u) / 78) * 38;
        });
        break;
      case "thung":
        nen((x) => 700 - 230 * (Math.abs(x - W / 2) / (W / 2)) ** 1.6 + nhap(x) * 42);
        khoi(W / 2, 450, 170, 60);
        break;
      case "hai":
        nen((x) => 700 - 250 * (Math.exp(-(((x - 480) / 170) ** 2)) + Math.exp(-(((x - W + 480) / 170) ** 2))) + nhap(x) * 46);
        break;
      case "treo":
        for (const [x, y, r, d] of [
          [190, 620, 170, 130],
          [530, 500, 145, 100],
          [380, 330, 90, 55],
        ]) {
          khoi(x, y, r, d);
          khoi(W - x, y, r, d);
        }
        khoi(W / 2, 640, 185, 130);
        khoi(W / 2, 370, 110, 60);
        break;
      case "cau": {
        const f = (x) => 540 + nhap(x) * 45;
        for (let x = 0; x < W; x++)
          if (x < 560 || x > W - 560) cot(x, f(x), H);
          else {
            const u = (x - W / 2) / 340;
            cot(x, 560 + 46 * (1 - u * u), 596 + 46 * (1 - u * u));
          }
        break;
      }
      case "thap": {
        let x0 = 30;
        while (x0 < W - 120) {
          const r = 120 + rn() * 110,
            y = 430 + rn() * 260;
          for (let x = x0 | 0; x < Math.min(W - 20, x0 + r); x++) cot(x, y, H);
          x0 += r + 26 + rn() * 26;
        }
        break;
      }
      case "gon": // ba con sóng thấp, hai bục đá treo trên cao
        nen((x) => 640 - 90 * Math.cos((x / W) * 6 * Math.PI) + nhap(x) * 34);
        khoi(600, 350, 105, 48);
        khoi(W - 600, 350, 105, 48);
        break;
      case "thach": // những khối thạch bầu, giữa các khối là khe hẹp
        for (const [x, y, r] of [
          [150, 600, 165],
          [470, 520, 145],
          [760, 640, 135],
        ]) {
          khoi(x, y, r, 330, 8);
          khoi(W - x, y, r, 330, 8);
        }
        khoi(W / 2, 390, 125, 64);
        break;
      case "mai": // mái nhà dốc hai bên, ở giữa là sân thấp
        nen((x) => {
          const u = Math.abs(x - W / 2),
            v = (u % 300) / 300;
          return (u < 150 ? 660 : 610 - Math.floor(u / 300) * 45) - 74 * (1 - Math.abs(v * 2 - 1)) + nhap(x) * 10;
        });
        khoi(W / 2, 420, 150, 46, 6);
        break;
      case "bao": // mắt bão: hai vách hai bên, mây treo so le ở giữa
        nen((x) => {
          const u = Math.abs(x - W / 2);
          return u > 520 ? 560 - (u - 520) * 0.12 + nhap(x) * 40 : H;
        });
        khoi(620, 610, 120, 80);
        khoi(W - 620, 610, 120, 80);
        khoi(W / 2, 480, 150, 90);
        break;
      default:
        khoi(270, 560, 250, 190);
        khoi(W - 270, 560, 250, 190);
        khoi(W / 2, 610, 300, 170);
        khoi(620, 360, 130, 70);
        khoi(W - 620, 360, 130, 70); // "dao"
    }
    return m;
  }
  const co = (m, x, y) => x >= 0 && x < W && y >= 0 && y < H && m[(y | 0) * W + (x | 0)] === 1;
  const khoet = (s, dat, x, y, r, dap = 0) => {
    const h = [x, y, r].map(Math.round);
    if (dap) h.push(1);
    dao(dat, ...h);
    s.ho.push(h);
  }; // làm tròn trước khi đào: máy khách dựng lại đất từ s.ho
  function dao(m, x, y, r, dap = 0) {
    // khoét một hố tròn; dap = 1 thì đắp thêm một khối đất tròn
    x |= 0;
    y |= 0;
    r |= 0;
    for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++) {
      const d = Math.sqrt(r * r - (j - y) ** 2) | 0;
      m.fill(dap, j * W + Math.max(0, x - d), j * W + Math.min(W, x + d + 1));
    }
  }
  // Đắp đất: ai đứng trong khối mới thì được nâng lên mặt, thùng cũng vậy.
  function dapDat(s, dat, x, y, r, kb, t) {
    khoet(s, dat, x, y, r, 1);
    kb.push({ t, k: "dapdat", x: Math.round(x), y: Math.round(y), ho: Math.round(r) });
    const nang = (o) => {
      const y0 = o.y;
      while (o.y > 40 && co(dat, o.x, o.y - 1)) o.y--;
      return o.y !== y0;
    };
    for (const o of song(s)) if (!o.bay && Math.abs(o.x - x) <= r && nang(o)) kb.push({ t, k: "toi", i: o.id, x: Math.round(o.x), y: o.y });
    for (const c of s.thung) if (Math.abs(c.x - x) <= r && nang(c)) kb.push({ t, k: "thung", ...c });
  }
  const matDat = (m, x) => {
    for (let y = 0; y < H; y++) if (co(m, x, y)) return y;
    return -1;
  };
  const chan = (m, x, y) => {
    y |= 0;
    while (y < H && !co(m, x, y)) y++;
    return y;
  }; // rơi thẳng từ y tới mặt đất; H là rơi khỏi bản đồ

  // ---------- Ván ----------
  // ds: [{ ten, phe, nv, vk, ban, may }], che: "dau", "sinh" (sinh tồn, đợt quái không dứt), "phieu" (kèm chang) hoặc "thu" (bài Thử tài, chang là số bài). kho, nhe: đông người thì quái nhiều máu và đánh đau hơn
  function vanMoi({ ds, map, hat = 1, che = "dau", chang = 0, muc = 1 }) {
    // muc: 0 dễ, 1 thường, 2 khó (phiêu lưu)
    const s = {
        che,
        chang,
        muc,
        lang: 0,
        kho: (0.25 + ds.length * 0.25) * [0.75, 1, 1.4][muc],
        nhe: Math.min(1, 0.4 + ds.length * 0.2) * [0.7, 1, 1.6][muc],
        dot: 0,
        map,
        hat,
        lan: 0,
        vong: 1,
        gio: 0,
        luot: -1,
        win: null,
        ho: [],
        thung: [],
        hen: [], // trứng nằm chờ nổ
        ng: [],
        k: 1,
      },
      dat = dungDat(map, hat),
      phe = [0, 1].map((p) => ds.filter((d) => d.phe === p).length),
      dem = [0, 0];
    for (const d of ds) {
      const i = dem[d.phe]++,
        n = phe[d.phe],
        tu = 90 + (i + 0.5) * (680 / n);
      them(s, dat, d, d.phe ? W - tu : tu);
    }
    if (che === "thu") bayBai(s, dat);
    else if (che !== "dau") raDot(s, dat, []);
    doiGio(s);
    chonLuot(s, dat);
    return { s, dat };
  }
  // Thử tài: người chơi một chỗ, bia một chỗ, súng và kỹ năng cho sẵn, bắn đúng số phát là hết.
  function bayBai(s, dat) {
    const b = D.THU_TAI[s.chang],
      o = s.ng[0];
    for (const [x, y, r, dap] of b.ho || []) khoet(s, dat, x, y, r, dap);
    Object.assign(s, { dan: b.dan, kho: 1, nhe: 1 });
    Object.assign(o, { vk: b.vk, kn: [...b.kn], dc: [...D.DO_MAC], x: b.x, y: b.y || matDat(dat, b.x), no: b.no || 0 });
    for (const [quai, x, y, hp] of b.bia) {
      const q = them(s, dat, { quai, phe: 1 }, x);
      Object.assign(q, { x, y: D.QUAI[quai].bay ? y : y ? chan(dat, x, y) : matDat(dat, x) });
      if (hp) q.hp = q.max = hp;
    }
  }
  const baO = (ds, kho, mac) =>
    [...new Set([...(Array.isArray(ds) ? ds : []).slice(0, 3).filter((k) => kho.includes(k)), ...mac])].slice(0, 3); // đúng ba món hợp lệ, thiếu thì lấy món mặc định
  // Hệ số nhân của một người: thú đồng hành, thú cưỡi và thời trang nhân với nhau.
  const noi = (o, k) => Object.keys(D.MAC).reduce((a, l) => a * (D.MAC[l][o.mac?.[l]]?.[k] || 1), D.BAN[o.ban]?.[k] || 1);
  function them(s, dat, d, x) {
    const q = d.quai ? D.QUAI[d.quai] : null,
      R = q?.R || 24,
      mac = D.macChuan(q ? null : d.mac),
      mau = Math.round(q ? q.mau * (s.kho || 1) : MAU * noi({ ban: d.ban, mac }, "mau"));
    for (let i = 0; i < 60 && matDat(dat, x) < 0; i++) x = kep(x + (i & 1 ? i : -i) * 12, 30, W - 30); // gặp khoảng trống thì dò sang bên
    const y = q?.bay ? 190 + ((s.k * 53) % 140) : matDat(dat, x);
    const o = {
      id: s.k++,
      ten: d.ten || q?.ten || "Bạn",
      phe: d.phe,
      nv: d.nv || "",
      quai: d.quai || "",
      vk: Object.hasOwn(D.SUNG, d.vk) ? d.vk : q?.vk || "tao",
      ban: Object.hasOwn(D.BAN, d.ban) ? d.ban : "",
      mac,
      may: d.may || (q ? "vua" : ""),
      chu: d.chu ?? null,
      kim: d.kim || 1,
      x,
      y: y < 0 ? H : y,
      huong: d.phe ? -1 : 1,
      goc: 45,
      hp: mau,
      max: mau,
      no: 0,
      cho: q ? 60 + ((s.k * 37) % 90) : (s.k * 37) % 60,
      R,
      bay: q?.bay ? 1 : 0,
      khien: 0,
      lua: 0,
      doc: 0,
      di: 0,
      diem: 0,
      bang: 0,
      cam: 0,
      troi: 0,
      yeu: 0,
      mu: 0,
      an: 0,
      phan: 0,
      phat: 0,
      trung: 0,
      kn: baO(d.kn, D.KY_CHON, D.KY_MAC),
      dc: baO(d.dc, Object.keys(D.DO), D.DO_MAC),
      nguoi: {},
    };
    s.ng.push(o);
    return o;
  }
  const song = (s, p) => s.ng.filter((o) => o.hp > 0 && (p === undefined || o.phe === p));
  // ---------- Thùng tiếp tế ----------
  function tiepTe(s, dat, kb, t) {
    // cứ 4 lượt thả một thùng, nhiều nhất 3 thùng trên bản đồ
    if (s.che === "thu") return;
    if (s.vong % 4 || s.thung.length > 2) return;
    const rn = rung(s.hat * 53 + s.vong * 419),
      ds = Object.keys(D.THUNG);
    for (let i = 0; i < 12; i++) {
      const x = Math.round(80 + rn() * (W - 160)),
        y = matDat(dat, x);
      if (y < 0 || song(s).some((o) => Math.abs(o.x - x) < 50)) continue;
      const c = { id: s.vong, x, y, l: ds[Math.floor(rn() * ds.length)] };
      s.thung.push(c);
      kb.push({ t, k: "thung", ...c });
      return;
    }
  }
  function nhanThung(s, o, c, kb, t) {
    s.thung.splice(s.thung.indexOf(c), 1);
    if (c.l === "mau") o.hp = Math.min(o.max, o.hp + 300);
    if (c.l === "no") o.no = 100;
    if (c.l === "khien") o.khien = 1;
    if (c.l === "manh") o.manh = 1;
    kb.push({ t, k: "nhat", id: c.id, x: c.x, y: c.y, l: c.l, i: o.id, hp: o.hp, khien: o.khien });
  }
  // Người o đang đứng chạm thùng nào thì lấy thùng đó. Gọi sau mỗi bước đi.
  function nhat(s, o, kb) {
    const c = s.thung.find((c) => Math.abs(c.x - o.x) < o.R + 12 && Math.abs(c.y - o.y) < 44);
    if (c) nhanThung(s, o, c, kb, 0);
    return !!c;
  }

  // Sinh tồn: hạ trùm xong thì sang bản đồ kế, người đã gục đứng dậy với nửa máu.
  function doiMap(s, dat, kb, t) {
    s.map = D.THU_MAP[(D.THU_MAP.indexOf(s.map) + 1) % D.THU_MAP.length];
    s.hat++;
    s.ho = [];
    s.thung = [];
    s.hen = [];
    dat.set(dungDat(s.map, s.hat));
    kb.push({ t, k: "map", map: s.map, hat: s.hat });
    const ta = s.ng.filter((o) => o.phe === 0);
    ta.forEach((o, i) => {
      if (o.hp <= 0) {
        o.hp = Math.round(o.max / 2);
        o.lua = o.doc = o.khien = 0;
        o.cho = 400;
        kb.push({ t, k: "song", i: o.id, hp: o.hp });
      }
      let x = Math.round(90 + ((i + 0.5) * 680) / ta.length);
      for (let k = 0; k < 60 && matDat(dat, x) < 0; k++) x = kep(x + (k & 1 ? k : -k) * 12, 30, W - 30);
      o.x = x;
      o.y = matDat(dat, x);
      o.huong = 1;
      kb.push({ t, k: "toi", i: o.id, x, y: o.y });
    });
  }
  function raDot(s, dat, kb, t = 0) {
    const ds = s.che === "sinh" ? D.dotSinh(s.dot, rung(s.hat * 71 + s.dot * 1009)) : D.CHANG[s.chang].dot[s.dot];
    if (s.che === "sinh" && s.dot) {
      s.kho *= 1.06;
      s.nhe *= 1.045;
    }
    ds.forEach((quai, i) => {
      const o = them(s, dat, { quai, phe: 1 }, W - 160 - (i * 620) / ds.length - (D.QUAI[quai].trum ? 140 : 0));
      kb.push({ t, k: "ra", o: { ...o } });
    });
  }
  function doiGio(s) {
    const rn = rung(s.hat * 977 + s.lan * 131 + 5);
    if (s.che === "thu") return void (s.gio = D.THU_TAI[s.chang].gio);
    s.gio = s.lang > 0 ? 0 : Math.round((rn() * 2 - 1) * 50 * (D.BAN_DO[s.map].gio || 1)) / 10;
  }
  const nguoiDi = (s) => s.ng.find((o) => o.id === s.luot);
  const quangDi = (o) => 130 * noi(o, "di"); // quãng được đi bộ mỗi lượt
  // ---------- Kỹ năng, đạo cụ ----------
  // k: một ô bắn (thuong, lien, toa, ba ô chọn, "thu" là kỹ năng của bạn đồng hành), một đạo cụ, "bay" hoặc "pow".
  const ky = (o, k) =>
    k === "bay"
      ? D.BAY
      : k === "thu"
        ? D.BAN[o.ban]
          ? { ...D.KY[D.BAN[o.ban].kn], cho: D.CHO_THU }
          : null
        : ["thuong", "lien", "toa", ...o.kn].includes(k)
          ? D.KY[k]
          : o.dc.includes(k)
            ? D.DO[k]
            : null;
  const san = (o, k) =>
    k === "thuong"
      ? true
      : o.quai || o.cam > 0
        ? false
        : k === "pow"
          ? o.no >= 100
          : !!ky(o, k) && !(o.nguoi[k] > 0) && !(k === "bay" && o.troi > 0);
  // Trả điểm hành động: dồn số chờ và thêm nộ theo số điểm đã bỏ ra.
  function tra(o, gia, k) {
    o.cho += gia * DIEM * noi(o, "nhanh") * (D.QUAI[o.quai]?.trum ? 0.72 : 1);
    o.no = Math.min(100, o.no + gia * 4 * noi(o, "no"));
    const c = k && ky(o, k)?.cho;
    if (c) o.nguoi[k] = c * DIEM * noi(o, "hoiKy");
  }

  // Ai có số chờ nhỏ nhất thì tới lượt. Trả về các việc đầu lượt (hồi máu, cháy, độc).
  function chonLuot(s, dat, kb = [], t = 0) {
    for (let lap = 0; lap < 60; lap++) {
      if (xetThang(s, dat, kb, t)) return kb;
      const o = song(s)
          .filter((x) => !D.QUAI[x.quai]?.im)
          .reduce((a, b) => (b.cho < a.cho ? b : a)), // bia đứng im, không có lượt
        tru = o.cho;
      s.lang = Math.max(0, s.lang - tru);
      for (const x of song(s)) {
        x.cho -= tru;
        for (const k in D.TT) x[k] = Math.max(0, x[k] - tru);
        for (const k in x.nguoi) if ((x.nguoi[k] -= tru) <= 0) delete x.nguoi[k];
      }
      s.luot = o.id;
      s.lan++;
      o.di = o.troi > 0 ? 0 : quangDi(o);
      const b = D.BAN[o.ban];
      if (b?.hoi && o.hp < o.max) hoi(o, b.hoi, kb, t);
      const q = D.QUAI[o.quai]?.trum;
      if (o.lua > 0) {
        o.lua--;
        mau(s, null, o, q ? 60 : 45, kb, t, "lua");
      }
      if (o.doc > 0) {
        o.doc--;
        mau(s, null, o, q ? 70 : o.max * 0.055, kb, t, "doc");
      }
      if (o.hp > 0) return kb; // chết vì cháy hay độc thì tìm người kế
    }
    return kb;
  }
  function xetThang(s, dat, kb, t) {
    const a = song(s, 0).length,
      b = song(s, 1).length;
    if (a && b && !(s.che === "thu" && s.dan <= 0)) return false;
    if (s.che === "thu") {
      s.win = b ? 1 : 0;
      s.luot = -1;
      s.lan++;
      return true;
    }
    if (a && (s.che === "sinh" || (s.che === "phieu" && s.dot < D.CHANG[s.chang].dot.length - 1))) {
      s.dot++;
      if (s.che === "sinh") {
        s.ng = s.ng.filter((o) => !o.cu);
        for (const o of s.ng) if (o.quai) o.cu = 1;
      }
      /* xác quái giữ thêm một đợt để diễn cho xong */ if (s.che === "sinh" && s.dot % 5 === 0) {
        t += 50;
        doiMap(s, dat, kb, t);
      }
      for (const o of song(s, 0)) hoi(o, o.max * 0.3, kb, t);
      kb.push({ t, k: "dot", v: s.dot });
      raDot(s, dat, kb, t + 40);
      return false;
    }
    s.win = a ? 0 : b ? 1 : 2;
    s.luot = -1;
    s.lan++;
    return true;
  }
  function hoi(o, v, kb, t) {
    v = Math.min(o.max - o.hp, Math.round(v));
    if (v <= 0 || o.hp <= 0) return;
    o.hp += v;
    kb.push({ t, k: "hoi", i: o.id, v, hp: o.hp });
  }
  function mau(s, tu, o, v, kb, t, loai = "") {
    if (o.hp <= 0) return 0;
    if (o.yeu > 0) v *= 1.3;
    if (o.an > 0) v *= 0.75;
    if (o.khien && loai !== "lua" && loai !== "doc") {
      v *= 0.4;
      o.khien = 0;
      loai = loai || "khien";
    }
    if (loai === "lua" || loai === "doc") v *= noi(o, "dot");
    v = Math.max(1, Math.round(v * noi(o, "giap") * (D.QUAI[o.quai]?.giap || 1)));
    const that = Math.min(v, o.hp);
    o.hp -= that;
    o.no = Math.min(100, o.no + (v / o.max) * 90 * noi(o, "no"));
    if (tu && tu.phe !== o.phe) {
      tu.no = Math.min(100, tu.no + (v / MAU) * 55 * noi(tu, "no"));
      tu.diem += that;
    }
    kb.push({ t, k: "mau", i: o.id, v, hp: o.hp, l: loai });
    if (o.hp <= 0) kb.push({ t, k: "chet", i: o.id });
    if (o.phan > 0 && tu && tu.phe !== o.phe) mau(s, null, tu, that * 0.4, kb, t + 6, "phan");
    return that;
  }
  // Rơi khỏi đáy bản đồ là bị loại. Riêng phiêu lưu, sinh tồn: người chơi và trùm được mây đưa lên chỗ gần nhất, mất 1/4 máu.
  function roiVuc(s, dat, o, kb, t) {
    if (s.che !== "dau" && (o.phe === 0 || D.QUAI[o.quai]?.trum))
      for (let i = 0; i < W; i++) {
        const x = Math.round(o.x) + (i & 1 ? (i + 1) / 2 : -i / 2) * 4,
          y = x < 40 || x > W - 40 ? -1 : matDat(dat, x);
        if (y < 0 || y > H - 40) continue;
        o.x = x;
        o.y = y;
        kb.push({ t: t + 30, k: "toi", i: o.id, x, y, may: 1 });
        mau(s, null, o, o.max / 4, kb, t + 32);
        return;
      }
    o.hp = 0;
    kb.push({ t: t + 30, k: "chet", i: o.id, vuc: 1 });
  }
  // Hết chỗ đứng thì rơi.
  function roi(s, dat, kb, t) {
    for (const o of song(s)) {
      if (o.bay || co(dat, o.x, o.y)) continue;
      const y0 = o.y,
        y = chan(dat, o.x, o.y);
      if (y === y0) continue;
      o.y = y;
      kb.push({ t, k: "roi", i: o.id, x: Math.round(o.x), y0, y });
      if (y >= H) roiVuc(s, dat, o, kb, t);
    }
    for (const k of ["thung", "hen"])
      for (const c of [...s[k]]) {
        const y = chan(dat, c.x, c.y);
        if (y === c.y) continue;
        c.y = y;
        kb.push({ t, k, ...c });
        if (y >= H) s[k].splice(s[k].indexOf(c), 1);
      }
  }
  // Đi bộ một bước 2 điểm ảnh. Dốc quá 8 điểm thì không leo được.
  function buocDi(dat, o, h, roi = false) {
    const x = o.x + h * 2;
    o.huong = h;
    if (x < 16 || x > W - 16 || o.di <= 0) return false;
    let y = o.y;
    if (co(dat, x, y - 9)) return false;
    for (let k = 8; k >= 0; k--)
      if (co(dat, x, y - k)) {
        y -= k;
        break;
      }
    if (!co(dat, x, y)) y = chan(dat, x, y);
    if (y >= H && !roi) return false; // tự đi thì không bước xuống vực, chỉ bị đẩy mới rơi
    o.x = x;
    o.di -= 2;
    o.y = y;
    return true;
  }

  // ---------- Cột trời ----------
  // Cứ 6 lượt thì 3 lượt sau có một cột. Tính thẳng từ hạt và số lượt nên máy nào cũng ra cùng một cột, không phải gửi.
  const COT_RONG = 62;
  function cot(s) {
    if (s.che === "thu") return D.THU_TAI[s.chang].cot || null;
    if (s.vong % 6 < 3) return null;
    const rn = rung(s.hat * 389 + Math.floor(s.vong / 6) * 7907 + 11);
    rn();
    const l = Object.keys(D.COT)[Math.floor(rn() * 3)];
    return { l, x: Math.round(W * 0.3 + rn() * W * 0.4) };
  }
  const trongCot = (c, x) => !!c && Math.abs(x - c.x) < COT_RONG;

  // ---------- Đường đạn ----------
  const tocDau = (vk, luc) => (NHANH * (vk.toc || 1) * kep(luc, 5, 100)) / 100;
  const nong = (o) => {
    const a = o.goc * RAD,
      d = o.R + 12;
    return [o.x + o.huong * Math.cos(a) * d, o.y - o.R * 1.1 - Math.sin(a) * d];
  }; // đầu nòng
  const giua = (o) => o.y - (o.bay ? 0 : o.R); // tâm thân
  function trung(s, x, y, phe, bo) {
    for (const o of s.ng)
      if (o.hp > 0 && o.phe !== phe && !bo?.includes(o.id) && (x - o.x) ** 2 + (y - giua(o)) ** 2 < (o.R + 5) ** 2) return o;
    return null;
  }
  function buocDan(s, d) {
    // một nhịp bay (chưa xét va chạm)
    d.vx += s.gio * GIO * d.gio;
    d.vy += TRONG * (D.BAN_DO[s.map].trong || 1) * (d.nhe || 1);
    if (d.vong) d.vx -= d.h0 * d.vong; // bánh mì bay vòng về
    if (d.cot?.l === "loc" && trongCot(d.cot, d.x)) d.vy -= 0.85;
    if (d.duoi && d.vy > 0) {
      let g = null,
        xa = 520 + d.duoi * 160;
      for (const o of s.ng)
        if (o.hp > 0 && o.phe !== d.phe) {
          const k = Math.hypot(o.x - d.x, giua(o) - d.y);
          if (k < xa && giua(o) > d.y - 60) {
            xa = k;
            g = o;
          }
        }
      if (g) d.vx += kep((g.x - d.x) * 0.02 - d.vx * 0.12, -0.3, 0.3) * d.duoi;
    }
  }
  // Nảy theo hướng vuông góc với mặt đất quanh điểm chạm.
  function nayDat(dat, d) {
    let nx = 0,
      ny = 0;
    for (let j = -5; j <= 5; j++)
      for (let l = -5; l <= 5; l++)
        if (co(dat, d.x + l * 2, d.y + j * 2)) {
          nx -= l;
          ny -= j;
        }
    const L = Math.hypot(nx, ny) || 1;
    nx /= L;
    ny /= L;
    if (!nx && !ny) ny = -1;
    const p = d.vx * nx + d.vy * ny;
    d.vx = (d.vx - 2 * p * nx) * 0.72;
    d.vy = (d.vy - 2 * p * ny) * 0.72;
    if (d.vy > -3.5 && ny < -0.3) d.vy = -3.5;
    for (let k = 0; k < 14 && co(dat, d.x, d.y); k++) {
      d.x += nx * 2;
      d.y += ny * 2;
    }
    d.nay--;
    d.dn++;
  }
  // Lăn một nhịp theo mặt đất: xuống dốc thì nhanh, lên dốc thì chậm. Trả về true khi đụng vách, hết đà hay hết giờ thì nổ.
  const CAO_LAN = 11;
  function lanDat(dat, d) {
    if (!d.dangLan) {
      d.dangLan = 1;
      d.hl = Math.sign(d.vx) || 1;
      d.da = Math.min(9, 2.5 + Math.abs(d.vx) * 0.55);
    }
    const n = Math.max(1, Math.round(d.da));
    let y = d.y + CAO_LAN;
    for (let k = 0; k < n; k++) {
      const x = d.x + d.hl;
      if (co(dat, x, y - 8)) return true;
      let v = y - 8;
      while (v < y + 9 && !co(dat, x, v)) v++;
      if (v >= y + 9) {
        // hết mép đất thì văng ra ngoài
        Object.assign(d, { x, y: v - CAO_LAN, vx: d.hl * d.da, vy: 0, dangLan: 0 });
        return false;
      }
      d.da += (v - y) * 0.07;
      d.x = x;
      y = v;
    }
    d.y = y - CAO_LAN;
    d.da = Math.min(12, d.da * 0.985);
    return d.da < 0.8 || --d.lan <= 0;
  }

  // Thử một phát đơn giản để ngắm: trả về nơi chạm và các điểm trên đường đi.
  function thu(s, dat, o, vk, goc, luc, { gio = true, diem = false, max = 420 } = {}) {
    const g0 = o.goc;
    o.goc = goc;
    const [x, y] = nong(o);
    o.goc = g0;
    const v = tocDau(vk, luc),
      a = goc * RAD,
      d = {
        x,
        y,
        vx: o.huong * Math.cos(a) * v,
        vy: -Math.sin(a) * v,
        gio: gio ? (vk.gio ?? 1) : 0,
        duoi: vk.duoi || 0,
        phe: o.phe,
        cot: cot(s),
        vong: vk.vong || 0,
        h0: o.huong,
        nay: (vk.nay || 0) + (D.BAN_DO[s.map].nay || 0),
        dn: 0,
        lan: vk.lan || 0,
        nhe: vk.nhe,
      },
      ds = [];
    let khoan = vk.khoan || 0;
    for (let t = 0; t < max; t++) {
      if (diem && t % 3 === 0 && t) ds.push([d.x, d.y]);
      if (d.dangLan) {
        const het = lanDat(dat, d),
          q = trung(s, d.x, d.y, o.phe);
        if (q || het) return { x: d.x, y: d.y, q, t, ds, dn: 0 };
        continue;
      }
      buocDan(s, d);
      const n = Math.ceil(Math.hypot(d.vx, d.vy) / 7);
      for (let k = 0; k < n; k++) {
        d.x += d.vx / n;
        d.y += d.vy / n;
        const q = trung(s, d.x, d.y, o.phe);
        if (q) return { x: d.x, y: d.y, q, t, ds, dn: d.dn };
        if (co(dat, d.x, d.y)) {
          if (khoan > 0) {
            khoan -= Math.hypot(d.vx, d.vy) / n;
            continue;
          }
          if (d.lan > 0 && co(dat, d.x, d.y + 6)) {
            while (co(dat, d.x, d.y) && d.y > 0) d.y--;
            d.y -= CAO_LAN - 1;
            lanDat(dat, d);
            break;
          }
          if (d.nay > 0) {
            nayDat(dat, d);
            break;
          }
          return { x: d.x, y: d.y, q: null, t, ds, dn: d.dn };
        }
      }
      if (d.y > H + 40 || d.x < -300 || d.x > W + 300) return { x: d.x, y: d.y, q: null, t, ds, ra: 1 };
    }
    return { x: d.x, y: d.y, q: null, t: max, ds, ra: 1 };
  }

  // Dùng đạo cụ là hết lượt. Trả về kịch bản, null nếu chưa dùng được.
  function dungDo(s, dat, k) {
    const o = nguoiDi(s);
    if (!o || s.win !== null || !o.dc.includes(k) || !san(o, k)) return null;
    const kb = [{ t: 0, k: "do", i: o.id, ten: D.DO[k].ten }],
      doi = song(s, o.phe),
      dat_ = (x, l, d) => {
        x[l] = d * DIEM;
        kb.push({ t: 8, k: "dinh", i: x.id, l });
      };
    nhat(s, o, kb);
    if (k === "khien") {
      o.khien = 1;
      kb.push({ t: 8, k: "khien", i: o.id });
    }
    if (k === "phan") dat_(o, "phan", 7);
    if (k === "hoi") hoi(o, o.max * 0.28, kb, 8);
    if (k === "hoidoi") for (const x of doi) hoi(x, x.max * 0.18, kb, 8);
    if (k === "no") {
      o.no = Math.min(100, o.no + 50);
      kb.push({ t: 8, k: "no+", i: o.id });
    }
    if (k === "an") dat_(o, "an", 7);
    if (k === "ando") for (const x of doi) dat_(x, "an", 5);
    if (k === "lang") {
      s.lang = 6 * DIEM;
      kb.push({ t: 8, k: "gio", v: 0 });
    }
    if (k === "may") dapDat(s, dat, o.x, o.y + 40, 46, kb, 8);
    if (k === "soi") {
      o.lua = o.doc = o.cam = o.troi = o.yeu = o.mu = 0;
      for (const x of song(s, 1 - o.phe)) x.an = 0;
      kb.push({ t: 8, k: "soi", i: o.id, phe: o.phe });
    }
    tra(o, D.DO[k].gia, k);
    return xongLuot(s, dat, kb, 46);
  }
  // Trứng hẹn giờ: hết mỗi lượt đếm lùi một, về 0 thì nổ. Trả về giờ nổ xong.
  function demHen(s, dat, kb, t) {
    let xong = t;
    for (const e of [...s.hen]) {
      if (!s.hen.includes(e)) continue; // vừa rơi khỏi bản đồ
      e.con--;
      kb.push({ t: xong, k: "hen", ...e });
      if (e.con > 0) continue;
      s.hen.splice(s.hen.indexOf(e), 1);
      noTai(s, dat, s.ng.find((o) => o.id === e.i) || null, e.phe, e, e.x, e.y, kb, xong);
      xong += 24;
    }
    return xong;
  }
  function xongLuot(s, dat, kb, t) {
    s.vong++;
    if (s.che === "thu") s.dan--;
    t = demHen(s, dat, kb, t);
    doiGio(s);
    tiepTe(s, dat, kb, t);
    return chonLuot(s, dat, kb, t);
  }
  // Bắn: lệnh { goc, luc, vk, kn, huong }, kn là ô bắn, "pow" hoặc "bay"; chưa dùng được thì thành bắn thường. Đổi thẳng vào s và dat, trả về kịch bản.
  function ban(s, dat, lenh) {
    const o = nguoiDi(s);
    if (!o || s.win !== null) return null;
    const kb = [],
      kn = typeof lenh.kn === "string" && !o.dc.includes(lenh.kn) && san(o, lenh.kn) ? lenh.kn : "thuong",
      K = ky(o, kn) || D.KY.thuong;
    if (Object.hasOwn(D.SUNG, lenh.vk) && !o.quai && s.che !== "thu") o.vk = lenh.vk;
    const goc = D.SUNG[o.vk],
      pow = kn === "pow",
      bay = kn === "bay",
      vk = pow ? { ...goc, ...goc.pow, ten: goc.pow.ten } : { ...goc },
      q = D.QUAI[o.quai];
    o.goc = kep(Number(lenh.goc) || 0, goc.goc[0], goc.goc[1]);
    const luc = kep(Number(lenh.luc) || 0, 5, 100);
    if (pow) o.no = 0;
    if (lenh.huong === 1 || lenh.huong === -1) o.huong = lenh.huong;
    kb.push({ t: 0, k: "toi", i: o.id, x: Math.round(o.x), y: Math.round(o.y), h: o.huong }); // máy khác chưa thấy các bước vừa đi
    if (bay) Object.assign(vk, { n: 1, lien: 1, nay: 0, phan: 0, khoan: 0, manh: 0, mua: 0, duoi: 0, vong: 0, lan: 0, rai: 0, dap: 0 });
    else if (!pow) {
      vk.r *= K.r || 1;
      vk.ho *= K.ho || 1;
      for (const l of ["hut", "doc", "day", "duoi"]) if (K[l]) vk[l] = Math.max(vk[l] || 0, K[l]);
      if (K.lanh) vk.lanh = (vk.lanh || 0) + K.lanh * DIEM;
      for (const l of ["cam", "troi", "yeu", "mu", "giamno", "doicho"]) if (K[l]) vk[l] = K[l];
      if (kn === "thu") vk.dan = "thu:" + o.ban;
    }
    const luot = (!pow && K.lien) || 1,
      toa = (!pow && K.toa) || 1,
      he = (pow ? 1 : K.he || 1) * noi(o, "st") * (o.kim || 1) * (q ? q.st * s.nhe : 1) * (o.manh ? 1.5 : 1);
    if (!bay) o.manh = 0;
    let t0 = 0;
    if (kn !== "thuong" && !pow) {
      kb.push({ t: 0, k: "do", i: o.id, ten: K.ten });
      t0 = 20;
    }
    if (pow) {
      kb.push({ t: 0, k: "pow", i: o.id, ten: vk.ten });
      t0 = 55;
    }
    const dan = [],
      lien = vk.lien || 1,
      n = vk.n || 1;
    for (let l = 0; l < luot; l++)
      for (let u = 0; u < toa; u++)
        for (let j = 0; j < lien; j++)
          for (let i = 0; i < n; i++)
            dan.push({
              tre: t0 + l * (lien * 11 + 5) + j * 13,
              g: o.goc + (u - (toa - 1) / 2) * 5 + (i - (n - 1) / 2) * (vk.lech || 0),
              luc,
              moi: i === 0,
            });
    nhat(s, o, kb);
    const diem0 = o.diem;
    chay(s, dat, o, vk, dan, he, kb, bay);
    if (!bay) {
      o.phat++;
      if (o.diem > diem0) o.trung++;
    }
    const het = kb.reduce((a, e) => Math.max(a, e.t + (e.p ? (e.p.length / 2) * 3 : 0)), 0) + 34;
    tra(o, q || pow ? 4 : K.gia, kn);
    return xongLuot(s, dat, kb, het);
  }
  // Cho cả loạt đạn bay cùng lúc theo nhịp, nổ thì khoét đất và trừ máu ngay để viên sau bay qua hố.
  function chay(s, dat, o, vk, dan, he, kb, bay) {
    const phe = o.phe,
      rn = rung(s.hat * 13 + s.lan * 7919),
      song_ = [],
      troi = cot(s);
    let daSet = false,
      daDoi = false,
      daDep = !!o.quai;
    const tha = (t, x, y, vx, vy, them = {}) => {
      const e = { t, k: "dan", h: vk.dan, to: them.to || vk.to || 1, p: [Math.round(x), Math.round(y)] };
      kb.push(e);
      song_.push({
        t0: t,
        x,
        y,
        vx,
        vy,
        gio: vk.gio ?? 1,
        duoi: vk.duoi || 0,
        phe,
        nay: (vk.nay || 0) + ((!bay && D.BAN_DO[s.map].nay) || 0),
        vong: vk.vong || 0,
        h0: o.huong,
        lan: vk.lan || 0,
        rai: vk.rai || 0,
        nhe: vk.nhe,
        cao: y,
        khoan: vk.khoan || 0,
        phan: vk.phan || 0,
        manh: vk.manh || 0,
        st: vk.st,
        r: vk.r,
        ho: vk.ho,
        e,
        dn: 0,
        cot: troi,
        ...them,
      });
    };
    const no = (d, t) => {
      if (bay) {
        o.x = kep(d.x, 20, W - 20);
        o.y = d.y;
        for (let k = 0; k < 90 && co(dat, o.x, o.y); k++) o.y--;
        o.y += 1;
        kb.push({ t, k: "toi", i: o.id, x: Math.round(o.x), y: Math.round(o.y) });
        roi(s, dat, kb, t);
        return;
      }
      if (vk.hen && !trung(s, d.x, d.y, phe)) {
        // chưa trúng ai thì nằm lại chờ nổ
        const e = {
          id: s.lan * 100 + s.hen.length,
          x: Math.round(d.x),
          y: Math.round(d.y),
          r: d.r,
          ho: d.ho,
          st: d.st * he,
          i: o.id,
          phe,
          dan: vk.dan,
          con: vk.hen,
        };
        s.hen.push(e);
        kb.push({ t, k: "hen", ...e });
        return;
      }
      const st = d.st * he * (1 + d.dn * 0.25) * (vk.hen ? 0.6 : 1) * (1 + (vk.xa || 0) * Math.min(1, Math.abs(d.x - o.x) / 1200));
      if (!vk.dap) khoet(s, dat, d.x, d.y, d.ho);
      kb.push({
        t,
        k: "no",
        x: Math.round(d.x),
        y: Math.round(d.y),
        r: Math.round(d.r),
        ho: vk.dap ? 0 : Math.round(d.ho),
        l: vk.lua ? "lua" : vk.doc ? "doc" : vk.lanh ? "bang" : "",
        h: vk.dan,
      });
      for (const x of s.ng) {
        if (x.hp <= 0) continue;
        const xa = Math.hypot(x.x - d.x, giua(x) - d.y) - x.R;
        if (xa >= d.r) continue;
        if (x.phe === phe) {
          if (vk.hoiDoi) hoi(x, vk.hoiDoi, kb, t);
          continue;
        }
        const chi = rn() < (D.BAN[o.ban]?.chi || 0) ? 1.5 : 1,
          v = mau(s, o, x, st * chi * (1 - (0.55 * Math.max(0, xa)) / d.r), kb, t, chi > 1 ? "chi" : "");
        if (!daDep && d.moi && xa <= 6) {
          // phát khó mà trúng thẳng thì được khen và thêm nộ
          const ten =
            d.dn > 0
              ? "Nảy trúng!"
              : d.dangLan
                ? "Lăn trúng!"
                : d.vong && d.vx * d.h0 < 0
                  ? "Vòng về trúng!"
                  : Math.abs(x.x - o.x) > 950
                    ? "Xa tít!"
                    : d.cao < -260
                      ? "Từ trên trời!"
                      : "";
          if (ten) {
            daDep = true;
            o.no = Math.min(100, o.no + 10);
            kb.push({ t, k: "dep", i: o.id, x: Math.round(x.x), y: Math.round(x.y), ten });
          }
        }
        if (vk.hut) hoi(o, v * vk.hut, kb, t);
        if (x.hp <= 0) continue;
        if (vk.lua) x.lua = Math.max(x.lua, vk.lua);
        if (vk.doc) x.doc = Math.max(x.doc, vk.doc);
        if (vk.lanh && !x.lanhLan) {
          x.cho += vk.lanh * (D.QUAI[x.quai]?.trum ? 0.4 : 1);
          x.lanhLan = 1;
        }
        if (vk.lanh) x.bang = Math.max(x.bang, vk.lanh);
        for (const l of ["cam", "troi", "yeu", "mu"]) if (vk[l]) x[l] = Math.max(x[l], vk[l] * DIEM * (D.QUAI[x.quai]?.trum ? 0.5 : 1));
        if (vk.giamno && !x.nguoiNo) {
          x.no = Math.max(0, x.no - vk.giamno);
          x.nguoiNo = 1;
        }
        for (const l of ["lua", "doc", "lanh", "cam", "troi", "yeu", "mu", "giamno"])
          if (vk[l]) kb.push({ t, k: "dinh", i: x.id, l: l === "lanh" ? "bang" : l });
        if (vk.doicho && !daDoi && !x.bay && o.hp > 0 && !D.QUAI[x.quai]?.trum) {
          daDoi = true;
          [o.x, o.y, x.x, x.y] = [x.x, x.y, o.x, o.y];
          for (const z of [o, x]) kb.push({ t: t + 1, k: "toi", i: z.id, x: Math.round(z.x), y: Math.round(z.y) });
        }
        if ((vk.day || vk.keo) && !x.bay && !D.QUAI[x.quai]?.trum) {
          // day: hất ra xa người bắn; keo: hút về tâm nổ
          const h = Math.sign(vk.day ? x.x - o.x : d.x - x.x) || 1,
            x0 = x.x,
            di = x.di,
            hg = x.huong;
          x.di = 999;
          for (let k = 0; k < (vk.day || vk.keo) / 2 && (vk.day || (d.x - x.x) * h > 2) && buocDi(dat, x, h, true); k++);
          x.di = di;
          x.huong = hg;
          if (x.x !== x0) kb.push({ t: t + 1, k: "toi", i: x.id, x: Math.round(x.x), y: Math.round(x.y), day: 1 });
          if (x.y >= H) roiVuc(s, dat, x, kb, t);
        }
      }
      if (vk.dap) dapDat(s, dat, d.x, d.y, d.ho, kb, t + 1);
      if (troi?.l === "set" && !daSet && trongCot(troi, d.x)) {
        daSet = true;
        kb.push({ t: t + 8, k: "set", x: troi.x, y: Math.round(d.y) });
        for (const x of song(s, 1 - phe)) if (Math.abs(x.x - troi.x) < COT_RONG + x.R) mau(s, o, x, 150 * Math.min(1.3, he), kb, t + 8);
      }
      if (o.hp > 0) for (const c of [...s.thung]) if (Math.hypot(c.x - d.x, c.y - 16 - d.y) < d.r + 14) nhanThung(s, o, c, kb, t);
      roi(s, dat, kb, t + 1);
      if (d.manh)
        for (let i = 0; i < d.manh; i++) {
          const a = (20 + (140 * (i + 0.5)) / d.manh) * RAD,
            v = 6.5 + rn() * 3;
          tha(t, d.x, d.y - 8, Math.cos(a) * v, -Math.sin(a) * v, {
            to: 0.6,
            st: d.st * 0.42,
            sang: d.sang,
            r: d.r * 0.72,
            ho: d.ho * 0.6,
            manh: 0,
            nay: 0,
            vong: 0,
            lan: 0,
            rai: 0,
            mien: 5,
          });
        }
      if (vk.mua && d.moi)
        for (let i = 0; i < vk.mua; i++)
          tha(t + 26 + i * 9, d.x + (i - (vk.mua - 1) / 2) * 42 + (rn() - 0.5) * 24, -260, 0, 8, {
            to: 0.9,
            moi: 0,
            mien: 0,
            vong: 0,
            lan: 0,
            rai: 0,
          });
    };
    for (const d of dan) song_.push({ cho: d });
    for (let t = 0; t < 1500 && song_.length; t++)
      for (let i = song_.length - 1; i >= 0; i--) {
        let d = song_[i];
        if (d.cho) {
          if (t < d.cho.tre) continue;
          const c = d.cho;
          song_.splice(i, 1);
          const g0 = o.goc;
          o.goc = c.g;
          const [x, y] = nong(o),
            a = c.g * RAD,
            v = tocDau(vk, c.luc);
          o.goc = g0;
          if (c.moi) kb.push({ t, k: "ban", i: o.id, g: Math.round(o.goc), h: o.huong });
          tha(t, x, y, o.huong * Math.cos(a) * v, -Math.sin(a) * v, { moi: c.moi });
          if (bay) song_[song_.length - 1].e.h = "bay";
          continue;
        }
        if (t < d.t0) continue;
        if (d.dangLan) {
          const het = lanDat(dat, d),
            q = trung(s, d.x, d.y, phe);
          if (q || het) no(d, t);
          if ((t - d.t0) % 3 === 0 || q || het) d.e.p.push(Math.round(d.x), Math.round(d.y));
          if (q || het) song_.splice(song_.indexOf(d), 1);
          continue;
        }
        const vy0 = d.vy;
        buocDan(s, d);
        d.cao = Math.min(d.cao, d.y);
        if (d.rai > 0 && d.vy > 0 && (d.dem = (d.dem || 0) + 1) % 6 === 0) {
          d.rai--;
          tha(t, d.x, d.y, d.vx * 0.25, 2, { rai: 0, to: 0.7, st: d.st * 0.7, sang: d.sang, h0: d.h0 });
        }
        let xong = false;
        const n = Math.ceil(Math.hypot(d.vx, d.vy) / 7);
        if (d.phan && vy0 < 0 && d.vy >= 0) {
          xong = true;
          for (let k = 0; k < d.phan; k++)
            tha(t, d.x, d.y, d.vx + (k - (d.phan - 1) / 2) * 1.15, d.vy, { phan: 0, to: 0.8, st: d.st, sang: d.sang });
        }
        for (let k = 0; k < n && !xong; k++) {
          d.x += d.vx / n;
          d.y += d.vy / n;
          if (troi?.l === "nang" && !d.sang && !bay && trongCot(troi, d.x)) {
            d.sang = 1;
            d.st *= 1.5;
            kb.push({ t, k: "sang", x: Math.round(d.x), y: Math.round(d.y) });
          }
          if (d.mien > 0) {
            if (k === 0) d.mien--;
            continue;
          }
          const q = bay ? null : trung(s, d.x, d.y, phe, d.qua);
          if (q) {
            no(d, t);
            if (vk.xuyen && (d.qua ??= []).push(q.id) <= vk.xuyen) continue;
            xong = true;
            break;
          }
          if (!co(dat, d.x, d.y)) continue;
          if (d.khoan > 0) {
            const b = Math.hypot(d.vx, d.vy) / n;
            d.khoan -= b;
            if ((d.dao = (d.dao || 0) + b) > 12) {
              d.dao = 0;
              khoet(s, dat, d.x, d.y, 11);
              kb.push({ t, k: "khoan", x: Math.round(d.x), y: Math.round(d.y), ho: 11 });
            }
            continue;
          }
          if (d.lan > 0 && co(dat, d.x, d.y + 6)) {
            while (co(dat, d.x, d.y) && d.y > 0) d.y--;
            d.y -= CAO_LAN - 1;
            lanDat(dat, d);
            break;
          }
          if (d.nay > 0) {
            nayDat(dat, d);
            if (vk.noMoiNay) no({ ...d, manh: 0, moi: 0 }, t);
            else kb.push({ t, k: "nay", x: Math.round(d.x), y: Math.round(d.y) });
            break;
          }
          no(d, t);
          xong = true;
        }
        if ((t - d.t0) % 3 === 0 || xong) d.e.p.push(Math.round(d.x), Math.round(d.y));
        if (!xong && (d.y > H + 40 || d.x < -400 || d.x > W + 400)) {
          xong = true;
          if (vk.mua && d.moi) no({ ...d, x: kep(d.x, 60, W - 60), y: H + 300, ho: 0, r: 0 }, t);
          if (bay) no(d, t);
        }
        if (xong) song_.splice(song_.indexOf(d), 1);
      }
    for (const x of s.ng) {
      delete x.lanhLan;
      delete x.nguoiNo;
    }
  }
  // Hết giờ hoặc bỏ lượt.
  function boLuot(s, dat) {
    const o = nguoiDi(s);
    if (!o || s.win !== null) return null;
    const kb = [{ t: 0, k: "bo", i: o.id }];
    tra(o, 2);
    return xongLuot(s, dat, kb, 20);
  }

  // Chiêu riêng của trùm.
  function chieuTrum(s, dat, chieu) {
    const o = nguoiDi(s),
      kb = [],
      [loai, phu] = chieu.split(":"),
      he = D.QUAI[o.quai].st * s.nhe,
      rn = rung(s.hat + s.lan * 17);
    kb.push({
      t: 0,
      k: "pow",
      i: o.id,
      ten: { mua: "Mưa đạn", dap: "Dậm đất", hoi: "Hồi sức", goi: "Gọi lính", set: "Sấm sét", cuon: "Gió cuốn" }[loai],
    });
    if (loai === "mua") {
      const k = song(s, 1 - o.phe),
        d = k[Math.floor(rn() * k.length)];
      for (let i = 0; i < 9; i++)
        roiDan(
          s,
          dat,
          o,
          { ...D.SUNG[o.vk], st: 130, r: 58, ho: 40 },
          kep(d.x + (i - 4) * 48 + (rn() - 0.5) * 40, 20, W - 20),
          60 + i * 10,
          he,
          kb,
        );
    }
    if (loai === "dap")
      for (const x of song(s, 1 - o.phe)) {
        const xa = Math.abs(x.x - o.x);
        if (!x.bay) mau(s, o, x, Math.max(60, 230 - xa * 0.16) * he, kb, 70);
      }
    if (loai === "dap") kb.push({ t: 66, k: "dap", x: Math.round(o.x), y: Math.round(o.y) });
    if (loai === "set") {
      // mỗi địch một tia, lệch nhiều thì trượt
      const ds = song(s, 1 - o.phe);
      ds.forEach((x, i) => {
        const px = kep(x.x + (rn() - 0.5) * 150, 20, W - 20),
          py = Math.min(H - 30, chan(dat, px, 0)),
          t = 62 + i * 16;
        kb.push({ t, k: "set", x: Math.round(px), y: Math.round(py) });
        khoet(s, dat, px, py, 30);
        kb.push({ t, k: "no", x: Math.round(px), y: Math.round(py), r: 56, ho: 30, l: "bang", h: D.SUNG[o.vk].dan });
        for (const z of ds) if (Math.abs(z.x - px) < 52 + z.R && z.y <= py + 40) mau(s, o, z, 190 * he, kb, t);
        roi(s, dat, kb, t + 1);
      });
    }
    if (loai === "cuon")
      for (const x of song(s, 1 - o.phe)) {
        mau(s, o, x, 70 * he, kb, 62);
        if (x.hp <= 0) continue;
        const h = x.x < o.x ? -1 : 1,
          { di, huong } = x;
        x.di = 999;
        for (let k = 0; k < 55 && buocDi(dat, x, h, true); k++);
        Object.assign(x, { di, huong });
        kb.push({ t: 64, k: "toi", i: x.id, x: Math.round(x.x), y: Math.round(x.y), day: 1 });
        if (x.y >= H) roiVuc(s, dat, x, kb, 64);
      }
    if (loai === "hoi") hoi(o, o.max * 0.12, kb, 60);
    if (loai === "goi")
      for (let i = 0; i < 2 && song(s, o.phe).length < 5; i++) {
        const x = them(s, dat, { quai: phu, phe: o.phe }, kep(o.x - 190 + i * 380 - 60, 60, W - 60));
        kb.push({ t: 60, k: "ra", o: { ...x } });
      }
    const het = kb.reduce((a, e) => Math.max(a, e.t + (e.p ? (e.p.length / 2) * 3 : 0)), 0) + 40;
    s.vong++;
    o.cho += 420;
    const t = demHen(s, dat, kb, het);
    doiGio(s);
    return chonLuot(s, dat, kb, t);
  }
  function roiDan(s, dat, o, vk, x0, t0, he, kb) {
    // một viên rơi thẳng từ trời
    let y = -200,
      vy = 8,
      t = t0;
    const e = { t, k: "dan", h: vk.dan, to: 1.1, p: [Math.round(x0), y] };
    kb.push(e);
    for (; t < t0 + 200 && y < H + 30; t++) {
      vy += TRONG;
      let xong = false;
      for (let k = 0; k < 4 && !xong; k++) {
        y += vy / 4;
        xong = !!trung(s, x0, y, o.phe) || co(dat, x0, y);
      }
      if ((t - t0) % 3 === 0 || xong) e.p.push(Math.round(x0), Math.round(y));
      if (xong) break;
    }
    if (y >= H) return;
    noTai(s, dat, o, o.phe, { ...vk, st: vk.st * he }, x0, y, kb, t);
  }
  // Nổ tại chỗ, làm đau mọi kẻ khác phe. tu: người gây ra, có thể đã rời ván.
  function noTai(s, dat, tu, phe, vk, x0, y, kb, t) {
    khoet(s, dat, x0, y, vk.ho);
    kb.push({
      t,
      k: "no",
      x: Math.round(x0),
      y: Math.round(y),
      r: Math.round(vk.r),
      ho: Math.round(vk.ho),
      l: vk.lua ? "lua" : "",
      h: vk.dan,
    });
    for (const x of song(s, 1 - phe)) {
      const xa = Math.hypot(x.x - x0, giua(x) - y) - x.R;
      if (xa < vk.r) mau(s, tu, x, vk.st * (1 - (0.55 * Math.max(0, xa)) / vk.r), kb, t);
    }
    roi(s, dat, kb, t + 1);
  }

  // ---------- Máy ----------
  // Trả về { di: bước đi (âm là lùi trái), lenh } hoặc { chieu }. muc: de, vua, kho, acmong. rn: hàm ngẫu nhiên.
  const SAI = { de: [7, 11], vua: [3.4, 5.5], kho: [1.3, 2.2], acmong: [0.25, 0.4] };
  const trongDat = co; // trong mayNghi, tên co là hàm hỏi đạo cụ
  function tinh(s, dat, o, vk) {
    // dò góc và lực cho kết quả tốt nhất
    let nhat = { d: -1e9 };
    const dich = song(s, 1 - o.phe),
      h0 = o.huong;
    const cham = (r) => {
      let d = 0;
      for (const x of dich) {
        const xa = Math.hypot(x.x - r.x, giua(x) - r.y) - x.R;
        if (xa < vk.r) {
          const v = vk.st * (1 + (r.dn || 0) * 0.25) * (vk.n || 1) ** 0.5 * (vk.lien || 1) * (1 - (0.55 * Math.max(0, xa)) / vk.r);
          d += v + (v >= x.hp ? 400 : 0) + 60 * (1 - x.hp / x.max);
        } else d = Math.max(d, -xa / 40);
      }
      return r.ra ? d - 60 : d === 0 ? Math.max(...dich.map((x) => -Math.hypot(x.x - r.x, giua(x) - r.y) / 10)) : d;
    };
    const xet = (h, g, l) => {
      if (g < vk.goc[0] || g > vk.goc[1] || l < 8 || l > 100) return;
      o.huong = h;
      const r = thu(s, dat, o, vk, g, l),
        d = cham(r);
      if (d > nhat.d) nhat = { d, h, g, l };
    };
    for (const h of new Set(dich.map((x) => (x.x >= o.x ? 1 : -1))))
      for (let g = vk.goc[0]; g <= vk.goc[1]; g += 6) for (let l = 16; l <= 100; l += 5) xet(h, g, l);
    const { h, g, l } = nhat;
    for (let a = -4; a <= 4; a += 2) for (let b = -4; b <= 4; b++) xet(h, g + a, l + b);
    o.huong = h0;
    return nhat;
  }
  // ho: mục "Tự đánh" của menu MIS nghĩ hộ người chơi. Nghĩ hết sức nhưng chỉ dùng súng đang cầm.
  function mayNghi(s, dat, rn = Math.random, ho = false) {
    const o = nguoiDi(s),
      q = D.QUAI[o.quai],
      muc = ho ? "acmong" : SAI[o.may] ? o.may : "vua",
      gioi = muc === "kho" || muc === "acmong";
    if (q?.trum && rn() < 0.42) {
      const c = q.chieu[Math.floor(rn() * q.chieu.length)];
      if (!(c === "hoi" && o.hp > o.max * 0.6) && !(c.startsWith("goi") && song(s, o.phe).length > 3)) return { chieu: c };
    }
    let vk = o.vk,
      k = tinh(s, dat, o, D.SUNG[vk]),
      di = 0;
    const nguy = gioi && s.hen.some((e) => e.phe !== o.phe && Math.hypot(e.x - o.x, e.y - giua(o)) < e.r + o.R);
    if ((k.d <= 0 || nguy) && !o.bay) {
      // không bắn tới ai, hoặc đứng cạnh trứng sắp nổ: đi thử vài bước rồi dò lại
      for (const h of rn() < 0.5 ? [1, -1] : [-1, 1]) {
        const b = { ...o };
        let n = 0;
        while (n < 45 && buocDi(dat, b, h)) n++;
        if (n < 10) continue;
        const giu = [o.x, o.y];
        o.x = b.x;
        o.y = b.y;
        const r = tinh(s, dat, o, D.SUNG[vk]);
        [o.x, o.y] = giu;
        if (nguy ? !di || r.d > k.d : r.d > k.d + 5) {
          k = r;
          di = h * n;
        }
      }
    }
    if (!q && muc !== "de")
      for (const c of s.thung) {
        // thùng ở gần thì ghé lấy, miễn từ đó vẫn bắn tốt
        if (Math.abs(c.x - o.x) > quangDi(o)) continue;
        const b = { ...o },
          h = Math.sign(c.x - o.x) || 1;
        let n = 0;
        while (Math.abs(b.x - c.x) > o.R && buocDi(dat, b, h)) n++;
        if (!n || Math.abs(b.x - c.x) > o.R + 4 || Math.abs(b.y - c.y) > 40) continue;
        const giu = [o.x, o.y];
        o.x = b.x;
        o.y = b.y;
        const r = tinh(s, dat, o, D.SUNG[vk]);
        [o.x, o.y] = giu;
        if (r.d > k.d * 0.7) {
          k = r;
          di = h * n;
          break;
        }
      }
    const ds = [[vk, k]]; // các súng đáng cân nhắc và đường bắn tốt nhất của từng súng
    if (gioi && !ho && !q && !di)
      for (let i = 0; i < 3; i++) {
        const cac = Object.keys(D.SUNG),
          v = cac[Math.floor(rn() * cac.length)];
        ds.push([v, tinh(s, dat, o, D.SUNG[v])]);
      }
    const doan = o.mu > 0 || song(s, 1 - o.phe).some((x) => x.an > 0) ? 2.2 : 1,
      [sg, sl] = SAI[muc].map((v) => v * doan + (doan > 1 ? 1.5 : 0)),
      lech = () => rn() + rn() + rn() - 1.5;
    let kn = "thuong"; // mù hoặc địch tàng hình thì bắn đoán
    if (!q && o.cam <= 0) {
      const co = (m) => o.dc.includes(m) && san(o, m),
        ban = song(s, o.phe);
      let m = "";
      if (o.hp < o.max * 0.5 && co("hoi")) m = "hoi";
      else if (gioi && ban.some((x) => x.hp < x.max * 0.45) && co("hoidoi")) m = "hoidoi";
      else if (gioi && (o.troi > 0 || o.yeu > 0 || song(s, 1 - o.phe).some((x) => x.an > 0)) && co("soi")) m = "soi";
      else if (gioi && co("may") && !o.bay && [0, 20, 40].some((y) => !trongDat(dat, o.x, o.y + y))) m = "may";
      else if (muc !== "de" && o.no >= 40 && o.no < 60 && co("no")) m = "no";
      else if (muc === "acmong" || rn() < 0.12) m = ["khien", "phan", "an", "ando"].find((x) => co(x) && rn() < 0.4) || "";
      if (m) return { dung: m };
      if (gioi && k.d > 0 && !di) {
        // bắn thử từng súng, từng kỹ năng trên bản sao rồi lấy phát ăn nhiều máu nhất
        const luu = JSON.stringify(s);
        let nhat = -Infinity;
        for (const [v, x] of ds)
          for (const n of new Set(["thuong", "pow", "lien", "toa", "thu", ...o.kn])) {
            if (n !== "thuong" && !san(o, n)) continue;
            const s2 = JSON.parse(luu);
            ra.ban(s2, dat.slice(), { vk: v, huong: x.h, goc: x.g, luc: x.l, kn: n });
            let d = 0;
            for (const y of s.ng) {
              const con = Math.max(0, s2.ng.find((z) => z.id === y.id)?.hp ?? 0);
              if (y.hp > 0) d += (y.hp - con + (con > 0 ? 0 : 300)) * (y.phe === o.phe ? -1 : 1);
            }
            if (d > nhat) [nhat, vk, k, kn] = [d, v, x, n];
          }
      } else if (k.d > 0 && san(o, "pow")) kn = "pow";
      else if (k.d > 0 && rn() < { de: 0.25, vua: 0.6, kho: 0.9, acmong: 1 }[muc]) {
        const gan = Math.min(...song(s, 1 - o.phe).map((x) => Math.abs(x.x - o.x))) < 520,
          ds = ["lien", gan ? "toa" : "lien", ...o.kn, "thu"].filter((x) => san(o, x));
        kn = ds[Math.floor(rn() * ds.length)] || "thuong";
      }
    }
    return { di, lenh: { vk, huong: k.h, goc: k.g + lech() * sg, luc: k.l + lech() * sl, kn } };
  }
  const ra = {
    W,
    H,
    MAU,
    dungDat,
    co,
    dao,
    dapDat,
    vanMoi,
    song,
    nguoiDi,
    quangDi,
    ky,
    san,
    dungDo,
    DIEM,
    chonLuot,
    buocDi,
    nhat,
    nong,
    giua,
    cot,
    COT_RONG,
    thu,
    ban,
    boLuot,
    chieuTrum,
    mayNghi,
    tinh,
    rung,
  };
  goc.PM = ra;
  if (typeof module !== "undefined") module.exports = ra;
})(typeof window === "undefined" ? globalThis : window);
