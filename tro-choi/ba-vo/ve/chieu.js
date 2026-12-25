// Bá Vô: hình riêng của từng chiến xa: đạn (DAN), vật rơi từ trên xuống (ROI), vụ nổ (NO), tuyệt chiêu ô số 3 (CHIEU).
// Mọi hình vẽ quanh gốc 0,0 theo đơn vị một ô đất. k chạy từ 0 tới 1 trong lúc diễn, t là giây.
window.BVChieu = (() => {
  const { HET, NET, hinh, tron, hop } = BVNet,
    C = Math.cos,
    S = Math.sin,
    N = 0.045;
  const le = (i) => {
      const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
      return v - Math.floor(v);
    }, // số lẻ cố định theo i, để hình không nhảy loạn mỗi khung
    so = (n) => Math.max(3, Math.ceil(n * MucHinh.hat)),
    net = (g, mau, day, d) => {
      g.strokeStyle = mau;
      g.lineWidth = day;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      d.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    },
    vong = (g, r, mau, day, a = 0, b = HET) => {
      g.strokeStyle = mau;
      g.lineWidth = day;
      g.beginPath();
      g.arc(0, 0, Math.max(0, r), a, b);
      g.stroke();
    },
    luoiHai = (g, r, mau, vien) => {
      g.beginPath();
      g.arc(0, 0, r, -1, 1);
      g.quadraticCurveTo(r * 0.98, 0, r * C(1), -r * S(1));
      g.fillStyle = mau;
      g.fill();
      g.lineWidth = N;
      g.strokeStyle = vien;
      g.stroke();
    },
    // gai nhọn mọc từ tâm ra n hướng
    gai = (g, n, r, rong, mau, a0 = 0) => {
      for (let i = 0; i < n; i++) {
        const a = a0 + (i * HET) / n,
          d = r * (0.75 + le(i) * 0.35);
        hinh(
          g,
          [
            [C(a + rong) * r * 0.3, S(a + rong) * r * 0.3],
            [C(a) * d, S(a) * d],
            [C(a - rong) * r * 0.3, S(a - rong) * r * 0.3],
          ],
          Array.isArray(mau) ? mau[i % mau.length] : mau,
          N * 0.7,
        );
      }
    },
    nut = (g, r, mau, day = 0.07) => {
      for (let i = 0; i < 7; i++) {
        const a = (i * HET) / 7 + le(i) * 0.5;
        net(g, mau, day, [
          [C(a) * r * 0.2, S(a) * r * 0.2],
          [C(a + 0.18) * r * 0.6, S(a + 0.18) * r * 0.6],
          [C(a - 0.05) * r, S(a - 0.05) * r],
        ]);
      }
    };

  // Đạn, đầu quay về +x.
  const DAN = {
    trau(g) {
      hop(g, -0.18, -0.13, 0.24, 0.26, 0.05, "#c8452f", N);
      hinh(
        g,
        [
          [0.06, -0.13],
          [0.27, 0],
          [0.06, 0.13],
        ],
        "#ffcf5a",
        N,
      );
      hop(g, -0.1, -0.13, 0.05, 0.26, 0, "#ffcf5a", 0);
    },
    kiem(g) {
      hinh(
        g,
        [
          [0.46, 0],
          [0.05, -0.08],
          [-0.22, 0],
          [0.05, 0.08],
        ],
        "#d8f1ff",
        N,
      );
      hinh(
        g,
        [
          [-0.1, 0],
          [-0.3, -0.15],
          [-0.23, 0],
          [-0.3, 0.15],
        ],
        "#2f7fd8",
        N,
      );
    },
    ong(g) {
      tron(g, -0.04, 0, 0.13, "#f5a71c", N, 0.09);
      hop(g, -0.07, -0.085, 0.05, 0.17, 0, "#3a2a1a", 0);
      hinh(
        g,
        [
          [0.07, -0.05],
          [0.24, 0],
          [0.07, 0.05],
        ],
        "#3a2a1a",
        0,
      );
    },
    rua(g) {
      tron(g, 0, 0, 0.18, "rgba(205,255,225,.75)", N);
      tron(g, -0.05, -0.07, 0.05, "#fff", 0);
    },
    nhim(g, t) {
      g.rotate(t * 5);
      for (let i = 0; i < 6; i++) {
        g.rotate(HET / 6);
        net(g, "#3a7fb0", 0.09, [
          [0, 0],
          [0.21, 0],
        ]);
        net(g, "#eafaff", 0.05, [
          [0, 0],
          [0.21, 0],
        ]);
      }
      tron(g, 0, 0, 0.07, "#fff", 0);
    },
    cu(g) {
      g.beginPath();
      g.moveTo(0.28, 0);
      g.quadraticCurveTo(0, -0.2, -0.24, -0.04);
      g.quadraticCurveTo(-0.02, 0.17, 0.28, 0);
      g.fillStyle = "#7a62c0";
      g.fill();
      g.lineWidth = N;
      g.strokeStyle = NET;
      g.stroke();
      net(g, "#ffd84a", 0.03, [
        [-0.3, 0.01],
        [0.2, 0],
      ]);
    },
    ngua(g, t, vien) {
      g.translate(-0.12, 0);
      luoiHai(g, 0.36, "#b8ea5a", vien);
    },
    voi(g, t) {
      tron(g, 0, 0, 0.19, "#4a4450", N);
      tron(g, -0.05, -0.07, 0.05, "#a79fae", 0);
      tron(g, -0.2, -0.08, 0.05 + 0.03 * S(t * 40), "#ffcf4a", 0);
    },
    nhong(g, t) {
      const q = 0.03 * S(t * 18);
      tron(g, 0, 0, 0.17 + q, "#b6ff5a", N, 0.15 - q);
      tron(g, -0.22, 0.04, 0.06, "#b6ff5a", N * 0.7);
      tron(g, 0.04, -0.05, 0.04, "#f2ffd8", 0);
    },
    tho(g, t) {
      g.rotate(t * 9);
      hinh(
        g,
        [0, 1, 2, 3, 4, 5].map((i) => [C((i * HET) / 6) * 0.19, S((i * HET) / 6) * 0.19]),
        "#e8c22e",
        N,
      );
      tron(g, 0, 0, 0.075, "#4a4a52", 0);
    },
    sao(g, t) {
      const d = 0.4 + 0.08 * S(t * 50);
      hinh(
        g,
        [
          [-0.2, -0.07],
          [-d, 0],
          [-0.2, 0.07],
        ],
        "#ffb13a",
        0,
      );
      hop(g, -0.22, -0.08, 0.36, 0.16, 0.06, "#fff", N);
      hinh(
        g,
        [
          [0.13, -0.08],
          [0.3, 0],
          [0.13, 0.08],
        ],
        "#e4574c",
        N,
      );
    },
    soc(g, t) {
      tron(g, 0, 0, 0.11, "#eaffff", N);
      for (let i = 0; i < 3; i++) {
        g.rotate(HET / 3 + Math.floor(t * 20) * 0.9);
        net(g, "#35c8ff", 0.05, [
          [0.08, 0],
          [0.17, 0.07],
          [0.19, -0.05],
          [0.29, 0.02],
        ]);
      }
    },
    nhen(g, t) {
      g.rotate(t * 4);
      tron(g, 0, 0, 0.16, "#f2f6ff", N);
      for (const n of [0, 1, 2]) {
        g.rotate(HET / 6);
        net(g, n ? "#93a3c4" : "#6f80a4", 0.025, [
          [-0.15, 0],
          [0.15, 0],
        ]);
      }
    },
    chuon(g, t) {
      g.rotate(t * 16);
      for (const a of [0, 1, 2, 3]) {
        g.rotate(HET / 4);
        g.beginPath();
        g.ellipse(0.16, 0, 0.14, 0.055, 0.25, 0, HET);
        g.fillStyle = a & 1 ? "#ffd0f0" : "#8fe8f2";
        g.fill();
        g.lineWidth = N * 0.7;
        g.strokeStyle = NET;
        g.stroke();
      }
      tron(g, 0, 0, 0.06, "#1f9fb0", 0);
    },
    te(g, t) {
      g.rotate(t * 8);
      hinh(
        g,
        [0, 1, 2, 3, 4, 5, 6].map((i) => [C((i * HET) / 7) * (0.15 + le(i) * 0.06), S((i * HET) / 7) * (0.15 + le(i) * 0.06)]),
        "#c79358",
        N,
      );
      net(g, "#f3dcae", 0.04, [
        [-0.08, -0.03],
        [0.02, 0.03],
        [0.09, -0.02],
      ]);
    },
    dom(g, t) {
      tron(g, 0, 0, 0.27 + 0.04 * S(t * 12), "rgba(232,255,106,.28)", 0);
      tron(g, 0, 0, 0.12, "#e8ff6a", N);
      tron(g, -0.03, -0.03, 0.05, "#fff", 0);
    },
  };

  // Vật rơi xuống trước khi nổ, vẽ đúng chỗ nó đang ở trên cao. Xe không có tên ở đây rơi bom thường.
  Object.assign(DAN, {
    coc(g) {
      tron(g, 0, 0, 0.17, "#8c4a34", N, 0.15);
      tron(g, 0.03, -0.05, 0.05, "#e8c86a", 0);
      tron(g, -0.07, 0.04, 0.035, "#e8c86a", 0);
    },
    muc(g, t) {
      tron(g, 0, 0, 0.16, "#3a2a66", N, 0.13);
      for (let i = 0; i < 3; i++)
        net(g, "#3a2a66", 0.05, [
          [-0.1, (i - 1) * 0.07],
          [-0.32, (i - 1) * 0.1 + 0.04 * S(t * 18 + i * 2)],
        ]);
      tron(g, 0.05, -0.04, 0.04, "#ffb0c8", 0);
    },
    ga(g) {
      g.translate(-0.08, 0);
      luoiHai(g, 0.24, "#f2b632", NET);
    },
    sau(g) {
      for (const d of [-1, 1])
        hinh(
          g,
          [
            [-0.16, d * 0.02],
            [-0.05, d * 0.17],
            [0.27, d * 0.03],
          ],
          "#fff3d6",
          N,
        );
    },
    noc(g, t) {
      g.rotate(t * 6);
      gai(g, 8, 0.27, 0.35, "#fff3d6");
      tron(g, 0, 0, 0.14, "#e0a13c", N);
    },
    gai(g) {
      hinh(
        g,
        [
          [0.2, 0],
          [-0.14, -0.06],
          [-0.14, 0.06],
        ],
        "#fff3d6",
        N * 0.7,
      );
    },
    rong(g, t) {
      const r = 0.2 + 0.05 * S(t * 30);
      tron(g, -0.12, 0, r + 0.08, "rgba(255,90,40,.5)", 0, r);
      tron(g, 0, 0, r, "#ff8a2f", 0, r * 0.8);
      tron(g, 0.05, 0, r * 0.5, "#fff3b0", 0);
    },
    seu(g, t) {
      g.rotate(t * 14);
      tron(g, 0, 0, 0.27, "#fff", N, 0.07);
      tron(g, 0.18, 0, 0.09, "#d23a3a", 0, 0.05);
      tron(g, -0.18, 0, 0.09, "#33313a", 0, 0.05);
    },
    dien(g, t) {
      tron(g, 0, 0, 0.19, "rgba(255,228,92,.35)", 0);
      const q = Math.floor(t * 22) & 1 ? 0.1 : -0.1;
      for (const [m, d] of [
        ["#3b5fc4", 0.13],
        ["#ffe45c", 0.07],
      ])
        net(g, m, d, [
          [-0.26, q],
          [-0.08, -q],
          [0.08, q],
          [0.26, 0],
        ]);
    },
    quai(g) {
      tron(g, 0, 0, 0.17, "#ffb84a", N);
      tron(g, 0, 0, 0.09, "#fff3b0", 0);
    },
  });
  const ROI = {
    voi(g) {
      hinh(
        g,
        [
          [-0.17, -0.3],
          [-0.24, -0.55],
          [0.24, -0.55],
          [0.17, -0.3],
        ],
        "#ff8a5a",
        N,
      );
      tron(g, 0, 0, 0.24, "#5a5564", N, 0.36);
      tron(g, -0.08, -0.12, 0.05, "#c9c4d2", 0, 0.1);
    },
    sao(g, t) {
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.24;
        hinh(
          g,
          [
            [x - 0.24, -0.2],
            [x * 0.5 + 0.1 * S(t * 25 + i), -1.7 - 0.6 * le(i)],
            [x + 0.24, -0.2],
          ],
          i & 1 ? "#ffcf4a" : "#ff6a2f",
          0,
        );
      }
      hinh(
        g,
        Array.from({ length: 9 }, (_, i) => {
          const r = 0.62 + le(i) * 0.2,
            a = (i * HET) / 9 + t * 2;
          return [C(a) * r, S(a) * r];
        }),
        "#6a3a34",
        N * 1.5,
      );
      tron(g, -0.18, 0.12, 0.17, "#ff8a3a", 0);
      tron(g, 0.22, -0.14, 0.12, "#ff8a3a", 0);
    },
    nhim(g) {
      hinh(
        g,
        [
          [0, 0.5],
          [-0.24, -0.15],
          [0, -0.5],
          [0.24, -0.15],
        ],
        "#bfeaff",
        N,
      );
      hinh(
        g,
        [
          [0, 0.4],
          [-0.06, -0.15],
          [0, -0.4],
        ],
        "#fff",
        0,
      );
    },
    nhong(g) {
      hinh(
        g,
        [
          [0, -0.55],
          [-0.24, 0],
          [0.24, 0],
        ],
        "#b6ff5a",
        N,
      );
      tron(g, 0, 0.06, 0.26, "#b6ff5a", N);
      tron(g, -0.08, 0, 0.07, "#f2ffd8", 0);
    },
    nhen(g, t) {
      g.scale(1.6, 1.6);
      DAN.nhen(g, t);
    },
    muc(g, t) {
      for (let i = 0; i < 5; i++) tron(g, 0.13 * C(t * 5 + i * 1.26), 0.13 * S(t * 5 + i * 1.26), 0.17, i & 1 ? "#2b2050" : "#5a4690", 0);
    },
    soc: () => {}, // sét đánh xuống một nhát, không có vật rơi
    dien(g, t) {
      g.scale(1.8, 1.8);
      DAN.dien(g, t);
    },
  };

  // Vụ nổ: r là bán kính trúng đòn, mau là màu hạt văng.
  const NO = {
    soc: {
      lanh: 1, // không để lại vết cháy và khói đen
      mau: ["#eaffff", "#7cf3ff", "#ffe04a"],
      ve(g, k, r) {
        for (const [m, d] of [
          ["#35c8ff", 0.26],
          ["#f2ffff", 0.11],
        ])
          net(
            g,
            m,
            d * (1 - k),
            Array.from({ length: 8 }, (_, i) => [i === 7 ? 0 : (le(i + Math.floor(k * 5) * 9) - 0.5) * 0.9, -7 + i]),
          );
        nut(g, r * 0.9, "#7cf3ff", 0.07 * (1 - k));
      },
    },
    sao: {
      mau: ["#ffcf4a", "#ff6a2f", "#6a3a34", "#fff3b0"],
      ve(g, k, r) {
        nut(g, r * Math.min(1, k * 4), "#ff6a2f", 0.13 * (1 - k));
        gai(g, 11, r * (0.45 + k * 0.6), 0.2, ["#ffcf4a", "#ff7a2f"], 0.2);
        tron(g, 0, 0, r * 0.4 * (1 - k), "#fff3b0", 0);
      },
    },
    voi: {
      mau: ["#ffcf4a", "#ff7a2f", "#8a6a48", "#d8c6a4"],
      ve(g, k, r) {
        gai(g, 9, r * (0.6 + k * 0.45), 0.24, "#ff8a3a");
        gai(g, 9, r * (0.4 + k * 0.3), 0.24, "#fff3b0", 0.35);
      },
    },
    nhim: {
      lanh: 1,
      mau: ["#fff", "#bfeaff", "#8fd8ff"],
      ve(g, k, r) {
        const n = so(r * 7),
          cao = Math.min(1, k * 5) * (k > 0.7 ? 1 : 0.95);
        // gai băng mọc thẳng đứng, chỗ xa mọc sau
        for (let i = 0; i < n; i++) {
          const a = i * 2.4,
            d = r * 0.92 * Math.sqrt((i + 0.5) / n),
            h = (0.75 + le(i) * 0.75) * Math.max(0, Math.min(1, cao * 1.6 - (d / r) * 0.6)),
            x = C(a) * d,
            y = S(a) * d;
          hinh(
            g,
            [
              [x - 0.22, y],
              [x + (le(i + 50) - 0.5) * 0.25, y - h],
              [x + 0.22, y],
            ],
            i & 1 ? "#bfeaff" : "#e9fbff",
            N * 0.7,
          );
        }
      },
    },
    nhong: {
      mau: ["#c8ff5a", "#7fc92f", "#c23f8a"],
      ve(g, k, r) {
        for (let i = 0; i < 8; i++) {
          const a = (i * HET) / 8 + le(i),
            d = r * (0.25 + k * 0.7);
          tron(g, C(a) * d, S(a) * d - S(k * Math.PI) * 0.6, 0.26 * (1 - k * 0.7), "#b6ff5a", N);
        }
      },
    },
    trau: {
      mau: ["#d8c6a4", "#a98a66", "#ffcf5a"],
      ve(g, k, r) {
        nut(g, r * Math.min(1, k * 5), "rgba(60,35,30,.85)", 0.13);
        vong(g, r * k, "#ffcf5a", 0.2 * (1 - k));
      },
    },
    te: {
      mau: ["#f3dcae", "#a9713d", "#d8c6a4"],
      ve(g, k, r) {
        g.rotate(k * 7);
        for (const a of [0, HET / 3, (HET * 2) / 3]) vong(g, r * 0.85, "#c79358", 0.34 * (1 - k), a, a + 1.4);
      },
    },
    ngua: {
      mau: ["#b8ea5a", "#7bb32e", "#fff"],
      ve(g, k, r) {
        g.rotate(k * 5);
        for (const a of [0, 1]) {
          g.rotate((a * HET) / 2);
          luoiHai(g, r * 0.95, "#b8ea5a", "#24401a");
        }
      },
    },
    nhen: { mau: ["#fff", "#cfd9ee"], ve: (g, k, r) => gai(g, 8, r * (0.4 + k * 0.6), 0.07, "#f2f6ff") },
  };

  // Tuyệt chiêu. lau: số giây diễn. theo: đi theo xe. xoay: quay theo hướng nòng lúc bấm.
  Object.assign(NO, {
    // thùng pháo: quầng lửa phồng lên, mảnh thép văng
    thung: {
      mau: ["#fff3b0", "#ffb02e", "#ff5a2a", "#4a3038"],
      ve(g, k, r) {
        tron(g, 0, -k * 0.5, r * (0.35 + k * 0.6), `rgba(255,${Math.round(190 - k * 130)},60,${0.75 * (1 - k)})`, 0);
        tron(g, 0, -k * 0.6, r * (0.2 + k * 0.35), `rgba(255,246,190,${0.9 * (1 - k)})`, 0);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + le(i),
            d = r * (0.3 + k * 1.1);
          hinh(
            g,
            [
              [C(a) * d, S(a) * d - k * 0.6],
              [C(a + 0.1) * (d + 0.22), S(a + 0.1) * (d + 0.22) - k * 0.6],
              [C(a - 0.12) * (d + 0.16), S(a - 0.12) * (d + 0.16) - k * 0.6],
            ],
            "#c8402e",
            N * 0.6,
          );
        }
      },
    },
    sau: {
      mau: ["#d9d08a", "#4f7a3a", "#fff"],
      lanh: 1,
      ve(g, k, r) {
        g.rotate(k * 6);
        for (const a of [0, HET / 3, (HET * 2) / 3]) vong(g, r * 0.8, "#4f7a3a", 0.3 * (1 - k), a, a + 1.3);
        gai(g, 6, r * 0.9, 0.1, "#fff3d6");
      },
    },
    noc: { mau: ["#fff3d6", "#e0a13c"], lanh: 1, ve: (g, k, r) => gai(g, 14, r * (0.5 + k * 0.6), 0.1, "#fff3d6") },
    rong: {
      mau: ["#fff3b0", "#ffb02e", "#ff5a2a"],
      lanh: 1, // vệt lửa nổ liền năm lần, có khói nữa thì che mất lửa
      ve(g, k, r) {
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + le(i),
            d = r * (0.25 + k * 0.6);
          tron(g, C(a) * d, S(a) * d - k * 0.4, r * 0.34 * (1 - k), i & 1 ? "#ff6a2f" : "#ffb02e", 0);
        }
        tron(g, 0, 0, r * 0.35 * (1 - k), "#fff3b0", 0);
      },
    },
    seu: { mau: ["#fff", "#d23a3a", "#33313a"], lanh: 1, ve: (g, k, r) => vong(g, r * (0.4 + k * 0.6), "#fff", 0.16 * (1 - k)) },
    dien: { mau: ["#ffe45c", "#e6f0ff", "#3b5fc4"], lanh: 1, ve: (g, k, r) => nut(g, r * (0.6 + k * 0.4), "#ffe45c", 0.1 * (1 - k)) },
    coc: {
      mau: ["#d9b57a", "#a9713d", "#fff0c8"],
      lanh: 1,
      ve(g, k, r) {
        for (const q of [0.5, 0.78, 1]) vong(g, r * q * (0.4 + k * 0.6), `rgba(232,200,106,${1 - k})`, 0.09 * (1 - k) + 0.02);
        nut(g, r * 0.9, `rgba(60,34,26,${0.7 * (1 - k)})`, 0.06);
      },
    },
    muc: {
      mau: ["#2b2050", "#5a4690", "#ffb0c8"],
      lanh: 1,
      ve(g, k, r) {
        for (let i = 0; i < 9; i++) {
          const a = (i * HET) / 9 + le(i) * 0.4;
          tron(g, C(a) * r * (0.3 + k * 0.65), S(a) * r * (0.3 + k * 0.65), r * 0.2 * (1 - k * 0.6), `rgba(58,42,102,${0.8 * (1 - k)})`, 0);
        }
      },
    },
  });
  const canh = (g, a, dai, mau) => {
    g.save();
    g.rotate(a);
    g.beginPath();
    g.ellipse(dai * 0.6, 0, dai * 0.6, dai * 0.17, 0, 0, HET);
    g.fillStyle = mau;
    g.fill();
    g.lineWidth = N;
    g.strokeStyle = "rgba(255,255,255,.9)";
    g.stroke();
    g.restore();
  };
  const CHIEU = {
    trau: {
      lau: 0.42,
      theo: 1,
      xoay: 1,
      ve(g, k, t) {
        for (let i = 0; i < 4; i++)
          tron(g, -0.8 - i * 0.55, (le(i + Math.floor(t * 14)) - 0.5) * 0.8, 0.34 - i * 0.05, "rgba(216,198,164,.6)", 0);
        for (const d of [1, -1]) {
          g.beginPath();
          g.moveTo(0.35, d * 0.28);
          g.quadraticCurveTo(0.7, d * 0.95, 1.45, d * 0.5);
          g.quadraticCurveTo(0.95, d * 0.55, 0.75, d * 0.1);
          g.closePath();
          g.fillStyle = "#ffcf5a";
          g.fill();
          g.lineWidth = N * 1.3;
          g.strokeStyle = NET;
          g.stroke();
        }
      },
    },
    kiem: {
      lau: 0.7,
      xoay: 1,
      ve(g, k, t) {
        const r = 0.62 * (1 - k) + 0.04;
        hop(g, 0.7, -r, 13, r * 2, r, "rgba(47,127,216,.4)", 0);
        hop(g, 0.7, -r * 0.55, 13, r * 1.1, r * 0.5, "rgba(140,215,255,.75)", 0);
        hop(g, 0.7, -r * 0.2, 13, r * 0.4, r * 0.2, "#fff", 0);
        for (let i = 0; i < so(12); i++)
          tron(g, 1 + ((le(i) * 13 + t * 9) % 12.5), S(i * 2 + t * 9) * (r + 0.15), 0.09, "rgba(230,248,255,.9)", 0);
      },
    },
    ong: {
      lau: 5,
      theo: 1,
      ve(g, k, t) {
        for (let i = 0; i < so(9); i++) {
          const a = t * (3 + le(i) * 2) + i * 1.7,
            r = 0.85 + 0.25 * S(t * 4 + i * 2);
          g.save();
          g.translate(C(a) * r, S(a) * r * 0.8 - 0.25);
          g.rotate(a + HET / 4);
          for (const d of [1, -1]) tron(g, -0.02, d * 0.08, 0.07, "rgba(255,255,255,.8)", 0, 0.04 + 0.03 * S(t * 60));
          tron(g, 0, 0, 0.11, "#f5a71c", N * 0.7, 0.075);
          hop(g, -0.03, -0.07, 0.045, 0.14, 0, "#3a2a1a", 0);
          g.restore();
        }
      },
    },
    rua: {
      lau: 1.7,
      ve(g, k, t) {
        g.globalAlpha = Math.min(1, (1 - k) * 3, k * 6);
        for (let i = 0; i < so(60); i++) {
          const a = i * 2.4,
            r = 6.8 * Math.sqrt(le(i)),
            y = ((le(i + 99) + t * 1.7) % 1) * 2.6 - 2.6;
          net(g, "#a8ffce", 0.05, [
            [C(a) * r, S(a) * r + y],
            [C(a) * r, S(a) * r + y + 0.35],
          ]);
        }
        for (let i = 0; i < 6; i++) tron(g, (i - 2.5) * 0.42, -2.1 - 0.2 * S(i * 1.3), 0.4, "rgba(233,255,225,.95)", 0);
      },
    },
    cu: {
      lau: 0.8,
      ve(g, k) {
        g.globalAlpha = 1 - k;
        tron(g, 0, 0, 1 + 4 * k, "rgba(45,30,95,.4)", 0);
        g.translate(0, -1.5);
        g.beginPath();
        g.arc(0, 0, 0.75, 0.6, HET - 0.6);
        g.quadraticCurveTo(-0.1, 0, 0.75 * C(0.6), 0.75 * S(0.6));
        g.fillStyle = "#ffd84a";
        g.fill();
        g.lineWidth = N;
        g.strokeStyle = NET;
        g.stroke();
      },
    },
    ngua: {
      lau: 0.45,
      xoay: 1,
      ve(g, k) {
        g.globalAlpha = 1 - k * k;
        for (const a of [-0.45, 0, 0.45]) {
          g.save();
          g.rotate(a);
          g.translate(k * 1.6, 0);
          luoiHai(g, 1.5, "rgba(184,234,90,.85)", "#24401a");
          g.restore();
        }
      },
    },
    voi: {
      lau: 0.7,
      ve(g, k) {
        g.globalAlpha = 1 - k;
        for (let i = 0; i < 6; i++)
          tron(g, (le(i) - 0.5) * 0.9, -0.6 - k * (1.6 + le(i + 9)), 0.28 + k * 0.35, i & 1 ? "#d8d2c6" : "#a7a0b0", 0);
        for (let i = 0; i < 3; i++)
          net(g, "#ff8a5a", 0.12, [
            [(i - 1) * 0.3, -1 - k * 5],
            [(i - 1) * 0.3, -1.7 - k * 6],
          ]);
      },
    },
    tho: {
      lau: 0.8,
      ve(g, k) {
        g.globalAlpha = Math.min(1, (1 - k) * 2);
        const r = 1.9 * Math.min(1, k * 3);
        for (let i = -2; i <= 2; i++) {
          net(g, "#8fd0ff", 0.04, [
            [-r, (i * r) / 2],
            [r, (i * r) / 2],
          ]);
          net(g, "#8fd0ff", 0.04, [
            [(i * r) / 2, -r],
            [(i * r) / 2, r],
          ]);
        }
        g.translate(0, -1.4);
        g.rotate(-0.9 + Math.abs(S(k * 9)) * 1.1);
        hop(g, -0.06, -0.1, 0.12, 0.8, 0.04, "#8a5636", N);
        hop(g, -0.32, -0.28, 0.64, 0.28, 0.05, "#e8c22e", N);
      },
    },
    nhen: {
      lau: 0.6,
      xoay: 1,
      ve(g, k) {
        g.globalAlpha = 1 - k;
        const r = 1 + k * 7,
          n = 7,
          goc = (i) => (i / (n - 1) - 0.5) * 0.9;
        for (let i = 0; i < n; i++)
          net(g, "#f2f6ff", 0.05, [
            [0.5, 0],
            [C(goc(i)) * r, S(goc(i)) * r],
          ]);
        for (const q of [0.35, 0.6, 0.85]) vong(g, r * q, "#f2f6ff", 0.045, -0.45, 0.45);
      },
    },
    chuon: {
      lau: 5,
      theo: 1,
      ve(g, k, t) {
        g.globalAlpha = 0.55;
        const v = 0.16 * S(t * 45);
        g.translate(0, -0.25);
        for (const [a, d] of [
          [0.35, 1.25],
          [-0.3, 1.4],
        ]) {
          canh(g, a + v, d, "#ffd0f0");
          canh(g, Math.PI - a - v, d, "#8fe8f2");
        }
      },
    },
    te: {
      lau: 0.5,
      theo: 1,
      xoay: 1,
      ve(g, k, t) {
        for (let i = 1; i < 5; i++) tron(g, -i * 0.5, (le(i + Math.floor(t * 14)) - 0.5) * 0.7, 0.32 - i * 0.04, "rgba(216,198,164,.6)", 0);
        g.rotate(t * 20);
        tron(g, 0, 0, 0.75, "#a9713d", N * 1.5);
        for (let i = 0; i < 6; i++) {
          g.rotate(HET / 6);
          g.beginPath();
          g.arc(0.42, 0, 0.27, -1.3, 1.3);
          g.fillStyle = i & 1 ? "#c79358" : "#f3dcae";
          g.fill();
          g.lineWidth = N;
          g.strokeStyle = NET;
          g.stroke();
        }
      },
    },
    ga: {
      lau: 0.42,
      theo: 1,
      xoay: 1,
      ve(g, k) {
        for (const a of [-0.3, 0.3]) {
          g.save();
          g.rotate(a);
          g.translate(0.2 + k * 0.5, 0);
          luoiHai(g, 0.95, "rgba(242,182,50,.9)", NET);
          g.restore();
        }
        for (let i = 0; i < 5; i++) tron(g, -0.6 - i * 0.4, (le(i) - 0.5) * 0.9, 0.17, i & 1 ? "#b5281e" : "#f2b632", 0, 0.06);
      },
    },
    sau: {
      lau: 4,
      theo: 1,
      ve(g, k, t) {
        g.rotate(t * 11);
        for (let i = 0; i < 3; i++) {
          g.rotate(HET / 3);
          vong(g, 1.7, "rgba(79,122,58,.7)", 0.28, 0, 1.2);
          vong(g, 1.25, "rgba(217,208,138,.7)", 0.12, 0.3, 1.4);
        }
      },
    },
    noc: {
      lau: 0.6,
      theo: 1,
      ve(g, k) {
        const r = 1.3 * S(k * Math.PI);
        gai(g, 14, r * 1.4, 0.12, "#fff3d6");
        tron(g, 0, 0, r * 0.8, "#e0a13c", N * 1.5);
      },
    },
    rong: {
      lau: 1.3,
      theo: 1,
      ve(g, k, t) {
        for (let i = 0; i < so(8); i++) {
          const a = t * 6 + (i * HET) / 8;
          tron(g, C(a) * 0.85, S(a) * 0.7 - 0.2, 0.17 + 0.05 * S(t * 20 + i), i & 1 ? "rgba(255,106,47,.8)" : "rgba(255,194,61,.8)", 0);
        }
      },
    },
    seu: {
      lau: 0.9,
      theo: 1,
      ve(g, k) {
        g.globalAlpha = 0.8 * (1 - k);
        g.translate(0, -0.3);
        for (const a of [0.3, 0, -0.3]) {
          canh(g, a - k * 0.8, 1.7, a ? "#fff" : "#d23a3a");
          canh(g, Math.PI - a + k * 0.8, 1.7, a ? "#fff" : "#d23a3a");
        }
      },
    },
    dien: {
      lau: 0.7,
      theo: 1,
      ve(g, k) {
        g.rotate(Math.floor(k * 8));
        nut(g, 1.7, "#3b5fc4", 0.16 * (1 - k));
        nut(g, 1.7, "#ffe45c", 0.08 * (1 - k));
      },
    },
    coc: {
      lau: 0.9,
      ve(g, k) {
        // mây kéo tới và vạch gió hút theo cú nhảy
        g.globalAlpha = Math.min(1, (1 - k) * 2);
        for (let i = 0; i < 5; i++)
          tron(g, (i - 2) * 0.55, -2.6 - le(i) * 0.4, 0.45 + le(i + 3) * 0.2, i & 1 ? "#7f8ba0" : "#9aa6ba", 0, 0.32);
        for (let i = 0; i < 4; i++)
          net(g, "#fff0c8", 0.07, [
            [(i - 1.5) * 0.35, 0.2 - k * 1.2],
            [(i - 1.5) * 0.35, 0.9 - k * 0.8],
          ]);
        net(g, "#ffe27a", 0.09, [
          [0.2, -2.3],
          [-0.1, -1.7],
          [0.2, -1.6],
          [-0.15, -0.9],
        ]);
      },
    },
    muc: {
      lau: 0.8,
      ve(g, k, t) {
        g.globalAlpha = 1 - k;
        for (let i = 0; i < 8; i++) {
          const a = (i * HET) / 8 + k * 2;
          net(
            g,
            i & 1 ? "#ffb0c8" : "#6a4fa8",
            0.14 * (1 - k) + 0.03,
            Array.from({ length: 6 }, (_, j) => [
              C(a + j * 0.22) * (0.3 + j * 0.32 * (0.5 + k)),
              S(a + j * 0.22) * (0.3 + j * 0.32 * (0.5 + k)),
            ]),
          );
        }
      },
    },
    dom: {
      lau: 1.8,
      ve(g, k, t) {
        g.globalAlpha = Math.min(1, (1 - k) * 2.5);
        for (let i = 0; i < so(16); i++) {
          const a = i * 2.4,
            r = 0.8 + 4.8 * Math.sqrt(le(i)),
            x = C(a) * r + 0.12 * S(t * 3 + i),
            y = S(a) * r - k * (1.2 + le(i + 7) * 1.4);
          tron(g, x, y, 0.42, "rgba(255,216,106,.25)", 0);
          hop(g, x - 0.14, y - 0.18, 0.28, 0.36, 0.09, i & 1 ? "#ff8a5a" : "#ffd86b", N * 0.7);
          hop(g, x - 0.09, y - 0.24, 0.18, 0.07, 0.02, "#8a5636", 0);
        }
      },
    },
  };
  return { DAN, ROI, NO, CHIEU };
})();
