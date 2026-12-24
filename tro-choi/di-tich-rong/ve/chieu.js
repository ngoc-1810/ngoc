// Di Tích Rồng: cảnh tuyệt chiêu của bảy tộc và luồng hơi thở của hàng sau.
// s: { t: giây từ lúc tung, k: tỉ lệ, a: [x, y, cao], dich: [[x, y, cao]…], ta: [[x, y, cao]…], w, h }. Đòn trúng ở giây TRUNG, cảnh tan ở giây DAI.
window.DRChieu = (() => {
  const { mo, quang, to, sang } = DRNet,
    M = DRRong.MANH,
    TRUNG = 0.45,
    DAI = 1.5,
    S = Math.sin,
    kep = (x) => Math.max(0, Math.min(1, x)),
    ra = (x) => 1 - (1 - kep(x)) ** 3,
    ngau = (n) => (((S(n * 127.1) * 43758.5453) % 1) + 1) % 1; // số cố định theo n, để cảnh không nhảy lung tung mỗi khung
  const cho = (g, x, y, f, xoay = 0) => {
    g.save();
    g.translate(x, y);
    if (xoay) g.rotate(xoay);
    f();
    g.restore();
  };
  const chop = (g, x, y, r, mau, p) => {
    if (p <= 0) return;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha *= p;
    g.fillStyle = quang(g, x, y, r, "rgb(255 255 245 / .95)", mo(mau, 0.55), mo(mau, 0));
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  };
  const net = (g, mau, w, ve) => {
    g.strokeStyle = mau;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    ve();
    g.stroke();
  };
  // Tia sét gãy khúc từ a tới b
  function set(g, x0, y0, x1, y1, k, hat) {
    const n = 9,
      ds = Array.from({ length: n + 1 }, (_, i) => {
        const f = i / n,
          l = i && i < n ? (ngau(hat + i * 3.7) - 0.5) * 70 * k : 0;
        return [x0 + (x1 - x0) * f + l, y0 + (y1 - y0) * f + l * 0.25];
      });
    for (const [w, m] of [
      [26, "rgb(255 214 60 / .25)"],
      [12, "#ffd93a"],
      [5, "#fffef0"],
    ])
      net(g, m, w * k, () => ds.forEach((p) => g.lineTo(...p)));
  }
  const giua = (ds) => [ds.reduce((s, p) => s + p[0], 0) / ds.length, ds.reduce((s, p) => s + p[1], 0) / ds.length];

  const CHIEU = {
    // Biển Lửa: sóng lửa quét từ mình sang địch, cột lửa dựng dưới chân từng con
    lua(g, { t, k, a, dich }) {
      const [mx] = giua(dich),
        toi_ = ra(t / TRUNG),
        x1 = a[0] + (mx + Math.sign(mx - a[0]) * 260 * k - a[0]) * toi_,
        tan = kep((DAI - t) * 2.2);
      g.globalAlpha = tan;
      const ys = dich.map((p) => p[1]),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      for (let i = 0; i < 26; i++) {
        const f = i / 25,
          x = a[0] + (x1 - a[0]) * f + S(i * 5 + t * 9) * 12 * k,
          y = y0 + (y1 - y0 + 24 * k) * ngau(i + 2) + 6 * k;
        cho(
          g,
          x,
          y,
          () => M.lua(g, (34 + 60 * ngau(i) * f + 16 * S(t * 17 + i)) * k * kep(f * 2 + 0.3), ["", "", "#f2411a", "#ffb52e"]),
          S(t * 8 + i) * 0.15,
        );
      }
      const p = ra((t - 0.32) / 0.3);
      if (p > 0)
        for (const [x, y, cao] of dich) {
          chop(g, x, y - cao * 0.4, 170 * k, "#ff6a1f", p * 0.8);
          for (const [dx, h] of [
            [0, 1.05],
            [-46, 0.72],
            [44, 0.8],
            [-16, 0.55],
            [20, 0.48],
          ])
            cho(
              g,
              x + dx * k,
              y + 10 * k,
              () => {
                g.scale(0.72, 1);
                M.lua(g, Math.min(cao, 175 * k) * h * p * (0.88 + 0.14 * S(t * 21 + dx)), [
                  "",
                  "",
                  dx % 4 ? "#ff7a1f" : "#f2411a",
                  "#ffd23d",
                ]);
              },
              S(t * 13 + dx) * 0.07,
            );
        }
    },
    // Bão Tuyết: gió tuyết quét ngang, gai băng đâm lên
    bang(g, { t, k, dich, w, h }) {
      const tan = kep((DAI - t) * 2.5);
      g.globalAlpha = tan * 0.8 * kep(t * 5);
      for (let i = 0; i < 46; i++) {
        const v = 0.7 + ngau(i) * 0.9,
          x = w * (((ngau(i * 2.3) + t * v) % 1.2) - 0.1),
          y = h * ngau(i * 5.1) + S(t * 4 + i) * 14 * k;
        net(g, i % 3 ? "rgb(255 255 255 / .75)" : "#a8e6ff", (1.5 + ngau(i + 9) * 3) * k, () => {
          g.moveTo(x, y);
          g.lineTo(x - 60 * v * k, y + 12 * k);
        });
      }
      g.globalAlpha = tan;
      dich.forEach(([x, y, cao], j) => {
        const p = ra((t - 0.3 - j * 0.1) / 0.16);
        if (p <= 0) return;
        chop(g, x, y - cao * 0.3, 150 * k, "#7fd6ff", p * 0.7);
        for (const [dx, q, n] of [
          [-58, 0.55, -0.4],
          [56, 0.6, 0.4],
          [-30, 0.85, -0.18],
          [30, 0.9, 0.2],
          [0, 1.15, 0],
        ])
          cho(g, x + dx * k, y + 10 * k, () => M.tinh(g, cao * 0.95 * q * p, ["", "", "", "#7fd0f7"]), n);
      });
    },
    // Lôi Liên Kích: sét từ trời giáng xuống rồi nhảy sang con kế
    sam(g, { t, k, dich }) {
      const nhip = Math.floor(t * 18);
      dich.forEach(([x, y, cao], i) => {
        const tr = t - 0.28 - i * 0.13;
        if (tr < 0 || tr > 0.75) return;
        const p = kep(1 - tr / 0.75);
        g.globalAlpha = p;
        if (tr < 0.42) {
          set(g, x + (ngau(nhip + i) - 0.5) * 120 * k, -20, x, y - cao * 0.3, k * 1.2, nhip + i * 31);
          if (dich[i + 1]) set(g, x, y - cao * 0.4, dich[i + 1][0], dich[i + 1][1] - dich[i + 1][2] * 0.4, k * 0.7, nhip * 3 + i);
        }
        chop(g, x, y - cao * 0.3, 190 * k * (0.7 + tr), "#ffd93a", p);
        net(g, "#fff3a0", 5 * k * p, () => g.ellipse(x, y, 170 * k * ra(tr / 0.5), 44 * k * ra(tr / 0.5), 0, 0, 7));
      });
    },
    // Địa Chấn: mặt đất nứt chạy tới địch, trụ đá trồi lên
    dat(g, { t, k, a, dich }) {
      const tan = kep((DAI - t) * 2.2);
      dich.forEach(([x, y, cao], i) => {
        const p = kep(t / 0.4),
          n = 12;
        g.globalAlpha = tan;
        for (const [w, m] of [
          [18, "#3a2114"],
          [7, "#ff9a3a"],
        ])
          net(g, m, w * k, () => {
            for (let j = 0; j <= n * p; j++) {
              const f = j / n;
              g.lineTo(a[0] + (x - a[0]) * f, a[1] + (y - a[1]) * f + (j % n ? (ngau(j + i * 9) - 0.5) * 34 * k : 0));
            }
          });
        const q = ra((t - 0.38) / 0.2);
        if (q <= 0) return;
        for (const [dx, hh, n2] of [
          [-52, 0.55, -0.3],
          [50, 0.6, 0.28],
          [0, 0.95, 0.04],
        ])
          cho(
            g,
            x + dx * k,
            y + 12 * k,
            () => {
              const H = cao * hh * q,
                b = 26 * k;
              to(
                g,
                (c) => {
                  c.moveTo(-b, 0);
                  c.lineTo(-b * 0.8, -H * 0.7);
                  c.lineTo(-b * 0.1, -H);
                  c.lineTo(b * 0.7, -H * 0.75);
                  c.lineTo(b, 0);
                  c.closePath();
                },
                "#b07a48",
                {
                  net: 3 * k,
                  trong: (c) => {
                    c.fillStyle = "rgb(60 30 20 / .35)";
                    c.fillRect(b * 0.15, -H, b * 2, H);
                    c.fillStyle = "rgb(255 236 200 / .35)";
                    c.fillRect(-b, -H, b * 0.5, H);
                  },
                },
              );
            },
            n2,
          );
        for (let j = 0; j < 7; j++) {
          const f = t - 0.4,
            vx = (ngau(j + i) - 0.5) * 380 * k,
            yy = y - (280 + 200 * ngau(j * 3)) * k * f + 620 * k * f * f;
          if (yy < y + 10 * k) cho(g, x + vx * f, yy, () => DRDao.da(g, 0, 0, (0.4 + ngau(j)) * k, "#a9743f"), f * 6);
        }
      });
    },
    // Rừng Hồi Sinh: dây leo khổng lồ quấn địch, hoa nở, cánh hoa bay về phe mình
    cay(g, { t, k, dich, ta }) {
      const tan = kep((DAI - t) * 2.2);
      g.globalAlpha = tan;
      for (const [x, y, cao] of dich) {
        const p = ra(t / 0.5);
        chop(g, x, y - cao * 0.4, 160 * k, "#8fe05a", kep((t - 0.35) * 3) * 0.6);
        for (const s of [-1, 1]) {
          const n = 16,
            ds = Array.from({ length: Math.floor(n * p) + 1 }, (_, j) => {
              const f = j / n;
              return [x + s * Math.cos(f * 8) * (74 - 26 * f) * k, y + 12 * k - f * cao * 1.05];
            });
          for (const [w, m] of [
            [19, "#1f4a24"],
            [13, "#4f9a3a"],
            [4, "#a8e06a"],
          ])
            net(g, m, w * k, () => ds.forEach((q) => g.lineTo(...q)));
          ds.forEach((q, j) => j % 4 === 3 && cho(g, ...q, () => M.la(g, 30 * k, ["", "", "#6fc043", ""]), s * (0.6 + j * 0.2)));
        }
        const q = ra((t - 0.42) / 0.3);
        if (q > 0) cho(g, x, y - cao * 0.95, () => M.hoa(g, 74 * k * q, ["#ff7fb0", "", "", "#ffd84d"]), t * 0.8);
      }
      const [dx, dy] = giua(dich),
        f = kep((t - 0.55) / 0.7);
      if (f > 0)
        for (const [x, y, cao] of ta)
          for (let j = 0; j < 6; j++) {
            const p = kep(f * 1.4 - j * 0.07);
            if (p > 0 && p < 1)
              cho(
                g,
                dx + (x - dx) * p,
                dy + (y - dy) * p - cao * 0.4 - S(p * 3.14) * (90 + j * 16) * k,
                () => M.la(g, 20 * k, ["", "", j % 2 ? "#ff9ac0" : "#8fe05a", ""]),
                p * 9 + j,
              );
          }
    },
    // Thánh Quang: cột sáng rọi xuống cả đội, vòng hào quang hạ dần, tia sáng bắn sang địch
    sang(g, { t, k, a, ta, dich }) {
      const p = ra(t / 0.35),
        tan = kep((DAI - t) * 2);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = tan * p;
      for (const [x, y] of ta) {
        const b = 62 * k * p,
          d = g.createLinearGradient(x - b, 0, x + b, 0);
        d.addColorStop(0, "rgb(255 226 130 / 0)");
        d.addColorStop(0.5, "rgb(255 244 200 / .75)");
        d.addColorStop(1, "rgb(255 226 130 / 0)");
        g.fillStyle = d;
        g.fillRect(x - b, 0, b * 2, y + 8 * k);
      }
      g.globalCompositeOperation = "source-over";
      for (const [x, y, cao] of ta) {
        net(g, "#ffe27a", 6 * k, () => g.ellipse(x, y - cao * (1.5 - p * 0.45), 46 * k, 13 * k, 0, 0, 7));
        for (let j = 0; j < 5; j++) {
          const f = (t * 0.9 + j / 5) % 1;
          g.globalAlpha = tan * (1 - f);
          cho(g, x + (ngau(j + x) - 0.5) * 110 * k, y - f * cao * 1.2, () => M.long(g, 20 * k, ["", "", "#fff6d8", ""]), S(t * 3 + j));
        }
      }
      const f = kep((t - 0.3) / 0.15);
      if (f > 0)
        for (const [x, y, cao] of dich) {
          g.globalAlpha = kep((1 - t) * 3);
          const y0 = a[1] - a[2] * 0.7;
          for (const [w, m] of [
            [30, "rgb(255 220 90 / .4)"],
            [12, "#fffbe0"],
          ])
            net(g, m, w * k, () => {
              g.moveTo(a[0], y0);
              g.lineTo(a[0] + (x - a[0]) * f, y0 + (y - cao * 0.45 - y0) * f);
            });
          chop(g, x, y - cao * 0.45, 150 * k, "#ffdf7a", f * kep((1.1 - t) * 2));
        }
    },
    // Nuốt Hồn: hố đen xoáy trên đầu địch, hồn bị hút về, ba vệt vuốt
    toi(g, { t, k, a, dich }) {
      const tan = kep((DAI - t) * 2.4);
      for (const [x, y, cao] of dich) {
        const p = ra(t / 0.4) * tan,
          R = 120 * k * p,
          cy = y - cao * 0.5;
        g.globalAlpha = tan;
        g.fillStyle = quang(
          g,
          x,
          cy,
          Math.max(1, R * 1.5),
          [0, "#0a0214"],
          [0.45, "#1c0736"],
          [0.62, "rgb(150 60 235 / .85)"],
          [1, "rgb(110 40 200 / 0)"],
        );
        g.beginPath();
        g.arc(x, cy, R * 1.5, 0, 7);
        g.fill();
        for (let j = 0; j < 7; j++) {
          const q = j * 0.9 + t * 7;
          net(g, j % 2 ? "#d79bff" : "#7a3ad0", (5 - j * 0.4) * k, () => g.arc(x, cy, R * (0.55 + j * 0.13), q, q + 1.5));
        }
        const v = kep((t - 0.42) / 0.14),
          s = Math.sign(x - a[0]) || 1;
        g.globalAlpha = kep((1.05 - t) * 3);
        if (v > 0)
          for (const d of [-34, 0, 34])
            for (const [w, m] of [
              [17, "#ff2f6a"],
              [7, "#fff0f6"],
            ])
              net(g, m, w * k, () => {
                const x0 = x - s * 80 * k + d * k,
                  y0 = cy - 95 * k;
                g.moveTo(x0, y0);
                g.quadraticCurveTo(x0 + s * 95 * k * v, y0 + 70 * k * v, x0 + s * 110 * k * v, y0 + 195 * k * v);
              });
        g.globalAlpha = tan;
        for (let j = 0; j < 9; j++) {
          const f = kep((t - 0.6 - j * 0.04) / 0.5);
          if (f > 0 && f < 1)
            chop(g, x + (a[0] - x) * f, cy + (a[1] - a[2] * 0.5 - cy) * f + S(f * 6 + j) * 34 * k, 34 * k, "#b066ff", 1 - f * 0.5);
        }
      }
    },
  };
  // Vẽ một chiêu đang diễn; trả về false khi đã xong.
  function ve(g, s) {
    if (s.t >= DAI) return false;
    if (!s.dich.length) return true;
    g.save();
    CHIEU[s.toc](g, s);
    g.restore();
    return true;
  }
  // Hơi thở của hàng sau: một chùm lao từ miệng tới địch. p: 0 tới 1.
  function tho(g, toc, mau, x0, y0, x1, y1, p, k, t) {
    const n = 7;
    for (let i = n; i >= 0; i--) {
      const f = p - i * 0.045;
      if (f < 0) continue;
      const x = x0 + (x1 - x0) * f,
        y = y0 + (y1 - y0) * f - S(f * 3.14) * 40 * k,
        s = (1 - i / (n + 2)) * 34 * k;
      if (!i) chop(g, x, y, 74 * k, sang(mau, 0.1), 1);
      g.save();
      g.globalAlpha = 1 - i / (n + 1);
      cho(g, x, y, () => DRTran.HAT[toc](g, s), t * 9 + i);
      g.restore();
    }
  }
  return { ve, tho, TRUNG, DAI, CHIEU };
})();
