// Di Tích Rồng: vẽ biển, năm hòn đảo và đồ trang trí. Khung vẽ 1600 × 900. Đảo vẽ một lần rồi dán lại.
window.DRDao = (() => {
  const { sang, toi, mo, khung, cong, to, tron2, tron, dai, quang } = DRNet,
    M = DRRong.MANH,
    W = 1600,
    H = 900;
  // Số ngẫu nhiên cố định để đảo lúc nào cũng giống nhau.
  let hat = 1;
  const r = (a = 1, b) => {
    hat = (hat * 16807) % 2147483647;
    const x = hat / 2147483647;
    return b === undefined ? x * a : a + x * (b - a);
  };
  const BO = [
    [250, 470],
    [300, 380],
    [410, 305],
    [560, 262],
    [760, 226],
    [960, 232],
    [1130, 276],
    [1270, 340],
    [1350, 440],
    [1330, 540],
    [1230, 610],
    [1080, 680],
    [900, 716],
    [700, 722],
    [520, 690],
    [370, 620],
    [280, 550],
  ];
  const thap = (d) =>
    BO.map(([x, y]) => [
      x + (x - 800) * d * 0.0004 + (((x * 7 + y * 3) % 17) - 8) * d * 0.012,
      y + Math.max(0, (y - 330) / 400) * d + d * 0.3,
    ]);
  // mat: mặt đất, vach: vách đá, vien: mép, bien: màu biển.
  const KIEU = {
    co: {
      mat: ["#a9d857", "#6fb63d"],
      cat: "#ead79a",
      vach: ["#c9a77a", "#7d5a3f"],
      bien: ["#27a5dc", "#4fd3df", "#b7f3e0"],
      troi: ["#58b7ef", "#dff5ff"],
      nui: "#5f9c8d",
      bot: "#ffffff",
    },
    sanho: {
      mat: ["#8fe3e6", "#48b6cf"],
      cat: "#d4f5ee",
      vach: ["#5c9db5", "#26566f"],
      bien: ["#1d8fd0", "#37c6dd", "#a6f0ea"],
      troi: ["#4aa9ea", "#d5f3ff"],
      nui: "#4f8fa5",
      bot: "#ffffff",
    },
    lua: {
      mat: ["#b06f46", "#7d4630"],
      cat: "#8a5238",
      vach: ["#5a3a44", "#2b1a26"],
      bien: ["#2387b8", "#3fb8cc", "#a6e8dd"],
      troi: ["#e88a5c", "#ffe3b8"],
      nui: "#70586a",
      bot: "#ffb347",
    },
    tuyet: {
      mat: ["#ffffff", "#cfe8f7"],
      cat: "#e6f5ff",
      vach: ["#a5cfe8", "#5487b3"],
      bien: ["#2f86c4", "#69c2e4", "#d9f5ff"],
      troi: ["#7fb6e6", "#f1f9ff"],
      nui: "#9bbcd6",
      bot: "#ffffff",
    },
    may: {
      mat: ["#c7f07f", "#7cc65a"],
      cat: "#fff3bd",
      vach: ["#f4e6ff", "#a993d8"],
      bien: ["#7aa9f0", "#b7d2ff", "#fff0fb"],
      troi: ["#6f8df0", "#ffd9ec"],
      nui: "#b6a7e6",
      bot: "#ffffff",
    },
  };
  const may = (g, x, y, k, m = "#fff", a = 0.92) => {
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = m;
    g.beginPath();
    for (const [i, j, q] of [
      [-46, 4, 24],
      [-20, -12, 32],
      [18, -18, 38],
      [50, -2, 27],
      [76, 8, 17],
      [0, 8, 34],
    ]) {
      g.moveTo(x + i * k + q * k, y + j * k);
      g.arc(x + i * k, y + j * k, q * k, 0, 7);
    }
    g.fill();
    g.restore();
  };
  function buiCo(g, x, y, k, m) {
    g.strokeStyle = m;
    g.lineWidth = 2 * k;
    g.lineCap = "round";
    for (const a of [-7, -3, 1, 5, 8]) {
      g.beginPath();
      g.moveTo(x + a * 0.4 * k, y);
      g.quadraticCurveTo(x + a * 0.6 * k, y - 7 * k, x + a * k, y - (13 - Math.abs(a) * 0.5) * k);
      g.stroke();
    }
  }
  const da = (g, x, y, k, m) =>
    to(
      g,
      (h) =>
        cong(
          h,
          [
            [x - 20 * k, y],
            [x - 16 * k, y - 15 * k],
            [x + 2 * k, y - 23 * k],
            [x + 18 * k, y - 12 * k],
            [x + 22 * k, y],
          ],
          true,
        ),
      m,
      {
        net: 2,
        trong: (h) => {
          h.fillStyle = mo(sang(m, 0.5), 0.8);
          h.beginPath();
          h.ellipse(x - 4 * k, y - 18 * k, 14 * k, 6 * k, -0.2, 0, 7);
          h.fill();
          h.fillStyle = mo(toi(m, 0.4), 0.4);
          h.fillRect(x + 6 * k, y - 26 * k, 30 * k, 40 * k);
        },
      },
    );
  function tan(g, x, y, k, m, n = 9) {
    // tán lá tròn nhiều lớp
    for (const [c, d, q] of [
      [toi(m, 0.35), 5, 1],
      [m, 0, 0.94],
      [sang(m, 0.25), -7, 0.66],
      [sang(m, 0.5), -13, 0.34],
    ]) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        const px = x + Math.cos(a) * 34 * k * q - (d < 0 ? 5 * k : 0),
          py = y + Math.sin(a) * 24 * k * q + d * k;
        g.moveTo(px + 17 * k * q, py);
        g.arc(px, py, 17 * k * q, 0, 7);
      }
      g.ellipse(x, y + d * k, 34 * k * q, 25 * k * q, 0, 0, 7);
      g.fillStyle = c;
      g.fill();
      if (d === 5) {
        g.strokeStyle = toi(m, 0.68);
        g.lineWidth = 3;
        g.stroke();
        g.fill();
      }
    }
    g.fillStyle = mo(toi(m, 0.4), 0.5);
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.arc(x + Math.cos(i * 2.4) * 30 * k * ((i % 5) / 5 + 0.2), y + Math.sin(i * 2.4) * 22 * k * ((i % 5) / 5 + 0.2), 3 * k, 0.3, 2.8);
      g.fill();
    }
  }
  const than = (g, x, y, k, cao, m = "#9a6a3f") =>
    to(
      g,
      (h) => {
        h.moveTo(x - 13 * k, y);
        h.quadraticCurveTo(x - 5 * k, y - cao * 0.4, x - 8 * k, y - cao);
        h.lineTo(x + 8 * k, y - cao);
        h.quadraticCurveTo(x + 6 * k, y - cao * 0.4, x + 17 * k, y);
        h.closePath();
      },
      m,
      {
        trong: (h) => {
          h.strokeStyle = mo(toi(m, 0.5), 0.5);
          h.lineWidth = 2 * k;
          for (const i of [-5, 1, 7]) {
            h.beginPath();
            h.moveTo(x + i * k, y);
            h.lineTo(x + i * 0.7 * k, y - cao);
            h.stroke();
          }
        },
      },
    );
  function thong(g, x, y, k, m, tuyet) {
    than(g, x, y, k * 0.6, 22 * k);
    for (let i = 0; i < 4; i++) {
      const w = (44 - i * 9) * k,
        yy = y - 14 * k - i * 23 * k;
      to(
        g,
        (h) => {
          h.moveTo(x, yy - 38 * k);
          h.quadraticCurveTo(x + w * 0.4, yy - 8 * k, x + w, yy + 3 * k);
          h.quadraticCurveTo(x + w * 0.5, yy + 1 * k, x + w * 0.36, yy + 9 * k);
          h.quadraticCurveTo(x, yy + 2 * k, x - w * 0.36, yy + 9 * k);
          h.quadraticCurveTo(x - w * 0.5, yy + 1 * k, x - w, yy + 3 * k);
          h.quadraticCurveTo(x - w * 0.4, yy - 8 * k, x, yy - 38 * k);
        },
        m,
        {
          net: 2.2,
          trong: (h) => {
            h.fillStyle = tuyet ? "#fff" : mo(sang(m, 0.4), 0.7);
            h.beginPath();
            h.moveTo(x, yy - 38 * k);
            h.lineTo(x - w * 0.8, yy + 2 * k);
            h.lineTo(x - w * 0.2, yy - 8 * k);
            h.closePath();
            h.fill();
          },
        },
      );
    }
  }
  const sanho = (g, x, y, k, m) => {
    const nh = (px, py, a, l, w, n) => {
        const qx = px + Math.cos(a) * l,
          qy = py + Math.sin(a) * l;
        return [
          [px, py, qx, qy, w],
          ...(n ? [nh(qx, qy, a - 0.5, l * 0.72, w * 0.76, n - 1), nh(qx, qy, a + 0.55, l * 0.66, w * 0.72, n - 1)].flat() : []),
        ];
      },
      ds = [...nh(x, y, -1.95, 28 * k, 12 * k, 2), ...nh(x + 6 * k, y, -1.1, 26 * k, 11 * k, 2)];
    g.lineCap = "round";
    for (const [q, c] of [
      [5, toi(m, 0.65)],
      [0, m],
    ])
      for (const [a, b, d, e, w] of ds) {
        g.strokeStyle = c;
        g.lineWidth = w + q;
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(d, e);
        g.stroke();
      }
    g.strokeStyle = mo(sang(m, 0.6), 0.7);
    for (const [a, b, d, e, w] of ds) {
      g.lineWidth = w * 0.25;
      g.beginPath();
      g.moveTo(a - w * 0.2, b);
      g.lineTo(d - w * 0.2, e);
      g.stroke();
    }
  };
  const hoaNho = (g, x, y, k, m) => {
    g.fillStyle = m;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(x + Math.cos(i * 1.257) * 4 * k, y + Math.sin(i * 1.257) * 3.4 * k, 2.8 * k, 0, 7);
      g.fill();
    }
    g.fillStyle = "#ffdf5c";
    g.beginPath();
    g.arc(x, y, 2.2 * k, 0, 7);
    g.fill();
  };

  // ---------- Biển và trời ----------
  function bien(g, k) {
    hat = 77;
    g.fillStyle = dai(g, 0, 0, 0, 210, k.troi[0], k.troi[1]);
    g.fillRect(0, 0, W, 215);
    for (let i = 0; i < 9; i++) may(g, r(W), r(20, 130), r(0.7, 1.7), "#fff", r(0.35, 0.85));
    for (const [y, c, b] of [
      [205, sang(k.nui, 0.4), 62],
      [212, k.nui, 40],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= W; x += 50) g.lineTo(x, y - (x < 430 || x > 1230 ? r(b * 0.4, b * 1.5) : r(0, 7)));
      g.lineTo(W, y);
      g.fill();
    }
    g.fillStyle = dai(g, 0, 200, 0, H, [0, k.bien[0]], [0.35, tron(k.bien[0], k.bien[1], 0.6)], [1, k.bien[1]]);
    g.fillRect(0, 205, W, H);
    g.save();
    g.translate(800, 520);
    g.scale(1, 0.55);
    g.fillStyle = quang(g, 0, 0, 900, [0, k.bien[2]], [0.62, mo(k.bien[2], 0.75)], [1, mo(k.bien[1], 0)]);
    g.fillRect(-900, -560, 1800, 1300);
    g.restore();
    // rạn và rong dưới nước
    for (let i = 0; i < 46; i++) {
      const x = r(W),
        y = r(560, 890);
      if (x > 330 && x < 1270 && y < 740) continue;
      g.save();
      g.globalAlpha = 0.26;
      g.fillStyle = toi(k.bien[0], 0.35);
      g.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = x + r(-34, 34),
          b = y + r(-12, 12),
          c = r(8, 21);
        g.moveTo(a + c, b);
        g.ellipse(a, b, c, c * 0.6, 0, 0, 7);
      }
      g.fill();
      g.restore();
    }
    // vân sáng trên mặt nước
    g.lineCap = "round";
    for (let i = 0; i < 520; i++) {
      const y = 215 + r() ** 1.4 * 680,
        q = (y - 160) / 700,
        x = r(W);
      g.strokeStyle = `rgb(255 255 255 / ${0.08 + r(0.26)})`;
      g.lineWidth = 0.8 + q * 2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 13 * q + 5, y - 7 * q, x + 32 * q + 10, y + r(-3, 3));
      g.stroke();
    }
  }
  // Bóng nước lấp lánh mỗi khung hình, rẻ.
  function song(g, t) {
    for (let i = 0; i < 26; i++) {
      const x = (i * 397) % W,
        y = 240 + ((i * 211) % 640),
        a = Math.sin(t * 1.4 + i * 1.7);
      if (a <= 0 || (x > 290 && x < 1310 && y > 230 && y < 720)) continue;
      g.fillStyle = `rgb(255 255 255 / ${a * 0.8})`;
      g.beginPath();
      g.ellipse(x, y, 13 * a, 1.8, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(x, y, 1.8, 7 * a, 0, 0, 7);
      g.fill();
    }
  }

  function dat(g, id) {
    const k = KIEU[id];
    hat = id.length * 913 + id.charCodeAt(0) * 31;
    if (id === "may")
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * 6.283;
        may(g, 800 + Math.cos(a) * 520, 590 + Math.sin(a) * 175, r(1.5, 2.4), i % 3 ? "#ffffff" : "#ffe3f3", 0.95);
      }
    // bọt sóng quanh chân đảo
    else
      for (const [d, a, w] of [
        [92, 0.35, 26],
        [80, 0.7, 11],
      ]) {
        g.strokeStyle = mo(k.bot, a);
        g.lineWidth = w;
        g.beginPath();
        cong(g, thap(d), true);
        g.stroke();
      }
    // vách đá
    to(
      g,
      (h) => {
        cong(h, thap(66), true);
      },
      k.vach[0],
      {
        net: 4,
        trong: (h) => {
          h.fillStyle = dai(h, 0, 420, 0, 800, k.vach[0], k.vach[1]);
          h.fillRect(0, 0, W, H);
          for (let i = 0; i < 90; i++) {
            const x = 230 + i * 13 + r(-6, 6),
              c = r() < 0.5 ? sang(k.vach[0], 0.25) : toi(k.vach[1], 0.2);
            h.fillStyle = mo(c, 0.55);
            h.beginPath();
            h.moveTo(x, 470);
            h.lineTo(x + r(12, 28), 480);
            h.lineTo(x + r(4, 20), 830);
            h.lineTo(x - r(3, 12), 830);
            h.fill();
          }
          h.strokeStyle = mo(toi(k.vach[1], 0.4), 0.5);
          h.lineWidth = 2.5;
          for (let i = 0; i < 70; i++) {
            const x = r(250, 1350),
              y = r(500, 790);
            h.beginPath();
            h.moveTo(x, y);
            h.lineTo(x + r(-14, 14), y + r(12, 34));
            h.lineTo(x + r(-8, 22), y + r(28, 52));
            h.stroke();
          }
          if (id === "lua")
            for (let i = 0; i < 13; i++) {
              const x = 300 + i * 82 + r(-20, 20);
              h.strokeStyle = "#ff7a1f";
              h.lineWidth = r(5, 12);
              h.beginPath();
              h.moveTo(x, 560);
              h.bezierCurveTo(x + 14, 640, x - 16, 690, x + 5, 830);
              h.stroke();
              h.strokeStyle = "#ffe066";
              h.lineWidth = 3;
              h.stroke();
            }
          if (id === "tuyet")
            for (let i = 0; i < 50; i++) {
              const x = r(260, 1340),
                y = 560 + Math.sin(((x - 260) / 1080) * 3.14) * 160 + r(-20, 20);
              h.fillStyle = "rgb(255 255 255 / .75)";
              h.beginPath();
              h.moveTo(x - 9, y);
              h.lineTo(x + 9, y);
              h.lineTo(x, y + r(24, 62));
              h.fill();
            }
        },
      },
    );
    // mặt đảo
    to(g, (h) => cong(h, BO, true), k.mat[1], {
      net: 4,
      trong: (h) => {
        h.fillStyle = dai(h, 0, 230, 0, 720, k.mat[0], k.mat[1]);
        h.fillRect(0, 0, W, H);
        h.save();
        h.translate(800, 520);
        h.scale(1, 0.42);
        h.fillStyle = quang(h, 0, 0, 420, [0, k.cat], [0.55, mo(k.cat, 0.75)], [1, mo(k.cat, 0)]);
        h.fillRect(-460, -460, 920, 920);
        h.restore();
        for (let i = 0; i < 130; i++) {
          const x = r(250, 1350),
            y = r(230, 720);
          h.fillStyle = mo(i & 1 ? sang(k.mat[0], 0.35) : toi(k.mat[1], 0.25), 0.2);
          h.beginPath();
          h.ellipse(x, y, r(16, 58), r(5, 15), 0, 0, 7);
          h.fill();
        }
        h.strokeStyle = mo(sang(k.mat[0], 0.6), 0.75);
        h.lineWidth = 15;
        h.beginPath();
        cong(h, BO, true);
        h.stroke();
        if (id === "lua")
          for (const ds of [
            [
              [520, 240],
              [560, 330],
              [470, 400],
              [420, 470],
              [300, 520],
            ],
            [
              [1080, 240],
              [1060, 330],
              [1150, 400],
              [1260, 470],
              [1380, 520],
            ],
            [
              [700, 740],
              [720, 660],
              [650, 610],
            ],
          ])
            for (const [w, c] of [
              [34, "#4a2520"],
              [23, "#ff5a1a"],
              [12, "#ffab2e"],
              [4, "#fff0a0"],
            ]) {
              h.strokeStyle = c;
              h.lineWidth = w;
              h.lineCap = "round";
              h.beginPath();
              cong(h, ds);
              h.stroke();
            }
        if (id === "sanho")
          for (let i = 0; i < 30; i++) {
            const x = r(280, 1330),
              y = r(260, 700);
            h.strokeStyle = "rgb(255 255 255 / .4)";
            h.lineWidth = 2;
            h.beginPath();
            h.ellipse(x, y, r(20, 60), r(6, 15), 0, 0, 7);
            h.stroke();
          }
      },
    });
    // mép cỏ rủ xuống vách
    if (id !== "lua" && id !== "sanho") {
      const m = BO.filter(([, y]) => y > 500);
      for (let i = 0; i < 74; i++) {
        const q = i / 74,
          j = q * (m.length - 1),
          a = m[Math.floor(j)],
          b = m[Math.min(m.length - 1, Math.floor(j) + 1)],
          f = j % 1,
          x = a[0] + (b[0] - a[0]) * f,
          y = a[1] + (b[1] - a[1]) * f;
        g.fillStyle = i & 1 ? k.mat[1] : toi(k.mat[1], 0.12);
        g.beginPath();
        g.moveTo(x - 11, y - 5);
        g.quadraticCurveTo(x - 4, y + r(12, 32), x + r(-3, 3), y + r(16, 38));
        g.quadraticCurveTo(x + 7, y + 10, x + 11, y - 5);
        g.fill();
      }
    }
    // cảnh cố định: dãy sau đảo và vài thứ ở mép
    const bo = [];
    for (let i = 0; i < 22; i++) {
      const x = r(330, 1290),
        t = (x - 250) / 1100,
        y = 300 - Math.sin(t * 3.14) * 62 + r(4, 22);
      bo.push([x, y]);
    }
    bo.sort((a, b) => a[1] - b[1]);
    if (id === "lua") {
      nuiLua(g, 745, 300, 1.25);
      nuiLua(g, 1190, 340, 0.66);
      for (const [x, y] of bo)
        to(
          g,
          (h) => {
            const c = r(28, 78);
            h.moveTo(x - 20, y + 8);
            h.lineTo(x + r(-9, 12), y - c);
            h.lineTo(x + 24, y + 8);
            h.closePath();
          },
          "#4b3340",
          {
            trong: (h) => {
              h.fillStyle = "rgb(255 190 140 / .25)";
              h.fillRect(x - 24, y - 90, 20, 110);
            },
          },
        );
    } else
      for (const [x, y] of bo) {
        if (id === "co")
          r() < 0.5
            ? da(g, x, y, r(0.8, 1.5), "#b9ad9a")
            : (than(g, x, y, 0.7, 34), tan(g, x, y - 48, r(0.75, 1.1), r() < 0.3 ? "#8cc63e" : "#4f9f43"));
        if (id === "sanho")
          r() < 0.6
            ? sanho(g, x, y, r(0.6, 1.1), ["#ff6f61", "#ff9d3c", "#c86bd8", "#5fd06f"][Math.floor(r(4))])
            : da(g, x, y, r(1, 1.9), "#7fb0b8");
        if (id === "tuyet") r() < 0.6 ? thong(g, x, y, r(0.6, 1), "#3f8f8a", true) : da(g, x, y, r(1, 1.7), "#cfe6f3");
        if (id === "may")
          r() < 0.5
            ? (than(g, x, y, 0.7, 36, "#c9a2d8"), tan(g, x, y - 50, r(0.7, 1.05), r() < 0.5 ? "#ff9ec7" : "#c79bf2"))
            : may(g, x, y, r(0.4, 0.7));
      }
    for (let i = 0; i < 96; i++) {
      const a = r(6.283),
        q = Math.sqrt(r(0.2, 0.92)),
        x = 800 + Math.cos(a) * 520 * q,
        y = 485 + Math.sin(a) * 215 * q;
      if (id === "co" || id === "may")
        i % 4
          ? buiCo(g, x, y, r(0.7, 1.1), i & 1 ? "#4f9a35" : "#86c447")
          : hoaNho(g, x, y, r(0.8, 1.2), ["#ff8fb8", "#ffffff", "#ffd257", "#b89cff"][(i % 16) >> 2]);
      else if (i % 5 === 0) da(g, x, y, r(0.25, 0.5), { sanho: "#9fd3d0", lua: "#5c3d42", tuyet: "#dcedf8" }[id]);
    }
    if (id === "co" || id === "sanho") {
      // đảo con phía trước
      const [x, y] = [905, 800];
      to(
        g,
        (h) =>
          cong(
            h,
            [
              [x - 104, y + 14],
              [x - 58, y - 14],
              [x + 40, y - 18],
              [x + 108, y + 8],
              [x + 66, y + 48],
              [x - 60, y + 50],
            ],
            true,
          ),
        k.vach[0],
        {
          net: 3.4,
          trong: (h) => {
            h.fillStyle = dai(h, 0, y, 0, y + 50, k.vach[0], k.vach[1]);
            h.fillRect(x - 120, y - 30, 240, 90);
          },
        },
      );
      to(g, tron2(x, y + 6, 102, 24), k.mat[0], { net: 3 });
      id === "co"
        ? (than(g, x - 26, y + 6, 0.8, 34), tan(g, x - 26, y - 44, 0.95, "#6bb344"))
        : (sanho(g, x - 30, y + 4, 1, "#ff6f91"), sanho(g, x + 34, y + 8, 0.7, "#ffb03c"));
    }
  }
  function nuiLua(g, x, y, k) {
    to(
      g,
      (h) => {
        h.moveTo(x - 190 * k, y + 20);
        h.bezierCurveTo(x - 110 * k, y - 60 * k, x - 80 * k, y - 170 * k, x - 52 * k, y - 220 * k);
        h.quadraticCurveTo(x, y - 200 * k, x + 50 * k, y - 222 * k);
        h.bezierCurveTo(x + 84 * k, y - 150 * k, x + 120 * k, y - 50 * k, x + 200 * k, y + 20);
        h.closePath();
      },
      "#5b3a42",
      {
        net: 4,
        trong: (h) => {
          h.fillStyle = dai(h, x - 190 * k, 0, x + 190 * k, 0, "#8a5a55", "#33202b");
          h.fillRect(x - 200 * k, y - 240 * k, 420 * k, 280 * k);
          h.strokeStyle = "rgb(20 8 14 / .5)";
          h.lineWidth = 5 * k;
          for (let i = -7; i < 8; i++) {
            h.beginPath();
            h.moveTo(x + i * 7 * k, y - 215 * k);
            h.quadraticCurveTo(x + i * 12 * k, y - 100 * k, x + i * 27 * k, y + 20);
            h.stroke();
          }
          for (const [w, c] of [
            [30, "#ff4e14"],
            [17, "#ffa02b"],
            [6, "#fff1a3"],
          ])
            for (const [a, b] of [
              [-14, -60],
              [18, 40],
              [2, 6],
            ]) {
              h.strokeStyle = c;
              h.lineWidth = w * k;
              h.lineCap = "round";
              h.beginPath();
              h.moveTo(x + a * k, y - 222 * k);
              h.bezierCurveTo(x + a * 2 * k, y - 130 * k, x + b * 0.5 * k, y - 90 * k, x + b * 1.4 * k, y + 10);
              h.stroke();
            }
        },
      },
    );
    to(g, tron2(x, y - 215 * k, 54 * k, 14 * k), "#ffb52e", { net: 4 });
    g.fillStyle = "#fff3b0";
    g.beginPath();
    g.ellipse(x, y - 213 * k, 34 * k, 7 * k, 0, 0, 7);
    g.fill();
    g.fillStyle = quang(g, x, y - 235 * k, 120 * k, "rgb(255 170 60 / .55)", "rgb(255 120 40 / 0)");
    g.fillRect(x - 130 * k, y - 360 * k, 260 * k, 260 * k);
  }

  // ---------- Đồ trang trí: gốc ở chân món đồ ----------
  const DO = {
    maycuoi(g, t) {
      const y = -92 + Math.sin(t * 1.3) * 5;
      g.lineWidth = 9;
      ["#ff5a5a", "#ffb03c", "#ffe64d", "#5fd06f", "#4aa8f5", "#a26bea"].forEach((c, i) => {
        g.strokeStyle = c;
        g.beginPath();
        g.arc(44, y + 4, 66 - i * 8, -2.7, -0.15);
        g.stroke();
      });
      to(
        g,
        (h) => {
          for (const [a, b, q] of [
            [-38, 4, 21],
            [-16, -12, 27],
            [18, -12, 28],
            [42, 4, 20],
            [2, 10, 29],
          ]) {
            h.moveTo(a + q, y + b);
            h.arc(a, y + b, q, 0, 7);
          }
        },
        "#ffffff",
        { net: 0 },
      );
      g.fillStyle = "rgb(120 170 230 / .35)";
      g.beginPath();
      g.ellipse(2, y + 28, 44, 9, 0, 0, 7);
      g.fill();
      g.strokeStyle = "#4b6a9a";
      g.lineWidth = 3;
      for (const x of [-16, 14]) {
        g.beginPath();
        g.arc(x, y - 2, 5, 3.4, 6);
        g.stroke();
      }
      g.beginPath();
      g.arc(-1, y + 5, 6, 0.3, 2.8);
      g.stroke();
      g.fillStyle = "rgb(255 130 150 / .5)";
      for (const x of [-26, 24]) {
        g.beginPath();
        g.ellipse(x, y + 7, 6, 4, 0, 0, 7);
        g.fill();
      }
    },
    trungvang(g, t) {
      for (const [x, a] of [
        [-26, -0.7],
        [26, 0.7],
        [-10, -0.25],
        [12, 0.3],
      ]) {
        g.save();
        g.translate(x, 0);
        g.rotate(a);
        M.la(g, 44, ["#5f9f3f", "#fff", "#7cbf3f", "#fff"]);
        g.restore();
      }
      g.fillStyle = quang(g, 0, -72, 84, `rgb(255 220 90 / ${0.45 + Math.sin(t * 2) * 0.15})`, "rgb(255 220 90 / 0)");
      g.fillRect(-90, -160, 180, 180);
      to(
        g,
        (h) => {
          h.moveTo(0, -132);
          h.bezierCurveTo(46, -132, 52, -22, 0, -22);
          h.bezierCurveTo(-52, -22, -46, -132, 0, -132);
        },
        "#ffb91f",
        {
          net: 3,
          trong: (h) => {
            h.fillStyle = quang(h, -12, -98, 86, "#fff7bd", "#ffc52e", "#e27d10");
            h.fillRect(-60, -140, 120, 130);
            h.strokeStyle = "rgb(255 250 210 / .9)";
            h.lineWidth = 5;
            h.beginPath();
            h.moveTo(8, -52);
            h.bezierCurveTo(-34, -60, 30, -84, -4, -100);
            h.bezierCurveTo(-14, -106, -20, -96, -13, -90);
            h.stroke();
          },
        },
      );
      for (const [x, a] of [
        [-20, -1],
        [18, 1],
      ]) {
        g.save();
        g.translate(x, 3);
        g.rotate(a);
        M.la(g, 30, ["#5f9f3f", "#fff", "#9ad455", "#fff"]);
        g.restore();
      }
    },
    caydo(g) {
      than(g, 0, 0, 1.2, 62);
      tan(g, -24, -82, 1.05, "#e2702f");
      tan(g, 26, -88, 1.05, "#d9582b");
      tan(g, 0, -112, 1.1, "#ef8a36");
    },
    cayto(g) {
      than(g, 0, 0, 1.7, 66, "#8a6238");
      to(g, tron2(3, -26, 9, 13), "#3c2618", { net: 2.4 });
      tan(g, -36, -80, 1.15, "#4f9f43");
      tan(g, 36, -84, 1.15, "#5aa845");
      tan(g, 0, -114, 1.3, "#74bd48");
      g.fillStyle = "#f0483c";
      for (const [x, y] of [
        [-40, -76],
        [-8, -104],
        [24, -120],
        [44, -80],
        [6, -82],
      ]) {
        g.beginPath();
        g.arc(x, y, 5.5, 0, 7);
        g.fill();
      }
    },
    nam(g) {
      to(
        g,
        (h) => {
          h.moveTo(-25, 0);
          h.quadraticCurveTo(-18, -34, -24, -52);
          h.lineTo(24, -52);
          h.quadraticCurveTo(18, -34, 27, 0);
          h.closePath();
        },
        "#fff1d2",
        {
          trong: (h) => {
            h.fillStyle = "rgb(160 110 70 / .3)";
            h.fillRect(6, -60, 30, 70);
          },
        },
      );
      to(
        g,
        (h) => {
          h.moveTo(-10, 0);
          h.lineTo(-10, -20);
          h.quadraticCurveTo(0, -34, 10, -20);
          h.lineTo(10, 0);
        },
        "#8a5a34",
      );
      to(
        g,
        (h) => {
          h.moveTo(-58, -46);
          h.bezierCurveTo(-52, -122, 52, -122, 58, -46);
          h.quadraticCurveTo(0, -32, -58, -46);
        },
        "#3fa6e8",
        {
          net: 3,
          trong: (h) => {
            h.fillStyle = quang(h, -18, -92, 80, "#a8e2ff", "#3fa6e8", "#2068b8");
            h.fillRect(-60, -120, 120, 90);
            h.fillStyle = "#fff";
            for (const [x, y, q] of [
              [-30, -66, 9],
              [2, -88, 11],
              [32, -64, 8],
              [6, -56, 6],
            ]) {
              h.beginPath();
              h.ellipse(x, y, q, q * 0.85, 0, 0, 7);
              h.fill();
            }
          },
        },
      );
    },
    chuong(g, t) {
      for (const x of [-34, -12, 12, 34]) da(g, x, 6, 0.75, "#b7ab98");
      for (const x of [-26, 26]) to(g, (h) => h.roundRect(x - 5, -78, 10, 80, 3), "#a06c3c");
      to(
        g,
        (h) => {
          h.moveTo(-42, -74);
          h.quadraticCurveTo(0, -112, 42, -74);
          h.lineTo(36, -68);
          h.quadraticCurveTo(0, -96, -36, -68);
          h.closePath();
        },
        "#6aa84f",
      );
      g.save();
      g.translate(0, -76);
      g.rotate(Math.sin(t * 2.2) * 0.13);
      to(
        g,
        (h) => {
          h.moveTo(-7, 0);
          h.bezierCurveTo(-14, 26, -20, 30, -23, 42);
          h.quadraticCurveTo(0, 50, 23, 42);
          h.bezierCurveTo(20, 30, 14, 26, 7, 0);
          h.closePath();
        },
        "#ffc62e",
        {
          trong: (h) => {
            h.fillStyle = "rgb(255 255 230 / .7)";
            h.beginPath();
            h.ellipse(-8, 22, 4, 16, 0.25, 0, 7);
            h.fill();
            h.strokeStyle = "#b87416";
            h.lineWidth = 3;
            h.beginPath();
            h.moveTo(-24, 36);
            h.quadraticCurveTo(0, 44, 24, 36);
            h.stroke();
          },
        },
      );
      to(g, tron2(0, 49, 5), "#b87416", { net: 2 });
      g.restore();
    },
    khicau(g, t) {
      const y = Math.sin(t) * 6 - 14;
      g.save();
      g.translate(0, y);
      g.strokeStyle = "#7a5230";
      g.lineWidth = 2.4;
      for (const x of [-30, -11, 11, 30]) {
        g.beginPath();
        g.moveTo(x * 0.75, -34);
        g.lineTo(x * 1.35, -86);
        g.stroke();
      }
      to(
        g,
        (h) => {
          h.moveTo(-30, -78);
          h.bezierCurveTo(-88, -128, -52, -186, 0, -186);
          h.bezierCurveTo(52, -186, 88, -128, 30, -78);
          h.quadraticCurveTo(0, -66, -30, -78);
        },
        "#a98be8",
        {
          net: 3,
          trong: (h) => {
            ["#ffd257", "#ff8fb8", "#ffffff"].forEach((c, i) => {
              h.fillStyle = c;
              h.beginPath();
              h.ellipse(-46 + i * 46, -128, 11, 66, 0, 0, 7);
              h.fill();
            });
            h.fillStyle = "rgb(255 255 255 / .4)";
            h.beginPath();
            h.ellipse(-26, -156, 14, 20, 0.6, 0, 7);
            h.fill();
          },
        },
      );
      to(
        g,
        (h) => {
          h.moveTo(-34, -38);
          h.lineTo(34, -38);
          h.quadraticCurveTo(28, 0, 0, 2);
          h.quadraticCurveTo(-28, 0, -34, -38);
        },
        "#b9783e",
        {
          trong: (h) => {
            h.strokeStyle = "rgb(80 40 10 / .5)";
            h.lineWidth = 2;
            for (let i = -34; i < 36; i += 9) {
              h.beginPath();
              h.moveTo(i, -40);
              h.lineTo(i * 0.7, 4);
              h.stroke();
            }
            h.beginPath();
            h.moveTo(-34, -22);
            h.lineTo(34, -22);
            h.stroke();
          },
        },
      );
      g.restore();
    },
    xehoa(g) {
      const m = ["#ff5f7e", "#ffb3c7", "#ff8a3c", "#ffe066"];
      to(
        g,
        (h) => {
          h.moveTo(-54, -48);
          h.lineTo(52, -48);
          h.lineTo(42, -14);
          h.lineTo(-44, -14);
          h.closePath();
        },
        "#a86c3a",
        {
          trong: (h) => {
            h.strokeStyle = "rgb(70 35 10 / .5)";
            h.lineWidth = 2;
            for (const y of [-38, -26]) {
              h.beginPath();
              h.moveTo(-60, y);
              h.lineTo(60, y);
              h.stroke();
            }
          },
        },
      );
      for (let i = 0; i < 15; i++) {
        g.save();
        g.translate(-46 + (i % 8) * 13, -50 - (i > 7 ? 17 : 0) + (i > 7 ? 0 : 3) + (i > 7 ? 6 : 0));
        g.translate(i > 7 ? 6 : 0, 0);
        M.hoa(g, 23, [m[i % 4], "", "", "#fff2a8"]);
        g.restore();
      }
      g.strokeStyle = "#7a4a22";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(48, -40);
      g.lineTo(84, -58);
      g.stroke();
      for (const x of [-26, 26]) {
        g.lineWidth = 6;
        g.strokeStyle = "#5f3816";
        g.beginPath();
        g.arc(x, -9, 17, 0, 7);
        g.stroke();
        g.lineWidth = 2.6;
        for (let i = 0; i < 4; i++) {
          const a = i * 0.785;
          g.beginPath();
          g.moveTo(x - Math.cos(a) * 15, -9 - Math.sin(a) * 15);
          g.lineTo(x + Math.cos(a) * 15, -9 + Math.sin(a) * 15);
          g.stroke();
        }
      }
    },
    xuong(g) {
      const m = "#f3e6c8";
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = toi(m, 0.6);
        g.lineWidth = 13 - i;
        g.lineCap = "round";
        g.beginPath();
        g.arc(14 + i * 20, -2, 40 - i * 5, -2.7, -0.9);
        g.stroke();
        g.strokeStyle = m;
        g.lineWidth = 8 - i;
        g.stroke();
      }
      to(
        g,
        (h) => {
          h.moveTo(-86, -8);
          h.bezierCurveTo(-88, -28, -52, -30, -44, -42);
          h.bezierCurveTo(-24, -72, 26, -54, 18, -22);
          h.quadraticCurveTo(12, 2, -20, 0);
          h.lineTo(-80, 3);
          h.closePath();
        },
        m,
        {
          net: 3,
          trong: (h) => {
            h.fillStyle = "rgb(140 100 60 / .35)";
            h.fillRect(-90, -12, 120, 20);
          },
        },
      );
      to(g, tron2(-22, -33, 11, 12), "#3b2a22", { net: 2.5 });
      to(g, tron2(-74, -13, 4, 3), "#3b2a22", { net: 1 });
      g.fillStyle = "#fff";
      for (let x = -78; x < -30; x += 9) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + 4, 9);
        g.lineTo(x + 8, 0);
        g.fill();
      }
      for (const x of [-4, 8]) {
        g.save();
        g.translate(x, -46);
        g.rotate(0.7);
        M.gai(g, 36, ["", "", "", "#dcc79a"]);
        g.restore();
      }
    },
    giot(g, t) {
      for (const [x, k] of [
        [-30, 0.95],
        [28, 1.05],
        [0, 0.8],
      ])
        da(g, x, 8, k, "#6f9fc0");
      for (const [a, c, w] of [
        [0, "#2b7fd0", 23],
        [0, "#55c1f5", 16],
        [-3, "#c8f3ff", 5],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(a - 4, -4);
        g.bezierCurveTo(-46, -40, 46, -66, 4 + a, -104);
        g.bezierCurveTo(-18, -130, -44, -112, -34, -92);
        g.stroke();
      }
      to(g, tron2(-30, -74 + Math.sin(t * 3) * 3, 11, 13), "#ffe26b", { net: 2.6 });
      g.fillStyle = "#d9f6ff";
      for (let i = 0; i < 6; i++) {
        const q = (t * 0.5 + i / 6) % 1;
        g.globalAlpha = 1 - q;
        g.beginPath();
        g.arc(Math.sin(i * 2.6) * 38 * q, -30 - q * 60, 3.4, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    },
    hoalam(g, t) {
      const m = ["#3f9ff0", "#d9f2ff", "#6cc4ff", "#ffb03c"];
      for (const a of [-1.15, 1.15, -0.62, 0.62]) {
        g.save();
        g.rotate(a);
        M.la(g, 78, m);
        g.restore();
      }
      g.fillStyle = quang(g, 0, -60, 46, `rgb(255 214 110 / ${0.75 + Math.sin(t * 2.4) * 0.2})`, "rgb(255 190 90 / 0)");
      g.fillRect(-50, -110, 100, 100);
      for (const a of [-0.28, 0.28, 0]) {
        g.save();
        g.rotate(a);
        M.la(g, 84, ["", "", "#8fd6ff", ""]);
        g.restore();
      }
      for (const a of [-1.5, 1.5]) {
        g.save();
        g.rotate(a);
        M.la(g, 40, ["", "", "#4faa6a", ""]);
        g.restore();
      }
    },
    sanho(g) {
      sanho(g, 0, 0, 1.45, "#ff6257");
      sanho(g, 42, 4, 0.8, "#ffa53a");
      sanho(g, -44, 5, 0.75, "#c56be0");
    },
    thong(g, t) {
      thong(g, 0, 0, 1.45, "#2f9a56");
      const c = ["#ffdf4d", "#ff5f6d", "#5fd0ff", "#ffffff"];
      for (let i = 0; i < 15; i++) {
        const y = -24 - i * 7,
          w = (15 - i) * 3;
        g.fillStyle = c[(i + Math.floor(t * 2)) % 4];
        g.beginPath();
        g.arc(Math.sin(i * 2.1) * w, y, 4.4, 0, 7);
        g.fill();
      }
      g.save();
      g.translate(0, -156);
      g.fillStyle = "#ffe14d";
      g.strokeStyle = "#a86a10";
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -1.571 + i * 0.6283,
          q = i & 1 ? 6 : 14;
        g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    },
    tuong(g) {
      to(g, (h) => h.roundRect(-42, -22, 84, 24, 4), "#a7a3a0", {
        trong: (h) => {
          h.fillStyle = "rgb(255 255 255 / .35)";
          h.fillRect(-42, -22, 84, 7);
        },
      });
      to(g, (h) => h.roundRect(-32, -36, 64, 16, 3), "#bcb8b4");
      g.drawImage(tuongAnh(), -180 * 0.62, -36 - 370 * 0.62, 248, 248);
    },
    phale(g, t) {
      const m = ["", "", "", "#8fd0ff"],
        n = ["", "", "", "#c79bff"];
      g.fillStyle = quang(g, 0, -44, 90, `rgb(170 210 255 / ${0.4 + Math.sin(t * 1.8) * 0.15})`, "rgb(170 210 255 / 0)");
      g.fillRect(-90, -134, 180, 180);
      for (const [a, h, c, x] of [
        [-0.75, 62, n, -14],
        [0.75, 60, m, 14],
        [-0.32, 92, m, -8],
        [0.34, 86, n, 10],
        [0, 112, m, 0],
      ]) {
        g.save();
        g.translate(x, 2);
        g.rotate(a);
        M.tinh(g, h, c);
        g.restore();
      }
    },
    denlong(g, t) {
      to(g, (h) => h.roundRect(-26, -12, 52, 14, 3), "#98a09a");
      to(g, (h) => h.roundRect(-9, -52, 18, 42, 2), "#aeb6b0");
      to(g, (h) => h.roundRect(-25, -86, 50, 36, 4), "#c0c8c2");
      g.fillStyle = quang(g, 0, -68, 70, `rgb(255 200 90 / ${0.6 + Math.sin(t * 5) * 0.12})`, "rgb(255 190 80 / 0)");
      g.fillRect(-70, -140, 140, 140);
      to(g, (h) => h.roundRect(-14, -80, 28, 25, 3), "#ffd96b", { net: 2 });
      to(
        g,
        (h) => {
          h.moveTo(-42, -84);
          h.quadraticCurveTo(-18, -92, -8, -110);
          h.lineTo(8, -110);
          h.quadraticCurveTo(18, -92, 42, -84);
          h.closePath();
        },
        "#7f8f86",
      );
      to(g, tron2(0, -113, 6), "#9aa8a0", { net: 2 });
    },
  };
  let tg = null;
  // Tượng: một con rồng vẽ sẵn rồi khử màu thành đá.
  const tuongAnh = () => {
    if (tg) return tg;
    tg = khung(400, 400);
    const g = tg.getContext("2d");
    g.translate(180, 370);
    DRRong.veKhung(g, "da", 1, 0.1, false);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgb(150 156 160 / .82)";
    g.fillRect(0, 0, 400, 400);
    return tg;
  };
  // Trời tối trên đảo. n: 0 ngày, 1 đêm. bay: [x, y, món] ở các chỗ bày; món phát sáng thì toả quầng.
  const DEN = {
    denlong: "#ffb347",
    thong: "#ffe08a",
    phale: "#a9c8ff",
    trungvang: "#ffd84d",
    nam: "#8fe0ff",
    hoalam: "#7fd6ff",
    giot: "#8ff0ff",
    maycuoi: "#ffd0f0",
  };
  function dem(g, bay, t, n) {
    if (n <= 0) return;
    g.save();
    g.globalCompositeOperation = "multiply";
    g.fillStyle = n < 1 ? tron(tron("#ffffff", "#ffb48a", Math.min(1, n * 2)), "#6a78c8", Math.max(0, n * 2 - 1)) : "#6a78c8";
    g.fillRect(-3000, -3000, 8000, 8000);
    if (n >= 0.5) {
      g.globalCompositeOperation = "lighter";
      const p = n * 2 - 1,
        quangTo = (x, y, r, m, a) => {
          g.globalAlpha = a * p;
          g.fillStyle = quang(g, x, y, r, "rgb(255 255 240 / .8)", mo(m, 0.45), mo(m, 0));
          g.fillRect(x - r, y - r, r * 2, r * 2);
        };
      for (const [x, y, k] of bay) if (DEN[k]) quangTo(x, y - 55, 135 + Math.sin(t * 2 + x) * 8, DEN[k], 0.6);
      // trăng, sao, đom đóm
      quangTo(1270, 62, 120, "#cfdcff", 0.7);
      g.globalAlpha = p;
      g.fillStyle = "#f4f6ff";
      g.beginPath();
      g.arc(1270, 62, 30, 0, 7);
      for (let i = 0; i < 40; i++) {
        const x = (i * 989) % 1600,
          y = (i * i * 17 + i * 31) % 118,
          q = 1.4 + Math.sin(t * 2 + i * 3) * 0.9;
        g.moveTo(x + q, y);
        g.arc(x, y, q, 0, 7);
      }
      g.fill();
      for (let i = 0; i < 16; i++)
        quangTo(
          420 + ((i * 233) % 760) + Math.sin(t * 0.5 + i * 2) * 50,
          360 + ((i * 97) % 280) + Math.cos(t * 0.7 + i) * 30,
          15,
          "#d8ff6a",
          0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9),
        );
    }
    g.restore();
  }
  function doTrang(g, k, x, y, t, q = 1) {
    g.save();
    g.translate(x, y);
    g.fillStyle = "rgb(20 30 40 / .2)";
    g.beginPath();
    g.ellipse(0, 2, 52 * q, 11 * q, 0, 0, 7);
    g.fill();
    g.scale(q, q);
    DO[k](g, t);
    g.restore();
  }
  function bien_(g, x, y, chu = "Đất trống") {
    g.save();
    g.translate(x, y);
    to(g, (h) => h.roundRect(-5, -34, 10, 38, 3), "#8a5a30", { net: 2.4 });
    to(g, (h) => h.roundRect(-44, -66, 88, 36, 6), "#d39a55", {
      net: 3,
      trong: (h) => {
        h.strokeStyle = "rgb(110 60 20 / .35)";
        h.lineWidth = 2;
        for (const q of [-56, -45, -36]) {
          h.beginPath();
          h.moveTo(-44, q);
          h.lineTo(44, q + 2);
          h.stroke();
        }
      },
    });
    g.fillStyle = "#4a2508";
    g.font = "700 16px Bungee, 'Be Vietnam Pro', sans-serif";
    g.textAlign = "center";
    g.fillText(chu, 0, -42);
    g.restore();
  }
  // Cả cảnh nền (trời, biển, đảo), cất sẵn theo cỡ màn.
  const cat = new Map();
  function nen(id, ti) {
    ti = Math.min(1.35, Math.max(0.5, ti));
    const k = id + ti.toFixed(2);
    if (!cat.has(k)) {
      const c = khung(W * ti, H * ti),
        g = c.getContext("2d");
      g.scale(ti, ti);
      bien(g, KIEU[id]);
      dat(g, id);
      if (cat.size > 2) cat.delete(cat.keys().next().value);
      cat.set(k, c);
    }
    return cat.get(k);
  }
  const anhKho = new Map();
  function anhDo(k) {
    if (!anhKho.has(k)) {
      const c = khung(200, 200),
        g = c.getContext("2d");
      g.translate(100, 188);
      g.scale(0.98, 0.98);
      DO[k](g, 0.5);
      anhKho.set(k, c.toDataURL());
    }
    return anhKho.get(k);
  }
  return { W, H, nen, song, doTrang, dem, bien: bien_, anhDo, may, tan, than, thong, da, nuiLua, sanho, buiCo, hoaNho, KIEU };
})();
