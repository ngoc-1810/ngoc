// Linh thú: luật đánh theo lượt. Phép tính thuần, không đụng tới màn hình.
((root) => {
  const { KHAC, LOAI, CHIEU, TT, VAT, HE, CS, NET, DAC, DAC_HE, TROI, LUOT_TROI } = globalThis.LTD || require("./du-lieu/tat-ca.js");

  const heSo = (he, dich) => dich.reduce((k, d) => k * (KHAC[he][0].includes(d) ? 2 : KHAC[he][1].includes(d) ? 0.5 : 1), 1);
  const DS = Object.keys(LOAI),
    L = (id) => {
      const [ten, he, mo, cao, mau, cs, tien, de, ta] = LOAI[id];
      return { id, ten, he, mo, cao, mau, mauCs: cs, tien: tien && { l: tien[0], cap: tien[1] }, de, ta, so: DS.indexOf(id) + 1 };
    };
  const C = (id) => {
    const [ten, he, luc, trung, hq] = CHIEU[id];
    return { id, ten, he, luc, trung, hq };
  };
  // Loài nào cũng học được mọi chiêu cùng hệ, chiêu Thường và chiêu của một hệ phụ, không cần đủ cấp.
  const PHU = {
    lua: "dau",
    nuoc: "bang",
    co: "doc",
    dien: "bay",
    bang: "nuoc",
    dat: "dau",
    bay: "bang",
    doc: "ma",
    ma: "bang",
    rong: "lua",
    dau: "dat",
    thuong: "dien",
  };
  const hocDuoc = (id) => {
    const h = new Set([...L(id).he, "thuong", PHU[L(id).he[0]]]);
    return Object.keys(CHIEU).filter((c) => h.has(CHIEU[c][1]));
  };
  // Bốn chiêu sẵn có của một con hoang hay của người huấn luyện, theo cấp.
  function chieuGoc(id, cap) {
    const max = cap < 8 ? 45 : cap < 16 ? 65 : cap < 30 ? 90 : 140,
      ra = [],
      he = L(id).he;
    for (const h of [he[0], he[1] || "thuong", he[0], "thuong"]) {
      const c = Object.keys(CHIEU)
        .filter((c) => CHIEU[c][1] === h && !ra.includes(c) && CHIEU[c][2] <= max && (CHIEU[c][2] > 0 || (cap >= 10 && ra.length === 2)))
        .sort((a, b) => (ra.length === 2 ? CHIEU[a][2] - CHIEU[b][2] : CHIEU[b][2] - CHIEU[a][2]))[0];
      if (c) ra.push(c);
    }
    return ra;
  }
  const canXp = (cap) => Math.floor(cap ** 3 * 0.8),
    // Tố chất (iv, 1..31) có từ lúc sinh ra, rèn luyện (ev, 0..252, tổng tối đa 510) có từ các trận thắng. Thứ tự: máu, công, thủ, tốc.
    IV_MAX = 31,
    EV_MAX = 252,
    EV_TONG = 510,
    THU_CS = { mau: 0, cong: 1, thu: 2, toc: 3 },
    nen = (o, i, c) => Math.floor(((L(o.l).mauCs[i] * 2 + o.iv[i] + Math.floor(o.ev[i] / 4)) * c) / 100),
    toiDa = (o, c = o.c) => nen(o, 0, c) + c + 10,
    cs = (o, k) => {
      const [, tang, giam] = NET[o.tn];
      return Math.floor((nen(o, THU_CS[k], o.c) + 5) * (k === tang ? 1.1 : k === giam ? 0.9 : 1));
    },
    dacCua = (id) => [...new Set(L(id).he.flatMap((h) => DAC_HE[h]))];
  // Một con đang nuôi: { l: loài, c: cấp, xp, ch: chiêu, hp, tt: trạng thái, iv, ev, tn: tính nết, dt: đặc tính, g: vật giữ, s: sắc 0..359 nếu là màu hiếm }
  // Tố chất mặc định ở mức giữa và không ngẫu nhiên, để hai máy dựng cùng một con thì ra giống hệt. Con hoang thì qua thêm hàm sinh.
  function moi(l, c, ch, s) {
    const o = {
      l,
      c,
      xp: canXp(c),
      ch: ch || chieuGoc(l, c),
      tt: null,
      iv: [15, 15, 15, 15],
      ev: [0, 0, 0, 0],
      tn: "hien",
      dt: dacCua(l)[0],
    };
    o.hp = toiDa(o);
    if (s !== undefined) o.s = s;
    return o;
  }
  // Tố chất, tính nết, đặc tính ngẫu nhiên. Màu hiếm thì có sẵn hai tố chất tối đa.
  function sinh(o, rn = Math.random) {
    const n = (k) => Math.floor(rn() * k);
    o.iv = o.iv.map(() => 1 + n(IV_MAX));
    if (o.s !== undefined) {
      const a = n(4);
      o.iv[a] = o.iv[(a + 1 + n(3)) % 4] = IV_MAX;
    }
    o.tn = Object.keys(NET)[n(Object.keys(NET).length)];
    o.dt = dacCua(o.l)[n(dacCua(o.l).length)];
    o.hp = toiDa(o);
    return o;
  }
  // Đối thủ lớn (thủ lĩnh, huyền thoại, lính gác tháp): tố chất cao, rèn luyện theo cấp.
  function luyenKy(o) {
    o.iv = [25, 25, 25, 25];
    o.ev = o.ev.map(() => Math.min(127, o.c));
    o.hp = toiDa(o);
    return o;
  }
  // Hạ một con thì rèn thêm đúng chỉ số cao nhất của loài đó. Trả về chỉ số vừa rèn, hoặc -1 nếu đã đầy.
  const EV_TRAN = 4;
  function ren(o, l) {
    const m = L(l).mauCs,
      i = m.indexOf(Math.max(...m)),
      n = Math.min(EV_TRAN, EV_MAX - o.ev[i], EV_TONG - o.ev.reduce((a, b) => a + b));
    if (n <= 0) return -1;
    const cu = toiDa(o);
    o.ev[i] += n;
    if (o.hp > 0) o.hp += toiDa(o) - cu;
    return i;
  }
  const phanTram = (o) => Math.round((o.iv.reduce((a, b) => a + b) / (IV_MAX * 4)) * 100);
  // Dữ liệu lạ (bạn gửi qua mạng, bản lưu cũ): sai thì trả null, thiếu thì bù.
  function chuan(o) {
    if (!o || typeof o !== "object" || typeof o.l !== "string" || !Object.hasOwn(LOAI, o.l)) return null;
    const c = Math.max(1, Math.min(100, Math.floor(Number(o.c)) || 1)),
      hoc = hocDuoc(o.l),
      ch = [...new Set(Array.isArray(o.ch) ? o.ch.filter((x) => hoc.includes(x)) : [])].slice(0, 4),
      m = moi(o.l, c, ch.length ? ch : undefined, Number.isFinite(o.s) ? ((Math.floor(o.s) % 360) + 360) % 360 : undefined);
    const nguyen = (x, a, b, md) => (Number.isFinite(x) ? Math.max(a, Math.min(b, Math.floor(x))) : md);
    let conEv = EV_TONG;
    m.iv = m.iv.map((md, i) => nguyen(o.iv?.[i], 1, IV_MAX, md));
    m.ev = m.ev.map((_, i) => {
      const n = Math.min(conEv, nguyen(o.ev?.[i], 0, EV_MAX, 0));
      conEv -= n;
      return n;
    });
    if (typeof o.tn === "string" && Object.hasOwn(NET, o.tn)) m.tn = o.tn;
    if (dacCua(o.l).includes(o.dt)) m.dt = o.dt;
    m.hp = toiDa(m);
    if (Number.isFinite(o.hp)) m.hp = Math.max(0, Math.min(m.hp, Math.floor(o.hp)));
    if (Number.isFinite(o.xp)) m.xp = Math.max(canXp(c), Math.min(canXp(c + 1) - 1, Math.floor(o.xp)));
    if (Object.hasOwn(TT, o.tt)) m.tt = o.tt;
    if (Object.hasOwn(VAT, o.g)) m.g = o.g;
    if (o.la) m.la = 1; // con do bạn đổi hoặc tặng
    return m;
  }

  // ---------- Trận đấu ----------
  const NGOC = { go: ["Ngọc Thường", 1], bac: ["Ngọc Bạc", 2], vang: ["Ngọc Vàng", 4], than: ["Ngọc Thần", 9999] };
  // hai bên: mảng linh thú. kieu: hoang (bắt được, chạy được), nguoi (đấu người huấn luyện), pvp
  // troi: thời tiết có sẵn ở nơi đấu, ở lại suốt trận; chiêu gọi thời tiết khác chỉ che nó đi ít lượt.
  function taoTran(a, b, kieu = "hoang", troi = "") {
    const ben = [a, b].map((doi) => ({
      i: Math.max(
        0,
        doi.findIndex((x) => x.hp > 0),
      ),
      doi: doi.map((x) => ({
        ...x,
        max: Math.floor(toiDa(x) * (x.to || 1)),
        b: { cong: 0, thu: 0, toc: 0 },
        nghi: {},
        ngu: x.tt === "ngu" ? 2 : 0,
      })),
    }));
    return { ben, kieu, troi, goc: troi, conTroi: 0, luot: 0, thang: null, bat: null, chay: 0, thay: [false, false], vao: [true, true] }; // vao: vừa ra sân, đặc tính lúc vào chưa phát
  }
  const dang = (st, b) => st.ben[b].doi[st.ben[b].i],
    bac = (n) => (n >= 0 ? (2 + n) / 2 : 2 / (2 - n));
  const so = (c, k) =>
    cs(c, k) *
    bac(c.b[k]) *
    (k === "toc" ? (c.tt === "te" ? 0.5 : 1) * (c.g === "giay" ? 1.25 : 1) : 1) *
    (k === "cong" ? c.kim || 1 : 1) * // bản Ánh Kim của vật đang giữ
    (k === "cong" && c.tt ? (c.dt === "ganli" ? 1.5 : c.tt === "bong" ? 0.7 : 1) : 1);
  const HUT = { hutnuoc: "nuoc", hutdien: "dien" },
    chan = (dich, he) => (dich.dt === "bay" ? "dat" : HUT[dich.dt]) === he; // đặc tính làm chiêu hệ này không ăn thua
  function matMau(ta, dich, ch, rn = null, troi = "") {
    // rn null: tính trung bình cho máy cân nhắc
    const m = C(ch);
    if (!m.luc) return { mat: 0, k: 1, chi: false };
    if (chan(dich, m.he)) return { mat: 0, k: 0, chi: false };
    const k = heSo(m.he, L(dich.l).he),
      cung = L(ta.l).he.includes(m.he),
      dac =
        (ta.dt === "kythuat" && m.luc <= 60 ? 1.5 : 1) *
        (ta.dt === "don" && cung && ta.hp * 3 < ta.max ? 1.5 : 1) *
        (dich.dt === "daday" && (m.he === "lua" || m.he === "bang") ? 0.5 : 1),
      tr = TROI[troi],
      gio = !tr ? 1 : (m.he === tr.manh ? 1.4 : m.he === tr.yeu ? 0.6 : 1) / (tr.thu && L(dich.l).he.includes(tr.thu) ? 1.3 : 1),
      chi = !!rn && rn() < (ta.g === "kinh" ? 1 / 3 : 1 / 16),
      giu = ({ dai: 1.15, lieu: 1.35, lang: k > 1 ? 1.4 : 1 }[ta.g] || 1) * (dich.g === "giap" ? 0.85 : 1),
      g = (((2 * ta.c) / 5 + 2) * m.luc * (so(ta, "cong") / so(dich, "thu"))) / 50 + 2;
    return {
      mat: Math.max(
        1,
        Math.floor(
          g * (cung ? (ta.dt === "thichnghi" ? 2 : 1.5) : 1) * dac * k * gio * giu * (chi ? 1.5 : 1) * (rn ? 0.86 + rn() * 0.14 : 0.93),
        ),
      ),
      k,
      chi,
    };
  }
  const dungDuoc = (c, i) => !!c.ch[i] && !(c.nghi[c.ch[i]] > 0);
  const mien = (c, tt) =>
    !!c.to || c.g === "chuong" || L(c.l).he.includes({ bong: "lua", doc: "doc", te: "dien", dong: "bang", ngu: "" }[tt]); // không dính trạng thái này
  // Chọn nhanh, chỉ xét lượt này: kho 0..1, càng cao càng chọn chuẩn.
  function chonNhanh(st, b, kho, rn) {
    const ta = dang(st, b),
      dich = dang(st, 1 - b),
      ds = ta.ch.map((c, i) => i).filter((i) => dungDuoc(ta, i));
    if (!ds.length) return { k: "chieu", i: -1 };
    if (kho > 0.6 && rn() < 0.3) {
      const nguy = Math.max(...dich.ch.map((c) => matMau(dich, ta, c, null, st.troi).mat)) > ta.hp * 0.8,
        tot = st.ben[b].doi.findIndex(
          (x, i) =>
            i !== st.ben[b].i &&
            x.hp > x.max * 0.4 &&
            Math.max(...L(dich.l).he.map((h) => heSo(h, L(x.l).he))) < 1 &&
            Math.max(...x.ch.map((c) => matMau(x, dich, c).k)) > 1,
        );
      if (nguy && tot >= 0) return { k: "doi", i: tot };
    }
    const diem = (i) => {
      const m = C(ta.ch[i]),
        s = matMau(ta, dich, m.id, null, st.troi);
      let d = (Math.min(s.mat, dich.hp) / dich.max) * 100 * ((TROI[st.troi]?.chac === m.he ? 100 : m.trung) / 100);
      if (s.mat >= dich.hp && m.luc) d += 40 + (m.hq.uu ? 20 : 0);
      if (!m.luc) {
        if (m.hq.tt) d = dich.tt || mien(dich, m.hq.tt[0]) ? 0 : 34;
        if (m.hq.hoi) d = ta.hp < ta.max * 0.45 ? 60 * 0.5 ** (ta.lanHoi ?? 0) : 0;
        if (m.hq.ta) d = Math.max(d, m.hq.ta.every(([k]) => ta.b[k] < 2) && ta.hp > ta.max * 0.6 ? 30 : 0);
        if (m.hq.troi) {
          const t = TROI[m.hq.troi];
          d = st.troi !== m.hq.troi && (t.thu ? L(ta.l).he.includes(t.thu) : ta.ch.some((c) => C(c).luc && C(c).he === t.manh)) ? 24 : 0;
        }
        if (m.hq.dich) d = Math.max(d, m.hq.dich.every(([k]) => dich.b[k] > -2) ? 18 : 0);
      }
      return d * (1 - (1 - kho) * rn());
    };
    return { k: "chieu", i: ds.map((i) => [diem(i), i]).sort((x, y) => y[0] - x[0])[0][1] };
  }
  // Máy chọn nước. Trên 0,6 thì đánh thử từng lệnh (chiêu, đổi con) vài lượt trên bản sao rồi lấy lệnh lời nhất.
  // Lệnh của đối thủ trong lúc thử là đoán bằng chonNhanh, không nhìn lệnh thật.
  const LAN_THU = 12,
    LUOT_THU = 8;
  function mayChon(st, b, kho, rn) {
    if (kho <= 0.6 || rn() > (kho - 0.6) / 0.4) return chonNhanh(st, b, kho, rn); // khó dần: 0,8 thì một nửa số lượt, 1 thì lượt nào cũng thử
    const { doi, i: dangDanh } = st.ben[b],
      ds = [
        ...doi[dangDanh].ch
          .map((_, i) => i)
          .filter((i) => dungDuoc(doi[dangDanh], i))
          .map((i) => ({ k: "chieu", i })),
        ...doi
          .map((_, i) => i)
          .filter((i) => i !== dangDanh && doi[i].hp > 0)
          .map((i) => ({ k: "doi", i })),
      ];
    if (ds.length < 2) return chonNhanh(st, b, kho, rn);
    const suc = (s, p) => s.ben[p].doi.reduce((t, c) => t + (c.hp > 0 ? 0.35 + c.hp / c.max : 0), 0) / s.ben[p].doi.length,
      diem = ds.map(() => 0),
      goc = JSON.stringify(st);
    for (let v = 0; v < LAN_THU; v++) {
      const hat = 1 + Math.floor(rn() * 2147483645);
      ds.forEach((l, k) => {
        const s = JSON.parse(goc);
        let h = hat; // mọi lệnh gặp cùng một dãy may rủi để so công bằng
        const r = () => (h = (h * 48271) % 2147483647) / 2147483647;
        for (let n = 0; n < LUOT_THU && s.thang === null; n++) {
          const ta = n ? chonNhanh(s, b, 1, r) : l,
            dich = chonNhanh(s, 1 - b, 0.9, r);
          b ? luot(s, dich, ta, r) : luot(s, ta, dich, r);
          for (const p of [0, 1]) if (s.thay[p] && s.thang === null) thay(s, p, mayThay(s, p));
        }
        diem[k] += suc(s, b) - suc(s, 1 - b);
      });
    }
    return ds[diem.indexOf(Math.max(...diem))];
  }
  // Chạy một lượt: hai lệnh cùng lúc. Trả danh sách sự kiện để vẽ, đồng thời sửa st.
  // Lệnh: {k: chieu, i} {k: doi, i} {k: bong, l} {k: thuoc, i} {k: chay}
  // Lệnh sai (bạn gửi qua mạng, chọn con đã gục) thì coi như ra chiêu.
  function hopLe(st, b, l) {
    const x = st.ben[b];
    if (
      l?.k === "doi"
        ? l.i !== x.i && x.doi[l.i]?.hp > 0
        : l?.k === "bong"
          ? st.kieu === "hoang" && Object.hasOwn(NGOC, l.l)
          : (l?.k === "thuoc" || l?.k === "chay") && st.kieu !== "pvp" && st.kieu !== "khonglo"
    )
      return l;
    return { k: "chieu", i: l?.k === "chieu" ? l.i : 0 };
  }
  function luot(st, l0, l1, rn = Math.random) {
    const sk = [],
      ghi = (o) => sk.push(o);
    st.luot++;
    const lenh = [hopLe(st, 0, l0), hopLe(st, 1, l1)],
      tre = [0, 1].map((b) => {
        const c = dang(st, b),
          l = lenh[b];
        return l.k !== "chieu" ? 100 : C(c.ch[l.i] || "huc").hq.uu ? 10 : 0;
      }),
      t = [0, 1].map((b) => so(dang(st, b), "toc"));
    const thu =
      tre[0] !== tre[1]
        ? tre[0] > tre[1]
          ? [0, 1]
          : [1, 0]
        : t[0] !== t[1]
          ? t[0] > t[1]
            ? [0, 1]
            : [1, 0]
          : rn() < 0.5
            ? [0, 1]
            : [1, 0];
    const dau = (b, mat, them = {}) => {
      const c = dang(st, b);
      mat = Math.min(c.hp, mat);
      const dung = (g) => {
          c.dung = 1;
          ghi({ k: "vat", b, g });
        },
        du = mat >= c.hp && c.hp === c.max && !c.to,
        khoe = du && c.dt === "khoe" && !c.daKhoe,
        chiu = !khoe && du && c.g === "khan" && !c.dung;
      if (chiu || khoe) mat = c.hp - 1;
      c.hp -= mat;
      ghi({ k: "mat", b, mat, hp: c.hp, ...them });
      if (khoe) {
        c.daKhoe = 1;
        ghi({ k: "dac", b, d: "khoe" });
      }
      if (chiu) dung("khan");
      if (c.hp <= 0) {
        c.tt = null;
        ghi({ k: "nga", b });
      } else if (c.g === "mong" && !c.dung && c.hp < c.max / 2) {
        dung("mong");
        c.hp += Math.floor(c.max * 0.3);
        ghi({ k: "hoi", b, hp: c.hp });
      }
    };
    const doiBac = (b, ds) => {
      for (const [k, n, p] of ds) {
        const c = dang(st, b);
        if (c.hp <= 0 || rn() * 100 >= p) continue;
        const cu = c.b[k];
        c.b[k] = Math.max(-4, Math.min(4, cu + n));
        ghi({ k: "bac", b, cs: k, n: c.b[k] - cu });
      }
    };
    // Đặc tính phát lúc vừa ra sân
    const vaoSan = (b) => {
      st.vao[b] = false;
      const c = dang(st, b),
        d = dang(st, 1 - b);
      if (c.dt !== "uy" || c.hp <= 0 || d.hp <= 0 || d.to) return;
      ghi({ k: "dac", b, d: "uy" });
      doiBac(1 - b, [["cong", -1, 100]]);
    };
    for (const b of thu) if (st.vao[b]) vaoSan(b);
    for (const b of thu) {
      const ta = dang(st, b),
        l = lenh[b];
      if (st.thang !== null || st.bat || ta.hp <= 0) continue;
      if (l.k === "doi") {
        st.ben[b].i = l.i;
        dang(st, b).b = { cong: 0, thu: 0, toc: 0 };
        ghi({ k: "doi", b, i: l.i });
        vaoSan(b);
        continue;
      }
      if (l.k === "thuoc") {
        const c = st.ben[b].doi[l.i ?? st.ben[b].i];
        if (c) {
          c.hp = c.max;
          c.tt = null;
          c.ngu = 0;
          ghi({ k: "thuoc", b, i: l.i ?? st.ben[b].i, hp: c.hp });
        }
        continue;
      }
      if (l.k === "chay") {
        const duoc = st.kieu === "hoang";
        if (duoc) st.thang = -1;
        ghi({ k: "chay", b, duoc });
        continue;
      }
      if (l.k === "bong") {
        const d = dang(st, 1 - b),
          a = ((3 * d.max - 2 * d.hp) / (3 * d.max)) * L(d.l).de * NGOC[l.l][1] * (d.tt === "ngu" || d.tt === "dong" ? 2 : d.tt ? 1.5 : 1),
          p = Math.min(1, a / 255) ** 0.25;
        let lac = 0;
        while (lac < 3 && rn() < p) lac++;
        const duoc = lac === 3 && rn() < p;
        if (duoc) {
          st.bat = d;
          st.thang = b;
        }
        ghi({ k: "bong", b, l: l.l, lac, duoc });
        continue;
      }
      if (ta.tt === "ngu") {
        if (ta.ngu-- > 0) {
          ghi({ k: "ket", b, tt: "ngu" });
          continue;
        }
        ta.tt = null;
        ghi({ k: "khoi", b, tt: "ngu" });
      }
      if (ta.tt === "dong") {
        if (rn() < 0.7) {
          ghi({ k: "ket", b, tt: "dong" });
          continue;
        }
        ta.tt = null;
        ghi({ k: "khoi", b, tt: "dong" });
      }
      if (ta.tt === "te" && rn() < 0.25) {
        ghi({ k: "ket", b, tt: "te" });
        continue;
      }
      const id = dungDuoc(ta, l.i) ? ta.ch[l.i] : "huc",
        m = C(id),
        d = 1 - b,
        dich = dang(st, d);
      ghi({ k: "chieu", b, ch: id });
      if (m.hq.nghi) ta.nghi[id] = 3;
      if (rn() * 100 >= m.trung && TROI[st.troi]?.chac !== m.he) {
        ghi({ k: "truot", b });
        continue;
      }
      if (m.luc && chan(dich, m.he)) {
        ghi({ k: "dac", b: d, d: dich.dt });
        if (HUT[dich.dt] && dich.hp < dich.max) {
          dich.hp = Math.min(dich.max, dich.hp + Math.floor(dich.max / 4));
          ghi({ k: "hoi", b: d, hp: dich.hp });
        }
        continue;
      }
      if (m.luc) {
        const [a, z] = m.hq.nhieu || [1, 1],
          n = a + Math.floor(rn() * (z - a + 1));
        let tong = 0;
        for (let j = 0; j < n && dich.hp > 0; j++) {
          const s = matMau(ta, dich, id, rn, st.troi);
          tong += Math.min(dich.hp, s.mat);
          dau(d, s.mat, { heSo: s.k, chi: s.chi, he: m.he, lan: j });
        }
        const hut = (m.hq.hut || 0) + (ta.g === "nanh" ? 0.2 : 0);
        if (hut && ta.hp > 0) {
          ta.hp = Math.min(ta.max, ta.hp + Math.max(1, Math.floor(tong * hut)));
          ghi({ k: "hoi", b, hp: ta.hp });
        }
        const lay = { tinhdien: "te", thanlua: "bong", dadoc: "doc" }[dich.dt];
        if (lay && ta.hp > 0 && !ta.tt && !mien(ta, lay) && rn() < 0.25) {
          ta.tt = lay;
          ghi({ k: "dac", b: d, d: dich.dt });
          ghi({ k: "tt", b, tt: lay });
        }
        if (dich.g === "gai") dau(b, Math.max(1, Math.floor((ta.max / (ta.to || 1)) * 0.1)), { vat: "gai" });
        if (ta.g === "lieu" && ta.hp > 0) dau(b, Math.max(1, Math.floor(ta.max * 0.07)), { vat: "lieu" });
      }
      if (m.hq.hoi) {
        ta.hp = Math.min(ta.max, ta.hp + Math.floor(ta.max * m.hq.hoi * 0.55 ** (ta.lanHoi = (ta.lanHoi ?? -1) + 1))); // mỗi lần hồi sau yếu hơn, để trận nào cũng có hồi kết
        ghi({ k: "hoi", b, hp: ta.hp });
      }
      if (m.hq.troi) {
        if (st.troi === m.hq.troi) ghi({ k: "vohieu", b });
        else {
          st.troi = m.hq.troi;
          st.conTroi = st.troi === st.goc ? 0 : LUOT_TROI;
          ghi({ k: "troi", t: st.troi });
        }
      }
      if (m.hq.ta) doiBac(b, m.hq.ta);
      if (m.hq.dich) doiBac(d, m.hq.dich);
      if (m.hq.tt && dich.hp > 0) {
        const [tt, p] = m.hq.tt;
        if (rn() * 100 < p) {
          if (!dich.tt && !mien(dich, tt)) {
            dich.tt = tt;
            if (tt === "ngu") dich.ngu = 1 + Math.floor(rn() * 3);
            ghi({ k: "tt", b: d, tt });
          } else if (!m.luc) ghi({ k: "vohieu", b: d });
        }
      }
    }
    if (st.thang === null) {
      const da = TROI[st.troi]?.dau;
      for (const b of thu) {
        const c = dang(st, b);
        for (const k in c.nghi) c.nghi[k]--;
        if (da && c.hp > 0 && !c.to && !L(c.l).he.includes(da)) dau(b, Math.max(1, Math.floor(c.max / 16)), { troi: st.troi });
        if (c.hp > 0 && (c.tt === "bong" || c.tt === "doc"))
          dau(b, Math.max(1, Math.floor(c.max / (c.tt === "doc" ? 10 : 14))), { tt: c.tt });
        if (c.dt === "lotxac" && c.hp > 0 && c.tt && rn() < 0.33) {
          ghi({ k: "dac", b, d: "lotxac" });
          ghi({ k: "khoi", b, tt: c.tt });
          c.tt = null;
          c.ngu = 0;
        }
        if (c.dt === "nhanh" && c.hp > 0 && c.b.toc < 4) {
          ghi({ k: "dac", b, d: "nhanh" });
          doiBac(b, [["toc", 1, 100]]);
        }
        if (c.g === "com" && c.hp > 0 && c.hp < c.max) {
          c.hp = Math.min(c.max, c.hp + Math.max(1, Math.floor(c.max * 0.06)));
          ghi({ k: "hoi", b, hp: c.hp });
        }
      }
      if (st.conTroi && !--st.conTroi) {
        st.troi = st.goc;
        ghi({ k: "troi", t: st.goc });
      }
    }
    for (const b of [0, 1]) {
      const c = dang(st, b);
      if (c.to && !c.gian && c.hp > 0 && c.hp < c.max / 2) {
        c.gian = 1;
        ghi({ k: "gian", b });
        doiBac(b, [["cong", 1, 100]]);
      }
    }
    if (st.thang === null)
      for (const b of [0, 1]) {
        if (st.ben[b].doi.every((c) => c.hp <= 0)) st.thang = 1 - b;
        else st.thay[b] = dang(st, b).hp <= 0;
      }
    return sk;
  }
  const thay = (st, b, i) => {
    if (!st.thay[b] || !(st.ben[b].doi[i]?.hp > 0)) return null;
    st.ben[b].i = i;
    st.thay[b] = false;
    st.vao[b] = true;
    return { k: "doi", b, i };
  };
  const mayThay = (st, b) => {
    const d = dang(st, 1 - b);
    return st.ben[b].doi
      .map((c, i) => [c.hp > 0 ? Math.max(...c.ch.map((x) => matMau(c, d, x, null, st.troi).mat)) : -1, i])
      .sort((x, y) => y[0] - x[0])[0][1];
  };
  // ---------- Giải Thuê Thú ----------
  // Chỉ lấy loài đã tiến hoá hết và có tổng chỉ số ngang nhau, để thuê con nào cũng đánh được.
  const CAP_THUE = 50,
    IV31 = [IV_MAX, IV_MAX, IV_MAX, IV_MAX],
    THUE = DS.filter((l) => {
      const t = L(l).mauCs.reduce((a, b) => a + b);
      return !L(l).tien && t >= 300 && t <= 400;
    }),
    rutThue = (rn, n) => {
      const kho = [...THUE];
      return Array.from({ length: n }, () => sinh(moi(kho.splice(Math.floor(rn() * kho.length), 1)[0], CAP_THUE), rn));
    };
  const deThue = (rn) => rutThue(rn, 6);
  // Đối thủ trận t (1..7): càng về sau máy càng khôn, linh thú cao cấp hơn, mang vật giữ.
  function doiThue(rn, t) {
    const doi = rutThue(rn, 3),
      vat = Object.keys(VAT);
    doi.forEach((o, i) => {
      o.c = CAP_THUE - 7 + t;
      if (t > 3 + i) o.g = vat[Math.floor(rn() * vat.length)];
      o.hp = toiDa(o);
    });
    return {
      doi,
      ten: ["Bé Tí", "Chị Bán Cá", "Bác Lái Đò", "Thầy Đồ Gàn", "Nữ Võ Sư", "Ông Trùm Chợ", "Chủ Giải"][t - 1],
      kho: 0.35 + t * 0.06,
      troi: ["", "", ...Object.keys(TROI)][Math.floor(rn() * 6)],
    };
  }
  // ---------- Linh thú khổng lồ ----------
  // Trùm của ngày: máu gấp khoảng TO lần cho mỗi người đánh, miễn trạng thái, dưới nửa máu thì nổi giận. Chiêu không hút, không hồi, nên máu chỉ giảm:
  // mỗi máy tự tính trận của mình rồi báo sát thương cho nhau (gop), cộng theo thứ tự nào cũng ra cùng một số.
  const CAP_KL = 50,
    TO = 7;
  function khongLo(l, nguoi = 1) {
    const ds = hocDuoc(l)
        .map(C)
        .filter((c) => c.luc && c.luc <= 90 && !c.hq.hut && !c.hq.hoi),
      ch = [];
    for (const h of [...L(l).he, PHU[L(l).he[0]], "thuong", L(l).he[0], "thuong"]) {
      const c = ds.filter((c) => c.he === h && !ch.includes(c.id)).sort((a, b) => b.luc - a.luc)[0];
      if (c && ch.length < 4) ch.push(c.id);
    }
    const o = moi(l, CAP_KL, ch),
      to = +(TO * (360 / L(l).mauCs.reduce((a, b) => a + b)) ** 2).toFixed(1) * Math.max(1, Math.min(8, nguoi)); // loài càng khoẻ thì nhân máu càng ít, để ngày nào cũng vừa sức
    return { ...o, dt: "", to, hp: Math.floor(o.hp * to) };
  }
  // Sát thương bạn cùng phòng gây ra cho con đang đứng ở bên b.
  function gop(st, b, mat) {
    const c = dang(st, b);
    mat = Math.min(c.hp, Math.max(0, Math.floor(mat) || 0));
    c.hp -= mat;
    if (c.hp <= 0 && st.thang === null) st.thang = 1 - b;
    return mat;
  }
  // Điểm kinh nghiệm khi hạ được con l cấp c
  const xpHa = (l, c, nguoi) => Math.floor(((L(l).mauCs.reduce((a, b) => a + b, 0) / 2.6) * c * (nguoi ? 1.5 : 1)) / 7);
  // Cộng điểm cho một con, trả { len: số cấp tăng, tien: loài tiến hoá được hoặc null }
  function them(o, xp) {
    const cu = o.c,
      mau = toiDa(o);
    o.xp += xp;
    while (o.c < 100 && o.xp >= canXp(o.c + 1)) {
      o.c++;
    }
    if (o.c > cu && o.hp > 0) o.hp += toiDa(o) - mau;
    const t = L(o.l).tien;
    return { len: o.c - cu, tien: o.c > cu && t && o.c >= t.cap ? t.l : null };
  }
  function tienHoa(o, l) {
    const cu = toiDa(o);
    o.l = l;
    if (!dacCua(l).includes(o.dt)) o.dt = dacCua(l)[0];
    o.hp = Math.min(toiDa(o), o.hp + Math.max(0, toiDa(o) - cu));
    const hoc = hocDuoc(l);
    o.ch = o.ch.filter((c) => hoc.includes(c));
    for (const c of chieuGoc(l, o.c)) if (o.ch.length < 4 && !o.ch.includes(c)) o.ch.push(c);
  }
  const api = {
    HE,
    KHAC,
    heSo,
    CHIEU,
    VAT,
    TT,
    CS,
    NET,
    DAC,
    IV_MAX,
    EV_MAX,
    EV_TONG,
    dacCua,
    sinh,
    luyenKy,
    ren,
    phanTram,
    LOAI,
    DS,
    L,
    C,
    NGOC,
    hocDuoc,
    chieuGoc,
    canXp,
    toiDa,
    cs,
    moi,
    chuan,
    taoTran,
    dang,
    matMau,
    dungDuoc,
    mayChon,
    chonNhanh,
    luot,
    thay,
    mayThay,
    xpHa,
    them,
    tienHoa,
    TROI,
    LUOT_TROI,
    IV31,
    THUE,
    deThue,
    doiThue,
    CAP_KL,
    khongLo,
    gop,
  };
  if (typeof module === "object") module.exports = api;
  else root.LT = api;
})(globalThis);
