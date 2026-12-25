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
    if (h === "coc")
      doi(g, () => {
        // đùi sau gập lại, chân trước chống
        tron(g, -30, 34, 19, m, 3, 13);
        tron(g, -26, 32, 10, sang(m, 0.22), 0, 6);
        hop(g, -20, 42, 24, 8, 4, m2, 2.5);
        hop(g, 24, 30, 8, 16, 4, m2, 2.5);
      });
    if (h === "muc")
      doi(g, () => {
        // vòi cuộn hai bên và phía sau
        for (const [x, y, dx, dy] of [
          [-34, 8, -30, 4],
          [-34, 18, -26, 18],
          [-14, 24, -14, 26],
          [10, 24, 6, 24],
        ]) {
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + dx * 0.9, y + dy * 0.2, x + dx * 0.8, y + dy);
          for (const [d, c] of [
            [12, NET],
            [7, m2],
          ]) {
            g.lineWidth = d;
            g.lineCap = "round";
            g.strokeStyle = c;
            g.stroke();
          }
        }
      });
    if (h === "ga") {
      // đuôi cong xoè, cánh cụp hai bên
      for (const [q, dai, c] of [
        [-0.75, 36, "#1f3a3a"],
        [0.75, 36, "#1f3a3a"],
        [-0.35, 40, m2],
        [0.35, 40, m2],
        [0, 39, m],
      ]) {
        g.save();
        g.translate(-28, 0);
        g.rotate(Math.PI + q);
        tron(g, dai / 2, 0, dai / 2, c, 2.5, 7);
        g.restore();
      }
      doi(g, () => {
        tron(g, -8, 30, 24, dam(m, 0.2), 3, 10);
        tron(g, -14, 32, 14, m2, 2, 5);
      });
    }
    if (h === "sau") {
      hinh(
        g,
        [
          [-34, -15],
          [-66, -4],
          [-70, 3],
          [-34, 15],
        ],
        m,
      );
      for (const x of [-60, -49, -38, -8, 4, 16])
        hinh(
          g,
          [
            [x - 5, -5],
            [x + 5, 0],
            [x - 5, 5],
          ],
          m2,
          2,
        );
      doi(g, () => {
        for (const x of [-30, 16]) {
          hop(g, x, 30, 13, 17, 5, m, 2.5);
          for (const d of [1, 5, 9]) hop(g, x + d, 44, 2.5, 6, 1, "#fff3d6", 1);
        }
      });
    }
    if (h === "noc") {
      for (let i = 0; i < 16; i++) {
        const a = (i * HET) / 16;
        hinh(
          g,
          [
            [C(a - 0.12) * 34, S(a - 0.12) * 34],
            [C(a) * 54, S(a) * 54],
            [C(a + 0.12) * 34, S(a + 0.12) * 34],
          ],
          m2,
          2,
        );
      }
      tron(g, 0, 0, 40, bong(g, -20, -30, 20, 30, sang(m, 0.3), dam(m, 0.15)), 3.5);
      for (let i = 0; i < 9; i++) tron(g, C(i * 2.4) * 31, S(i * 2.4) * 31, 3.6, dam(m, 0.4), 0);
      hinh(
        g,
        [
          [-38, 0],
          [-60, -14],
          [-54, 0],
          [-60, 14],
        ],
        m2,
      );
    }
    if (h === "rong") {
      // đuôi uốn khúc, chót đuôi là ngọn lửa, vây lưng
      for (let i = 4; i >= 0; i--) tron(g, -34 - i * 5.5, S(i * 1.1) * 7, 11 - i * 1.5, i & 1 ? m2 : m, 2.5);
      hinh(
        g,
        [
          [-54, -13],
          [-67, -10],
          [-61, -5],
          [-68, 0],
          [-54, 0],
        ],
        "#ffb02e",
        2,
      );
      doi(g, () =>
        hinh(
          g,
          [
            [8, 24],
            [-4, 50],
            [-14, 38],
            [-26, 48],
            [-28, 24],
          ],
          m2,
        ),
      );
    }
    if (h === "seu") {
      doi(g, () => {
        for (const [q, c] of [
          [0.5, "#33313a"],
          [0.25, "#ffffff"],
          [0, m],
        ]) {
          g.save();
          g.translate(12, 20);
          g.rotate(2.2 + q * 0.7);
          tron(g, 20, 0, 24, c, 2.5, 8);
          g.restore();
        }
        hop(g, -62, 5, 28, 4, 2, "#33313a", 1.5);
      });
    }
    if (h === "dien") {
      hop(g, -62, -2.5, 28, 5, 2, dam(m, 0.3), 2);
      hinh(
        g,
        [
          [-56, -5],
          [-68, 0],
          [-56, 5],
        ],
        m2,
        2,
      );
      doi(g, () => {
        g.beginPath();
        g.moveTo(34, 18);
        g.quadraticCurveTo(14, 34, 2, 56);
        g.quadraticCurveTo(-18, 40, -34, 18);
        g.closePath();
        g.fillStyle = bong(g, 0, 18, 0, 56, m, sang(m, 0.35));
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = NET;
        g.stroke();
        for (const [x, y] of [
          [6, 32],
          [-10, 30],
          [0, 43],
        ])
          tron(g, x, y, 3.4, m2, 0);
      });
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
    else if (h === "seu") nong(12, 0, 50, 7);
    else if (h === "noc") nong(8, 0, 32, 20);
    else if (h === "rong") {
      nong(8, 0, 34, 16);
      tron(g, 44, 0, 6, "#ff8a2f", 2);
    } else if (h === "dien")
      doi(g, () => hop(g, 12, 4, 34, 6, 3, m2, 2.5)); // hai càng phóng điện
    else if (h === "sau") {
      nong(8, 0, 40, 8);
      doi(g, () => {
        hinh(
          g,
          [
            [8, 7],
            [48, 6],
            [52, 12],
            [10, 20],
          ],
          m,
        );
        for (const x of [20, 28, 36, 44])
          hinh(
            g,
            [
              [x - 3, 7],
              [x, 1.5],
              [x + 3, 7],
            ],
            "#fff",
            1.2,
          );
      });
    } else if (h === "ten") {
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
    if (h === "coc") doi(g, () => tron(g, 6, 20, 11, sang(m, 0.12), 3)); // hai ổ mắt lồi
    if (h === "muc")
      hinh(
        g,
        [
          [-14, -20],
          [-44, -9],
          [-50, 0],
          [-44, 9],
          [-14, 20],
        ],
        sang(m, 0.1),
        3,
      ); // mũ mực
    if (h === "voi") doi(g, () => tron(g, -4, 24, 16, sang(m, 0.15), 3, 12));
    if (h === "cau") {
      hop(g, -44, -5, 40, 10, 3, m2);
      tron(g, -44, 0, 7, "#ffcf4a");
    }
    if (BVThat.co) thapGiap(g, m);
    else tron(g, 0, 0, 23, bong(g, -16, -20, 14, 20, sang(m, 0.45), m), 3.5);
    if (h === "ga") for (const x of [-16, -7, 2, 10]) tron(g, x, 0, 6.5, "#ff4a3a", 2, 4.5); // mào
    if (h === "seu") tron(g, 0, 0, 11, m2, 2);
    if (h === "noc")
      for (const [x, y] of [
        [-12, -9],
        [-12, 9],
        [-17, 0],
      ])
        tron(g, x, y, 3.4, m2, 1.2);
    if (h === "dien")
      for (const [x, y] of [
        [-12, -10],
        [-12, 10],
        [-16, 0],
      ])
        tron(g, x, y, 3.4, m2, 0);
    if (h === "rong")
      doi(g, () => {
        // sừng và râu
        hinh(
          g,
          [
            [0, 12],
            [-40, 34],
            [-20, 10],
          ],
          "#fff3d6",
          2.5,
        );
        g.beginPath();
        g.moveTo(20, 9);
        g.quadraticCurveTo(32, 26, 46, 20);
        g.lineWidth = 3;
        g.strokeStyle = m2;
        g.stroke();
      });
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
    if (h === "coc")
      for (const [x, y, r] of [
        [-13, -6, 3.6],
        [-9, 9, 3],
        [-2, -1, 2.4],
        [-17, 3, 2.4],
      ])
        tron(g, x, y, r, m2, 1.2);
    if (h === "muc")
      for (const [x, y] of [
        [-32, -4],
        [-26, 5],
        [-14, -9],
        [-10, 11],
      ])
        tron(g, x, y, 2.8, m2, 0);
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
  // Rết Thép: nhiều đốt nối nhau, càng cong phía trước
  function ret(g, m) {
    for (let i = 5; i >= 0; i--) {
      const x = 22 - i * 15,
        r = 25 - i * 2.4;
      doi(g, () => {
        g.beginPath();
        g.moveTo(x, r * 0.6);
        g.lineTo(x - 8, r + 10);
        g.lineTo(x - 17, r + 15);
        for (const [d, c] of [
          [8, NET],
          [4, "#ffb84a"],
        ]) {
          g.lineWidth = d;
          g.lineCap = "round";
          g.strokeStyle = c;
          g.stroke();
        }
      });
      tron(g, x, 0, r * 0.62, bong(g, x, -r, x, r, sang(m, 0.35), dam(m, 0.25)), 3.5, r);
      hop(g, x - 2, -r * 0.7, 4, r * 1.4, 2, dam(m, 0.4), 0);
    }
    doi(g, () => {
      hinh(
        g,
        [
          [34, 12],
          [58, 20],
          [64, 4],
          [50, 10],
          [38, 4],
        ],
        "#ffb84a",
      );
      tron(g, 30, 9, 6, "#d8ff5a", 2.5);
      tron(g, 32, 9, 2.4, NET, 0);
    });
  }
  // Bọ Nổ cõng thùng thuốc, Bọ Pháo cõng nòng ngắn mà to
  const boNo = (g) => {
    doi(g, () => {
      for (const x of [-14, 2, 16]) hop(g, x, 14, 5, 20, 2, "#3b3540", 2);
    });
    tron(g, 0, 0, 23, bong(g, -15, -18, 15, 18, "#ff9a6a", "#a82a20"), 3.5, 19);
    for (const x of [-9, 3]) hop(g, x, -18, 5, 36, 1, "#ffe04a", 0);
    tron(g, -2, 0, 7, "#2a1a24", 2);
    tron(g, -2, 0, 3.5, "#fff3b0", 0);
    doi(g, () => tron(g, 18, 7, 5, "#fff3b0", 2));
  };
  const boPhao = (g) => {
    doi(g, () => {
      for (const x of [-16, 0, 14]) hop(g, x, 17, 6, 19, 2, "#3b3540", 2);
    });
    tron(g, -2, 0, 26, bong(g, -15, -18, 15, 18, "#9fc4a8", "#33604a"), 3.5, 21);
    hop(g, 4, -10, 32, 20, 6, "#8f8798");
    hop(g, 30, -13, 9, 26, 4, "#ffcf5a");
    doi(g, () => tron(g, 2, 14, 4.5, "#ff6a4a", 2));
  };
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
  Object.assign(DO_GAN, {
    trang(g, x, y, k, t) {
      const b = y - k * 0.34 + S(t * 2) * k * 0.03;
      g.beginPath();
      g.arc(x, b, k * 0.21, 0.6, 5.1);
      g.quadraticCurveTo(x - k * 0.06, b, x + C(0.6) * k * 0.21, b + S(0.6) * k * 0.21);
      g.fillStyle = "#ffe89a";
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = NET;
      g.stroke();
    },
    tre(g, x, y, k, t) {
      for (const [d, h] of [
        [-0.12, 0.4],
        [0.1, 0.52],
      ]) {
        const l = S(t * 2 + d * 9) * k * 0.03;
        hop(g, x + d * k - k * 0.03, y - k * h, k * 0.065, k * h, 2, "#7fbf4a", 1.5);
        g.fillStyle = "#4f8a2c";
        g.fillRect(x + d * k - k * 0.03, y - k * h * 0.5, k * 0.065, k * 0.02);
        hinh(
          g,
          [
            [x + d * k, y - k * h],
            [x + d * k + k * 0.2 + l, y - k * h - k * 0.1],
            [x + d * k + k * 0.07, y - k * h + k * 0.05],
          ],
          "#a9d65a",
          1.4,
        );
      }
    },
    phao(g, x, y, k, t) {
      hop(g, x - k * 0.05, y - k * 0.3, k * 0.1, k * 0.3, 2, "#d8322e", 1.6);
      for (let i = 0; i < 10; i++) {
        const q = (t * 1.5 + i * 0.1) % 1,
          a = -HET / 4 + (((i * 37) % 10) / 10 - 0.5) * 1.8;
        g.globalAlpha = 1 - q;
        tron(
          g,
          x + C(a) * q * k * 0.45,
          y - k * 0.32 + S(a) * q * k * 0.45 + q * q * k * 0.15,
          k * 0.035,
          ["#ffe04a", "#ff7a5a", "#8fe0ff"][i % 3],
          0,
        );
      }
      g.globalAlpha = 1;
    },
  });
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
  // Xác xe: dùng lớp hông tối của hai hình trên, không còn tháp quay
  function xac(g, X, son, x, y, h, n, T) {
    const goc = D.SON[son]?.[1] || X.mau,
      m = BVThat.co ? pha(goc, "#6a6256", 0.26) : goc,
      k = X.hinh + m,
      t = hinhXe("t" + k, (c) => than(c, X, m, X.mau2))[1],
      p = hinhXe("p" + k, (c) => thap(c, X, m, X.mau2))[1];
    chong(g, [t, t], x, y, h, T * 1.72, T * 0.1, 0);
    chong(g, [p, p], x + T * 0.12, y + T * 0.05, n + 0.7, T * 1.58, T * 0.06, T * 0.08);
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
    xac,
    anh,
    hinhXe,
    chong,
    cua,
    ret,
    boSat,
    boNo,
    boPhao,
    truPhao,
    // đổi mức đồ hoạ: chụp lại mọi hình
    xoaKho() {
      KHO.clear();
      ANH.clear();
    },
  };
})();
