// Bá Vô Chiến Xa: luật và máy. Tính thuần, chạy được trong Node. Một bước là hàm buoc(s, dt, lenh); lenh: Map(số hiệu xe → { x, y, n, xa, ban, ky }).
// x, y: hướng chạy (-1..1). n: góc ngắm. xa: nhắm xa bao nhiêu phần của tầm (0..1). ban: đang giữ nút bắn. ky: bấm kỹ năng nào (0 là không, 1..3, 4 là đạo cụ).
((goc) => {
  const D = goc.BVD || require("./du-lieu/tat-ca.js"),
    { W, H } = D,
    R = 0.42,
    HET = Math.PI * 2,
    HA = 5, // R: bán kính xe, HA: giây chờ sống lại
    BAY = 0.7, // giây lơ lửng của cú nhảy
    THUNG = { r: 2.1, cong: 230, lai: 24 }; // thùng pháo: nổ rộng, đau, bao lâu thì có thùng mới
  const ngau = (s) => (s.hat = (s.hat * 16807) % 2147483647) / 2147483647,
    kc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    kep = (v, a, b) => Math.max(a, Math.min(b, v)),
    quay = (a) => ((((a + Math.PI) % HET) + HET) % HET) - Math.PI;
  const o = (s, x, y) => (x < 0 || y < 0 || x >= W || y >= H ? "t" : s.o[(y | 0) * W + (x | 0)]),
    chanXe = (c) => c === "t" || c === "g" || c === "n" || c === "p",
    chanDan = (c) => c === "t" || c === "g" || c === "p",
    lanTrong = (y) => y === H / 2 || y === H / 2 - 1; // hai hàng ô giữa sân, lối đi của xe trống

  function banDo(ma) {
    const a = Array(W * H).fill(".");
    for (const [k, x, y, w, h] of D.BAN_DO[ma].khoi)
      for (let j = y; j < y + h; j++)
        for (let i = x; i < x + w; i++) {
          a[j * W + i] = k;
          a[(H - 1 - j) * W + W - 1 - i] = k;
        }
    return a;
  }
  const NHA = (phe) => ({ x: phe ? W - 2.5 : 2.5, y: H / 2 }),
    CHO = (phe, i) => {
      const y = [H / 2 - 3, H / 2 + 3, H / 2 - 5.5, H / 2 + 5.5][i % 4];
      return phe ? [W - 1.5, H - y] : [1.5, y];
    };

  // o: { map, che, muc, hat, ds: [{ phe, ten, xe, son, phu: [3], chu, may }] }. chu: số hiệu người điều khiển, null là máy.
  function vanMoi(o_) {
    const s = {
      map: o_.map,
      che: o_.che,
      muc: o_.muc || "vua",
      hat: o_.hat || 1,
      t: 0,
      o: banDo(o_.map),
      hpg: {},
      u: [],
      dan: [],
      vung: [],
      min: [],
      rune: null,
      runeT: 12,
      sk: [],
      diem: [0, 0],
      win: null,
      so: 1,
      dot: 0,
      dotT: 3,
      no: [], // thùng pháo sắp nổ: [ô, lúc nổ, số hiệu người bắn]
      moc: [], // ô thùng pháo đang chờ có thùng mới: [ô, lúc có lại]
      phu: 0, // lúc hết hiệp phụ, 0 là chưa vào hiệp phụ
      co: o_.che === "co" ? [0, 1].map((p) => ({ phe: p, ...NHA(p), ai: null, ve: 0 })) : null,
    };
    if (s.che === "trong") {
      s.trong = { x: W / 2, y: H / 2, phe: null };
      for (let i = 0; i < s.o.length; i++) if (lanTrong((i / W) | 0) && s.o[i] !== "b") s.o[i] = ".";
    }
    if (s.che === "sinh") moHiep(s);
    for (const phe of [0, 1]) {
      // nhà và trụ
      if (s.che === "thanh" || (s.che === "trum" && !phe))
        them(s, { phe, loai: "nha", ten: "Nhà chính", ...NHA(phe), hp: s.che === "thanh" ? 7500 : 4200, r: 1.1 });
      if (s.che === "thanh")
        for (const y of [4.5, H - 4.5])
          them(s, { phe, loai: "tru", ten: "Trụ pháo", x: phe ? W - 5.5 : 5.5, y, hp: 3200, r: 0.6, cong: 95, nap: 1.1, tam: 6, v: 13 });
    }
    for (const u of s.u)
      for (let j = Math.floor(u.y - u.r); j <= u.y + u.r; j++)
        for (let i = Math.floor(u.x - u.r); i <= u.x + u.r; i++) if (i >= 0 && j >= 0 && i < W && j < H) s.o[j * W + i] = "."; // nhà không nằm chồng lên khối nào
    const dem = [0, 0];
    for (const d of o_.ds) themXe(s, d, dem[d.phe]++);
    return s;
  }
  // Sinh Tử: mỗi hiệp dọn sân lại từ đầu, đứng im 3 giây rồi mới đánh.
  function moHiep(s) {
    s.hiep = (s.hiep || 0) + 1;
    s.hiepT = s.t + 3;
    s.hiepHet = 0;
    s.le = ngau(s) < 0.5; // đội nào đi trước trong nhịp đầu thì bốc thăm
    s.bo = { x: W / 2, y: H / 2, r: 20 };
    s.o = banDo(s.map);
    s.hpg = {};
    s.dan = [];
    s.vung = [];
    s.min = [];
    s.no = [];
    s.moc = [];
    s.rune = null;
    s.runeT = s.t + 14;
    s.u = s.u.filter((u) => u.loai === "xe");
    for (const u of s.u) {
      songLai(s, u);
      u.cd = [s.t + 4, s.t + 4, s.t + 12, s.t + 6];
      u.kh = 0;
      u.buff = u.nhanh = 0;
    }
  }
  function songLai(s, u) {
    [u.x, u.y] = CHO(u.phe, u.cho);
    u.hp = u.max;
    u.tt = { moi: s.t + 2 };
    u.luot = u.nhay = u.day = null;
    u.daDu = 0;
    u.danh = {};
    u.n = u.h = u.phe ? Math.PI : 0;
    s.sk.push(["ve", u.x, u.y, u.id]);
  }
  const them = (s, u) => {
    const x = {
      id: s.so++,
      h: u.phe ? Math.PI : 0,
      n: u.phe ? Math.PI : 0,
      max: u.hp,
      hoi: 0,
      nghi: 0,
      tt: {},
      kh: 0,
      ha: 0,
      guc: 0,
      gay: 0,
      tro: 0, // số lần góp sức hạ địch
      danh: {}, // ai vừa bắn mình: số hiệu → [lúc, tổng sát thương]
      ...u,
    };
    s.u.push(x);
    return x;
  };
  function themXe(s, d, i) {
    const X = D.XE[d.xe],
      c = {
        hp: 0,
        cong: 0,
        toc: 0,
        nap: 0,
        hut: X.hut || 0,
        lieu: X.lieu || 0,
        cho: 0,
        tam: 0,
        hoi: 0,
        phan: 0,
        ben: 0,
        san: 0,
        cuuho: 0,
        du: 0,
        pha: 0,
      };
    for (const p of d.phu || []) for (const k in D.PHU[p][3]) c[k] += D.PHU[p][3][k];
    const [x, y] = CHO(d.phe, i);
    return them(s, {
      phe: d.phe,
      loai: "xe",
      ten: d.ten,
      xe: d.xe,
      son: d.son || 0,
      phu: d.phu || [],
      dao: d.dao || "",
      do: d.do || "khong",
      vet: d.vet || "bui",
      chu: d.chu ?? null,
      x,
      y,
      cho: i,
      r: R,
      hp: Math.round(X.hp * (1 + c.hp) * (d.kim || 1)),
      toc: X.toc * (1 + c.toc),
      cong: X.cong * (1 + c.cong) * (d.kim || 1),
      nap: X.nap / (1 + c.nap),
      tam: X.tam * (1 + c.tam),
      v: X.v,
      cs: c,
      cd: [2, 2, 12, 6],
      chet: 0,
      ai: {},
    });
  }
  // trum: 1 Cua Sắt, 2 Rết Thép. kq: 0 bọ thường, 1 Bọ Nổ (lao vào rồi nổ), 2 Bọ Pháo (bắn xa, nổ lan).
  const TEN_QUAI = ["Bọ Sắt", "Bọ Nổ", "Bọ Pháo"],
    TEN_TRUM = ["", "Cua Sắt", "Rết Thép"];
  function themQuai(s, d) {
    const k = d.trum
      ? d.trum === 2
        ? [2300 + s.dot * 640, 2.6, 105, 0.75, 7.5, 0.9]
        : [2600 + s.dot * 700, 2.2, 150, 0.9, 8, 0.95]
      : d.kq === 1
        ? [170 + s.dot * 34, 3.5, 90 + s.dot * 8, 1, 0.9, 0.34]
        : d.kq === 2
          ? [240 + s.dot * 42, 2.1, 42 + s.dot * 6, 1.9, 6.8, 0.4]
          : [260 + s.dot * 55, 2.7, 34 + s.dot * 5, 1, 5, 0.38];
    return them(s, {
      phe: 1,
      loai: "quai",
      trum: d.trum || 0,
      kq: d.kq || 0,
      ten: d.trum ? TEN_TRUM[d.trum] : TEN_QUAI[d.kq || 0],
      x: d.x ?? W - 1.5,
      y: d.y,
      hp: Math.round(k[0] * (0.6 + s.soXe * 0.2)),
      toc: k[1],
      cong: k[2],
      nap: k[3],
      tam: k[4],
      v: 11,
      r: k[5],
      cs: { hut: 0, phan: 0 },
      ai: {},
    });
  }

  // ---------- Sát thương và trạng thái ----------
  const song = (u) => u.hp > 0,
    ke = (s, u) => s.u.filter((v) => v.phe !== u.phe && song(v)),
    batTu = (s, u) =>
      u.loai === "nha" && s.che === "thanh" && s.u.filter((v) => v.loai === "tru" && v.phe === u.phe && !song(v)).length === 0;
  function trung(s, u, cong, tu, k = {}) {
    if (!song(u) || s.win !== null || u.tt.moi > s.t || u.tt.bay > s.t) return 0;
    if (batTu(s, u)) {
      s.sk.push(["bat", u.x, u.y]);
      return 0;
    }
    let m = Math.round(
      (cong + (k.ket && u.loai === "xe" ? k.ket * (u.max - u.hp) : 0)) *
        (1 + (tu?.cs?.lieu ? tu.cs.lieu * (1 - tu.hp / tu.max) : 0)) *
        (tu?.buff > s.t ? 1.5 : 1) *
        (u.tt.sang > s.t ? 1.2 : 1) *
        (tu?.cs?.pha && (u.loai === "nha" || u.loai === "tru" || u.trum) ? 1 + tu.cs.pha : 1),
    );
    if (u.kh > 0 && u.tt.kh > s.t) {
      const a = Math.min(u.kh, m);
      u.kh -= a;
      m -= a;
      if (!m) s.sk.push(["khien", u.x, u.y]);
    }
    if (u.loai !== "nha" && u.loai !== "tru" && !u.trum) {
      const b = 1 - (u.cs?.ben || 0);
      if (k.choang) u.tt.choang = Math.max(u.tt.choang || 0, s.t + k.choang * b);
      if (k.cham) u.tt.cham = Math.max(u.tt.cham || 0, s.t + k.cham * b);
    }
    if (k.doc && u.loai !== "nha") {
      u.tt.doc = s.t + 3 * (1 - (u.cs?.ben || 0));
      u.docM = Math.max(u.tt.docCu > s.t ? u.docM : 0, k.doc);
      u.docTu = tu?.id;
    }
    u.hp -= m;
    u.dau = s.t;
    if (m) s.sk.push(["so", u.x, u.y, m, u.id, tu?.id ?? null]);
    if (tu) {
      tu.gay += m;
      if (tu !== u && m) {
        const d = u.danh[tu.id];
        u.danh[tu.id] = [s.t, m + (d && d[0] > s.t - 8 ? d[1] : 0)];
      }
      if (tu.cs?.hut && song(tu)) tu.hp = Math.min(tu.max, tu.hp + m * tu.cs.hut);
      if (u.cs?.phan && !k.phan && song(tu) && tu.loai !== "nha") trung(s, tu, m * u.cs.phan, null, { phan: 1 });
    }
    if (u.hp <= 0) guc(s, u, tu);
    else if (u.cs?.du && !u.daDu && u.hp < u.max * 0.3) {
      // Dù Cứu Sinh: mỗi mạng một lần
      u.daDu = 1;
      u.kh = Math.max(u.kh, u.cs.du);
      u.tt.kh = s.t + 4;
      s.sk.push(["vong", u.x, u.y, 1]);
    }
    return m;
  }
  function guc(s, u, tu) {
    u.hp = 0;
    u.guc++;
    u.kh = 0;
    u.tt = {};
    u.nhay = u.luot = null;
    const gop = Object.entries(u.danh)
      .filter(([, d]) => d[0] > s.t - 8)
      .map(([id, d]) => [+id, d[1]])
      .sort((a, b) => b[1] - a[1]);
    // chết vì khói độc, độc ngấm hay thùng pháo: người vừa bắn trúng được tính công
    if (!tu && gop.length) tu = s.u.find((v) => v.id === gop[0][0] && v.phe !== u.phe) || null;
    s.sk.push(["guc", u.x, u.y, u.id, tu?.id ?? null, u.r, gop.slice(0, 3)]);
    if (u.loai === "xe" || u.trum)
      for (const [id] of gop) {
        const v = id !== tu?.id && s.u.find((x) => x.id === id);
        if (v) v.tro++;
      }
    u.danh = {};
    if (tu && tu.loai === "xe") {
      tu.ha++;
      if (u.loai === "xe") {
        // hạ nhiều xe liền tay: mỗi lần cách nhau dưới 8 giây. Lượt hạ đầu tiên của trận cũng được báo
        tu.lien = s.t - (tu.haT ?? -99) < 8 ? tu.lien + 1 : 1;
        tu.haT = s.t;
        if (tu.lien > 1 || !s.moHang) s.sk.push(["lien", u.x, u.y, tu.id, tu.lien]);
        s.moHang = 1;
      }
      if (tu.cs.san && song(tu) && u.loai !== "quai") tu.hp = Math.min(tu.max, tu.hp + tu.max * tu.cs.san);
    }
    if (u.loai === "xe") {
      u.chet = s.bo ? 1e6 : s.t + (HA + Math.min(4, s.t / 60)) * (1 - u.cs.cuuho);
      if (s.che === "diem") s.diem[1 - u.phe]++;
      if (s.co)
        for (const c of s.co)
          if (c.ai === u.id) {
            c.ai = null;
            c.x = u.x;
            c.y = u.y;
            c.ve = s.t + 12;
            s.sk.push(["bao", `Cờ ${c.phe ? "đỏ" : "xanh"} rơi xuống đất`]);
          }
    }
    if (u.loai === "nha") s.win = 1 - u.phe;
    if (u.loai === "tru" && !u.con) s.sk.push(["bao", `Trụ pháo đội ${u.phe ? "đỏ" : "xanh"} đã sập`]);
  }
  function noThung(s, [i, , id]) {
    if (s.o[i] !== "p") return;
    s.o[i] = ".";
    s.moc.push([i, s.t + THUNG.lai]);
    noVung(
      s,
      (i % W) + 0.5,
      ((i / W) | 0) + 0.5,
      THUNG.r,
      THUNG.cong,
      s.u.find((u) => u.id === id),
      { ca: 1, day: 0.8, xe: "thung" },
    );
  }
  function vaGach(s, x, y, cong, tu) {
    const i = (y | 0) * W + (x | 0);
    if (s.o[i] === "p" && cong > 0) {
      // trúng là cháy ngòi, một nhịp sau mới nổ nên thùng đứng gần nhau nổ dây chuyền
      if (!s.no.some((n) => n[0] === i)) s.no.push([i, s.t + 0.14, tu?.id ?? null]);
      return;
    }
    if (s.o[i] !== "g") return;
    s.hpg[i] = (s.hpg[i] ?? 260) - cong;
    if (s.hpg[i] <= 0) {
      s.o[i] = ".";
      delete s.hpg[i];
      s.sk.push(["gach", (x | 0) + 0.5, (y | 0) + 0.5]);
    }
  }
  function noVung(s, x, y, r, cong, tu, k = {}) {
    s.sk.push(["no", x, y, r, k.cham ? "bang" : k.doc ? "doc" : "lua", k.xe || ""]);
    const phe = k.ca ? -1 : (tu?.phe ?? k.phe); // ca: nổ trúng cả hai phe
    for (const u of s.u)
      if (u.phe !== phe && song(u) && Math.hypot(u.x - x, u.y - y) < r + u.r) {
        trung(s, u, cong, tu?.phe === u.phe ? null : tu, k);
        if (k.day && !["nha", "tru"].includes(u.loai) && !u.trum) {
          const g = Math.atan2(u.y - y, u.x - x);
          u.day = [Math.cos(g) * k.day * 6, Math.sin(g) * k.day * 6, s.t + 1 / 6];
        }
      }
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (Math.hypot(i + 0.5 - x, j + 0.5 - y) < r && i >= 0 && j >= 0 && i < W && j < H) vaGach(s, i, j, cong, tu);
  }
  const ban = (s, u, n, k) => {
    const m = 0.75 + (u.r - R);
    s.dan.push({
      id: s.so++,
      phe: u.phe,
      tu: u.id,
      x: u.x + Math.cos(n) * (chanDan(o(s, u.x + Math.cos(n) * m, u.y + Math.sin(n) * m)) ? 0 : m),
      y: u.y + Math.sin(n) * (chanDan(o(s, u.x + Math.cos(n) * m, u.y + Math.sin(n) * m)) ? 0 : m),
      n,
      v: k.v,
      con: k.tam - m,
      cong: k.cong,
      k,
      nay: k.nay || 0,
      qua: [],
    });
  };

  // ---------- Bắn và kỹ năng ----------
  function banThuong(s, u) {
    const X = u.xe ? D.XE[u.xe] : {},
      tang = u.tt.tang > s.t ? u.tang : {};
    u.nghi = s.t + u.nap / (tang.ban ? 2 : 1);
    let cong = u.cong * (1 + (tang.dau || 0));
    if (u.tt.an > s.t) {
      u.tt.an = 0;
      u.tt.tang = 0;
    }
    ban(s, u, u.n + (X.toa ? (ngau(s) - 0.5) * 2 * X.toa : 0), {
      cong,
      v: u.v,
      tam: u.tam,
      no: u.trum ? 1 : X.no,
      cham: X.chamThuong,
      doc: X.doc,
      duoi: X.duoi,
      nay: X.nay,
      chia: X.chia,
      xuyen: X.xuyen,
      vo: X.vo,
      ve: X.ve,
      lan: X.lan,
      xe: u.xe || u.loai,
      to: u.trum,
    });
    u.ban = s.t;
    s.sk.push(["ban", u.x, u.y, u.id, X.nap < 0.3 ? 0 : 1]);
  }
  const kyCua = (u, i) => (i === 3 ? D.DAO[u.dao] : D.XE[u.xe].ky[i]); // 0..2 là kỹ năng của xe, 3 là đạo cụ mang theo
  function dungKy(s, u, i, xa = 1) {
    const K = kyCua(u, i),
      hs = 1 + u.cs.cong;
    if (!K || u.cd[i] > s.t || u.nhay) return false;
    u.cd[i] = s.t + K.cho / (1 + u.cs.cho);
    s.sk.push(["ky", u.x, u.y, u.id, i]);
    const c = (K.cong || 0) * hs,
      moc = [u.x + Math.cos(u.n) * (K.xa || 0) * xa, u.y + Math.sin(u.n) * (K.xa || 0) * xa];
    if (K.kieu !== "tang" && u.tt.an > s.t) u.tt.an = 0;
    if (K.kieu === "dan") {
      for (let j = 0; j < K.n; j++) {
        const n = u.n + (K.n > 1 && K.toa ? (K.toa > 6 ? (j / K.n) * K.toa : (j / (K.n - 1) - 0.5) * K.toa) : 0),
          k = { ...K, cong: c, tam: K.tam * (1 + u.cs.tam), xe: u.xe, ky: 1 };
        if (K.noi && j) s.vung.push({ ban: [u.id, k], t: s.t + j * K.noi, x: u.x, y: u.y, r: 0 });
        else ban(s, u, n, k);
      }
    } else if (K.kieu === "keo" || K.kieu === "trao") ban(s, u, u.n, { ...K, cong: c, xe: u.xe, [K.kieu]: 1, ky: 1 });
    else if (K.kieu === "cuon") {
      u.tang = K;
      u.tt.tang = u.tt.cuon = s.t + K.lau;
    } else if (K.kieu === "den") {
      for (const v of ke(s, u)) if (kc(u, v) < K.r + v.r) v.tt.sang = s.t + K.lau;
      s.sk.push(["vong", u.x, u.y, K.r]);
    } else if (K.kieu === "nhay") {
      // nhảy qua tường, nước: chỗ rơi phải là đất trống, không thì lùi dần về phía mình
      let d = K.xa * xa;
      const cho = () => [kep(u.x + Math.cos(u.n) * d, 0.5, W - 0.5), kep(u.y + Math.sin(u.n) * d, 0.5, H - 0.5)];
      while (d > 0.2 && ketCho(s, u, ...cho())) d -= 0.2;
      const [x, y] = d > 0.2 ? cho() : [u.x, u.y];
      u.nhay = { x0: u.x, y0: u.y, x, y, t: s.t, K, cong: c };
      u.tt.bay = s.t + BAY;
      u.luot = u.day = null;
    } else if (K.kieu === "luot") {
      u.luot = { n: u.n, con: K.xa, cong: c, choang: K.choang, pha: K.pha, ket: K.ket, lua: (K.lua || 0) * hs, di: 0, qua: [] };
    } else if (K.kieu === "song") noVung(s, u.x, u.y, K.r, c, u, { ...K, xe: u.xe });
    else if (K.kieu === "khien") {
      u.kh = K.luong;
      u.tt.kh = s.t + K.lau;
    } else if (K.kieu === "hoi") {
      for (const v of s.u)
        if (v.phe === u.phe && song(v) && v.loai !== "nha" && kc(u, v) < K.r) {
          const m = Math.min(v.max - v.hp, K.luong * (s.bo ? 0.6 : 1)); // Sinh Tử chỉ có một mạng nên hồi máu bớt mạnh
          v.hp += m;
          if (m > 0) s.sk.push(["hoi", v.x, v.y, Math.round(m)]);
          if (K.khien) {
            v.kh = K.khien;
            v.tt.kh = s.t + 5;
          }
        }
      s.sk.push(["vong", u.x, u.y, K.r]);
    } else if (K.kieu === "tang") {
      u.tang = K;
      u.tt.tang = s.t + K.lau;
      if (K.an) u.tt.an = s.t + K.lau;
    } else if (K.kieu === "vung")
      for (let j = 0; j < (K.n || 1); j++) {
        const g = ngau(s) * HET,
          d = j ? Math.sqrt(ngau(s)) * K.toa : 0;
        s.vung.push({
          id: s.so++,
          tu: u.id,
          phe: u.phe,
          x: kep(moc[0] + Math.cos(g) * d, 0, W),
          y: kep(moc[1] + Math.sin(g) * d, 0, H),
          r: K.r,
          t: s.t + K.tre + j * 0.12,
          tre: K.tre + j * 0.12,
          cong: c,
          k: { cham: K.cham, choang: K.choang, doc: K.doc },
          lau: K.lau || 0,
          dau: (K.dau || 0) * hs, // mỗi nửa giây đứng trong vùng mất thêm chừng này
          to: K.man ? 2 : K.xoay ? 3 : K.dien ? 5 : K.lau && K.cham ? 1 : 0, // 1 lưới tơ, 2 màn mực che phe mình, 3 xoáy hút địch, 4 lửa, 5 điện
          xe: i === 3 ? "" : u.xe, // đạo cụ thì ai dùng cũng một hình
        });
      }
    else if (K.kieu === "nhanh") u.nhanh = s.t + K.lau;
    else if (K.kieu === "an") u.tt.an = s.t + K.lau;
    else if (K.kieu === "giai") {
      u.tt = { ...u.tt, choang: 0, cham: 0, doc: 0, moi: s.t + K.lau };
      s.sk.push(["vong", u.x, u.y, 1.2]);
    } else if (K.kieu === "min")
      s.min.push({ id: s.so++, tu: u.id, phe: u.phe, x: u.x, y: u.y, r: K.r, cong: c, cham: K.cham, no: s.t + 0.8, het: s.t + 30 });
    else if (K.kieu === "tru")
      for (let j = 0; j < (K.n || 1); j++) {
        const g = u.n + (j ? (j === 1 ? 1.2 : -1.2) : 0),
          x = u.x + Math.cos(g) * 1.1,
          y = u.y + Math.sin(g) * 1.1,
          duoc = !chanXe(o(s, x, y));
        them(s, {
          phe: u.phe,
          loai: "tru",
          con: 1,
          chuId: u.id,
          ten: "Pháo con",
          x: duoc ? x : u.x,
          y: duoc ? y : u.y,
          hp: K.hp,
          r: 0.34,
          cong: c,
          nap: 0.6,
          tam: 6,
          v: 13,
          het: s.t + K.lau,
        });
      }
    else if (K.kieu === "tuong") {
      const a = Math.abs(Math.cos(u.n)) > Math.abs(Math.sin(u.n)),
        dx = a ? Math.sign(Math.cos(u.n)) * 2 : 0,
        dy = a ? 0 : Math.sign(Math.sin(u.n)) * 2;
      for (const j of [-1, 0, 1]) {
        const x = Math.floor(u.x + dx + (a ? 0 : j)),
          y = Math.floor(u.y + dy + (a ? j : 0));
        if (
          o(s, x, y) === "." &&
          !s.u.some((v) => song(v) && Math.abs(v.x - x - 0.5) < 0.5 + v.r && Math.abs(v.y - y - 0.5) < 0.5 + v.r) &&
          !(s.trong && lanTrong(y)) &&
          !(s.co || []).some((c_) => Math.hypot(NHA(c_.phe).x - x - 0.5, NHA(c_.phe).y - y - 0.5) < 2)
        ) {
          s.o[y * W + x] = "g";
          delete s.hpg[y * W + x];
        }
      }
    }
    return true;
  }

  // ---------- Di chuyển: trượt dọc tường ----------
  const ketCho = (s, u, x, y) => {
    const r = Math.min(u.r, 0.46);
    return (
      [-r, r].some((a) => [-r, r].some((b) => chanXe(o(s, x + a, y + b)))) ||
      (s.trong && kc({ x, y }, s.trong) < 0.8 + r) ||
      s.u.some((v) => (v.loai === "nha" || (v.loai === "tru" && !v.con)) && song(v) && Math.hypot(v.x - x, v.y - y) < v.r + r)
    );
  };
  const vuong = (s, u, x, y) => {
    const r = Math.min(u.r, 0.46);
    for (const [a, b] of [
      [-r, -r],
      [r, -r],
      [-r, r],
      [r, r],
    ])
      if (chanXe(o(s, x + a, y + b))) return true;
    if (s.trong) {
      const d = kc({ x, y }, s.trong);
      if (d < 0.7 + r && d < kc(u, s.trong)) return true;
    }
    return s.u.some(
      (v) =>
        v !== u &&
        (v.loai === "nha" || (v.loai === "tru" && !v.con)) &&
        song(v) &&
        Math.hypot(v.x - x, v.y - y) < v.r + r - 0.05 &&
        Math.hypot(v.x - x, v.y - y) < Math.hypot(v.x - u.x, v.y - u.y),
    );
  };
  function dich(s, u, dx, dy) {
    const b = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2) || 1;
    let di = false;
    for (let i = 0; i < b; i++) {
      if (dx && !vuong(s, u, u.x + dx / b, u.y)) {
        u.x += dx / b;
        di = true;
      }
      if (dy && !vuong(s, u, u.x, u.y + dy / b)) {
        u.y += dy / b;
        di = true;
      }
    }
    // vướng góc tường thì tự lách sang bên thoáng
    if (!di && (!dx || !dy || Math.abs(dx) > 3 * Math.abs(dy) || Math.abs(dy) > 3 * Math.abs(dx))) {
      const l = Math.max(Math.abs(dx), Math.abs(dy));
      for (const c of [0.35, -0.35])
        if (
          Math.abs(dx) >= Math.abs(dy)
            ? !vuong(s, u, u.x + Math.sign(dx) * 0.1, u.y + c) && !vuong(s, u, u.x, u.y + Math.sign(c) * l)
            : !vuong(s, u, u.x + c, u.y + Math.sign(dy) * 0.1) && !vuong(s, u, u.x + Math.sign(c) * l, u.y)
        ) {
          if (Math.abs(dx) >= Math.abs(dy)) u.y += Math.sign(c) * l;
          else u.x += Math.sign(c) * l;
          return true;
        }
    }
    return di;
  }
  function lai(s, u, l, dt) {
    // chạy theo cần; khách cũng gọi hàm này để xe mình không bị trễ
    if (u.tt.choang > s.t || u.luot || u.tt.bay > s.t) return;
    const m = Math.hypot(l.x, l.y);
    if (Number.isFinite(l.n)) u.n = l.n;
    if (m < 0.12 || s.hiepT > s.t) return; // Sinh Tử: đầu hiệp chỉ được ngắm
    const v =
        u.toc *
        Math.min(1, m) *
        (u.tt.cham > s.t ? 0.5 : 1) *
        (u.tt.tang > s.t ? 1 + (u.tang?.nhanh || 0) : 1) *
        (u.nhanh > s.t ? 1.35 : 1) *
        (o(s, u.x, u.y) === "s" ? 0.6 : 1) *
        (s.co?.some((c) => c.ai === u.id) ? 0.85 : 1),
      g = Math.atan2(l.y, l.x);
    u.h += quay(g - u.h) * Math.min(1, dt * 12);
    dich(s, u, Math.cos(g) * v * dt, Math.sin(g) * v * dt);
    u.di = s.t;
  }
  const trongBui = (s, u) =>
      o(s, u.x, u.y) === "b" || s.vung.some((v) => v.to === 2 && v.no && v.phe === u.phe && Math.hypot(v.x - u.x, v.y - u.y) < v.r),
    thay = (s, a, b) => b.tt.sang > s.t || (!(b.tt.an > s.t) && (!trongBui(s, b) || kc(a, b) < 2.6 || b.ban > s.t - 0.7)),
    pheThay = (s, phe, b) => b.phe === phe || s.u.some((a) => a.phe === phe && song(a) && thay(s, a, b));
  function thong(s, a, b) {
    const d = kc(a, b),
      n = Math.ceil(d * 4);
    for (let i = 1; i < n; i++) if (chanDan(o(s, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))) return false;
    return true;
  }

  // ---------- Máy ----------
  const THUNG_O = (s) => (s.thung ||= s.o.flatMap((c, i) => (c === "p" ? [i] : []))).filter((i) => s.o[i] === "p");
  function duong(s, u, dx, dy) {
    // đi theo ô: gạch đi được nhưng tốn hơn vì phải bắn thủng
    const dich_ = (dy | 0) * W + (dx | 0),
      g = new Float32Array(W * H).fill(1e9),
      q = [[], [], [], [], []];
    g[dich_] = 0;
    q[0].push(dich_);
    const cua = (u.y | 0) * W + (u.x | 0);
    let m = 0,
      trong = 0;
    while (trong < 5) {
      const h = q[m % 5];
      if (!h.length) {
        m++;
        trong++;
        continue;
      }
      trong = 0;
      const i = h.pop();
      if (g[i] < m) continue;
      if (i === cua) break;
      const x = i % W,
        y = (i / W) | 0;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const X = x + a,
          Y = y + b,
          k = Y * W + X;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const c = s.o[k];
        if (
          c === "t" ||
          c === "n" ||
          c === "p" ||
          (s.u.some(
            (v) => (v.loai === "nha" || (v.loai === "tru" && !v.con)) && song(v) && Math.hypot(v.x - X - 0.5, v.y - Y - 0.5) < v.r + 0.2,
          ) &&
            k !== cua)
        )
          continue;
        const t = m + (c === "g" ? 4 : c === "s" ? 2 : 1);
        if (t < g[k]) {
          g[k] = t;
          q[t % 5].push(k);
        }
      }
    }
    const x = u.x | 0,
      y = u.y | 0;
    let hay = null,
      nho = g[cua];
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = x + a,
        Y = y + b;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      if (g[Y * W + X] < nho) {
        nho = g[Y * W + X];
        hay = [X + 0.5, Y + 0.5];
      }
    }
    return hay;
  }
  // Bộ số học được: cho máy tự đấu khoảng 2.000 trận 3 đấu 3. u.hoc chỉ dùng lúc học, để hai đội cầm hai bộ khác nhau.
  const HOC = {
    nhamYeu: 2.71,
    nhamKhuat: 5.34,
    lui: 0.36,
    gan: 1.72,
    xa: 0.61,
    doiBen: 0.24,
    gocToi: 0.44,
    gocLui: 0.82,
    don: 0.77,
    khien: 0.84,
    hoi: 0.61,
    xong: 0.34,
    tamKy: 0.83,
    an: 0.48,
    neXa: 4.89,
    neNgang: 0.89,
  };
  // muc: ép mức khó, cho mục "Tự đánh" của menu MIS cầm xe người chơi.
  function nghi(s, u, dt, muc) {
    const M = D.MUC[muc ? muc : u.chu === null && u.loai === "xe" && u.mucRieng ? u.mucRieng : s.muc],
      C = u.hoc || HOC,
      a = u.ai,
      l = (a.l ||= { x: 0, y: 0, n: u.n, xa: 1, ban: false, ky: 0 });
    l.ky = 0;
    if ((a.t = (a.t || 0) - dt) > 0) return l;
    a.t = M.nghi * (0.7 + ngau(s) * 0.6);
    const ds = ke(s, u).filter((v) => u.loai === "quai" || thay(s, u, v) || kc(u, v) < 2.6),
      tam = u.tam;
    let gan = null,
      gd = 1e9;
    for (const v of ds) {
      if (batTu(s, v)) continue;
      const d =
        kc(u, v) +
        (v.loai === "nha" ? 1.5 : 0) +
        (v.hp / v.max) * C.nhamYeu +
        (thong(s, u, v) ? 0 : C.nhamKhuat) +
        (s.co?.some((c) => c.ai === v.id) ? -4 : 0);
      if (d < gd) {
        gd = d;
        gan = v;
      }
    }
    const nha = NHA(u.phe),
      yeu = u.loai === "xe" && u.hp < u.max * C.lui && s.che !== "trum" && !s.bo;
    let dich_ = null;
    if (s.co) {
      const cua = s.co[u.phe],
        dichCo = s.co[1 - u.phe];
      if (dichCo.ai === u.id) dich_ = nha;
      else if (cua.ai !== null) dich_ = s.u.find((v) => v.id === cua.ai);
      else if (cua.x !== nha.x && kc(u, cua) < 9) dich_ = cua;
      else
        dich_ =
          u.cho % 3 === 2 ? { x: nha.x + (u.phe ? -5 : 5), y: H / 2 } : dichCo.ai !== null ? s.u.find((v) => v.id === dichCo.ai) : dichCo;
    } else if (s.trong && !yeu) dich_ = s.trong;
    else if (yeu) dich_ = { x: nha.x + (u.phe ? 1 : -1), y: H / 2 + 3 };
    else if (s.che === "thanh")
      dich_ =
        ds
          .filter((v) => (v.loai === "tru" && !v.con) || (v.loai === "nha" && !batTu(s, v)))
          .sort((x, y) => Math.abs(x.y - u.y) + (x.loai === "nha" ? -3 : 0) - Math.abs(y.y - u.y) - (y.loai === "nha" ? -3 : 0))[0] || gan;
    else if (s.che === "trum") dich_ = u.phe ? s.u.find((v) => v.loai === "nha" && v.phe === 0) : gan || { x: 9, y: H / 2 };
    else dich_ = gan || (s.rune && u.cho % 2 ? s.rune : ke(s, u).filter((v) => v.loai === "xe")[0]);
    if (s.rune && !s.co && !(s.trong && u.cho % 2 === 0) && kc(u, s.rune) < 6 && !yeu) dich_ = s.rune;
    // Sinh Tử: vòng sắp khép tới chân thì vào trong đã
    const ngoai = s.bo && Math.hypot(u.x - s.bo.x, u.y - s.bo.y) > s.bo.r - 1.6;
    if (ngoai) dich_ = s.bo;
    const d = gan ? kc(u, gan) : 99,
      ro = gan && thong(s, u, gan);
    l.ban = false;
    let huong = null;
    if (gan && d < tam + gan.r && ro) {
      // ngắm đón đầu
      const vx = gan.vx || 0,
        vy = gan.vy || 0,
        tg = d / u.v;
      l.n =
        Math.atan2(gan.y + vy * tg * (1 - M.lech * 2) * C.don - u.y, gan.x + vx * tg * (1 - M.lech * 2) * C.don - u.x) +
        (ngau(s) - 0.5) * 2 * M.lech;
      l.ban = true;
      l.xa = kep(d / tam, 0, 1);
      const muon =
          u.kq === 1 ? 0 : u.loai === "quai" ? tam * 0.6 : D.XE[u.xe].vai === "Đỡ đòn" || D.XE[u.xe].vai === "Sát thủ" ? C.gan : tam * C.xa,
        g = Math.atan2(gan.y - u.y, gan.x - u.x);
      if (ngau(s) < C.doiBen) a.ben = -(a.ben || 1);
      a.ben ||= ngau(s) < 0.5 ? 1 : -1;
      if (!ngoai && !(s.co && s.co[1 - u.phe].ai === u.id) && !yeu && !(s.trong && u.cho % 3 !== 2 && kc(u, s.trong) > D.TRONG.r - 0.4))
        huong = g + (d > muon + 0.7 ? C.gocToi : d < muon - 0.7 ? Math.PI - C.gocLui : Math.PI / 2) * a.ben;
      if (u.xe) {
        const kn = [2, 0, 1, 3].filter((i) => u.cd[i] <= s.t && kyCua(u, i));
        for (const i of kn) {
          const K = kyCua(u, i);
          if (ngau(s) > M.ky) continue;
          const hop =
            K.kieu === "song"
              ? d < K.r
              : K.kieu === "khien" || K.kieu === "cuon"
                ? u.hp < u.max * C.khien && u.dau > s.t - 1.5
                : K.kieu === "hoi"
                  ? s.u.some((v) => v.phe === u.phe && song(v) && v.loai === "xe" && kc(u, v) < K.r && v.max - v.hp > K.luong * C.hoi)
                  : K.kieu === "luot"
                    ? K.cong
                      ? d < K.xa + 0.5 && u.hp > u.max * C.xong
                      : u.hp < u.max * 0.5
                    : K.kieu === "nhay"
                      ? d < K.xa + 0.5 && (d > 2.5 || i === 2) && u.hp > u.max * C.xong
                      : K.kieu === "dan" || K.kieu === "keo" || K.kieu === "trao"
                        ? d < Math.min(K.tam, 9) * C.tamKy
                        : K.kieu === "vung"
                          ? d < K.xa
                          : K.kieu === "an" || K.kieu === "nhanh"
                            ? u.hp < u.max * C.an
                            : K.kieu === "giai"
                              ? u.tt.cham > s.t || u.tt.doc > s.t
                              : d < (K.quat ? K.r + 1 : tam);
          if (hop) {
            l.ky = i + 1;
            l.xa = K.xa && (K.kieu === "vung" || K.kieu === "nhay") ? kep(d / K.xa, 0, 1) : 1;
            if (K.kieu === "luot" && !K.cong) l.n += Math.PI;
            break;
          }
        }
      }
    }
    // địch đứng cạnh thùng pháo, mình ở xa: bắn thùng
    if (u.xe && !l.ky && ngau(s) < M.ky)
      for (const v of ds) {
        const i = THUNG_O(s).find((i_) => {
          const p = { x: (i_ % W) + 0.5, y: ((i_ / W) | 0) + 0.5 },
            q = kc(u, p),
            g = Math.atan2(p.y - u.y, p.x - u.x);
          return (
            kc(v, p) < THUNG.r - 0.2 &&
            q > THUNG.r + 0.7 &&
            q < tam &&
            thong(s, u, { x: p.x - Math.cos(g) * 0.8, y: p.y - Math.sin(g) * 0.8 })
          );
        });
        if (i !== undefined) {
          l.n = Math.atan2(((i / W) | 0) + 0.5 - u.y, (i % W) + 0.5 - u.x);
          l.ban = true;
          l.xa = 1;
          break;
        }
      }
    if (huong === null && dich_) {
      const c = duong(s, u, dich_.x, dich_.y);
      if (c) {
        huong = Math.atan2(c[1] - u.y, c[0] - u.x);
        if (o(s, c[0], c[1]) === "g" && !l.ban) {
          l.n = huong;
          l.ban = true;
          l.xa = 0.2;
        }
      } else if (kc(u, dich_) > 0.4) huong = Math.atan2(dich_.y - u.y, dich_.x - u.x);
    }
    if (u.loai === "xe" && ngau(s) < M.ne)
      for (const b of s.dan) {
        if (b.phe === u.phe) continue;
        const x = u.x - b.x,
          y = u.y - b.y,
          doc = x * Math.cos(b.n) + y * Math.sin(b.n),
          ngang = -x * Math.sin(b.n) + y * Math.cos(b.n);
        if (doc > 0 && doc < C.neXa && Math.abs(ngang) < C.neNgang) {
          huong = b.n + ((ngang > 0 ? 1 : -1) * Math.PI) / 2;
          break;
        }
      }
    if (u.loai === "xe")
      for (const v of s.vung)
        if (v.phe !== u.phe && !v.ban && Math.hypot(v.x - u.x, v.y - u.y) < v.r + 0.4 && ngau(s) < M.ne + 0.2)
          huong = Math.atan2(u.y - v.y, u.x - v.x);
    // kẹt một chỗ thì đổi hướng một lúc
    if (huong !== null && a.px !== undefined && Math.hypot(a.px - u.x, a.py - u.y) < 0.03 && !l.ban) {
      a.ket = (a.ket || 0) + 1;
      if (a.ket > 3) {
        huong += 1.6 * (ngau(s) < 0.5 ? 1 : -1);
        a.ket = 0;
      }
    } else a.ket = 0;
    a.px = u.x;
    a.py = u.y;
    l.x = huong === null ? 0 : Math.cos(huong);
    l.y = huong === null ? 0 : Math.sin(huong);
    if (!l.ban && huong !== null) l.n = huong;
    return l;
  }

  // Trùm và bọ có chiêu riêng, chiêu nào cũng báo trước hoặc né được.
  function chieuQuai(s, u) {
    const a = u.ai;
    if (u.kq === 1) {
      if (ke(s, u).some((v) => !v.nhay && kc(u, v) < u.r + v.r + 0.45)) {
        const c = u.cong;
        guc(s, u, null);
        noVung(s, u.x, u.y, 1.7, c, null, { phe: u.phe });
      }
      return;
    }
    if (!u.trum) return;
    a.chieu ??= s.t + 3;
    if (s.t < a.chieu) return;
    const v = ke(s, u)
      .filter((x) => x.loai === "xe" && kc(u, x) < 9)
      .sort((x, y) => kc(u, x) - kc(u, y))[0];
    if (!v) return;
    a.chieu = s.t + (u.trum === 2 ? 5 : 6.5);
    s.sk.push(["bao", u.trum === 2 ? "Rết Thép quạt đạn!" : "Cua Sắt nện càng, tránh vòng đỏ!"]);
    if (u.trum === 2)
      for (let i = 0; i < 12; i++) ban(s, u, u.n + (i * HET) / 12, { cong: u.cong * 0.7, v: 7.5, tam: 8, xe: "quai", ky: 1 });
    else
      s.vung.push({
        id: s.so++,
        tu: u.id,
        phe: u.phe,
        x: v.x,
        y: v.y,
        r: 2.3,
        t: s.t + 1.1,
        tre: 1.1,
        cong: u.cong * 1.1,
        k: { choang: 0.6 },
        lau: 0,
        to: 0,
        xe: "",
      });
  }

  // ---------- Một bước ----------
  const NGOC = Object.keys(D.RUNE);
  function buoc(s, dt, lenh = new Map()) {
    s.sk = [];
    if (s.win !== null) return s;
    s.t += dt;
    const C = D.CHE[s.che];
    s.le = !s.le;
    for (const u of s.le ? [...s.u] : [...s.u].reverse()) {
      // đổi thứ tự từng bước cho hai đội công bằng
      if (!song(u)) {
        if (u.loai === "xe" && s.t >= u.chet) {
          songLai(s, u);
        }
        continue;
      }
      if (u.loai === "nha") continue;
      if (u.het && s.t > u.het) {
        u.hp = 0;
        continue;
      }
      if (u.tt.doc > s.t && (u.docT = (u.docT || 0) + dt) > 0.5) {
        u.docT = 0;
        u.tt.docCu = u.tt.doc;
        const giu = u.tt.doc;
        trung(
          s,
          u,
          u.docM,
          s.u.find((v) => v.id === u.docTu),
          { phan: 1 },
        );
        if (!song(u)) continue;
        u.tt.doc = giu;
      }
      if (u.cs?.hoi) u.hp = Math.min(u.max, u.hp + u.max * u.cs.hoi * dt);
      if (u.loai === "xe" && !(u.dau > s.t - 5)) u.hp = Math.min(u.max, u.hp + u.max * 0.03 * dt);
      if (u.loai === "xe" && !s.bo && kc(u, NHA(u.phe)) < 3.4) u.hp = Math.min(u.max, u.hp + u.max * 0.08 * dt);
      if (u.tt.tang > s.t && u.tang.quat && s.t >= (u.quatT || 0)) {
        u.quatT = s.t + 0.5;
        noVung(s, u.x, u.y, u.tang.r, u.tang.quat * (1 + u.cs.cong), u, { cham: u.tang.cham, xe: u.xe });
      }
      const px = u.x,
        py = u.y;
      if (u.nhay) {
        const N = u.nhay,
          k = Math.min(1, (s.t - N.t) / BAY);
        u.x = N.x0 + (N.x - N.x0) * k;
        u.y = N.y0 + (N.y - N.y0) * k;
        if (k === 1) {
          u.nhay = null;
          u.tt.bay = 0;
          noVung(s, u.x, u.y, N.K.r, N.cong, u, { ...N.K, xe: u.xe });
        }
      }
      if (u.day) {
        if (s.t < u.day[2]) dich(s, u, u.day[0] * dt, u.day[1] * dt);
        else u.day = null;
      }
      if (u.luot) {
        const L = u.luot,
          b = Math.min(L.con, 17 * dt);
        L.con -= b;
        if (L.pha) for (const g of [-0.4, 0, 0.4]) vaGach(s, u.x + Math.cos(L.n + g) * 0.8, u.y + Math.sin(L.n + g) * 0.8, 999);
        const di = dich(s, u, Math.cos(L.n) * b, Math.sin(L.n) * b);
        if (L.cong)
          for (const v of ke(s, u))
            if (!L.qua.includes(v.id) && kc(u, v) < u.r + v.r + 0.35) {
              L.qua.push(v.id);
              trung(s, v, L.cong, u, { choang: L.choang, ket: L.ket });
            }
        if (L.lua && (L.di += b) > 0.8) {
          L.di = 0;
          s.vung.push({
            id: s.so++,
            tu: u.id,
            phe: u.phe,
            x: u.x,
            y: u.y,
            r: 0.8,
            t: s.t,
            tre: 0.1,
            cong: L.lua,
            k: {},
            lau: 3,
            dau: L.lua,
            to: 4,
            xe: u.xe,
          });
        }
        if (L.con <= 0.01 || !di) u.luot = null;
      }
      if (u.loai === "tru") {
        let g = null,
          m = u.tam + 0.5;
        for (const v of ke(s, u)) {
          const d = kc(u, v) - v.r;
          if (d < m && !batTu(s, v) && thay(s, u, v) && thong(s, u, v)) {
            m = d;
            g = v;
          }
        }
        if (g) {
          u.n += quay(Math.atan2(g.y - u.y, g.x - u.x) - u.n) * Math.min(1, dt * 7);
          if (s.t >= u.nghi && Math.abs(quay(Math.atan2(g.y - u.y, g.x - u.x) - u.n)) < 0.2) banThuong(s, u);
        }
        continue;
      }
      const l = u.chu === null || u.chu === undefined ? nghi(s, u, dt) : lenh.get(u.id);
      if (l) {
        lai(s, u, l, dt);
        if (s.hiepT > s.t) continue;
        if (l.ky >= 1 && l.ky <= 4 && u.xe && (!(u.tt.choang > s.t) || kyCua(u, l.ky - 1)?.kieu === "giai"))
          dungKy(s, u, l.ky - 1, kep(Number(l.xa) || 0, 0, 1));
        if (!(u.tt.choang > s.t)) {
          if (l.ban && s.t >= u.nghi && !u.luot && !u.nhay && u.kq !== 1) banThuong(s, u);
        }
        if (u.loai === "quai") chieuQuai(s, u);
        if (!song(u)) continue;
      }
      u.vx = (u.x - px) / dt;
      u.vy = (u.y - py) / dt;
      for (const v of s.u)
        if (v !== u && song(v) && !u.nhay && !v.nhay && (v.loai === "xe" || v.loai === "quai")) {
          const d = kc(u, v),
            m = u.r + v.r;
          if (d < m && d > 0.001) dich(s, u, ((u.x - v.x) / d) * (m - d) * 0.5, ((u.y - v.y) / d) * (m - d) * 0.5);
        }
    }
    for (const b of [...s.dan]) {
      buocDan(s, b, dt);
      if (b.con <= 0) hetDan(s, b);
    }
    s.dan = s.dan.filter((b) => b.con > 0);
    for (const v of s.vung) {
      if (s.t < v.t) continue;
      if (v.ban) {
        const u = s.u.find((x) => x.id === v.ban[0]);
        if (u && song(u)) ban(s, u, u.n, v.ban[1]);
        v.xong = 1;
        continue;
      }
      const tu = s.u.find((x) => x.id === v.tu);
      if (!v.no) {
        v.no = 1;
        noVung(s, v.x, v.y, v.r, v.cong, tu, { ...v.k, phe: v.phe, xe: v.xe });
        v.het = s.t + v.lau;
        v.nhip = s.t + 0.5;
      } else if (s.t >= v.nhip) {
        if (v.to === 3) s.sk.push(["xoay", v.x, v.y, v.r]);
        v.nhip += 0.5;
        for (const u of s.u)
          if (u.phe !== v.phe && song(u) && Math.hypot(u.x - v.x, u.y - v.y) < v.r + u.r)
            trung(s, u, v.dau || 0, tu, { doc: v.k.doc, cham: v.k.cham });
      }
      if (v.to === 3)
        for (const u of s.u)
          if (u.phe !== v.phe && song(u) && !u.trum && !u.nhay && !(u.tt.moi > s.t) && (u.loai === "xe" || u.loai === "quai")) {
            const d = Math.hypot(u.x - v.x, u.y - v.y),
              keo = 2.3 * (1 - (u.cs?.ben || 0)) * dt;
            if (d < v.r + u.r && d > 0.3) dich(s, u, ((v.x - u.x) / d) * keo, ((v.y - u.y) / d) * keo);
          }
      if (s.t >= v.het) v.xong = 1;
    }
    s.vung = s.vung.filter((v) => !v.xong);
    for (const m of s.min)
      if (s.t > m.no && s.u.some((u) => u.phe !== m.phe && song(u) && !u.nhay && Math.hypot(u.x - m.x, u.y - m.y) < 0.6 + u.r)) {
        m.het = 0;
        noVung(
          s,
          m.x,
          m.y,
          m.r,
          m.cong,
          s.u.find((u) => u.id === m.tu),
          { cham: m.cham, phe: m.phe, xe: "nhong" },
        );
      }
    s.min = s.min.filter((m) => m.het > s.t);
    s.u = s.u.filter((u) => song(u) || u.loai === "xe" || (u.loai === "tru" && !u.con) || u.loai === "nha");
    if (!s.rune && s.t > s.runeT)
      s.rune = { x: W / 2, y: H / 2 + (ngau(s) < 0.5 ? -4.5 : 4.5), k: NGOC[Math.floor(ngau(s) * NGOC.length)] };
    if (s.rune && chanXe(o(s, s.rune.x, s.rune.y))) s.rune.y += s.rune.y < H / 2 ? 0.5 : -0.5;
    if (s.rune)
      for (const u of s.u)
        if (u.loai === "xe" && song(u) && kc(u, s.rune) < 1) {
          const k = s.rune.k;
          if (k === "mau") u.hp = Math.min(u.max, u.hp + u.max * 0.45);
          else if (k === "dau") u.buff = s.t + 8;
          else if (k === "nhanh") u.nhanh = s.t + 8;
          else if (k === "khien") {
            u.kh = Math.max(u.kh, 350);
            u.tt.kh = s.t + 8;
          } else u.cd = u.cd.map((c) => Math.min(c, s.t));
          s.sk.push(["rune", u.x, u.y, k, u.id]);
          s.rune = null;
          s.runeT = s.t + 18;
          break;
        }
    for (const n of s.no) if (s.t >= n[1]) noThung(s, n);
    s.no = s.no.filter((n) => s.t < n[1]);
    s.moc = s.moc.filter(([i, t]) => {
      const x = (i % W) + 0.5,
        y = ((i / W) | 0) + 0.5;
      if (s.t < t || s.u.some((u) => song(u) && Math.hypot(u.x - x, u.y - y) < 1.3)) return true;
      if (s.o[i] === ".") s.o[i] = "p";
      return false;
    });
    if (s.bo) buocHiep(s);
    if (s.co) buocCo(s);
    if (s.trong) buocTrong(s, dt);
    if (s.che === "trum") buocDot(s);
    if (s.win === null && C.dich && s.che !== "trum") for (const p of [0, 1]) if (s.diem[p] >= C.dich) s.win = p;
    if (s.win === null && s.phu && s.diem[0] !== s.diem[1]) s.win = s.diem[0] > s.diem[1] ? 0 : 1;
    if (s.win === null && C.gio && s.t >= C.gio && !s.phu && s.che !== "thanh" && s.diem[0] === s.diem[1]) {
      s.phu = C.gio + 60;
      s.sk.push(["bao", "Hiệp phụ: ghi điểm trước là thắng!"]);
    }
    if (s.win === null && C.gio && s.t >= (s.phu || C.gio)) {
      const m =
        s.che === "thanh"
          ? [0, 1].map((p) => s.u.filter((u) => u.phe === p && !u.con && u.loai !== "xe").reduce((t, u) => t + u.hp, 0))
          : s.diem;
      s.win = m[0] === m[1] ? 2 : m[0] > m[1] ? 0 : 1;
    }
    return s;
  }
  // Đạn hết đường: loại vỡ thì toả mảnh, loại quay về thì đổi hướng một lần.
  function hetDan(s, b) {
    if (b.k.vo)
      for (let i = 0; i < b.k.vo; i++)
        s.dan.push({
          ...b,
          id: s.so++,
          n: b.n + ((i + 0.5) * HET) / b.k.vo,
          v: 12,
          con: 2.4,
          cong: b.cong * 0.48,
          k: { xe: "gai" },
          qua: [...b.qua],
        });
    else if (b.k.ve && !b.lui) Object.assign(b, { lui: 1, con: b.k.tam + 3, qua: [] });
  }
  // Điện giật lan: sang những địch gần người vừa trúng mà không bị tường che
  function giatLan(s, u, b, tu) {
    const ds = ke(s, { phe: b.phe })
      .filter((v) => v !== u && !v.nhay && kc(u, v) < 3 + v.r && thong(s, u, v))
      .sort((p, q) => kc(u, p) - kc(u, q));
    for (const v of ds.slice(0, b.k.lan)) {
      trung(s, v, b.cong * 0.5, tu, { choang: (b.k.choang || 0) / 2 });
      s.sk.push(["keo", u.x, u.y, v.x, v.y, 1]);
    }
  }
  function buocDan(s, b, dt) {
    const tu = s.u.find((u) => u.id === b.tu);
    if (b.lui) {
      if (!tu || !song(tu) || kc(b, tu) < 0.6) return void (b.con = 0);
      b.n = Math.atan2(tu.y - b.y, tu.x - b.x);
    }
    let d = Math.min(b.con, b.v * dt);
    if (b.k.duoi) {
      let g = null,
        m = 6;
      for (const u of s.u)
        if (u.phe !== b.phe && song(u) && !(u.tt.an > s.t) && !u.nhay) {
          const x = kc(b, u);
          if (x < m && Math.abs(quay(Math.atan2(u.y - b.y, u.x - b.x) - b.n)) < 1.3) {
            m = x;
            g = u;
          }
        }
      if (g) b.n += kep(quay(Math.atan2(g.y - b.y, g.x - b.x) - b.n), -b.k.duoi * dt, b.k.duoi * dt);
    }
    while (d > 0) {
      const c = Math.min(0.18, d);
      d -= c;
      b.con -= c;
      const nx = b.x + Math.cos(b.n) * c,
        ny = b.y + Math.sin(b.n) * c,
        l = o(s, nx, ny);
      if (chanDan(l)) {
        const trong = nx > 0 && ny > 0 && nx < W && ny < H;
        if (trong) vaGach(s, nx, ny, b.cong, tu);
        if (b.nay-- > 0) {
          const ngang = chanDan(o(s, nx, b.y)),
            doc = chanDan(o(s, b.x, ny));
          if (ngang || !doc) b.n = Math.PI - b.n;
          if (doc || !ngang) b.n = -b.n;
          b.qua = [];
          s.sk.push(["cham", b.x, b.y]);
          continue;
        }
        b.con = 0;
        if (b.k.no) noVung(s, b.x, b.y, b.k.no, b.cong * 0.7, tu, { ...b.k, phe: b.phe });
        else s.sk.push(["cham", b.x, b.y]);
        return;
      }
      b.x = nx;
      b.y = ny;
      const to = b.k.to ? 0.4 : 0.14;
      for (const u of s.u)
        if (u.phe !== b.phe && song(u) && !u.nhay && !b.qua.includes(u.id) && Math.hypot(u.x - nx, u.y - ny) < u.r + to) {
          if (u.tt.cuon > s.t) {
            // đang cuộn tròn: viên đạn quay đầu, từ nay là đạn của người cuộn
            Object.assign(b, { phe: u.phe, tu: u.id, n: b.n + Math.PI, con: Math.max(b.con, 5), qua: [u.id] });
            s.sk.push(["khien", u.x, u.y]);
            return;
          }
          b.qua.push(u.id);
          if (b.k.no) {
            b.con = 0;
            noVung(s, nx, ny, b.k.no, b.cong, tu, { ...b.k, phe: b.phe });
            return;
          }
          const m = trung(s, u, b.cong, tu, b.k);
          s.sk.push(["cham", nx, ny]);
          if (b.k.lan) giatLan(s, u, b, tu);
          if (b.k.chia && m) {
            const v = s.u
              .filter((v_) => v_.loai === "xe" && v_.phe === b.phe && song(v_) && v_.hp < v_.max && tu && kc(tu, v_) < 6)
              .sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
            if (v) {
              const h = Math.min(v.max - v.hp, m * b.k.chia);
              v.hp += h;
              if (h >= 1) s.sk.push(["hoi", v.x, v.y, Math.round(h)]);
            }
          }
          if (b.k.trao && tu && song(tu) && song(u) && ["xe", "quai"].includes(u.loai) && !u.trum) {
            [tu.x, tu.y, u.x, u.y] = [u.x, u.y, tu.x, tu.y];
            tu.luot = u.luot = null;
            for (const v of [tu, u]) s.sk.push(["vong", v.x, v.y, 0.9]);
          }
          if (b.k.keo && tu && song(tu) && !["nha", "tru"].includes(u.loai) && !u.trum) {
            const g = Math.atan2(tu.y - u.y, tu.x - u.x),
              x = Math.max(0, kc(tu, u) - 1.1);
            u.luot = null;
            u.day = [Math.cos(g) * x * 5, Math.sin(g) * x * 5, s.t + 0.2];
            s.sk.push(["keo", tu.x, tu.y, u.x, u.y]);
          }
          if (!b.k.xuyen) {
            b.con = 0;
            return;
          }
        }
    }
  }
  // Sinh Tử: vòng khép dần, ngoài vòng mất máu, một đội hết xe là xong hiệp.
  function buocHiep(s) {
    const e = s.t - s.hiepT;
    s.bo.r = e < 18 ? 20 : Math.max(0, 20 - (e - 18) * 0.32);
    if (s.hiepHet) {
      if (s.t >= s.hiepHet && s.win === null) moHiep(s);
      return;
    }
    if (e > 0)
      for (const u of s.u)
        if (u.loai === "xe" && song(u) && Math.hypot(u.x - s.bo.x, u.y - s.bo.y) > s.bo.r && s.t >= (u.khoiT || 0)) {
          u.khoiT = s.t + 0.5;
          trung(s, u, u.max * (0.025 + Math.min(0.06, e / 1800)), null, { phan: 1 });
        }
    const con = [0, 1].map((p) => s.u.filter((u) => u.loai === "xe" && u.phe === p && song(u)).length);
    if (con[0] && con[1]) return;
    const p = con[0] ? 0 : con[1] ? 1 : -1;
    if (p >= 0) s.diem[p]++;
    s.sk.push(["bao", p < 0 ? "Hiệp này không ai thắng" : `Đội ${p ? "đỏ" : "xanh"} thắng hiệp ${s.hiep}`, p]);
    s.hiepHet = s.t + 2.6;
    if (s.hiep >= 9 && Math.max(...s.diem) < D.CHE.sinh.dich) s.win = s.diem[0] === s.diem[1] ? 2 : s.diem[0] > s.diem[1] ? 0 : 1; // chặn trận kéo dài mãi vì cứ hoà hiệp
  }
  // Xe trống: mỗi bên đếm xe đứng gần, bên đông hơn đẩy được. Điểm là quãng xa nhất từng đẩy, tính theo phần trăm.
  function buocTrong(s, dt) {
    const T = s.trong,
      { xa, r } = D.TRONG,
      n = [0, 1].map((p) => s.u.filter((u) => u.loai === "xe" && u.phe === p && song(u) && kc(u, T) < r).length),
      hon = n[0] - n[1],
      cu = T.x | 0;
    T.phe = hon ? (hon > 0 ? 0 : 1) : null;
    if (hon) T.x += Math.sign(hon) * (0.22 + 0.1 * Math.min(3, Math.abs(hon))) * dt;
    else if (!n[0]) T.x += kep(W / 2 - T.x, -0.12 * dt, 0.12 * dt); // bỏ không thì từ từ lăn về giữa
    if ((T.x | 0) !== cu && hon) s.sk.push(["trong", T.x, T.y]);
    for (const p of [0, 1]) {
      const d = Math.min(100, Math.floor((((T.x - W / 2) * (p ? -1 : 1)) / xa) * 100 + 1e-6));
      if (s.diem[p] < 50 && d >= 50) s.sk.push(["bao", `Đội ${p ? "đỏ" : "xanh"} đẩy trống được nửa đường`, p]);
      s.diem[p] = Math.max(s.diem[p], d);
    }
  }
  function buocCo(s) {
    for (const c of s.co) {
      const nha = NHA(c.phe),
        mau = c.phe ? "đỏ" : "xanh";
      if (c.ai !== null) {
        const u = s.u.find((v) => v.id === c.ai);
        if (!u || !song(u)) {
          c.ai = null;
          continue;
        }
        c.x = u.x;
        c.y = u.y;
        const cua = s.co[u.phe],
          n2 = NHA(u.phe);
        if (kc(u, n2) < 1.2 && cua.ai === null && cua.x === n2.x && cua.y === n2.y) {
          s.diem[u.phe]++;
          Object.assign(c, nha, { ai: null });
          s.sk.push(["bao", `${u.ten} ghi điểm cho đội ${u.phe ? "đỏ" : "xanh"}!`, u.phe]);
        }
        continue;
      }
      const o_ = c.x !== nha.x || c.y !== nha.y;
      if (o_ && s.t > c.ve) {
        Object.assign(c, nha);
        continue;
      }
      for (const u of s.u)
        if (u.loai === "xe" && song(u) && kc(u, c) < 0.9) {
          if (u.phe !== c.phe) {
            c.ai = u.id;
            s.sk.push(["bao", `${u.ten} đã lấy cờ ${mau}!`, u.phe]);
            break;
          } else if (o_) {
            Object.assign(c, nha);
            s.sk.push(["bao", `Cờ ${mau} đã về nhà`, c.phe]);
            break;
          }
        }
    }
  }
  function buocDot(s) {
    s.soXe = s.u.filter((u) => u.loai === "xe").length;
    if (s.u.some((u) => u.loai === "quai" && song(u))) {
      s.dotT = s.t + 4;
      return;
    }
    if (s.t < s.dotT) return;
    if (s.dot >= D.CHE.trum.dich) {
      s.win = 0;
      return;
    }
    s.dot++;
    s.diem[0] = s.dot - 1;
    const n = 3 + s.dot + s.soXe,
      trum = s.dot % 3 ? 0 : s.dot === 6 ? 2 : 1;
    // từ đợt 2 có Bọ Nổ, từ đợt 4 có thêm Bọ Pháo
    for (let i = 0; i < n; i++)
      themQuai(s, { y: 1.5 + ((i * 3.7 + s.dot) % (H - 3)), kq: s.dot > 3 && i % 5 === 3 ? 2 : s.dot > 1 && i % 4 === 1 ? 1 : 0 });
    if (trum) themQuai(s, { trum, y: H / 2 });
    s.sk.push(["bao", trum ? `Đợt ${s.dot}: trùm ${TEN_TRUM[trum]}!` : `Đợt ${s.dot}`, 1]);
  }

  // ---------- Ảnh chụp trận gửi cho khách ----------
  const l2 = (v) => Math.round(v * 100) / 100,
    TT = ["choang", "cham", "doc", "kh", "an", "tang", "moi", "cuon", "sang", "bay"];
  function chup(s) {
    return {
      t: l2(s.t),
      d: s.diem,
      w: s.win,
      dot: s.dot,
      r: s.rune,
      co: s.co,
      tg: s.trong && [l2(s.trong.x), s.trong.phe],
      ph: s.phu,
      h: s.bo && [s.hiep, l2(s.hiepT), l2(s.bo.r)],
      o: s.o.map((c, i) => (c === "g" ? i : -1)).filter((i) => i >= 0),
      p: THUNG_O(s),
      u: s.u.map((u) => [
        u.id,
        u.phe,
        u.loai[0],
        l2(u.x),
        l2(u.y),
        l2(u.h),
        l2(u.n),
        Math.ceil(u.hp),
        u.max,
        TT.map((k) => (u.tt[k] > s.t ? l2(u.tt[k]) : 0)),
        u.cd?.map(l2) || 0,
        u.loai === "xe" ? l2(u.chet) : u.trum || u.con || -(u.kq || 0),
        u.ha,
        u.guc,
        Math.round(u.gay),
        Math.round(u.kh),
        u.buff > s.t ? 1 : 0,
        u.nhanh > s.t ? l2(u.nhanh) : 0,
        u.ban > s.t - 0.7 ? l2(u.ban) : 0,
        u.r,
        u.tro,
      ]),
      b: s.dan.map((b) => [b.id, b.phe, l2(b.x), l2(b.y), l2(b.n), b.v, b.k.xe, b.k.ky || 0, b.k.to ? 1 : 0]),
      v: s.vung.filter((v) => !v.ban).map((v) => [v.id, v.phe, l2(v.x), l2(v.y), v.r, l2(v.t), v.tre, v.no ? 1 : 0, v.to || 0, v.xe]),
      m: s.min.map((m) => [m.id, m.phe, l2(m.x), l2(m.y)]),
    };
  }
  // Đổ ảnh chụp vào ván bên khách. tinh: phần không đổi của từng xe (tên, loại xe, sơn, chỉ số), nhận một lần lúc bắt đầu.
  function nhanChup(s, c) {
    s.t = c.t;
    s.diem = c.d;
    s.win = c.w;
    s.dot = c.dot;
    s.rune = c.r;
    s.co = c.co;
    s.phu = c.ph || 0;
    if (s.bo && c.h) [s.hiep, s.hiepT, s.bo.r] = c.h;
    if (s.trong && c.tg) [s.trong.x, s.trong.phe] = c.tg;
    for (let i = 0; i < s.o.length; i++) if (s.o[i] === "g" || s.o[i] === "p") s.o[i] = ".";
    for (const i of c.o) s.o[i] = "g";
    for (const i of c.p || []) s.o[i] = "p";
    const cu = new Map(s.u.map((u) => [u.id, u]));
    s.u = c.u.map(([id, phe, l, x, y, h, n, hp, max, tt, cd, z, ha, guc_, gay, kh, buff, nhanh, ban_, r, tro]) => {
      const u = cu.get(id) || { id, x, y, h, n, cs: {}, tang: {}, ai: {} };
      Object.assign(u, {
        phe,
        loai: { x: "xe", n: "nha", t: "tru", q: "quai" }[l],
        x1: x,
        y1: y,
        h1: h,
        n1: n,
        hp,
        max,
        cd: cd || null,
        ha,
        guc: guc_,
        gay,
        kh,
        r,
        tro: tro || 0,
        tt: Object.fromEntries(TT.map((k, i) => [k, tt[i]])),
        buff: buff ? s.t + 1 : 0,
        nhanh,
        ban: ban_ || -9,
      });
      if (l === "x") u.chet = z;
      else if (l === "q") {
        u.trum = Math.max(0, z);
        u.kq = Math.max(0, -z);
        u.ten = z > 0 ? TEN_TRUM[z] : TEN_QUAI[-z];
      } else u.con = z;
      return u;
    });
    s.dan = c.b.map(([id, phe, x, y, n, v, xe, ky, to]) => ({ id, phe, x, y, n, v, k: { xe, ky, to } }));
    s.vung = c.v.map(([id, phe, x, y, r, t, tre, no, to, xe]) => ({ id, phe, x, y, r, t, tre, no, to, xe }));
    s.min = c.m.map(([id, phe, x, y]) => ({ id, phe, x, y }));
  }
  const sachLenh = (d) => {
    const so = (v, a, b) => (Number.isFinite(v) ? kep(v, a, b) : 0);
    let x = so(d.x, -1, 1),
      y = so(d.y, -1, 1);
    return { x, y, n: so(d.n, -7, 7), xa: so(d.xa, 0, 1), ban: !!d.ban, ky: [1, 2, 3, 4].includes(d.ky) ? d.ky : 0 };
  };
  const ra = {
    HOC,
    nghi,
    vanMoi,
    buoc,
    lai,
    chup,
    nhanChup,
    sachLenh,
    pheThay,
    thay,
    song,
    banDo,
    NHA,
    CHO,
    o,
    guc,
    chanXe,
    batTu,
    thong,
    kc,
    quay,
    kyCua,
    BAY,
    W,
    H,
  };
  if (typeof module !== "undefined") module.exports = ra;
  else goc.BV = ra;
})(globalThis);
