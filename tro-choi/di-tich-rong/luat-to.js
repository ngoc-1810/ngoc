// Di Tích Rồng: luật Giữ Tổ Rồng. Không vẽ gì. Nạp sau luat.js, thêm hàm vào DR.
((goc) => {
  const D = goc.DRD || require("./du-lieu/tat-ca.js"),
    DR = goc.DR || require("./luat.js"),
    B = 1 / 60;
  // Đường mòn cắt thành đoạn ngắn: [x, y, quãng đường từ đầu].
  const duong = D.BAN_TO.map(({ duong: d }) => {
    const m = [];
    for (let i = 0; i < d.length - 1; i++) {
      const [a, b, c, e] = [d[Math.max(0, i - 1)], d[i], d[i + 1], d[Math.min(d.length - 1, i + 2)]];
      for (let k = 0; k < 12; k++) {
        const t = k / 12;
        m.push(
          [0, 1].map(
            (q) =>
              0.5 *
              (2 * b[q] +
                (c[q] - a[q]) * t +
                (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t +
                (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t),
          ),
        );
      }
    }
    m.push([...d.at(-1)]);
    m.forEach((p, i) => (p[2] = i ? m[i - 1][2] + Math.hypot(p[0] - m[i - 1][0], p[1] - m[i - 1][1]) : 0));
    return m;
  });
  function cho(ban, s) {
    const d = duong[ban];
    let i = 1;
    while (i < d.length - 1 && d[i][2] < s) i++;
    const [a, b] = [d[i - 1], d[i]],
      k = Math.max(0, Math.min(1, (s - a[2]) / (b[2] - a[2])));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] >= a[0]];
  }
  // Kẻ cướp của màn, sinh theo số màn nên đánh lại vẫn gặp đúng bầy ấy.
  function dotTo(man) {
    const r = DR.gieo(man * 6151),
      cap = 2 + man * 2,
      bac = Math.min(4, 1 + Math.ceil(man / 5)),
      ds = Object.keys(D.LOAI).filter((k) => D.LOAI[k].bac <= bac),
      bay = Array.from({ length: 4 }, () => ds.splice(Math.floor(r() * ds.length), 1)[0]),
      so = Math.min(10, 5 + Math.ceil(man / 4)),
      kho = 0.36 + man * 0.028 + man * man * 0.0009;
    return Array.from({ length: so }, (_, w) => {
      const n = 5 + w + Math.floor(man / 6),
        q = Array.from({ length: n }, () => {
          const loai = bay[Math.floor(r() * Math.min(4, 2 + w / 2))],
            [v, m] = D.CUOP[D.LOAI[loai].dang];
          return { loai, doan: man > 14 ? 1 : 0, v, mau: Math.round(DR.chiSo(DR.quai(loai, cap)).mau * m * kho * (1 + w * 0.15)) };
        });
      if (w === so - 1) {
        const loai = bay[3];
        q.push({ loai, doan: 2, v: 42, trum: 1, mau: Math.round(DR.chiSo(DR.quai(loai, cap)).mau * kho * (5 + man * 0.12)) });
      }
      return q;
    });
  }
  // s.ta: rồng đội mình, u là ụ đang đứng (-1 là chưa đặt). s.dich: kẻ cướp đang trên đường.
  function taoTo(doi, man) {
    const { phuc } = DR.congHuong(doi);
    return {
      man,
      ban: (man - 1) % D.BAN_TO.length,
      dot: dotTo(man),
      w: 0, // sắp tới đợt mấy
      nghi: D.TO.nghi,
      cho: [], // kẻ cướp của đợt này chưa ra
      ra: 0,
      trung: D.TO.trung,
      khi: D.TO.khi,
      so: 0,
      dich: [],
      r: DR.gieo(man * 31 + 7),
      ta: doi.map((x) => {
        const c = DR.chiSo(x, phuc);
        return { x, toc: D.LOAI[x.loai].toc, danh: c.danh, chi: c.chi, u: -1, bac: 0, no: 0, hoi: 0, st: 0 };
      }),
      xong: 0, // 1 là giữ được, 2 là mất hết trứng
    };
  }
  const viTri = (s, d) => cho(s.ban, d.s),
    tamTo = (a) => D.KIEU_TO[a.toc].xa * D.TO.xa[a.bac],
    xaTo = (s, a, d) => {
      const [x, y] = D.BAN_TO[s.ban].u[a.u],
        [p, q] = viTri(s, d);
      return Math.hypot(p - x, q - y);
    };
  function datTo(s, i, u) {
    const a = s.ta[i];
    if (s.ta.some((b) => b.u === u)) return "Ụ này có rồng rồi.";
    if (a.u >= 0) return void (a.u = u); // dời chỗ thì không tốn
    if (s.khi < D.TO.gia[0]) return `Cần ${D.TO.gia[0]} long khí.`;
    s.khi -= D.TO.gia[0];
    a.u = u;
  }
  function lenBac(s, i) {
    const a = s.ta[i],
      gia = D.TO.gia[a.bac + 1];
    if (a.u < 0 || !gia) return "Rồng này đã ở bậc cao nhất.";
    if (s.khi < gia) return `Cần ${gia} long khí.`;
    s.khi -= gia;
    a.bac++;
  }
  function trungTo(s, a, d, he, ra) {
    if (d.mau <= 0) return;
    const khac = D.TOC[a.toc].khac === D.LOAI[d.loai].toc,
      chi = s.r() * 100 < a.chi,
      n = Math.max(1, Math.round(a.danh * he * D.TO.he[a.bac] * (khac ? 1.5 : 1) * (chi ? 1.75 : 1)));
    a.st += Math.min(n, d.mau);
    d.mau -= n;
    ra.push({ l: "trung", d, n, chi, toc: a.toc });
    if (d.mau <= 0) {
      s.khi += d.trum ? 40 : 9;
      ra.push({ l: "ha", d });
    }
  }
  // Tung chiêu: trúng mọi kẻ cướp trong tầm rộng, mỗi tộc thêm một tác dụng.
  function chieuTo(s, i) {
    const a = s.ta[i],
      ra = [];
    if (a.u < 0 || a.no < 100) return ra;
    a.no = 0;
    let ds = s.dich.filter((d) => xaTo(s, a, d) < tamTo(a) * 1.7).sort((x, y) => y.mau - x.mau);
    if (a.toc === "toi") ds = ds.slice(0, 1);
    ra.push({ l: "chieu", a, ds });
    for (const d of ds) {
      trungTo(s, a, d, a.toc === "toi" ? 18 : a.toc === "sam" ? 6.5 : 5, ra);
      if (a.toc === "bang") d.bang = 2.2;
      if (a.toc === "cay") d.cham = 5;
      if (a.toc === "lua") Object.assign(d, { chay: 4, chayN: a.danh * 0.5 });
      if (a.toc === "dat") d.s = Math.max(0, d.s - 130);
    }
    if (a.toc === "sang") s.trung = Math.min(D.TO.trung, s.trung + 1);
    return ra;
  }
  // Gọi đợt kế tiếp ngay, được thêm long khí theo số giây đỡ phải chờ.
  function goiDot(s) {
    if (s.xong || s.w >= s.dot.length || s.cho.length || s.nghi <= 0) return false;
    s.khi += Math.ceil(s.nghi);
    s.nghi = 0;
    return true;
  }
  // Một bước 1/60 giây. Trả về việc vừa xảy ra để màn hình diễn.
  function buocTo(s) {
    const ra = [];
    if (s.xong) return ra;
    if (s.w < s.dot.length && !s.cho.length && (s.nghi -= B) <= 0) {
      s.cho = [...s.dot[s.w++]];
      s.nghi = D.TO.nghi + 5; // đợt sau chờ thêm cho đợt này đi bớt
      ra.push({ l: "dot", n: s.w });
    }
    if (s.cho.length && (s.ra -= B) <= 0) {
      const d = s.cho.shift();
      s.ra = d.v > 100 ? 0.7 : 1;
      s.dich.push({ ...d, id: s.so++, s: 0, max: d.mau, cham: 0, bang: 0, chay: 0 });
    }
    const het = duong[s.ban].at(-1)[2];
    for (const d of s.dich) {
      if (d.chay > 0) {
        d.chay -= B;
        d.mau -= d.chayN * B;
        if (d.mau <= 0) {
          s.khi += d.trum ? 40 : 9;
          ra.push({ l: "ha", d });
          continue;
        }
      }
      d.cham -= B;
      if ((d.bang -= B) > 0) continue;
      d.s += d.v * (d.cham > 0 ? 0.55 : 1) * B;
      if (d.s >= het) {
        d.mau = 0;
        s.trung = Math.max(0, s.trung - (d.trum ? 4 : 1));
        ra.push({ l: "mat", d });
      }
    }
    for (const a of s.ta) {
      if (a.u < 0 || (a.hoi -= B) > 0) continue;
      const K = D.KIEU_TO[a.toc],
        [x, y] = D.BAN_TO[s.ban].u[a.u],
        trong = s.dich.filter((d) => d.mau > 0 && xaTo(s, a, d) < tamTo(a));
      if (!trong.length) continue;
      // nhắm con sắp tới tổ nhất, riêng Bóng Tối nhắm con khoẻ nhất
      trong.sort((p, q) => (a.toc === "toi" ? q.mau - p.mau : q.s - p.s));
      const [bx, by] = viTri(s, trong[0]),
        ds = K.no
          ? s.dich.filter((d) => d.mau > 0 && Math.hypot(viTri(s, d)[0] - bx, viTri(s, d)[1] - by) < K.no)
          : trong.slice(0, K.nhay || 1),
        giup = s.ta.some(
          (b) =>
            b !== a &&
            b.u >= 0 &&
            D.KIEU_TO[b.toc].giup &&
            Math.hypot(D.BAN_TO[s.ban].u[b.u][0] - x, D.BAN_TO[s.ban].u[b.u][1] - y) < tamTo(b),
        );
      a.hoi = K.nhip;
      a.no = Math.min(100, a.no + K.nhip * 5);
      ra.push({ l: "ban", a, ds });
      for (const d of ds) {
        trungTo(s, a, d, K.he * (giup ? 1.25 : 1), ra);
        if (K.cham) d.cham = K.cham;
        if (K.bang && !d.trum && s.r() * 100 < K.bang) d.bang = 0.9;
        if (K.chay) Object.assign(d, { chay: K.chay, chayN: a.danh * D.TO.he[a.bac] * 0.14 });
      }
    }
    s.dich = s.dich.filter((d) => d.mau > 0);
    if (!s.trung) s.xong = 2;
    else if (s.w >= s.dot.length && !s.cho.length && !s.dich.length) s.xong = 1;
    return ra;
  }
  function xongTo(v, s) {
    if (s.xong !== 1) return { sao: 0, qua: [] };
    const { man } = s,
      lanDau = man > v.to,
      sao = s.trung >= D.TO.trung ? 3 : s.trung >= 6 ? 2 : 1;
    v.to = Math.max(v.to, man);
    v.saoTo[man] = Math.max(v.saoTo[man] || 0, sao);
    DR.dem(v, "to");
    DR.themDiem(v, 20);
    const du = v.ngay.d.to <= D.TO.qua || lanDau;
    return {
      sao,
      lanDau,
      qua: DR.thuong(v, {
        vang: Math.round((200 + man * 45) * (du ? 1 : 0.4)),
        kn: 120 + man * 35,
        kim: lanDau ? 6 : 0,
        ngoc: lanDau ? Math.min(5, 1 + Math.floor(man / 7)) : 0,
        trung: lanDau && man % 5 === 0 ? (man < 15 ? [2, 3] : [3, 4]) : null,
      }),
    };
  }
  Object.assign(DR, { duongTo: duong, viTriTo: viTri, tamTo, taoTo, datTo, lenBac, chieuTo, goiDot, buocTo, xongTo });
})(globalThis);
