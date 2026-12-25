// Di Tích Rồng: luật chơi. Không vẽ gì, chạy được trong Node.
// v là cả bản lưu: rồng, trứng trong lò, ngọc, đồ bày, tiến độ. Giờ tính bằng giây, truyền vào qua t.
((goc) => {
  const D = goc.DRD || require("./du-lieu/tat-ca.js"),
    co = Object.hasOwn,
    kep = (x, a, b) => Math.max(a, Math.min(b, x)),
    LOAI = Object.keys(D.LOAI),
    CAP_MAX = 60,
    TOI_DA = 90, // số rồng
    MOI_DAO = 8,
    SAO_MAX = 5,
    TRUNG_SINH_MAX = 5,
    DAY_VANG = 1800; // giây để một con đầy túi vàng
  // Số ngẫu nhiên có hạt: hai máy cùng hạt thì trận đấu giống hệt nhau.
  const gieo = (h) => () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const chon = (ds, r = Math.random) => ds[Math.floor(r() * ds.length)];

  // ---------- Rồng ----------
  const canKn = (cap) => Math.round(30 + cap * 14 + cap * cap * 0.9);
  function taoRong(v, loai, t, them = {}) {
    const r = {
      id: v.so++,
      loai,
      ten: "",
      cap: 1,
      kn: 0,
      sao: 1,
      doan: 0,
      ts: 0,
      no: 70,
      noT: t,
      thuT: t,
      ngoc: [null, null, null],
      sach: null,
      mac: macTrong(),
      met: 0,
      dao: daoTrong(v),
      ...them,
    };
    v.rong.push(r);
    v.bst[loai] = 1;
    return r;
  }
  const demDao = (v, d) => v.rong.filter((r) => r.dao === d).length,
    daoTrong = (v) => Object.keys(D.DAO).find((d) => demDao(v, d) < MOI_DAO) || "";
  const tenCua = (r) => r.ten || D.LOAI[r.loai].ten;
  const doNo = (r, t) => kep(r.no - Math.max(0, t - r.noT) / 72, 0, 100); // no 100 thì hai tiếng mới đói hẳn
  function themKn(r, n) {
    let len = 0;
    r.kn += Math.round(n);
    while (r.cap < CAP_MAX && r.kn >= canKn(r.cap)) {
      r.kn -= canKn(r.cap++);
      len++;
    }
    if (r.cap >= CAP_MAX) r.kn = 0;
    return len;
  }
  // Trang bị: ba chỗ theo thứ tự D.CHO_MAC, mỗi chỗ [bộ hoặc null, cấp cường hoá]. Cấp gắn với chỗ mặc, đổi món không mất.
  const macTrong = () => D.CHO_MAC.map(() => [null, 0]),
    boCua = (r) => (r.mac?.[0]?.[0] && r.mac.every((x) => x[0] === r.mac[0][0]) ? r.mac[0][0] : null), // mặc đủ bộ nào
    giaCuong = (r, i) => 250 * (r.mac[i][1] + 1);
  function mac(r, i, k) {
    r.mac[i][0] = k;
  }
  function cuongHoa(v, r, i) {
    const x = r.mac[i];
    if (!x[0]) return "Mặc một món vào chỗ này trước đã.";
    if (x[1] >= D.CUONG_MAX) return "Đã cường hoá tối đa.";
    if (v.vang < giaCuong(r, i)) return `Cần ${giaCuong(r, i)} vàng.`;
    v.vang -= giaCuong(r, i);
    x[1]++;
    return null;
  }
  // Chỉ số lúc vào trận: máu, sức đánh, nhanh, hút máu, né, chí mạng (ba cái sau là phần trăm).
  // phuc: phần cộng thêm của cả đội (cộng hưởng tộc, cổ vật trong hầm).
  function chiSo(r, phuc = {}) {
    const L = D.LOAI[r.loai],
      k = (1 + (r.cap - 1) * 0.09) * D.DOAN[r.doan].he * (1 + (r.sao - 1) * 0.16) * (1 + r.ts * 0.2) * (r.tuong ? 1.15 : 1),
      c = { mau: 0, danh: 0, hut: 0, ne: 3, chi: 8 };
    for (const n of r.ngoc) if (n) c[n[0]] += D.NGOC[n[0]].v * n[1];
    for (const [k, cap] of r.mac || []) if (k) for (const s in D.BO[k].cs) c[s] += D.BO[k].cs[s] * (1 + cap / 10);
    if (boCua(r) === "da") c.mau += 8;
    for (const s in c) c[s] += phuc[s] || 0;
    return {
      mau: Math.round(L.cs[0] * 2.4 * k * (1 + c.mau / 100)),
      danh: Math.round(L.cs[1] * k * (1 + c.danh / 100)),
      nhanh: L.cs[2],
      hut: c.hut,
      ne: Math.min(45, c.ne),
      chi: Math.min(80, c.chi),
    };
  }
  // Cộng hưởng tộc của một đội. Quái (quai: 1) không có, để ải không khó lên.
  function congHuong(doi) {
    const ta = doi.slice(0, 5),
      n = {},
      phuc = {},
      ds = [],
      cong = (o, he) => {
        for (const s in o) phuc[s] = (phuc[s] || 0) + o[s] * he;
      };
    if (ta.some((x) => x.quai)) return { phuc, ds };
    for (const x of ta) n[D.LOAI[x.loai].toc] = (n[D.LOAI[x.loai].toc] || 0) + 1;
    for (const k in n)
      if (n[k] > 1) {
        cong(D.HUONG[k], n[k] > 2 ? 2 : 1);
        ds.push([k, n[k]]);
      }
    if (Object.keys(n).length === 5) {
      cong(D.NGU_TOC, 1);
      ds.push(["ngu", 5]);
    }
    return { phuc, ds };
  }
  const lucChien = (r) => {
    const c = chiSo(r);
    return Math.round(c.mau / 2.4 + c.danh * 3 * (1 + (c.chi + c.ne + c.hut) / 200));
  };
  const rongCua = (v, id) => v.rong.find((r) => r.id === id);

  // ---------- Chăm nuôi ----------
  function choAn(v, r, mon, t) {
    const no = doNo(r, t);
    if (no > 95) return { loi: "Rồng no rồi, lát nữa cho ăn tiếp." };
    const thich = D.AN[mon].thich === D.LOAI[r.loai].toc;
    r.no = kep(no + (thich ? 45 : 30), 0, 100);
    r.noT = t;
    dem(v, "an");
    themDiem(v, 4);
    return { thich, len: themKn(r, (thich ? 60 : 40) + r.cap * 6) };
  }
  // Vàng rồng nhả ra theo thời gian. Đói thì nhả chậm một nửa.
  const vangCua = (r, t, he = 1) =>
      Math.floor(
        kep((t - r.thuT) / DAY_VANG, 0, 1) * (60 + r.cap * 12) * (1 + D.LOAI[r.loai].bac * 0.25) * (doNo(r, t) < 15 ? 0.5 : 1) * he,
      ),
    // Đảo đẹp thì rồng vui: mỗi món đang bày làm rồng trên đảo ấy nhả thêm 3% vàng.
    heDep = (v, dao) => 1 + Object.keys(v.bay[dao] || {}).length * 0.03;
  function thu(v, r, t) {
    const n = vangCua(r, t, heDep(v, r.dao));
    if (n < 5) return 0;
    r.thuT = t;
    v.vang += n;
    dem(v, "thu");
    themDiem(v, 3);
    return n;
  }
  const giaDaoTao = (r) => 40 + r.cap * 25;
  function daoTao(v, r) {
    if (r.cap >= CAP_MAX) return { loi: "Đã đạt cấp cao nhất." };
    if (v.vang < giaDaoTao(r)) return { loi: "Chưa đủ vàng. Chạm vào rồng để thu vàng, hoặc đi viễn chinh." };
    v.vang -= giaDaoTao(r);
    themDiem(v, 5);
    return { len: themKn(r, canKn(r.cap)) };
  }
  function tienHoa(r) {
    const m = D.DOAN[r.doan + 1];
    if (!m) return "Đã ở dạng cuối.";
    if (r.cap < m.cap) return `Cần cấp ${m.cap} để thành ${m.ten}.`;
    r.doan++;
    return null;
  }
  const giaSao = (r) => 300 * r.sao * r.sao;
  function nangSao(v, r) {
    if (r.sao >= SAO_MAX) return "Đã đủ năm sao.";
    if (v.vang < giaSao(r)) return `Cần ${giaSao(r)} vàng.`;
    v.vang -= giaSao(r);
    r.sao++;
    return null;
  }
  // Trùng sinh: về cấp 1, dạng con, nhưng mạnh thêm 20% mãi mãi.
  function trungSinh(r) {
    if (r.ts >= TRUNG_SINH_MAX) return "Đã trùng sinh đủ năm lần.";
    if (r.cap < 40) return "Cần cấp 40 để trùng sinh.";
    Object.assign(r, { ts: r.ts + 1, cap: 1, kn: 0, doan: 0 });
    return null;
  }
  function phongTuong(v, r) {
    for (const x of v.rong) x.tuong = x === r && !r.tuong ? 1 : 0;
  }
  function tha(v, r) {
    if (v.rong.length <= 1) return "Phải giữ lại ít nhất một rồng.";
    for (const i of [0, 1, 2]) thaoNgoc(v, r, i);
    v.rong = v.rong.filter((x) => x !== r);
    v.doi = v.doi.filter((id) => id !== r.id);
    if (v.thuyen) v.thuyen.ds = v.thuyen.ds.filter((id) => id !== r.id);
    if (v.ham) v.ham.doi = v.ham.doi.filter((x) => x.id !== r.id);
    return null;
  }

  // ---------- Ngọc ----------
  const maNgoc = (k, c) => k + c,
    themNgoc = (v, k, c, n = 1) => (v.ngoc[maNgoc(k, c)] = (v.ngoc[maNgoc(k, c)] || 0) + n);
  function thaoNgoc(v, r, i) {
    if (!r.ngoc[i]) return;
    themNgoc(v, ...r.ngoc[i]);
    r.ngoc[i] = null;
  }
  function kham(v, r, i, k, c) {
    if (!(v.ngoc[maNgoc(k, c)] > 0)) return "Trong túi không còn viên này.";
    thaoNgoc(v, r, i);
    if (!--v.ngoc[maNgoc(k, c)]) delete v.ngoc[maNgoc(k, c)];
    r.ngoc[i] = [k, c];
    return null;
  }
  function ghepNgoc(v, k, c) {
    if (c >= 5) return "Ngọc đã ở cấp cao nhất.";
    if (!(v.ngoc[maNgoc(k, c)] >= 3)) return "Cần ba viên giống nhau.";
    if (!(v.ngoc[maNgoc(k, c)] -= 3)) delete v.ngoc[maNgoc(k, c)];
    themNgoc(v, k, c + 1);
    return null;
  }

  // ---------- Trứng, lò ấp, lai tạo ----------
  const SO_LO = 4;
  const gioAp = (loai) => [0, 20, 45, 90, 150, 240][D.LOAI[loai].bac];
  function datTrung(v, loai, t, sao = 1) {
    if (v.lo.length >= SO_LO) return "Lò ấp đã đầy, gõ nở bớt trứng đi đã.";
    v.lo.push({ loai, sao, xong: t + gioAp(loai), go: 0 });
    return null;
  }
  // Trứng chín thì gõ năm cái là nở. Trả về rồng mới, hoặc null nếu vỏ mới nứt.
  function go(v, i, t) {
    const o = v.lo[i];
    if (!o || t < o.xong) return { loi: "Trứng chưa chín." };
    if (o.go >= 4 && v.rong.length >= TOI_DA) return { loi: `Đã đủ ${TOI_DA} rồng. Thả bớt một con rồi gõ tiếp.` };
    if (++o.go < 5) return { nut: o.go };
    v.lo.splice(i, 1);
    dem(v, "no");
    themDiem(v, 30);
    return { rong: taoRong(v, o.loai, t, { sao: o.sao, moi: 1 }) };
  }
  function apNhanh(v, i, t) {
    const o = v.lo[i],
      gia = Math.max(1, Math.ceil((o.xong - t) / 30));
    if (o.xong <= t) return null;
    if (v.kim < gia) return `Cần ${gia} kim cương.`;
    v.kim -= gia;
    o.xong = t;
    return null;
  }
  const doiToc = (a, b) => [D.LOAI[a.loai].toc, D.LOAI[b.loai].toc].sort().join("+");
  // Các loài có thể ra và phần trăm của từng loài.
  function tiLeLai(a, b, ngay) {
    const met = [a, b].reduce((s, r) => s + (r.metNgay === ngay ? r.met : 0), 0),
      may = kep((a.sao + b.sao - 2) * 6 - met * 8, -30, 48),
      w = {},
      cong = (k, n) => (w[k] = (w[k] || 0) + n);
    cong(a.loai, 30);
    cong(b.loai, 30);
    for (const toc of new Set([D.LOAI[a.loai].toc, D.LOAI[b.loai].toc]))
      for (const k of LOAI)
        if (D.LOAI[k].toc === toc && D.LOAI[k].bac <= 3 && !Object.values(D.LAI).flat().includes(k)) cong(k, [0, 14, 9, 5][D.LOAI[k].bac]);
    for (const k of D.LAI[doiToc(a, b)] || []) cong(k, [0, 0, 34, 24, 14][D.LOAI[k].bac]);
    for (const k in w) w[k] *= Math.max(0.15, 1 + ((D.LOAI[k].bac - 2) * may) / 40);
    delete w.hac;
    const tong = Object.values(w).reduce((x, y) => x + y, 0);
    return Object.entries(w)
      .map(([k, x]) => [k, (x / tong) * 100])
      .sort((x, y) => y[1] - x[1]);
  }
  function loiLai(v, a, b) {
    if (!a || !b || a === b) return "Chọn hai rồng khác nhau.";
    if (a.cap < 4 || b.cap < 4) return "Cả hai rồng phải từ cấp 4.";
    if (v.lo.length >= SO_LO) return "Lò ấp đã đầy, gõ nở bớt trứng đi đã.";
    return null;
  }
  function lai(v, a, b, t, ngay, r = Math.random) {
    const loi = loiLai(v, a, b);
    if (loi) return { loi };
    const ds = tiLeLai(a, b, ngay);
    let x = r() * 100,
      loai = ds[0][0];
    for (const [k, p] of ds)
      if ((x -= p) <= 0) {
        loai = k;
        break;
      }
    const sao = kep(Math.floor((a.sao + b.sao) / 2 + (r() < 0.2 ? 1 : 0) - (r() < 0.5 ? 1 : 0)), 1, SAO_MAX);
    for (const c of [a, b]) {
      c.met = (c.metNgay === ngay ? c.met : 0) + 1;
      c.metNgay = ngay;
    }
    datTrung(v, loai, t, sao);
    dem(v, "lai");
    themDiem(v, 20);
    return { loai, sao };
  }

  // ---------- Trận đấu: tự đánh theo lượt, trả về cả trận dưới dạng danh sách việc ----------
  // Đội là danh sách rồng, tối đa năm con: hai con đầu đứng hàng trước.
  // Việc: { a: người ra đòn, b: người nhận, l: loại, n: số, ... }. Màn hình chỉ diễn lại.
  const gonRong = (r) => ({
    loai: r.loai,
    ten: tenCua(r),
    cap: r.cap,
    sao: r.sao,
    doan: r.doan,
    ts: r.ts,
    tuong: r.tuong ? 1 : 0,
    ngoc: r.ngoc,
    sach: r.sach,
    mac: r.mac,
  });
  // lenh: các lệnh của đội A, { n: có hiệu lực từ lượt nào, k: mã ở D.LENH, b: số thứ tự địch để nhắm }.
  // Lệnh ở lượt n không đổi gì trước lượt n, nên đang xem mà ra lệnh thì tính lại cả trận, phần đã xem vẫn khớp.
  function danh(doiA, doiB, hat, heB = 1, lenh = []) {
    const r = gieo(hat),
      ds = [doiA, doiB].flatMap((doi, phe) => {
        const huong = congHuong(doi).phuc;
        return doi.slice(0, 5).map((x, i) => {
          const phuc = { ...huong },
            he = phe ? heB : 1;
          for (const s in x.phuc) phuc[s] = (phuc[s] || 0) + x.phuc[s];
          const c = chiSo(x, phuc);
          return {
            ...c,
            mau: Math.round(c.mau * he * (x.than || 1)), // than: trùm nhiều máu gấp mấy lần
            danh: Math.round(c.danh * he),
            x,
            phe,
            cho: i,
            bo: boCua(x),
            no: (x.sach === "noitai" ? 50 : 0) + (boCua(x) === "sam" ? 35 : 0) + (phuc.no || 0),
            chay: 0,
            dongBang: 0,
            khien: phuc.khien || 0, // đang là phần trăm, đổi ra số ở ngay dưới
            conMang: x.sach === "batkhuat",
          };
        });
      });
    ds.forEach((u, i) => {
      u.i = i;
      u.max = u.mau;
      if (u.x.con !== undefined) u.mau = kep(Math.round(u.max * u.x.con), 1, u.max); // con: vào trận với mấy phần máu
      u.dau = u.mau;
      u.no = Math.min(100, u.no);
      u.khien = Math.round(u.max * ((u.khien + (u.bo === "bang" ? 18 : 0)) / 100));
    });
    const viec = [],
      toc = (u) => D.LOAI[u.x.loai].toc,
      song = (phe) => ds.filter((u) => u.phe === phe && u.mau > 0),
      ghi = (o) => viec.push(o);
    let khi = D.KHI_DAU,
      dichNham = null;
    for (const u of ds) if (u.no) ghi({ l: "no", a: u.i, no: u.no });
    if (ds.some((u) => u.khien)) ghi({ l: "khien", bs: ds.filter((u) => u.khien).map((u) => u.i) });
    const giai = (bs) => {
      for (const u of bs) u.chay = u.dongBang = 0;
      ghi({ l: "giai", bs: bs.map((u) => u.i) });
    };
    function raLenh(l) {
      const L = co(D.LENH, l.k) && D.LENH[l.k],
        ta = song(0);
      if (!L || L.gia > khi) return;
      if (l.k === "nham") {
        if (ds[l.b]?.phe === 1 && ds[l.b].mau > 0) dichNham = ds[l.b];
        return;
      }
      khi -= L.gia;
      ghi({ l: "lenh", k: l.k });
      if (l.k === "gam")
        for (const u of ta) {
          u.no = Math.min(100, u.no + 40);
          ghi({ l: "no", a: u.i, no: u.no });
        }
      else if (l.k === "che") {
        for (const u of ta) u.khien = Math.max(u.khien, Math.round(u.max * 0.14));
        ghi({ l: "khien", bs: ta.map((u) => u.i) });
      } else {
        giai(ta);
        for (const u of ta) hoi(u, u, u.max * 0.12);
      }
    }
    // Nhắm con hàng sau khi hàng trước còn đứng thì đòn thường yếu đi.
    const voi = (a, b) => (a.phe === 0 && b === dichNham && b.cho > 1 && song(1).some((u) => u.cho < 2) ? 0.75 : 1);
    function hoi(a, b, n) {
      if (b.mau <= 0) return;
      n = Math.round(Math.min(n, b.max - b.mau));
      if (n <= 0) return;
      b.mau += n;
      ghi({ l: "hoi", a: a.i, b: b.i, n, con: b.mau });
    }
    function mat(b, n) {
      b.mau -= n;
      if (b.mau <= 0 && b.conMang) {
        b.conMang = false;
        b.mau = 1;
        return "khuat";
      }
      if (b.mau < 0) b.mau = 0;
      return "";
    }
    function don(a, b, he, chieu) {
      if (b.mau <= 0 || a.mau <= 0) return 0;
      if (!chieu && r() * 100 < b.ne) {
        ghi({ l: "ne", a: a.i, b: b.i });
        return 0;
      }
      const khac = D.TOC[toc(a)].khac === toc(b),
        chi = r() * 100 < a.chi;
      let n = a.danh * he * (0.9 + r() * 0.2) * (chieu ? 1 : voi(a, b));
      if (khac) n *= a.x.sach === "chuyen" ? 1.8 : 1.5;
      if (chi) n *= 1.75;
      if (chieu && a.bo === "vang") n *= 1.15;
      if (a.x.sach === "cuong" && a.mau < a.max / 2) n *= 1.4;
      if (b.x.sach === "dadao") n *= 0.82;
      n = Math.max(1, Math.round(n));
      const do_ = Math.min(b.khien, n);
      b.khien -= do_;
      const e = mat(b, n - do_);
      b.no = Math.min(100, b.no + 15);
      ghi({ l: "trung", a: a.i, b: b.i, n, con: b.mau, toc: toc(a), khac, chi, do: do_, e, kh: b.khien, no: b.no });
      if (a.hut) hoi(a, a, (n * a.hut) / 100);
      if (a.bo === "huyet" && b.mau <= 0) hoi(a, a, a.max * 0.15);
      if (a.bo === "lua" && !chieu && b.mau > 0 && !b.chay) Object.assign(b, { chay: 1, chayN: Math.round(a.danh * 0.2) });
      if (b.x.sach === "phan" && a.mau > 0) {
        const p = Math.max(1, Math.round(n * 0.2)),
          e2 = mat(a, p);
        ghi({ l: "phan", a: b.i, b: a.i, n: p, con: a.mau, e: e2 });
      }
      return n;
    }
    // Đánh thường: nhắm hàng trước, hết hàng trước mới tới hàng sau.
    const nham = (a) => {
      if (a.phe === 0 && dichNham?.mau > 0) return dichNham;
      const d = song(1 - a.phe),
        t = d.filter((u) => u.cho < 2);
      return chon(t.length ? t : d, r);
    };
    const tron = (d) =>
      d
        .map((u) => [r(), u])
        .sort((x, y) => x[0] - y[0])
        .map((x) => x[1]);
    function raChieu(a) {
      const dich = song(1 - a.phe),
        ta = song(a.phe),
        k = toc(a);
      ghi({ l: "chieu", a: a.i, toc: k });
      a.no = 0;
      if (k === "cay") {
        don(a, nham(a), 1.7, true);
        const y = ta.reduce((m, u) => (u.mau / u.max < m.mau / m.max ? u : m));
        hoi(a, y, y.max * 0.08 + a.danh);
      } else if (k === "dat") {
        const t = dich.filter((u) => u.cho < 2);
        for (const b of t.length ? t : dich.slice(0, 2)) don(a, b, 1.35, true);
        for (const u of ta) u.khien = Math.max(u.khien, Math.round(a.danh * 1.3));
        ghi({ l: "khien", a: a.i, bs: ta.map((u) => u.i) });
      } else if (k === "sam")
        tron(dich)
          .slice(0, 3)
          .forEach((b, i) => don(a, b, 1.75 - i * 0.3, true));
      else if (k === "lua")
        for (const b of dich) {
          don(a, b, 0.8, true);
          if (b.mau > 0) Object.assign(b, { chay: 2, chayN: Math.round(a.danh * 0.28) });
        }
      else if (k === "bang")
        for (const b of tron(dich).slice(0, 2)) {
          don(a, b, 1.5, true);
          if (b.mau > 0 && r() < 0.55) {
            b.dongBang = 1;
            ghi({ l: "bang", a: a.i, b: b.i });
          }
        }
      else if (k === "sang") {
        giai(ta);
        for (const u of ta) hoi(a, u, a.danh * 1.5 + u.max * 0.05);
        don(a, nham(a), 1.2, true);
      } else hoi(a, a, don(a, nham(a), 2.5, true) / 2);
    }
    let luot = 0;
    while (song(0).length && song(1).length && luot < 30) {
      luot++;
      if (luot > 1) khi = Math.min(D.KHI_MAX, khi + 1);
      ghi({ l: "luot", n: luot });
      for (const l of lenh) if (l.n === luot) raLenh(l);
      for (const a of [...ds].sort((x, y) => y.nhanh - x.nhanh || x.cho - y.cho || ((luot + x.phe) % 2) - ((luot + y.phe) % 2))) {
        if (a.mau <= 0 || !song(1 - a.phe).length) continue;
        if (a.chay) {
          a.chay--;
          const e = mat(a, a.chayN);
          ghi({ l: "chay", a: a.i, b: a.i, n: a.chayN, con: a.mau, e });
          if (a.mau <= 0) continue;
        }
        if (a.x.sach === "duong") hoi(a, a, a.max * 0.06);
        if (a.dongBang) {
          a.dongBang = 0;
          ghi({ l: "tan", a: a.i });
          continue;
        }
        if (a.no >= 100) raChieu(a);
        else {
          don(a, nham(a), 1);
          a.no = Math.min(100, a.no + 34);
          if (a.x.sach === "lientoc" && r() < 0.25 && song(1 - a.phe).length) don(a, nham(a), 0.8);
          ghi({ l: "no", a: a.i, no: a.no });
        }
      }
    }
    const phan = (p) => ds.filter((u) => u.phe === p).reduce((s, u) => s + u.mau / u.max, 0);
    // Hết 30 lượt mà chưa ngã ngũ thì bên còn nhiều máu hơn thắng.
    const thang = !song(1).length ? 0 : !song(0).length ? 1 : phan(0) > phan(1) ? 0 : 1;
    return {
      viec,
      thang,
      luot,
      max: ds.map((u) => u.max),
      dau: ds.map((u) => u.dau),
      con: ds.map((u) => u.mau),
      mat: ds.filter((u) => u.phe === 0 && u.mau <= 0).length,
    };
  }

  // Long khí còn lại ở lượt n sau khi trừ các lệnh đã ra.
  function khiCon(lenh, n) {
    let k = D.KHI_DAU;
    for (let i = 1; i <= n; i++) {
      if (i > 1) k = Math.min(D.KHI_MAX, k + 1);
      for (const l of lenh) if (l.n === i && D.LENH[l.k].gia <= k) k -= D.LENH[l.k].gia;
    }
    return k;
  }

  // ---------- Đua bay ----------
  // Cùng một ngày thì ai cũng bay cùng một đường. s.x: đã bay bao xa, s.y: độ cao (0 trên, 1 dưới).
  function taoBay(ngay) {
    const r = gieo(ngay * 7717 + 31),
      B = D.BAY,
      vat = [];
    let y = 0.5;
    for (let i = 0; i < B.vong; i++) {
      const x = 1.7 + i * B.cach,
        cu = y,
        nua = x - B.cach / 2;
      y = kep(y + (r() - 0.5) * (0.4 + (i / B.vong) * 0.45), 0.2, 0.8);
      vat.push({ l: "vong", x, y, vang: i % 8 === 7 ? 1 : 0 });
      if (!i) continue;
      // giữa hai vòng: ba đồng vàng chỉ đường, hoặc một đám mây giông nằm lệch khỏi lối bay
      const giua = (cu + y) / 2;
      if (i > 3 && r() < 0.3 + (i / B.vong) * 0.45) {
        const tren = giua > 0.5 ? r() < 0.75 : r() < 0.25;
        vat.push({ l: "giong", x: nua, y: kep(giua + (tren ? -1 : 1) * (0.27 + r() * 0.08), 0.06, 0.94) });
      } else for (const k of [-0.12, 0, 0.12]) vat.push({ l: "vang", x: nua + k, y: giua + (y - cu) * k });
    }
    return { x: 0, y: 0.5, vy: 0, diem: 0, lien: 0, nhat: 0, trung: 0, tim: B.tim, mien: 0, vat, dai: 1.7 + B.vong * B.cach, xong: false };
  }
  // Một bước 1/60 giây. giu: đang giữ màn hình. Trả về việc vừa xảy ra để màn hình diễn.
  function buocBay(s, giu) {
    const B = D.BAY,
      dt = 1 / 60,
      ra = [],
      cu = s.x;
    if (s.xong) return ra;
    s.vy = kep(s.vy + (giu ? -2.7 : 2.1) * dt, -0.85, 0.85);
    s.y += s.vy * dt;
    if (s.y < 0.04 || s.y > 0.96) {
      s.y = kep(s.y, 0.04, 0.96);
      s.vy = 0;
    }
    s.x += (B.toc[0] + (B.toc[1] - B.toc[0]) * Math.min(1, s.x / s.dai)) * dt;
    s.mien = Math.max(0, s.mien - dt);
    for (const o of s.vat) {
      if (o.qua || o.x > s.x + 0.15) continue;
      if (o.l === "vong") {
        if (o.x > s.x || o.x <= cu) continue;
        if (Math.abs(o.y - s.y) < B.r) {
          o.qua = 1;
          s.trung++;
          s.nhat = Math.max(s.nhat, ++s.lien);
          const n = Math.min(15, 4 + s.lien) * (o.vang ? 2 : 1);
          s.diem += n;
          ra.push({ ...o, n });
        } else {
          s.lien = 0;
          ra.push({ l: "truot", x: o.x, y: o.y });
        }
      } else if (o.l === "vang") {
        if (Math.hypot(o.x - s.x, o.y - s.y) > 0.075) continue;
        o.qua = 1;
        s.diem++;
        ra.push(o);
      } else if (!s.mien && Math.hypot((o.x - s.x) * 0.9, o.y - s.y) < 0.125) {
        s.mien = 1.4;
        s.lien = 0;
        s.tim--;
        ra.push({ l: "set" });
        if (!s.tim) s.xong = true;
      }
    }
    if (s.x >= s.dai && !s.xong) {
      s.xong = true;
      s.diem += s.tim * 15;
    }
    return ra;
  }
  const DIEM_BAY_MAX = 5000;
  function xongBay(v, s) {
    const co_ = v.ngay.luotBay < D.BAY.luot,
      kl = s.diem > v.klBay,
      [a, b, c] = D.BAY.qua;
    v.klBay = Math.max(v.klBay, s.diem);
    v.ngay.diemBay = Math.max(v.ngay.diemBay, s.diem);
    dem(v, "bay");
    if (!co_) return { kl, qua: [] };
    v.ngay.luotBay++;
    themDiem(v, 15);
    const q = { vang: 200 + s.diem * 4, kn: 50 + s.diem };
    if (s.diem >= a) q.ngoc = 2;
    if (s.diem >= b) q.kim = 12;
    if (s.diem >= c) q.trung = [2, 3];
    return { kl, qua: thuong(v, q) };
  }
  // Điểm đua bay hôm nay của bạn cùng phòng. Dữ liệu của người lạ nên kẹp lại.
  const bayBan = (a, ngay) =>
    Array.isArray(a?.b) && a.b[0] === ngay && Number.isFinite(a.b[1]) ? kep(Math.floor(a.b[1]), 0, DIEM_BAY_MAX) : 0;

  // ---------- Viễn chinh, tháp, đấu trường ----------
  const quai = (loai, cap, them = {}) => ({
    loai,
    ten: D.LOAI[loai].ten,
    cap,
    sao: 1,
    doan: cap >= 30 ? 2 : cap >= 10 ? 1 : 0,
    ts: 0,
    tuong: 0,
    ngoc: [null, null, null],
    sach: null,
    quai: 1,
    ...them,
  });
  function doiQuai(vung, ai) {
    const V = D.VUNG[vung],
      cap = V.cap + ai * 2,
      n = Math.min(5, (V.cap < 5 ? 1 : 2) + Math.ceil(ai / 2)),
      ds = Array.from({ length: n }, (_, i) => quai(V.quai[(i + ai) % V.quai.length], cap));
    if (ai === D.SO_AI - 1)
      ds[0] = quai(V.trum, cap + 2, { trum: 1, sao: 3, mac: V.bo && D.CHO_MAC.map(() => [V.bo, 0]), ten: "Trùm " + D.LOAI[V.trum].ten });
    return V.gio ? ds.map((x) => ({ ...x, phuc: V.gio.phuc })) : ds;
  }
  const soManh = (v) => Object.keys(D.VUNG).filter((k) => !D.VUNG[k].manh && !D.VUNG[k].sau && (v.ai[k] || 0) >= D.SO_AI).length;
  function moAi(v, vung, ai) {
    if (D.VUNG[vung].manh && soManh(v) < D.VUNG[vung].manh) return `Cần đủ ${D.VUNG[vung].manh} mảnh phong ấn. Bạn có ${soManh(v)}.`;
    const sau = D.VUNG[vung].sau;
    if (sau && (v.ai[sau] || 0) < D.SO_AI) return `Qua hết ${D.VUNG[sau].ten} trước đã.`;
    return ai > (v.ai[vung] || 0) ? "Qua ải trước đã." : null;
  }
  const doiCua = (v) => v.doi.map((id) => rongCua(v, id)).filter(Boolean);
  function thuong(v, q, r = Math.random) {
    // q: { vang, kim, kn, ngoc: cấp, trung: [bậc thấp, bậc cao], loai: trứng đúng loài, xeng, phan }
    const ra = [];
    if (q.vang) {
      v.vang += q.vang;
      ra.push(`${q.vang.toLocaleString("vi")} vàng`);
    }
    if (q.kim) {
      v.kim += q.kim;
      ra.push(`${q.kim} kim cương`);
    }
    if (q.ngoc) {
      const k = chon(Object.keys(D.NGOC), r);
      themNgoc(v, k, q.ngoc);
      ra.push(`${D.NGOC[k].ten} cấp ${q.ngoc}`);
    }
    for (const k of ["xeng", "phan"])
      if (q[k]) {
        v.vuon[k] += q[k];
        ra.push(`${q[k]} ${k === "xeng" ? "xẻng" : "phân bón"}`);
      }
    if (q.trung || q.loai) {
      const k =
        q.loai ||
        chon(
          LOAI.filter((x) => D.LOAI[x].bac >= q.trung[0] && D.LOAI[x].bac <= q.trung[1]),
          r,
        );
      v.trung[k] = (v.trung[k] || 0) + 1;
      ra.push(`Trứng ${D.LOAI[k].ten}`);
    }
    if (q.kn) {
      for (const x of doiCua(v)) themKn(x, q.kn);
      if (!ra.length) ra.push(`${q.kn} kinh nghiệm cho cả đội`);
    }
    return ra;
  }
  // Thắng ải: ba sao nếu không rồng nào gục, hai sao nếu gục một con.
  function xongAi(v, vung, ai, kq, r = Math.random) {
    if (kq.thang) {
      for (const x of doiCua(v)) themKn(x, 20 + D.VUNG[vung].cap * 2);
      return { sao: 0, qua: [] };
    }
    const V = D.VUNG[vung],
      sao = kq.mat === 0 ? 3 : kq.mat === 1 ? 2 : 1,
      lanDau = ai >= (v.ai[vung] || 0),
      trum = ai === D.SO_AI - 1,
      k = vung + ai;
    v.ai[vung] = Math.max(v.ai[vung] || 0, ai + 1);
    v.saoAi[k] = Math.max(v.saoAi[k] || 0, sao);
    dem(v, "thang");
    themDiem(v, 15 + V.cap);
    const qua = thuong(
      v,
      {
        vang: 80 + (V.cap + ai * 2) * 14,
        kn: 80 + (V.cap + ai * 2) * 16,
        kim: lanDau ? 5 : 0,
        ngoc: lanDau || r() < 0.4 ? kep(1 + Math.floor(V.cap / 14), 1, 4) : 0,
      },
      r,
    );
    if (trum && (lanDau || r() < 0.25)) {
      v.trung[V.trum] = (v.trung[V.trum] || 0) + 1;
      qua.push(`Trứng ${D.LOAI[V.trum].ten}`);
    }
    return {
      sao,
      qua,
      manh: trum && lanDau && !V.manh && !V.sau,
      haTamDau: trum && lanDau && V.trum === "tamdau",
      haHac: trum && lanDau && !!V.manh,
    };
  }
  const doiThap = (tang) => {
    const r = gieo(tang * 7919),
      cap = 3 + tang * 2;
    return Array.from({ length: Math.min(5, 1 + Math.ceil(tang / 3)) }, () =>
      quai(
        chon(
          LOAI.filter((k) => D.LOAI[k].bac < 5),
          r,
        ),
        Math.min(CAP_MAX, cap),
        { sao: kep(1 + Math.floor(tang / 10), 1, 5), ts: kep(Math.floor((tang - 28) / 6), 0, 60) },
      ),
    );
  };
  function xongThap(v, kq) {
    if (kq.thang) return { sao: 0, qua: [] };
    v.thap++;
    dem(v, "thang");
    themDiem(v, 20);
    return {
      sao: 3,
      qua: thuong(v, {
        vang: 100 + v.thap * 40,
        kn: 100 + v.thap * 30,
        kim: v.thap % 5 ? 0 : 20,
        ngoc: kep(1 + Math.floor(v.thap / 8), 1, 5),
        trung: v.thap % 10 ? null : [3, 4],
      }),
    };
  }
  function macNgau(r, tiLe, cuong) {
    if (!tiLe) return macTrong();
    const k = chon(Object.keys(D.BO), r);
    return D.CHO_MAC.map(() => [r() < tiLe ? k : null, cuong]);
  }
  // Đấu trường: mỗi ngày năm đối thủ, mạnh dần quanh sức đội mình lúc mở bảng.
  function doiDau(v, i, ngay) {
    const r = gieo(ngay * 31 + i * 977),
      ta = doiCua(v),
      cap = Math.max(1, Math.round(ta.reduce((s, x) => s + x.cap, 0) / Math.max(1, ta.length))),
      // đối thủ mặc ngang mình: cùng tỉ lệ món, cùng mức cường hoá trung bình
      mon = ta.flatMap((x) => x.mac.filter((m) => m[0])),
      tiLe = mon.length / Math.max(1, ta.length * D.CHO_MAC.length),
      cuong = Math.round(mon.reduce((s, m) => s + m[1], 0) / Math.max(1, mon.length));
    return {
      ten: D.DOI_THU[(ngay + i * 5) % D.DOI_THU.length],
      doi: Array.from({ length: Math.max(1, ta.length) }, () => {
        const c = kep(cap - 3 + i * 2, 1, CAP_MAX);
        return quai(
          chon(
            LOAI.filter((k) => D.LOAI[k].bac < 5),
            r,
          ),
          c,
          { sao: kep(Math.round(ta.reduce((s, x) => s + x.sao, 0) / Math.max(1, ta.length)), 1, 5), mac: macNgau(r, tiLe, cuong) },
        );
      }),
    };
  }
  function xongDau(v, i, kq) {
    if (kq.thang) {
      v.cup = Math.max(0, v.cup - 8);
      return { sao: 0, qua: [] };
    }
    const moi = !v.ngay.dau.includes(i);
    if (moi) v.ngay.dau.push(i);
    v.cup += moi ? 20 + i * 5 : 3;
    dem(v, "thang");
    themDiem(v, 20);
    return { sao: 3, qua: thuong(v, moi ? { vang: 300 + i * 150, kim: 5 + i * 3, kn: 150 } : { vang: 60, kn: 60 }) };
  }

  // ---------- Hầm Di Tích ----------
  // v.ham: chuyến đang đi. doi: [{ id, con }] với con là phần máu còn lại, 0 là đã gục. vat: cổ vật đã nhặt.
  // chon: ba cổ vật đang chờ chọn. suc: sức quái, chốt lúc vào hầm để nâng cấp giữa chừng vẫn có lợi. du: chuyến này có đủ quà.
  const hatHam = (h, n) => gieo((h.hat + h.tang * 7919 + n * 104729) | 0);
  function vaoHam(v, kho, r = Math.random) {
    const ta = doiCua(v);
    if (v.ham) return "Đang có một chuyến dở dang.";
    if (!ta.length) return "Chọn ít nhất một rồng vào đội.";
    if (!(kho >= 1 && kho <= Math.min(D.HAM.khoMax, v.hamCap + 1))) return "Phá độ khó trước đã.";
    const cap = Math.max(1, Math.round(ta.reduce((s, x) => s + x.cap, 0) / ta.length)),
      // rồng nuôi kỹ (sao, ngọc, trang bị) thì quái cũng khoẻ lên, nhưng chậm hơn, nên nuôi kỹ vẫn có lợi
      ky = ta.reduce((s, x) => s + lucChien(x) / lucChien({ ...quai(x.loai, x.cap), doan: x.doan }), 0) / ta.length;
    v.ham = {
      hat: Math.floor(r() * 1e9),
      kho,
      cap,
      suc: Math.round((0.54 + kho * 0.05 + kho * kho * 0.006) * Math.max(1, ky) ** 0.9 * 1000) / 1000,
      so: ta.length,
      tang: 1,
      doi: ta.map((x) => ({ id: x.id, con: 1 })),
      vat: [],
      truoc: "",
      chon: null,
      du: v.ngay.luotHam < D.HAM.luot ? 1 : 0,
    };
    v.ngay.luotHam++;
    return null;
  }
  // Ba cửa của tầng đang đứng: luôn có một cửa đánh, hai cửa kia khác nhau và không lặp lại loại vừa đi (trừ cửa đánh).
  function cuaHam(h) {
    if (h.tang === D.HAM.giua || h.tang === D.HAM.tang) return ["trum"];
    const r = hatHam(h, 1),
      kia = ["tinh", "suoi", "kho", "te"].filter((k) => k !== h.truoc);
    return ["danh", ...Array.from({ length: 2 }, () => kia.splice(Math.floor(r() * kia.length), 1)[0])];
  }
  const phucHam = (h) => {
    const p = {};
    for (const k of h.vat) for (const s in D.COVAT[k].phuc) p[s] = (p[s] || 0) + D.COVAT[k].phuc[s];
    return p;
  };
  const doiHam = (v) => {
    const phuc = phucHam(v.ham);
    return v.ham.doi.filter((x) => x.con > 0 && rongCua(v, x.id)).map((x) => ({ ...gonRong(rongCua(v, x.id)), con: x.con, phuc }));
  };
  function quaiHam(h, cua) {
    const r = hatHam(h, 2),
      cap = kep(h.cap - 1 + Math.floor(h.tang / 4), 1, CAP_MAX),
      ngau = () =>
        chon(
          LOAI.filter((k) => D.LOAI[k].bac < 5),
          r,
        ),
      linh = (them) => quai(ngau(), cap, them),
      n = Math.max(1, Math.min(h.so, 2 + Math.floor(h.tang / 3)));
    if (cua === "trum") {
      const cuoi = h.tang === D.HAM.tang,
        loai = cuoi ? "cothach" : "giap";
      return [
        quai(loai, cap + 1, { trum: 1, than: cuoi ? 1.5 : 1.2, sach: "dadao", ten: cuoi ? "Cổ Thạch Long" : "Hộ Vệ Sắt" }),
        ...Array.from({ length: Math.min(cuoi ? 2 : 1, h.so - 1) }, () => linh()),
      ];
    }
    return Array.from({ length: n }, () => linh(cua === "tinh" ? { sao: 2, sach: chon(Object.keys(D.SACH), r) } : {}));
  }
  const heHam = (h) => h.suc * (0.8 + h.tang * 0.03);
  function chonVat(h, n = 3) {
    const r = hatHam(h, 3),
      con = Object.keys(D.COVAT).filter((k) => !h.vat.includes(k));
    h.chon = Array.from({ length: Math.min(n, con.length) }, () => con.splice(Math.floor(r() * con.length), 1)[0]);
    if (!h.chon.length) h.chon = null;
  }
  function nhatVat(v, k) {
    const h = v.ham;
    if (!h?.chon?.includes(k)) return "Không có cổ vật này.";
    h.vat.push(k);
    h.chon = null;
    return null;
  }
  // Quà trong hầm: từ chuyến thứ ba trong ngày chỉ còn nửa vàng và kinh nghiệm.
  function quaHam(v, q) {
    const h = v.ham,
      vang = Math.round((q.vang || 0) * (1 + h.kho * 0.1) * (1 + (phucHam(h).vang || 0) / 100) * (h.du ? 1 : 0.5));
    return thuong(v, h.du ? { ...q, vang } : { vang, kn: Math.round((q.kn || 0) / 2) });
  }
  const hoiHam = (h, n, vucDay) => {
    for (const x of h.doi) if (x.con > 0 || vucDay) x.con = Math.min(1, x.con + n);
  };
  function sangTang(v, cua) {
    v.ham.truoc = cua;
    v.ham.tang++;
    dem(v, "ham");
  }
  // Cửa không phải đánh. Trả về quà nhận được.
  function phongHam(v, cua) {
    const h = v.ham;
    if (!h || h.chon || !cuaHam(h).includes(cua) || !["suoi", "kho", "te"].includes(cua)) return { loi: "Cửa này không mở được." };
    let qua = [];
    if (cua === "suoi") hoiHam(h, D.HAM.conHoi, true);
    else if (cua === "kho") qua = quaHam(v, { vang: 150 + h.cap * 18, ngoc: kep(1 + Math.floor(h.cap / 18), 1, 4) });
    else {
      for (const x of h.doi) if (x.con > 0) x.con = Math.max(0.05, x.con - 0.15);
      chonVat(h);
    }
    sangTang(v, cua);
    return { qua };
  }
  // Sau một trận trong hầm. kq là kết quả của danh() với đội doiHam(v).
  function xongTranHam(v, cua, kq) {
    const h = v.ham,
      song = h.doi.filter((x) => x.con > 0 && rongCua(v, x.id));
    song.forEach((x, i) => (x.con = Math.round((kq.con[i] / kq.max[i]) * 1000) / 1000));
    if (kq.thang) return { sao: 0, qua: [], het: roiHam(v) };
    const p = phucHam(h),
      cuoi = h.tang === D.HAM.tang,
      lanDau = cuoi && h.kho > v.hamCap;
    if (p.day) {
      const x = h.doi.find((y) => y.con <= 0);
      if (x) x.con = p.day / 100;
    }
    if (p.hoi) hoiHam(h, p.hoi / 100);
    dem(v, "thang");
    themDiem(v, 15);
    const he = cua === "danh" ? 1 : cua === "tinh" ? 2 : cuoi ? 6 : 3,
      qua = quaHam(v, {
        vang: (60 + h.cap * 8) * he,
        kn: (40 + h.cap * 9) * Math.min(3, he),
        kim: { danh: 0, tinh: 4, trum: cuoi ? 15 + h.kho * 3 : 8 }[cua],
        ngoc: cua === "danh" ? 0 : kep(1 + Math.floor(h.cap / 16) + (cuoi ? 1 : 0), 1, 5),
      });
    if (cuoi) {
      if (lanDau) v.hamCap = h.kho;
      if ((lanDau && h.kho === 1) || (h.du && hatHam(h, 4)() < 0.2)) qua.push(...thuong(v, { loai: "cothach" }));
      dem(v, "ham");
      return { sao: 3, qua, lanDau, xong: true, het: roiHam(v) };
    }
    chonVat(h);
    sangTang(v, cua);
    return { sao: 0, qua };
  }
  // Kết thúc chuyến, trả lại sổ tổng kết.
  function roiHam(v) {
    const { tang, vat, kho } = v.ham;
    v.ham = null;
    return { tang, vat, kho };
  }

  // ---------- Mua bán, thành tựu ----------
  // du: tài khoản được mọi món, không trừ tiền.
  const TEN_TIEN = { vang: "vàng", kim: "kim cương" };
  function tra(v, gia, du) {
    if (!gia || du) return null;
    if (v[gia[0]] < gia[1])
      return `Cần ${gia[1].toLocaleString("vi")} ${TEN_TIEN[gia[0]]}, bạn có ${Math.floor(v[gia[0]]).toLocaleString("vi")}.`;
    v[gia[0]] -= gia[1];
    return null;
  }
  const giaTrung = (l) => D.GIA.trung[D.LOAI[l].bac],
    coMon = (v, l, k, du) => !!du || !D.GIA[l][k] || v.co[l + "/" + k] === 1;
  function moMon(v, l, k, du) {
    if (coMon(v, l, k, du)) return null;
    const loi = tra(v, D.GIA[l][k], du);
    if (!loi) v.co[l + "/" + k] = 1;
    return loi;
  }
  function muaTrung(v, l, du) {
    if (!giaTrung(l) && !du) return "Trứng này không bán.";
    const loi = tra(v, giaTrung(l), du);
    if (!loi) v.trung[l] = (v.trung[l] || 0) + 1;
    return loi;
  }
  function muaNgoc(v, k, c, du) {
    const loi = tra(v, D.GIA.ngoc[c], du);
    if (!loi) themNgoc(v, k, c);
    return loi;
  }
  function muaVuon(v, k, du) {
    const loi = tra(v, D.GIA.vuon[k], du);
    if (loi) return loi;
    if (k === "vang") v.vang += 2000;
    else v.vuon[k] += 5;
    return null;
  }
  const xongTT = (v) => D.THANH_TUU.filter((x) => !v.tt.includes(x.k) && x.so(v) >= x.n);
  function nhanTT(v, k) {
    const x = xongTT(v).find((y) => y.k === k);
    if (!x) return null;
    v.tt.push(k);
    return thuong(v, x.qua);
  }
  // Loài này kiếm ở đâu, để ghi trong sổ rồng.
  function nguon(l) {
    const cap = Object.keys(D.LAI).find((k) => D.LAI[k].includes(l)),
      trum = Object.values(D.VUNG).find((V) => V.trum === l);
    if (l === "cothach") return "Trùm " + D.HAM.ten;
    if (l === "thanquy") return `${D.NGOC_DAU.ten} tầng ${D.NGOC_DAU.thanQuy}`;
    if (D.LOAI[l].bac === 5) return "Trùm " + trum.ten;
    if (cap)
      return (
        "Lai " +
        cap
          .split("+")
          .map((t) => D.TOC[t].ten)
          .join(" + ")
      );
    return D.LOAI[l].bac === 4 ? "Vườn hoa, trứng hiếm" : "Lai cùng tộc, Shop";
  }

  // ---------- Thuyền thám hiểm, vòng quay, việc ngày, trang trí ----------
  const GIO_THUYEN = 600;
  function raKhoi(v, ds, t) {
    ds = ds.filter((id) => rongCua(v, id)).slice(0, 3);
    if (v.thuyen) return "Thuyền chưa về.";
    if (!ds.length) return "Chọn ít nhất một rồng lên thuyền.";
    v.thuyen = { ds, xong: t + GIO_THUYEN };
    return null;
  }
  function thuyenVe(v, t, r = Math.random) {
    if (!v.thuyen || t < v.thuyen.xong) return null;
    const n = v.thuyen.ds.length;
    for (const id of v.thuyen.ds) if (rongCua(v, id)) themKn(rongCua(v, id), 250);
    v.thuyen = null;
    return thuong(v, { vang: 300 * Math.max(1, n), kim: 3 * n, ngoc: 1 + n > 3 ? 3 : 1 + n, trung: r() < 0.3 ? [1, 3] : null }, r);
  }
  const LUOT_QUAY = 5;
  function quay(v, r = Math.random) {
    if (v.ngay.quay >= LUOT_QUAY) return { loi: "Hôm nay hết lượt quay rồi." };
    v.ngay.quay++;
    dem(v, "quay");
    const o = Math.floor(r() * D.QUAY.length);
    return { o, qua: thuong(v, D.QUAY[o], r) };
  }
  const dem = (v, k) => {
    v.ngay.d[k] = (v.ngay.d[k] || 0) + 1;
    v.tong[k] = (v.tong[k] || 0) + 1;
  };
  const ngayMoi = (so) => ({
    so,
    d: {},
    nhan: [],
    quay: 0,
    dau: [],
    qua: 0,
    luotHoa: 0,
    st: 0,
    moc: [],
    luotBay: 0,
    diemBay: 0,
    luotHam: 0,
  });
  function sangNgay(v, so) {
    if (v.ngay.so === so) return;
    v.ngay = ngayMoi(so);
    v.vuon.ngay = Math.min(10, v.vuon.ngay + 1);
  }
  function nhanViec(v, k) {
    const x = D.VIEC.find((y) => y.k === k);
    if (!x || v.ngay.nhan.includes(k) || (v.ngay.d[k] || 0) < x.n) return null;
    v.ngay.nhan.push(k);
    return thuong(v, { vang: 400, kim: 8, ngoc: 1, xeng: 2, phan: 1 });
  }
  function quaNgay(v) {
    if (v.ngay.qua) return null;
    v.ngay.qua = 1;
    return thuong(v, { vang: 1000, kim: 20, ngoc: 2, trung: [1, 3], xeng: 5 });
  }
  function bay(v, dao, i, k) {
    v.bay[dao] ||= {};
    if (k) v.bay[dao][i] = k;
    else delete v.bay[dao][i];
  }
  const capCua = (d) => 1 + Math.floor(Math.sqrt(Math.max(0, d) / 25)),
    themDiem = (v, n) => (v.d += n);

  // ---------- Vườn hoa ----------
  // o: ô đã xới. hoa: bông đang có. kn: kinh nghiệm vườn. gat: buổi đã thu hoạch (mỗi ngày hai buổi, 0 giờ và 12 giờ), -1 là chưa trồng.
  // bon: phân đã bón cho lần thu tới. ngay: số ngày đã vào vườn. chau: chậu đã mở. quy: chậu giấu món đặc biệt. lan: vườn chậu thứ mấy.
  const vuonMoi = () => ({ xeng: 8, phan: 2, hoa: 6, kn: 0, o: [], gat: -1, bon: 0, ngay: 0, chau: [], quy: 4, lan: 1 }),
    capVuon = (v) => D.CAP_VUON.filter((n) => v.vuon.kn >= n).length,
    BON_MAX = 5,
    DON_MAX = 4; // vắng lâu thì dồn tối đa bốn buổi
  function xoi(v, i, k, buoi) {
    const o = D.O_DAT[i],
      V = v.vuon;
    if (!o?.qua[k] || V.o.includes(i)) return { loi: "Ô này xới rồi." };
    if (capVuon(v) < o.cap) return { loi: `Vườn cấp ${o.cap} mới xới được ô này.` };
    if (!o.free && V.xeng < 1) return { loi: "Hết xẻng. Làm nhiệm vụ ngày hoặc lấy ở Shop." };
    if (!o.free) V.xeng--;
    if (V.gat < 0) V.gat = buoi - 1; // ô đầu tiên trổ hoa ngay cho biết
    V.o.push(i);
    return { qua: thuong(v, o.qua[k]) };
  }
  const buoiCho = (v, buoi) => (v.vuon.o.length ? kep(buoi - v.vuon.gat, 0, DON_MAX) : 0);
  function bonPhan(v) {
    const V = v.vuon;
    if (V.phan < 1) return "Hết phân bón. Làm nhiệm vụ ngày hoặc lấy ở Shop.";
    if (V.bon >= BON_MAX) return "Đất đủ màu rồi, chờ thu hoạch đã.";
    V.phan--;
    V.bon++;
    return null;
  }
  // Mỗi ngày vào vườn thêm 10% kinh nghiệm, mỗi túi phân thêm 20% cả hoa lẫn kinh nghiệm.
  function gatHoa(v, buoi, r = Math.random) {
    const V = v.vuon,
      n = buoiCho(v, buoi);
    if (!n) return { loi: "Hoa chưa nở. Hoa nở lúc 0 giờ và 12 giờ." };
    const cu = capVuon(v),
      he = 1 + V.bon * 0.2,
      hoa = Math.round(V.o.length * n * he),
      kn = Math.round(V.o.length * n * 10 * he * (1 + V.ngay * 0.1));
    V.hoa += hoa;
    V.kn += kn;
    V.bon = 0;
    V.gat = buoi;
    const qua = [];
    for (let i = 0; i < n; i++) if (r() < 0.2 + V.o.length * 0.03) qua.push(...thuong(v, chon(D.CHAU_THUONG, r), r));
    return { hoa, kn, qua, len: capVuon(v) - cu };
  }
  function moChau(v, i, r = Math.random) {
    const V = v.vuon;
    if (!(i >= 0 && i < D.SO_CHAU) || V.chau.includes(i)) return { loi: "Chậu này mở rồi." };
    if (V.hoa < D.GIA_CHAU) return { loi: `Cần ${D.GIA_CHAU} bông hoa. Thu hoạch vườn để có thêm.` };
    V.hoa -= D.GIA_CHAU;
    V.chau.push(i);
    const quy = i === V.quy;
    return { quy, qua: thuong(v, chon(quy ? D.CHAU_QUY : D.CHAU_THUONG, r), r) };
  }
  // Tìm ra chậu quý thì được sang vườn chậu mới, hoặc ở lại mở nốt.
  function vuonKe(v, r = Math.random) {
    const V = v.vuon;
    if (!V.chau.includes(V.quy)) return "Tìm ra chậu có món đặc biệt đã.";
    Object.assign(V, { chau: [], quy: Math.floor(r() * D.SO_CHAU), lan: V.lan + 1 });
    return null;
  }
  // Rồng Hoa cùng cấp với con cao nhất đội mình, nên đội nào cũng đánh được; nuôi kỹ (ngọc, sao, sách, trùng sinh) thì trừ được nhiều máu hơn.
  function rongHoa(v, ngay) {
    const ta = doiCua(v),
      loai = D.RONG_HOA[ngay % D.RONG_HOA.length],
      cap = Math.max(1, ...ta.map((x) => x.cap));
    return quai(loai, cap, { trum: 1, than: 5 * Math.max(1, ta.length), ten: D.LOAI[loai].ten });
  }
  function xongHoa(v, kq) {
    const boss = kq.max.length - 1,
      p = Math.round((1 - kq.con[boss] / kq.max[boss]) * 1000) / 10;
    v.ngay.luotHoa++;
    v.ngay.st = Math.round((v.ngay.st + p) * 10) / 10;
    themDiem(v, 20);
    return { p, qua: thuong(v, { vang: 200 + Math.round(p * 40), kn: 100 + Math.round(p * 10) }) };
  }
  // tong: phần trăm máu cả phòng đã đánh. Trả về quà của các mốc vừa đạt.
  const mocCho = (v, tong) => D.MOC_HOA.filter((m) => tong >= m.p && !v.ngay.moc.includes(m.p));
  function nhanMoc(v, tong) {
    return mocCho(v, tong).flatMap((m) => {
      v.ngay.moc.push(m.p);
      return thuong(v, m.qua);
    });
  }
  // Phần máu bạn cùng phòng đánh hôm nay. Dữ liệu của người lạ nên kẹp lại.
  const stBan = (a, ngay) => (Array.isArray(a?.h) && a.h[0] === ngay && Number.isFinite(a.h[1]) ? kep(a.h[1], 0, D.LUOT_HOA * 100) : 0);

  // ---------- Bản lưu ----------
  const moi = (t) => ({
    vang: 500, // vừa đủ một quả trứng bậc 1, còn lại phải kiếm
    kim: 10,
    d: 0,
    so: 1,
    rong: [],
    doi: [],
    lo: [],
    trung: {},
    ngoc: {},
    bst: {},
    ai: {},
    saoAi: {},
    thap: 0,
    to: 0, // màn Giữ Tổ cao nhất đã qua
    saoTo: {},
    dn: 0, // tầng Đấu Ngọc đã qua
    cup: 0,
    klBay: 0,
    dao: "co",
    bay: { co: { 0: "maycuoi", 1: "cayto", 2: "trungvang", 3: "caydo", 7: "chuong" } },
    thuyen: null,
    toc: "",
    vuon: vuonMoi(),
    ngay: ngayMoi(-1),
    co: {}, // món đã mua: "sach/phan", "bo/lua", "tri/nam"
    tong: {}, // đếm cả đời, cho thành tựu
    tt: [],
    ham: null,
    hamCap: 0, // độ khó cao nhất đã phá
    toc_: 1, // tốc độ xem trận
    t,
  });
  function batDau(v, toc, t) {
    const k = LOAI.find((x) => D.LOAI[x].toc === toc);
    v.toc = toc;
    v.doi = [taoRong(v, k, t, { cap: 4 }).id];
    v.trung[k] = (v.trung[k] || 0) + 1;
    for (const n in D.NGOC) themNgoc(v, n, 1, 1);
  }
  const so = (x, a, b, m) => (Number.isFinite(x) ? kep(Math.floor(x), a, b) : m),
    laObj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const sachNgoc = (ds) =>
    [0, 1, 2].map((i) => {
      const n = Array.isArray(ds) ? ds[i] : null;
      return Array.isArray(n) && co(D.NGOC, n[0]) ? [n[0], so(n[1], 1, 5, 1)] : null;
    });
  function sachRong(x) {
    if (!x || typeof x !== "object" || !co(D.LOAI, x.loai)) return null;
    return {
      loai: x.loai,
      ten: String(x.ten ?? "").slice(0, 16),
      cap: so(x.cap, 1, CAP_MAX, 1),
      sao: so(x.sao, 1, SAO_MAX, 1),
      doan: so(x.doan, 0, 2, 0),
      ts: so(x.ts, 0, TRUNG_SINH_MAX, 0),
      tuong: x.tuong ? 1 : 0,
      ngoc: sachNgoc(x.ngoc),
      sach: co(D.SACH, x.sach) ? x.sach : null,
      mac: macTrong().map((_, i) =>
        co(D.BO, x.mac?.[i]?.[0]) ? [x.mac[i][0], so(x.mac[i][1], 0, D.CUONG_MAX, 0)] : [null, so(x.mac?.[i]?.[1], 0, D.CUONG_MAX, 0)],
      ),
    };
  }
  const demDuoc = (o, dung) =>
    Object.fromEntries(
      Object.entries(laObj(o))
        .filter(([k, n]) => dung(k) && Number.isFinite(n) && n > 0)
        .map(([k, n]) => [k, Math.floor(n)]),
    );
  // Đọc bản lưu: thứ gì hỏng thì bỏ riêng thứ đó, không mất cả đảo.
  function doc(o, t) {
    const v = moi(t);
    if (!o || typeof o !== "object") return v;
    v.hamCap = so(o.hamCap, 0, D.HAM.khoMax, 0);
    v.toc_ = so(o.toc_, 1, 3, 1);
    v.to = so(o.to, 0, D.TO.man, 0);
    v.saoTo = demDuoc(o.saoTo, (k) => +k >= 1 && +k <= v.to);
    for (const k of ["vang", "kim", "d", "thap", "cup", "klBay", "dn"]) v[k] = so(o[k], 0, 1e12, v[k]);
    if (co(D.TOC, o.toc)) v.toc = o.toc;
    if (co(D.DAO, o.dao)) v.dao = o.dao;
    for (const x of Array.isArray(o.rong) ? o.rong.slice(0, TOI_DA) : []) {
      const s = sachRong(x);
      if (!s) continue;
      const gio = (y) => Math.min(t, Number.isFinite(y) ? y : t);
      v.rong.push({
        ...s,
        id: v.so++,
        idCu: x.id,
        kn: so(x.kn, 0, 1e6, 0),
        no: so(x.no, 0, 100, 70),
        noT: gio(x.noT),
        thuT: gio(x.thuT),
        met: so(x.met, 0, 99, 0),
        metNgay: x.metNgay,
        dao: co(D.DAO, x.dao) && demDao(v, x.dao) < MOI_DAO ? x.dao : "",
      });
    }
    if (!v.rong.length) v.toc = "";
    const doiId = (ds, n) =>
      (Array.isArray(ds) ? ds : [])
        .map((id) => v.rong.find((r) => r.idCu === id)?.id)
        .filter((id, i, m) => id && m.indexOf(id) === i)
        .slice(0, n);
    v.doi = doiId(o.doi, 5);
    if (o.thuyen && Number.isFinite(o.thuyen.xong)) v.thuyen = { ds: doiId(o.thuyen.ds, 3), xong: Math.min(o.thuyen.xong, t + GIO_THUYEN) };
    const H = laObj(o.ham);
    if (Array.isArray(H.doi)) {
      const con = new Map(
          H.doi.filter((x) => x && Number.isFinite(x.con)).map((x) => [v.rong.find((r) => r.idCu === x.id)?.id, kep(x.con, 0, 1)]),
        ),
        vat = (ds) => (Array.isArray(ds) ? [...new Set(ds)].filter((k) => co(D.COVAT, k)) : []);
      con.delete(undefined);
      v.ham = {
        hat: so(H.hat, 0, 1e9, 1),
        kho: so(H.kho, 1, D.HAM.khoMax, 1),
        cap: so(H.cap, 1, CAP_MAX, 1),
        suc: Number.isFinite(H.suc) ? kep(H.suc, 0.5, 50) : 1,
        so: so(H.so, 1, 5, 1),
        tang: so(H.tang, 1, D.HAM.tang, 1),
        doi: [...con].slice(0, 5).map(([id, c]) => ({ id, con: c })),
        vat: vat(H.vat),
        truoc: co(D.CUA, H.truoc) ? H.truoc : "",
        chon: null,
        du: H.du ? 1 : 0,
      };
      const chon = vat(H.chon).filter((k) => !v.ham.vat.includes(k));
      if (chon.length) v.ham.chon = chon.slice(0, 3);
      if (!v.ham.doi.some((x) => x.con > 0)) v.ham = null;
    }
    for (const r of v.rong) delete r.idCu;
    for (const x of Array.isArray(o.lo) ? o.lo.slice(0, SO_LO) : [])
      if (co(D.LOAI, x?.loai))
        v.lo.push({
          loai: x.loai,
          sao: so(x.sao, 1, 5, 1),
          xong: Math.min(Number.isFinite(x.xong) ? x.xong : t, t + 300),
          go: so(x.go, 0, 4, 0),
        });
    v.trung = demDuoc(o.trung, (k) => co(D.LOAI, k));
    v.ngoc = demDuoc(o.ngoc, (k) => /^[a-z]+[1-5]$/.test(k) && co(D.NGOC, k.slice(0, -1)));
    v.bst = demDuoc(o.bst, (k) => co(D.LOAI, k));
    for (const r of v.rong) v.bst[r.loai] = 1;
    v.ai = demDuoc(o.ai, (k) => co(D.VUNG, k));
    for (const k in v.ai) v.ai[k] = Math.min(D.SO_AI, v.ai[k]);
    v.saoAi = demDuoc(o.saoAi, (k) => co(D.VUNG, k.slice(0, -1)));
    if (o.bay) {
      v.bay = {};
      for (const d in D.DAO)
        for (const [i, k] of Object.entries(laObj(laObj(o.bay)[d]))) if (D.CHO[i] && co(D.TRANG_TRI, k)) bay(v, d, i, k);
    }
    // Bản lưu cũ chưa có giá: món nào đang dùng thì coi như đã mua.
    for (const m in laObj(o.co)) {
      const [l, k] = m.split("/");
      if (["sach", "bo", "tri"].includes(l) && co(D.GIA[l], k)) v.co[m] = 1;
    }
    const giu = (l, k) => k && D.GIA[l][k] && (v.co[l + "/" + k] = 1);
    for (const r of v.rong) {
      giu("sach", r.sach);
      for (const [k] of r.mac) giu("bo", k);
    }
    for (const d in v.bay) for (const k of Object.values(v.bay[d])) giu("tri", k);
    v.tong = demDuoc(o.tong, () => true);
    v.tt = Array.isArray(o.tt) ? D.THANH_TUU.map((x) => x.k).filter((k) => o.tt.includes(k)) : [];
    const n = laObj(o.ngay);
    if (Number.isInteger(n.so))
      v.ngay = {
        so: n.so,
        d: demDuoc(n.d, () => true),
        nhan: Array.isArray(n.nhan) ? n.nhan.filter((k) => typeof k === "string") : [],
        quay: so(n.quay, 0, 99, 0),
        dau: Array.isArray(n.dau) ? n.dau.filter(Number.isInteger) : [],
        qua: n.qua ? 1 : 0,
        luotHoa: so(n.luotHoa, 0, 99, 0),
        st: Number.isFinite(n.st) ? kep(n.st, 0, D.LUOT_HOA * 100) : 0,
        moc: Array.isArray(n.moc) ? n.moc.filter(Number.isInteger) : [],
        luotBay: so(n.luotBay, 0, 99, 0),
        diemBay: so(n.diemBay, 0, DIEM_BAY_MAX, 0),
        luotHam: so(n.luotHam, 0, 999, 0),
      };
    const w = laObj(o.vuon),
      V = v.vuon,
      ds = (x, n) => (Array.isArray(x) ? [...new Set(x)].filter((i) => Number.isInteger(i) && i >= 0 && i < n) : []);
    for (const k of ["xeng", "phan", "hoa", "kn"]) V[k] = so(w[k], 0, 1e9, V[k]);
    Object.assign(V, {
      o: ds(w.o, D.O_DAT.length),
      gat: so(w.gat, -1, 1e9, -1),
      bon: so(w.bon, 0, BON_MAX, 0),
      ngay: so(w.ngay, 0, 10, 0),
      chau: ds(w.chau, D.SO_CHAU),
      quy: so(w.quy, 0, D.SO_CHAU - 1, 4),
      lan: so(w.lan, 1, 1e6, 1),
    });
    return v;
  }
  // Ảnh đảo gửi cho bạn trong phòng, và đọc ảnh bạn gửi sang (không tin dữ liệu lạ).
  const chup = (v) => ({
    d: v.d,
    dao: v.dao,
    bay: v.bay[v.dao] || {},
    rong: v.rong.filter((r) => r.dao === v.dao).map(gonRong),
    doi: doiCua(v).map(gonRong),
    h: [v.ngay.so, v.ngay.st], // sức đánh Rồng Hoa hôm nay, cộng chung cả phòng
    b: [v.ngay.so, v.ngay.diemBay],
  });
  function moAnh(a) {
    if (!a || typeof a !== "object" || !co(D.DAO, a.dao)) return null;
    const ds = (x, n) => (Array.isArray(x) ? x.slice(0, n).map(sachRong).filter(Boolean) : []),
      bay = {};
    for (const [i, k] of Object.entries(laObj(a.bay))) if (D.CHO[i] && co(D.TRANG_TRI, k)) bay[i] = k;
    return { d: so(a.d, 0, 1e12, 0), dao: a.dao, bay, rong: ds(a.rong, MOI_DAO), doi: ds(a.doi, 5) };
  }
  const DR = {
    CAP_MAX,
    MOI_DAO,
    SO_LO,
    SAO_MAX,
    LUOT_QUAY,
    TOI_DA,
    gieo,
    canKn,
    taoRong,
    demDao,
    tenCua,
    doNo,
    chiSo,
    congHuong,
    heDep,
    lucChien,
    rongCua,
    choAn,
    vangCua,
    thu,
    giaDaoTao,
    daoTao,
    tienHoa,
    giaSao,
    nangSao,
    trungSinh,
    phongTuong,
    tha,
    themNgoc,
    thaoNgoc,
    kham,
    ghepNgoc,
    mac,
    boCua,
    giaCuong,
    cuongHoa,
    gioAp,
    datTrung,
    go,
    apNhanh,
    tiLeLai,
    loiLai,
    lai,
    danh,
    khiCon,
    taoBay,
    buocBay,
    xongBay,
    bayBan,
    doiQuai,
    soManh,
    moAi,
    doiCua,
    xongAi,
    doiThap,
    xongThap,
    doiDau,
    xongDau,
    vaoHam,
    cuaHam,
    phucHam,
    doiHam,
    quaiHam,
    heHam,
    nhatVat,
    phongHam,
    xongTranHam,
    roiHam,
    tra,
    giaTrung,
    coMon,
    moMon,
    muaTrung,
    muaNgoc,
    muaVuon,
    xongTT,
    nhanTT,
    nguon,
    raKhoi,
    thuyenVe,
    quay,
    sangNgay,
    nhanViec,
    quaNgay,
    BON_MAX,
    capVuon,
    xoi,
    buoiCho,
    bonPhan,
    gatHoa,
    moChau,
    vuonKe,
    rongHoa,
    xongHoa,
    mocCho,
    nhanMoc,
    stBan,
    bay,
    capCua,
    moi,
    batDau,
    doc,
    chup,
    moAnh,
    gonRong,
    quai,
    thuong,
    dem,
    themDiem,
  };
  if (typeof module !== "undefined") module.exports = DR;
  else goc.DR = DR;
})(globalThis);
