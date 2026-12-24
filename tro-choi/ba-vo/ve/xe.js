// Bá Vô: hình chiến xa, bọ sắt, trụ pháo. Xe dựng bằng mã: chồng nhiều lớp hình phẳng lệch dần lên trên nên xoay hướng nào cũng thấy khối dày.
window.BVXe = (() => {
  const D = BVD,
    { HET, NET, pha, dam, sang, hop, hinh, tron, doi, bong } = BVNet,
    C = Math.cos,
    S = Math.sin;
  // Thân xe, đầu quay về +x, vẽ trong ô 128 điểm.
  function than(g, X, m, m2) {
    doi(g, () => {
      hop(g, -40, 21, 80, 20, 9, "#3b3540");
      g.fillStyle = "#6a6270";
      for (let i = -34; i < 36; i += 9) g.fillRect(i, 24, 4, 14);
      hop(g, -40, 21, 80, 7, 4, "rgba(255,255,255,.12)", 0);
      for (const x of [-26, 0, 26]) tron(g, x, 32, 4, "#a79fae", 2);
    });
    hop(g, -38, -27, 74, 54, 15, bong(g, -30, -27, 24, 27, sang(m, 0.32), dam(m, 0.12)));
    hop(g, -30, -20, 18, 40, 7, dam(m, 0.28), 2);
    g.strokeStyle = dam(m, 0.55);
    g.lineWidth = 3;
    for (const y of [-11, -4, 3, 10]) {
      g.beginPath();
      g.moveTo(-27, y);
      g.lineTo(-15, y);
      g.stroke();
    }
    hinh(
      g,
      [
        [22, -25],
        [42, -15],
        [42, 15],
        [22, 25],
      ],
      bong(g, 20, 0, 44, 0, m2, dam(m2, 0.25)),
    );
    if (BVThat.co) {
      g.lineWidth = 1.2;
      g.strokeStyle = "rgba(14,8,14,.6)";
      g.beginPath();
      for (const x of [-10, 21]) {
        g.moveTo(x, -25);
        g.lineTo(x, 25);
      }
      g.stroke();
      doi(g, () => {
        for (let x = -5; x < 19; x += 6) tron(g, x, 23, 1.1, dam(m, 0.5), 0);
        hop(g, -8, 15, 24, 5, 1.5, "#4a443c", 1); // thùng đồ bên hông
        hop(g, -36, 12, 6, 9, 2, "#2f2b2e", 1.4); // ống xả
      });
    }
    doi(g, () => tron(g, 37, 13, 5, "#fff6c2", 2));
    const h = X.hinh;
    if (h === "duoi")
      hinh(
        g,
        [
          [-36, -9],
          [-62, -3],
          [-54, 6],
          [-36, 9],
        ],
        m,
      );
    if (h === "soc") {
      tron(g, -46, 0, 17, m2, 3, 13);
      tron(g, -46, 0, 9, sang(m2, 0.5), 0, 6);
    }
    if (h === "vay")
      doi(g, () =>
        hinh(
          g,
          [
            [-34, 22],
            [-56, 42],
            [-30, 38],
            [-12, 26],
          ],
          m2,
        ),
      );
    if (h === "canh")
      doi(g, () => {
        g.save();
        g.rotate(0.35);
        tron(g, -24, 36, 25, "rgba(220,244,255,.85)", 2.5, 10);
        g.restore();
      });
    if (h === "chan")
      doi(g, () => {
        // bốn chân nhện mỗi bên, gập khuỷu
        for (const [x, y] of [
          [-30, -52],
          [-10, -20],
          [12, 18],
          [30, 50],
        ]) {
          g.beginPath();
          g.moveTo(x * 0.7, 24);
          g.lineTo(y * 0.68, 38);
          g.lineTo(y * 0.94, 46);
          for (const [d, c] of [
            [9, NET],
            [5, m2],
          ]) {
            g.lineWidth = d;
            g.lineCap = "round";
            g.strokeStyle = c;
            g.stroke();
          }
        }
      });
    if (h === "chuon") {
      for (let i = 0; i < 4; i++) hop(g, -50 - i * 9, -6 + i * 0.6, 11, 12 - i * 1.2, 4, i & 1 ? m2 : m, 2.5);
      doi(g, () => {
        for (const [x, q] of [
          [6, 0.28],
          [-18, -0.22],
        ]) {
          g.save();
          g.translate(x, 20);
          g.rotate(q);
          tron(g, 0, 20, 9, "rgba(226,250,255,.88)", 2.5, 24);
          g.restore();
        }
      });
    }
    if (h === "vay2") {
      hinh(
        g,
        [
          [-34, -14],
          [-64, 0],
          [-34, 14],
        ],
        m2,
      );
      for (const x of [-30, -16, -2, 12]) hop(g, x, -29, 11, 58, 5, x & 4 ? dam(m, 0.12) : m2, 2.5);
    }
    if (h === "dom") {
      tron(g, -44, 0, 22, "rgba(232,255,106,.35)", 0);
      tron(g, -42, 0, 15, m2, 3, 13);
      tron(g, -45, -4, 5, "#ffffff", 0);
      doi(g, () => tron(g, -10, 31, 18, "rgba(235,250,220,.85)", 2.5, 8));
    }
    if (h === "ten")
      hinh(
        g,
        [
          [-38, -12],
          [-58, 0],
          [-38, 12],
        ],
        "#ffb84a",
      );
  }
  // Mức Trung, Cao: tháp là khối giáp vát cạnh, có nắp, ốc và mối hàn.
  function thapGiap(g, m) {
    const v = (k) =>
      [
        [20, -9],
        [10, -20],
        [-14, -19],
        [-23, -10],
        [-23, 10],
        [-14, 19],
        [10, 20],
        [20, 9],
      ].map(([x, y]) => [x * k - (1 - k) * 4, y * k]);
    const n = v(1),
      t = v(0.68);
    // từng mặt vát sáng tối khác nhau
    n.forEach((p, i) => {
      const j = (i + 1) % 8,
        a = Math.atan2((p[1] + n[j][1]) / 2, (p[0] + n[j][0]) / 2),
        k = Math.sin(-a) * 0.7 - C(a) * 0.2;
      hinh(g, [p, n[j], t[j], t[i]], k > 0 ? sang(m, k * 0.4) : dam(m, -k * 0.5), 1.4);
    });
    hinh(g, t, bong(g, -12, -12, 10, 12, sang(m, 0.12), dam(m, 0.12)), 1.4);
    tron(g, -8, 0, 7, dam(m, 0.28), 2);
    tron(g, -8, -0.8, 5.4, dam(m, 0.08), 1);
    hop(g, -9.5, -3, 3, 5, 1, dam(m, 0.5), 0);
    for (const [x, y] of n) tron(g, x * 0.86, y * 0.86, 1.1, dam(m, 0.55), 0);
  }
  // Tháp pháo. Mặt mũi và nét riêng từng xe nằm ở đây.
  function thap(g, X, m, m2) {
    const h = X.hinh,
      nong = (x, y, w, b, mau = "#59525f") => {
        hop(g, x, y - b / 2, w, b, 4, bong(g, 0, y - b / 2, 0, y + b / 2, "#c9c4d0", mau));
        hop(g, x + w - 8, y - b / 2 - 3, 11, b + 6, 4, m2);
      };
    if (h === "canh") {
      nong(14, -8, 34, 8);
      nong(14, 8, 34, 8);
    } else if (h === "vay") nong(12, 0, 52, 10);
    else if (h === "voi") {
      nong(8, 0, 40, 22);
    } else if (h === "sung") nong(10, 0, 36, 18);
    else if (h === "ten") {
      hop(g, -6, -24, 36, 13, 5, m2);
      hop(g, -6, 11, 36, 13, 5, m2);
      hinh(
        g,
        [
          [30, -25],
          [44, -17],
          [30, -10],
        ],
        m,
      );
      hinh(
        g,
        [
          [30, 25],
          [44, 17],
          [30, 10],
        ],
        m,
      );
    } else nong(12, 0, 38, 12);
    if (h === "sung")
      doi(g, () =>
        hinh(
          g,
          [
            [6, 17],
            [22, 36],
            [34, 34],
            [18, 14],
          ],
          "#fff3d6",
        ),
      );
    if (h === "tai")
      doi(g, () =>
        hinh(
          g,
          [
            [-14, 14],
            [-20, 36],
            [4, 21],
          ],
          m,
        ),
      );
    if (h === "soc")
      doi(g, () => {
        tron(g, -8, 22, 9, m);
        tron(g, -8, 22, 4, "#ffc9a8", 0);
      });
    if (h === "gai")
      for (let i = 0; i < 9; i++) {
        const a = 0.75 + (i / 8) * (HET - 1.5);
        hinh(
          g,
          [
            [C(a - 0.2) * 20, S(a - 0.2) * 20],
            [C(a) * 38, S(a) * 38],
            [C(a + 0.2) * 20, S(a + 0.2) * 20],
          ],
          m2,
          2.5,
        );
      }
    if (h === "cang")
      doi(g, () => {
        g.beginPath();
        g.moveTo(4, 17);
        g.quadraticCurveTo(26, 46, 48, 24);
        g.quadraticCurveTo(30, 30, 18, 12);
        g.closePath();
        g.fillStyle = m;
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = NET;
        g.stroke();
      });
    if (h === "voi") doi(g, () => tron(g, -4, 24, 16, sang(m, 0.15), 3, 12));
    if (h === "cau") {
      hop(g, -44, -5, 40, 10, 3, m2);
      tron(g, -44, 0, 7, "#ffcf4a");
    }
    if (BVThat.co) thapGiap(g, m);
    else tron(g, 0, 0, 23, bong(g, -16, -20, 14, 20, sang(m, 0.45), m), 3.5);
    if (h === "mai") {
      hinh(
        g,
        [
          [-14, 0],
          [-7, -13],
          [7, -13],
          [14, 0],
          [7, 13],
          [-7, 13],
        ],
        dam(m, 0.25),
        2.5,
      );
      doi(g, () => {
        g.beginPath();
        g.moveTo(7, 13);
        g.lineTo(13, 19);
        g.moveTo(-7, 13);
        g.lineTo(-13, 19);
        g.stroke();
      });
    }
    if (h === "duoi")
      for (const [x, y] of [
        [-10, -8],
        [-12, 6],
        [-2, 13],
        [0, -14],
      ])
        tron(g, x, y, 3.5, m2, 0);
    if (h === "canh") {
      g.fillStyle = m2;
      g.fillRect(-15, -15, 5, 30);
      g.fillRect(-5, -21, 5, 42);
    }
    if (h === "chan")
      doi(g, () => {
        tron(g, 3, 15, 3.6, "#ff6a5a", 1.5);
        tron(g, -5, 12, 2.8, "#ff6a5a", 1.5);
      });
    if (h === "vay2")
      for (const x of [-15, -7, 1]) {
        g.beginPath();
        g.arc(x + 14, 0, 20, 2.2, 4.08);
        g.lineWidth = 3;
        g.strokeStyle = dam(m, 0.45);
        g.stroke();
      }
    if (h === "chuon" || h === "dom")
      doi(g, () => {
        // râu
        g.beginPath();
        g.moveTo(16, 10);
        g.quadraticCurveTo(28, 14, 32, 25);
        g.lineWidth = 3;
        g.strokeStyle = NET;
        g.stroke();
        tron(g, 32, 25, 4, m2, 2);
      });
    if (h === "cau") hop(g, -9, -14, 20, 28, 9, "#ffdf5a");
    doi(g, () => {
      if (BVThat.co) {
        // kính ngắm thay cho mắt
        hop(g, 5, 4.5, 11, 8, 2.5, "#2b2a30", 2);
        hop(g, 7, 6, 7, 5, 1.5, bong(g, 7, 6, 14, 11, "#9fd4e6", "#21485c"), 0);
        return;
      }
      tron(g, 10, 8.5, 7, "#fff", 2.5);
      tron(g, 12.5, 8, 3.6, h === "tai" ? "#c98a00" : "#201520", 0);
      tron(g, 13.8, 6.8, 1.3, "#fff", 0);
    });
    if (BVThat.co) return;
    g.fillStyle = "rgba(255,255,255,.5)";
    g.beginPath();
    g.ellipse(-7, -12, 7, 3.5, -0.6, 0, HET);
    g.fill();
  }
  function cua(g, m) {
    doi(g, () => {
      hinh(
        g,
        [
          [18, 26],
          [46, 48],
          [60, 30],
          [42, 32],
          [30, 18],
        ],
        m,
      );
      for (const x of [-22, -6, 10]) hop(g, x, 26, 7, 24, 3, dam(m, 0.3));
    });
    tron(g, 0, 0, 36, bong(g, -20, -30, 20, 30, sang(m, 0.3), dam(m, 0.2)), 4, 32);
    doi(g, () => {
      tron(g, 24, 12, 7, "#ffe04a");
      tron(g, 26, 12, 3, NET, 0);
    });
  }
  const boSat = (g) => {
    doi(g, () => {
      for (const x of [-14, 2, 16]) hop(g, x, 15, 5, 19, 2, "#3b3540", 2);
    });
    tron(g, 0, 0, 24, bong(g, -15, -18, 15, 18, "#b9a0cf", "#5c3f78"), 3.5, 19);
    hop(g, 14, -5, 26, 10, 4, "#8f8798");
    doi(g, () => tron(g, 8, 8, 5, "#ff6a4a", 2));
  };
  const truPhao = (g, m) => {
    hop(g, 8, -8, 42, 16, 5, "#8b8494");
    hop(g, 42, -11, 11, 22, 4, m);
    tron(g, 0, 0, 25, bong(g, -16, -20, 14, 20, sang(m, 0.4), m), 4);
    tron(g, 0, 0, 10, dam(m, 0.35), 2.5);
  };

  // Đồ gắn trên nóc: đứng thẳng, không xoay theo xe. (x, y) là chân đồ, k là cỡ một ô.
  const DO_GAN = {
    co(g, x, y, k, t) {
      hop(g, x - k * 0.36, y - k * 0.62, k * 0.05, k * 0.62, 1, "#f2d9a0", 1.5);
      const l = S(t * 7) * k * 0.05;
      hinh(
        g,
        [
          [x - k * 0.33, y - k * 0.62],
          [x - k * 0.78, y - k * 0.54 + l],
          [x - k * 0.62, y - k * 0.47 + l],
          [x - k * 0.78, y - k * 0.38 + l],
          [x - k * 0.33, y - k * 0.34],
        ],
        "#ff5a4d",
        2,
      );
    },
    non(g, x, y, k) {
      hinh(
        g,
        [
          [x - k * 0.34, y - k * 0.08],
          [x, y - k * 0.42],
          [x + k * 0.34, y - k * 0.08],
          [x, y + k * 0.02],
        ],
        bong(g, x - k * 0.3, y, x + k * 0.3, y, "#fff0c4", "#d9b06a"),
        2,
      );
      g.beginPath();
      g.moveTo(x - k * 0.2, y - k * 0.2);
      g.quadraticCurveTo(x, y - k * 0.1, x + k * 0.2, y - k * 0.2);
      g.lineWidth = 1.4;
      g.strokeStyle = "#a87c3c";
      g.stroke();
    },
    vuong(g, x, y, k) {
      hinh(
        g,
        [
          [x - k * 0.22, y],
          [x - k * 0.28, y - k * 0.28],
          [x - k * 0.12, y - k * 0.14],
          [x, y - k * 0.34],
          [x + k * 0.12, y - k * 0.14],
          [x + k * 0.28, y - k * 0.28],
          [x + k * 0.22, y],
        ],
        bong(g, x, y - k * 0.3, x, y, "#fff0a0", "#f0a81e"),
        2,
      );
      tron(g, x, y - k * 0.08, k * 0.05, "#ff4f6a", 1);
    },
    kinh(g, x, y, k) {
      hop(g, x - k * 0.32, y - k * 0.14, k * 0.64, k * 0.09, 2, "#6b3f24", 1.5);
      for (const d of [-0.13, 0.13]) {
        tron(g, x + d * k, y - k * 0.1, k * 0.13, "#f0b53a", 2);
        tron(g, x + d * k, y - k * 0.1, k * 0.085, "#8fe0ff", 0);
        tron(g, x + d * k - k * 0.03, y - k * 0.13, k * 0.03, "#fff", 0);
      }
    },
    chong(g, x, y, k, t) {
      hop(g, x - k * 0.025, y - k * 0.36, k * 0.05, k * 0.36, 1, "#f2d9a0", 1.5);
      const M = ["#ff5a5a", "#ffd24a", "#5ab4ff", "#6ee06a"];
      for (let i = 0; i < 4; i++) {
        const a = t * 9 + (i * HET) / 4;
        hinh(
          g,
          [
            [x, y - k * 0.38],
            [x + C(a) * k * 0.26, y - k * 0.38 + S(a) * k * 0.26],
            [x + C(a + 0.8) * k * 0.16, y - k * 0.38 + S(a + 0.8) * k * 0.16],
          ],
          M[i],
          1.4,
        );
      }
      tron(g, x, y - k * 0.38, k * 0.04, "#fff", 1);
    },
    no(g, x, y, k) {
      for (const d of [-1, 1])
        hinh(
          g,
          [
            [x, y - k * 0.12],
            [x + d * k * 0.28, y - k * 0.28],
            [x + d * k * 0.24, y + k * 0.02],
          ],
          "#ff7fb0",
          2,
        );
      tron(g, x, y - k * 0.12, k * 0.07, "#ff4f8a", 1.6);
    },
    sen(g, x, y, k) {
      for (const [d, m] of [
        [0.24, "#f58ab5"],
        [0.13, "#ffb3d0"],
      ])
        for (const h of [-1, 1])
          hinh(
            g,
            [
              [x, y],
              [x + h * d * k, y - k * 0.12],
              [x + h * d * 0.7 * k, y - k * 0.3],
            ],
            m,
            1.6,
          );
      tron(g, x, y - k * 0.16, k * 0.09, "#ffe0ec", 1.6, k * 0.17);
    },
    long(g, x, y, k, t) {
      const l = S(t * 3) * k * 0.04;
      hop(g, x - k * 0.38, y - k * 0.6, k * 0.05, k * 0.6, 1, "#8a5636", 1.5);
      hop(g, x - k * 0.62, y - k * 0.6, k * 0.29, k * 0.045, 1, "#8a5636", 1.5);
      const q = g.createRadialGradient(x - k * 0.58 + l, y - k * 0.4, 0, x - k * 0.58 + l, y - k * 0.4, k * 0.5);
      q.addColorStop(0, "rgba(255,190,90,.55)");
      q.addColorStop(1, "rgba(255,190,90,0)");
      g.fillStyle = q;
      g.fillRect(x - k * 1.1, y - k * 0.9, k, k);
      tron(g, x - k * 0.58 + l, y - k * 0.4, k * 0.12, "#ff5a3c", 1.6, k * 0.15);
      hop(g, x - k * 0.64 + l, y - k * 0.57, k * 0.12, k * 0.04, 1, "#ffd24a", 1);
      hop(g, x - k * 0.64 + l, y - k * 0.27, k * 0.12, k * 0.04, 1, "#ffd24a", 1);
    },
  };
  // Mỗi hình chụp sẵn hai bản: mặt trên và lớp hông tối.
  const KHO = new Map();
  function hinhXe(khoa, f) {
    let h = KHO.get(khoa);
    if (h) return h;
    const CO = BVThat.co ? 320 : 192;
    const moi = () => {
        const c = document.createElement("canvas");
        c.width = c.height = CO;
        const g = c.getContext("2d");
        g.translate(CO / 2, CO / 2);
        g.scale((1.35 * CO) / 192, (1.35 * CO) / 192);
        return [c, g];
      },
      [a, ga] = moi(),
      [b, gb] = moi();
    f(ga);
    if (BVThat.co) BVThat.son(a);
    gb.setTransform(1, 0, 0, 1, 0, 0);
    gb.drawImage(a, 0, 0);
    gb.globalCompositeOperation = "source-atop";
    gb.fillStyle = "rgba(32,16,34,.62)";
    gb.fillRect(0, 0, CO, CO);
    h = [a, b];
    KHO.set(khoa, h);
    return h;
  }
  const chong = (g, [a, b], x, y, n, co, day, cao) => {
    const t = (im, yy) => {
      g.save();
      g.translate(x, yy);
      g.rotate(n);
      g.drawImage(im, -co / 2, -co / 2, co, co);
      g.restore();
    };
    for (let i = 0; i < day; i += 1.5) t(b, y - cao - i);
    t(a, y - cao - day);
  };
  // Vẽ một xe tại (x, y) điểm ảnh, T là số điểm ảnh một ô.
  function xe(g, X, son, x, y, h, n, T, giat = 0, doGan = "", t = 0) {
    const goc = D.SON[son]?.[1] || X.mau,
      m = BVThat.co ? pha(goc, "#6a6256", 0.26) : goc, // sơn ngoài trời xỉn hơn
      k = X.hinh + m,
      co = T * 1.72,
      d = T * 0.13;
    g.fillStyle = "rgba(25,12,28,.3)";
    g.beginPath();
    g.ellipse(x + T * 0.06, y + T * 0.1, T * 0.52, T * 0.42, 0, 0, HET);
    g.fill();
    chong(
      g,
      hinhXe("t" + k, (c) => than(c, X, m, X.mau2)),
      x,
      y,
      h,
      co,
      d,
      0,
    );
    chong(
      g,
      hinhXe("p" + k, (c) => thap(c, X, m, X.mau2)),
      x - C(n) * giat * T * 0.12,
      y - S(n) * giat * T * 0.12,
      n,
      co * 0.92,
      T * 0.12,
      d,
    );
    DO_GAN[doGan]?.(g, x - C(n) * T * 0.1, y - T * 0.42, T, t);
  }
  // Ảnh xe đứng yên cho các bảng chọn.
  const ANH = new Map();
  function anh(ma, son = 0, co = 160, doGan = "") {
    const k = ma + son + co + doGan;
    if (!ANH.has(k)) {
      const c = document.createElement("canvas");
      c.width = c.height = co;
      xe(c.getContext("2d"), D.XE[ma], son, co * 0.47, co * 0.58, 0.45, 0.45, co * 0.58, 0, doGan);
      ANH.set(k, c.toDataURL("image/webp", 0.92));
    }
    return ANH.get(k);
  }
  return {
    xe,
    anh,
    hinhXe,
    chong,
    cua,
    boSat,
    truPhao,
    // đổi mức đồ hoạ: chụp lại mọi hình
    xoaKho() {
      KHO.clear();
      ANH.clear();
    },
  };
})();
