// Bá Vô: vật liệu thật cho mức Trung và Cao (đất, gạch, gỗ, lá, nước, sơn xe). Mức Thấp không dùng tệp này.
// Ảnh lấy ở tro-choi/do-hoa. Tải hỏng thì `co` là false và mọi thứ vẽ theo kiểu hình khối trong san.js, xe.js.
window.BVThat = (() => {
  const { HET } = BVNet,
    KHO = "../do-hoa/",
    TAM = ["co", "co-kho", "la", "dat", "soi", "cat", "da", "tuyet"];
  const bat = () => MucHinh.muc !== "thap";
  let kho = null,
    dang = null;
  const giay = (w, h = w) => {
    const c = document.createElement("canvas");
    c.width = Math.round(w);
    c.height = Math.round(h);
    return [c, c.getContext("2d")];
  };
  const tai = (ten) =>
    new Promise((ok, hong) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = hong;
      i.src = KHO + ten + ".webp";
    });
  // cắt một ô trong ảnh dải (mỗi ô 512 điểm xếp dọc)
  const o = (anh, i, co) => {
    const [c, g] = giay(co);
    g.drawImage(anh, 0, i * 512, 512, 512, 0, 0, co, co);
    return c;
  };
  // cành lá: màu ở cay.webp, hình cắt ở cay-a.webp (trắng là lá)
  function canh(mau, cat, i) {
    const [c, g] = giay(256),
      a = o(cat, i, 256),
      d = a.getContext("2d").getImageData(0, 0, 256, 256);
    g.drawImage(o(mau, i, 256), 0, 0);
    const m = g.getImageData(0, 0, 256, 256);
    for (let k = 0; k < m.data.length; k += 4) m.data[k + 3] = d.data[k];
    g.putImageData(m, 0, 0);
    return c;
  }
  // mặt nước: đổi ảnh hướng sóng thành ảnh sáng tối, nắng từ góc trên trái
  function song(anh) {
    const [c, g] = giay(256);
    g.drawImage(anh, 0, 0, 256, 256);
    const m = g.getImageData(0, 0, 256, 256),
      p = m.data;
    for (let k = 0; k < p.length; k += 4) {
      const v = (128 - p[k]) * 0.8 + (p[k + 1] - 128) * 0.8;
      p[k] = p[k + 1] = p[k + 2] = v > 0 ? 255 : 0;
      p[k + 3] = Math.min(255, v > 0 ? v * v * 0.09 : -v * 2.2);
    }
    g.putImageData(m, 0, 0);
    return c;
  }
  const nap = () =>
    (dang ??= Promise.all([...TAM, "xay", "cay", "cay-a", "nuoc", "khoi"].map(tai))
      .then((a) => {
        const k = Object.fromEntries(TAM.map((t, i) => [t, a[i]])),
          [xay, cay, cat, nuoc, khoi] = a.slice(TAM.length);
        ["tam", "ton", "van", "xi", "gach", "vua", "thep"].forEach((t, i) => (k[t] = o(xay, i, 512)));
        k.canh = [4, 5, 7].map((i) => canh(cay, cat, i));
        k.thong = canh(cay, cat, 8);
        k.song = song(nuoc);
        k.khoi = khoi;
        kho = k;
      })
      .catch(() => {
        dang = null; // lần mở trận sau thử tải lại
      }));

  // Phủ ảnh `ten` lên một vùng. co: cạnh một viên ảnh, mau + do: ngả màu, toi: làm tối (0..1)
  function phu(a, ten, x, y, w, h, { co = 256, mau = null, do_ = 0.5, toi = 0, lx = 0, ly = 0 } = {}) {
    const im = kho[ten],
      p = a.createPattern(im, "repeat");
    p.setTransform(new DOMMatrix().translate(x + lx, y + ly).scale(co / im.width));
    a.save();
    a.beginPath();
    a.rect(x, y, w, h);
    a.clip();
    a.fillStyle = p;
    a.fillRect(x, y, w, h);
    if (mau) {
      a.globalAlpha = do_;
      a.globalCompositeOperation = "color";
      a.fillStyle = mau;
      a.fillRect(x, y, w, h);
      a.globalAlpha = do_ * 0.55;
      a.globalCompositeOperation = "soft-light";
      a.fillRect(x, y, w, h);
    }
    if (toi) {
      a.globalAlpha = Math.abs(toi);
      a.globalCompositeOperation = toi > 0 ? "multiply" : "screen";
      a.fillStyle = toi > 0 ? "#1c1820" : "#fff4e0";
      a.fillRect(x, y, w, h);
    }
    a.restore();
  }
  const ng = (i) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  // Mặt nạ loang lổ: `luong` càng lớn thì mảng càng nhiều
  function loang(w, h, o_, luong, hat) {
    const cw = Math.ceil(w / 14),
      ch = Math.ceil(h / 14),
      [c, g] = giay(cw, ch),
      m = g.createImageData(cw, ch),
      em = (x) => x * x * (3 - 2 * x),
      nh = (x, y) => {
        const i = Math.floor(x),
          j = Math.floor(y),
          u = em(x - i),
          v = em(y - j),
          q = (a, b) => ng(a + b * 57 + hat);
        return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
      };
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const X = (x * 14) / o_,
          Y = (y * 14) / o_,
          v = nh(X, Y) * 0.6 + nh(X * 2.3, Y * 2.3) * 0.27 + nh(X * 6, Y * 6) * 0.13;
        m.data[(y * cw + x) * 4 + 3] = Math.max(0, Math.min(255, (v - 1 + luong) * 1500));
      }
    g.putImageData(m, 0, 0);
    return c;
  }
  // Trải thêm một lớp đất khác lên trên theo mảng loang lổ
  function lop(a, ten, w, h, luong, hat, tu = {}) {
    const [c, g] = giay(w, h);
    phu(g, ten, 0, 0, w, h, tu);
    g.globalCompositeOperation = "destination-in";
    g.imageSmoothingQuality = "high";
    g.drawImage(loang(w, h, tu.o ?? 190, luong, hat), 0, 0, w, h);
    a.globalAlpha = tu.mo ?? 1;
    a.drawImage(c, 0, 0);
    a.globalAlpha = 1;
  }

  // ---------- Mặt đất từng sân: (a, w, h, K) ----------
  const DAT = {
    co(a, w, h) {
      phu(a, "dat", 0, 0, w, h, { co: 420, mau: "#c79a5c", do_: 0.55, toi: -0.2 });
      lop(a, "cat", w, h, 0.5, 9, { co: 380, mau: "#cda468", do_: 0.5, mo: 0.45 });
      lop(a, "co", w, h, 0.47, 3, { co: 300, mau: "#7d9a45", do_: 0.5, toi: -0.12 });
      lop(a, "co-kho", w, h, 0.4, 40, { co: 300, mo: 0.8, toi: -0.08 });
    },
    van(a, w, h, K) {
      const cao = K / 2;
      for (let y = 0, j = 0; y < h; y += cao, j++)
        for (let x = -ng(j) * K * 4, i = 0; x < w; i++) {
          const dai = K * (3 + ng(j * 13 + i) * 2.5),
            q = ng(j * 31 + i * 7);
          a.save();
          a.translate(x + dai, y);
          a.rotate(Math.PI / 2);
          phu(a, "van", 0, 0, cao, dai, {
            co: K * 3.9,
            lx: -((q * 8) | 0) * K * 0.49,
            ly: q * 400,
            mau: "#a98458",
            do_: 0.6,
            toi: 0.22 + q * 0.24,
          });
          a.restore();
          a.fillStyle = "rgba(255,240,214,.16)";
          a.fillRect(x, y + 1, dai, 1.5);
          a.fillStyle = "rgba(24,14,10,.72)";
          a.fillRect(x, y + cao - 2.4, dai, 2.4);
          a.fillRect(x + dai - 2, y, 2, cao);
          for (const d of [6, dai - 8])
            for (const v of [7, cao - 9]) ((a.fillStyle = "rgba(30,22,20,.75)"), a.beginPath(), a.arc(x + d, y + v, 1.7, 0, HET), a.fill());
          x += dai;
        }
      lop(a, "vua", w, h, 0.42, 21, { co: 400, mau: "#33413f", do_: 0.8, toi: 0.6, mo: 0.3, o: 260 });
    },
    tuyet(a, w, h) {
      phu(a, "tuyet", 0, 0, w, h, { co: 520, toi: 0.07 });
      lop(a, "soi", w, h, 0.33, 5, { co: 330, mau: "#8d98a6", do_: 0.7, mo: 0.75 });
      lop(a, "tuyet", w, h, 0.45, 61, { co: 300, mau: "#a9c4dc", do_: 0.9, toi: 0.16, mo: 0.55 });
    },
    betong(a, w, h, K) {
      const k = K * 4;
      for (let y = 0; y < h; y += k)
        for (let x = 0; x < w; x += k) {
          const q = ng(x * 3 + y);
          phu(a, q > 0.5 ? "xi" : "vua", x, y, k, k, { co: 330, lx: q * 300, mau: "#a3937c", do_: 0.6, toi: 0.18 + q * 0.16 });
          a.fillStyle = "rgba(30,24,20,.6)";
          a.fillRect(x, y, k, 3);
          a.fillRect(x, y, 3, k);
          a.fillStyle = "rgba(255,246,228,.22)";
          a.fillRect(x + 3, y + 3, k, 1.6);
          a.fillRect(x + 3, y + 3, 1.6, k);
        }
      lop(a, "dat", w, h, 0.42, 14, { co: 300, toi: -0.05, mo: 0.85 });
      lop(a, "co-kho", w, h, 0.34, 33, { co: 280 });
      for (const x of [w * 0.34, w * 0.66])
        for (let y = 20; y < h; y += 74) ((a.fillStyle = "rgba(230,190,90,.42)"), a.fillRect(x - 5, y, 10, 42));
    },
    da(a, w, h, K) {
      a.fillStyle = "#1d1926";
      a.fillRect(0, 0, w, h);
      const c = K * 0.75;
      for (let y = 0, j = 0; y < h; y += c, j++)
        for (let x = -(j & 1) * c * 0.6, i = 0; x < w; i++) {
          const r = c * (0.95 + ng(j * 17 + i) * 0.75),
            q = ng(j * 91 + i * 3);
          a.save();
          a.beginPath();
          a.roundRect(x + 2, y + 2, r - 4, c - 4, 6);
          a.clip();
          phu(a, "da", x, y, r, c, { co: 340, lx: q * 340, ly: q * 777, mau: "#6f6788", do_: 0.55, toi: 0.3 + q * 0.24 });
          a.fillStyle = "rgba(230,220,255,.16)";
          a.fillRect(x + 2, y + 2, r - 4, 2);
          a.fillStyle = "rgba(10,6,18,.4)";
          a.fillRect(x + 2, y + c - 5, r - 4, 3);
          a.restore();
          x += r;
        }
      lop(a, "co", w, h, 0.36, 8, { co: 280, toi: 0.4, mo: 0.8 });
      for (const [x, y] of [
        [0.27, 0.24],
        [0.73, 0.76],
        [0.27, 0.8],
        [0.73, 0.2],
        [0.5, 0.5],
      ]) {
        const r = K * 4.5,
          q = a.createRadialGradient(x * w, y * h, 0, x * w, y * h, r);
        q.addColorStop(0, "rgba(255,190,100,.34)");
        q.addColorStop(1, "rgba(255,190,100,0)");
        a.fillStyle = q;
        a.fillRect(x * w - r, y * h - r, r * 2, r * 2);
      }
    },
    ruong(a, w, h, K) {
      phu(a, "co", 0, 0, w, h, { co: 300, mau: "#8a9a3c", do_: 0.55, toi: -0.08 });
      for (let y = -K, j = 0; y < h + K; y += K * 1.55, j++) {
        const f = (x) => y + Math.sin((x / w) * 13.9 + j * 1.3) * K * 0.42;
        // hàng lúa
        for (let v = 0.3; v < 1.45; v += 0.19)
          for (let x = ng(j + v) * 8; x < w; x += 6.5) {
            const q = ng(x * 3 + j * 77 + v * 31),
              x1 = x + (q - 0.5) * 7,
              y1 = f(x) + v * K - 7 - q * 6;
            a.strokeStyle = `hsla(${58 + q * 26 - (j & 1) * 8},${46 + q * 14}%,${27 + q * 24}%,.85)`;
            a.lineWidth = 1.5;
            a.beginPath();
            a.moveTo(x, f(x) + v * K);
            a.lineTo(x1, y1);
            a.stroke();
          }
        // bờ ruộng
        const p = a.createPattern(kho.dat, "repeat");
        for (const [d, day, m] of [
          [3, 15, "rgba(18,14,6,.45)"],
          [0, 12, p],
          [-4, 2, "rgba(255,236,190,.28)"],
        ]) {
          a.strokeStyle = m;
          a.lineWidth = day;
          a.beginPath();
          for (let x = 0; x <= w; x += 16) a.lineTo(x, f(x) + d);
          a.stroke();
        }
      }
    },
    gom(a, w, h) {
      phu(a, "soi", 0, 0, w, h, { co: 420, mau: "#b3714a", do_: 0.75, toi: -0.05 });
      lop(a, "dat", w, h, 0.5, 17, { co: 360, mau: "#94583a", do_: 0.7, mo: 0.8 });
      lop(a, "la", w, h, 0.3, 44, { co: 300, mo: 0.7 });
    },
  };

  // ---------- Khối tường: (a, kiểu, màu, bản thứ i, K, CAO). Mặt trên K × K, hông trước cao CAO ----------
  const TUONG = {
    da: ["da", 150, 0.35, 9],
    gach: ["gach", 132, 0.8, 2, 0.24],
    go: ["van", 150, 0.75, 2, 0.24],
    thung: ["ton", 92, 0.75, 2],
    bang: ["tuyet", 120, 0.8, 8],
    thep: ["xi", 120, 0.35, 4],
  };
  function khoi(a, kieu, m, i, K, CAO, tuyet) {
    const c = kieu === "thung" ? [m, "#b04a34", "#c08a2c"][i] : m,
      [ten, co, do_, r, toi = -0.06] = TUONG[kieu];
    a.save();
    a.beginPath();
    a.roundRect(0, 0, K, K + CAO, r);
    a.clip();
    phu(a, ten, 0, K, K, CAO, { co, mau: c, do_, lx: i * 47, ly: i * 23, toi: 0.5 });
    phu(a, ten, 0, 0, K, K, { co, mau: c, do_, lx: i * 47, ly: i * 31, toi });
    const sangToi = (x, y, x1, y1, p, q) => {
      const s = a.createLinearGradient(x, y, x1, y1);
      s.addColorStop(0, p);
      s.addColorStop(1, q);
      a.fillStyle = s;
    };
    sangToi(0, 0, K, K, "rgba(255,246,220,.26)", "rgba(20,12,26,.2)");
    a.fillRect(0, 0, K, K);
    sangToi(0, K, 0, K + CAO, "rgba(14,8,18,.1)", "rgba(14,8,18,.62)");
    a.fillRect(0, K, K, CAO);
    if (kieu === "go") {
      // nẹp gỗ quanh thùng, có bóng đổ
      for (const [x, y, w, h] of [
        [0, 0, K, 8],
        [0, K - 9, K, 9],
        [0, 0, 8, K],
        [K - 8, 0, 8, K],
      ]) {
        a.fillStyle = "rgba(14,8,6,.4)";
        a.fillRect(x + 1, y + 2, w, h);
        phu(a, "van", x, y, w, h, { co: 110, mau: c, do_: 0.75, lx: x + 9, toi: 0.08 });
      }
      for (const x of [4, K - 4])
        for (const y of [4, K - 5]) ((a.fillStyle = "#2b2422"), a.beginPath(), a.arc(x, y, 1.6, 0, HET), a.fill());
    } else if (kieu === "bang") {
      a.fillStyle = "rgba(120,200,240,.3)";
      a.fillRect(0, 0, K, K + CAO);
      a.strokeStyle = "rgba(255,255,255,.75)";
      a.lineWidth = 1.2;
      a.beginPath();
      for (let j = 0; j < 4; j++) {
        a.moveTo(ng(i * 9 + j) * K, 0);
        a.lineTo(ng(i * 7 + j + 3) * K, ng(i + j * 5) * K);
        a.lineTo(ng(i * 5 + j + 9) * K, K + CAO);
      }
      a.stroke();
    } else if (kieu === "thep") {
      for (const x of [7, K - 7])
        for (const y of [7, K - 7]) ((a.fillStyle = "rgba(24,20,22,.8)"), a.beginPath(), a.arc(x, y, 2.6, 0, HET), a.fill());
      const q = a.createRadialGradient(K * 0.7, K * 0.3, 0, K * 0.7, K * 0.3, K * 0.4);
      q.addColorStop(0, "rgba(140,70,30,.45)");
      q.addColorStop(1, "rgba(140,70,30,0)");
      a.fillStyle = q;
      a.fillRect(0, 0, K, K);
    } else if (kieu === "da" && i) {
      a.save();
      a.globalAlpha = 0.55;
      a.beginPath();
      a.ellipse(K * 0.7, K * 0.74, K * 0.24, K * 0.17, 0.4, 0, HET);
      a.clip();
      phu(a, "co", 0, 0, K, K, { co: 120 });
      a.restore();
    }
    if (tuyet || kieu === "bang") {
      a.fillStyle = "#f4f9fd";
      a.beginPath();
      a.moveTo(0, 0);
      a.lineTo(K, 0);
      for (let x = K; x >= 0; x -= 7) a.lineTo(x, 7 + ng(x + i * 9) * 9);
      a.fill();
    }
    // mép sáng phía trên, khe tối nơi mặt trên gặp hông
    a.fillStyle = "rgba(255,250,232,.42)";
    a.fillRect(0, 0, K, 1.6);
    a.fillRect(0, K - 1.6, K, 1.4);
    a.strokeStyle = "rgba(16,10,16,.55)";
    a.lineWidth = 1.4;
    a.beginPath();
    a.roundRect(0.7, 0.7, K - 1.4, K + CAO - 1.4, r);
    a.stroke();
    a.restore();
  }
  // Tán lá nhìn từ trên xuống: cành xếp nhiều tầng, tầng dưới tối, ngọn sáng. Gốc toạ độ ở tâm.
  function tan(a, R, i, { mau = null, thong = false, tuyet = false } = {}) {
    const tang = [
      [15, 0.62, 0.8, 0.62],
      [13, 0.42, 0.74, 0.38],
      [10, 0.22, 0.64, 0.16],
      [7, 0.06, 0.5, 0],
    ];
    const [c, g] = giay(R * 2.6);
    tang.forEach(([n, xa, dai, toi], k) => {
      const [c1, g1] = giay(c.width);
      g1.translate(c.width / 2, c.width / 2);
      for (let j = 0; j < n; j++) {
        const goc = ((j + ng(i * 7 + j + k * 13) * 0.7) / n) * HET,
          d = R * dai * (0.85 + ng(j + i * 11) * 0.3);
        g1.save();
        g1.rotate(goc);
        g1.translate(0, R * (xa - 0.22));
        g1.drawImage(thong ? kho.thong : kho.canh[(i + (j % 3 === 0)) % 3], -d / 2, 0, d, d);
        g1.restore();
      }
      g1.setTransform(1, 0, 0, 1, 0, 0);
      const [goc_, gg] = giay(c.width); // hình lá gốc, để cắt lại sau khi nhuộm màu
      gg.drawImage(c1, 0, 0);
      g1.globalCompositeOperation = "source-atop";
      if (mau) {
        g1.globalCompositeOperation = "color";
        g1.globalAlpha = 0.45;
        g1.fillStyle = mau;
        g1.fillRect(0, 0, c.width, c.width);
        g1.globalAlpha = 1;
        g1.globalCompositeOperation = "destination-in";
        g1.drawImage(goc_, 0, 0);
        g1.globalCompositeOperation = "source-atop";
      }
      g1.fillStyle = toi ? `rgba(8,14,10,${toi})` : tuyet ? "rgba(240,248,255,.62)" : "rgba(255,246,170,.16)";
      g1.fillRect(0, 0, c.width, c.width);
      g.shadowColor = "rgba(4,8,4,.6)";
      g.shadowBlur = R * 0.1;
      g.shadowOffsetY = R * 0.05;
      g.drawImage(c1, 0, 0);
    });
    a.drawImage(c, -c.width / 2, -c.height / 2);
  }

  // ---------- Sơn xe: phủ vân kim loại, vệt xước, mép sáng và khe tối lên hình đã vẽ ----------
  function son(c) {
    const w = c.width,
      g = c.getContext("2d"),
      [d, gd] = giay(w),
      [v, gv] = giay(w);
    gd.drawImage(c, 0, 0);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = 0.5;
    g.globalCompositeOperation = "hard-light";
    gv.drawImage(kho.thep, 0, 0, w, w);
    gv.globalCompositeOperation = "multiply";
    gv.fillStyle = "#a8a29c";
    gv.fillRect(0, 0, w, w);
    gv.globalCompositeOperation = "destination-in";
    gv.drawImage(d, 0, 0);
    g.drawImage(v, 0, 0);
    // mép: phần hình ló ra khi dịch đi vài điểm thì sáng (trên) hoặc tối (dưới)
    for (const [lech, mau] of [
      [w * 0.014, "rgba(255,250,235,.55)"],
      [-w * 0.02, "rgba(10,6,12,.6)"],
    ]) {
      const [m, gm] = giay(w);
      gm.drawImage(d, 0, 0);
      gm.globalCompositeOperation = "destination-out";
      gm.drawImage(d, lech * 0.4, lech);
      gm.globalCompositeOperation = "source-in";
      gm.fillStyle = mau;
      gm.fillRect(0, 0, w, w);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-atop";
      g.drawImage(m, 0, 0);
    }
    // vệt xước lộ thép, vài đường mảnh
    g.globalAlpha = 1;
    g.strokeStyle = "rgba(226,222,214,.4)";
    g.lineWidth = w * 0.0035;
    g.beginPath();
    for (let i = 0; i < 26; i++) {
      const x = ng(i) * w,
        y = ng(i + 40) * w,
        q = ng(i + 80) * 6;
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(q) * w * 0.035, y + Math.sin(q) * w * 0.035);
    }
    g.stroke();
    // bụi đất bám
    gv.globalCompositeOperation = "source-over";
    gv.clearRect(0, 0, w, w);
    gv.drawImage(loang(w, w, w * 0.13, 0.47, 71), 0, 0, w, w);
    gv.globalCompositeOperation = "source-in";
    gv.fillStyle = "rgba(104,80,54,.42)";
    gv.fillRect(0, 0, w, w);
    g.drawImage(v, 0, 0);
    g.restore();
  }
  return {
    nap,
    bat,
    phu,
    khoi,
    tan,
    son,
    DAT,
    giay,
    get kho() {
      return kho;
    },
    get co() {
      return !!kho && bat();
    },
  };
})();
