// Vẽ võ sĩ bằng nét khắc gỗ: mảng màu phẳng, viền mực đậm. Người là con rối nhiều khớp, tư thế nằm ở bảng TU_THE.
((root) => {
  const MUC = "#231a14",
    RAD = Math.PI / 180;
  // Góc tính bằng độ: 0 buông thẳng xuống, 90 chỉ ra trước mặt, 180 chỉ lên trời.
  // [nghiêng mình, hạ người, đầu, tay trước trên, dưới, tay sau trên, dưới, chân trước trên, dưới, chân sau trên, dưới, vũ khí, xoay cả người]
  const TU_THE = {
    dung: [6, 5, 0, 38, 98, 12, 72, 24, 4, -20, -30, 150, 0],
    khong: [8, 0, -4, 62, 120, -50, -20, 58, -12, -4, -52, 160, 0],
    roi: [2, 0, 6, 110, 140, -80, -60, 40, -10, -12, -44, 170, 0],
    thu: [-8, 12, 4, 72, 164, 56, 150, 36, 4, -30, -46, 172, 0],
    trung: [-24, 4, -16, 62, 34, -58, -26, 28, 16, -10, -28, 110, 0],
    bay: [-14, 0, -20, 120, 150, 70, 110, 50, 20, 20, -20, 150, -62],
    nga: [-4, -6, -6, 150, 160, 20, 10, 10, 4, -4, -8, 170, -88],
    choang: [16, 8, 26, 14, 22, -8, 2, 22, 2, -16, -30, 40, 0],
    gom: [4, 9, 2, -32, 58, 42, 104, 32, 0, -28, -42, 125, 0],
    vuon: [22, 9, -8, 88, 92, -52, -74, 50, 4, -38, -52, 92, 0],
    nhun: [20, 24, -6, 18, 84, -32, 38, 64, -22, -34, -64, 140, 0],
    da: [-18, 2, 10, 42, 112, -42, 18, 96, 88, -8, -14, 165, 0],
    giuong: [-10, 5, 6, 170, 214, 60, 112, 26, 4, -25, -36, 225, 0],
    vung: [24, 11, -8, 100, 80, -42, -62, 53, 2, -42, -54, 72, 0],
    hat: [-6, -4, -14, 150, 164, -32, 18, 20, 8, -25, -62, 166, 0],
    bo: [42, 20, -18, 60, 38, 50, 34, 62, -6, -44, -64, 38, 0],
    day: [16, 7, -6, 88, 92, 80, 90, 43, 2, -34, -48, 112, 0],
    gio: [-5, 0, -10, 164, 178, 158, 174, 18, 4, -18, -25, 186, 0],
    xoe: [0, 4, 0, 95, 110, -95, -110, 28, 6, -28, -8, 100, 0],
    huc: [62, 22, -44, -20, -52, -30, -62, 56, -10, -50, -72, 70, 0],
    chim: [0, 120, 0, 170, 178, 165, 175, 20, -20, -20, -40, 180, 0],
    luot: [36, 14, -20, -30, -12, -52, -32, 62, 18, -55, -78, 60, 0],
  };
  // Màu áo: xoay sắc các mảng vải. Da người, mực và màu xám giữ nguyên.
  const AO = [0, 130, 205, 285, "muc", "vang"], // góc xoay sắc; "muc": áo mực tàu đen trắng, "vang": áo dát vàng
    GIU = new Set([
      "#edb98c",
      "#e3ad83",
      "#f0b48a",
      "#f4c39b",
      "#f4c79f",
      "#f8dcc0",
      "#f5d9bd",
      "#f2d3b8",
      "#f8dcc6",
      "#ea8b77",
      "#ec9a80",
      "#7d1f1a",
      "#231a14",
      "#8a5a34",
      "#4a3426",
    ]),
    khoMau = new Map();
  let ao = 0;
  function mauAo(m) {
    if (!ao || GIU.has(m)) return m;
    const k = m + ao;
    if (!khoMau.has(k)) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16) / 255),
        max = Math.max(r, g, b),
        min = Math.min(r, g, b),
        d = max - min,
        l = (max + min) / 2,
        s = d ? d / (1 - Math.abs(2 * l - 1)) : 0,
        h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      khoMau.set(
        k,
        AO[ao] === "muc"
          ? `hsl(26 9% ${12 + l * l * 82}%)`
          : AO[ao] === "vang"
            ? `hsl(${38 + l * 12} ${s < 0.16 ? 38 : 82}% ${18 + l * 62}%)`
            : s < 0.16
              ? m
              : `hsl(${(h * 60 + AO[ao]) % 360} ${s * 100}% ${l * 100}%)`,
      );
    }
    return khoMau.get(k);
  }
  const diem = (x, y, g, l) => [x + Math.sin(g * RAD) * l, y + Math.cos(g * RAD) * l];
  // Mức Trung, Cao: mỗi mảng có khối (sáng từ trên trái, tối về dưới phải), viền mảnh. `van` do san.js đặt lúc vẽ nền.
  const that = () => !!root.VatLieu?.co;
  let van = null;
  const VIEN = "rgb(20 11 8 / .62)";
  // `h` là hộp bao [x, y, nửa rộng, nửa cao, tròn] mà `tron`, `da` gắn sẵn: có thì phủ một dải màu trơn, không thì tô viền trong
  function khoi(c, p, d, luc, h) {
    c.save();
    if (h) {
      const [x, y, r, q, la] = h;
      if (la) (c.translate(x, y), c.scale(r, q));
      const g = la
        ? c.createRadialGradient(-0.34, -0.42, 0.05, 0, 0, 1.02)
        : c.createLinearGradient(x - r * 0.7, y - q, x + r * 0.7, y + q);
      g.addColorStop(0, `rgb(255 244 214 / ${(la ? 0.42 : 0.24) * luc})`);
      g.addColorStop(0.42, "rgb(255 244 214 / 0)");
      g.addColorStop(0.6, "rgb(20 8 22 / .04)");
      g.addColorStop(1, `rgb(20 8 22 / ${(la ? 0.55 : 0.32) * luc})`);
      c.fillStyle = g;
      if (la) (c.beginPath(), c.arc(0, 0, 1, 0, 7), c.fill());
      else c.fill(p);
    } else {
      c.clip(p);
      c.lineJoin = "round";
      for (const [dau, mau] of [
        [-1, "20 8 22 / .2"],
        [1, "255 244 214 / .13"],
      ]) {
        c.translate(dau * d * 0.55, dau * d * 0.7);
        c.strokeStyle = `rgb(${mau})`;
        for (const w of [1.2, 2.8]) {
          c.lineWidth = d * w;
          c.stroke(p);
        }
        c.translate(-dau * d * 0.55, -dau * d * 0.7);
      }
    }
    c.restore();
  }
  // Khúc tay chân thon dần, bắp phồng ở `bung` (0..1), sáng tối vòng quanh như khối trụ
  function khuc(c, [x, y], [x1, y1], r, r1, mau, bung = 0.35, phong = 1.14) {
    const g = Math.atan2(y1 - y, x1 - x),
      l = Math.hypot(x1 - x, y1 - y),
      R = Math.max(r, r1) * phong,
      p = new Path2D();
    c.save();
    c.translate(x, y);
    c.rotate(g);
    p.moveTo(0, -r);
    p.quadraticCurveTo(l * bung, -R * 1.12, l, -r1);
    p.arc(l, 0, r1, -Math.PI / 2, Math.PI / 2);
    p.quadraticCurveTo(l * bung, R * 1.12, 0, r);
    p.arc(0, 0, r, Math.PI / 2, -Math.PI / 2);
    c.fillStyle = mauAo(mau);
    c.fill(p);
    const sx = Math.cos(-2.2 - g) * R,
      sy0 = Math.sin(-2.2 - g),
      sy = (sy0 < 0 ? -1 : 1) * Math.max(0.6, Math.abs(sy0)) * R, // chi nằm dọc theo hướng sáng thì vẫn giữ khối
      q = c.createLinearGradient(sx * 0.2, sy, -sx * 0.2, -sy);
    q.addColorStop(0, "rgb(255 244 214 / .3)");
    q.addColorStop(0.36, "rgb(255 244 214 / .04)");
    q.addColorStop(0.62, "rgb(20 8 22 / .14)");
    q.addColorStop(1, "rgb(20 8 22 / .5)");
    c.fillStyle = q;
    c.fill(p);
    c.lineWidth = 1.1;
    c.strokeStyle = VIEN;
    c.stroke(p);
    c.restore();
  }
  function chi(c, ds, day, mau) {
    if (that() && ds.length === 2 && !van) return khuc(c, ds[0], ds[1], day / 2, day / 2, mau, 0.5, 1);
    c.lineCap = c.lineJoin = "round";
    for (const [w, m] of [
      [day + 6, MUC],
      [day, mau],
    ]) {
      c.beginPath();
      ds.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.lineWidth = w;
      c.strokeStyle = mauAo(m);
      c.stroke();
    }
  }
  function mang(c, ve, mau, net = 3) {
    if (that()) {
      const p = new Path2D();
      ve(p);
      c.fillStyle = mauAo(mau);
      c.fill(p);
      van?.(c, p, mau, net);
      if (net) {
        if (net > 1.5) khoi(c, p, net * 1.7, van ? 0.8 : 1, ve.h);
        c.lineWidth = net * (van ? 0.3 : 0.4);
        c.lineJoin = "round";
        c.strokeStyle = VIEN;
        c.stroke(p);
      }
      return;
    }
    c.beginPath();
    ve(c);
    c.fillStyle = mauAo(mau);
    c.fill();
    if (net) {
      c.lineWidth = net;
      c.lineJoin = "round";
      c.strokeStyle = MUC;
      c.stroke();
    }
  }
  const da = (...p) => {
      const X = p.map((d) => d[0]),
        Y = p.map((d) => d[1]),
        [a, b, u, v] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
      return Object.assign(
        (c) => {
          p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
        },
        { h: [(a + b) / 2, (u + v) / 2, (b - a) / 2, (v - u) / 2] },
      );
    },
    tron = (x, y, r, q = r) => Object.assign((c) => c.ellipse(x, y, r, q, 0, 0, 7), { h: [x, y, r, q, 1] }),
    net = (c, w, ...p) => {
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.lineWidth = that() ? w * 0.62 : w;
      c.strokeStyle = that() ? "rgb(24 12 8 / .72)" : MUC;
      c.lineCap = c.lineJoin = "round";
      c.stroke();
    };
  // Mặt thật hơn: hốc mắt, tròng, sống mũi, môi
  function matThat(c, may, gian, rau, cuoi) {
    const bong = (x, y, r, q, m) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, m);
      g.addColorStop(1, m.replace(/[\d.]+\)$/, "0)"));
      c.save();
      c.translate(x, y);
      c.scale(r, q);
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    };
    for (const [x, k] of [
      [5, 1],
      [15.4, 0.82],
    ]) {
      bong(x, -0.5, 6.5 * k, 5, "rgb(70 26 16 / .5)");
      c.save();
      c.translate(x, 0.6);
      c.scale(k, 1);
      c.beginPath();
      c.moveTo(-4, 0.4);
      c.quadraticCurveTo(0, -2.9, 4, -0.2);
      c.quadraticCurveTo(0.4, 2.3, -4, 0.4);
      c.fillStyle = "#efe6da";
      c.fill();
      c.save();
      c.clip();
      c.beginPath();
      c.arc(0.9, -0.3, 1.95, 0, 7);
      c.fillStyle = "#2c1a12";
      c.fill();
      c.beginPath();
      c.arc(0.3, -1, 0.55, 0, 7);
      c.fillStyle = "#fff";
      c.fill();
      c.restore();
      c.beginPath();
      c.moveTo(-4.3, 0.2);
      c.quadraticCurveTo(0, -3.4, 4.2, -0.4);
      c.lineWidth = 1.3;
      c.strokeStyle = "#1d100b";
      c.stroke();
      c.restore();
      if (may > 1) {
        const h = x < 10 ? 1 : -1;
        c.beginPath();
        c.moveTo(x - 4.6 * k, -4.4 - gian * h);
        c.quadraticCurveTo(x, -6.8, x + 4.4 * k, -4.4 + gian * h);
        c.lineWidth = 0.7 + may * 0.45;
        c.strokeStyle = "#21130d";
        c.stroke();
      }
    }
    bong(13.4, 6, 3.4, 4.4, "rgb(90 34 18 / .42)");
    bong(11.2, 4.4, 1.7, 4.6, "rgb(255 238 208 / .5)");
    if (cuoi) {
      c.beginPath();
      c.moveTo(4, 10);
      c.quadraticCurveTo(11, 17.5, 16.6, 10);
      c.quadraticCurveTo(11, 12, 4, 10);
      c.fillStyle = "#6b1c18";
      c.fill();
    } else if (!rau) {
      c.beginPath();
      c.moveTo(7, 11.6);
      c.quadraticCurveTo(11, 10.4, 14.6, 11.4);
      c.lineWidth = 1.2;
      c.strokeStyle = "#6e2a1e";
      c.stroke();
      bong(11, 14, 3.6, 1.6, "rgb(80 28 18 / .35)");
    }
  }
  // Mặt nhìn nghiêng ba phần tư, gốc toạ độ ở tâm đầu.
  function mat(c, { may = 3, gian = 0, rau = 0, cuoi = 0 } = {}) {
    if (that()) return matThat(c, may, gian, rau, cuoi);
    net(c, may, [1, -5 - gian], [8, -5 + gian]);
    net(c, may, [13, -5 + gian], [19, -5 - gian]);
    mang(c, tron(5, 1, 2.4, 3.4), MUC, 0);
    mang(c, tron(15, 1, 2.2, 3.4), MUC, 0);
    if (cuoi)
      mang(
        c,
        (k) => {
          k.moveTo(2, 8);
          k.quadraticCurveTo(11, 19, 18, 8);
          k.closePath();
        },
        "#7d1f1a",
        2,
      );
    else if (!rau) net(c, 2.4, [6, 11], [14, 10]);
  }
  const DA = "#edb98c",
    SON = "#c8402f",
    CHAM = "#2c4a6e",
    HOE = "#e5a823",
    LA = "#4d7a4a",
    GO = "#8a5a34",
    TRANG = "#fbf3e0";
  // Mỗi người: màu tay chân, độ dày, rồi các hàm vẽ sau lưng, thân, đầu, vũ khí. Thân: gốc ở hông, vai ở (0, -52).
  // Bóng giấy người cưỡi ngựa của đèn kéo quân, một màu, tâm ở bụng ngựa.
  function VAT_NGUA(c, mau) {
    c.fillStyle = mau;
    c.beginPath();
    for (const [x, y] of [
      [-46, 34],
      [-40, 6],
      [-54, 2],
      [-62, 16],
      [-60, -6],
      [-42, -14],
      [-12, -14],
      [-14, -40],
      [-6, -46],
      [-10, -58],
      [0, -66],
      [10, -58],
      [6, -46],
      [14, -36],
      [34, -44],
      [14, -26],
      [14, -14],
      [26, -18],
      [40, -40],
      [46, -34],
      [62, -22],
      [58, -14],
      [46, -18],
      [40, 2],
      [56, 18],
      [50, 34],
      [44, 32],
      [46, 20],
      [28, 10],
      [30, 34],
      [22, 34],
      [18, 10],
      [-20, 10],
      [-26, 36],
      [-34, 34],
      [-30, 12],
      [-38, 34],
    ])
      c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  const HINH = {
    thach: {
      mau: "#d9702c",
      tay: [DA, DA, 15],
      chan: ["#6b4a2e", DA, 17],
      vai: 1.12,
      than(c) {
        mang(c, da([-17, -56], [20, -56], [15, -4], [-13, -4]), DA);
        net(c, 2, [4, -38], [16, -39]);
        net(c, 2, [5, -26], [5, -12]);
        mang(c, da([-15, -10], [17, -10], [20, 16], [6, 12], [2, 22], [-6, 12], [-17, 15]), "#6b4a2e");
        mang(c, da([-16, -14], [18, -14], [18, -5], [-16, -5]), SON);
        mang(c, da([-19, -56], [-6, -58], [15, -12], [6, -8]), HOE, 2.5);
      },
      dau(c) {
        mang(c, tron(-4, -25, 9, 10), MUC, 0);
        mang(c, tron(2, 0, 20, 21), DA);
        mang(
          c,
          (k) => {
            k.arc(1, -2, 21, Math.PI * 0.92, Math.PI * 1.98);
            k.quadraticCurveTo(4, -14, -10, 4);
            k.closePath();
          },
          MUC,
          0,
        );
        mang(c, da([-19, -10], [22, -12], [22, -6], [-19, -3]), SON, 2);
        mat(c, { may: 4, gian: -2 });
        mang(c, da([-2, 13], [18, 12], [13, 25], [3, 24]), MUC, 0);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -22],
            [0, 62],
          ],
          6,
          GO,
        );
        mang(
          c,
          (k) => {
            k.moveTo(-6, 40);
            k.lineTo(6, 40);
            k.quadraticCurveTo(20, 34, 34, 28);
            k.quadraticCurveTo(42, 50, 34, 72);
            k.quadraticCurveTo(20, 62, 6, 60);
            k.lineTo(-6, 60);
            k.closePath();
          },
          "#8fa3ad",
        );
        net(c, 2, [28, 34], [31, 50], [28, 66]);
      },
    },
    mai: {
      mau: "#e8567c",
      tay: [TRANG, DA, 10],
      chan: [LA, "#f5d9bd", 12],
      vai: 0.86,
      sau(c, t) {
        const v = Math.sin(t / 14) * 6;
        c.beginPath();
        c.moveTo(-6, -74);
        c.bezierCurveTo(-30, -60, -26 - v, -30, -34 - v, -6);
        c.lineWidth = 13;
        c.lineCap = "round";
        c.strokeStyle = MUC;
        c.stroke();
        mang(c, tron(-34 - v, -8, 6, 5), SON, 2);
      },
      than(c) {
        mang(c, da([-12, -12], [14, -12], [28, 40], [8, 47], [-10, 47], [-26, 38]), LA);
        net(c, 2, [2, -4], [4, 40]);
        net(c, 2, [-6, -4], [-13, 38]);
        net(c, 2, [9, -4], [18, 36]);
        mang(c, da([-12, -54], [13, -54], [12, -8], [-11, -8]), SON);
        mang(c, da([-13, -14], [15, -14], [15, -5], [-13, -5]), HOE);
        mang(c, da([-14, -56], [-5, -56], [-8, -8], [-15, 4]), TRANG, 2.5);
      },
      dau(c) {
        mang(c, tron(-2, -2, 22, 22), MUC, 0);
        mang(c, tron(5, 3, 16, 17), "#f8dcc0", 2);
        mang(
          c,
          (k) => {
            k.moveTo(-14, 0);
            k.quadraticCurveTo(4, -8, 6, -18);
            k.quadraticCurveTo(12, -10, 22, -4);
            k.quadraticCurveTo(18, -24, 0, -24);
            k.quadraticCurveTo(-18, -20, -14, 0);
          },
          MUC,
          0,
        );
        mat(c, { may: 2 });
        net(c, 3, [8, 11], [12, 11]);
        for (let i = 0; i < 5; i++) mang(c, tron(-12 + Math.cos(i * 1.26) * 6, -15 + Math.sin(i * 1.26) * 6, 4.5), "#f7a8bd", 1.5);
        mang(c, tron(-12, -15, 3), HOE, 1);
      },
      vu(c, t) {
        chi(
          c,
          [
            [0, -8],
            [0, 44],
          ],
          4,
          GO,
        );
        c.save();
        c.translate(0, 44);
        denVe(c, 0.62, t);
        c.restore();
      },
    },
    trong: {
      mau: "#b5452f",
      tay: ["#5b4636", DA, 13],
      chan: [TRANG, "#3a2c22", 14],
      vai: 1,
      sau(c) {
        mang(c, tron(-24, -34, 17, 30), GO);
        mang(c, tron(-29, -34, 13, 27), "#e9cf9c");
        mang(c, tron(-29, -34, 6, 12), SON, 2);
      },
      than(c) {
        mang(c, da([-15, -55], [17, -55], [19, 22], [2, 27], [-19, 22]), "#5b4636");
        net(c, 2, [10, -52], [13, 20]);
        for (const y of [-44, -30, -16]) mang(c, tron(11, y, 2.4), HOE, 1);
        mang(c, da([-17, -14], [18, -14], [18, -6], [-17, -6]), SON);
      },
      dau(c) {
        mang(c, tron(2, 0, 20, 21), "#e3ad83");
        mang(
          c,
          (k) => {
            k.moveTo(-12, 4);
            k.quadraticCurveTo(-8, 34, 14, 42);
            k.quadraticCurveTo(24, 22, 21, 8);
            k.quadraticCurveTo(10, 13, 2, 8);
            k.closePath();
          },
          TRANG,
          2.5,
        );
        mang(
          c,
          (k) => {
            k.moveTo(-20, -4);
            k.quadraticCurveTo(-20, -25, 4, -25);
            k.quadraticCurveTo(24, -23, 23, -7);
            k.quadraticCurveTo(2, -14, -20, -4);
          },
          CHAM,
        );
        net(c, 2, [-18, -9], [0, -17], [21, -13]);
        mat(c, { may: 0.1, rau: 1 });
        for (const x of [1, 12]) mang(c, da([x, -6], [x + 9, -8], [x + 9, -3], [x, -2]), TRANG, 1.5);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -10],
            [0, 38],
          ],
          6,
          "#c98b4a",
        );
        mang(c, tron(0, 42, 9, 10), SON);
      },
    },
    trau: {
      mau: "#6f7d4a",
      tay: ["#5d5a63", "#5d5a63", 20],
      chan: ["#4b4850", "#5d5a63", 20],
      vai: 1.3,
      sau(c, t) {
        const v = Math.sin(t / 10) * 8;
        c.beginPath();
        c.moveTo(-14, -4);
        c.quadraticCurveTo(-34, 6, -32 + v, 28);
        c.lineWidth = 6;
        c.strokeStyle = MUC;
        c.stroke();
        mang(c, tron(-32 + v, 30, 5, 8), MUC, 0);
      },
      than(c) {
        mang(c, da([-25, -54], [27, -54], [20, 4], [-18, 4]), "#5d5a63");
        mang(c, da([-6, -48], [22, -46], [16, -8], [-4, -8]), "#a59a92", 2);
        mang(c, da([-20, -8], [22, -8], [24, 20], [4, 12], [-20, 20]), LA);
        mang(c, da([-21, -14], [23, -14], [23, -4], [-21, -4]), HOE);
        mang(c, tron(4, -9, 7), SON, 2.5);
      },
      dau(c) {
        for (const h of [-1, 1]) {
          c.save();
          c.translate(h < 0 ? -6 : 12, -14);
          c.scale(h, 1);
          mang(
            c,
            (k) => {
              k.moveTo(0, 4);
              k.quadraticCurveTo(26, 6, 30, -24);
              k.quadraticCurveTo(14, -10, 0, -8);
              k.closePath();
            },
            "#e9d8b0",
          );
          c.restore();
        }
        mang(c, tron(2, 0, 22, 20), "#5d5a63");
        mang(c, da([-22, -8], [-34, -2], [-20, 5]), "#5d5a63", 2.5);
        mang(c, tron(16, 10, 14, 11), "#8d8480");
        mang(c, tron(12, 8, 2.4, 3), MUC, 0);
        mang(c, tron(23, 8, 2.4, 3), MUC, 0);
        c.beginPath();
        c.arc(18, 17, 6, 0.2, 2.9);
        c.lineWidth = 3;
        c.strokeStyle = HOE;
        c.stroke();
        for (const x of [3, 15]) {
          mang(c, tron(x, -5, 4.4, 4), TRANG, 1.5);
          mang(c, tron(x + 1, -5, 2), MUC, 0);
        }
        net(c, 4, [-2, -12], [7, -9]);
        net(c, 4, [12, -9], [20, -12]);
      },
    },
    teu: {
      mau: "#d23c4b",
      tay: ["#d23c4b", "#f0b48a", 13],
      chan: ["#f0b48a", "#f0b48a", 14],
      vai: 1,
      than(c) {
        mang(c, tron(3, -26, 21, 29), "#f0b48a");
        mang(c, tron(12, -16, 1.8), MUC, 0);
        mang(c, da([-19, -54], [-2, -54], [-6, -4], [-22, -2]), "#d23c4b");
        mang(c, da([14, -54], [21, -48], [23, -8], [17, -8]), "#d23c4b");
        mang(c, da([-17, -8], [21, -8], [22, 14], [8, 9], [4, 22], [-4, 9], [-18, 14]), HOE);
      },
      dau(c) {
        mang(c, tron(2, 0, 22, 22), "#f4c39b");
        for (const [x, y] of [
          [-14, -18],
          [14, -21],
        ]) {
          mang(c, tron(x, y, 8, 9), MUC, 0);
          mang(c, da([x - 5, y + 5], [x + 5, y + 5], [x + 4, y + 9], [x - 4, y + 9]), SON, 1.5);
        }
        mang(c, tron(-1, 8, 4.5, 3.5), "#ea8b77", 0);
        mang(c, tron(19, 7, 3.5, 3.5), "#ea8b77", 0);
        mat(c, { may: 3, gian: 2, cuoi: 1 });
      },
      vu(c) {
        chi(
          c,
          [
            [0, -6],
            [0, 26],
          ],
          4,
          GO,
        );
        mang(
          c,
          (k) => {
            k.moveTo(0, 14);
            k.arc(0, 18, 32, 0.62, 2.52);
            k.closePath();
          },
          TRANG,
        );
        for (const g of [1, 1.57, 2.14]) net(c, 1.8, [0, 18], [Math.cos(g) * 31, 18 + Math.sin(g) * 31]);
      },
    },
    dieu: {
      mau: "#3f9fc4",
      tay: ["#3f9fc4", DA, 11],
      chan: ["#e9d8b0", DA, 12],
      vai: 0.86,
      sau(c, t) {
        const v = Math.sin(t / 9) * 5;
        mang(
          c,
          (k) => {
            k.moveTo(-4, -44);
            k.quadraticCurveTo(-40, -96 + v, -78, -70 + v);
            k.quadraticCurveTo(-52, -52, -44, -34);
            k.quadraticCurveTo(-24, -26, -4, -36);
            k.closePath();
          },
          SON,
        );
        mang(
          c,
          (k) => {
            k.moveTo(-10, -44);
            k.quadraticCurveTo(-34, -74 + v, -58, -64 + v);
            k.quadraticCurveTo(-40, -48, -10, -40);
          },
          HOE,
          2,
        );
        net(c, 3, [-44, -34], [-60, -12 + v], [-52, 8 - v]);
      },
      than(c) {
        mang(c, da([-12, -54], [14, -54], [16, 2], [-14, 2]), "#3f9fc4");
        mang(c, da([-6, -54], [10, -54], [4, -36]), TRANG, 2.5);
        mang(c, da([-14, -12], [16, -12], [16, -4], [-14, -4]), SON);
        mang(c, da([-13, -4], [16, -4], [18, 14], [-15, 14]), "#e9d8b0");
      },
      dau(c) {
        mang(c, tron(2, 0, 21, 21), "#f4c79f");
        mang(c, tron(3, -22, 9, 8), MUC, 0);
        mang(c, tron(-16, -10, 7, 7), MUC, 0);
        mang(c, tron(18, -13, 5, 5), MUC, 0);
        net(c, 5, [3, -26], [-3, -36], [4, -42]);
        mang(c, tron(0, 9, 4, 3), "#ec9a80", 0);
        mat(c, { may: 2.6, gian: -1 });
      },
      vu(c) {
        chi(
          c,
          [
            [0, -16],
            [0, 40],
          ],
          6,
          "#d8b35a",
        );
        for (const y of [0, 9, 18, 27]) mang(c, tron(0, y, 1.8), MUC, 0);
        mang(c, da([-1, 38], [-10, 54], [6, 50]), SON, 2);
      },
    },
    nguyet: {
      mau: "#6a5fc0",
      tay: ["#2b2a4a", "#f2d3b8", 11],
      chan: ["#2b2a4a", "#2b2a4a", 13],
      vai: 0.9,
      sau(c, t) {
        const v = Math.sin(t / 12) * 6;
        mang(
          c,
          (k) => {
            k.moveTo(-6, -56);
            k.quadraticCurveTo(-34, -40, -40 - v, 16);
            k.lineTo(-24 - v, 10);
            k.quadraticCurveTo(-20, -20, -2, -40);
            k.closePath();
          },
          "#6a5fc0",
        );
      },
      than(c) {
        mang(c, da([-12, -54], [14, -54], [12, -8], [22, 32], [8, 24], [-2, 34], [-20, 26], [-12, -8]), "#2b2a4a");
        mang(c, da([-6, -54], [11, -54], [4, -40]), "#d9d4f2", 2);
        mang(c, da([-13, -15], [14, -15], [14, -6], [-13, -6]), "#cfd3da");
      },
      dau(c) {
        mang(c, tron(-1, 1, 21, 21), MUC, 0);
        mang(c, tron(5, 3, 16, 17), "#f8dcc6", 2);
        mang(c, da([-18, -2], [-16, 24], [-7, 26], [-8, 0]), MUC, 0);
        mang(c, da([-10, -4], [22, -5], [20, -12], [-10, -14]), MUC, 0);
        mat(c, { may: 2.4, gian: -2 });
        mang(c, tron(1, -15, 36, 9), "#d9c27a");
        mang(c, da([-14, -20], [14, -20], [6, -31], [-6, -31]), "#c9ae62");
        net(c, 2.4, [-20, -9], [-24, 16]);
        mang(c, tron(-24, 18, 3, 6), "#6a5fc0", 1.5);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -44],
            [0, 48],
          ],
          5,
          "#3b2f4c",
        );
        mang(
          c,
          (k) => {
            k.moveTo(-2, 44);
            k.quadraticCurveTo(38, 46, 34, 98);
            k.quadraticCurveTo(18, 68, -6, 66);
            k.closePath();
          },
          "#dfe6ee",
        );
        mang(c, tron(0, 46, 6, 5), HOE, 2);
      },
    },
    gom: {
      mau: "#3d78b8",
      tay: ["#f4f1e6", "#f4f1e6", 17],
      chan: ["#3d78b8", "#f4f1e6", 18],
      vai: 1.2,
      than(c) {
        mang(
          c,
          (k) => {
            k.moveTo(-15, -56);
            k.lineTo(18, -56);
            k.quadraticCurveTo(34, -30, 17, 4);
            k.lineTo(-14, 4);
            k.quadraticCurveTo(-30, -30, -15, -56);
          },
          "#f4f1e6",
        );
        c.strokeStyle = "#3d78b8";
        c.lineWidth = 3;
        for (const y of [-46, -10]) {
          c.beginPath();
          c.moveTo(-20, y);
          c.quadraticCurveTo(2, y + 5, 23, y);
          c.stroke();
        }
        c.beginPath();
        c.arc(6, -28, 9, 0, 5.2);
        c.stroke();
        c.beginPath();
        c.arc(-9, -28, 5, 1, 6);
        c.stroke();
        net(c, 1.8, [18, -52], [12, -44], [17, -38], [12, -32]);
      },
      dau(c) {
        mang(c, tron(2, 2, 21, 20), "#f4f1e6");
        mang(c, da([-18, -10], [22, -10], [18, -20], [24, -28], [-20, -28], [-14, -20]), "#3d78b8");
        mang(c, tron(2, -28, 22, 5), "#dfe9ef");
        mang(c, da([-2, -5], [22, -5], [20, 6], [0, 6]), MUC, 0);
        mang(c, tron(6, 0, 3), HOE, 0);
        mang(c, tron(16, 0, 3), HOE, 0);
        c.strokeStyle = "#3d78b8";
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(0, 12);
        c.quadraticCurveTo(10, 18, 19, 12);
        c.stroke();
        net(c, 1.8, [-14, 0], [-8, 6], [-12, 12]);
      },
    },
    lan: {
      mau: "#e0432e",
      tay: ["#e0432e", HOE, 15],
      chan: [HOE, "#e0432e", 17],
      vai: 1.05,
      sau(c, t) {
        const v = Math.sin(t / 8) * 7;
        mang(
          c,
          (k) => {
            k.moveTo(2, -54);
            k.quadraticCurveTo(-40, -58 + v, -60, -14 + v);
            k.lineTo(-48, -10 + v);
            k.lineTo(-46, 6 + v);
            k.lineTo(-34, -4 + v);
            k.lineTo(-26, 12);
            k.quadraticCurveTo(-14, -10, 2, -20);
            k.closePath();
          },
          "#e0432e",
        );
        for (const [x, y] of [
          [-40, -30],
          [-24, -38],
          [-26, -14],
        ])
          mang(c, tron(x, y + v * 0.6, 5), HOE, 2);
      },
      than(c) {
        mang(c, da([-16, -55], [18, -55], [17, 2], [-15, 2]), "#e0432e");
        for (const y of [-42, -26, -10])
          mang(c, da([-16, y], [-8, y + 9], [0, y], [8, y + 9], [17, y], [17, y - 5], [-16, y - 5]), y % 4 ? HOE : TRANG, 2);
        mang(c, da([-17, -4], [19, -4], [21, 14], [10, 8], [2, 17], [-7, 8], [-18, 14]), LA);
      },
      dau(c, t) {
        const m = Math.abs(Math.sin(t / 18)) * 5;
        mang(
          c,
          (k) => {
            k.moveTo(-26, 12);
            k.quadraticCurveTo(-36, -34, 4, -38);
            k.quadraticCurveTo(36, -34, 38, -6);
            k.lineTo(30, 6);
            k.lineTo(-6, 12);
            k.closePath();
          },
          "#e0432e",
          3.5,
        );
        mang(c, da([-6, 12], [32, 8], [28, 20 + m], [0, 24 + m]), "#7d1f1a", 3);
        mang(c, da([4, 11], [9, 10], [7, 17]), TRANG, 1.5);
        mang(c, da([22, 9], [27, 8], [25, 15]), TRANG, 1.5);
        mang(c, da([-4, 24 + m], [30, 20 + m], [24, 32 + m], [12, 26 + m], [2, 34 + m]), TRANG, 2.5);
        mang(c, tron(4, -38, 7, 9), LA, 2.5);
        mang(c, tron(4, -48, 5), HOE, 2);
        for (const x of [2, 24]) {
          mang(c, tron(x, -12, 9, 10), TRANG, 3);
          mang(c, tron(x + 2, -11, 4, 5), MUC, 0);
          mang(c, da([x - 11, -22], [x + 9, -26], [x + 9, -20], [x - 10, -17]), HOE, 2);
        }
        mang(c, tron(30, 0, 9, 6), LA, 2.5);
        mang(c, tron(-22, -20, 8, 11), HOE, 2.5);
        for (let j = 0; j < 4; j++) mang(c, tron(-24 + j * 3, 0 + j * 7, 6), j % 2 ? HOE : TRANG, 2);
      },
    },
    to: {
      mau: "#f0b429",
      tay: ["#f6d774", "#f8dcc0", 10],
      chan: ["#7a3558", "#f5d9bd", 12],
      vai: 0.86,
      sau(c, t) {
        for (const [h, m] of [
          [1, "#f0b429"],
          [-1, "#e8567c"],
        ]) {
          const v = Math.sin(t / 11 + h) * 9;
          mang(
            c,
            (k) => {
              k.moveTo(-6, -50);
              k.bezierCurveTo(-34, -90 * (h > 0 ? 1 : 0.4) + v, -60, -30 + v, -84, -64 * (h > 0 ? 1 : 0.1) - v);
              k.bezierCurveTo(-62, -16 + v, -30, -60 * (h > 0 ? 1 : 0.2), -4, -36);
              k.closePath();
            },
            m,
            2.5,
          );
        }
      },
      than(c) {
        mang(c, da([-12, -12], [14, -12], [26, 42], [10, 36], [0, 46], [-11, 36], [-24, 42]), "#7a3558");
        mang(c, da([-20, 28], [22, 28], [25, 40], [10, 34], [0, 44], [-11, 34], [-24, 40]), HOE, 2);
        mang(c, da([-12, -54], [13, -54], [12, -8], [-11, -8]), "#f6d774");
        mang(c, da([-4, -54], [8, -54], [3, -38]), TRANG, 2);
        mang(c, da([-13, -15], [15, -15], [15, -5], [-13, -5]), "#e8567c");
      },
      dau(c) {
        mang(c, tron(-2, -1, 22, 22), MUC, 0);
        mang(c, tron(5, 3, 16, 17), "#f8dcc0", 2);
        mang(
          c,
          (k) => {
            k.moveTo(-14, 2);
            k.quadraticCurveTo(0, -6, 4, -16);
            k.quadraticCurveTo(12, -8, 21, -4);
            k.quadraticCurveTo(18, -24, 0, -24);
            k.quadraticCurveTo(-18, -20, -14, 2);
          },
          MUC,
          0,
        );
        mang(c, tron(-4, -27, 17, 8), "#7a3558", 2.5);
        mang(c, tron(-4, -30, 11, 4), HOE, 2);
        mang(c, tron(-12, 14, 3.5), HOE, 1.5);
        mat(c, { may: 2 });
        net(c, 3, [8, 11], [12, 11]);
      },
      vu(c, t) {
        const v = Math.sin(t / 7) * 6;
        chi(
          c,
          [
            [0, -8],
            [0, 22],
          ],
          5,
          GO,
        );
        mang(c, tron(0, 10, 8, 11), "#f0b429", 2.5);
        mang(
          c,
          (k) => {
            k.moveTo(-3, 18);
            k.bezierCurveTo(-16, 34, 14 + v, 46, -4 + v, 70);
            k.lineTo(6 + v, 72);
            k.bezierCurveTo(24 + v, 48, -4, 36, 5, 18);
            k.closePath();
          },
          "#e8567c",
          2.5,
        );
      },
    },
    hac: {
      mau: "#5aa79a",
      tay: ["#e9ece4", "#e9ece4", 11],
      chan: ["#3f5d5a", HOE, 9],
      vai: 0.9,
      sau(c, t) {
        const v = Math.sin(t / 9) * 7;
        for (let j = 4; j >= 0; j--)
          mang(
            c,
            (k) => {
              const g = -2.55 + j * 0.27,
                l = 96 - j * 9,
                x = -4 + Math.cos(g) * l,
                y = -42 + Math.sin(g) * l + v;
              k.moveTo(0, -50);
              k.quadraticCurveTo(x * 0.5 - 9, y * 0.6 - 26, x, y);
              k.quadraticCurveTo(x * 0.5 + 8, y * 0.5, -2, -30);
              k.closePath();
            },
            j < 2 ? "#3f5d5a" : j % 2 ? "#cfd8cf" : "#f7f6ee",
            2.5,
          );
      },
      than(c) {
        mang(
          c,
          (k) => {
            k.moveTo(-12, -55);
            k.lineTo(14, -55);
            k.quadraticCurveTo(25, -24, 13, 6);
            k.quadraticCurveTo(-4, 16, -16, 2);
            k.quadraticCurveTo(-22, -28, -12, -55);
          },
          "#f7f6ee",
        );
        mang(c, da([-15, -12], [17, -12], [17, -3], [-16, -3]), "#5aa79a");
        mang(c, da([-16, -3], [-4, -3], [-14, 24], [-26, 16]), "#3f5d5a", 2.5);
        for (const [x, y] of [
          [2, -40],
          [9, -30],
          [-2, -26],
        ])
          net(c, 2, [x, y], [x + 5, y + 5]);
      },
      dau(c) {
        mang(c, da([-8, 24], [12, 22], [11, 4], [-6, 4]), "#f7f6ee", 2.5);
        mang(c, tron(3, -4, 17, 16), "#f7f6ee");
        mang(
          c,
          (k) => {
            k.arc(3, -5, 17, Math.PI * 1.02, Math.PI * 1.86);
            k.quadraticCurveTo(2, -12, -13, -4);
            k.closePath();
          },
          SON,
          2.5,
        );
        mang(c, da([15, -6], [58, 5], [17, 6]), HOE, 3);
        net(c, 2, [18, 1], [50, 4]);
        mang(c, tron(9, -3, 4), TRANG, 2);
        mang(c, tron(10, -3, 2), MUC, 0);
        net(c, 3, [2, -9], [15, -8]);
        mang(c, da([-12, -10], [-34, -20], [-26, -8], [-36, 0], [-13, 2]), "#3f5d5a", 2.5);
      },
    },
    anh: {
      mau: "#7a5ab8",
      tay: ["#4b3b7a", DA, 12],
      chan: ["#2e2550", "#e9d8b0", 12],
      vai: 0.94,
      sau(c, t, hien) {
        // tà áo khoác; hiện thân thì cả vòng bóng giấy quay quanh lưng như trong lồng đèn
        const v = Math.sin(t / 12) * 6;
        mang(c, da([-6, -54], [-22, -46], [-40 - v, 22], [-24, 34], [-4, 0]), "#4b3b7a");
        net(c, 2, [-20, -38], [-30 - v, 24]);
        if (hien)
          for (let i = 0; i < 6; i++) {
            const a = t / 16 + (i * Math.PI) / 3;
            c.save();
            c.translate(Math.cos(a) * 74, -40 + Math.sin(a) * 26);
            c.scale(0.34, 0.34);
            VAT_NGUA(c, "#ffd98a");
            c.restore();
          }
      },
      than(c) {
        mang(c, da([-14, -55], [16, -55], [15, -8], [24, 34], [2, 28], [-22, 34], [-13, -8]), "#4b3b7a");
        mang(c, da([4, -55], [14, -55], [2, -10], [-6, -10]), "#f1e8d2", 2);
        mang(c, da([-14, -14], [16, -14], [16, -6], [-14, -6]), "#e5a823");
        for (const x of [-12, 0, 12]) mang(c, da([x - 4, 18], [x, 10], [x + 4, 18], [x, 26]), "#e9d8b0", 1.4);
      },
      dau(c, t) {
        const v = Math.sin(t / 11) * 4;
        // tóc buộc cao, dải lụa vàng
        mang(c, da([-12, -18], [-30, -28 + v], [-44, 4 + v], [-32, 0 + v], [-14, -6]), "#2a2238");
        mang(c, tron(2, 0, 19, 20), DA);
        mang(
          c,
          (k) => {
            k.moveTo(-18, 6);
            k.quadraticCurveTo(-24, -24, 2, -26);
            k.quadraticCurveTo(24, -24, 22, -8);
            k.quadraticCurveTo(8, -16, -4, -8);
            k.closePath();
          },
          "#2a2238",
        );
        mang(c, da([-18, -20], [-10, -24], [-8, -14], [-16, -11]), "#e5a823", 2);
        mat(c, { may: 1.2, cuoi: 1 });
        // nửa mặt nạ giấy bồi, má son tròn
        mang(
          c,
          (k) => {
            k.moveTo(9, -14);
            k.quadraticCurveTo(23, -13, 22, 2);
            k.quadraticCurveTo(21, 16, 10, 19);
            k.quadraticCurveTo(13, 2, 9, -14);
          },
          "#fff6e4",
          2.2,
        );
        mang(c, tron(17, 7, 3.4), "#d8557a", 0);
        net(c, 2.6, [13, -2], [17, -4], [20, -2]);
      },
      vu(c, t) {
        // đèn kéo quân sáu cạnh treo đầu gậy
        chi(
          c,
          [
            [0, -34],
            [0, 46],
          ],
          5,
          "#6b4a2e",
        );
        c.save();
        c.translate(0, 60);
        mang(c, da([-15, -14], [15, -14], [18, 14], [-18, 14]), "#ffd98a");
        for (const x of [-7, 7]) net(c, 1.8, [x * 0.8, -14], [x, 14]);
        c.save();
        c.translate(Math.sin(t / 14) * 8, 2);
        c.scale(0.13, 0.13);
        VAT_NGUA(c, "#5a3d8a");
        c.restore();
        mang(c, da([-19, -14], [0, -26], [19, -14]), "#c8402f", 2.5);
        mang(c, da([-18, 14], [18, 14], [12, 20], [-12, 20]), "#c8402f", 2.5);
        c.restore();
      },
    },
    khoi: {
      mau: "#5f8fa8",
      tay: ["#39434f", DA, 12],
      chan: ["#2b333d", "#46525f", 13],
      vai: 0.95,
      sau(c, t, hien) {
        // hiện thân: ba đuôi khói dài
        for (let i = 0; i < (hien ? 3 : 1); i++) {
          const v = Math.sin(t / 9 + i * 1.7) * 9,
            d = hien ? 1.7 : 1;
          mang(
            c,
            (k) => {
              k.moveTo(-6, -58 + i * 9);
              k.quadraticCurveTo(-34 * d, -66 + v + i * 14, -58 * d, -44 + v + i * 20);
              k.quadraticCurveTo(-34 * d, -46 + v + i * 14, -8, -44 + i * 9);
              k.closePath();
            },
            i % 2 ? "#8fb7c9" : "#5f8fa8",
            2.5,
          );
        }
      },
      than(c) {
        mang(c, da([-14, -55], [16, -55], [14, -6], [16, 16], [-15, 16], [-12, -6]), "#39434f");
        net(c, 2.2, [-10, -54], [8, -28], [12, -8]);
        mang(c, da([-14, -14], [16, -14], [16, -6], [-14, -6]), "#c9a66b");
        mang(c, da([-12, -8], [-3, -8], [-8, 26], [-17, 22]), "#c9a66b", 2);
      },
      dau(c) {
        mang(c, tron(2, 0, 19, 20), DA);
        // tóc bốc lên như làn khói bếp
        mang(
          c,
          (k) => {
            k.moveTo(-18, 6);
            k.quadraticCurveTo(-26, -16, -10, -26);
            k.quadraticCurveTo(-16, -40, -4, -48);
            k.quadraticCurveTo(-4, -36, 6, -32);
            k.quadraticCurveTo(24, -26, 22, -8);
            k.quadraticCurveTo(4, -12, -8, -6);
            k.closePath();
          },
          "#9fc0cf",
        );
        mat(c, { may: 2.4, gian: 1.5, rau: 1 });
        // khăn rằn che nửa mặt
        mang(c, da([-17, 5], [21, 6], [17, 21], [2, 26], [-14, 19]), "#f1e8d2", 2.5);
        for (const x of [-9, 0, 9]) net(c, 1.6, [x, 6], [x + 1, 22]);
        for (const y of [11, 17]) net(c, 1.6, [-15, y], [18, y]);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -10],
            [0, 10],
          ],
          6,
          "#6b4a2e",
        );
        mang(
          c,
          (k) => {
            k.moveTo(-4, 10);
            k.lineTo(5, 10);
            k.quadraticCurveTo(12, 34, -2, 56);
            k.quadraticCurveTo(2, 34, -4, 10);
          },
          "#dfe8ec",
        );
      },
    },
    moc: {
      mau: "#c98b4a",
      tay: ["#7a4a5e", "#f4c79f", 11],
      chan: ["#5b4636", "#c98b4a", 12],
      vai: 0.9,
      sau(c, t, hien) {
        // hiện thân: hai cánh tay rối gỗ vươn ra sau lưng
        if (hien)
          for (const h of [0, 1]) {
            const v = Math.sin(t / 8 + h * 2) * 8;
            chi(
              c,
              [
                [-8, -46 + h * 14],
                [-44, -70 + h * 40 + v],
              ],
              9,
              "#b5783c",
            );
            chi(
              c,
              [
                [-44, -70 + h * 40 + v],
                [-66, -40 + h * 44 + v],
              ],
              7,
              "#d9a55e",
            );
            mang(c, tron(-44, -70 + h * 40 + v, 6), "#8a5a34", 2);
          }
        for (const y of [-46, -22]) {
          mang(c, tron(-20, y, 9, 13), "#b5783c", 2.5);
          mang(c, tron(-22, y, 4, 7), SON, 1.6);
        }
      },
      than(c) {
        mang(c, da([-12, -12], [14, -12], [24, 36], [8, 30], [-8, 38], [-22, 32]), "#c98b4a");
        mang(c, da([-12, -54], [13, -54], [13, -8], [-12, -8]), "#7a4a5e");
        net(c, 2, [-6, -54], [8, -30], [10, -10]);
        mang(c, da([-13, -15], [15, -15], [15, -7], [-13, -7]), LA);
      },
      dau(c) {
        mang(c, tron(-2, -3, 21, 21), "#4a3426", 0);
        mang(c, tron(5, 2, 16, 17), "#f4c79f", 2);
        mang(
          c,
          (k) => {
            k.moveTo(-14, 4);
            k.quadraticCurveTo(-2, -4, 0, -14);
            k.quadraticCurveTo(10, -6, 21, -6);
            k.quadraticCurveTo(18, -25, 0, -25);
            k.quadraticCurveTo(-20, -20, -14, 4);
          },
          "#4a3426",
          0,
        );
        mang(c, tron(-10, -27, 10, 9), "#4a3426", 2);
        net(c, 3, [-24, -34], [4, -20]);
        mang(c, tron(-25, -35, 3.5), SON, 1.5);
        mat(c, { may: 2, gian: 1 });
      },
      vu(c, t) {
        // thanh chữ thập giật dây
        chi(
          c,
          [
            [-20, 6],
            [20, 6],
          ],
          5,
          "#b5783c",
        );
        chi(
          c,
          [
            [0, -6],
            [0, 22],
          ],
          5,
          "#b5783c",
        );
        for (const x of [-19, 0, 19]) net(c, 1.4, [x, 8], [x + Math.sin(t / 10 + x) * 4, 44]);
      },
    },
    ong: {
      mau: "#b8683c",
      tay: ["#b8683c", "#a2562f", 20],
      chan: ["#8f4a2a", "#a2562f", 20],
      vai: 1.28,
      sau(c, t, hien) {
        // hiện thân: gai đá mọc sau lưng
        if (hien)
          for (let i = 0; i < 4; i++) {
            const v = Math.sin(t / 12 + i) * 2;
            mang(c, da([-14, -62 + i * 16], [-46 - (i % 2) * 14 + v, -78 + i * 18], [-16, -46 + i * 16]), i % 2 ? "#8f4a2a" : "#d08a56");
          }
      },
      than(c) {
        mang(c, da([-25, -52], [-8, -60], [22, -58], [28, -44], [20, 6], [-18, 6]), "#b8683c");
        net(c, 2, [-22, -32], [24, -34]);
        net(c, 2, [2, -58], [0, -33], [10, -12]);
        for (const [x, y, r] of [
          [-12, -44, 3.4],
          [14, -46, 3],
          [-8, -22, 3],
          [15, -24, 3.6],
          [4, -40, 2.2],
        ])
          mang(c, tron(x, y, r, r * 0.8), "#5e2c18", 1);
        mang(c, tron(-20, -56, 13, 6), LA, 2);
        mang(c, da([-20, -10], [22, -10], [24, 16], [6, 10], [-8, 18], [-20, 14]), "#c9a66b");
        chi(
          c,
          [
            [-19, -9],
            [21, -9],
          ],
          5,
          "#e9d8b0",
        );
      },
      dau(c) {
        mang(c, da([-18, -14], [-8, -23], [14, -22], [23, -10], [22, 12], [12, 21], [-10, 19], [-19, 6]), "#b8683c");
        for (const [x, y] of [
          [-10, -12],
          [-12, 8],
          [6, 17],
        ])
          mang(c, tron(x, y, 2.6, 2), "#5e2c18", 1);
        mang(c, da([-4, -9], [23, -8], [22, -2], [-3, -3]), "#8f4a2a", 2);
        for (const x of [5, 16]) mang(c, tron(x, 2, 3.6, 2.6), "#ffe08a", 1.4);
        net(c, 3, [4, 12], [17, 11]);
        mang(c, tron(-4, -22, 13, 5), LA, 2);
      },
    },
    dom: {
      mau: "#8fbf3f",
      tay: ["#3d5a3a", DA, 11],
      chan: ["#2f4632", "#e9d8b0", 12],
      vai: 0.88,
      sau(c, t, hien) {
        // cánh mỏng, hiện thân thì xoè lớn; bụng đèn nhấp nháy sau lưng
        const v = Math.sin(t / 2.5) * 6,
          k = hien ? 1.75 : 0.8;
        c.save();
        c.globalAlpha *= 0.72;
        for (const [x, y] of [
          [-46, -84],
          [-52, -44],
        ])
          mang(
            c,
            (q) => {
              q.moveTo(-8, -46);
              q.quadraticCurveTo(x * k * 0.5, y * k + v - 8, x * k, y * k + v);
              q.quadraticCurveTo(x * k * 0.7, y * k * 0.55 + v, -8, -40);
            },
            hien ? "#f3ffc0" : "#d5ecc0",
            2,
          );
        c.restore();
        mang(c, tron(-18, -14, 10, 15), "#e8ff7a", 2.5);
        for (const y of [-20, -12]) net(c, 1.6, [-27, y], [-10, y + 2]);
      },
      than(c) {
        mang(c, da([-12, -54], [13, -54], [13, -6], [20, 18], [2, 12], [-17, 18], [-11, -6]), "#3d5a3a");
        net(c, 2, [0, -54], [3, -8]);
        for (const y of [-42, -28]) mang(c, tron(8, y, 2.4), "#e8ff7a", 1);
        mang(c, da([-12, -13], [14, -13], [14, -6], [-12, -6]), HOE);
      },
      dau(c, t) {
        mang(c, tron(3, 1, 18, 19), DA);
        mang(
          c,
          (k) => {
            k.moveTo(-18, 10);
            k.quadraticCurveTo(-24, -22, 2, -25);
            k.quadraticCurveTo(24, -24, 23, -6);
            k.quadraticCurveTo(10, -13, -2, -9);
            k.quadraticCurveTo(-10, -2, -18, 10);
          },
          "#2f4632",
        );
        const v = Math.sin(t / 9) * 3;
        for (const [x, d] of [
          [2, -10],
          [12, 6],
        ]) {
          net(c, 2.4, [x, -23], [x + d * 0.6, -38], [x + d + v, -46]);
          mang(c, tron(x + d + v, -47, 4.5), "#e8ff7a", 1.5);
        }
        mat(c, { may: 2.6, cuoi: 1 });
      },
    },
    muc: {
      mau: "#8b8f98",
      tay: ["#3a4a5e", DA, 14],
      chan: [TRANG, "#2b2f38", 13],
      vai: 1,
      sau(c, t) {
        const v = Math.sin(t / 13) * 5;
        mang(c, da([-8, -52], [-24, -44], [-34 - v, 24], [-12, 30], [-4, -10]), "#3a4a5e");
        mang(c, tron(-22, -30, 8, 20), "#f8ecce", 2.5);
        net(c, 2, [-26, -44], [-26, -18]);
      },
      than(c) {
        mang(c, da([-14, -55], [16, -55], [22, 34], [4, 28], [-20, 34]), "#3a4a5e");
        net(c, 2.2, [12, -54], [6, -30], [10, 28]);
        for (const y of [-40, -24]) mang(c, tron(9, y, 2.4), HOE, 1);
        mang(c, tron(-3, -10, 8), "#55677d", 2);
        mang(c, tron(9, 12, 7), "#55677d", 2);
      },
      dau(c) {
        mang(c, tron(2, 0, 20, 21), "#e3ad83");
        mang(
          c,
          (k) => {
            k.moveTo(3, 12);
            k.quadraticCurveTo(2, 34, 10, 46);
            k.quadraticCurveTo(18, 32, 17, 12);
            k.closePath();
          },
          "#e9e4d6",
          2.5,
        );
        mang(c, da([-2, 10], [8, 8], [10, 12], [-6, 17]), "#e9e4d6", 2);
        mang(c, da([12, 9], [20, 9], [25, 16], [12, 12]), "#e9e4d6", 2);
        mang(
          c,
          (k) => {
            k.moveTo(-20, -4);
            k.quadraticCurveTo(-24, -26, 2, -27);
            k.quadraticCurveTo(25, -25, 23, -7);
            k.quadraticCurveTo(2, -13, -20, -4);
          },
          "#2b2f38",
        );
        net(c, 2, [-19, -11], [2, -20], [22, -14]);
        mat(c, { may: 0.1, rau: 1 });
        for (const x of [5, 16]) {
          c.beginPath();
          c.arc(x, 0, 6, 0, 7);
          c.lineWidth = 2;
          c.strokeStyle = MUC;
          c.stroke();
        }
      },
      vu(c) {
        chi(
          c,
          [
            [0, -34],
            [0, 50],
          ],
          6,
          "#b5703a",
        );
        mang(c, da([-6, 48], [6, 48], [6, 58], [-6, 58]), HOE, 2);
        mang(
          c,
          (k) => {
            k.moveTo(-8, 57);
            k.quadraticCurveTo(-15, 76, 2, 98);
            k.quadraticCurveTo(14, 76, 8, 57);
            k.closePath();
          },
          TRANG,
        );
        mang(
          c,
          (k) => {
            k.moveTo(-10, 74);
            k.quadraticCurveTo(-6, 88, 2, 98);
            k.quadraticCurveTo(10, 86, 11, 73);
            k.quadraticCurveTo(0, 80, -10, 74);
          },
          MUC,
          0,
        );
      },
    },
    chai: {
      mau: "#3f9fb0",
      tay: ["#f4c39b", "#f4c39b", 11],
      chan: ["#2b3a4a", "#f4c39b", 12],
      vai: 0.88,
      sau(c, t) {
        // tấm lưới vắt sau vai, phao tre lủng lẳng
        const v = Math.sin(t / 13) * 5;
        mang(
          c,
          (k) => {
            k.moveTo(-4, -56);
            k.quadraticCurveTo(-34, -46, -36 - v, 8);
            k.quadraticCurveTo(-24 - v, 18, -14, 4);
            k.quadraticCurveTo(-8, -20, 2, -44);
            k.closePath();
          },
          "#d3e4e4",
          2.5,
        );
        for (let i = 0; i < 4; i++) {
          net(c, 1.4, [-6 - i * 7, -46 + i * 12], [-14 - v - i * 4, 6]);
          net(c, 1.4, [-10 - i * 6, -40 + i * 13], [0 - i * 2, -34 + i * 11]);
        }
        for (const [x, y] of [
          [-36, 8],
          [-25, 14],
          [-14, 5],
        ])
          mang(c, tron(x - v, y, 5, 4), HOE, 2);
      },
      than(c) {
        mang(c, da([-12, -12], [14, -12], [20, 18], [3, 14], [-18, 18]), "#2b3a4a");
        mang(c, da([-12, -55], [13, -55], [14, -8], [-12, -8]), "#3f9fb0");
        mang(c, da([-4, -55], [8, -55], [3, -34]), "#f4c39b", 2);
        net(c, 2, [3, -34], [2, -10]);
        for (const y of [-28, -20]) mang(c, tron(3, y, 1.8), TRANG, 1);
        mang(c, da([-13, -13], [15, -13], [15, -5], [-13, -5]), HOE);
        mang(c, da([-12, -6], [-4, -6], [-8, 14], [-17, 8]), HOE, 2);
      },
      dau(c) {
        mang(c, tron(-3, 0, 20, 21), MUC, 0);
        mang(c, da([-18, 2], [-6, 6], [-9, 32], [-20, 28]), MUC, 0);
        mang(c, tron(-14, 31, 5, 4), SON, 2);
        mang(c, tron(5, 3, 16, 17), "#f4c39b", 2);
        mat(c, { may: 2.4, gian: -1 });
        net(c, 2.6, [8, 11], [13, 10.5]);
        // khăn rằn chít đầu, đuôi khăn thắt bên
        mang(
          c,
          (k) => {
            k.moveTo(-22, -2);
            k.quadraticCurveTo(-22, -27, 3, -27);
            k.quadraticCurveTo(25, -25, 23, -8);
            k.quadraticCurveTo(4, -15, -22, -2);
          },
          "#f3efe4",
        );
        for (let i = 0; i < 4; i++) {
          net(c, 2, [-15 + i * 10, -8 - i * 0.6], [-10 + i * 8, -25]);
          if (i < 2) net(c, 2, [-20 + i * 3, -9 - i * 8], [22 - i * 4, -14 - i * 7]);
        }
        mang(c, da([-20, -6], [-36, -14], [-32, -3], [-38, 6], [-19, 0]), "#f3efe4", 2.5);
      },
      vu(c) {
        // mái chèo
        chi(
          c,
          [
            [0, -40],
            [0, 48],
          ],
          6,
          GO,
        );
        mang(c, da([-8, -42], [8, -42], [8, -35], [-8, -35]), GO, 2);
        mang(
          c,
          (k) => {
            k.moveTo(-6, 44);
            k.quadraticCurveTo(-14, 62, -11, 92);
            k.quadraticCurveTo(0, 102, 11, 92);
            k.quadraticCurveTo(14, 62, 6, 44);
            k.closePath();
          },
          "#c98b4a",
        );
        net(c, 2, [0, 50], [0, 90]);
        mang(c, da([-11, 82], [11, 82], [11, 91], [-11, 91]), SON, 2);
      },
    },
    pho: {
      mau: "#c98b4a",
      tay: ["#e3ad83", "#e3ad83", 13],
      chan: ["#3a3438", "#e3ad83", 13],
      vai: 0.98,
      sau(c, t) {
        // gánh phở sau lưng: nồi nước dùng bốc khói, chồng tô
        const v = Math.sin(t / 12) * 2;
        mang(c, da([-14, -36], [-44, -38 + v], [-42, -4 + v], [-14, -2]), "#8fa3ad");
        mang(c, tron(-29, -37 + v, 16, 4.5), "#e8b25a", 2.5);
        net(c, 2, [-43, -22 + v], [-14, -20]);
        for (let i = 0; i < 3; i++)
          mang(c, da([-40, 2 - i * 5 + v], [-18, 2 - i * 5 + v], [-22, 8 - i * 5 + v], [-36, 8 - i * 5 + v]), TRANG, 2);
        for (let i = 0; i < 3; i++) {
          const p = (t / 50 + i / 3) % 1;
          c.globalAlpha = 0.7 * (1 - p);
          mang(c, tron(-36 + i * 7 + Math.sin(p * 6 + i) * 5, -44 - p * 34, 4 + p * 6), "#fff", 0);
        }
        c.globalAlpha = 1;
      },
      than(c) {
        mang(c, da([-15, -55], [17, -55], [15, -4], [-13, -4]), "#c98b4a");
        mang(c, da([-6, -55], [9, -55], [3, -40]), "#e3ad83", 2);
        // tạp dề trắng, khăn vắt vai
        mang(c, da([-9, -34], [14, -34], [18, 24], [-14, 24]), TRANG);
        net(c, 2.4, [-13, -12], [16, -12]);
        mang(c, da([-6, -2], [9, -2], [8, 10], [-5, 10]), "#efe2c4", 2);
        mang(c, da([-15, -57], [-3, -57], [-5, -26], [-14, -28]), SON, 2.5);
        net(c, 2, [-14, -34], [-5, -32]);
      },
      dau(c) {
        mang(c, tron(2, 2, 19, 20), "#e3ad83");
        mang(c, da([-18, -4], [-8, -8], [-8, 14], [-17, 16]), MUC, 0);
        mat(c, { may: 3.4, gian: -1, cuoi: 1 });
        // ria mép, mũ vải nồi
        net(c, 3, [6, 11], [12, 9], [19, 12]);
        mang(
          c,
          (k) => {
            k.moveTo(-22, -6);
            k.quadraticCurveTo(-24, -28, 2, -28);
            k.quadraticCurveTo(28, -26, 24, -9);
            k.quadraticCurveTo(4, -14, -22, -6);
          },
          "#5f7d5a",
        );
        mang(c, da([14, -13], [34, -10], [33, -4], [16, -7]), "#5f7d5a", 2.5);
        mang(c, tron(1, -28, 3), "#5f7d5a", 2);
      },
      vu(c) {
        // đòn gánh tre, hai đầu mấu
        chi(
          c,
          [
            [0, -46],
            [4, 24],
            [0, 92],
          ],
          8,
          "#d6a552",
        );
        for (const y of [-30, 0, 32, 62]) net(c, 2.4, [-3, y], [7, y]);
        for (const y of [-46, 90]) mang(c, tron(0, y, 6, 5), GO, 2.5);
      },
    },
    mat: {
      mau: "#e5a823",
      tay: ["#fbf3e0", "#8a5a34", 12],
      chan: ["#fbf3e0", "#5b4a3a", 12],
      vai: 0.9,
      sau(c, t, hien) {
        // tổ ong đeo lưng, ong lượn quanh
        for (let i = 0; i < 4; i++)
          mang(
            c,
            da([-14, -56 + i * 13], [-36 - (i % 3 ? 5 : 0), -56 + i * 13], [-38 - (i % 3 ? 5 : 0), -44 + i * 13], [-14, -44 + i * 13]),
            i % 2 ? "#d99a2b" : HOE,
            2.5,
          );
        mang(c, tron(-30, -28, 5, 6), MUC, 0);
        for (let i = 0; i < (hien ? 7 : 3); i++) {
          const g = t / 15 + i * 2.1,
            x = -30 + Math.cos(g) * 24,
            y = -40 + Math.sin(g * 1.4) * 26;
          mang(c, tron(x - 1, y - 4, 2.6, 3.4), "#eaf6f8", 1);
          mang(c, tron(x, y, 4.4, 3.2), HOE, 1.6);
        }
      },
      than(c) {
        mang(c, da([-13, -55], [15, -55], [17, 18], [-16, 18]), TRANG);
        net(c, 2.4, [2, -52], [3, 16]);
        mang(c, da([-15, -10], [16, -10], [16, -2], [-15, -2]), GO, 2.5);
        // hũ mật bên hông
        mang(c, da([5, -4], [18, -4], [20, 12], [4, 12]), HOE, 2.5);
        mang(c, da([4, -8], [19, -8], [19, -3], [4, -3]), SON, 2);
        for (const y of [-42, -30, -18]) mang(c, tron(7, y, 1.8), GO, 1);
      },
      dau(c) {
        mang(c, tron(2, 2, 18, 19), "#f4c39b");
        mang(c, da([-17, -8], [-6, -8], [-9, 20], [-19, 22]), "#6b3f22", 2.5);
        mat(c, { may: 2.4, cuoi: 1 });
        // nón rộng vành, màng lưới che ong
        c.save();
        c.globalAlpha = 0.34;
        mang(c, da([-28, -8], [32, -8], [26, 32], [-22, 32]), "#dfe9e2", 0);
        c.restore();
        for (let i = 0; i < 5; i++) net(c, 1, [-26 + i * 14, -8], [-20 + i * 11, 32]);
        for (const y of [4, 16, 29]) net(c, 1, [-25 + y / 8, y], [29 - y / 7, y]);
        mang(c, tron(2, -10, 36, 7), "#d6b56a");
        mang(
          c,
          (k) => {
            k.moveTo(-17, -11);
            k.quadraticCurveTo(-16, -32, 3, -32);
            k.quadraticCurveTo(21, -32, 21, -11);
            k.closePath();
          },
          "#d6b56a",
        );
        mang(c, da([-17, -17], [21, -17], [21, -11], [-17, -11]), GO, 2);
      },
      vu(c) {
        // vợt lưới bắt ong
        chi(
          c,
          [
            [0, -30],
            [0, 46],
          ],
          6,
          GO,
        );
        c.save();
        c.globalAlpha = 0.6;
        mang(c, tron(0, 66, 17, 21), "#eaf6f8", 0);
        c.restore();
        for (let i = -1; i < 2; i++) {
          net(c, 1.4, [i * 9, 49], [i * 9, 83]);
          net(c, 1.4, [-15, 66 + i * 10], [15, 66 + i * 10]);
        }
        chi(
          c,
          Array.from({ length: 13 }, (_, i) => [Math.sin(i * 0.5236) * 18, 66 - Math.cos(i * 0.5236) * 22]),
          4,
          "#8a5a34",
        );
      },
    },
    ren: {
      mau: "#d8492a",
      tay: ["#e3ad83", "#e3ad83", 17],
      chan: ["#3a3438", "#3a3438", 17],
      vai: 1.2,
      sau(c, t, hien) {
        // bễ thổi lửa đeo lưng, khói than bốc lên
        const n = 1 + Math.sin(t / 10) * 0.12;
        mang(c, da([-14, -58], [-40, -52 * n], [-44, -14 * n], [-14, -8]), "#6b4a2e");
        for (let i = 0; i < 3; i++) net(c, 2, [-17, -48 + i * 16], [-40, -46 * n + i * 15 * n]);
        mang(c, da([-36, -52], [-26, -55], [-28, -70], [-36, -70]), "#4a4650", 2.5);
        for (let i = 0; i < 3; i++) {
          const p = (t / 40 + i / 3) % 1;
          mang(c, tron(-32 + Math.sin(p * 6 + i) * 5, -72 - p * 26, 4 * (1 - p) + 1), hien ? "#ffcf5a" : "#f2642b", 0);
        }
      },
      than(c) {
        mang(c, da([-19, -56], [21, -56], [17, -4], [-15, -4]), "#e3ad83");
        // tạp dề da, dây chéo
        mang(c, da([-10, -44], [14, -44], [19, -8], [22, 26], [-16, 26], [-14, -8]), "#8a5a34");
        net(c, 3, [-10, -44], [-16, -56]);
        net(c, 3, [14, -44], [17, -56]);
        mang(c, da([-15, -12], [19, -12], [19, -4], [-15, -4]), "#4a3426");
        mang(c, tron(3, -8, 5), HOE, 2);
        for (const [x, y] of [
          [-4, 8],
          [8, 14],
          [2, -28],
        ])
          mang(c, tron(x, y, 2.6), "#3a2420", 0);
      },
      dau(c, t) {
        mang(c, tron(2, 0, 20, 21), "#e3ad83");
        // râu quai nón, đầu trọc, khăn đỏ vắt trán, muội than trên má
        mang(
          c,
          (k) => {
            k.moveTo(-15, 2);
            k.quadraticCurveTo(-12, 26, 6, 29);
            k.quadraticCurveTo(22, 26, 22, 8);
            k.quadraticCurveTo(14, 15, 5, 9);
            k.quadraticCurveTo(-4, 12, -15, 2);
          },
          "#7a2f1c",
          2.5,
        );
        mat(c, { may: 4.6, gian: -3, rau: 1 });
        net(c, 2.4, [7, 14], [15, 13]);
        mang(c, da([-19, -12], [22, -14], [23, -7], [-19, -4]), SON, 2.5);
        const v = Math.sin(t / 11) * 3;
        mang(c, da([-18, -11], [-34, -18 + v], [-30, -8 + v], [-36, 0 + v], [-18, -4]), SON, 2.5);
        mang(c, tron(16, 6, 3, 1.8), "#4a3426", 0);
      },
      vu(c, t) {
        // búa tạ, đầu búa còn đỏ
        chi(
          c,
          [
            [0, -24],
            [0, 52],
          ],
          7,
          GO,
        );
        mang(c, da([-24, 46], [26, 46], [28, 74], [-24, 74]), "#5b5662", 3.5);
        mang(c, da([14, 46], [28, 46], [30, 74], [14, 74]), Math.sin(t / 8) > 0 ? "#f2642b" : "#ff8a3a", 2.5);
        mang(c, da([-24, 46], [-16, 46], [-16, 74], [-24, 74]), "#8fa3ad", 2);
        net(c, 2, [-12, 54], [10, 54]);
      },
    },
  };
  function denVe(c, co, t = 0) {
    c.scale(co, co);
    mang(
      c,
      (k) => {
        k.moveTo(-14, 0);
        k.lineTo(14, 0);
        k.quadraticCurveTo(30, 20, 18, 44);
        k.lineTo(-18, 44);
        k.quadraticCurveTo(-30, 20, -14, 0);
      },
      "#ffcf5a",
      4,
    );
    mang(c, da([-15, -4], [15, -4], [15, 4], [-15, 4]), SON, 3);
    mang(c, da([-19, 40], [19, 40], [17, 48], [-17, 48]), SON, 3);
    mang(
      c,
      (k) => {
        k.moveTo(-7, 38);
        k.quadraticCurveTo(-9, 24, Math.sin(t / 4) * 3, 14);
        k.quadraticCurveTo(9, 24, 7, 38);
        k.closePath();
      },
      "#f2642b",
      0,
    );
  }

  // Tư thế đang muốn có của một võ sĩ, theo trạng thái trong luật.
  // donCua: LD.donCua, cho biết đòn đang ra (bộ chiêu thường hay bộ chiêu biến hình).
  function dich(f, donCua) {
    const t = f.t;
    if (f.tt === "don") {
      let ten = "dung";
      for (const [k, d] of donCua(f).dang) if (t >= k) ten = d;
      return TU_THE[ten];
    }
    if (f.tt === "di") {
      const s = Math.sin(t / 5) * 38,
        q = Math.cos(t / 5) * 26;
      return [
        16,
        5 + Math.abs(q) * 0.12,
        -6,
        -s * 0.8 + 10,
        -s * 0.6 + 62,
        s * 0.8 + 4,
        s * 0.6 + 56,
        s,
        s - 18 - Math.max(0, q),
        -s,
        -s - 18 - Math.max(0, -q),
        120,
        0,
      ];
    }
    if (f.tt === "dung") {
      const p = TU_THE.dung.slice(),
        n = Math.sin(t / 16);
      p[1] += n * 1.6;
      p[3] += n * 4;
      p[4] += n * 5;
      p[5] -= n * 4;
      return p;
    }
    if (f.tt === "khong") return TU_THE[f.vy < -2 ? "roi" : "khong"];
    return TU_THE[f.tt] || TU_THE.dung;
  }
  // m: bộ nhớ tư thế đang vẽ, để chuyển mượt từ thế này sang thế kia.
  const theo = (m, p, k) => (m.p ? m.p.forEach((x, i) => (m.p[i] = x + (p[i] - x) * k)) : (m.p = p.slice()), m.p);

  // Vẽ ở gốc toạ độ: chân chạm (0, 0), mặt quay sang phải. mauSo: màu áo thứ mấy trong AO. mon: trang bị đang đeo.
  function ve(c, id, p, t, { mauSo = 0, mon = [], hien = false } = {}) {
    ao = mauSo;
    const H = (hien && HINH[id + "2"]) || HINH[id], // đang biến hình thì vẽ dạng thứ hai (hoa-than.js)
      [ng, ha, dau, a1, a2, b1, b2, c1, c2, d1, d2, vk, xo] = p,
      LT = 26,
      LC = 38,
      LV = 53,
      co = H.co || 1;
    c.save();
    c.scale(co, co);
    if (xo) {
      c.translate(0, -40);
      c.rotate(xo * RAD);
      c.translate(0, 60 + (xo < -75 ? -14 : 0));
    }
    // hông thấp xuống bao nhiêu để bàn chân trụ vẫn chạm đất
    const cao = xo ? 74 : Math.max(Math.cos(c1 * RAD) + Math.cos(c2 * RAD), Math.cos(d1 * RAD) + Math.cos(d2 * RAD)) * LC + 7,
      hy = -(cao - Math.max(0, ha - 40)) + (ha < 0 ? ha : 0),
      vx = Math.sin(ng * RAD) * LV,
      vy = hy - Math.cos(ng * RAD) * LV,
      vai = 9 * H.vai;
    const chan = (g1, g2, x) => {
      const k = diem(x, hy, g1, LC),
        b = diem(...k, g2, LC);
      if (that()) {
        const r = H.chan[2] / 2;
        khuc(c, [x, hy], k, r * 1.22, r * 0.86, H.chan[0], 0.35, 1.06);
        khuc(c, k, b, r * 0.84, r * 0.56, H.chan[1], 0.32, 1.3);
        c.save();
        c.translate(b[0], b[1]);
        c.rotate(Math.max(-0.9, Math.min(0.9, (-g2 * RAD) / 2)) * (Math.abs(g2) > 60 ? 1 : 0.25));
        mang(
          c,
          (q) => {
            q.moveTo(-7, -4);
            q.quadraticCurveTo(-9, 6, -5, 7);
            q.lineTo(17, 7);
            q.quadraticCurveTo(19, 2, 9, -1);
            q.quadraticCurveTo(5, -5, 4, -6);
            q.closePath();
          },
          H.giay || (id === "trau" || id === "gom" ? "#3a3438" : "#4a3426"),
          2,
        );
        c.restore();
        return;
      }
      chi(c, [[x, hy], k], H.chan[2], H.chan[0]);
      chi(c, [k, b], H.chan[2] - 2, H.chan[1]);
      mang(c, (q) => q.ellipse(b[0] + 5, b[1] + 1, 12, 6, 0, 0, 7), H.giay || (id === "trau" || id === "gom" ? "#3a3438" : "#4a3426"), 2.5);
    };
    const tay = (g1, g2, x) => {
      const k = diem(vx + x, vy + 6, g1, LT),
        b = diem(...k, g2, LT);
      return [
        () => {
          if (that()) {
            const r = H.tay[2] / 2;
            khuc(c, [vx + x, vy + 6], k, r * 1.16, r * 0.84, H.tay[0], 0.42, 1.1);
            khuc(c, k, b, r * 0.86, r * 0.6, H.tay[1], 0.28, 1.2);
            c.save(); // nắm tay: mu bàn tay và bốn đốt ngón
            c.translate(b[0], b[1]);
            c.rotate(-g2 * RAD);
            const q = H.tay[2] / 13;
            c.scale(q, q);
            mang(c, (z) => z.roundRect(-6, -4, 12, 12.5, 4.5), H.tay[1], 2);
            for (const u of [-3, 0, 3]) net(c, 1.2, [u, 3.5], [u, 8]);
            net(c, 1.4, [-5.5, 1.5], [1, 3]);
            c.restore();
            return;
          }
          chi(c, [[vx + x, vy + 6], k], H.tay[2], H.tay[0]);
          chi(c, [k, b], H.tay[2] - 1, H.tay[1]);
          mang(c, tron(b[0], b[1], H.tay[2] * 0.52), H.tay[1], 2.5);
        },
        b,
      ];
    };
    c.save();
    c.translate(vx, vy + LV);
    H.sau?.(c, t, hien);
    c.restore();
    const [veSau] = tay(b1, b2, -vai),
      [veTruoc, ban] = tay(a1, a2, vai);
    veSau();
    if (H.duoi) {
      c.save();
      c.translate(0, hy);
      H.duoi(c, t);
      c.restore();
    } else {
      chan(d1, d2, -6);
      chan(c1, c2, 6);
    }
    c.save();
    c.translate(0, hy);
    c.rotate(ng * RAD);
    H.than(c, t);
    mon.forEach((m, i) => root.VeVat.veDo(c, m, i ? -27 : 5, -17, 24)); // trang bị đeo ở thắt lưng
    c.restore();
    c.save();
    c.translate(vx + Math.sin(ng * RAD) * 10, vy - 16);
    c.rotate((ng * 0.45 + dau) * RAD);
    if (that()) {
      // cổ, rồi đầu nhỏ lại cho đúng tỉ lệ người
      khuc(c, [-3, 26], [0, 10], 6.5, 6, H.tay[1], 0.5, 1);
      c.translate(1, -2);
      c.scale(0.86, 0.9);
    }
    H.dau(c, t);
    c.restore();
    if (H.vu) {
      c.save();
      c.translate(...ban);
      c.rotate(-vk * RAD);
      H.vu(c, t);
      c.restore();
    }
    veTruoc();
    c.restore();
    ao = 0;
    // đầu mũi vũ khí, để vẽ vệt chém theo tay. Người đánh tay không thì vệt ngắn.
    const dai = H.vu ? 70 : 20;
    return [ban[0] + Math.sin(vk * RAD) * dai, ban[1] + Math.cos(vk * RAD) * dai, ...ban].map((x) => x * co);
  }
  // Chân dung trong ô chọn và trên thanh máu.
  const kho = new Map();
  function chanDung(id, co, lat, mauSo = 0) {
    const k = id + co + !!lat + mauSo;
    if (!kho.has(k)) {
      const o = document.createElement("canvas");
      o.width = o.height = co;
      const c = o.getContext("2d");
      c.fillStyle = HINH[id].mau;
      c.fillRect(0, 0, co, co);
      c.save();
      c.globalAlpha = 0.25;
      c.fillStyle = "#fff3d6";
      for (let i = 0; i < 12; i += 2) {
        c.beginPath();
        c.moveTo(co / 2, co * 0.55);
        c.arc(co / 2, co * 0.55, co, (i * Math.PI) / 6, ((i + 1) * Math.PI) / 6);
        c.fill();
      }
      c.restore();
      if (lat) {
        c.translate(co, 0);
        c.scale(-1, 1);
      }
      c.translate(co * 0.44, co * 2.08);
      c.scale(co / 96, co / 96);
      ve(c, id, TU_THE.dung, 0, { mauSo });
      kho.set(k, o);
    }
    return kho.get(k);
  }
  root.VeNguoi = {
    VAT_NGUA,
    MUC,
    HINH,
    TU_THE,
    ve,
    dich,
    theo,
    chanDung,
    mang,
    da,
    tron,
    net,
    chi,
    denVe,
    AO,
    that,
    datVan: (f) => (van = f),
    xoaKho: () => kho.clear(),
  };
})(globalThis);
