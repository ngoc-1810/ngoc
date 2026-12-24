// Di Tích Rồng: vẽ mũ trụ, giáp cổ, yên giáp. Toạ độ theo chỗ mặc: mũ ở gốc đầu rồng, giáp cổ xoay theo cổ, yên ở đỉnh lưng.
window.DRMac = (() => {
  const { to, tron2, sang, toi, mo, khung } = DRNet,
    B = DRD.BO;
  const da = (g, x, y, r, m) => {
    to(g, tron2(x, y, r + 2, r + 2), sang(m[1], 0.1), { net: 1.6 });
    to(g, tron2(x, y, r), m[2], {
      net: 1.2,
      trong: (h) => {
        h.fillStyle = "rgb(255 255 255 / .75)";
        h.beginPath();
        h.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, 7);
        h.fill();
      },
    });
  };
  // Ánh sáng quanh món theo cấp cường hoá: từ +5 và từ +10
  const ruc = (g, m, cap) => {
    if (cap < 5) return;
    g.shadowColor = cap < 10 ? m[2] : sang(m[2], 0.35);
    g.shadowBlur = cap < 10 ? 9 : 18;
  };
  const dinh = (g, k, x, y, n, h, m) => {
    g.save();
    g.translate(x, y);
    g.rotate(n);
    DRRong.MANH[k](g, h, [m[0], m[1], m[0], m[1]]);
    g.restore();
  };
  const VE = [
    // Mũ: ôm từ trán ra sau gáy, che má, có chóp
    (g, k, cap) => {
      const { m, dinh: d } = B[k];
      ruc(g, m, cap);
      dinh(g, d, 8, -40, 0.55, 25, d === "lua" ? [m[0], m[1], m[1], ""] : m);
      if (k === "da" || k === "sam") dinh(g, d, -4, -42, -0.15, 20, m);
      if (k === "vang" || k === "bang") dinh(g, d, -3, -41, -0.1, 30, m);
      to(
        g,
        (h) => {
          h.moveTo(-21, -27);
          h.bezierCurveTo(-17, -45, 12, -50, 21, -29);
          h.bezierCurveTo(26, -17, 20, -4, 12, 1);
          h.quadraticCurveTo(9, -8, 7, -14);
          h.bezierCurveTo(4, -28, -8, -31, -21, -27);
          h.closePath();
        },
        m[0],
        {
          net: 2.2,
          trong: (h) => {
            h.fillStyle = mo(sang(m[0], 0.6), 0.6);
            h.beginPath();
            h.ellipse(-2, -41, 13, 5, 0.1, 0, 7);
            h.fill();
            h.fillStyle = mo(toi(m[0], 0.6), 0.35);
            h.fillRect(12, -40, 20, 50);
          },
        },
      );
      g.shadowBlur = 0;
      g.strokeStyle = m[1];
      g.lineWidth = 3.4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-20, -28);
      g.bezierCurveTo(-8, -32, 5, -28, 8, -14);
      g.quadraticCurveTo(10, -8, 12, 0);
      g.stroke();
      da(g, -6, -33, 4.4, m);
    },
    // Giáp cổ: vòng ôm cổ, r là nửa bề dày cổ; trục y đi dọc theo cổ
    (g, k, cap, r) => {
      const { m } = B[k],
        a = r + 4;
      ruc(g, m, cap);
      for (const y of [7, -4])
        to(
          g,
          (h) => {
            h.moveTo(-a, y - 6);
            h.quadraticCurveTo(0, y + 3, a, y - 6);
            h.lineTo(a, y + 5);
            h.quadraticCurveTo(0, y + 15, -a, y + 5);
            h.closePath();
          },
          y > 0 ? toi(m[0], 0.18) : m[0],
          {
            net: 2,
            trong: (h) => {
              h.fillStyle = mo(sang(m[0], 0.6), 0.5);
              h.fillRect(-a * 0.55, y - 10, a * 0.4, 26);
              h.strokeStyle = m[1];
              h.lineWidth = 3;
              h.beginPath();
              h.moveTo(-a, y + 4);
              h.quadraticCurveTo(0, y + 14, a, y + 4);
              h.stroke();
            },
          },
        );
      g.shadowBlur = 0;
      da(g, -a * 0.25, 4, 5.4, m);
    },
    // Yên: tấm phủ rủ hai bên sườn, ghế ngồi, cờ nhỏ
    (g, k, cap, b) => {
      const { m } = B[k];
      ruc(g, m, cap);
      g.strokeStyle = "#5a3a1c";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(b * 0.55, -4);
      g.lineTo(b * 0.75, -46);
      g.stroke();
      to(
        g,
        (h) => {
          h.moveTo(b * 0.75, -47);
          h.quadraticCurveTo(b * 0.75 + 14, -52, b * 0.75 + 27, -42);
          h.lineTo(b * 0.75 + 17, -37);
          h.lineTo(b * 0.75 + 25, -29);
          h.quadraticCurveTo(b * 0.75 + 12, -34, b * 0.75, -28);
          h.closePath();
        },
        m[0],
        { net: 1.9 },
      );
      to(
        g,
        (h) => {
          h.moveTo(-b, -1);
          h.quadraticCurveTo(0, -9, b, 1);
          h.lineTo(b * 0.92, 30);
          h.lineTo(b * 0.45, 24);
          h.lineTo(0, 35);
          h.lineTo(-b * 0.45, 24);
          h.lineTo(-b * 0.92, 28);
          h.closePath();
        },
        m[0],
        {
          net: 2.2,
          trong: (h) => {
            h.fillStyle = mo(sang(m[0], 0.55), 0.45);
            h.fillRect(-b, -10, b * 2, 12);
            h.strokeStyle = m[1];
            h.lineWidth = 4;
            h.beginPath();
            h.moveTo(-b * 0.92, 25);
            h.lineTo(-b * 0.45, 21);
            h.lineTo(0, 31);
            h.lineTo(b * 0.45, 21);
            h.lineTo(b * 0.92, 27);
            h.stroke();
          },
        },
      );
      to(
        g,
        (h) => {
          h.moveTo(-b * 0.72, -3);
          h.quadraticCurveTo(-b * 0.8, -20, -b * 0.42, -15);
          h.quadraticCurveTo(0, -7, b * 0.4, -16);
          h.quadraticCurveTo(b * 0.8, -24, b * 0.72, -2);
          h.quadraticCurveTo(0, 5, -b * 0.72, -3);
          h.closePath();
        },
        toi(m[1], 0.12),
        { net: 2.2 },
      );
      g.shadowBlur = 0;
      da(g, 0, 13, 5.6, m);
    },
  ];
  // Vẽ món ở chỗ i nếu có mặc. mac: [[bộ, cấp], …]
  const ve = (g, mac, i, ...them) => {
    const x = mac?.[i];
    if (!x?.[0]) return;
    g.save();
    if (x[1] >= 5) VE[i](g, ...x, ...them); // lượt đầu lấy quầng sáng, lượt sau đè lên cho màu món không bị nhuộm
    g.shadowBlur = 0;
    VE[i](g, x[0], 0, ...them);
    g.restore();
  };
  const kho = {};
  function anh(i, k, cap = 0) {
    const ma = i + k + cap;
    if (!kho[ma]) {
      const c = khung(128, 128),
        g = c.getContext("2d");
      g.translate(
        ...[
          [60, 106],
          [64, 58],
          [56, 78],
        ][i],
      );
      g.scale(
        ...[
          [1.42, 1.42],
          [1.9, 1.9],
          [1.5, 1.5],
        ][i],
      );
      VE[i](g, k, cap, [0, 20, 26][i]);
      kho[ma] = c.toDataURL();
    }
    return kho[ma];
  }
  return { ve, anh };
})();
