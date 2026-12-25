// Solo: hình dạng thứ hai khi biến hình. Cách ghi giống HINH trong nguoi.js, thêm:
//   co: phóng to cả người. duoi(c, t): vẽ thay cho hai chân, gốc ở hông, mặt đất ở khoảng y = 83. giay: màu bàn chân.
((root) => {
  const { HINH, MUC, mang, da, tron, net, chi } = VeNguoi,
    HOE = "#e5a823",
    SON = "#c8402f";
  // đường cong khép kín: diem đầu rồi từng cặp [điểm kéo, điểm tới]
  const cong =
    (x, y, ...p) =>
    (q) => {
      q.moveTo(x, y);
      for (const [a, b, u, v] of p) q.quadraticCurveTo(a, b, u, v);
      q.closePath();
    };
  // cánh lông: n lông xoè từ vai ra sau, đập theo t. m: màu lông xen kẽ
  function canh(c, t, n, dai, m, x = -4, y = -46, goc = 0) {
    const v = Math.sin(t / 9) * 0.22;
    for (let i = n - 1; i >= 0; i--) {
      c.save();
      c.translate(x, y);
      c.rotate(goc + v - 0.55 + i * 0.3);
      const l = dai * (1 - Math.abs(i - 1) * 0.1);
      mang(c, cong(4, -6, [-l * 0.5, -20, -l, -2], [-l * 0.5, 12, 4, 7]), m[i % m.length], 2.5);
      c.restore();
    }
  }
  const mat = (c, x, y, m = "#ffe25a", r = 3.6) => {
    mang(c, da([x - r * 1.5, y - r * 0.9], [x + r * 1.6, y - r * 0.1], [x + r, y + r], [x - r, y + r * 0.7]), m, 1.4);
    mang(c, tron(x + 1, y, r * 0.42, r * 0.8), MUC, 0);
  };
  const mui = (c, n, f) => Array.from({ length: n }, (_, i) => f(i));
  // đuôi khói, đuôi nước thay cho chân: thuôn dần xuống đất và lượn theo t
  const duoiLuon = (rong, m, m2) => (c, t) => {
    const s = Math.sin(t / 10) * 12,
      u = Math.sin(t / 10 + 1.2) * 18;
    mang(
      c,
      cong(
        -rong,
        -8,
        [-rong - 8 + s, 34, -16 + u, 62],
        [-22 + u, 78, -34 + u, 82],
        [6 + u, 86, 14 + u * 0.8, 58],
        [rong + 8 + s, 26, rong, -8],
      ),
      m,
      3,
    );
    if (m2) mang(c, cong(-rong * 0.4, -6, [-rong * 0.4 + s, 30, -4 + u, 60], [8 + s, 26, rong * 0.5, -6]), m2, 0);
  };
  const HOA = {
    thach: {
      // Thần Cây: thân gỗ khổng lồ, tán lá trên đầu, vai mọc rễ
      mau: "#4d7a4a",
      co: 1.24,
      tay: ["#6b4a2e", "#8a5a34", 21],
      chan: ["#6b4a2e", "#5a3d26", 24],
      giay: "#4a3220",
      vai: 1.45,
      sau(c, t) {
        for (const [x, y, r] of [
          [-26, -92, 24],
          [-6, -112, 27],
          [22, -100, 22],
        ])
          mang(c, tron(x + Math.sin(t / 18 + x) * 2, y, r, r * 0.86), "#3d6a3c", 3);
      },
      than(c) {
        mang(c, cong(-26, -60, [0, -70, 28, -58], [18, -30, 22, 8], [0, 20, -22, 8], [-14, -28, -26, -60]), "#7a5232", 3.5);
        for (const x of [-12, 0, 12]) net(c, 2.4, [x, -54], [x * 0.7 + 3, -28], [x, 4]);
        mang(c, tron(3, -28, 9, 12), "#ffd86a", 3);
        mang(c, tron(3, -28, 4, 7), "#fff6c8", 0);
        for (const [x, y] of [
          [-24, -56],
          [26, -54],
          [-18, 2],
        ])
          mang(c, tron(x, y, 11, 7), "#4d7a4a", 2);
      },
      dau(c) {
        mang(c, cong(-18, 20, [-24, -14, -12, -24], [2, -14, 6, -28], [12, -14, 24, -20], [24, 8, 16, 22]), "#8a5a34", 3.5);
        for (const x of [-9, 10])
          (chi(
            c,
            [
              [x, -20],
              [x * 2, -38],
            ],
            6,
            "#6b4a2e",
          ),
            chi(
              c,
              [
                [x * 1.6, -31],
                [x * 2.8, -34],
              ],
              4,
              "#6b4a2e",
            ),
            mang(c, tron(x * 2.2, -42, 10, 7), "#5f9450", 2));
        mat(c, 3, -2, "#c6ff7a", 4.4);
        mat(c, 16, -2, "#c6ff7a", 3.6);
        mang(c, da([2, 10], [8, 7], [13, 10], [18, 8], [16, 16], [4, 16]), "#2c1a10", 2);
        mang(c, cong(-6, 14, [2, 40, 14, 34], [20, 24, 18, 18]), "#5f9450", 2.5);
      },
    },
    mai: {
      // Phượng Đèn: đầu phượng, cánh lửa, đuôi dài
      mau: "#f2642b",
      tay: ["#e8432a", "#ff9a3a", 11],
      chan: ["#f2a03a", "#d8761c", 9],
      giay: "#8a4a1c",
      vai: 0.9,
      sau(c, t) {
        mui(c, 4, (i) =>
          mang(
            c,
            cong(-8, -10, [-50, 4 + i * 14, -74 - i * 5 + Math.sin(t / 12 + i) * 8, 26 + i * 18], [-40, 24 + i * 14, -4, 2]),
            ["#c8302a", HOE, "#f2642b", "#e8567c"][i],
            2.5,
          ),
        );
        canh(c, t, 5, 92, ["#e8432a", "#f2842b", HOE], -4, -46, 0.55);
      },
      than(c) {
        mang(c, cong(-15, -56, [0, -62, 16, -54], [24, -24, 13, 6], [0, 18, -13, 8], [-20, -24, -15, -56]), "#f2642b", 3);
        mui(c, 3, (i) =>
          mang(c, cong(-8, -44 + i * 15, [3, -30 + i * 15, 15, -45 + i * 15], [4, -48 + i * 15, -8, -44 + i * 15]), "#ffcf5a", 1.6),
        );
      },
      dau(c, t) {
        mui(
          c,
          3,
          (i) => (
            chi(
              c,
              [
                [-4 - i * 3, -14],
                [-18 - i * 9, -34 + i * 9 + Math.sin(t / 9 + i) * 3],
              ],
              3.5,
              HOE,
            ),
            mang(c, tron(-19 - i * 9, -36 + i * 9 + Math.sin(t / 9 + i) * 3, 5.5), SON, 1.8)
          ),
        );
        mang(c, tron(0, 0, 18, 18), "#ff9a3a", 3);
        mang(c, cong(12, -8, [30, -8, 38, 6], [24, 6, 13, 9]), HOE, 2.5);
        net(c, 1.6, [15, 2], [33, 4]);
        mat(c, 6, -3, "#fff6c8", 4);
        mang(c, cong(-16, -6, [-10, -22, 8, -18], [-4, -14, -6, 6]), "#c8302a", 1.6);
      },
    },
    trong: {
      // Thần Sấm: vòng trống sau lưng, da xanh, tóc dựng
      mau: "#3f62c8",
      co: 1.1,
      tay: ["#6f8fe8", "#6f8fe8", 17],
      chan: [SON, "#6f8fe8", 18],
      giay: "#2b2f58",
      vai: 1.25,
      sau(c, t) {
        c.beginPath();
        c.arc(0, -52, 62, 0, 7);
        c.lineWidth = 5;
        c.strokeStyle = HOE;
        c.stroke();
        mui(c, 8, (i) => {
          const a = i * 0.785 + t / 60,
            x = Math.cos(a) * 62,
            y = -52 + Math.sin(a) * 62;
          mang(c, tron(x, y, 15), SON, 2.5);
          mang(c, tron(x, y, 10), "#f0dcb0", 1.5);
          mang(c, tron(x, y, 3), MUC, 0);
        });
      },
      than(c) {
        mang(c, da([-20, -57], [22, -57], [15, -4], [-14, -4]), "#6f8fe8");
        net(c, 2, [2, -38], [17, -40]);
        net(c, 2, [4, -26], [4, -10]);
        mang(c, da([-17, -12], [18, -12], [24, 22], [8, 14], [0, 26], [-8, 14], [-22, 22]), SON);
        mang(c, da([-18, -14], [19, -14], [19, -4], [-18, -4]), HOE, 2.5);
        mang(c, da([-6, -50], [6, -50], [0, -38], [9, -38], [-4, -20], [1, -33], [-8, -33]), "#ffe58a", 1.6);
      },
      dau(c, t) {
        mang(
          c,
          (q) => {
            q.moveTo(-18, 8);
            for (const [x, y] of [
              [-34, -4],
              [-20, -8],
              [-32, -24],
              [-14, -20],
              [-14, -42],
              [0, -23],
              [12, -42],
              [14, -18],
              [26, -22],
              [20, -2],
            ])
              q.lineTo(x, y);
            q.closePath();
          },
          "#e8ecff",
          2.5,
        );
        mang(c, tron(3, 2, 18, 19), "#6f8fe8", 3);
        mat(c, 5, -1, "#ffe58a", 4);
        mat(c, 16, -1, "#ffe58a", 3.2);
        net(c, 4, [0, -9], [9, -5]);
        net(c, 4, [13, -5], [20, -9]);
        mang(c, da([2, 9], [19, 9], [16, 17], [5, 17]), "#fff", 2);
        mang(c, cong(-6, 10, [2, 42 + Math.sin(t / 12) * 3, 18, 34], [12, 22, 18, 17], [8, 20, -6, 10]), "#e8ecff", 2.5);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -14],
            [0, 46],
          ],
          7,
          "#8a5a34",
        );
        mang(c, tron(0, 50, 12, 14), HOE, 3);
      },
    },
    trau: {
      // Ngưu Thần: người đầu trâu, sừng cong, khuyên mũi
      mau: "#5a4a58",
      co: 1.26,
      tay: ["#4a4048", "#4a4048", 21],
      chan: ["#8a2a1e", "#3a3238", 21],
      giay: "#1e1a1e",
      vai: 1.35,
      sau(c, t) {
        const v = Math.sin(t / 10) * 12;
        chi(
          c,
          [
            [-10, -4],
            [-34, 8 + v * 0.3],
            [-46, 30 + v],
          ],
          5,
          "#3a3238",
        );
        mang(c, tron(-47, 34 + v, 7, 10), MUC, 2);
      },
      than(c) {
        mang(c, cong(-25, -58, [2, -72, 27, -56], [22, -26, 16, 0], [0, 6, -16, 0], [-24, -28, -25, -58]), "#4a4048", 3.5);
        net(c, 2.5, [4, -38], [21, -42]);
        net(c, 2.5, [6, -28], [6, -8]);
        mang(c, da([-19, -14], [20, -14], [26, 24], [10, 16], [0, 28], [-10, 16], [-24, 24]), "#8a2a1e", 3);
        mang(c, tron(4, -8, 11, 10), HOE, 3);
        mang(c, da([-24, -58], [-10, -62], [20, -14], [8, -12]), "#8a5a34", 2.5);
      },
      dau(c) {
        for (const [x, h] of [
          [-8, -1],
          [12, 1],
        ])
          mang(c, cong(x - 6, -12, [x + h * 40, -10, x + h * 34, -46], [x + h * 26, -20, x + 6, -20]), "#d8cba8", 3);
        for (const x of [-22, 27]) mang(c, tron(x, -4, 9, 5), "#4a4048", 2.5);
        mang(c, cong(-18, -14, [2, -28, 21, -14], [24, 8, 20, 20], [6, 32, -6, 20], [-20, 6, -18, -14]), "#5a4e58", 3.5);
        mang(c, tron(9, 16, 14, 10), "#8d7a80", 2.5);
        for (const x of [4, 15]) mang(c, tron(x, 14, 2.6, 3.4), MUC, 0);
        c.beginPath();
        c.arc(10, 22, 7, 0, 3.3);
        c.lineWidth = 3.4;
        c.strokeStyle = HOE;
        c.stroke();
        mat(c, -1, -3, "#ff5a3a", 4);
        mat(c, 14, -3, "#ff5a3a", 4);
      },
    },
    teu: {
      // Rồng Nước: thân rắn cuộn thay chân, đầu rồng, vảy xanh
      mau: "#2f86ae",
      co: 1.08,
      tay: ["#2f86ae", "#3f9cc0", 13],
      chan: ["#2f86ae", "#2f86ae", 14],
      vai: 1,
      duoi(c, t) {
        const s = Math.sin(t / 11) * 8;
        for (const [w, m] of [
          [34, MUC],
          [29, "#2f86ae"],
          [11, "#bfe6ee"],
        ]) {
          c.beginPath();
          c.moveTo(0, -8);
          c.bezierCurveTo(34, 26, 40 + s, 58, 0, 62);
          c.bezierCurveTo(-54, 66, -66, 40 + s, -92, 66 + s);
          c.lineWidth = w;
          c.lineCap = "round";
          c.strokeStyle = m;
          c.stroke();
        }
        mang(c, cong(-90, 60 + s, [-120, 44, -128, 58 + s], [-112, 66, -126, 80 + s], [-104, 84, -90, 72 + s]), "#5fb6cc", 2.5);
        mui(c, 5, (i) => mang(c, da([-20 - i * 14, 46 + (i % 2) * 2], [-28 - i * 14, 30], [-32 - i * 14, 48]), HOE, 1.6));
      },
      than(c) {
        mang(c, cong(-16, -56, [2, -64, 18, -54], [20, -22, 14, 6], [0, 12, -14, 6], [-20, -24, -16, -56]), "#2f86ae", 3);
        mang(c, cong(0, -52, [18, -48, 13, 2], [4, 6, -2, 0], [2, -28, 0, -52]), "#bfe6ee", 1.6);
        mui(c, 4, (i) => net(c, 1.8, [0, -40 + i * 11], [15, -42 + i * 11]));
      },
      dau(c, t) {
        const v = Math.sin(t / 10) * 5;
        for (const y of [-14, -10])
          (chi(
            c,
            [
              [-4, y],
              [-24, y - 20],
              [-20, y - 34],
            ],
            5,
            "#d8cba8",
          ),
            chi(
              c,
              [
                [-22, y - 18],
                [-34, y - 22],
              ],
              3.6,
              "#d8cba8",
            ));
        mui(c, 4, (i) =>
          mang(c, cong(-6, -14 + i * 8, [-26, -18 + i * 9, -38 + v, -6 + i * 10], [-22, -2 + i * 8, -6, -4 + i * 8]), "#5fb6cc", 2),
        );
        mang(
          c,
          cong(-16, -10, [-2, -24, 14, -14], [28, -12, 40, -10], [46, 0, 36, 4], [16, 6, 4, 14], [-20, 14, -16, -10]),
          "#3f9cc0",
          3.5,
        );
        mang(c, cong(4, 11, [22, 10, 34, 11], [26, 22, 6, 20]), "#bfe6ee", 2.5);
        for (const x of [18, 25, 32]) mang(c, da([x, 4], [x + 5, 4], [x + 2.5, 11]), "#fff", 1);
        mat(c, 9, -7, "#ffe25a", 4.6);
        for (const y of [0, 5]) net(c, 2.4, [38, -5 + y], [54, -14 + y + v], [66, -4 + y * 2 + v]);
        mang(c, tron(36, -10, 4, 3), "#5fb6cc", 1.5);
      },
    },
    dieu: {
      // Chim Giông: cánh lớn, mỏ khoằm, chân vuốt
      mau: "#5a7a9a",
      co: 1.06,
      tay: ["#4a6a8a", "#dbe6ee", 11],
      chan: ["#4a6a8a", HOE, 9],
      giay: "#c98a1c",
      vai: 0.95,
      sau(c, t) {
        canh(c, t, 6, 118, ["#3a5674", "#5a7a9a", "#dbe6ee"], -2, -48, 0.35);
        mui(c, 3, (i) => mang(c, da([-6, -8], [-44, 14 + i * 12], [-34, 24 + i * 12], [0, 6]), ["#3a5674", "#dbe6ee", "#5a7a9a"][i], 2.2));
      },
      than(c) {
        mang(c, cong(-16, -56, [2, -64, 18, -54], [26, -26, 12, 8], [0, 16, -12, 8], [-22, -26, -16, -56]), "#4a6a8a", 3);
        mang(c, cong(2, -52, [22, -40, 11, 4], [2, 6, -2, -10], [4, -32, 2, -52]), "#dbe6ee", 1.6);
        mui(c, 3, (i) => net(c, 1.8, [3, -38 + i * 13], [9, -32 + i * 13], [15, -38 + i * 13]));
      },
      dau(c, t) {
        mui(c, 4, (i) =>
          mang(
            c,
            da([-6, -12 + i * 6], [-34 - (i % 2) * 6, -22 + i * 9 + Math.sin(t / 8 + i) * 2], [-10, -2 + i * 6]),
            i % 2 ? "#dbe6ee" : "#3a5674",
            1.8,
          ),
        );
        mang(c, tron(0, 0, 19, 18), "#dbe6ee", 3);
        mang(c, cong(11, -11, [36, -14, 37, 14], [28, 4, 12, 9]), HOE, 3);
        net(c, 1.6, [15, 2], [30, 3]);
        mang(c, da([-6, -9], [13, -7], [14, -2], [-4, -3]), "#3a5674", 1.6);
        mat(c, 6, 0, "#ffe25a", 4);
      },
    },
    nguyet: {
      // Nữ Thần Trăng: đĩa trăng sau lưng, áo dài trắng bạc che chân, vương miện khuyết
      mau: "#8f9ae0",
      tay: ["#e8ebff", "#f3dcc8", 10],
      chan: ["#cbd3ff", "#cbd3ff", 11],
      vai: 0.85,
      duoi: duoiLuon(16, "#e8ebff", "#b8c2f4"),
      sau(c, t) {
        mang(c, tron(-4, -74, 52), "#f3efd6", 2.5);
        mang(c, tron(6, -78, 42), "#fffdf0", 0);
        for (const h of [0, 1])
          mang(
            c,
            cong(-8, -48, [-50, -40 + h * 20, -76, -4 + h * 26 + Math.sin(t / 12 + h) * 10], [-44, -8 + h * 20, -8, -36]),
            h ? "#8f9ae0" : "#cbd3ff",
            2,
          );
      },
      than(c) {
        mang(c, cong(-12, -54, [0, -60, 13, -54], [8, -28, 16, 2], [0, 8, -16, 2], [-8, -28, -12, -54]), "#e8ebff", 2.8);
        mang(c, da([-10, -24], [11, -24], [13, -15], [-12, -15]), "#6f7ad0", 2);
        mang(c, cong(-2, -50, [6, -40, 12, -51], [6, -46, -2, -50]), HOE, 1.4);
      },
      dau(c, t) {
        mang(c, cong(-6, -20, [-40, -4, -34 + Math.sin(t / 14) * 5, 52], [-18, 34, -4, 20]), "#dfe4ff", 2.5);
        mang(c, tron(4, 1, 17, 18), "#f8e4d4", 2.5);
        mang(c, cong(-16, 8, [-22, -24, 6, -22], [22, -20, 21, -4], [8, -12, -4, -6], [-10, 4, -16, 8]), "#dfe4ff", 2);
        mat(c, 6, 1, "#8f9ae0", 3.4);
        mat(c, 16, 1, "#8f9ae0", 2.8);
        net(c, 2, [8, 11], [13, 11]);
        mang(c, cong(-6, -22, [-14, -46, 8, -50], [-2, -40, 6, -24]), HOE, 2);
        mang(c, tron(11, -11, 2.6), "#6f7ad0", 1);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -40],
            [0, 48],
          ],
          4.5,
          "#8f9ae0",
        );
        mang(c, cong(-6, 46, [40, 50, 34, 96], [24, 62, -6, 60]), "#f3f5ff", 3);
      },
    },
    gom: {
      // Hộ Pháp Sứ: tượng sứ trắng men lam, thân hình cái chum
      mau: "#3d78b8",
      co: 1.28,
      tay: ["#f4f1e6", "#f4f1e6", 22],
      chan: ["#f4f1e6", "#3d78b8", 23],
      giay: "#2c5a90",
      vai: 1.45,
      than(c) {
        mang(c, cong(-20, -62, [0, -68, 22, -62], [42, -28, 20, 12], [0, 18, -20, 12], [-40, -28, -20, -62]), "#f4f1e6", 4);
        for (const y of [-54, 2]) mang(c, da([-23, y - 4], [25, y - 4], [25, y + 4], [-23, y + 4]), "#3d78b8", 1.6);
        mui(c, 5, (i) => mang(c, tron(4 + Math.cos(i * 1.257) * 9, -26 + Math.sin(i * 1.257) * 9, 6), "#3d78b8", 1));
        mang(c, tron(4, -26, 5), HOE, 1.2);
        net(c, 2, [-22, -40], [-14, -30], [-19, -18]);
      },
      dau(c) {
        mang(c, da([-19, -12], [23, -12], [17, -30], [2, -40], [-13, -30]), "#3d78b8", 3);
        mang(c, tron(2, -41, 5), HOE, 2);
        mang(c, cong(-19, -12, [2, -18, 23, -12], [25, 10, 16, 22], [2, 26, -12, 22], [-22, 8, -19, -12]), "#f4f1e6", 3.5);
        for (const x of [3, 16]) mang(c, da([x - 5, -3], [x + 5, -1], [x + 4, 3], [x - 5, 2]), "#2c5a90", 1.5);
        mang(c, da([1, 11], [18, 11], [15, 17], [4, 17]), "#2c5a90", 1.5);
        net(c, 2, [-12, -8], [-6, 2], [-11, 12]);
        for (const x of [-20, 24]) mang(c, tron(x, 2, 5, 9), "#3d78b8", 2);
      },
    },
    lan: {
      // Kỳ Lân Lửa: đầu lân, bờm lửa, vảy đỏ, đuôi lửa
      mau: "#d8492a",
      co: 1.14,
      tay: ["#d8492a", HOE, 16],
      chan: ["#d8492a", HOE, 17],
      giay: "#3a2420",
      vai: 1.15,
      sau(c, t) {
        c.save();
        c.translate(-26, -4);
        c.rotate(-0.9);
        root.VeVat.lua(c, 17, 86, t * 0.6, "#f2642b");
        c.restore();
      },
      than(c) {
        mang(c, cong(-20, -57, [2, -66, 22, -56], [22, -24, 15, 4], [0, 12, -15, 4], [-24, -26, -20, -57]), "#d8492a", 3.2);
        mui(c, 9, (i) => mang(c, tron(-9 + (i % 3) * 10, -46 + ((i / 3) | 0) * 15, 6, 5), i % 2 ? HOE : "#f2842b", 1.5));
        mui(c, 7, (i) => mang(c, tron(-18 + i * 6.4, 5 + (i % 2) * 4, 6), "#fbf3e0", 1.5));
      },
      dau(c, t) {
        c.save();
        c.translate(-10, 16);
        c.rotate(-0.5);
        root.VeVat.lua(c, 27, 70, t * 0.7, "#f2842b");
        c.restore();
        mang(c, cong(0, -20, [-6, -40, 10, -54], [8, -34, 12, -20]), "#fbf3e0", 2.5);
        mang(c, cong(-18, -8, [0, -28, 20, -16], [38, -8, 38, 6], [24, 12, 2, 12], [-20, 14, -18, -8]), "#e8573a", 3.4);
        mang(c, cong(2, 12, [22, 10, 35, 8], [30, 24, 8, 23]), "#a82a1a", 2.5);
        mui(c, 4, (i) => mang(c, da([10 + i * 6.5, 8], [15 + i * 6.5, 7.5], [13 + i * 6.5, 15]), "#fff", 1));
        mang(c, tron(33, -5, 6, 5), HOE, 2);
        mang(c, tron(9, -9, 8, 7.4), "#fff", 2.5);
        mang(c, tron(11, -8, 3.2), MUC, 0);
        mang(c, cong(-2, -16, [8, -24, 20, -15], [8, -18, -2, -16]), HOE, 1.6);
        mui(c, 3, (i) => mang(c, tron(10 + i * 9, 25, 6, 7), "#fbf3e0", 1.5));
      },
    },
    to: {
      // Bướm Lụa: đôi cánh bướm lớn, râu dài
      mau: "#d8a02a",
      tay: ["#fbe6a8", "#f3dcc8", 9],
      chan: ["#fbe6a8", "#f3dcc8", 10],
      giay: "#c8402f",
      vai: 0.82,
      sau(c, t) {
        const v = 0.62 + Math.abs(Math.sin(t / 10)) * 0.42;
        c.save();
        c.translate(-6, -44);
        for (const h of [0.72, 1]) {
          c.save();
          c.scale(v * h, h);
          mang(c, cong(0, 0, [-34, -92, -104, -74], [-116, -28, -62, 2], [-28, 10, 0, 4]), h < 1 ? "#c87a1c" : "#f0b63a", 3.5);
          mang(c, cong(0, 4, [-40, 8, -74, 32], [-70, 74, -42, 66], [-14, 40, 0, 10]), h < 1 ? "#b84a5e" : "#e8567c", 3.2);
          for (const [x, y, r] of [
            [-78, -48, 13],
            [-52, -30, 9],
            [-52, 42, 10],
          ])
            (mang(c, tron(x, y, r), "#fff3d6", 2), mang(c, tron(x, y, r * 0.5), "#5a2a6a", 0));
          net(c, 2, [-4, -2], [-88, -60]);
          net(c, 2, [-4, 6], [-58, 54]);
          c.restore();
        }
        c.restore();
      },
      than(c) {
        mang(c, cong(-11, -54, [0, -60, 12, -54], [7, -28, 12, -6], [0, 0, -12, -6], [-7, -28, -11, -54]), "#fbe6a8", 2.6);
        mang(c, cong(-12, -10, [2, -16, 14, -10], [30, 14, 24, 36], [0, 26, -24, 38], [-26, 12, -12, -10]), "#e8567c", 2.8);
        mang(c, da([-12, -16], [13, -16], [14, -8], [-13, -8]), HOE, 2);
      },
      dau(c, t) {
        const v = Math.sin(t / 11) * 4;
        for (const [x, y] of [
          [20, -46],
          [34, -36],
        ])
          (chi(
            c,
            [
              [4, -16],
              [x * 0.5, y * 0.8],
              [x + v, y],
            ],
            2.6,
            "#5a3a2a",
          ),
            mang(c, tron(x + v, y, 5), HOE, 1.6));
        mang(c, tron(-6, -14, 13, 10), "#4a2a2a", 2);
        mang(c, tron(4, 1, 17, 18), "#f8e4d4", 2.5);
        mang(c, cong(-15, 8, [-20, -22, 6, -20], [22, -18, 20, -4], [6, -10, -6, -2]), "#4a2a2a", 1.6);
        mang(c, tron(7, 1, 4.6, 5.6), "#e8567c", 1.6);
        mang(c, tron(17, 1, 3.6, 5.2), "#e8567c", 1.6);
        for (const x of [8.5, 18]) mang(c, tron(x, -1, 1.5, 2), "#fff", 0);
        net(c, 2, [9, 11], [14, 11]);
      },
    },
    hac: {
      // Hạc Tiên: đầu hạc cổ dài, cánh trắng đầu đen, chân cao
      mau: "#cfe0ea",
      co: 1.04,
      tay: ["#fbfbf6", "#fbfbf6", 10],
      chan: ["#fbfbf6", "#4a4a52", 8],
      giay: "#2c2c34",
      vai: 0.85,
      sau(c, t) {
        canh(c, t, 7, 112, ["#fbfbf6", "#e6eef2", "#2c2c34"], -2, -46, 0.3);
        mui(c, 3, (i) => mang(c, cong(-6, -6, [-34, 0, -42 - i * 3, 22 + i * 10], [-22, 16, 0, 8]), i % 2 ? "#fbfbf6" : "#2c2c34", 2));
      },
      than(c) {
        mang(c, cong(-14, -54, [2, -62, 16, -52], [26, -22, 10, 10], [0, 16, -12, 8], [-20, -24, -14, -54]), "#fbfbf6", 2.8);
        mui(c, 3, (i) => net(c, 1.6, [2, -40 + i * 13], [9, -34 + i * 13], [16, -41 + i * 13]));
        mang(c, tron(-4, -58, 13, 6), "#2c2c34", 1.6);
      },
      dau(c) {
        mang(c, cong(-10, 28, [-16, 0, -2, -16], [8, -18, 10, -6], [-2, 6, 6, 28]), "#fbfbf6", 2.8);
        mang(c, cong(-8, 24, [-13, 8, -7, -2], [-2, 10, 2, 26]), "#2c2c34", 0);
        mang(c, tron(6, -22, 14, 12), "#fbfbf6", 2.8);
        mang(c, cong(-4, -27, [4, -42, 16, -30], [6, -28, -4, -27]), "#d8261c", 2);
        mang(c, da([17, -26], [62, -14], [18, -16]), "#4a4a52", 2.4);
        mat(c, 10, -22, HOE, 3);
      },
    },
    muc: {
      // Quỷ Mực: mực đặc nhỏ giọt, miệng rộng, thân dưới tan thành vũng
      mau: "#4a4450",
      co: 1.16,
      tay: ["#1b1716", "#1b1716", 18],
      chan: ["#1b1716", "#1b1716", 18],
      vai: 1.3,
      duoi(c, t) {
        mang(
          c,
          cong(-22, -10, [-30, 40, -58, 74], [-66, 86, -30, 84], [10, 88, 56, 84], [66, 78, 40, 66], [24, 36, 20, -10]),
          "#1b1716",
          3,
        );
        mui(c, 5, (i) => mang(c, tron(-44 + i * 22, 82 + Math.sin(t / 9 + i * 2) * 2, 13, 6), "#1b1716", 0));
        mui(c, 3, (i) => mang(c, tron(-16 + i * 16, 14 + ((t * 0.9 + i * 24) % 60), 4, 8), "#3b3436", 0));
      },
      sau(c, t) {
        for (const h of [-1, 1])
          chi(
            c,
            [
              [-6, -40],
              [-44, -58 + h * 22 + Math.sin(t / 9 + h) * 8],
              [-66, -40 + h * 34],
            ],
            9,
            "#2c2624",
          );
      },
      than(c) {
        mang(c, cong(-24, -56, [0, -72, 26, -54], [30, -24, 20, 4], [0, 14, -20, 4], [-30, -26, -24, -56]), "#1b1716", 3);
        mang(c, da([-6, -46], [14, -46], [14, -26], [-6, -26]), SON, 2);
        net(c, 2.6, [-1, -41], [9, -41]);
        net(c, 2.6, [4, -41], [4, -31]);
      },
      dau(c, t) {
        mang(
          c,
          cong(-22, 12, [-30, -26, -8, -24], [-10, -44, 0, -48], [2, -30, 10, -26], [32, -22, 26, 12], [20, 30, 2, 26], [-16, 28, -22, 12]),
          "#1b1716",
          3,
        );
        mat(c, 3, -7, "#fbf3e0", 5.4);
        mat(c, 17, -7, "#fbf3e0", 4.4);
        mang(c, cong(-6, 5, [10, 14, 25, 4], [18, 24 + Math.sin(t / 7) * 3, 6, 23], [-4, 18, -6, 5]), SON, 2);
        mui(c, 5, (i) => mang(c, da([-1 + i * 5, 7.6], [4 + i * 5, 7.6], [1.5 + i * 5, 14]), "#fbf3e0", 0.8));
      },
      vu(c) {
        chi(
          c,
          [
            [0, -40],
            [0, 40],
          ],
          8,
          "#8a5a34",
        );
        mang(c, cong(-11, 38, [-16, 60, 0, 88], [16, 60, 11, 38]), MUC, 3);
      },
    },
    khoi: {
      // Hồn Khói: hồn ma mặt nạ trắng, thân khói, không có chân
      mau: "#6f8fa3",
      co: 1.08,
      tay: ["#7d95a6", "#a9bfcb", 13],
      chan: ["#7d95a6", "#7d95a6", 12],
      vai: 1.1,
      duoi: duoiLuon(20, "#7d95a6", "#a9bfcb"),
      sau(c, t) {
        mui(c, 5, (i) =>
          mang(c, tron(-22 - i * 11, -48 + i * 13 + Math.sin(t / 10 + i) * 7, 20 - i * 2.4), i % 2 ? "#a9bfcb" : "#8fa6b5", 0),
        );
      },
      than(c) {
        mang(c, cong(-19, -56, [0, -66, 20, -54], [24, -24, 20, 2], [0, 8, -20, 2], [-26, -26, -19, -56]), "#5a7284", 2.8);
        mang(c, cong(-8, -52, [4, -30, 0, 0], [8, -2, 12, -4], [16, -30, 12, -54]), "#7d95a6", 0);
        mang(c, tron(4, -30, 7), "#8ff0ff", 1.5);
      },
      dau(c, t) {
        mang(
          c,
          cong(-18, 20, [-30, -22, 2, -32], [-6 + Math.sin(t / 8) * 5, -48, -20, -52], [22, -48, 26, -8], [26, 14, 14, 24]),
          "#5a7284",
          3,
        );
        mang(c, cong(-6, -14, [8, -22, 21, -13], [22, 10, 10, 20], [-6, 10, -6, -14]), "#f4f7f8", 2.5);
        for (const x of [2.5, 14]) mang(c, da([x - 4, -5], [x + 4, -2], [x + 2, 2], [x - 4, 0]), "#1c3a4a", 0);
        for (const x of [2.5, 14]) mang(c, tron(x, -1.6, 1.4), "#8ff0ff", 0);
        net(c, 2.4, [5, -14], [6, -20]);
        mang(c, da([-6, -6], [-1, -8], [-1, 4], [-5, 3]), SON, 0);
      },
      vu(c) {
        mang(c, cong(-4, 2, [34, 24, 8, 78], [14, 36, -8, 14]), "#8ff0ff", 2.5);
      },
    },
    moc: {
      // Rối Trăm Tay: sáu tay gỗ sau lưng, mặt nạ xoay
      mau: "#c98b4a",
      co: 1.12,
      tay: ["#b5783c", "#d9a55e", 14],
      chan: ["#b5783c", "#d9a55e", 14],
      giay: "#6b3a22",
      vai: 1.2,
      sau(c, t) {
        mui(c, 6, (i) => {
          const a = -2.75 + (i % 3) * 0.62 + Math.sin(t / 14 + i * 1.3) * 0.16,
            h = i < 3 ? 1 : -1,
            x = Math.cos(a) * 42 * h,
            y = -46 + Math.sin(a) * 42;
          const u = x + Math.cos(a - 0.7 * h) * 40 * h,
            v = y + Math.sin(a - 0.7) * 40;
          chi(
            c,
            [
              [0, -44],
              [x, y],
            ],
            9,
            "#b5783c",
          );
          chi(
            c,
            [
              [x, y],
              [u, v],
            ],
            8,
            "#d9a55e",
          );
          mang(c, tron(x, y, 6.5), "#6b3a22", 2);
          mang(c, tron(u, v, 7.5), "#e9cf9c", 2.2);
          if (i % 2) mang(c, da([u - 3, v - 6], [u + 3, v - 6], [u, v - 34]), "#b9c4cc", 1.8);
        });
      },
      than(c) {
        mang(c, da([-22, -58], [23, -58], [16, -30], [20, 6], [-19, 6], [-15, -30]), "#b5783c", 3.5);
        mang(c, da([-12, -52], [14, -52], [11, -34], [-9, -34]), SON, 2.2);
        for (const [x, y] of [
          [-20, -55],
          [21, -55],
          [-15, 2],
          [17, 2],
        ])
          mang(c, tron(x, y, 5.5), "#6b3a22", 2);
        mang(c, tron(1, -16, 10), HOE, 2.5);
        mui(c, 8, (i) => net(c, 2, [1, -16], [1 + Math.cos(i * 0.785) * 9, -16 + Math.sin(i * 0.785) * 9]));
      },
      dau(c) {
        mang(c, da([-20, -14], [2, -34], [25, -14]), SON, 3);
        mang(c, tron(-15, 2, 10, 16), "#8a2a1e", 2.4); // mặt nạ thứ hai nhìn ra sau
        mang(c, tron(-18, -1, 2.4, 3), "#ffe25a", 0);
        mang(c, cong(-10, -12, [6, -18, 21, -12], [24, 8, 14, 22], [4, 26, -6, 20], [-12, 4, -10, -12]), "#f0dcb0", 3);
        for (const x of [1, 14]) (net(c, 3.4, [x - 4, -8], [x + 5, -5]), mang(c, tron(x, 0, 3.2, 3.8), "#ff5a3a", 1.4));
        net(c, 2, [-3, 10], [-3, 20]);
        net(c, 2, [16, 9], [15, 19]);
        mang(c, da([-1, 12], [15, 12], [13, 17], [1, 17]), "#2c1a10", 1.4);
      },
      vu(c) {
        mang(c, da([-5, 0], [5, 0], [4, 56], [0, 74], [-4, 56]), "#b9c4cc", 2.6);
        mang(c, da([-12, -2], [12, -2], [12, 5], [-12, 5]), "#6b3a22", 2);
      },
    },
    ong: {
      // Nghê Đá: mình đá ong, đầu nghê bờm xoắn, đuôi xoắn
      mau: "#a85a34",
      co: 1.28,
      tay: ["#b8683c", "#a85a34", 23],
      chan: ["#a85a34", "#8f4a2a", 24],
      giay: "#6b3420",
      vai: 1.4,
      sau(c, t) {
        mui(c, 3, (i) => mang(c, tron(-32 - i * 6, -8 - i * 17 + Math.sin(t / 14) * 2, 14 - i * 2), i % 2 ? "#d08a56" : "#8f4a2a", 3));
      },
      than(c) {
        mang(c, da([-27, -54], [-12, -66], [16, -66], [30, -50], [24, -12], [20, 10], [-18, 10], [-24, -14]), "#b8683c", 4);
        for (const [x, y] of [
          [-14, -46],
          [4, -52],
          [18, -40],
          [-6, -28],
          [12, -22],
          [-13, -8],
          [6, -2],
        ])
          mang(c, tron(x, y, 4.6, 3.6), "#6b3420", 1.3);
        net(c, 2.2, [-22, -34], [2, -38], [25, -30]);
        mang(c, tron(2, -62, 15, 6), "#4d7a4a", 1.8);
      },
      dau(c) {
        mui(c, 7, (i) => {
          const a = 1.9 + i * 0.52;
          mang(c, tron(Math.cos(a) * 24 - 2, Math.sin(a) * 24 - 2, 10), i % 2 ? "#d08a56" : "#8f4a2a", 2.4);
        });
        mang(c, cong(-16, -10, [2, -26, 20, -14], [34, -8, 33, 6], [18, 12, 0, 12], [-20, 10, -16, -10]), "#c67a4a", 3.6);
        mang(c, cong(0, 12, [18, 10, 31, 8], [28, 25, 6, 23]), "#8f4a2a", 2.6);
        mui(c, 3, (i) => mang(c, da([10 + i * 7, 8], [16 + i * 7, 7], [13 + i * 7, 16]), "#fbf3e0", 1.1));
        mang(c, tron(8, -7, 7, 6.4), "#ffe25a", 2.4);
        mang(c, tron(10, -6, 3), MUC, 0);
        mang(c, tron(29, -6, 6, 5), "#8f4a2a", 2);
        for (const x of [-6, 12]) mang(c, da([x - 5, -18], [x - 2, -36], [x + 7, -20]), "#c67a4a", 2.4);
      },
    },
    dom: {
      // Tinh Tú: thân ánh sáng, vòng sao, không có chân
      mau: "#a8d84a",
      tay: ["#e8ffb0", "#fffbe0", 11],
      chan: ["#e8ffb0", "#e8ffb0", 11],
      vai: 0.95,
      duoi: duoiLuon(13, "#d8f58a", "#fffbe0"),
      sau(c, t) {
        for (let k = 0; k < 2; k++) {
          c.beginPath();
          c.ellipse(0, -44, 66 - k * 16, 24 + k * 30, 0.35 - k * 0.9, 0, 7);
          c.lineWidth = 2.4;
          c.strokeStyle = "#c6f05a";
          c.stroke();
        }
        mui(c, 7, (i) => {
          const a = t / 24 + i * 0.9;
          mang(c, tron(Math.cos(a) * 62, -46 + Math.sin(a) * 36, 5.5 - (i % 3)), i % 2 ? "#fffbe0" : "#c6f05a", 1.2);
        });
      },
      than(c) {
        mang(c, cong(-15, -55, [0, -62, 16, -54], [12, -26, 13, 0], [0, 6, -13, 0], [-12, -26, -15, -55]), "#d8f58a", 2.2);
        mang(
          c,
          (q) => {
            for (let i = 0; i < 10; i++) q.lineTo(2 + Math.sin(i * 0.628) * (i % 2 ? 5 : 12), -34 - Math.cos(i * 0.628) * (i % 2 ? 5 : 12));
            q.closePath();
          },
          "#fffbe0",
          1.6,
        );
      },
      dau(c, t) {
        mui(c, 6, (i) => {
          const a = Math.PI * 1.05 + i * 0.36;
          mang(
            c,
            da(
              [Math.cos(a - 0.14) * 17, Math.sin(a - 0.14) * 17],
              [Math.cos(a) * (34 + Math.sin(t / 7 + i) * 4), Math.sin(a) * (34 + Math.sin(t / 7 + i) * 4)],
              [Math.cos(a + 0.14) * 17, Math.sin(a + 0.14) * 17],
            ),
            "#c6f05a",
            1.6,
          );
        });
        mang(c, tron(2, 0, 18, 19), "#fffbe0", 2.4);
        for (const x of [6, 16]) mang(c, tron(x, 0, 2.6, 5), "#5a8a1c", 0);
        mang(c, tron(11, -11, 3), "#8ac22a", 1);
      },
    },
    anh: {
      // Chúa Bóng: áo choàng bóng tối, ba mặt nạ, tan ở chân
      mau: "#6a48a8",
      co: 1.14,
      tay: ["#3b2660", "#5a3a92", 14],
      chan: ["#3b2660", "#3b2660", 14],
      vai: 1.15,
      duoi(c, t) {
        const s = Math.sin(t / 12) * 6;
        mang(
          c,
          cong(
            -20,
            -10,
            [-36, 30, -46 + s, 80],
            [-34, 66, -26 + s, 82],
            [-14, 64, -4 + s, 82],
            [8, 64, 18 + s, 82],
            [26, 66, 38 + s, 78],
            [28, 30, 18, -10],
          ),
          "#2b1b46",
          3,
        );
      },
      sau(c, t) {
        const s = Math.sin(t / 13) * 7;
        mang(c, cong(4, -56, [-50, -44, -76 + s, 40], [-52, 24, -40 + s, 46], [-26, 10, -2, 0]), "#3b2660", 3);
        for (const [x, y, m] of [
          [-46, -96, "#f1e8d2"],
          [38, -104, SON],
        ]) {
          c.save();
          c.translate(x, y + Math.sin(t / 15 + x) * 5);
          mang(c, tron(0, 0, 13, 16), m, 2.6);
          for (const u of [-3, 6]) mang(c, da([u - 3.5, -4], [u + 3.5, -2], [u, 1]), "#2b1b46", 0);
          mang(c, x < 0 ? cong(-5, 5, [2, 13, 8, 5]) : cong(-5, 10, [2, 2, 8, 10]), "#2b1b46", 0);
          c.restore();
        }
      },
      than(c) {
        mang(c, cong(-18, -58, [0, -66, 20, -56], [16, -26, 20, 2], [0, 8, -20, 2], [-18, -26, -18, -58]), "#3b2660", 3);
        mang(c, da([-6, -56], [12, -56], [8, 0], [-2, 0]), "#5a3a92", 1.6);
        mang(c, tron(3, -34, 8), "#ff5a6e", 2);
        mang(c, tron(3, -34, 3, 6), MUC, 0);
      },
      dau(c) {
        mang(c, cong(-22, 22, [-34, -26, 0, -30], [30, -30, 26, 4], [22, 18, 14, 24]), "#2b1b46", 3);
        for (const [x, h] of [
          [-8, -1],
          [14, 1],
        ])
          mang(c, cong(x - 5, -22, [x + h * 14, -34, x + h * 6, -54], [x + h * 20, -36, x + 5, -20]), "#5a3a92", 2.4);
        mang(c, cong(-6, -12, [8, -18, 20, -11], [20, 12, 9, 21], [-6, 10, -6, -12]), "#f1e8d2", 2.6);
        for (const x of [2, 14]) mang(c, da([x - 5, -5], [x + 4, -1], [x - 3, 2]), "#ff3a52", 1);
        mang(c, cong(-1, 8, [8, 17, 16, 7], [8, 11, -1, 8]), "#2b1b46", 0);
      },
    },
    chai: {
      // Thuỷ Nữ: đuôi cá thay chân, tóc sóng, đinh ba
      mau: "#2fa0a0",
      co: 1.05,
      tay: ["#f0d3bc", "#f0d3bc", 10],
      chan: ["#2fa0a0", "#2fa0a0", 11],
      vai: 0.88,
      duoi(c, t) {
        const s = Math.sin(t / 11) * 8;
        mang(
          c,
          cong(-15, -10, [-22, 26, -8, 52], [-26 + s, 62, -58 + s, 70], [-30, 82, 0, 72], [24, 60, 22, 30], [24, 8, 16, -10]),
          "#2fa0a0",
          3,
        );
        mang(c, cong(-54 + s, 70, [-84 + s, 44, -100 + s, 50], [-86 + s, 68, -102 + s, 88], [-74 + s, 86, -54 + s, 70]), "#7fe0d0", 2.5);
        mui(c, 8, (i) => mang(c, tron(-7 + (i % 3) * 9, 4 + ((i / 3) | 0) * 15, 5.4, 4), i % 2 ? "#7fe0d0" : "#1f7a80", 1));
      },
      sau(c, t) {
        const s = Math.sin(t / 13) * 6;
        mang(c, cong(-2, -84, [-40, -74, -44 + s, -34], [-30, -24, -52 + s, 8], [-28, 0, -10, -30]), "#1f5a7a", 2.8);
      },
      than(c) {
        mang(c, cong(-11, -54, [0, -60, 12, -54], [7, -28, 15, -4], [0, 2, -14, -4], [-7, -28, -11, -54]), "#f0d3bc", 2.6);
        mang(c, cong(-10, -48, [2, -30, 13, -48], [12, -34, 2, -32], [-8, -34, -10, -48]), "#e8567c", 2);
        mang(c, cong(-15, -10, [0, -2, 16, -10], [18, 4, 0, 6], [-18, 4, -15, -10]), "#7fe0d0", 2);
      },
      dau(c) {
        mang(c, tron(4, 1, 17, 18), "#f8e0cc", 2.5);
        mang(c, cong(-16, 12, [-24, -26, 6, -24], [26, -22, 21, -2], [10, -12, -2, -8], [-8, 4, -16, 12]), "#1f5a7a", 2);
        mat(c, 6, 1, "#2fa0a0", 3.4);
        mat(c, 16, 1, "#2fa0a0", 2.8);
        net(c, 2, [8, 11], [13, 11]);
        mui(c, 5, (i) =>
          mang(
            c,
            da([-10 + i * 7, -20 - (i === 2 ? 2 : 0)], [-7 + i * 7, -32 - (2 - Math.abs(i - 2)) * 6], [-4 + i * 7, -20]),
            "#ff8a7a",
            1.8,
          ),
        );
        mang(c, da([-14, -2], [-30, -10], [-26, 0], [-32, 8], [-14, 6]), "#7fe0d0", 2);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -44],
            [0, 56],
          ],
          5,
          HOE,
        );
        for (const x of [-13, 0, 13]) mang(c, da([x - 3.5, 58], [x + 3.5, 58], [x, x ? 82 : 92]), "#7fe0d0", 2);
        mang(c, da([-16, 52], [16, 52], [16, 60], [-16, 60]), HOE, 2);
      },
    },
    ren: {
      // Khổng Lồ Nham Thạch: đá đen nứt lửa, đầu bốc cháy
      mau: "#c83a1a",
      co: 1.3,
      tay: ["#3a2a2a", "#d8492a", 23],
      chan: ["#3a2a2a", "#2c2020", 24],
      giay: "#1e1414",
      vai: 1.42,
      sau(c, t) {
        for (const [x, y, g] of [
          [-22, -54, -0.5],
          [18, -58, 0.3],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(g);
          root.VeVat.lua(c, 14, 48, t * 0.6 + x, "#f2642b");
          c.restore();
        }
      },
      than(c) {
        mang(c, da([-29, -52], [-14, -66], [18, -66], [32, -50], [24, -20], [20, 10], [-18, 10], [-24, -20]), "#3a2a2a", 4);
        for (const p of [
          [
            [-18, -58],
            [-8, -40],
            [-16, -22],
            [-6, -6],
          ],
          [
            [-8, -40],
            [10, -34],
            [24, -46],
          ],
          [
            [10, -34],
            [6, -14],
            [16, 4],
          ],
        ]) {
          c.beginPath();
          p.forEach(([x, y]) => c.lineTo(x, y));
          for (const [w, m] of [
            [6, "#d8492a"],
            [2.6, "#ffcf5a"],
          ])
            ((c.lineWidth = w), (c.lineCap = c.lineJoin = "round"), (c.strokeStyle = m), c.stroke());
        }
        mang(c, tron(8, -34, 9), "#ff8a3a", 2.4);
        mang(c, tron(8, -34, 4), "#fff1c4", 0);
      },
      dau(c, t) {
        c.save();
        c.translate(2, -8);
        root.VeVat.lua(c, 21, 62, t * 0.7, "#f2642b");
        c.restore();
        mang(c, da([-19, -12], [-8, -22], [14, -22], [24, -10], [22, 12], [12, 24], [-8, 24], [-20, 10]), "#4a3434", 3.6);
        mat(c, 4, -3, "#ffcf5a", 5);
        mat(c, 17, -3, "#ffcf5a", 4.2);
        mang(c, da([-1, 9], [6, 12], [11, 9], [16, 12], [21, 9], [17, 19], [3, 19]), "#ff8a3a", 2);
      },
      vu(c) {
        chi(
          c,
          [
            [0, -24],
            [0, 52],
          ],
          8,
          "#2c2020",
        );
        mang(c, da([-26, 46], [26, 46], [30, 80], [-30, 80]), "#3a2a2a", 4);
        mang(c, da([-26, 58], [28, 56], [28, 65], [-27, 68]), "#ff8a3a", 2);
      },
    },
  };
  for (const [id, h] of Object.entries(HOA)) HINH[id + "2"] = h;
})(globalThis);
