// Vẽ vật bay, vụ nổ và mảnh văng. Toạ độ theo luật: x sang phải, y lên trên; hàm vẽ tự lật trục.
((root) => {
  const { MUC, mang, da, tron, net, chi, denVe } = VeNguoi,
    SON = "#c8402f",
    HOE = "#e5a823",
    GIAY = "#fff3d6";
  // Đốm nhuộm màu dùng lại: "quang" là quầng sáng, "khoi" là cụm khói từ ảnh thật
  const khoDom = new Map();
  function dom(kieu, mau) {
    const k = kieu + mau;
    if (!khoDom.has(k)) {
      const [o, g] = VatLieu.giay(128);
      if (kieu === "khoi") g.drawImage(VatLieu.kho.khoi, 0, 0, 128, 128);
      else {
        const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        q.addColorStop(0, "#000");
        q.addColorStop(0.25, "rgb(0 0 0 / .55)");
        q.addColorStop(1, "rgb(0 0 0 / 0)");
        g.fillStyle = q;
        g.fillRect(0, 0, 128, 128);
      }
      g.globalCompositeOperation = "source-in";
      g.fillStyle = mau;
      g.fillRect(0, 0, 128, 128);
      khoDom.set(k, o);
    }
    return khoDom.get(k);
  }
  const that = VeNguoi.that,
    dat = (c, kieu, mau, x, y, r, a = 1, q = r) => {
      const cu = c.globalAlpha;
      c.globalAlpha = Math.max(0, Math.min(1, cu * a));
      c.drawImage(dom(kieu, mau), x - r, y - q, r * 2, q * 2);
      c.globalAlpha = cu;
    };
  // Lửa thật: từng cụm bốc lên, nhỏ dần, sáng chồng lên nhau
  function luaThat(c, r, cao, t, mau) {
    c.save();
    c.globalCompositeOperation = "lighter";
    dat(c, "quang", mau, 0, -cao * 0.3, r * 2, 0.35, cao * 0.7);
    const n = Math.round(12 * MucHinh.hat);
    for (let i = 0; i < n; i++) {
      const p = (t * 0.035 + i / n) % 1,
        x = Math.sin(i * 2.4 + p * 3) * r * 0.62 * (1 - p * 0.7),
        a = Math.sin(Math.PI * Math.min(1, p * 1.15)) * 0.62,
        z = r * (0.85 - p * 0.55);
      dat(c, "khoi", mau, x, -cao * p * 0.95, z, a, z * 1.5);
      if (p < 0.6) dat(c, "khoi", "#d8761c", x * 0.7, -cao * p * 0.8, z * 0.62, a * 0.55, z);
    }
    dat(c, "quang", "#ffd27a", 0, -cao * 0.12, r * 0.8, 0.4, cao * 0.25);
    c.restore();
  }
  let tan = null;
  const lua = (c, r, cao, t, mau) =>
    that()
      ? luaThat(c, r, cao, t, mau)
      : mang(
          c,
          (k) => {
            k.moveTo(-r, 0);
            for (let i = 0; i <= 6; i++) {
              const x = -r + (i * r) / 3;
              k.lineTo(x - r / 6, -cao * (0.45 + 0.4 * Math.abs(Math.sin(t / 5 + i * 2.1))));
              k.lineTo(x + r / 12, -cao * 0.28);
            }
            k.lineTo(r, 0);
            k.closePath();
          },
          mau,
          3,
        );
  const VAT = {
    phao(c, o) {
      for (let i = 0; i < 5; i++)
        mang(c, da([-24 + i * 10, 34], [-18 + i * 10, 34], [-16 + i * 10, 14 + (i % 2) * 7], [-22 + i * 10, 14 + (i % 2) * 7]), SON, 2);
      if (o.t >= o.cho) lua(c, 44, 84 * (1 - (o.t - o.cho) / o.song), o.t * 3, HOE);
    },
    riu(c, o) {
      c.rotate(o.nam ? 0.5 : o.t * 0.5); // cắm xuống đất thì đứng yên
      c.translate(0, -24);
      VeNguoi.HINH.thach.vu(c);
    },
    den(c, o) {
      c.translate(0, -24);
      denVe(c, 1.05, o.t);
    },
    nut(c, o) {
      for (let i = 0; i < 4; i++)
        mang(c, da([-30 + i * 14, 26], [-24 + i * 14, -8 - ((i * 13 + o.t * 3) % 26)], [-12 + i * 14, 26]), i % 2 ? "#8a5a34" : "#b58a5c");
    },
    cay(c, o) {
      const p = Math.min(1, o.t / o.cho),
        g = (1 - p * p) * -1.35;
      c.globalAlpha = o.t > o.cho + 22 ? Math.max(0, (o.cho + 34 - o.t) / 12) : 1;
      c.translate(-170, 90);
      c.rotate(g);
      mang(c, da([0, -4], [10, -52], [230, -46], [230, -8]), "#6b4a2e", 4.5);
      for (let i = 0; i < 4; i++) net(c, 2.5, [20 + i * 50, -40 + (i % 2) * 14], [56 + i * 50, -38 + (i % 2) * 14]);
      if (that()) {
        if (!tan) {
          const [o, g] = VatLieu.giay(300);
          VeSan.tanLa(g, 150, 150, 100, 82, "#4d7a4a");
          tan = o;
        }
        return void c.drawImage(tan, 140, -210);
      }
      for (const [x, y, r] of [
        [250, -60, 48],
        [310, -30, 52],
        [290, -92, 42],
        [340, -76, 36],
      ])
        mang(c, tron(x, y, r, r * 0.86), "#4d7a4a", 4.5);
    },
    vong(c, o) {
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(-i * 18, 0, 14, 60 - i * 13, 0, -1.4, 1.4);
        for (const [w, m] of [
          [13, MUC],
          [7, i ? HOE : SON],
        ]) {
          c.lineWidth = w;
          c.strokeStyle = m;
          c.stroke();
        }
      }
    },
    trau(c, o) {
      const s = Math.sin(o.t / 3) * 16;
      c.translate(0, 54);
      for (const [x, d] of [
        [-34, s],
        [-20, -s],
        [26, -s],
        [38, s],
      ])
        chi(
          c,
          [
            [x, -36],
            [x + d, 0],
          ],
          10,
          "#4b4850",
        );
      mang(
        c,
        (k) => {
          k.ellipse(0, -58, 56, 30, 0, 0, 7);
        },
        "#5d5a63",
        4,
      );
      mang(c, tron(56, -66, 22, 18), "#5d5a63", 4);
      mang(
        c,
        (k) => {
          k.moveTo(46, -82);
          k.quadraticCurveTo(62, -112, 92, -102);
          k.quadraticCurveTo(70, -98, 62, -80);
          k.closePath();
        },
        "#e9d8b0",
      );
      mang(c, tron(62, -68, 3), GIAY, 1);
      mang(c, tron(74, -58, 8, 7), "#8d8480", 2);
    },
    chep(c, o) {
      c.rotate(-Math.atan2(o.vy, Math.abs(o.vx) || 1));
      const v = Math.sin(o.t / 2) * 8;
      mang(c, da([-24, 0], [-48, -16 + v], [-40, 0], [-48, 16 + v]), HOE);
      mang(c, tron(0, 0, 32, 16), SON);
      for (const x of [-12, -2, 8]) {
        c.beginPath();
        c.arc(x, 0, 9, -1.1, 1.1);
        c.lineWidth = 2;
        c.strokeStyle = MUC;
        c.stroke();
      }
      mang(c, tron(20, -4, 4), GIAY, 1.5);
      mang(c, da([-6, -14], [6, -26], [12, -13]), HOE, 2.5);
    },
    rong(c, o) {
      const n = 11,
        p = Array.from({ length: n }, (_, i) => [-i * 26, Math.sin(o.t / 6 - i * 0.7) * 26]);
      for (let i = n - 1; i > 0; i--) {
        const r = 27 - i * 1.9;
        mang(c, da([p[i][0] - 9, p[i][1] - r + 4], [p[i][0], p[i][1] - r - 14], [p[i][0] + 9, p[i][1] - r + 4]), HOE, 2.5);
        mang(c, tron(...p[i], 21, r), i % 2 ? "#2f8a83" : "#43a79c", 3);
      }
      c.translate(p[0][0] + 14, p[0][1]);
      mang(c, da([-22, -20], [-52, -46], [-14, -34]), HOE);
      mang(c, tron(0, 0, 32, 26), "#43a79c", 4);
      mang(c, da([14, -14], [52, -10], [56, 2], [18, 4]), "#43a79c");
      mang(c, da([14, 8], [44, 14], [40, 22], [12, 22]), "#2f8a83");
      mang(c, tron(8, -10, 6), GIAY, 2);
      mang(c, tron(10, -10, 2.6), MUC, 0);
      for (let i = 0; i < 4; i++) mang(c, tron(66 + ((o.t * 5 + i * 16) % 64), Math.sin(i * 9 + o.t) * 14, 9 - i), "#9fdde0", 2);
    },
    gio(c, o) {
      for (const y of [-13, 0, 13])
        mang(
          c,
          (k) => {
            k.moveTo(28, y * 0.6);
            k.quadraticCurveTo(0, y - 14, -30, y);
            k.quadraticCurveTo(0, y - 2, 28, y * 0.6);
          },
          y ? "#a9dcea" : GIAY,
          2.5,
        );
    },
    loc(c, o) {
      c.translate(0, 126);
      if (that()) {
        // lốc bụi: cụm khói quay quanh trục, càng lên cao càng rộng
        for (let i = 0; i < 34; i++) {
          const y = (i / 34) * -250,
            r = 14 + i * 2.1,
            a = o.t / 3 + i * 2.4,
            z = 16 + i * 0.75;
          dat(
            c,
            "khoi",
            i % 3 ? "#d8ecf0" : "#7fa9b6",
            Math.sin(o.t / 5 + i / 4) * 9 + Math.cos(a) * r,
            y + Math.sin(a) * 7,
            z * 1.7,
            0.62,
            z,
          );
        }
        return;
      }
      for (let i = 0; i < 8; i++) {
        const y = -i * 33,
          r = 16 + i * 8.5;
        mang(c, tron(Math.sin(o.t / 3 + i) * 9, y, r, 11), i % 2 ? "#cfeaf0" : "#8fc7d8", 3);
      }
      mang(c, da([-6, -150], [16, -176], [26, -150], [6, -132]), SON, 2.5);
    },
    chum(c, o) {
      c.rotate(o.t * 0.18);
      mang(
        c,
        (q) => {
          q.moveTo(-14, 26);
          q.quadraticCurveTo(-36, 0, -12, -26);
          q.lineTo(12, -26);
          q.quadraticCurveTo(36, 0, 14, 26);
          q.closePath();
        },
        "#f4f1e6",
        3.5,
      );
      c.beginPath();
      c.moveTo(-24, 0);
      c.quadraticCurveTo(-10, -10, 0, 0);
      c.quadraticCurveTo(10, 10, 24, 0);
      c.lineWidth = 4;
      c.strokeStyle = "#3d78b8";
      c.stroke();
    },
    lo(c, o) {
      c.translate(0, 100);
      if (o.t < o.cho) return void mang(c, tron(0, 0, 44, 8), HOE, 3);
      const s = Math.min(1, (o.t - o.cho) / 5, (o.cho + o.song - o.t) / 6);
      if (that()) return luaThat(c, 56, 250 * s, o.t * 1.6, "#e2452b");
      for (const [k, m] of [
        [1, "#e2452b"],
        [0.7, "#f59a35"],
        [0.38, "#ffe59a"],
      ])
        lua(c, 48 * k, 250 * k * s, o.t + k * 9, m);
    },
    trang(c, o) {
      c.rotate(o.t * 0.24);
      for (let i = -3; i <= 3; i++)
        for (const h of [-1, 1])
          mang(c, da([h * 2, i * 9 - 4], [h * 15, i * 9 - 1], [h * 14, i * 9 + 6], [h * 2, i * 9 + 3]), i % 2 ? HOE : SON, 2);
      mang(c, tron(0, -34, 6 + (o.t % 4)), GIAY, 2);
    },
    lua(c, o) {
      const w = (x) => Math.sin(o.t / 2.4 + x / 22) * 11;
      mang(
        c,
        (k) => {
          for (let x = -76; x <= 66; x += 8) k.lineTo(x, w(x) - 11);
          k.lineTo(82, w(74));
          for (let x = 66; x >= -76; x -= 8) k.lineTo(x, w(x) + 11);
          k.closePath();
        },
        "#e8567c",
        3.5,
      );
      c.beginPath();
      for (let x = -70; x <= 62; x += 8) c.lineTo(x, w(x));
      c.lineWidth = 5;
      c.strokeStyle = HOE;
      c.stroke();
    },
    ken(c, o) {
      c.translate(0, 70);
      if (o.t < o.cho) {
        const p = o.t / o.cho;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.ellipse(0, -30 - i * 40, 70 - p * 24, 12, 0, o.t / 4 + i, o.t / 4 + i + 4.4);
          c.lineWidth = 5;
          c.strokeStyle = HOE;
          c.stroke();
        }
        return;
      }
      const s = Math.min(1, (o.t - o.cho) / 4);
      mang(c, tron(0, -76, 46 * s, 80 * s), GIAY, 4);
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.ellipse(0, -136 + i * 20, 45 * s * Math.sin(((i + 1) / 8) * Math.PI), 9, 0.2, 0, 3.2);
        c.lineWidth = 3;
        c.strokeStyle = i % 2 ? HOE : "#d8b35a";
        c.stroke();
      }
    },
    long(c, o) {
      c.rotate(-Math.atan2(o.vy, Math.abs(o.vx)));
      mang(
        c,
        (k) => {
          k.moveTo(34, 0);
          k.quadraticCurveTo(6, -15, -26, -7);
          k.lineTo(-20, 0);
          k.lineTo(-26, 7);
          k.quadraticCurveTo(6, 13, 34, 0);
        },
        GIAY,
      );
      mang(c, da([34, 0], [14, -7], [16, 0], [14, 6]), "#3f5d5a", 1.5);
      net(c, 2, [-34, 0], [24, 0]);
    },
    hac(c, o) {
      const v = Math.sin(o.t / 3.4) * 30;
      for (const h of [0.6, 1])
        mang(
          c,
          (k) => {
            k.moveTo(12, -4);
            k.quadraticCurveTo(-4, -30 * h - v, -36, -44 * h - v * 1.3);
            k.quadraticCurveTo(-34, -10 - v * 0.4, -18, 4);
            k.closePath();
          },
          h < 1 ? "#cfd8cf" : GIAY,
          3,
        );
      mang(c, tron(0, 2, 30, 12), GIAY);
      mang(c, da([-26, 2], [-56, -6], [-50, 10], [-24, 9]), "#3f5d5a");
      mang(c, da([22, -4], [48, -16], [54, -10], [26, 8]), GIAY, 3);
      mang(c, tron(52, -13, 8, 7), GIAY, 2.5);
      mang(c, tron(52, -18, 5, 3), SON, 1.5);
      mang(c, da([58, -15], [82, -9], [58, -9]), HOE, 2);
      mang(c, tron(54, -13, 1.8), MUC, 0);
    },
    giot(c, o) {
      c.rotate(-Math.atan2(o.vy, Math.abs(o.vx)));
      mang(
        c,
        (k) => {
          k.moveTo(-40, 0);
          k.quadraticCurveTo(-8, -18, 8, -16);
          k.arc(8, 0, 16, -1.57, 1.57);
          k.quadraticCurveTo(-8, 18, -40, 0);
        },
        MUC,
        0,
      );
      mang(c, tron(12, -5, 4, 3), "#8b8f98", 0);
      for (const [x, y] of [
        [-46, 8],
        [-54, -6],
      ])
        mang(c, tron(x, y, 4), MUC, 0);
    },
    ngua(c, o) {
      // bóng giấy cưỡi ngựa hắt ra từ lồng đèn
      if (that()) {
        c.save();
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", "#ffb84a", 0, 0, 74, 0.5);
        c.restore();
      }
      c.rotate(Math.sin(o.t / 4) * 0.12);
      for (const [d, a] of [
        [26, 0.22],
        [13, 0.4],
      ]) {
        c.save();
        c.globalAlpha *= a;
        c.translate(-d, 0);
        VeNguoi.VAT_NGUA(c, "#b58cf0");
        c.restore();
      }
      c.save();
      c.scale(1.08, 1.08);
      VeNguoi.VAT_NGUA(c, "#ffe2a0");
      c.restore();
      VeNguoi.VAT_NGUA(c, "#3a2766");
    },
    dkq(c, o) {
      // đèn kéo quân khổng lồ úp xuống, bóng giấy chạy vòng bên trong
      const k = o.cho ? Math.min(1, o.t / o.cho) : 1,
        w = 92,
        h = 112;
      c.globalAlpha *= 0.35 + 0.65 * k;
      c.translate(0, -(1 - k) * 220);
      c.save();
      c.globalAlpha *= 0.5;
      c.fillStyle = "#ffcf6a";
      c.fillRect(-w, -h, w * 2, h * 2);
      c.restore();
      if (that()) {
        c.save();
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", "#ffb84a", 0, 0, 190, 0.55);
        c.restore();
      }
      for (let i = 0; i < 6; i++) {
        const a = o.t / 9 + (i * Math.PI) / 3;
        c.save();
        c.globalAlpha *= Math.sin(a) > 0 ? 0.92 : 0.35;
        c.translate(Math.cos(a) * w * 0.86, (i % 2) * 74 - 34);
        c.scale(0.62 * Math.max(0.2, Math.abs(Math.sin(a))) * -1, 0.62);
        VeNguoi.VAT_NGUA(c, "#3a2766");
        c.restore();
      }
      for (const x of [-w, -w / 3, w / 3, w])
        chi(
          c,
          [
            [x, -h],
            [x, h],
          ],
          6,
          "#8a3a2a",
        );
      mang(c, da([-w - 16, -h], [0, -h - 58], [w + 16, -h]), "#c8402f", 4);
      mang(c, da([-w - 12, h - 8], [w + 12, h - 8], [w, h + 8], [-w, h + 8]), "#c8402f", 4);
    },
    tang(c, o) {
      c.rotate(o.nam ? 0 : o.t * 0.14);
      mang(c, da([-32, -8], [-20, -28], [6, -33], [28, -18], [33, 8], [16, 30], [-12, 31], [-30, 14]), "#b8683c", 4);
      for (const [x, y] of [
        [-12, -10],
        [10, -14],
        [2, 12],
        [18, 8],
      ])
        mang(c, tron(x, y, 4.5, 3.6), "#5e2c18", 1.4);
    },
    luoi(c, o) {
      // lưỡi khói cong
      if (that()) for (let i = 0; i < 4; i++) dat(c, "khoi", "#8fb7c9", -14 - i * 13, Math.sin(o.t / 3 + i) * 6, 26 - i * 3, 0.5 - i * 0.1);
      mang(
        c,
        (k) => {
          k.moveTo(-10, -40);
          k.quadraticCurveTo(44, 0, -10, 40);
          k.quadraticCurveTo(14, 0, -10, -40);
        },
        "#bfe0ea",
        2.5,
      );
    },
    roi(c, o) {
      // con rối gỗ chạy lạch cạch, tay chân khớp tròn, dây treo lên trời
      const s = Math.sin(o.t / 2.6) * 16;
      for (const x of [-12, 10]) net(c, 1.4, [x, -30], [x - 6, -210]);
      for (const h of [-1, 1]) {
        chi(
          c,
          [
            [0, 14],
            [h * s, 34],
          ],
          9,
          "#b5783c",
        );
        chi(
          c,
          [
            [h * s, 34],
            [h * s - 6, 54],
          ],
          8,
          "#d9a55e",
        );
        chi(
          c,
          [
            [0, -14],
            [22, -10 + (h * s) / 2],
          ],
          8,
          "#d9a55e",
        );
      }
      mang(c, da([-15, -20], [15, -20], [19, 20], [-19, 20]), "#c8402f");
      mang(c, da([-16, -2], [17, -2], [17, 5], [-16, 5]), HOE, 2);
      mang(c, tron(2, -36, 16, 17), "#e9cf9c");
      mang(c, da([-17, -44], [2, -62], [21, -44]), "#4d7a4a");
      for (const x of [4, 12]) mang(c, tron(x, -37, 2.2, 3), MUC, 0);
      net(c, 2.4, [4, -28], [13, -28]);
    },
    cot(c, o) {
      // cột đá ong trồi lên
      const s = o.t < o.cho ? 0.15 : Math.min(1, (o.t - o.cho + 1) / 5, (o.cho + o.song - o.t) / 6);
      c.translate(0, o.y);
      c.scale(1, Math.max(0.05, s));
      mang(c, da([-30, 4], [-24, -104], [-8, -128], [12, -118], [26, -90], [31, 4]), "#b8683c", 4);
      net(c, 2.2, [-27, -40], [28, -46]);
      net(c, 2.2, [-25, -80], [26, -84]);
      for (const [x, y] of [
        [-12, -20],
        [12, -28],
        [-8, -60],
        [14, -66],
        [2, -98],
      ])
        mang(c, tron(x, y, 5, 4), "#5e2c18", 1.6);
      mang(c, tron(-6, -124, 15, 5), "#4d7a4a", 2);
    },
    nghe(c, o) {
      // nghê đá đình làng: mình ngồi, bờm xoắn, miệng ngậm ngọc
      mang(
        c,
        (k) => {
          k.moveTo(-84, 82);
          k.quadraticCurveTo(-100, 0, -40, -24);
          k.lineTo(34, -20);
          k.quadraticCurveTo(76, 20, 80, 82);
          k.closePath();
        },
        "#9a9488",
        5,
      );
      for (const x of [-44, 34]) mang(c, da([x - 20, 20], [x + 20, 20], [x + 26, 84], [x - 26, 84]), "#aaa497", 4);
      for (let i = 0; i < 7; i++) {
        const a = 2.4 + i * 0.52;
        mang(c, tron(6 + Math.cos(a) * 50, -46 + Math.sin(a) * 44, 17), "#7f7a70", 3);
      }
      mang(c, tron(12, -44, 46, 40), "#b3ad9f", 4.5);
      for (const x of [2, 36]) {
        mang(c, tron(x, -56, 9, 8), GIAY, 2.5);
        mang(c, tron(x + 2, -55, 4), MUC, 0);
      }
      mang(c, tron(26, -36, 14, 9), "#9a9488", 3);
      mang(c, da([-10, -24], [52, -24], [42, -6], [0, -6]), "#5a2a20", 3);
      mang(c, tron(22, -14, 9), "#4d9a6a", 2.5);
      mang(c, tron(-62, 34, 16), "#7f7a70", 3);
    },
    dom(c, o) {
      const r = o.cho && o.t > o.cho ? 34 : 15 + Math.sin(o.t / 5) * 3;
      if (that()) {
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", "#b6e04a", 0, 0, r * 2.6, 0.7);
        dat(c, "quang", "#fbffd8", 0, 0, r, 1);
      } else {
        mang(c, tron(0, 0, r + 6), "#b6e04a", 2);
        mang(c, tron(0, 0, r * 0.6), GIAY, 0);
      }
      for (let i = 0; i < 5; i++) {
        const a = o.t / 9 + i * 1.26;
        mang(c, tron(Math.cos(a) * (r + 12), Math.sin(a) * (r + 6) * 0.7, 3), "#e8ff7a", 0);
      }
    },
    chu(c, o) {
      const p = Math.min(1, o.t / o.cho),
        ra = o.t > o.cho + 14 ? Math.max(0, (o.cho + o.song - o.t) / 12) : 1,
        k = 1 + (1 - p) ** 2 * 1.6;
      c.globalAlpha = p * ra;
      c.scale(k * o.h, k); // chữ luôn đọc xuôi
      mang(c, da([-140, -128], [140, -128], [140, 122], [-140, 122]), "#e2452e", 6);
      mang(c, da([-126, -114], [126, -114], [126, 108], [-126, 108]), GIAY, 3);
      const tu = o.co ? ["TÂM", "TRÍ", "NHÂN", "VÕ"][o.so % 4] : "VÕ";
      c.font = `700 ${[0, 0, 190, 150, 118][tu.length]}px "Saira Condensed", sans-serif`;
      c.textAlign = "center";
      c.fillStyle = MUC;
      c.fillText(tu, 0, tu.length > 3 ? 40 : tu.length > 2 ? 52 : 82);
      if (o.t >= o.cho)
        for (let i = 0; i < 9; i++)
          mang(c, tron(Math.cos(i * 2.4) * (140 + (o.t - o.cho) * 4), Math.sin(i * 2.4) * (120 + (o.t - o.cho) * 3), 9 - (i % 4)), MUC, 0);
    },
    chai(c, o) {
      // tấm chài xoè tròn, viền chì, mắt lưới thưa
      const k = Math.min(1, 0.45 + o.t / 14),
        r = 40 * k;
      if (o.nam) c.scale(1.2, 0.4);
      else c.rotate(o.t * 0.09);
      mang(c, tron(0, 0, r, r), "#cfe3e6", 0);
      c.save();
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.clip();
      for (let i = -3; i <= 3; i++) {
        net(c, 1.8, [i * 12, -r], [i * 12 + 14, r]);
        net(c, 1.8, [-r, i * 12], [r, i * 12 - 14]);
      }
      c.restore();
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63;
        mang(c, tron(Math.cos(a) * r, Math.sin(a) * r, 4.6), i % 2 ? "#8d9aa3" : HOE, 1.6);
      }
    },
    than(c, o) {
      if (that()) {
        c.save();
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", "#ff7a2a", 0, 0, 44, 0.8);
        c.restore();
      } else mang(c, tron(0, 0, 21), "#f2642b", 2);
      c.rotate(o.nam ? 0 : o.t * 0.22);
      mang(c, da([-15, -5], [-6, -15], [9, -13], [16, 0], [8, 13], [-9, 13]), "#3a2420", 3);
      net(c, 3, [-8, -3], [0, 2], [9, -4]);
      mang(c, da([-6, -2], [1, -7], [6, 1], [-1, 7]), "#ffb03a", 1);
    },
    topho(c, o) {
      // tô phở bốc khói, bánh phở lòng thòng
      for (let i = 0; i < 3; i++) {
        const p = (o.t / 22 + i / 3) % 1;
        c.globalAlpha = 0.6 * (1 - p);
        mang(c, tron(-10 + i * 10 + Math.sin(p * 5 + i) * 4, -20 - p * 24, 4 + p * 5), "#fff", 0);
      }
      c.globalAlpha = 1;
      c.rotate(Math.sin(o.t * 0.25) * 0.25);
      mang(
        c,
        (k) => {
          k.moveTo(-28, -8);
          k.quadraticCurveTo(-24, 18, -10, 20);
          k.lineTo(10, 20);
          k.quadraticCurveTo(24, 18, 28, -8);
          k.closePath();
        },
        "#fbf3e0",
        3.5,
      );
      net(c, 3, [-23, 5], [23, 5]);
      mang(c, tron(0, -8, 28, 8), "#e8b25a", 3);
      for (let i = 0; i < 4; i++)
        chi(
          c,
          [
            [-16 + i * 9, -8],
            [-12 + i * 9, -12],
            [-8 + i * 9, -6],
          ],
          3,
          "#fff8e6",
        );
      mang(c, tron(-8, -10, 7, 3), "#a8452e", 1.5);
      for (const [x, y] of [
        [4, -11],
        [13, -8],
        [-17, -6],
      ])
        mang(c, tron(x, y, 3, 1.8), "#4f8f45", 0);
      net(c, 3, [10, -10], [32, -30]);
      net(c, 3, [14, -9], [36, -26]);
    },
    vungnong(c, o) {
      // vũng nước dùng sôi trên đất
      const k = Math.min(1, 0.4 + o.t / 8);
      mang(c, tron(0, 0, 50 * k, 11), "#e8b25a", 3);
      mang(c, tron(-8, -2, 30 * k, 5), "#f8d58c", 0);
      for (let i = 0; i < 4; i++) {
        const p = (o.t / 26 + i / 4) % 1;
        c.globalAlpha = 0.6 * (1 - p);
        mang(c, tron(-33 + i * 21, -8 - p * 34, 4 + p * 6), "#fff", 0);
      }
      c.globalAlpha = 1;
    },
    quay(c, o) {
      // quầy phở: tủ kính, mái bạt, đèn
      mang(c, da([-40, -2], [40, -2], [36, 48], [-36, 48]), "#8a5a34", 4);
      for (const x of [-14, 12]) net(c, 2.4, [x, 2], [x, 46]);
      mang(c, da([-34, -34], [34, -34], [34, -2], [-34, -2]), "#dfe9e2", 3);
      for (let i = 0; i < 3; i++)
        mang(c, da([-28 + i * 20, -14], [-12 + i * 20, -14], [-15 + i * 20, -5], [-25 + i * 20, -5]), "#fbf3e0", 2);
      for (let i = 0; i < 6; i++)
        mang(
          c,
          da([-48 + i * 16, -52], [-32 + i * 16, -52], [-32 + i * 16, -34], [-40 + i * 16, -28], [-48 + i * 16, -34]),
          i % 2 ? GIAY : SON,
          2.4,
        );
      mang(c, tron(40, -18 + Math.sin(o.t / 9) * 2, 7, 9), HOE, 2.4);
    },
    luabep(c, o) {
      c.translate(0, 34);
      if (that()) {
        c.save();
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", "#ff7a2a", 0, -24, 54, 0.6);
        c.restore();
      }
      lua(c, 24, 74, o.t, "#f2642b");
      lua(c, 12, 40, o.t + 9, "#ffcf5a");
    },
    vungmat(c, o) {
      const k = Math.min(1, 0.4 + o.t / 10);
      mang(c, tron(0, 0, 66 * k, 11), HOE, 3);
      mang(c, tron(-14, -2, 34 * k, 4.5), "#f6cf62", 0);
      for (let i = 0; i < 4; i++) mang(c, tron(-42 * k + i * 28 * k, -4 - Math.abs(Math.sin(o.t / 14 + i)) * 5, 5), "#f6cf62", 2);
    },
    toong(c, o) {
      // tổ ong treo cành: năm vòng sáp chồng lên nhau
      const v = Math.sin(o.t / 7) * 1.5;
      for (const [y, a] of [
        [40, 16],
        [26, 28],
        [8, 35],
        [-12, 32],
        [-30, 21],
      ])
        mang(c, tron(v * (y / 40), y, a, 13), y % 4 ? HOE : "#d99a2b", 3);
      mang(c, tron(4, 12, 9, 10), MUC, 0);
      for (let i = 0; i < 3; i++) {
        const g = o.t / 8 + i * 2.1;
        mang(c, tron(Math.cos(g) * 44, Math.sin(g * 1.4) * 40, 6, 4.4), HOE, 2);
      }
    },
    ngoi(c) {
      mang(c, da([-26, -7], [2, -6], [34, 0], [2, 6], [-26, 7]), "#4a3426", 3);
      net(c, 2, [-18, -2], [10, -1]);
      mang(c, tron(-26, 0, 8, 9), HOE, 2.6);
    },
    noi(c, o) {
      // nồi nước dùng khổng lồ úp từ trên trời xuống
      lua(c, 34, 90, o.t, "#e8b25a");
      mang(c, da([-70, -44], [70, -44], [64, 50], [48, 60], [-48, 60], [-64, 50]), "#8fa3ad", 5);
      mang(c, tron(0, -44, 72, 16), "#e8b25a", 4);
      for (const s of [-1, 1])
        mang(
          c,
          da([s * 68, -26], [s * 90, -28], [s * 90, 0], [s * 67, 0], [s * 67, -8], [s * 80, -9], [s * 80, -19], [s * 68, -18]),
          "#5b5662",
          3,
        );
      net(c, 3, [-66, 10], [66, 10]);
      mang(c, da([-50, -36], [-38, -34], [-36, 48], [-46, 46]), "#c6d3d8", 0);
      for (let i = 0; i < 5; i++) mang(c, tron(-46 + i * 23, -46 + Math.sin(o.t / 4 + i) * 4, 7, 4), i % 2 ? "#4f8f45" : "#fff8e6", 2);
    },
    danong(c, o) {
      // đàn ong: càng to càng nhiều con, mỗi con bay một vòng riêng
      const [a, b] = o.r || [32, 28], // cảnh hô tuyệt kỹ vẽ vật không kèm cỡ
        n = Math.min(26, Math.round(a / 4));
      for (let i = 0; i < n; i++) {
        const g = i * 2.4 + o.t * (0.09 + (i % 3) * 0.03),
          q = 0.35 + ((i * 7) % 10) / 15,
          x = Math.cos(g) * a * q,
          y = Math.sin(g * 1.3 + i) * b * q,
          v = Math.sin(o.t * 1.4 + i) * 3;
        c.globalAlpha = 0.75;
        mang(c, tron(x - 3, y - 8 - v, 5, 7), "#eaf6f8", 1.5);
        c.globalAlpha = 1;
        mang(c, tron(x, y, 9, 6.5), HOE, 2.4);
        net(c, 3, [x - 2, y - 5], [x - 2, y + 5]);
        net(c, 3, [x + 3, y - 5], [x + 3, y + 5]);
        mang(c, tron(x + 9, y - 1, 4), MUC, 0);
      }
    },
    // ---------- Hình cho bộ chiêu riêng (chieu.js, hoa-than.js) ----------
    goc(c, o) {
      // gốc cây bật rễ, lăn tròn
      c.rotate(o.t * 0.16);
      for (let i = 0; i < 7; i++)
        chi(
          c,
          [
            [0, 0],
            [Math.cos(i * 0.9) * 30, Math.sin(i * 0.9) * 30],
          ],
          7 - (i % 3),
          "#6b4a2e",
        );
      mang(c, tron(0, 0, 21, 20), "#8a5a34", 3);
      mang(c, tron(1, -1, 13, 12), "#c99a62", 1.6);
      mang(c, tron(1, -1, 6, 5), "#a87443", 1.2);
    },
    re(c, o) {
      // rễ cây, gai nhọn đâm từ đất lên
      const cao = o.r[1] * 2 * (o.t < o.cho ? 0.15 : Math.min(1, (o.t - o.cho + 1) / 3, Math.max(0, o.cho + o.song - o.t + 1) / 4)),
        mau = o.muc ? ["#2a2624", "#171312"] : o.tim ? ["#4a3270", "#2b1b46"] : ["#6b4a2e", "#8a5a34"];
      c.translate(0, o.y);
      for (const [x, k, n] of [
        [-16, 0.66, -10],
        [15, 0.74, 12],
        [0, 1, 4],
      ])
        mang(
          c,
          (q) => {
            q.moveTo(x - 13, 4);
            q.quadraticCurveTo(x - 12 + n, -cao * k * 0.5, x + n, -cao * k);
            q.quadraticCurveTo(x + 14 + n, -cao * k * 0.42, x + 13, 4);
            q.closePath();
          },
          mau[x ? 1 : 0],
          3,
        );
      if (!o.muc && !o.tim) for (const x of [-8, 9]) mang(c, tron(x, -cao * 0.55, 9, 4), "#4d7a4a", 1.5);
    },
    voi(c, o) {
      // cột nước phụt từ đất
      const cao = o.r[1] * 2 * Math.min(1, (o.t + 1) / 5, Math.max(0.05, (o.cho + o.song - o.t) / 6)),
        r = Math.min(o.r[0] * 0.8, 46);
      c.translate(0, o.y);
      for (const [k, m] of [
        [1, "#3f9cc0"],
        [0.62, "#7fcbe0"],
        [0.26, "#dff6fb"],
      ])
        mang(
          c,
          (q) => {
            const w = r * k,
              s = Math.sin(o.t / 2) * 6;
            q.moveTo(-w * 0.7, 2);
            q.quadraticCurveTo(-w * 0.5 + s, -cao * 0.5, -w * 1.15, -cao * 0.9);
            q.quadraticCurveTo(0, -cao * (1.02 + k * 0.1), w * 1.15, -cao * 0.9);
            q.quadraticCurveTo(w * 0.5 + s, -cao * 0.5, w * 0.7, 2);
            q.closePath();
          },
          m,
          k === 1 ? 3 : 0,
        );
      for (let i = 0; i < 7; i++)
        mang(c, tron(Math.cos(i * 2.1 + o.t / 4) * r * 1.4, -cao * (0.5 + ((i * 3 + o.t) % 12) / 20), 5 - (i % 3)), "#cfeef2", 1);
    },
    song(c, o) {
      // con sóng cuộn đầu
      c.translate(0, o.y);
      const H = o.r[1] * 2,
        W = o.r[0] * 1.5;
      for (const [k, m] of [
        [1, "#2f86ae"],
        [0.76, "#5fb6cc"],
      ])
        mang(
          c,
          (q) => {
            q.moveTo(-W * 1.1 * k, 3);
            q.quadraticCurveTo(-W * 0.3, -H * 0.4 * k, W * 0.1, -H * 0.95 * k);
            q.quadraticCurveTo(W * 0.75, -H * 1.12 * k, W * 0.85 * k, -H * 0.55 * k);
            q.quadraticCurveTo(W * 0.5, -H * 0.8 * k, W * 0.35, -H * 0.45 * k);
            q.quadraticCurveTo(W * 0.3, -H * 0.15, W * 0.8, 3);
            q.closePath();
          },
          m,
          k === 1 ? 3 : 0,
        );
      for (let i = 0; i < 8; i++)
        mang(c, tron(W * (0.05 + i * 0.11), -H * (1 - Math.abs(i - 3) * 0.05) + Math.sin(o.t / 3 + i) * 5, 8 - (i % 3) * 2), "#eefafd", 1);
    },
    ao(c, o) {
      // vũng nước hay vũng mực loang trên đất
      c.translate(0, o.y);
      const k = Math.min(1, (o.t + 2) / 12, Math.max(0, o.cho + o.song - o.t) / 12) * (1 + Math.sin(o.t / 9) * 0.03);
      mang(c, tron(0, -2, o.r[0] * k, 13 * k), o.muc ? "#1b1716" : "#2f86ae", 2.5);
      for (let i = 0; i < 3; i++) {
        const q = (o.t / 40 + i / 3) % 1;
        c.beginPath();
        c.ellipse(0, -3, o.r[0] * k * q * 0.9, 10 * k * q, 0, 0, 7);
        c.lineWidth = 2 * (1 - q);
        c.strokeStyle = o.muc ? "#6a605c" : "#cfeef2";
        c.stroke();
      }
    },
    bong(c, o) {
      // cầu nước xoáy
      const r = Math.min(o.r[0], 44);
      mang(c, tron(0, 0, r, r), "#4aa6c8", 2.5);
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(0, 0, r * (0.85 - i * 0.24), r * (0.5 - i * 0.12), o.t / 7 + i, 0, 4.6);
        c.lineWidth = 4 - i;
        c.strokeStyle = "#dff6fb";
        c.stroke();
      }
      mang(c, tron(-r * 0.35, -r * 0.42, r * 0.2, r * 0.13), "#ffffff", 0);
    },
    thuyen(c, o) {
      c.translate(0, Math.sin(o.t / 3) * 3);
      mang(
        c,
        (q) => {
          q.moveTo(-64, -14);
          q.quadraticCurveTo(0, 12, 70, -22);
          q.quadraticCurveTo(44, 24, 0, 24);
          q.quadraticCurveTo(-46, 24, -64, -14);
          q.closePath();
        },
        "#8a5a34",
        3.5,
      );
      mang(
        c,
        (q) => {
          q.moveTo(-30, -4);
          q.quadraticCurveTo(-4, -48, 26, -6);
          q.closePath();
        },
        "#c99a62",
        3,
      );
      for (let i = 0; i < 6; i++) mang(c, tron(-60 + i * 24, 24 + Math.sin(o.t / 2 + i) * 4, 9), "#cfeef2", 1);
    },
    trongd(c, o) {
      // trống cái: thân đỏ, mặt da, đang gõ thì rung
      const g = o.nha && o.t % o.nha.moi < 8 ? 1.08 : 1;
      c.scale(g, g);
      mang(
        c,
        (q) => {
          q.moveTo(-26, -34);
          q.quadraticCurveTo(-46, 0, -26, 36);
          q.lineTo(26, 36);
          q.quadraticCurveTo(46, 0, 26, -34);
          q.closePath();
        },
        SON,
        3.5,
      );
      mang(c, da([-38, -6], [38, -6], [38, 6], [-38, 6]), HOE, 2);
      mang(c, tron(0, -34, 28, 9), "#f0dcb0", 3);
      for (let i = 0; i < 6; i++) mang(c, tron(-24 + i * 9.6, -25 + Math.abs(i - 2.5) * -1.6, 2.2), HOE, 0.8);
      if (o.dat || o.nam)
        for (const x of [-22, 22])
          chi(
            c,
            [
              [x, 32],
              [x * 1.4, 46],
            ],
            6,
            "#6b4a2e",
          );
    },
    cdieu(c, o) {
      // cánh diều sáo
      c.rotate(Math.sin(o.t / 14) * 0.16);
      mang(
        c,
        (q) => {
          q.moveTo(-54, 6);
          q.quadraticCurveTo(0, -34, 54, 6);
          q.quadraticCurveTo(0, 14, -54, 6);
          q.closePath();
        },
        "#e8567c",
        3,
      );
      mang(c, da([-12, 6], [12, 6], [0, 34]), HOE, 2.5);
      net(c, 2, [0, -12], [0, 34]);
      for (const h of [-1, 1]) net(c, 3, [h * 4, 32], [h * 12 + Math.sin(o.t / 6) * 8, 62]);
    },
    set(c, o) {
      // sét đánh từ trời: chờ thì hiện vệt mờ, tới giờ thì loé
      c.translate(0, o.y);
      if (o.t <= o.cho) {
        c.globalAlpha *= 0.3;
        return void mang(c, tron(0, -4, 34, 7), "#ffe58a", 0);
      }
      if (that())
        (c.save(),
          (c.globalCompositeOperation = "lighter"),
          dat(c, "quang", "#8fb8ff", 0, -160, 90, 0.7, 260),
          dat(c, "quang", "#fff2b0", 0, -8, 90, 0.8, 40),
          c.restore());
      const d = [];
      for (let i = 0; i <= 9; i++) d.push([i === 9 ? 0 : (((i * 7 + o.so * 3 + (o.t >> 1) * 5) % 9) - 4) * 8, -460 + i * 51]);
      for (const [w, m] of [
        [15, "#6f8fe8"],
        [8, "#ffe58a"],
        [3.5, "#ffffff"],
      ]) {
        c.beginPath();
        d.forEach(([x, y]) => c.lineTo(x, y));
        c.lineWidth = w;
        c.lineJoin = "round";
        c.strokeStyle = m;
        c.stroke();
      }
    },
    vang(c, o) {
      // trăng tròn
      if (that()) (c.save(), (c.globalCompositeOperation = "lighter"), dat(c, "quang", "#aebcff", 0, 0, 66, 0.75), c.restore());
      mang(c, tron(0, 0, 32), "#f3efd6", 2.5);
      for (const [x, y, r] of [
        [-10, -8, 7],
        [9, 4, 9],
        [-4, 14, 5],
        [12, -14, 4],
      ])
        mang(c, tron(x, y, r, r * 0.8), "#d8d2b0", 0);
    },
    netv(c, o) {
      // vệt chém còn đọng giữa không trung
      if (o.t <= o.cho) c.globalAlpha *= 0.3;
      c.rotate(-0.5 + (o.so % 3) * 0.5);
      const R = Math.max(o.r[0], o.r[1]) * 1.1,
        muc = o.muc;
      mang(
        c,
        (q) => {
          q.moveTo(-R, R * 0.36);
          q.quadraticCurveTo(R * 0.2, R * 0.1, R, -R * 0.42);
          q.quadraticCurveTo(R * 0.34, R * 0.46, -R, R * 0.36);
          q.closePath();
        },
        muc ? MUC : "#cbd3ff",
        2.5,
      );
    },
    manhv(c, o) {
      c.rotate(o.t * 0.4);
      mang(c, da([-13, -6], [4, -13], [13, 3], [-3, 12]), "#f4f1e6", 2.5);
      net(c, 2.4, [-6, 2], [4, -4], [7, 3]);
    },
    vach(c, o) {
      // vách gốm men xanh, nứt dần theo số phát đã đỡ
      const s = Math.min(1, (o.t + 1) / 8);
      c.translate(0, o.y);
      c.scale(1, s);
      const H = o.r[1] * 2;
      mang(c, da([-24, 3], [-20, -H], [20, -H], [24, 3]), "#f4f1e6", 4);
      for (let i = 0; i < 3; i++) mang(c, tron(0, -H * (0.2 + i * 0.29), 12, 9), "#3d78b8", 1.6);
      for (const y of [-H, -8]) mang(c, da([-26, y - 5], [26, y - 5], [26, y + 6], [-26, y + 6]), "#3d78b8", 2.5);
      if (o.tuong < 3) net(c, 2.5, [-14, -H * 0.9], [2, -H * 0.6], [-9, -H * 0.4], [8, -H * 0.12]);
    },
    khoim(c, o) {
      // đám khói
      const a = Math.min(1, (o.t + 3) / 10, Math.max(0, o.cho + o.song - o.t) / 14);
      for (let i = 0; i < 7; i++) {
        const x = Math.cos(i * 2.4 + o.t / 22) * o.r[0] * 0.6,
          y = Math.sin(i * 1.7 + o.t / 18) * o.r[1] * 0.6,
          r = 26 + (i % 3) * 9;
        if (that()) dat(c, "khoi", i % 2 ? "#a9bfcb" : "#7d95a6", x, y, r * 1.5, 0.6 * a);
        else ((c.globalAlpha = 0.6 * a), mang(c, tron(x, y, r), i % 2 ? "#a9bfcb" : "#8fa6b5", 0));
      }
    },
    bongk(c, o) {
      // phân thân: khói xám hay bóng tím, chỉ có dáng người và đôi mắt
      const m = o.tim ? "#3b2660" : "#6f8796";
      c.globalAlpha *= 0.85;
      if (that()) for (let i = 0; i < 3; i++) dat(c, "khoi", m, -10 - i * 14, 24 - i * 12, 44, 0.5);
      mang(
        c,
        (q) => {
          q.moveTo(-14, -34);
          q.quadraticCurveTo(-32, 24, -30 + Math.sin(o.t / 4) * 8, 72);
          q.quadraticCurveTo(0, 52, 26, 70);
          q.quadraticCurveTo(24, 10, 15, -34);
          q.closePath();
        },
        m,
        2.5,
      );
      chi(
        c,
        [
          [8, -22],
          [34, -14 + Math.sin(o.t / 3) * 6],
        ],
        9,
        m,
      );
      mang(c, tron(2, -50, 18, 20), m, 2.5);
      for (const x of [3, 13]) mang(c, tron(x, -52, 3.4, 2), o.tim ? "#ff5a6e" : "#eefafd", 0);
    },
    phi(c, o) {
      // phi tiêu gỗ, hay mũi đinh ba nước
      mang(c, da([-24, -3], [10, -4], [12, -11], [34, 0], [12, 11], [10, 4], [-24, 3]), o.nuoc ? "#7fcbe0" : "#b9c4cc", 2);
      if (!o.nuoc) mang(c, da([-30, -8], [-20, -2], [-20, 2], [-30, 8]), SON, 1.5);
    },
    sao(c, o) {
      // cầu sáng: vàng lục của đom đóm, có chay thì là cầu lửa
      const lua_ = o.chay;
      if (that())
        (c.save(),
          (c.globalCompositeOperation = "lighter"),
          dat(c, "quang", lua_ ? "#ff7a2a" : "#cfff6a", 0, 0, 74 + Math.sin(o.t / 3) * 6, 0.8),
          c.restore());
      if (o.cho > 1 && o.t <= o.cho) c.globalAlpha *= 0.4 + 0.3 * Math.sin(o.t / 2);
      c.rotate(o.t * 0.08);
      mang(
        c,
        (q) => {
          for (let i = 0; i < 16; i++)
            q.lineTo(Math.cos((i * Math.PI) / 8) * (i % 2 ? 19 : 36), Math.sin((i * Math.PI) / 8) * (i % 2 ? 19 : 36));
          q.closePath();
        },
        lua_ ? "#f2642b" : "#d8f06a",
        2,
      );
      mang(c, tron(0, 0, 16), "#fffbe0", 0);
    },
    bua(c, o) {
      c.rotate(o.t * 0.5);
      chi(
        c,
        [
          [0, 40],
          [0, -10],
        ],
        8,
        "#8a5a34",
      );
      mang(c, da([-30, -34], [30, -34], [30, -8], [-30, -8]), "#59545e", 4);
      mang(c, da([18, -34], [30, -34], [30, -8], [18, -8]), "#f2642b", 2);
    },
    kiem(c, o) {
      // thanh kiếm đỏ rực cắm từ trời
      if (that()) (c.save(), (c.globalCompositeOperation = "lighter"), dat(c, "quang", "#ff6a1e", 0, 0, 120, 0.7, 230), c.restore());
      lua(c, 40, 190, o.t, "#f2642b");
      mang(c, da([-26, -120], [26, -120], [22, 110], [0, 160], [-22, 110]), "#ff8a3a", 4);
      mang(c, da([-8, -118], [8, -118], [6, 112], [0, 134], [-6, 112]), "#ffe6a0", 0);
      mang(c, da([-54, -134], [54, -134], [48, -116], [-48, -116]), "#4a4650", 4);
      chi(
        c,
        [
          [0, -136],
          [0, -186],
        ],
        13,
        "#6b4a2e",
      );
      mang(c, tron(0, -192, 13), HOE, 3);
    },
    trien(c, o) {
      // con dấu son rơi xuống
      mang(c, da([-20, -130], [20, -130], [28, -56], [-28, -56]), "#8a2a1e", 4);
      mang(c, da([-64, -58], [64, -58], [64, 58], [-64, 58]), SON, 5);
      mang(c, da([-52, -46], [52, -46], [52, 46], [-52, 46]), "#f6e6c4", 2);
      for (const [a, b] of [
        [
          [-36, -30],
          [36, -30],
        ],
        [
          [0, -30],
          [0, 32],
        ],
        [
          [-36, 0],
          [36, 0],
        ],
        [
          [-36, 32],
          [36, 32],
        ],
        [
          [-36, -30],
          [-36, 32],
        ],
      ])
        net(c, 13, a, b);
    },
    phuong(c, o) {
      // chim phượng lửa
      const v = Math.sin(o.t / 3) * 20;
      if (that()) (c.save(), (c.globalCompositeOperation = "lighter"), dat(c, "quang", "#ff7a2a", 0, 0, 96, 0.7), c.restore());
      for (let i = -1; i < 2; i++)
        mang(
          c,
          (q) => {
            q.moveTo(-14, -4);
            q.quadraticCurveTo(-56, i * 16 + 4, -96, i * 24 + Math.sin(o.t / 4 + i) * 10);
            q.quadraticCurveTo(-58, i * 16 + 18, -14, 8);
            q.closePath();
          },
          i ? "#e8432a" : HOE,
          2,
        );
      for (const [h, m] of [
        [-1, "#c8302a"],
        [1, "#f2642b"],
      ])
        mang(
          c,
          (q) => {
            q.moveTo(16, -2);
            q.quadraticCurveTo(0, -50 - v * h, -50, -64 - v * h);
            q.quadraticCurveTo(-34, -30, -22, 4);
            q.closePath();
          },
          m,
          3,
        );
      mang(c, tron(4, 2, 26, 14), "#ff9a3a", 3);
      mang(c, tron(32, -12, 12, 11), "#ffb84a", 2.5);
      mang(c, da([42, -15], [58, -8], [42, -5]), HOE, 2);
      mang(c, tron(35, -14, 2.4), MUC, 0);
      for (let i = 0; i < 3; i++) net(c, 2.6, [28 - i * 4, -22], [22 - i * 9, -40 + i * 3]);
    },
    lu(c, o) {
      // lửa, dung nham cháy trên mặt đất
      c.translate(0, o.y);
      mang(c, tron(0, -1, o.r[0], 7), "#8a2a14", 1.5);
      for (const x of [-0.55, 0, 0.55])
        (c.save(),
          c.translate(x * o.r[0], 0),
          lua(c, 15, 40 * Math.min(1, Math.max(0.1, (o.song - o.t) / 14)), o.t * 2 + x * 9, "#f2642b"),
          c.restore());
    },
    tay(c, o) {
      // bàn tay khổng lồ: sứ trắng (ve) hoặc gỗ khớp tròn. dung: 1 thò từ dưới lên, -1 giáng từ trên xuống
      if (o.dung) c.rotate(o.dung > 0 ? -Math.PI / 2 : Math.PI / 2);
      const m = o.ve ? "#f4f1e6" : "#d9a55e",
        d = o.ve ? "#3d78b8" : "#a8682f";
      chi(
        c,
        [
          [-70, 0],
          [-20, 0],
        ],
        24,
        m,
      );
      for (const x of [-60, -34]) mang(c, tron(x, 0, 8, 14), d, 2);
      mang(c, (q) => q.roundRect(-22, -22, 42, 44, 12), m, 4);
      for (let i = 0; i < 4; i++) mang(c, (q) => q.roundRect(14, -22 + i * 11, 18, 10, 5), m, 2.5);
      mang(c, (q) => q.roundRect(-8, 10, 26, 13, 6), d, 2.5);
    },
    phan(c, o) {
      if (that()) (c.save(), (c.globalCompositeOperation = "lighter"), dat(c, "quang", "#ffd86a", 0, 0, 34, 0.6), c.restore());
      for (let i = 0; i < 6; i++)
        mang(c, tron(Math.cos(i * 2 + o.t / 5) * 15, Math.sin(i * 2.3 + o.t / 6) * 13, 4 - (i % 3)), i % 2 ? HOE : "#ffd9ec", 0.8);
    },
    buom(c, o) {
      const v = Math.abs(Math.sin(o.t / 3 + o.so)) * 0.8 + 0.2;
      for (const [y, r, m] of [
        [-9, 17, "#f0b63a"],
        [9, 12, "#e8567c"],
      ])
        for (const h of [-1, 1]) mang(c, tron(h * 13 * v, y, r * v, r), m, 2);
      mang(c, tron(0, 0, 3.4, 15), "#5a3a2a", 1.5);
    },
    de(c, o) {
      // cái đe nung đỏ rơi từ trên cao
      if (that()) {
        c.save();
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", "#ff6a1e", 0, 0, 120, 0.7);
        c.restore();
      }
      lua(c, 40, 120, o.t, "#f2642b");
      mang(
        c,
        da(
          [-74, -30],
          [-34, -38],
          [52, -38],
          [56, -10],
          [20, -2],
          [18, 18],
          [42, 28],
          [42, 44],
          [-42, 44],
          [-42, 28],
          [-18, 18],
          [-20, -4],
          [-52, -12],
        ),
        "#4a4650",
        5,
      );
      mang(c, da([-34, -38], [52, -38], [54, -26], [-46, -26]), "#f2642b", 2);
      mang(c, da([-42, 34], [42, 34], [42, 44], [-42, 44]), "#d8492a", 2);
    },
  };
  // Các hình này đã vẽ theo cỡ vùng trúng `r`, không phóng thêm theo `co`.
  const THEO_R = new Set(["re", "voi", "song", "ao", "netv", "lu", "set", "khoim", "vach"]);
  function ve(c, o) {
    if (!VAT[o.k]) return;
    c.save();
    c.translate(o.x, -o.y);
    const h = Math.sign(o.vx) || o.h, // bay hướng nào thì quay mặt hướng đó
      co = THEO_R.has(o.k) ? 1 : o.co || 1;
    c.scale(h * co, co);
    if (o.t < (o.treo || 0)) c.globalAlpha = 0.35 + (0.5 * o.t) / o.treo; // đang chờ thì hiện mờ
    o = { cho: 0.01, ...o, h };
    VAT[o.k](c, o);
    c.restore();
  }

  // ---------- Vụ nổ, mảnh văng ----------
  const ds = [];
  const them = (o) => ds.length < 240 && ds.push({ t: 0, vx: 0, vy: 0, g: 0, r: 10, xoay: 0, ...o });
  const vang = (n, x, y, mau, v = 7, r = 7, them_ = {}) => {
    for (let i = 0; i < Math.ceil(n * MucHinh.hat); i++) {
      const a = Math.random() * 6.3,
        q = v * (0.3 + Math.random());
      them({
        l: "manh",
        x,
        y,
        vx: Math.cos(a) * q,
        vy: Math.sin(a) * q + 2,
        g: 0.35,
        r: r * (0.5 + Math.random()),
        mau: Array.isArray(mau) ? mau[i % mau.length] : mau,
        song: 22 + Math.random() * 16,
        xoay: a,
        ...them_,
      });
    }
  };
  const NO = {
    khoi: (e) => {
      for (let i = 0; i < 9; i++)
        them({
          l: "bui",
          x: e.x + (Math.random() - 0.5) * 70,
          y: 20 + Math.random() * 130,
          vx: (Math.random() - 0.5) * 5,
          vy: Math.random() * 2,
          r: 16 + Math.random() * 14,
          song: 22,
          mau: "#9fc0cf",
        });
      them({ l: "trang", x: e.x, y: e.y, r: 80, song: 12, h: e.h, mau: "#bfe0ea" });
    },
    bong: (e) => {
      vang(12, e.x, e.y, ["#b58cf0", "#ffe2a0", "#f1e8d2"], 8, 7);
      them({ l: "trang", x: e.x, y: e.y, r: 84, song: 13, h: e.h, mau: "#c9a8ff" });
    },
    day: (e) => {
      for (const y of [-14, 0, 14]) them({ l: "vach", x: e.x + e.h * e.r, y: e.y + y, r: e.r * 1.6, h: e.h, song: 14, mau: GIAY });
      them({ l: "vong", x: e.x + e.h * e.r, y: e.y, r: 30, song: 12, mau: HOE });
    },
    da: (e) => {
      vang(14, e.x, 40, ["#b8683c", "#8f4a2a", "#d08a56"], 9, 11);
      them({ l: "vong", x: e.x, y: 14, r: 90, song: 16, mau: "#d08a56", det: 0.25 });
    },
    vong: (e) => them({ l: "vong", x: e.x, y: e.y, r: e.r, song: 18, mau: HOE }),
    tia: (e) => {
      vang(20, e.x, 60, ["#ffcf5a", "#f2642b", "#fff1c4"], 12, 6);
      them({ l: "toe", x: e.x, y: e.y, r: 60, song: 12, xoay: 1, mau: "#f2642b" });
      them({ l: "vong", x: e.x, y: 14, r: 80, song: 16, mau: "#f2642b", det: 0.25 });
    },
    mat: (e) => vang(12, e.x, e.y, [HOE, "#f6cf62"], 7, 9),
    nuoc: (e) => {
      vang(16, e.x, 20, ["#5fb6cc", "#cfeef2"], 11, 9);
      them({ l: "vong", x: e.x, y: 14, r: 70, song: 16, mau: "#5fb6cc", det: 0.25 });
    },
    gio: (e) => them({ l: "vong", x: e.x, y: e.y, r: 70, song: 16, mau: "#a9dcea", det: 0.6 }),
    trang: (e) => them({ l: "trang", x: e.x, y: e.y, r: Math.max(70, e.r), song: 14, h: e.h, mau: "#cbd3ff" }),
    net: (e) => {
      them({ l: "trang", x: e.x - e.h * 40, y: e.y, r: 130, song: 18, h: e.h, mau: "#3a2f2a" });
      vang(12, e.x, e.y, [MUC, "#4a4f5a"], 10, 9);
    },
    sang: (e) => {
      for (const [r, m] of [
        [Math.min(e.r, 220), "#cfff6a"],
        [70, "#fffbe0"],
      ])
        them({ l: "vong", x: e.x, y: e.y, r, song: 16, mau: m });
      vang(12, e.x, e.y, ["#e8ff7a", "#fffbe0"], 9, 5);
    },
    manh: (e) => {
      vang(18, e.x, e.y, ["#f4f1e6", "#3d78b8"], 11, 11);
      them({ l: "vong", x: e.x, y: e.y, r: 100, song: 16, mau: "#7fb0de" });
    },
  };
  // Đổi sự kiện của luật thành hình.
  function suKien(e) {
    if (e.l === "trung") {
      them({ l: "toe", x: e.x, y: e.y, r: e.manh ? 62 : 38, song: 11, xoay: Math.random() * 6, mau: e.manh ? SON : HOE });
      vang(e.manh ? 9 : 4, e.x, e.y, [HOE, SON, GIAY], e.manh ? 10 : 6, 6);
    } else if (e.l === "tron") {
      // đỡ trọn: chớp trắng, hai vòng lan, tia vàng
      them({ l: "toe", x: e.x, y: e.y, r: 74, song: 16, mau: "#9fe0ff" });
      them({ l: "vong", x: e.x, y: e.y, r: 120, song: 20, mau: "#9fe0ff" });
      them({ l: "vong", x: e.x, y: e.y, r: 64, song: 14, mau: HOE });
      vang(14, e.x, e.y, [HOE, "#d8f3ff", GIAY], 12, 6);
    } else if (e.l === "phan") {
      // phản đòn: gương trăng loé trước mặt
      them({ l: "trang", x: e.x, y: e.y, r: 110, song: 18, h: 1, mau: "#cbd3ff" });
      them({ l: "vong", x: e.x, y: e.y, r: 130, song: 20, mau: "#cbd3ff" });
      vang(16, e.x, e.y, ["#cbd3ff", GIAY], 12, 7);
    } else if (e.l === "do") them({ l: "vong", x: e.x, y: e.y, r: 34, song: 10, mau: "#6fa8d8" });
    else if (e.l === "vothu") {
      them({ l: "toe", x: e.x, y: e.y, r: 90, song: 20, mau: "#6fa8d8" });
      vang(14, e.x, e.y, ["#6fa8d8", GIAY], 10, 9);
    } else if (e.l === "no") NO[e.k]?.(e);
    else if (e.l === "tan") {
      if (e.k === "trang") (them({ l: "toe", x: e.x, y: e.y, r: 74, song: 14, mau: SON }), vang(14, e.x, e.y, [SON, HOE], 11, 7));
      else if (e.vo) NO.manh(e);
      else if (e.k === "de") (NO.da(e), NO.tia({ ...e, h: 1 }));
      else if (e.k === "than") vang(6, e.x, e.y, ["#ffcf5a", "#f2642b"], 6, 5);
      else if (e.k === "topho") vang(9, e.x, e.y, ["#fbf3e0", "#e8b25a", "#4f8f45"], 7, 7);
      else if (e.k === "noi") (NO.da(e), vang(16, e.x, e.y, ["#e8b25a", "#fff8e6"], 12, 9));
      else if (e.k === "danong") vang(5, e.x, e.y, [HOE, MUC], 6, 4);
      else if (e.k === "dom") vang(10, e.x, e.y, ["#e8ff7a", "#b6e04a"], 7, 5);
      else if (e.k === "nghe" || e.k === "cot" || e.k === "tang" || e.k === "trien") NO.da(e);
      else if (["voi", "song", "bong", "thuyen"].includes(e.k)) NO.nuoc(e);
      else if (["phuong", "kiem", "lo", "lu", "sao"].includes(e.k) && e.chay) NO.tia(e);
      else if (e.k === "sao") NO.sang({ ...e, r: 90 });
      else if (e.k === "vach" || e.k === "manhv") vang(e.k === "vach" ? 14 : 4, e.x, e.y, ["#f4f1e6", "#3d78b8"], 8, 8);
      else if (e.k === "goc" || e.k === "re") vang(7, e.x, e.y, e.muc ? MUC : ["#8a5a34", "#4d7a4a"], 7, 7);
      else if (e.k === "roi") vang(8, e.x, e.y, ["#d9a55e", "#b5783c", SON], 7, 8);
      else if (["den", "chum", "chep", "giot", "long"].includes(e.k))
        vang(7, e.x, e.y, { chep: ["#5fb6cc", SON], giot: MUC, long: GIAY }[e.k] || [HOE, "#f2642b"], 6, 6);
    } else if (e.l === "luot")
      for (let i = 0; i < 5; i++) them({ l: "vach", x: e.x - e.h * i * 12, y: e.y + 30 + i * 24, r: 60, h: e.h, song: 12, mau: GIAY });
    else if (e.l === "nga" || e.l === "cham" || e.l === "nhay")
      for (let i = 0; i < (e.l === "nga" ? 7 : 3); i++)
        them({
          l: "bui",
          x: e.x + (Math.random() - 0.5) * 60,
          y: 6 + (e.y || 0),
          vx: (Math.random() - 0.5) * 4,
          vy: Math.random() * 1.4,
          r: 8 + Math.random() * 9,
          song: 18,
          mau: "#e6d2a8",
        });
    else if (e.l === "hien") {
      // biến hình: chớp trắng, ba vòng lan và cụm khói che lúc đổi dạng
      them({ l: "toe", x: e.x, y: e.y, r: 170, song: 20, mau: e.mau || SON });
      for (const r of [240, 160, 90]) them({ l: "vong", x: e.x, y: e.y, r, song: 26, mau: e.mau || HOE });
      for (let i = 0; i < 12; i++)
        them({
          l: "bui",
          x: e.x + (Math.random() - 0.5) * 90,
          y: 10 + Math.random() * 170,
          vx: (Math.random() - 0.5) * 6,
          vy: Math.random() * 3,
          r: 20 + Math.random() * 16,
          song: 30,
          mau: "#fff3d6",
        });
      vang(24, e.x, e.y, [e.mau || SON, HOE, GIAY], 15, 9);
    } else if (e.l === "thoat" || e.l === "bua") {
      them({ l: "vong", x: e.x, y: e.y, r: 180, song: 22, mau: "#6fa8d8" });
      vang(16, e.x, e.y, [HOE, GIAY], 13, 8);
    }
  }
  // Hình món trang bị, vẽ trong ô vuông 48 điểm, gốc ở giữa.
  const HINH_DO = {
    da: (c, m) => {
      mang(c, da([-18, 8], [-10, -10], [14, -12], [19, 6], [8, 14], [-12, 14]), m);
      net(c, 2, [-8, 2], [8, -4]);
      net(c, 2, [-3, 8], [11, 2]);
    },
    toi: (c, m) => {
      for (let i = 0; i < 3; i++)
        mang(
          c,
          da(
            [-8 - i * 4, -16 + i * 9],
            [8 + i * 4, -16 + i * 9],
            [13 + i * 4, i * 9],
            [6, -4 + i * 9],
            [0, i * 9],
            [-6, -4 + i * 9],
            [-13 - i * 4, i * 9],
          ),
          m,
          2.4,
        );
    },
    guoc: (c, m) => {
      mang(c, da([-19, -2], [16, -8], [20, 0], [-18, 6]), m);
      mang(c, da([-14, 6], [-6, 5], [-6, 13], [-14, 13]), m);
      mang(c, da([6, 3], [14, 1], [14, 10], [6, 12]), m);
      net(c, 5, [2, -5], [8, -13], [13, -6]);
    },
    bau: (c, m) => {
      mang(c, tron(0, 7, 13, 12), m);
      mang(c, tron(0, -8, 8, 8), m);
      mang(c, da([-3, -16], [3, -16], [4, -21], [-4, -21]), "#6b4a2e", 2);
      net(c, 3, [-7, -2], [7, -2]);
    },
    chuong: (c, m) => {
      mang(
        c,
        (k) => {
          k.moveTo(-15, 12);
          k.quadraticCurveTo(-11, 4, -10, -6);
          k.quadraticCurveTo(0, -22, 10, -6);
          k.quadraticCurveTo(11, 4, 15, 12);
          k.closePath();
        },
        m,
      );
      mang(c, tron(0, 16, 4), m);
      net(c, 2, [-11, 3], [11, 3]);
    },
    khien: (c, m) => {
      mang(c, tron(0, 0, 18), m);
      for (const r of [12, 6]) {
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.lineWidth = 2;
        c.strokeStyle = MUC;
        c.stroke();
      }
      mang(c, tron(0, 0, 3), SON, 2);
    },
    tuva: (c, m) => {
      mang(
        c,
        (k) => {
          k.moveTo(-18, -8);
          k.quadraticCurveTo(0, 18, 19, -14);
          k.quadraticCurveTo(22, 14, 0, 17);
          k.quadraticCurveTo(-14, 14, -21, -5);
          k.closePath();
        },
        m,
      );
      net(c, 3, [-6, 7], [-9, 13]);
    },
    vong: (c, m) => {
      c.beginPath();
      c.arc(0, 1, 14, 0.5, 5.8);
      for (const [w, q] of [
        [10, MUC],
        [5, m],
      ]) {
        c.lineWidth = w;
        c.strokeStyle = q;
        c.stroke();
      }
      mang(c, tron(12, 8, 4), HOE, 2);
      mang(c, tron(13, -5, 4), HOE, 2);
    },
    den: (c, m) => {
      mang(c, da([-12, 16], [12, 16], [7, 8], [-7, 8]), "#6b4a2e");
      mang(
        c,
        (k) => {
          k.moveTo(-7, 8);
          k.quadraticCurveTo(-14, -6, -5, -18);
          k.lineTo(5, -18);
          k.quadraticCurveTo(14, -6, 7, 8);
          k.closePath();
        },
        GIAY,
      );
      mang(c, tron(0, -2, 4, 8), m, 2);
    },
    tui: (c, m) => {
      mang(
        c,
        (k) => {
          k.moveTo(-6, -8);
          k.quadraticCurveTo(-22, 8, -10, 17);
          k.lineTo(10, 17);
          k.quadraticCurveTo(22, 8, 6, -8);
          k.closePath();
        },
        "#c9a66b",
      );
      mang(c, da([-9, -16], [9, -16], [6, -7], [-6, -7]), "#c9a66b");
      mang(c, tron(0, 5, 5, 8), m, 2);
      net(c, 2, [0, -1], [0, 12]);
    },
    phao: (c, m) => {
      net(c, 3, [0, -20], [0, 14]);
      for (let i = 0; i < 4; i++)
        for (const h of [-1, 1]) mang(c, da([h * 2, -14 + i * 8], [h * 14, -10 + i * 8], [h * 13, -4 + i * 8], [h * 2, -8 + i * 8]), m, 2);
      mang(c, tron(0, -21, 4), HOE, 2);
    },
    bua: (c, m) => {
      mang(c, da([-9, -19], [9, -19], [9, 18], [0, 13], [-9, 18]), m);
      net(c, 2.5, [0, -14], [0, 8]);
      net(c, 2.5, [-5, -9], [5, -9]);
      net(c, 2.5, [-5, -2], [5, -2], [-4, 5]);
    },
  };
  function veDo(c, ma, x, y, co) {
    const o = LDD.DO[ma] || ma; // mã trang bị, hoặc thẳng một món có hinh, mau (phúc lộc của Trụ đài)
    c.save();
    c.translate(x + co / 2, y + co / 2);
    c.scale(co / 48, co / 48);
    HINH_DO[o.hinh](c, o.mau);
    c.restore();
  }
  function buoc() {
    for (const p of ds) {
      p.t++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy -= p.g;
      if (p.y < 4 && p.g) {
        p.y = 4;
        p.vy *= -0.3;
        p.vx *= 0.7;
      }
    }
    for (let i = ds.length; i--;) if (ds[i].t >= ds[i].song) ds.splice(i, 1);
  }
  // giua: đang ở đâu giữa hai nhịp luật (0 tới 1), để hạt cũng trôi mượt trên màn 120 hình
  function veHat(c, giua = 1) {
    for (const p of ds) {
      const k = p.t / p.song;
      c.save();
      c.translate(p.x - (p.vx || 0) * (1 - giua), (p.vy || 0) * (1 - giua) - p.y);
      if (p.l === "manh") {
        c.rotate(p.xoay + p.t * 0.2);
        const r = p.r * (1 - k * 0.6);
        mang(c, da([-r, -r * 0.5], [r, 0], [-r * 0.4, r * 0.8]), p.mau, 2);
      } else if (p.l === "toe" && that()) {
        // chớp sáng, tia lửa bắn, khói tan
        const r = p.r * 1.25;
        dat(c, "khoi", "#d9cdbd", 0, 0, r * (0.6 + k * 0.8), 0.4 * (1 - k));
        c.globalCompositeOperation = "lighter";
        dat(c, "quang", p.mau, 0, 0, r * (1.1 + k * 0.6), 1 - k);
        dat(c, "quang", "#fffbe8", 0, 0, r * 0.75 * (1 - k * 0.6), 1.3 * (1 - k));
        c.rotate(p.xoay);
        c.lineCap = "round";
        for (let i = 0; i < 11; i++) {
          const a = i * 2.4,
            d = r * (0.35 + ((i * 7) % 5) * 0.2) * (0.4 + k * 1.1);
          c.beginPath();
          c.moveTo(Math.cos(a) * d * 0.45, Math.sin(a) * d * 0.45);
          c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
          c.lineWidth = 3.2 * (1 - k);
          c.strokeStyle = i % 2 ? "#fff1c4" : "#ffae42";
          c.stroke();
        }
      } else if (p.l === "vong" && that()) {
        c.scale(1, p.det || 1);
        c.globalCompositeOperation = "lighter";
        const r = p.r * (0.3 + 0.7 * Math.sqrt(k)),
          g = c.createRadialGradient(0, 0, r * 0.72, 0, 0, r * 1.08);
        c.globalAlpha = 1 - k;
        g.addColorStop(0, "rgb(0 0 0 / 0)");
        g.addColorStop(0.7, p.mau);
        g.addColorStop(0.8, "#fff6dc");
        g.addColorStop(1, "rgb(0 0 0 / 0)");
        c.fillStyle = g;
        c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
      } else if (p.l === "bui" && that()) dat(c, "khoi", p.mau, 0, 0, p.r * (1.6 + k * 2.4), 0.55 * (1 - k));
      else if (p.l === "toe") {
        c.rotate(p.xoay);
        const r = p.r * (0.55 + 0.45 * Math.min(1, k * 4)) * (1 - k * k * 0.5);
        for (const [s, m] of [
          [1, p.mau],
          [0.55, GIAY],
        ])
          mang(
            c,
            (q) => {
              for (let i = 0; i < 18; i++) {
                const a = (i * Math.PI) / 9,
                  d = r * s * (i % 2 ? 0.45 : 1 - ((i * 7) % 5) * 0.09);
                q.lineTo(Math.cos(a) * d, Math.sin(a) * d);
              }
              q.closePath();
            },
            m,
            3,
          );
      } else if (p.l === "vong") {
        c.scale(1, p.det || 1);
        c.beginPath();
        c.arc(0, 0, p.r * (0.3 + 0.7 * Math.sqrt(k)), 0, 7);
        for (const [w, m] of [
          [14 * (1 - k) + 3, MUC],
          [9 * (1 - k), p.mau],
        ]) {
          c.lineWidth = w;
          c.strokeStyle = m;
          c.stroke();
        }
      } else if (p.l === "trang") {
        c.scale(p.h, 1);
        c.rotate(-1.2 + k * 1.6);
        const r = p.r;
        mang(
          c,
          (q) => {
            q.arc(0, 0, r, -1.1, 1.1);
            q.quadraticCurveTo(r * (0.7 + k * 0.6), 0, r * Math.cos(1.1), -r * Math.sin(1.1));
            q.closePath();
          },
          p.mau,
          3.5,
        );
      } else if (p.l === "vach") net(c, 4 * (1 - k), [0, 0], [-p.h * p.r * (0.4 + k), 0]);
      else mang(c, tron(0, 0, p.r * (1 - k * 0.7)), p.mau, 2);
      c.restore();
    }
  }
  root.VeVat = { ve, veDo, suKien, buoc, veHat, lua, xoa: () => (ds.length = 0) };
})(globalThis);
