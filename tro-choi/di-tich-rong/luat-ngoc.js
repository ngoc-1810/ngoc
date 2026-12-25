// Di Tích Rồng: luật Đấu Ngọc. Không vẽ gì. Nạp sau luat.js, thêm hàm vào DR.
((goc) => {
  const D = goc.DRD || require("./du-lieu/tat-ca.js"),
    DR = goc.DR || require("./luat.js"),
    { rong: W, cao: H } = D.NGOC_DAU,
    CO = W * H;
  // Mỗi ô là { id, k: tộc hoặc "tim", no: 1 nếu là viên nổ }. Viên nổ dọn cả hàng lẫn cột.
  const vien = (s) => ({ id: s.so++, k: s.loai[Math.floor(s.r() * s.loai.length)], no: 0 }),
    ke = (a, b) => (Math.abs(a - b) === W || (Math.abs(a - b) === 1 && Math.floor(a / W) === Math.floor(b / W))) && b >= 0 && b < CO;
  // Các dãy từ ba viên cùng màu trở lên.
  function day(o) {
    const ra = [];
    for (const [n, dai, buoc, dau] of [
      [H, W, 1, (i) => i * W],
      [W, H, W, (i) => i],
    ])
      for (let i = 0; i < n; i++)
        for (let j = 0; j < dai;) {
          const d = [dau(i) + j * buoc];
          while (++j < dai && o[dau(i) + j * buoc].k === o[d[0]].k) d.push(dau(i) + j * buoc);
          if (d.length > 2) ra.push(d);
        }
    return ra;
  }
  const doi = (o, a, b) => {
    const m = [...o];
    [m[a], m[b]] = [m[b], m[a]];
    return m;
  };
  // Mọi nước đi được: [a, b, số viên ăn ngay].
  function nuocNgoc(s) {
    const ra = [];
    for (let a = 0; a < CO; a++)
      for (const b of [a + 1, a + W])
        if (ke(a, b)) {
          const d = day(doi(s.o, a, b));
          if (d.length) ra.push([a, b, d.flat().length]);
        }
    return ra;
  }
  function xao(s) {
    do s.o = Array.from({ length: CO }, () => vien(s));
    while (day(s.o).length || !nuocNgoc(s).length);
  }
  function dichNgoc(tang, w) {
    const r = DR.gieo(tang * 4421 + w * 97),
      cap = 2 + Math.round(tang * 1.6),
      cuoi = w === D.NGOC_DAU.dot - 1,
      ds = Object.keys(D.LOAI).filter((k) => D.LOAI[k].bac <= Math.min(4, 1 + Math.ceil(tang / 4))),
      n = Math.min(3, 1 + Math.floor((tang + w) / 4)),
      kho = 0.3 + tang * 0.045 + tang * tang * 0.002;
    return Array.from({ length: n }, (_, i) => {
      const trum = cuoi && !i,
        x = DR.quai(ds[Math.floor(r() * ds.length)], cap, trum ? { trum: 1 } : {}),
        c = DR.chiSo(x),
        nhip = 2 + Math.floor(r() * 2),
        mau = Math.round(c.mau * kho * (trum ? 1.9 : 1));
      return {
        x,
        toc: D.LOAI[x.loai].toc,
        mau,
        max: mau,
        danh: Math.round(c.danh * kho * 3 * (trum ? 1.4 : 1)),
        nhip,
        cho: nhip + (i % 2),
      };
    });
  }
  function taoNgoc(ds, tang, r = Math.random) {
    const { phuc } = DR.congHuong(ds),
      ta = ds.map((x) => {
        const c = DR.chiSo(x, phuc);
        return { x, toc: D.LOAI[x.loai].toc, danh: c.danh, chi: c.chi, mau: c.mau, no: 0, st: 0 };
      }),
      // năm màu: tộc của đội trước, thiếu thì thêm tộc khác cho đủ
      loai = [...new Set([...ta.map((a) => a.toc), ...Object.keys(D.TOC)])].slice(0, 5),
      s = { tang, r, so: 0, loai: [...loai, "tim"], ta, w: 0, che: 0, nham: 0, luot: 0, xong: 0 };
    s.max = s.mau = ta.reduce((n, a) => n + a.mau, 0);
    s.dich = dichNgoc(tang, 0);
    xao(s);
    return s;
  }
  function trungNgoc(s, a, d, he, ra) {
    if (!d || d.mau <= 0) return;
    const khac = D.TOC[a.toc].khac === d.toc,
      chi = s.r() * 100 < a.chi,
      n = Math.max(1, Math.round(a.danh * he * (0.9 + s.r() * 0.2) * (khac ? 1.5 : 1) * (chi ? 1.75 : 1)));
    if ("st" in a) a.st += Math.min(n, d.mau);
    d.mau = Math.max(0, d.mau - n);
    ra.push({ l: "trung", a: s.ta.indexOf(a), d: s.dich.indexOf(d), n, toc: a.toc, khac, chi });
  }
  const nhamNgoc = (s) => (s.dich[s.nham]?.mau > 0 ? s.dich[s.nham] : s.dich.find((d) => d.mau > 0));
  function hoiNgoc(s, n, ra) {
    n = Math.min(s.max - s.mau, Math.round(n));
    if (n > 0) ra.push({ l: "hoi", n, mau: (s.mau += n) });
  }
  // Hết địch thì sang đợt kế, hết đợt thì thắng.
  function sangDot(s, ra) {
    if (s.xong || s.dich.some((d) => d.mau > 0)) return;
    if (++s.w >= D.NGOC_DAU.dot) return void (s.xong = 1);
    s.dich = dichNgoc(s.tang, s.w);
    s.nham = 0;
    ra.push({ l: "dot", w: s.w });
  }
  // Đổi hai viên kề nhau. Trả về null nếu không ăn được, nếu ăn thì trả các việc để diễn lần lượt.
  function doiNgoc(s, a, b) {
    if (s.xong || !ke(a, b)) return null;
    let o = doi(s.o, a, b),
      ds = day(o),
      lien = 0,
      cham = [b, a];
    if (!ds.length) return null;
    const ra = [{ l: "ban", o: [...o] }],
      an = {};
    while (ds.length) {
      const bo = new Set(ds.flat()),
        giu = new Map();
      lien += ds.length;
      for (const d of ds) if (d.length > 3) giu.set(cham.find((i) => d.includes(i)) ?? d[d.length >> 1], o[d[0]].k);
      // viên nổ kéo theo cả hàng lẫn cột, gặp viên nổ khác thì nổ dây chuyền
      for (const i of bo)
        if (o[i].no) for (let j = 0; j < CO; j++) if (Math.floor(j / W) === Math.floor(i / W) || j % W === i % W) bo.add(j);
      for (const i of bo) an[o[i].k] = (an[o[i].k] || 0) + 1;
      ra.push({ l: "an", bo: [...bo].map((i) => o[i].id), lien });
      o = o.map((x, i) => (giu.has(i) ? { id: s.so++, k: giu.get(i), no: 1 } : bo.has(i) ? null : x));
      for (let c = 0; c < W; c++) {
        const cot = [];
        for (let h = 0; h < H; h++) if (o[h * W + c]) cot.push(o[h * W + c]);
        while (cot.length < H) cot.unshift(vien(s));
        cot.forEach((x, h) => (o[h * W + c] = x));
      }
      ra.push({ l: "ban", o: [...o] });
      cham = [];
      ds = day(o);
    }
    s.o = o;
    s.luot++;
    // ---------- Đội mình ra đòn ----------
    const he = 1 + (lien - 1) * 0.25;
    for (const [k, n] of Object.entries(an)) {
      if (k === "tim") {
        hoiNgoc(s, s.max * D.NGOC_DAU.hoiTim * (n / 3) * he, ra);
        continue;
      }
      const doiK = s.ta.filter((x) => x.toc === k);
      // màu không có rồng nào thì cả đội góp một đòn nhẹ
      if (!doiK.length) {
        const chung = { toc: k, chi: 0, danh: (s.ta.reduce((t, x) => t + x.danh, 0) / s.ta.length) * 0.4 };
        trungNgoc(s, chung, nhamNgoc(s), (n / 3) * he, ra);
      }
      for (const x of doiK) {
        x.no = Math.min(100, x.no + n * 5);
        if (n > 4) for (const d of s.dich) trungNgoc(s, x, d, (n / 5) * he, ra);
        else trungNgoc(s, x, nhamNgoc(s), (n / 3) * he, ra);
      }
    }
    for (const x of s.ta) x.no = Math.min(100, x.no + 3 + lien);
    // ---------- Địch đánh lại ----------
    for (const d of s.dich) {
      if (d.mau <= 0 || --d.cho > 0) continue;
      d.cho = d.nhip;
      const n = Math.round(d.danh * (0.9 + s.r() * 0.2) * (s.che ? 0.4 : 1));
      s.mau = Math.max(0, s.mau - n);
      ra.push({ l: "dich", d: s.dich.indexOf(d), n, mau: s.mau });
    }
    if (s.che) s.che--;
    if (!s.mau) s.xong = 2;
    sangDot(s, ra);
    if (!s.xong && !nuocNgoc(s).length) {
      xao(s);
      ra.push({ l: "xao" }, { l: "ban", o: [...s.o] });
    }
    return ra;
  }
  // Tung chiêu của rồng thứ i: không mất lượt.
  function chieuNgoc(s, i) {
    const a = s.ta[i],
      ra = [];
    if (s.xong || !a || a.no < 100) return null;
    const K = D.CHIEU_NGOC[a.toc];
    a.no = 0;
    ra.push({ l: "chieu", a: i, toc: a.toc });
    if (K.don) trungNgoc(s, a, nhamNgoc(s), K.don, ra);
    if (K.st) for (const d of s.dich) trungNgoc(s, a, d, K.st, ra);
    if (K.hoi) hoiNgoc(s, s.max * K.hoi, ra);
    if (K.cho) for (const d of s.dich) d.cho += K.cho;
    if (K.che) s.che = K.che;
    if (K.tim) {
      // chỉ đổi những viên không làm tự nổ dãy
      let con = K.tim;
      for (let lan = 0; con && lan < 80; lan++) {
        const j = Math.floor(s.r() * CO),
          o = [...s.o];
        if (o[j].k === "tim") continue;
        o[j] = { id: s.so++, k: "tim", no: 0 };
        if (day(o).length) continue;
        s.o = o;
        con--;
      }
      if (!nuocNgoc(s).length) xao(s);
      ra.push({ l: "ban", o: [...s.o] });
    }
    sangDot(s, ra);
    return ra;
  }
  function xongNgoc(v, s) {
    if (s.xong !== 1) return { sao: 0, qua: [] };
    v.dn++;
    DR.dem(v, "dn");
    DR.themDiem(v, 20);
    const t = v.dn,
      qua = DR.thuong(v, {
        vang: 150 + t * 40,
        kn: 120 + t * 32,
        kim: t % 3 ? 0 : 10,
        ngoc: Math.min(5, 1 + Math.floor(t / 6)),
        trung: t % 5 || t === D.NGOC_DAU.thanQuy ? null : [2, 4],
        loai: t === D.NGOC_DAU.thanQuy ? "thanquy" : null,
      });
    return { sao: 3, qua };
  }
  Object.assign(DR, { ngocKe: ke, dayNgoc: day, nuocNgoc, dichNgoc, taoNgoc, doiNgoc, chieuNgoc, xongNgoc });
})(globalThis);
