// Bá Vô: hình sân đấu. Mỗi bản đồ có mặt đất, tường, gạch và bụi cây riêng, vẽ sẵn một lần thành ảnh rồi mỗi khung chỉ dán lại.
// Muốn đổi bản đồ nào thì sửa KIEU của nó ở dưới.
window.BVSan = (() => {
  const D = BVD,
    { W, H } = D,
    { HET, DOI, pha, dam, sang, hop, hinh, tron, bong } = BVNet,
    LE = 3, // số ô cây cối ngoài rìa sân
    K = 56, // điểm ảnh một ô của ảnh vẽ sẵn
    NHA = [
      [2.5, H / 2],
      [W - 2.5, H / 2],
    ];
  // dat: kiểu mặt đất. t: tường không phá được. g: tường bắn thủng. ria: thứ mọc ngoài sân.
  const KIEU = {
    lang: { dat: "co", t: ["da", "#b9b3a6"], g: ["gach", "#d1703f"], ria: "cay" },
    cang: { dat: "van", t: ["thung", "#2f7fa8"], g: ["go", "#c98f4e"], ria: "nuoc" },
    tuyet: { dat: "tuyet", t: ["bang", "#8fd0ee"], g: ["gach", "#b5695a", 1], ria: "thong" },
    phe: { dat: "betong", t: ["thep", "#a9a294"], g: ["gach", "#a8603f"], ria: "cay" },
    ruong: { dat: "ruong", t: ["da", "#a8a48f"], g: ["go", "#c9a45e"], ria: "cay" },
    gom: { dat: "gom", t: ["gach", "#9a5a48"], g: ["chum", "#b8603a"], ria: "cay" },
    kho: { dat: "kho", t: ["thep", "#8f97a5"], g: ["go", "#a08a5c"], ria: "cay" },
    sen: { dat: "sen", t: ["da", "#9fb0a0"], g: ["go", "#b98a52"], ria: "cay" },
    dem: { dat: "da", t: ["da", "#7f78a0"], g: ["gach", "#8d4f78"], ria: "cay" },
  };
  const C = Math.cos,
    S = Math.sin;
  const ngau = (i) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const giay = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  };
  const net = (a, mau, day, ...d) => {
    a.strokeStyle = mau;
    a.lineWidth = day;
    a.lineCap = "round";
    a.lineJoin = "round";
    a.beginPath();
    d.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)));
    a.stroke();
  };
  const loang = (a, x, y, r, mau) => {
    // đốm màu tan dần ra mép
    const q = a.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, mau);
    q.addColorStop(1, mau.slice(0, 7) + "00");
    a.fillStyle = q;
    a.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const nhumCo = (a, x, y, mau, to = 1) => {
    for (let i = -2; i <= 2; i++)
      net(a, i & 1 ? mau : sang(mau, 0.18), 2.4 * to, [x + i * 2.4 * to, y], [x + i * 4.6 * to, y - (10 - Math.abs(i) * 2) * to]);
  };
  const hoa = (a, x, y, mau) => {
    for (let i = 0; i < 5; i++) tron(a, x + Math.cos((i * HET) / 5) * 3.4, y + Math.sin((i * HET) / 5) * 3.4, 2.6, mau, 0);
    tron(a, x, y, 2.2, "#ffe27a", 0);
  };

  // ---------- Mặt đất: hàm nhận (a, B, w, h), vẽ từ góc sân, đã nhân K ----------
  const DAT = {
    co(a, B, w, h) {
      a.fillStyle = B.nen[0];
      a.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++)
        loang(a, ngau(i) * w, ngau(i + 200) * h, 60 + ngau(i + 400) * 130, (i % 3 ? "#b98f52" : "#f0d59a") + "66");
      for (let i = 0; i < 46; i++) {
        // thảm cỏ
        const x = ngau(i + 31) * w,
          y = ngau(i + 77) * h,
          r = 26 + ngau(i + 5) * 46;
        for (let j = 0; j < 7; j++)
          tron(
            a,
            x + (ngau(i * 9 + j) - 0.5) * r * 1.7,
            y + (ngau(i * 9 + j + 50) - 0.5) * r,
            r * (0.35 + ngau(i + j) * 0.3),
            j & 1 ? "#93b457" : "#86a94e",
            0,
            r * 0.32,
          );
        for (let j = 0; j < 8; j++) nhumCo(a, x + (ngau(i * 7 + j) - 0.5) * r * 2, y + (ngau(i * 7 + j + 90) - 0.5) * r * 1.2, B.co, 0.8);
        if (i % 3 === 0) hoa(a, x + 9, y - 5, ["#ffffff", "#ff9ab0", "#ffd24a"][((i % 9) / 3) | 0]);
      }
      for (let i = 0; i < 230; i++) {
        const x = ngau(i + 600) * w,
          y = ngau(i + 900) * h,
          r = 2 + ngau(i + 7) * 4;
        tron(a, x + 1.5, y + 2, r, "#8a673a66", 0, r * 0.7);
        tron(a, x, y, r, i & 1 ? "#c7a87a" : "#efe0be", 0, r * 0.75);
      }
    },
    van(a, B, w, h) {
      const cao = K / 2;
      for (let y = 0, j = 0; y < h; y += cao, j++)
        for (let x = -ngau(j) * K * 4, i = 0; x < w; i++) {
          const dai = K * (3 + ngau(j * 13 + i) * 2.5),
            q = ngau(j * 31 + i * 7),
            m = pha(q > 0.5 ? "#c9ab82" : "#b99a72", q > 0.8 ? "#8f7450" : "#dcc39d", q * 0.4);
          a.fillStyle = m;
          a.fillRect(x, y, dai, cao);
          a.fillStyle = sang(m, 0.22);
          a.fillRect(x, y, dai, 2.5);
          a.fillStyle = dam(m, 0.4);
          a.fillRect(x, y + cao - 3, dai, 3);
          a.fillRect(x + dai - 2.5, y, 2.5, cao);
          for (let v = 0; v < 3; v++)
            net(
              a,
              dam(m, 0.16),
              1.3,
              [x + dai * ngau(v + i) * 0.5, y + 8 + v * 6],
              [x + dai * (0.55 + ngau(v + i + 9) * 0.4), y + 7 + v * 6.5],
            );
          for (const d of [7, dai - 9]) for (const v of [7, cao - 9]) tron(a, x + d, y + v, 1.8, "#5e4a34", 0);
          x += dai;
        }
      for (let i = 0; i < 26; i++) loang(a, ngau(i + 3) * w, ngau(i + 9) * h, 50 + ngau(i) * 90, "#4a5a5e44");
      for (let i = 0; i < 7; i++) {
        // cuộn dây thừng
        const x = (0.1 + ngau(i + 70) * 0.8) * w,
          y = (0.1 + ngau(i + 90) * 0.8) * h;
        for (let r = 20; r > 5; r -= 5) {
          tron(a, x, y, r, "#0000", 0);
          a.lineWidth = 4;
          a.strokeStyle = r % 10 ? "#e8d3a0" : "#cdb277";
          a.stroke();
        }
      }
    },
    tuyet(a, B, w, h) {
      a.fillStyle = "#e9f2f9";
      a.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++)
        loang(a, ngau(i) * w, ngau(i + 200) * h, 50 + ngau(i + 400) * 140, (i % 3 ? "#b9d3e6" : "#ffffff") + "88");
      for (let i = 0; i < 12; i++) {
        // vũng băng bóng
        const x = ngau(i + 41) * w,
          y = ngau(i + 87) * h,
          r = 40 + ngau(i + 5) * 45;
        tron(a, x, y + 3, r + 5, "#ffffff", 0, r * 0.62 + 4);
        tron(a, x, y, r, bong(a, x - r, y - r, x + r, y + r, "#c6ebfb", "#8cc6e6"), 0, r * 0.6);
        net(a, "#ffffffcc", 4, [x - r * 0.5, y - r * 0.1], [x - r * 0.1, y - r * 0.35]);
        net(a, "#ffffff88", 2, [x, y], [x + r * 0.3, y + r * 0.15], [x + r * 0.25, y + r * 0.35]);
      }
      for (let i = 0; i < 60; i++) {
        // gờ tuyết
        const x = ngau(i + 300) * w,
          y = ngau(i + 500) * h,
          r = 18 + ngau(i) * 26;
        a.lineWidth = 4;
        a.strokeStyle = "#b4cfe2aa";
        a.beginPath();
        a.arc(x, y + r, r, -2.3, -0.9);
        a.stroke();
      }
      for (let i = 0; i < 150; i++) tron(a, ngau(i + 700) * w, ngau(i + 800) * h, 1.5 + ngau(i) * 2, "#ffffff", 0);
    },
    betong(a, B, w, h) {
      const k = K * 4;
      for (let y = 0; y < h; y += k)
        for (let x = 0; x < w; x += k) {
          const q = ngau(x * 3 + y);
          a.fillStyle = pha(B.nen[0], q > 0.5 ? "#d6c9b0" : "#8c7c66", q * 0.35);
          a.fillRect(x, y, k, k);
          net(a, "#6f604c99", 4, [x + 2, y + k], [x + 2, y + 2], [x + k, y + 2]);
          net(a, "#e2d6bd88", 2, [x + 6, y + k], [x + 6, y + 6], [x + k, y + 6]);
        }
      for (let i = 0; i < 60; i++)
        loang(a, ngau(i) * w, ngau(i + 200) * h, 40 + ngau(i + 400) * 100, (i % 4 ? "#6b5a45" : "#e8dcc0") + "55");
      for (let i = 0; i < 34; i++) {
        // vết nứt, cỏ mọc trong khe
        let x = ngau(i + 21) * w,
          y = ngau(i + 61) * h,
          g = ngau(i) * HET;
        const d = [[x, y]];
        for (let j = 0; j < 5; j++) {
          g += (ngau(i * 5 + j) - 0.5) * 1.6;
          x += Math.cos(g) * 20;
          y += Math.sin(g) * 20;
          d.push([x, y]);
        }
        net(a, "#5a4b3a", 3, ...d);
        if (i % 2) for (const [u, v] of d) nhumCo(a, u, v, B.co, 0.75);
      }
      for (let i = 0; i < 9; i++) {
        // vết dầu
        const x = ngau(i + 710) * w,
          y = ngau(i + 810) * h;
        tron(a, x, y, 26, "#3a322b77", 0, 17);
        tron(a, x + 22, y + 9, 9, "#3a322b66", 0, 6);
      }
      for (const x of [w * 0.34, w * 0.66]) for (let y = 20; y < h; y += 74) hop(a, x - 5, y, 10, 42, 2, "#f2c94a88", 0);
    },
    da(a, B, w, h) {
      a.fillStyle = dam(B.nen[1], 0.42);
      a.fillRect(0, 0, w, h);
      const c = K * 0.5;
      for (let y = 0, j = 0; y < h; y += c, j++)
        for (let x = -(j & 1) * c * 0.6, i = 0; x < w; i++) {
          // đá lát
          const r = c * (0.95 + ngau(j * 17 + i) * 0.75),
            q = ngau(j * 91 + i * 3),
            m = pha(B.nen[0], q > 0.6 ? "#8d7f9c" : "#4c4060", q * 0.55);
          hop(a, x + 2, y + 2, r - 4, c - 4, 8, m, 0);
          hop(a, x + 4, y + 3, r - 9, 5, 3, sang(m, 0.16), 0);
          x += r;
        }
      for (let i = 0; i < 70; i++)
        loang(a, ngau(i) * w, ngau(i + 200) * h, 40 + ngau(i + 400) * 90, (i % 3 ? "#1c1433" : "#3f8a68") + "4d");
      for (const [x, y] of [
        [0.27, 0.24],
        [0.73, 0.76],
        [0.27, 0.8],
        [0.73, 0.2],
        [0.5, 0.5],
      ])
        loang(a, x * w, y * h, K * 4.5, "#ffc46a55");
    },
  };

  // Ruộng: những thửa lúa cong theo bờ. Làng gốm: đất nện, mảnh sành, vòng bàn xoay.
  DAT.ruong = (a, B, w, h) => {
    a.fillStyle = B.nen[0];
    a.fillRect(0, 0, w, h);
    for (let y = -K, j = 0; y < h + K; y += K * 1.55, j++) {
      const bo = (d) => Array.from({ length: 34 }, (_, i) => [(i / 33) * w, y + d + Math.sin(i * 0.42 + j * 1.3) * K * 0.42]);
      hinh(a, [...bo(0), ...bo(K * 1.55).reverse()], pha(B.nen[0], j & 1 ? "#c9cf62" : "#6f9a3a", 0.3 + ngau(j) * 0.25), 0);
      for (let i = 0; i < 150; i++) {
        const x = ngau(i + j * 200) * w,
          k = ((ngau(i * 3 + j) * 4) | 0) + 0.7;
        nhumCo(a, x, y + k * K * 0.33 + Math.sin((x / w) * 33 * 0.42 + j * 1.3) * K * 0.42, j & 1 ? "#b9b545" : B.co, 0.6);
      }
      net(a, "#6b5a2e", 11, ...bo(0));
      net(a, "#a48f52", 6, ...bo(-2));
    }
  };
  DAT.gom = (a, B, w, h) => {
    a.fillStyle = B.nen[0];
    a.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) loang(a, ngau(i) * w, ngau(i + 200) * h, 40 + ngau(i + 400) * 110, (i % 3 ? "#9a5f3e" : "#e8b88a") + "55");
    for (let i = 0; i < 16; i++) {
      const x = ngau(i + 31) * w,
        y = ngau(i + 71) * h;
      for (const r of [34, 25, 15]) {
        a.lineWidth = 3;
        a.strokeStyle = "#8a523466";
        a.beginPath();
        a.arc(x, y, r, i, i + 5.2);
        a.stroke();
      }
    }
    for (let i = 0; i < 210; i++) {
      const x = ngau(i + 500) * w,
        y = ngau(i + 900) * h,
        r = 4 + ngau(i) * 6;
      hinh(
        a,
        [
          [x, y - r],
          [x + r * 1.2, y],
          [x - r * 0.4, y + r * 0.8],
        ],
        ["#7f4630", "#e9d6bd", "#4f7f8a"][i % 3],
        0,
      );
    }
  };

  // Kho Pháo: sàn bê tông xám kẻ ô, vạch cảnh báo vàng đen. Dùng chung nền của betong rồi tô thêm.
  const vachKho = (a, w, h) => {
    for (const [x, y, dai] of [
      [w * 0.25, h * 0.32, 5],
      [w * 0.75, h * 0.68, 5],
      [w * 0.36, h * 0.86, 4],
      [w * 0.64, h * 0.14, 4],
    ]) {
      a.save();
      a.beginPath();
      a.rect(x - (dai * K) / 2, y - 9, dai * K, 18);
      a.clip();
      a.fillStyle = "#e2b53acc";
      a.fillRect(x - (dai * K) / 2, y - 9, dai * K, 18);
      for (let i = -1; i < dai * 3; i++) {
        const u = x - (dai * K) / 2 + i * 22;
        hinh(
          a,
          [
            [u, y + 9],
            [u + 10, y + 9],
            [u + 28, y - 9],
            [u + 18, y - 9],
          ],
          "#2c2a30cc",
          0,
        );
      }
      a.restore();
    }
    a.lineWidth = 5;
    a.strokeStyle = "#ffffff44";
    for (const [x, y] of [
      [0.3, 0.55],
      [0.7, 0.45],
    ]) {
      a.beginPath();
      a.arc(x * w, y * h, K * 1.3, 0, HET);
      a.stroke();
      a.font = `700 ${K * 1.3}px "Be Vietnam Pro", system-ui, sans-serif`;
      a.textAlign = "center";
      a.textBaseline = "middle";
      a.fillStyle = "#ffffff44";
      a.fillText(x < 0.5 ? "K1" : "K2", x * w, y * h + 4);
    }
  };
  DAT.kho = (a, B, w, h) => {
    DAT.betong(a, B, w, h);
    a.fillStyle = "rgba(96,112,140,.3)";
    a.fillRect(0, 0, w, h);
    vachKho(a, w, h);
  };
  // Đầm Sen: bờ cỏ ẩm, đường lát ván dọc hai bên giữa sân
  const cauVan = (a, w, h) => {
    for (const x of [w * 0.17, w * 0.83])
      for (let y = 0; y < h; y += 13) {
        const q = ngau(y + x);
        hop(a, x - K * 0.62 + q * 5, y, K * 1.24, 11, 2, pha("#b98f5c", "#7d5a36", q * 0.6), 0);
        a.fillStyle = "rgba(255,240,210,.25)";
        a.fillRect(x - K * 0.6 + q * 5, y + 1, K * 1.18, 1.5);
      }
  };
  DAT.sen = (a, B, w, h) => {
    DAT.co(a, B, w, h);
    a.fillStyle = "rgba(70,140,84,.34)";
    a.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) loang(a, ngau(i + 3) * w, ngau(i + 8) * h, 50 + ngau(i) * 80, "#2f7a5a55");
    cauVan(a, w, h);
  };

  // ---------- Khối: ảnh cao K + CAO, phần trên là mặt, phần dưới là hông ----------
  const CAO = Math.round(K * 0.42);
  const khung = (a, m, r = 7) => {
    hop(a, 0, CAO * 0.5, K, K + CAO * 0.5, r, dam(m, 0.5), 0);
    hop(a, 1, K - 6, K - 2, CAO + 4, r, bong(a, 0, K - 6, 0, K + CAO, dam(m, 0.3), dam(m, 0.58)), 0);
    hop(a, 0, 0, K, K, r, bong(a, 0, 0, K, K, sang(m, 0.3), dam(m, 0.1)), 0);
  };
  const vien = (a, r = 7) => {
    a.lineWidth = 2.6;
    a.strokeStyle = "#2a1a24";
    a.beginPath();
    a.roundRect(1.3, 1.3, K - 2.6, K + CAO - 2.6, r);
    a.stroke();
    net(a, "#2a1a2466", 2, [3, K - 1], [K - 3, K - 1]);
  };
  const KHOI = {
    da(a, m, i) {
      khung(a, m, 13);
      for (let j = 0; j < 4; j++)
        tron(a, 12 + ngau(i * 7 + j) * 32, 12 + ngau(i * 9 + j) * 30, 5 + ngau(j + i) * 7, j & 1 ? dam(m, 0.13) : sang(m, 0.24), 0, 5);
      net(a, dam(m, 0.4), 2.4, [14 + i * 4, 6], [24, 20], [18 + i * 5, 32], [30, 44]);
      net(a, "#ffffff88", 3, [9, 14], [14, 8], [26, 6]);
      net(a, dam(m, 0.62), 2, [20 + i * 6, K + 2], [16 + i * 6, K + CAO - 4]);
      if (i) tron(a, 42, 44, 8, "#7fa84fcc", 0, 5);
      vien(a, 13);
    },
    thung(a, m, i) {
      const c = i === 1 ? "#c8553d" : i === 2 ? "#d9a13a" : m;
      khung(a, c, 3);
      for (let x = 7; x < K - 4; x += 9) {
        hop(a, x, 5, 4, K - 11, 1, dam(c, 0.22), 0);
        hop(a, x, K + 2, 4, CAO - 6, 1, dam(c, 0.66), 0);
      }
      hop(a, 4, 4, K - 8, 5, 1, sang(c, 0.45), 0);
      for (const [x, y] of [
        [2, 2],
        [K - 10, 2],
        [2, K - 11],
        [K - 10, K - 11],
      ])
        hop(a, x, y, 8, 8, 2, dam(c, 0.42), 0);
      vien(a, 3);
    },
    bang(a, m, i) {
      khung(a, m, 9);
      hinh(
        a,
        [
          [6, 30],
          [30, 6],
          [44, 6],
          [6, 44],
        ],
        "#ffffff77",
        0,
      );
      net(a, "#ffffffcc", 2.4, [34, 18], [44 - i * 3, 34], [30, 46]);
      net(a, "#ffffff88", 2, [16, K + 3], [12, K + CAO - 5]);
      hop(a, 0, -1, K, 9, 6, "#ffffff", 0);
      for (const x of [9, 24, 41]) tron(a, x, 8, 6, "#ffffff", 0, 4 + ngau(x + i) * 4);
      vien(a, 9);
    },
    thep(a, m, i) {
      khung(a, m, 5);
      hop(a, 8, 8, K - 16, K - 18, 4, dam(m, 0.12), 2);
      if (i === 1)
        for (let x = 0; x < 4; x++)
          hinh(
            a,
            [
              [10 + x * 10, K - 13],
              [15 + x * 10, K - 13],
              [20 + x * 10 > K - 10 ? K - 10 : 20 + x * 10, K - 22],
              [15 + x * 10, K - 22],
            ],
            "#f2c94a",
            0,
          );
      for (const x of [6, K - 6]) for (const y of [6, K - 7]) tron(a, x, y, 3, dam(m, 0.5), 0);
      loang(a, 38, 14, 16, "#9c5a2f99");
      net(a, "#ffffff77", 2.5, [12, 12], [30, 12]);
      vien(a, 5);
    },
    gach(a, m, i, tuyet) {
      khung(a, m, 3);
      const hang = K / 3;
      for (let j = 0; j < 3; j++)
        for (let x = (j + i) & 1 ? -hang : 0, v = 0; x < K; x += hang * 2 - 4, v++) {
          const q = ngau(i * 40 + j * 9 + v),
            x0 = Math.max(2, x + 1.5),
            x1 = Math.min(K - 2, x + hang * 2 - 5.5);
          if (x1 - x0 < 4) continue;
          hop(a, x0, j * hang + 2, x1 - x0, hang - 3, 3, pha(m, q > 0.5 ? "#ffb98a" : "#7a2f1f", q * 0.32), 0);
          a.fillStyle = "#ffffff33";
          a.fillRect(x0 + 2, j * hang + 3, x1 - x0 - 4, 2.5);
        }
      for (let j = 0; j < 2; j++)
        for (let x = j ? -8 : 2; x < K; x += 21)
          hop(a, Math.max(2, x), K + 1 + j * 11, Math.min(18, K - 3 - x), 9, 2, dam(m, 0.34 + ngau(x + j + i) * 0.12), 0);
      if (tuyet) {
        hop(a, 0, -1, K, 10, 5, "#ffffff", 0);
        for (const x of [8, 22, 34, 47]) tron(a, x, 8, 7, "#ffffff", 0, 3 + ngau(x + i) * 5);
      }
      vien(a, 3);
    },
    go(a, m, i) {
      khung(a, m, 4);
      for (let y = 5; y < K - 8; y += 12) {
        hop(a, 5, y, K - 10, 10, 2, pha(m, "#7d5026", ngau(y + i) * 0.3), 0);
        net(a, "#7d502677", 1.3, [10, y + 6], [K - 14, y + 5]);
      }
      const c = sang(m, 0.16);
      for (const d of [
        [
          [6, 6],
          [K - 6, K - 9],
        ],
        i
          ? null
          : [
              [K - 6, 6],
              [6, K - 9],
            ],
      ])
        if (d) {
          net(a, dam(m, 0.5), 11, ...d);
          net(a, c, 7, ...d);
        }
      for (const [x, y, w, h] of [
        [2, 2, K - 4, 7],
        [2, K - 10, K - 4, 7],
        [2, 2, 7, K - 5],
        [K - 9, 2, 7, K - 5],
      ])
        hop(a, x, y, w, h, 2, c, 1.6);
      for (const x of [4, K / 2 - 4, K - 12]) hop(a, x, K + 2, 8, CAO - 6, 1, dam(m, 0.26), 0);
      vien(a, 4);
    },
  };
  // Chum xếp thành khối: bốn miệng chum nhìn từ trên xuống
  KHOI.chum = (a, m, i) => {
    hop(a, 1, CAO * 0.7, K - 2, K + CAO * 0.3 - 1, 12, dam(m, 0.55), 0);
    for (const [x, y] of [
      [15, 15],
      [K - 15, 15],
      [15, K - 13],
      [K - 15, K - 13],
    ]) {
      const c = pha(m, ["#6f7f6a", "#e0a05a", "#7a3a2a"][(ngau(i * 9 + x + y * 3) * 3) | 0], 0.4);
      tron(a, x, y + CAO * 0.55, 14, dam(c, 0.45), 2);
      tron(a, x, y, 14, bong(a, x - 12, y - 12, x + 12, y + 12, sang(c, 0.35), dam(c, 0.15)), 2.4);
      tron(a, x, y - 2, 8, sang(c, 0.2), 1.6);
      tron(a, x, y - 1, 5.5, "#2a1a20", 0);
    }
  };
  function bui(a, m, i, tuyet) {
    // bụi: 1,5 ô, tâm (R, R)
    const R = K * 0.78;
    a.translate(R, R);
    const la = (n, xa, r, mau, lech) => {
      for (let j = 0; j < n; j++) {
        const g = (j / n) * HET + lech + i;
        tron(a, Math.cos(g) * xa, Math.sin(g) * xa * 0.8, r * (0.85 + ngau(j + i * 9 + n) * 0.3), mau, 0);
      }
    };
    a.save();
    a.translate(0, K * 0.16);
    la(9, K * 0.42, K * 0.24, dam(m, 0.62), 0);
    a.restore();
    la(9, K * 0.4, K * 0.23, dam(m, 0.3), 0.3);
    la(7, K * 0.27, K * 0.24, m, 0.9);
    la(5, K * 0.12, K * 0.2, sang(m, 0.16), 1.7);
    for (let j = 0; j < 16; j++) {
      // từng chiếc lá
      const g = ngau(j + i * 31) * HET,
        d = Math.sqrt(ngau(j * 3 + i)) * K * 0.5,
        x = Math.cos(g) * d,
        y = Math.sin(g) * d * 0.8 - 3;
      a.save();
      a.translate(x, y);
      a.rotate(g);
      tron(a, 0, 0, 7, j % 3 ? sang(m, 0.34) : dam(m, 0.2), 0, 3);
      a.restore();
    }
    if (tuyet)
      for (let j = 0; j < 6; j++) tron(a, (ngau(j + i * 5) - 0.5) * K * 0.8, (ngau(j * 7 + i) - 0.7) * K * 0.6, 9, "#ffffff", 0, 5);
    else if (i === 1)
      for (const [x, y] of [
        [-14, -8],
        [10, 4],
        [2, -18],
      ])
        hoa(a, x, y, "#ffd9e6");
  }
  const RIA = {
    cay(a, x, y, B, i) {
      const r = K * (0.5 + ngau(i) * 0.35);
      tron(a, x + 5, y + 9, r, dam(B.co, 0.72), 0);
      tron(a, x, y, r, dam(B.co, 0.42), 0);
      tron(a, x - r * 0.18, y - r * 0.2, r * 0.74, dam(B.co, 0.24), 0);
      tron(a, x - r * 0.3, y - r * 0.34, r * 0.4, dam(B.co, 0.05), 0);
    },
    thong(a, x, y, B, i) {
      const r = K * (0.5 + ngau(i) * 0.3);
      for (const [k, m] of [
        [1, "#2f5f63"],
        [0.7, "#3f7c7e"],
        [0.42, "#d9edf4"],
      ])
        hinh(
          a,
          Array.from({ length: 16 }, (_, j) => {
            const g = (j / 16) * HET,
              d = r * k * (j & 1 ? 0.68 : 1);
            return [x + Math.cos(g) * d, y + Math.sin(g) * d];
          }),
          m,
          0,
        );
    },
  };

  const ve1 = (co, f) => {
    const [c, a] = giay(co, co);
    a.translate(co / 2, co / 2);
    f(a);
    return c;
  };
  function dungNen(ma, Q) {
    const B = D.BAN_DO[ma],
      TH = BVThat.co,
      w = W * K,
      h = H * K,
      net_ = TH && MucHinh.cuc ? 2 : MucHinh.cao ? 1.5 : 1, // mức Cao vẽ sẵn nhiều điểm hơn
      cw = (W + LE * 2) * K,
      ch = (H + LE * 2) * K,
      [c, a] = giay(cw * net_, ch * net_),
      bien = Q.ria === "nuoc",
      cay =
        TH && !bien
          ? [0, 1, 2].map((i) =>
              ve1(K * 2.2, (g) => BVThat.tan(g, K * 0.86, i, { mau: B.co, thong: Q.ria === "thong", tuyet: Q.ria === "thong" })),
            )
          : null;
    a.scale(net_, net_);
    a.fillStyle = bien ? "#2f86b5" : dam(Q.ria === "thong" ? "#9fc0cf" : B.co, Q.ria === "thong" ? 0.12 : 0.55);
    a.fillRect(0, 0, cw, ch);
    if (TH) BVThat.phu(a, bien ? "song" : Q.ria === "thong" ? "tuyet" : "la", 0, 0, cw, ch, { co: bien ? 220 : 300, toi: bien ? 0 : 0.35 });
    for (let i = 0; i < 420; i++) {
      const x = ngau(i) * cw,
        y = ngau(i + 900) * ch,
        m = LE * K - K * 0.55;
      if (x > m && y > m && x < cw - m && y < ch - m) continue;
      if (cay) {
        const r = K * (1.7 + ngau(i) * 0.9);
        a.drawImage(cay[i % 3], x - r / 2, y - r / 2, r, r);
        continue;
      }
      if (TH) continue;
      if (bien) net(a, i & 1 ? "#8fd3ee99" : "#1f6a9699", 4, [x - 14, y], [x, y - 5], [x + 14, y]);
      else RIA[Q.ria](a, x, y, B, i);
    }
    a.translate(LE * K, LE * K);
    // tường bao quanh sân
    hop(a, -17, -17, w + 34, h + 44, 14, "#1a0f1c88", 0);
    hop(a, -16, -16, w + 32, h + 32, 12, dam(Q.t[1], 0.4), 0);
    for (let i = 0; i < 2 * (W + H); i++) {
      const d = i * K,
        [x, y, r, l] =
          d < w
            ? [d, -15, K, 13]
            : d < 2 * w
              ? [d - w, h + 2, K, 13]
              : d < 2 * w + h
                ? [-15, d - 2 * w, 13, K]
                : [w + 2, d - 2 * w - h, 13, K];
      hop(a, x + 1, y, r - 2, l, 4, pha(sang(Q.t[1], 0.12), "#4a4458", ngau(i) * 0.3), 0);
      if (TH) BVThat.phu(a, "da", x + 1, y, r - 2, l, { co: 130, lx: i * 37, mau: Q.t[1], do_: 0.3, toi: ngau(i) * 0.3 });
    }
    a.save();
    a.beginPath();
    a.rect(0, 0, w, h);
    a.clip();
    if (TH) {
      BVThat.DAT[Q.dat](a, w, h, K);
      if (ma === "kho") vachKho(a, w, h);
      if (ma === "sen") cauVan(a, w, h);
    } else DAT[Q.dat](a, B, w, h);
    // vạch giữa sân và sân nhà hai đội
    a.lineWidth = 6;
    a.strokeStyle = "#ffffff55";
    a.beginPath();
    a.arc(w / 2, h / 2, 2.6 * K, 0, HET);
    a.moveTo(w / 2, 0);
    a.lineTo(w / 2, h / 2 - 2.6 * K);
    a.moveTo(w / 2, h);
    a.lineTo(w / 2, h / 2 + 2.6 * K);
    a.stroke();
    NHA.forEach(([x, y], p) => {
      x *= K;
      y *= K;
      loang(a, x, y, 4.2 * K, DOI[p] + "88");
      for (const [r, day, m] of [
        [3.3, 9, dam(DOI[p], 0.25)],
        [3.3, 4, sang(DOI[p], 0.55)],
        [2.3, 3, sang(DOI[p], 0.3) + "aa"],
      ]) {
        a.lineWidth = day;
        a.strokeStyle = m;
        a.beginPath();
        a.arc(x, y, r * K, 0, HET);
        a.stroke();
      }
      for (let i = 0; i < 12; i++) {
        a.save();
        a.translate(x, y);
        a.rotate((i * HET) / 12);
        hinh(
          a,
          [
            [2.55 * K, -9],
            [2.9 * K, 0],
            [2.55 * K, 9],
          ],
          sang(DOI[p], 0.5) + "bb",
          0,
        );
        a.restore();
      }
    });
    // bóng tối dần vào mép sân
    for (const [x, y, x1, y1] of [
      [0, 0, 0, K],
      [0, h, 0, h - K * 0.6],
      [0, 0, K * 0.7, 0],
      [w, 0, w - K * 0.7, 0],
    ]) {
      a.fillStyle = bong(a, x, y, x1, y1, "rgba(26,15,28,.3)", "rgba(26,15,28,0)");
      a.fillRect(0, 0, w, h);
    }
    a.restore();
    return c;
  }

  function tao(ma) {
    const Q = KIEU[ma],
      B = D.BAN_DO[ma],
      TH = BVThat.co,
      DO = TH ? 2 : 1, // độ nét của khối và bụi
      ve = (n, w, h, f) =>
        Array.from({ length: n }, (_, i) => {
          const [c, a] = giay(w * DO, h * DO);
          a.scale(DO, DO);
          f(a, i);
          return c;
        }),
      khoi = (k) =>
        ve(3, K, K + CAO, (a, i) =>
          TH && Q[k][0] !== "chum" ? BVThat.khoi(a, Q[k][0], Q[k][1], i, K, CAO, Q[k][2]) : KHOI[Q[k][0]](a, Q[k][1], i, Q[k][2]),
        ),
      nut = (c) => {
        // gạch sắp thủng
        const [r, a] = giay(c.width, c.height);
        a.drawImage(c, 0, 0);
        a.scale(DO, DO);
        for (const [m, d] of [
          ["#2a1218", 5],
          ["#5a2a20", 2],
        ])
          for (const v of [
            [
              [8, 4],
              [24, 20],
              [16, 34],
              [28, 54],
            ],
            [
              [24, 20],
              [42, 14],
              [52, 24],
            ],
            [
              [20, 36],
              [40, 42],
            ],
          ])
            net(a, m, d, ...v);
        hinh(
          a,
          [
            [38, 0],
            [K, 0],
            [K, 16],
            [46, 12],
          ],
          "#2a1218aa",
          0,
        );
        return r;
      },
      anhT = khoi("t"),
      anhG = khoi("g"),
      anhN = anhG.map(nut),
      anhB = ve(3, K * 1.56, K * 1.7, (a, i) => {
        if (!TH) return bui(a, B.co, i, ma === "tuyet");
        a.translate(K * 0.78, K * 0.84);
        a.scale(1 / DO, 0.92 / DO);
        BVThat.tan(a, K * 0.66 * DO, i, { mau: B.co, tuyet: ma === "tuyet", thong: ma === "tuyet" });
      }),
      bunDat = TH ? document.createElement("canvas").getContext("2d").createPattern(BVThat.kho.dat, "repeat") : null,
      song = TH ? document.createElement("canvas").getContext("2d").createPattern(BVThat.kho.song, "repeat") : null;
    return {
      nen: dungNen(ma, Q),
      vun: [Q.g[1], sang(Q.g[1], 0.3), dam(Q.g[1], 0.4)],
      // lá sen và bông sen nổi trên ô nước
      la(g, x, y, T, i, j, t) {
        if (ma !== "sen") return;
        for (let n = 0; n < 2; n++) {
          const q = ngau(j * W + i + n * 77),
            a = x + T * (0.28 + n * 0.42 + (q - 0.5) * 0.2),
            b = y + T * (0.34 + n * 0.34 + S(t + q * 9) * 0.02),
            r = T * (0.2 + q * 0.1);
          g.fillStyle = "rgba(8,30,30,.3)";
          g.beginPath();
          g.ellipse(a + 2, b + 3, r, r * 0.74, 0, 0, HET);
          g.fill();
          g.fillStyle = q > 0.5 ? "#4fa05a" : "#3d8a50";
          g.beginPath();
          g.moveTo(a, b);
          g.ellipse(a, b, r, r * 0.74, 0, q * 6 + 0.25, q * 6 + HET - 0.25);
          g.fill();
          g.strokeStyle = "rgba(220,255,200,.35)";
          g.lineWidth = 1;
          g.stroke();
          if (q > 0.72)
            for (const [d, m] of [
              [0.13, "#f58ab5"],
              [0.075, "#ffd3e4"],
            ])
              for (let c = 0; c < 6; c++)
                tron(g, a + C((c * HET) / 6) * d * T, b - T * 0.05 + S((c * HET) / 6) * d * T * 0.7, T * 0.065, m, 0);
        }
      },
      khoi(g, x, y, T, k, i, j, mau) {
        const c = (k === "t" ? anhT : mau < 170 ? anhN : anhG)[(ngau(j * W + i) * 3) | 0],
          cao = (CAO / K) * T;
        g.fillStyle = "rgba(26,15,28,.26)";
        g.fillRect(x + T * 0.1, y + T * 0.5, T * 1.12, T * 0.74);
        g.drawImage(c, x, y - cao * 0.8, T + 0.6, T + cao);
      },
      bui(g, x, y, T, i, j, mo, t) {
        const q = ngau(j * W + i),
          l = Math.sin(t * 1.6 + i * 1.3 + j) * 0.035;
        g.fillStyle = `rgba(26,15,28,${0.22 * mo})`;
        g.beginPath();
        g.ellipse(x + T * 0.6, y + T * 0.72, T * 0.72, T * 0.5, 0, 0, HET);
        g.fill();
        g.globalAlpha = mo;
        g.save();
        g.transform(1, 0, l, 1, x + T / 2, y + T / 2);
        g.drawImage(anhB[(q * 3) | 0], -T * 0.78, -T * 0.86, T * 1.56, T * 1.7);
        g.restore();
        g.globalAlpha = 1;
      },
      bun(g, x, y, T, i, j, o, t) {
        const k = (a, b) => a < 0 || b < 0 || a >= W || b >= H || o[b * W + a] === "s",
          r = T * 0.32,
          c = (a, b) => (a || b ? 0 : r),
          [tr, ph, ten, du] = [k(i - 1, j), k(i + 1, j), k(i, j - 1), k(i, j + 1)],
          goc = [c(tr, ten), c(ph, ten), c(ph, du), c(tr, du)],
          lo = ma === "ruong" ? ["#6f5a34", "#5a7f8f", "#7fb7c4"] : ["#8f5638", "#a5664a", "#d09a78"];
        g.fillStyle = lo[0];
        g.beginPath();
        g.roundRect(x - 0.3, y - 0.3, T + 1, T + 1, goc);
        g.fill();
        if (song) {
          // bùn ướt: vân đất sẫm, mặt loáng nước trôi chậm
          bunDat.setTransform(new DOMMatrix().translate(x - i * T, y - j * T).scale((T * 5) / BVThat.kho.dat.width));
          g.fillStyle = bunDat;
          g.fill();
          g.fillStyle = ma === "ruong" ? "rgba(104,84,52,.55)" : "rgba(120,62,36,.5)";
          g.fill();
          song.setTransform(new DOMMatrix().translate(x - i * T + ((t * 0.05) % 2.6) * T, y - j * T).scale((2.6 * T) / 256));
          g.globalAlpha = 0.24;
          g.fillStyle = song;
          g.fill();
          g.globalAlpha = 1;
          if (ten) return;
          g.fillStyle = "rgba(10,6,4,.35)";
          g.fillRect(x + (tr ? 0 : r), y, T + 0.6 - (tr ? 0 : r) - (ph ? 0 : r), T * 0.09);
          return;
        }
        g.fillStyle = lo[1];
        g.beginPath();
        g.ellipse(x + T * 0.5, y + T * 0.5, T * 0.4, T * 0.27, ngau(j * W + i) * 3, 0, HET);
        g.fill();
        g.strokeStyle = lo[2];
        g.lineWidth = T * 0.04;
        g.beginPath();
        g.ellipse(x + T * 0.5, y + T * 0.5, T * (0.16 + 0.05 * Math.sin(t * 1.4 + i + j * 2)), T * 0.1, 0, 0, HET);
        g.stroke();
      },
      nuoc(g, x, y, T, i, j, o, t) {
        const k = (a, b) => a < 0 || b < 0 || a >= W || b >= H || o[b * W + a] === "n",
          t1 = Math.sin(t * 1.5 + i * 2 + j) * T * 0.1;
        if (song) {
          // hai lớp sóng trôi ngược nhau, gần bờ nông nên sáng hơn
          const sau = ma === "dem" ? "#14304f" : ma === "tuyet" ? "#3d7391" : "#1f5f78";
          g.fillStyle = sau;
          g.fillRect(x, y, T + 0.6, T + 0.6);
          for (const [vx, vy, to, mo] of [
            [0.22, 0.1, 3.2, 0.55],
            [-0.16, 0.19, 1.9, 0.4],
          ]) {
            song.setTransform(
              new DOMMatrix().translate(x - i * T + ((t * vx) % to) * T, y - j * T + ((t * vy) % to) * T).scale((to * T) / 256),
            );
            g.globalAlpha = mo;
            g.fillStyle = song;
            g.fillRect(x, y, T + 0.6, T + 0.6);
          }
          g.globalAlpha = 1;
          const bo = (a, b, x1, y1, x2, y2, m) => {
            if (k(a, b)) return;
            const q = g.createLinearGradient(x1, y1, x2, y2);
            q.addColorStop(0, m);
            q.addColorStop(1, m.replace(/[\d.]+\)$/, "0)"));
            g.fillStyle = q;
            g.fillRect(x, y, T + 0.6, T + 0.6);
          };
          bo(i, j - 1, x, y, x, y + T * 0.55, "rgba(6,14,20,0.75)");
          const nong = `rgba(190,226,224,${0.42 + Math.sin(t * 1.6 + i + j) * 0.1})`;
          bo(i - 1, j, x, y, x + T * 0.3, y, nong);
          bo(i + 1, j, x + T, y, x + T * 0.7, y, nong);
          bo(i, j + 1, x, y + T, x, y + T * 0.7, nong);
          return;
        }
        g.fillStyle = ma === "dem" ? "#2c5f9a" : "#3aa0d2";
        g.fillRect(x, y, T + 0.6, T + 0.6);
        g.fillStyle = ma === "dem" ? "#3b77b8" : "#62c0e6";
        g.beginPath();
        g.ellipse(x + T * 0.5 + t1, y + T * 0.55, T * 0.34, T * 0.16, 0, 0, HET);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,.65)";
        g.lineWidth = T * 0.045;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(x + T * 0.22 + t1, y + T * 0.45);
        g.quadraticCurveTo(x + T * 0.4 + t1, y + T * 0.33, x + T * 0.58 + t1, y + T * 0.45);
        g.moveTo(x + T * 0.5 - t1, y + T * 0.8);
        g.quadraticCurveTo(x + T * 0.63 - t1, y + T * 0.7, x + T * 0.78 - t1, y + T * 0.8);
        g.stroke();
        // bờ: chỗ nào giáp đất thì có gờ đất và bọt sóng
        if (!k(i, j - 1)) {
          g.fillStyle = dam(B.nen[1], 0.5);
          g.fillRect(x, y, T + 0.6, T * 0.2);
          g.fillStyle = "rgba(255,255,255,.5)";
          g.fillRect(x, y + T * 0.2, T + 0.6, T * 0.05);
        }
        g.fillStyle = "rgba(255,255,255,.55)";
        const s = T * (0.05 + Math.sin(t * 2 + i + j) * 0.02);
        if (!k(i - 1, j)) g.fillRect(x, y, s, T);
        if (!k(i + 1, j)) g.fillRect(x + T - s, y, s, T);
        if (!k(i, j + 1)) g.fillRect(x, y + T - s, T + 0.6, s);
      },
    };
  }
  return { tao, LE };
})();
