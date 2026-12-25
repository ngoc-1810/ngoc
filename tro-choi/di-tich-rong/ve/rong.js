// Di Tích Rồng: vẽ rồng. Mỗi con là các ống thuôn (cổ, đuôi, chân), thân, cánh, đầu ghép lại theo số liệu ở du-lieu/rong.js.
// Rồng quay mặt sang trái, bàn chân đặt ở gốc toạ độ. Vẽ sẵn thành một dải khung hình rồi dán lại cho nhẹ máy.
window.DRRong = (() => {
  const { sang, toi, mo, khung, cong, to, tron2, tron, quang } = DRNet,
    D = DRD,
    KHUNG = 8, // số khung hình của một nhịp thở
    CO = [250, 330, 400]; // cạnh khung vẽ theo dạng: con, trưởng thành, huyền thoại; chân ở giữa, cách đáy 30
  const S = Math.sin,
    C = Math.cos;
  let mac = null; // trang bị của con đang vẽ, xem ve/trang-bi.js
  // Giáp ôm một đoạn ống: i là phần trăm chiều dài ống. cho: chỗ mặc.
  function omOng(g, o, cho, i) {
    if (!mac?.[cho]?.[0]) return;
    const n = Math.round((o.m.length - 1) * i),
      [x, y, r] = o.m[n],
      [a, b] = o.m[Math.max(0, n - 1)],
      [c, d] = o.m[Math.min(o.m.length - 1, n + 1)];
    g.save();
    g.translate(x, y);
    let q = Math.atan2(d - b, c - a) + Math.PI / 2;
    if (Math.cos(q) < 0) q += Math.PI;
    g.rotate(q);
    DRMac.ve(g, mac, cho, r);
    g.restore();
  }
  const yen = (g, x, y, b, n = 0) => {
    if (!mac?.[2]?.[0]) return;
    g.save();
    g.translate(x, y);
    g.rotate(n);
    DRMac.ve(g, mac, 2, b);
    g.restore();
  };

  // Ống thuôn theo đường cong: ds là các điểm [x, y, bán kính].
  function ong(ds) {
    const m = [];
    for (let i = 0; i < ds.length - 1; i++) {
      const p = (j) => ds[Math.max(0, Math.min(ds.length - 1, j))],
        [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      for (let k = 0; k < 7; k++) {
        const t = k / 7;
        m.push(
          [0, 1, 2].map(
            (q) =>
              0.5 *
              (2 * b[q] +
                (c[q] - a[q]) * t +
                (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
          ),
        );
      }
    }
    m.push(ds.at(-1));
    const trai = [],
      phai = [];
    m.forEach(([x, y, r], i) => {
      const a = m[Math.max(0, i - 1)],
        b = m[Math.min(m.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / l,
        ny = (b[0] - a[0]) / l;
      trai.push([x + nx * r, y + ny * r]);
      phai.push([x - nx * r, y - ny * r]);
    });
    return {
      m,
      trai,
      phai,
      ve: (g) => {
        for (const p of trai) g.lineTo(...p);
        for (const p of phai.reverse()) g.lineTo(...p);
        phai.reverse();
        g.closePath();
      },
    };
  }
  // Vảy: những cung nhỏ xếp so le.
  function vay(g, x0, y0, x1, y1, mau, b = 9) {
    g.strokeStyle = mau;
    g.lineWidth = 1.3;
    for (let y = y0, h = 0; y < y1; y += b * 0.62, h ^= 1)
      for (let x = x0 + (h * b) / 2; x < x1; x += b) {
        g.beginPath();
        g.arc(x, y, b / 2, 0.15, 3);
        g.stroke();
      }
  }
  const boong = (m, x0, y0, x1, y1, b) => (g) => {
    const cao = y1 - y0;
    g.fillStyle = mo(sang(m, 0.55), 0.55);
    g.beginPath();
    g.ellipse((x0 + x1) / 2 - 4, y0 + cao * 0.12, (x1 - x0) * 0.5, cao * 0.3, 0, 0, 7);
    g.fill();
    g.fillStyle = mo(toi(m, 0.55), 0.38);
    g.beginPath();
    g.ellipse((x0 + x1) / 2 + 6, y1 + cao * 0.12, (x1 - x0) * 0.62, cao * 0.42, 0, 0, 7);
    g.fill();
    vay(g, x0, y0, x1, y1, mo(toi(m, 0.6), 0.3), b);
  };
  const toOng = (g, o, m, b = 8) => {
    const xs = o.m.map((p) => p[0]),
      ys = o.m.map((p) => p[1]),
      r = Math.max(...o.m.map((p) => p[2]));
    to(g, o.ve, m, {
      trong: (h) => {
        vay(h, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r, mo(toi(m, 0.6), 0.28), b);
        // mặt trên sáng, mặt dưới tối, chạy dọc theo ống
        h.lineWidth = r * 0.7;
        h.lineCap = "round";
        for (const [ds, c] of [
          [o.sangPhia || o.phai, mo(sang(m, 0.6), 0.5)],
          [o.sangPhia === o.trai ? o.phai : o.trai, mo(toi(m, 0.6), 0.35)],
        ]) {
          h.strokeStyle = c;
          h.beginPath();
          for (const p of ds) h.lineTo(...p);
          h.stroke();
        }
      },
    });
  };
  // Khoang bụng: các đốt sáng chạy dọc một bên ống.
  function bung(g, o, m, phia, rong = 0.8) {
    const ds = o[phia];
    g.save();
    g.beginPath();
    o.ve(g);
    g.clip();
    for (let i = 1; i < o.m.length; i++) {
      const [x, y, r] = o.m[i],
        p = ds[i];
      g.fillStyle = i & 1 ? m : sang(m, 0.4);
      g.strokeStyle = mo(toi(m, 0.5), 0.55);
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(p[0], p[1], r * rong, r * rong * 0.62, Math.atan2(p[1] - y, p[0] - x), 0, 7);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  // ---------- Mảnh nhỏ: gai, lá, hoa, pha lê, lửa… mọc từ (0, 0) hướng lên ----------
  const MANH = {
    gai: (g, h, m) =>
      to(
        g,
        (c) => {
          c.moveTo(-h * 0.3, 2);
          c.quadraticCurveTo(-h * 0.1, -h * 0.5, h * 0.25, -h);
          c.quadraticCurveTo(h * 0.35, -h * 0.4, h * 0.34, 2);
          c.closePath();
        },
        m[3],
        {
          net: 1.8,
          trong: (c) => {
            c.fillStyle = mo(toi(m[3], 0.5), 0.4);
            c.fillRect(h * 0.1, -h, h, h * 1.2);
          },
        },
      ),
    vay: (g, h, m) =>
      to(
        g,
        (c) => {
          c.moveTo(-h * 0.45, 2);
          c.quadraticCurveTo(-h * 0.3, -h * 0.9, h * 0.45, -h);
          c.quadraticCurveTo(h * 0.2, -h * 0.4, h * 0.5, 2);
          c.closePath();
        },
        m[2],
        {
          net: 1.8,
          trong: (c) => {
            c.strokeStyle = mo(sang(m[2], 0.6), 0.9);
            c.lineWidth = 1.4;
            for (const k of [-0.2, 0.05, 0.3]) {
              c.beginPath();
              c.moveTo(k * h, 2);
              c.lineTo(k * h + h * 0.25, -h);
              c.stroke();
            }
          },
        },
      ),
    la: (g, h, m) =>
      to(
        g,
        (c) => {
          c.moveTo(0, 2);
          c.bezierCurveTo(-h * 0.6, -h * 0.35, -h * 0.25, -h * 0.85, h * 0.12, -h * 1.1);
          c.bezierCurveTo(h * 0.5, -h * 0.7, h * 0.5, -h * 0.3, 0, 2);
        },
        m[2],
        {
          net: 1.8,
          trong: (c) => {
            c.strokeStyle = mo(toi(m[2], 0.5), 0.7);
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(h * 0.1, -h);
            for (const k of [0.3, 0.55, 0.75]) {
              c.moveTo(h * 0.03, -h * k);
              c.lineTo(-h * 0.25, -h * (k + 0.15));
              c.moveTo(h * 0.03, -h * k);
              c.lineTo(h * 0.34, -h * (k + 0.12));
            }
            c.stroke();
          },
        },
      ),
    long: (g, h, m) =>
      to(
        g,
        (c) => {
          c.moveTo(-h * 0.14, 2);
          c.bezierCurveTo(-h * 0.55, -h * 0.5, -h * 0.1, -h * 1.1, h * 0.35, -h * 1.15);
          c.bezierCurveTo(h * 0.1, -h * 0.7, h * 0.5, -h * 0.5, h * 0.18, 2);
          c.closePath();
        },
        m[2],
        {
          net: 1.8,
          trong: (c) => {
            c.fillStyle = mo(sang(m[2], 0.6), 0.75);
            c.beginPath();
            c.ellipse(-h * 0.15, -h * 0.5, h * 0.14, h * 0.5, 0.3, 0, 7);
            c.fill();
          },
        },
      ),
    tinh: (g, h, m) =>
      to(
        g,
        (c) => {
          c.moveTo(-h * 0.22, 3);
          c.lineTo(-h * 0.26, -h * 0.65);
          c.lineTo(h * 0.06, -h * 1.15);
          c.lineTo(h * 0.3, -h * 0.6);
          c.lineTo(h * 0.2, 3);
          c.closePath();
        },
        m[3],
        {
          net: 1.8,
          trong: (c) => {
            c.fillStyle = mo(sang(m[3], 0.85), 0.8);
            c.beginPath();
            c.moveTo(-h * 0.26, -h * 0.65);
            c.lineTo(h * 0.06, -h * 1.15);
            c.lineTo(0, 3);
            c.lineTo(-h * 0.22, 3);
            c.fill();
            c.fillStyle = mo(toi(m[3], 0.4), 0.35);
            c.fillRect(h * 0.1, -h, h, h * 1.1);
          },
        },
      ),
    lua: (g, h, m) => {
      for (const [k, c] of [
        [1, m[2]],
        [0.62, m[3]],
        [0.3, "#fffbe0"],
      ]) {
        g.beginPath();
        const t = h * k;
        g.moveTo(-t * 0.42, 2);
        g.bezierCurveTo(-t * 0.6, -t * 0.55, -t * 0.05, -t * 0.6, t * 0.2, -t * 1.3);
        g.bezierCurveTo(t * 0.24, -t * 0.85, t * 0.7, -t * 0.55, t * 0.4, 2);
        g.closePath();
        g.fillStyle = c;
        g.fill();
        if (k === 1) {
          g.strokeStyle = toi(m[2], 0.6);
          g.lineWidth = 1.7;
          g.stroke();
        }
      }
    },
    hoa: (g, h, m) => {
      g.save();
      g.translate(0, -h * 0.45);
      for (let i = 0; i < 5; i++) {
        g.save();
        g.rotate(i * 1.2566);
        to(g, tron2(0, -h * 0.34, h * 0.24, h * 0.34), i & 1 ? sang(m[0], 0.35) : sang(m[0], 0.5), { net: 1.5 });
        g.restore();
      }
      to(g, tron2(0, 0, h * 0.2), m[3], { net: 1.4 });
      g.restore();
    },
    nam: (g, h, m) => {
      to(g, (c) => c.roundRect(-h * 0.14, -h * 0.5, h * 0.28, h * 0.55, 3), "#fff3d8", { net: 1.6 });
      to(
        g,
        (c) => {
          c.moveTo(-h * 0.5, -h * 0.42);
          c.bezierCurveTo(-h * 0.45, -h * 1.1, h * 0.45, -h * 1.1, h * 0.5, -h * 0.42);
          c.closePath();
        },
        m[3],
        {
          net: 1.8,
          trong: (c) => {
            c.fillStyle = "#fff";
            for (const [x, y, r] of [
              [-0.2, -0.62, 0.11],
              [0.14, -0.78, 0.09],
              [0.27, -0.53, 0.07],
            ]) {
              c.beginPath();
              c.arc(x * h, y * h, r * h, 0, 7);
              c.fill();
            }
          },
        },
      );
    },
    sam: (g, h, m) =>
      to(
        g,
        (c) => {
          for (const [x, y] of [
            [-0.15, 0.05],
            [-0.42, -0.5],
            [-0.05, -0.45],
            [-0.2, -1.25],
            [0.45, -0.38],
            [0.12, -0.42],
            [0.2, 0.05],
          ])
            c.lineTo(x * h, y * h);
          c.closePath();
        },
        m[3],
        { net: 1.9 },
      ),
    bua: (g, h, m) => {
      to(g, tron2(0, -h * 0.45, h * 0.5, h * 0.46), m[2], { trong: boong(m[2], -h * 0.5, -h, h * 0.5, 0, 9) });
      for (const a of [-1.2, -0.4, 0.4, 1.2]) {
        g.save();
        g.translate(0, -h * 0.45);
        g.rotate(a);
        g.translate(0, -h * 0.4);
        MANH.gai(g, h * 0.4, m);
        g.restore();
      }
    },
  };
  const dat = (g, loai, x, y, n, h, m) => {
    g.save();
    g.translate(x, y);
    g.rotate(n);
    (MANH[loai] || MANH.gai)(g, h, m);
    g.restore();
  };
  // Hàng mảnh dọc theo sống ống, to ở giữa, nhỏ dần hai đầu.
  function hang(g, o, phia, loai, h, m, n, { tu = 0.06, den = 0.92, nga = 0.35 } = {}) {
    const ds = o[phia];
    for (let i = 0; i < n; i++) {
      const j = Math.round((tu + ((den - tu) * i) / Math.max(1, n - 1)) * (ds.length - 1)),
        [x, y] = o.m[j],
        p = ds[j];
      dat(
        g,
        loai,
        p[0] * 0.92 + x * 0.08,
        p[1] * 0.92 + y * 0.08,
        Math.atan2(p[0] - x, -(p[1] - y)) + nga,
        h * (0.55 + 0.45 * S(((i + 0.8) / (n + 0.4)) * 3.14)),
        m,
      );
    }
  }

  // ---------- Cánh: gốc ở (0, 0), xoè lên và ra sau. f: độ vỗ -1 đến 1 ----------
  function canh(g, kieu, m, l, f, xaRa) {
    if (kieu === "khong" || l < 8) return;
    g.save();
    g.rotate(-0.1 + f * 0.26);
    g.scale(l / 100, (l / 100) * (1 - Math.abs(f) * 0.08));
    const c = xaRa ? toi(m[2], 0.28) : m[2];
    if (kieu === "mang") {
      const ngon = [
        [34, -112],
        [84, -98],
        [112, -58],
        [104, -14],
      ];
      to(
        g,
        (h) => {
          h.moveTo(0, 0);
          h.quadraticCurveTo(-14, -54, 14, -74);
          h.lineTo(...ngon[0]);
          for (let i = 1; i < 4; i++) {
            const a = ngon[i - 1],
              b = ngon[i];
            h.quadraticCurveTo((a[0] + b[0]) / 2 - 14, (a[1] + b[1]) / 2 + 16, ...b);
          }
          h.quadraticCurveTo(52, -4, 0, 0);
          h.closePath();
        },
        c,
        {
          trong: (h) => {
            h.fillStyle = quang(h, 14, -70, 120, mo(toi(c, 0.5), 0.6), mo(c, 0), mo(sang(c, 0.6), 0.65));
            h.fillRect(-30, -130, 170, 150);
            h.strokeStyle = mo(toi(c, 0.45), 0.45);
            h.lineWidth = 1.2;
            for (let i = 0; i < 4; i++)
              for (const k of [0.45, 0.7]) {
                h.beginPath();
                h.moveTo(14 + (ngon[i][0] - 14) * k, -74 + (ngon[i][1] + 74) * k);
                h.lineTo(14 + (ngon[i][0] - 14) * k + 12, -74 + (ngon[i][1] + 74) * k + 20);
                h.stroke();
              }
          },
        },
      );
      const x = xaRa ? toi(m[0], 0.28) : m[0];
      for (const n of ngon) {
        const o = ong([
          [14, -74, 4.4],
          [(14 + n[0]) / 2 + 3, (n[1] - 74) / 2 - 4, 3],
          [n[0], n[1], 0.8],
        ]);
        to(g, o.ve, x, { net: 1.7 });
      }
      const o = ong([
        [-2, 4, 8],
        [-9, -36, 6.4],
        [14, -76, 5.4],
      ]);
      toOng(g, o, x, 6);
      dat(g, "gai", 12, -78, -0.4, 16, m);
    } else if (kieu === "long") {
      for (const [n, dai, r, mau] of [
        [8, 118, 13, c],
        [7, 86, 12, tron(c, m[3], 0.55)],
        [6, 54, 11, sang(m[0], xaRa ? 0.1 : 0.4)],
      ])
        for (let i = n - 1; i >= 0; i--) {
          const a = -1.75 + (i / (n - 1)) * 1.85;
          g.save();
          g.translate(C(a) * 10 + 4, S(a) * 30 - 18);
          g.rotate(a);
          const d = dai * (1 - Math.abs(i / (n - 1) - 0.3) * 0.42);
          to(
            g,
            (h) => {
              h.moveTo(0, -r * 0.5);
              h.quadraticCurveTo(d * 0.6, -r * 1.05, d, 0);
              h.quadraticCurveTo(d * 0.6, r * 0.95, 0, r * 0.5);
              h.closePath();
            },
            mau,
            {
              net: 1.7,
              trong: (h) => {
                h.fillStyle = mo(sang(mau, 0.7), 0.6);
                h.fillRect(0, -r, d, r * 0.75);
                h.strokeStyle = mo(toi(mau, 0.5), 0.6);
                h.lineWidth = 1.2;
                h.beginPath();
                h.moveTo(0, 0);
                h.lineTo(d, 0);
                h.stroke();
                h.fillStyle = mo(m[3], 0.75);
                h.beginPath();
                h.arc(d, 0, r * 0.8, 0, 7);
                h.fill();
              },
            },
          );
          g.restore();
        }
      to(g, tron2(2, -20, 17, 27, 0.25), sang(m[0], 0.25), { trong: boong(m[0], -15, -46, 20, 6, 8) });
    } else {
      const loai = kieu === "tinh" ? "tinh" : "la",
        mm = [m[0], m[1], c, kieu === "tinh" ? tron(c, m[3], 0.4) : m[3]];
      const o = ong([
        [-2, 4, 7],
        [-6, -34, 5.5],
        [16, -72, 4],
        [44, -92, 2],
      ]);
      for (const [x, y, n, h] of [
        [-3, -8, 1.75, 62],
        [-5, -26, 1.4, 78],
        [2, -52, 1.02, 86],
        [16, -72, 0.62, 80],
        [40, -90, 0.32, 54],
      ])
        dat(g, loai, x, y, n, h * (kieu === "tinh" ? 1 : 0.98), mm);
      toOng(g, o, xaRa ? toi(m[0], 0.28) : m[0], 6);
    }
    g.restore();
  }

  // ---------- Đầu: gáy ở (0, 0), mõm về bên trái ----------
  function dau(g, L, m, d, p, chop) {
    const dai = L.dang === "chim" ? 0.82 : 1,
      re = Math.min(4, L.sung + (d === 2 ? 1 : 0)) - (d ? 0 : 1);
    // sừng phía sau
    const sung = (x, y, n, h, xa) => {
      const o = ong([
        [0, 0, h * 0.17],
        [h * 0.28, -h * 0.5, h * 0.12],
        [h * 0.12, -h, 0.8],
      ]);
      g.save();
      g.translate(x, y);
      g.rotate(n);
      const c = xa ? toi(sang(m[3], 0.2), 0.25) : sang(m[3], 0.2);
      to(g, o.ve, c, {
        net: 2,
        trong: (k) => {
          k.strokeStyle = mo(toi(c, 0.55), 0.55);
          k.lineWidth = 1.8;
          for (let i = 1; i < 6; i++) {
            k.beginPath();
            k.moveTo(-h * 0.3, (-h * i) / 6.5);
            k.lineTo(h * 0.5, (-h * i) / 6.5 - 2);
            k.stroke();
          }
        },
      });
      g.restore();
    };
    if (re >= 2) sung(4, -26, 0.55, 26 + d * 9, true);
    // mào sau gáy theo kiểu lưng
    const mao = L.lung === "nam" ? "la" : L.lung;
    for (let i = 0; i < 3 + (d > 0); i++) dat(g, mao, 14 + i * 1.5, -24 + i * 9, 0.75 + i * 0.36, (d ? 21 : 14) - i * 1.5, m);
    // tai vây
    dat(g, L.dang === "chim" ? "long" : "vay", 8, -9, 1.75 + S(p * 6.28) * 0.08, 20, m);
    // hàm dưới
    to(
      g,
      (h) => {
        h.moveTo(2, 2);
        h.quadraticCurveTo(-18, 15, -35 * dai, 6);
        h.quadraticCurveTo(-31, -1, -10, -4);
        h.closePath();
      },
      m[1],
      {
        net: 2.2,
        trong: (h) => {
          h.fillStyle = mo(toi(m[1], 0.4), 0.35);
          h.fillRect(-40, 5, 50, 14);
        },
      },
    );
    // sọ và mõm
    const so = (h) => {
      h.moveTo(14, -8);
      h.bezierCurveTo(16, -34, -12, -42, -20, -24);
      if (L.dang === "chim") {
        h.quadraticCurveTo(-34, -20, -44, -2);
        h.quadraticCurveTo(-30, 0, -20, 0);
      } else {
        h.bezierCurveTo(-27, -21, -38, -22, -42, -13);
        h.bezierCurveTo(-45, -3, -34, 1, -24, 0);
      }
      h.bezierCurveTo(-8, 4, 12, 8, 14, -8);
    };
    to(g, so, m[0], {
      net: 2.5,
      trong: (h) => {
        boong(m[0], -46, -40, 16, 6, 8)(h);
        if (L.dang === "chim") {
          h.fillStyle = m[3];
          h.beginPath();
          h.moveTo(-26, -24);
          h.lineTo(-46, 4);
          h.lineTo(-20, 4);
          h.closePath();
          h.fill();
        }
      },
    });
    g.strokeStyle = toi(m[0], 0.75);
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(-40 * dai, -2);
    g.quadraticCurveTo(-26, 3, -12, -2);
    g.quadraticCurveTo(-8, -4, -7, -8);
    g.stroke();
    if (L.dang !== "chim") {
      g.fillStyle = toi(m[0], 0.75);
      g.beginPath();
      g.ellipse(-37, -13, 2, 1.4, 0.5, 0, 7);
      g.fill();
      if (d)
        for (const x of [-32, -25]) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x + 2.4, 6);
          g.lineTo(x + 5, 0.6);
          g.closePath();
          g.fillStyle = "#fff";
          g.fill();
          g.strokeStyle = toi(m[0], 0.75);
          g.lineWidth = 1;
          g.stroke();
        }
    }
    // mắt to
    const e = d ? 1 : 1.25;
    g.save();
    g.translate(-9, -18);
    g.scale(e, e);
    if (chop) {
      g.strokeStyle = toi(m[0], 0.8);
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(0, -2, 7, 0.4, 2.7);
      g.stroke();
    } else {
      g.beginPath();
      g.ellipse(0, 0, 8.2, 9.4, 0.12, 0, 7);
      g.fillStyle = "#fff";
      g.fill();
      g.lineWidth = 1.9;
      g.strokeStyle = toi(m[0], 0.8);
      g.stroke();
      g.save();
      g.clip();
      const mat = tron(m[3], m[2], 0.35);
      g.fillStyle = toi(mat, 0.25);
      g.beginPath();
      g.ellipse(-2.2, 0.8, 5.7, 7.4, 0, 0, 7);
      g.fill();
      g.fillStyle = sang(mat, 0.2);
      g.beginPath();
      g.ellipse(-2.2, 3.8, 4.4, 4, 0, 0, 7);
      g.fill();
      g.fillStyle = "#1a1020";
      g.beginPath();
      g.ellipse(-2.4, 0.6, 2.7, 4.6, 0, 0, 7);
      g.fill();
      g.restore();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(-4.2, -3.2, 2.3, 0, 7);
      g.arc(0.6, 3.6, 1.1, 0, 7);
      g.fill();
      if (d) {
        g.strokeStyle = toi(m[0], 0.75);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-9, -7.5);
        g.quadraticCurveTo(0, -11.5, 9, -8.5);
        g.stroke();
      }
    }
    g.restore();
    g.fillStyle = mo("#ff6f7d", 0.38);
    g.beginPath();
    g.ellipse(-3, -5, 5.5, 3, 0, 0, 7);
    g.fill();
    // sừng phía trước
    if (re >= 1) sung(0, -32, 0.35, 22 + d * 9, false);
    if (re >= 3) sung(9, -26, 0.95, 18 + d * 6, false);
    if (re >= 4) sung(-33, -18, -0.5, 13 + d * 4, false);
    if (L.dang === "ran" && d) {
      g.strokeStyle = m[3];
      g.lineWidth = 2.2;
      for (const k of [0, 1]) {
        g.beginPath();
        g.moveTo(-36, -7);
        g.bezierCurveTo(-52, -2 + k * 8, -46, 16 + k * 6, -58 + k * 14, 26 + S(p * 6.28 + k) * 4);
        g.stroke();
      }
    }
    DRMac.ve(g, mac, 0);
  }
  function chan(g, x, y, h, r, m, xa, lui = 0) {
    const c = xa ? toi(m[0], 0.3) : m[0],
      o = ong([
        [x, y, r],
        [x + 5 + lui, y + h * 0.5, r * 0.68],
        [x - 1, y + h - 5, r * 0.6],
      ]);
    toOng(g, o, c, 7);
    to(g, tron2(x - 5, y + h - 3, r * 0.95, 6), c, { net: 2.1 });
    for (const i of [0, 1, 2])
      to(
        g,
        (k) => {
          const a = x - 5 - r * 0.8 + i * r * 0.55;
          k.moveTo(a - 2.8, y + h - 3);
          k.lineTo(a - 3.6, y + h + 3.5);
          k.lineTo(a + 3, y + h);
          k.closePath();
        },
        "#fff6e0",
        { net: 1.2 },
      );
  }
  function duoi(g, L, m, ds, d) {
    const o = ong(ds),
      a = ds.at(-2),
      b = ds.at(-1),
      n = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
    if (L.duoi === "quat") {
      // đuôi công: chùm lông dài có mắt
      const so = d ? 5 + d * 2 : 3,
        dai = 52 + d * 24;
      for (let i = 0; i < so; i++) {
        const k = i - (so - 1) / 2;
        g.save();
        g.translate(b[0], b[1]);
        g.rotate(n + 0.55 + (k / so) * 1.9);
        const l = dai * (1 - Math.abs(k) / so / 1.6);
        to(
          g,
          (h) => {
            h.moveTo(-3, 0);
            h.quadraticCurveTo(-13, -l * 0.7, 0, -l);
            h.quadraticCurveTo(13, -l * 0.7, 3, 0);
            h.closePath();
          },
          i & 1 ? m[2] : tron(m[2], m[3], 0.3),
          {
            net: 1.8,
            trong: (h) => {
              h.strokeStyle = mo(sang(m[2], 0.6), 0.8);
              h.lineWidth = 1.5;
              h.beginPath();
              h.moveTo(0, 0);
              h.lineTo(0, -l);
              h.stroke();
              for (const [r, c] of [
                [9, m[3]],
                [5.5, m[0]],
                [2.6, "#fff"],
              ]) {
                h.fillStyle = c;
                h.beginPath();
                h.arc(0, -l * 0.76, r, 0, 7);
                h.fill();
              }
            },
          },
        );
        g.restore();
      }
    } else {
      const h = { bua: 30, gai: 24 }[L.duoi] || 28;
      if (["la", "long", "vay", "hoa", "lua"].includes(L.duoi) && d)
        for (const k of [-0.75, 0.75]) dat(g, L.duoi, b[0], b[1], n + k, h * 0.72, m);
      dat(g, L.duoi, b[0], b[1], n, h * (0.7 + d * 0.22), m);
    }
    toOng(g, o, m[0]);
    return o;
  }

  // ---------- Năm dáng người ----------
  const DANG = {
    bon(g, L, m, d, p, chop) {
      const n = S(p * 6.28),
        con = d === 0,
        tay = [58, 84, 112][d],
        yT = -56 + n * 1.2;
      const du = duoi(
        g,
        L,
        m,
        [
          [34, yT + 6, 17],
          [66, -34, 12],
          [94, -40 + n * 3, 8],
          [106, -66 + n * 5, 4.5],
          [98, -88 + n * 6, 2.4],
        ].slice(0, con ? 4 : 5),
        d,
      );
      hang(g, du, "trai", L.lung, 11 + d * 3, m, 4 + d);
      g.save();
      g.translate(12, yT - 16);
      canh(g, L.canh, m, tay * 0.92, 0.5 + n * 0.8, true);
      g.restore();
      chan(g, -14, -46, 46, 11, m, true);
      chan(g, 34, -48, 48, 13, m, true, 5);
      to(
        g,
        (h) =>
          cong(
            h,
            [
              [-34, yT - 6],
              [-12, yT - 27],
              [22, yT - 25],
              [47, yT - 2],
              [40, yT + 20],
              [4, yT + 27],
              [-28, yT + 18],
            ],
            true,
          ),
        m[0],
        {
          trong: (h) => {
            boong(m[0], -36, yT - 28, 50, yT + 24, 10)(h);
            h.fillStyle = m[1];
            h.beginPath();
            h.ellipse(-6, yT + 27, 38, 13, -0.08, 0, 7);
            h.fill();
            h.strokeStyle = mo(toi(m[1], 0.5), 0.5);
            h.lineWidth = 1.2;
            for (let i = -34; i < 30; i += 9) {
              h.beginPath();
              h.arc(i, yT + 14, 14, 0.3, 1.5);
              h.stroke();
            }
            h.fillStyle = mo(m[3], 0.5);
            for (const [x, y, r] of [
              [6, -12, 5],
              [20, -7, 4],
              [30, 3, 3],
              [-6, -14, 3.4],
            ]) {
              h.beginPath();
              h.ellipse(x, yT + y, r * 1.3, r, 0.3, 0, 7);
              h.fill();
            }
          },
        },
      );
      if (L.lung !== "khong")
        for (let i = 0; i < 4; i++)
          dat(g, L.lung, -8 + i * 14, yT - 25 + i * i * 1.7, 0.1 + i * 0.2, (13 + d * 5) * (1 - Math.abs(i - 1.2) * 0.14), m);
      const cY = con ? -84 : -110 - d * 4,
        cx = con ? -44 : -52,
        co = ong([
          [-20, yT - 4, 18],
          [-36, yT - 24, con ? 14 : 13],
          [cx + 6, cY + n * 2, con ? 14 : 11],
        ]),
        k = [1.42, 1.16, 1.08][d];
      // các đầu phụ nằm sau đầu chính, thở lệch nhịp
      for (const [dx, dy, lech] of [
        [10, -52, 0.3],
        [-22, 42, 0.6],
      ].slice(0, (L.dau || 1) - 1)) {
        const q = S((p + lech) * 6.28) * 2,
          x = con ? 0.7 : 1,
          hx = cx + dx * x,
          hy = cY + dy * x + q,
          o = ong([
            [-12, yT - 6, 15],
            [(hx - 12) / 2 + 4, (hy + yT) / 2, 12],
            [hx + 5, hy, con ? 12 : 10],
          ]);
        toOng(g, o, toi(m[0], 0.16));
        bung(g, o, m[1], "trai", 0.8);
        g.save();
        g.translate(hx + 1, hy);
        g.rotate(q * 0.02);
        g.scale(k * 0.88, k * 0.88);
        dau(g, L, m, d, (p + lech) % 1, chop);
        g.restore();
      }
      hang(g, co, "phai", L.lung, 12 + d * 4, m, con ? 2 : 4, { tu: 0.12, den: 0.8, nga: 0.3 });
      toOng(g, co, m[0]);
      bung(g, co, m[1], "trai", 0.85);
      omOng(g, co, 1, 0.42);
      yen(g, 10, yT - 21, 22 + d * 3, 0.08);
      chan(g, -26, -46, 46, 12.5, m, false);
      chan(g, 26, -48, 48, 15, m, false, 6);
      g.save();
      g.translate(-2, yT - 14);
      canh(g, L.canh, m, tay, n, false);
      g.restore();
      g.save();
      g.translate(cx + 2, cY + n * 2 + (con ? 2 : 0));
      g.rotate(n * 0.03);
      g.scale(k, k);
      dau(g, L, m, d, p, chop);
      g.restore();
    },
    ran(g, L, m, d, p, chop) {
      const n = S(p * 6.28),
        c = C(p * 6.28),
        con = d === 0,
        H = [84, 128, 146][d];
      const ds = [
        [-30, -H + 8 + n * 2, 12],
        [-6, -H + 14, 14],
        [6, -H * 0.62, 17],
        [-14, -34, 18],
        [16, -13, 15],
        [58, -18, 11.5],
        [80, -46 + c * 3, 8],
        [66, -72 + c * 5, 5],
        [80, -96 + c * 6, 2.5],
      ];
      const o = duoi(g, L, m, con ? ds.slice(0, 8) : ds, d);
      hang(g, o, "phai", L.lung, 14 + d * 4, m, 8 + d * 2, { tu: 0.1, den: 0.94, nga: 0.3 });
      toOng(g, o, m[0]);
      bung(g, o, m[1], "trai", 0.72);
      omOng(g, o, 1, con ? 0.17 : 0.15);
      yen(g, con ? 4 : 10, -H * 0.42, 18 + d * 3, 1.2);
      if (L.canh !== "khong") {
        g.save();
        g.translate(8, -H * 0.72);
        canh(g, L.canh, m, 50 + d * 26, n, false);
        g.restore();
      }
      const tay = (x, y, xa) => {
        const a = ong([
          [x, y, 8],
          [x - 15, y + 11, 5.5],
          [x - 25, y + 3 + n * 2, 5],
        ]);
        toOng(g, a, xa ? toi(m[0], 0.3) : m[0], 6);
        for (const i of [-1, 0, 1]) dat(g, "gai", x - 28, y + 3 + n * 2 + i * 3, -1.7 + i * 0.4, 9, m);
      };
      tay(0, -H * 0.62, false);
      tay(-14, -38, false);
      g.save();
      g.translate(-26, -H + 14 + n * 2);
      g.rotate(n * 0.04);
      const k = [1.42, 1.2, 1.14][d];
      g.scale(k, k);
      dau(g, L, m, d, p, chop);
      g.restore();
    },
    chim(g, L, m, d, p, chop) {
      const n = S(p * 6.28),
        con = d === 0,
        tay = [54, 88, 118][d],
        y = -54 + n * 1.5;
      const du = duoi(
        g,
        L,
        m,
        [
          [26, y + 6, 15],
          [48, y + 8, 9],
          [64, y + n * 3, 5],
        ],
        d,
      );
      void du;
      g.save();
      g.translate(8, y - 12);
      canh(g, L.canh, m, tay * 0.9, -n * 0.9, true);
      g.restore();
      for (const [x, xa] of [
        [12, 1],
        [-4, 0],
      ]) {
        const c = xa ? toi(m[3], 0.3) : m[3],
          o = ong([
            [x, y + 14, 8],
            [x + 5, y + 32, 4],
            [x, -6, 3.4],
          ]);
        to(g, o.ve, c, { net: 2 });
        for (const i of [-1, 0, 1]) {
          const q = ong([
            [x, -5, 3],
            [x - 8 + i * 6, -2 + Math.abs(i), 2.4],
            [x - 13 + i * 11, 1, 0.8],
          ]);
          to(g, q.ve, c, { net: 1.6 });
        }
      }
      to(
        g,
        (h) =>
          cong(
            h,
            [
              [-30, y - 10],
              [-8, y - 26],
              [24, y - 14],
              [36, y + 6],
              [8, y + 24],
              [-22, y + 16],
            ],
            true,
          ),
        m[0],
        {
          trong: (h) => {
            boong(m[0], -34, y - 28, 38, y + 22, 9)(h);
            h.fillStyle = m[1];
            h.beginPath();
            h.ellipse(-20, y + 10, 20, 17, 0.5, 0, 7);
            h.fill();
            vay(h, -40, y - 6, 4, y + 26, mo(toi(m[1], 0.4), 0.6), 9);
          },
        },
      );
      const cY = con ? -86 : -116 - d * 4,
        cx = con ? -38 : -40,
        co = ong([
          [-16, y - 4, 17],
          [-34, y - 26, 12],
          [cx + 4, cY + n * 2, con ? 13 : 10],
        ]);
      hang(g, co, "phai", L.lung, 13 + d * 4, m, con ? 2 : 4, { tu: 0.15, den: 0.85, nga: 0.4 });
      toOng(g, co, m[0]);
      bung(g, co, m[1], "trai", 0.9);
      omOng(g, co, 1, 0.5);
      yen(g, 8, y - 19, 20 + d * 3, 0.3);
      g.save();
      g.translate(0, y - 12);
      canh(g, L.canh, m, tay, n, false);
      g.restore();
      g.save();
      g.translate(cx + 2, cY + n * 2 + 2);
      g.rotate(n * 0.04);
      const k = [1.4, 1.12, 1.05][d];
      g.scale(k, k);
      if (d)
        for (const i of [0, 1, 2]) {
          g.strokeStyle = m[3];
          g.lineWidth = 2.6;
          g.beginPath();
          g.moveTo(2, -30);
          const x = 16 + i * 14,
            yy = -62 + i * 13 + n * 2;
          g.quadraticCurveTo(4 + i * 6, -56 + i * 6, x, yy);
          g.stroke();
          to(g, tron2(x, yy, 6, 5), i & 1 ? m[2] : m[3], { net: 1.6 });
        }
      dau(g, L, m, d, p, chop);
      g.restore();
    },
    rua(g, L, m, d, p, chop) {
      const n = S(p * 6.28),
        con = d === 0,
        y = -40 + n;
      duoi(
        g,
        L,
        m,
        [
          [42, y + 8, 15],
          [72, y + 4, 10],
          [92, y - 14 + n * 3, 7],
        ],
        d,
      );
      chan(g, -18, -32, 32, 13, m, true);
      chan(g, 32, -32, 32, 14, m, true, 4);
      if (L.canh !== "khong") {
        g.save();
        g.translate(16, y - 24);
        canh(g, L.canh, m, 50 + d * 24, n * 0.7, true);
        g.restore();
      }
      to(
        g,
        (h) =>
          cong(
            h,
            [
              [-40, y - 4],
              [-14, y - 18],
              [34, y - 16],
              [54, y + 4],
              [32, y + 20],
              [-24, y + 20],
            ],
            true,
          ),
        m[0],
        {
          trong: (h) => {
            boong(m[0], -42, y - 18, 54, y + 18, 10)(h);
            h.fillStyle = m[1];
            h.beginPath();
            h.ellipse(-2, y + 21, 44, 9, 0, 0, 7);
            h.fill();
          },
        },
      );
      const cy = con ? -62 : -70 - d * 3,
        co = ong([
          [-26, y - 2, 17],
          [-44, y - 14, 14],
          [-56, cy + n, 13],
        ]);
      toOng(g, co, m[0]);
      bung(g, co, m[1], "trai", 0.85);
      omOng(g, co, 1, 0.6);
      // mai: vòm có ô
      const R = 40 + d * 7,
        mai = toi(m[2], 0.12);
      to(
        g,
        (h) => {
          h.moveTo(6 - R - 5, y - 4);
          h.bezierCurveTo(6 - R, y - R * 1.28, 6 + R, y - R * 1.28, 6 + R + 7, y - 2);
          h.quadraticCurveTo(6, y + 13, 6 - R - 5, y - 4);
          h.closePath();
        },
        mai,
        {
          net: 2.6,
          trong: (h) => {
            h.fillStyle = quang(h, -8, y - R * 0.9, R * 1.6, mo(sang(mai, 0.55), 0.9), mo(mai, 0), mo(toi(mai, 0.6), 0.7));
            h.fillRect(-60, y - R * 1.4, 140, R * 2);
            h.strokeStyle = mo(toi(mai, 0.65), 0.75);
            h.lineWidth = 2.4;
            for (let i = -2; i <= 2; i++) {
              h.beginPath();
              h.moveTo(6 + i * R * 0.5, y + 14);
              h.lineTo(6 + i * R * 0.36, y - R * 0.42);
              h.lineTo(6 + (i + 0.5) * R * 0.3, y - R * 0.72);
              h.lineTo(6 + (i + 1) * R * 0.36, y - R * 0.42);
              h.stroke();
              h.fillStyle = mo(m[3], 0.55);
              h.beginPath();
              h.arc(6 + (i + 0.5) * R * 0.42, y - R * 0.24, 4.4, 0, 7);
              h.fill();
            }
          },
        },
      );
      to(
        g,
        (h) => {
          h.moveTo(6 - R - 9, y - 7);
          h.quadraticCurveTo(6, y + 11, 6 + R + 11, y - 5);
          h.lineTo(6 + R + 9, y + 3);
          h.quadraticCurveTo(6, y + 20, 6 - R - 7, y + 1);
          h.closePath();
        },
        sang(m[2], 0.25),
        { net: 2 },
      );
      const so = 5 + d;
      for (let i = 0; i < so; i++) {
        const a = -2.62 + (i / (so - 1)) * 2.1;
        dat(g, L.lung, 6 + C(a) * R * 0.92, y - 4 + S(a) * R * 0.92, a + 1.57, (17 + d * 6) * (1 - Math.abs(i / (so - 1) - 0.5) * 0.5), m);
      }
      yen(g, 8, y - R * 0.92, 22 + d * 3);
      chan(g, -28, -32, 32, 14.5, m, false);
      chan(g, 28, -32, 32, 16, m, false, 4);
      g.save();
      g.translate(-54, cy + n + 4);
      g.rotate(n * 0.03);
      const k = [1.38, 1.16, 1.1][d];
      g.scale(k, k);
      dau(g, L, m, d, p, chop);
      g.restore();
    },
    // mình cá: bay là là cách đất một quãng, đuôi quạt lớn
    ca(g, L, m, d, p, chop) {
      const n = S(p * 6.28),
        c = C(p * 6.28),
        con = d === 0,
        q = [0.86, 1, 1.08][d],
        y = -74 - d * 6 + n * 4,
        o = duoi(
          g,
          L,
          m,
          [
            [-40 * q, y - 14, 16 * q],
            [-14, y - 6, 24 * q],
            [18, y + 4, 23 * q],
            [50 * q, y + 4 + c * 2, 14 * q],
            [76 * q, y - 14 + c * 5, 7],
          ],
          d,
        ),
        [ex, ey] = o.m.at(-1);
      for (const [a, h] of [
        [0.3, 44],
        [1.05, 34],
        [1.85, 44],
      ])
        dat(g, "vay", ex - 5, ey + 3, a + c * 0.12, h * q * (d ? 1.1 : 0.9), m);
      if (L.canh !== "khong") {
        g.save();
        g.translate(4, y - 16);
        canh(g, L.canh, m, 48 + d * 24, n, true);
        g.restore();
      }
      hang(g, o, "phai", L.lung, 17 + d * 5, m, 6 + d, { tu: 0.14, den: 0.78, nga: 0.3 });
      toOng(g, o, m[0], 11);
      bung(g, o, m[1], "trai", 0.62);
      omOng(g, o, 1, 0.12);
      yen(g, 8, y - 22 * q, 20 + d * 3, 0.15);
      for (const [x, h] of [
        [-16, 36],
        [26, 26],
      ])
        dat(g, "vay", x, y + 12, 2.2 + n * 0.22, h * q, m);
      g.save();
      g.translate(-44 * q, y - 12);
      g.rotate(n * 0.04);
      const k = [1.42, 1.22, 1.16][d];
      g.scale(k, k);
      dau(g, { ...L, dang: con ? "ca" : "ran" }, m, d, p, chop); // lớn thì mọc râu
      g.restore();
    },
  };
  const CO_LON = [0.74, 0.96, 1.12];
  // Vẽ một khung hình vào ngữ cảnh g, chân ở (0, 0).
  function veKhung(g, loai, doan, p, chop, doMac) {
    const L = D.LOAI[loai];
    mac = doMac;
    g.save();
    g.scale(CO_LON[doan], CO_LON[doan]);
    if (L.dang === "bon") {
      g.translate(6, 0);
    }
    if (L.toc === "sang" || L.toc === "toi" || L.bac >= 4) {
      g.fillStyle = quang(g, 0, -70, 120, mo(L.m[3], 0.36), mo(L.m[3], 0));
      g.fillRect(-140, -200, 280, 220);
    }
    DANG[L.dang](g, L, L.m, doan, p, chop);
    g.restore();
  }
  // ---------- Dải khung hình cất sẵn ----------
  const kho = new Map();
  const TI = Math.min(1.25, devicePixelRatio || 1);
  // Món nào, sáng mức nào: hai con trông giống hệt thì dùng chung hình.
  const maMac = (mac) => (mac || []).map(([k, cap]) => (k ? k + (cap >= 10 ? 2 : cap >= 5 ? 1 : 0) : "")).join();
  function dai(loai, doan, mac) {
    const k = loai + doan + maMac(mac);
    let x = kho.get(k);
    if (!x) {
      kho.set(k, (x = { o: [] }));
      if (kho.size > 40) kho.delete(kho.keys().next().value);
    }
    return x;
  }
  function lay(loai, doan, i, mac) {
    const x = dai(loai, doan, mac);
    if (!x.o[i]) {
      const q = CO[doan],
        c = khung(q * TI, q * TI),
        g = c.getContext("2d");
      g.scale(TI, TI);
      g.translate(q * 0.45, q - 30);
      veKhung(g, loai, doan, (i % KHUNG) / KHUNG, i >= KHUNG, mac);
      x.o[i] = c;
    }
    return x.o[i];
  }
  // Dán rồng lên màn. t: giây; k: phóng; phai: quay mặt sang phải.
  function dan(g, loai, doan, x, y, k, t, phai, { lop = 1, nghieng = 0, mac = null } = {}) {
    const i = Math.floor((((t * 0.62) % 1) + 1) * KHUNG) % KHUNG,
      chop = t % 4.3 < 0.13;
    g.save();
    g.translate(x, y);
    if (nghieng) g.rotate(nghieng);
    g.scale(phai ? -k : k, k);
    if (lop !== 1) g.globalAlpha *= lop;
    const q = CO[doan];
    g.drawImage(lay(loai, doan, chop ? KHUNG : i, mac), -q * 0.45, 30 - q, q, q);
    g.restore();
  }
  // Ảnh đứng yên cho bảng và nút, cắt sát rồng.
  const anhKho = new Map();
  function anh(loai, doan = 1, mac = null) {
    const k = loai + doan + maMac(mac);
    if (!anhKho.has(k)) {
      const c = khung(200, 200),
        g = c.getContext("2d");
      const co = [1.02, 0.78, 0.62][doan];
      g.translate(90, 186);
      g.scale(co, co);
      veKhung(g, loai, doan, 0.1, false, mac);
      anhKho.set(k, c.toDataURL());
    }
    return anhKho.get(k);
  }
  // Trứng: màu và hoa văn theo loài. nut: số vết nứt.
  function trung(g, loai, x, y, k, { nut = 0, lac = 0 } = {}) {
    const m = D.LOAI[loai].m;
    g.save();
    g.translate(x, y);
    g.rotate(lac);
    g.scale(k, k);
    to(
      g,
      (h) => {
        h.moveTo(0, -78);
        h.bezierCurveTo(34, -78, 38, 0, 0, 0);
        h.bezierCurveTo(-38, 0, -34, -78, 0, -78);
      },
      m[0],
      {
        net: 3,
        trong: (h) => {
          h.fillStyle = quang(h, -8, -52, 60, sang(m[0], 0.6), m[0], toi(m[0], 0.4));
          h.fillRect(-40, -80, 80, 82);
          h.fillStyle = m[1];
          for (const [a, b, r] of [
            [-16, -24, 8],
            [12, -46, 7],
            [16, -16, 6],
            [-8, -62, 5],
            [-2, -34, 4],
          ]) {
            h.beginPath();
            h.ellipse(a, b, r, r * 1.15, 0.3, 0, 7);
            h.fill();
          }
          h.strokeStyle = m[3];
          h.lineWidth = 4;
          h.beginPath();
          for (let i = -36; i <= 36; i += 9) h.lineTo(i, -8 - ((i / 9) & 1 ? 7 : 0));
          h.stroke();
          h.fillStyle = "rgb(255 255 255 / .6)";
          h.beginPath();
          h.ellipse(-12, -56, 5, 11, 0.4, 0, 7);
          h.fill();
          h.strokeStyle = toi(m[0], 0.8);
          h.lineWidth = 2.6;
          for (let i = 0; i < nut; i++) {
            const a = [-10, 8, -2, 16][i % 4],
              b = [-60, -50, -34, -30][i % 4];
            h.beginPath();
            h.moveTo(a - 12, b);
            h.lineTo(a - 5, b + 7);
            h.lineTo(a + 1, b - 4);
            h.lineTo(a + 8, b + 8);
            h.lineTo(a + 14, b + 1);
            h.stroke();
          }
        },
      },
    );
    g.restore();
  }
  const anhTrung = (loai, nut = 0) => {
    const k = "t" + loai + nut;
    if (!anhKho.has(k)) {
      const c = khung(120, 140);
      trung(c.getContext("2d"), loai, 60, 132, 1.55, { nut });
      anhKho.set(k, c.toDataURL());
    }
    return anhKho.get(k);
  };
  return { dan, anh, trung, anhTrung, veKhung, MANH };
})();
