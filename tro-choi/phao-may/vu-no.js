// Pháo Mây: mỗi loại đạn một kiểu nổ. Vẽ trong hệ toạ độ có tâm nổ ở (0, 0) và bán kính nổ bằng 1.
// m: ba màu quầng nổ từ trong ra ngoài, m[1] cũng là màu vệt đạn; ve(g, u): u chạy từ 0 tới 1.
((goc) => {
  const VIEN = "#3a2350",
    T = Math.PI * 2;
  const to = (g, mau, ve, vien = VIEN, day = 0.045) => {
    g.beginPath();
    ve();
    if (mau) {
      g.fillStyle = mau;
      g.fill();
    }
    if (vien) {
      g.strokeStyle = vien;
      g.lineWidth = day;
      g.stroke();
    }
  };
  const tron = (g, x, y, r, mau, vien) => to(g, mau, () => g.arc(x, y, Math.max(0, r), 0, T), vien);
  const nhieu = (g, ds, mau, vien) =>
    to(
      g,
      mau,
      () => {
        ds.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
      },
      vien,
    );
  const ra = (u) => 1 - (1 - u) ** 3; // nhanh lúc đầu, chậm dần
  // n mảnh văng đều quanh tâm: xa là quãng văng, xoay là vòng tự quay, roi là độ rơi về cuối
  const vang = (g, n, u, { xa = 1, xoay = 0, roi = 0.5, lech = 0, cung = T } = {}, ve) => {
    for (let i = 0; i < n; i++) {
      const a = lech + (i / (cung === T ? n : Math.max(1, n - 1))) * cung,
        d = ra(u) * xa * (0.8 + ((i * 7) % 5) * 0.1);
      g.save();
      g.translate(Math.cos(a) * d, Math.sin(a) * d + roi * u * u);
      g.rotate(a + xoay * u * (i & 1 ? 1 : -1));
      ve(i);
      g.restore();
    }
  };
  const tim = (g, r, mau) =>
    to(g, mau, () => {
      g.moveTo(0, r);
      g.bezierCurveTo(-r * 1.7, -r * 0.3, -r * 0.8, -r * 1.3, 0, -r * 0.45);
      g.bezierCurveTo(r * 0.8, -r * 1.3, r * 1.7, -r * 0.3, 0, r);
    });
  const sao = (g, n, r1, r2, mau, vien) =>
    nhieu(
      g,
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / (n * 2)) * T - T / 4,
          r = i & 1 ? r2 : r1;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      mau,
      vien,
    );
  const luoi = (g, x, cao, rong, mau) =>
    to(
      g,
      mau,
      () => {
        g.moveTo(x - rong, 0.35);
        g.quadraticCurveTo(x - rong * 1.2, -cao * 0.45, x + rong * 0.2, -cao);
        g.quadraticCurveTo(x + rong * 1.3, -cao * 0.35, x + rong, 0.35);
        g.closePath();
      },
      "",
    );

  const NO = {
    apple: {
      m: ["#fff3d0", "#ff5f56", "#b3202c"],
      ve(g, u) {
        vang(g, 6, u, { xa: 0.95, xoay: 4 }, () => {
          to(g, "#e8343f", () => g.arc(0, 0, 0.23, -1.57, 1.57));
          to(g, "#fff4d8", () => g.ellipse(0, 0, 0.1, 0.18, 0, -1.57, 1.57), "");
        });
        vang(g, 3, u, { xa: 0.6, xoay: 3, lech: 0.5 }, () => to(g, "#6fce4a", () => g.ellipse(0, 0, 0.17, 0.08, 0, 0, T)));
      },
    },
    banana: {
      m: ["#fffbd0", "#ffe04a", "#d99a16"],
      ve(g, u) {
        vang(g, 7, u, { xa: 0.95, xoay: 7 }, () =>
          to(g, "#ffd935", () => {
            g.moveTo(-0.24, -0.1);
            g.quadraticCurveTo(0, 0.24, 0.24, -0.1);
            g.quadraticCurveTo(0, 0.06, -0.24, -0.1);
          }),
        );
      },
    },
    burger: {
      m: ["#fff0c0", "#ffb03a", "#a5541c"],
      ve(g, u) {
        const e = ra(u);
        to(g, "", () => g.ellipse(0, 0.35, 1.25 * e, 0.3 * e, 0, 0, T), "#ffe6a8", 0.12 * (1 - u) + 0.01);
        [
          ["#d98a35", 0.13],
          ["#7a3f22", 0.1],
          ["#ffd23f", 0.05],
          ["#6fce4a", 0.06],
          ["#e8a04a", 0.24],
        ].forEach(([c, d], i) => {
          g.save();
          g.translate(Math.sin(i * 2.3) * 0.25 * e, 0.3 - e * (0.15 + i * 0.27) + u * u * 0.6);
          g.rotate(Math.sin(i * 4.1) * e * 0.6);
          to(g, c, () => g.roundRect(-0.42, -d / 2, 0.84, d, i === 4 ? [0.24, 0.24, 0.05, 0.05] : 0.05));
          g.restore();
        });
      },
    },
    cake: {
      m: ["#ffffff", "#ffb3dc", "#e8589f"],
      ve(g, u) {
        const M = ["#ff5c8a", "#ffd23f", "#5cc8ff", "#8df08a", "#c77dff"];
        vang(g, 22, u, { xa: 1.1, xoay: 9, roi: 0.7 }, (i) => {
          g.fillStyle = M[i % 5];
          g.fillRect(-0.06, -0.03, 0.13, 0.06);
        });
        for (let i = -2; i <= 2; i++) {
          const y = 0.35 - Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (0.75 - Math.abs(i) * 0.12);
          to(g, i & 1 ? "#ff9ad1" : "#fff", () => g.rect(i * 0.24 - 0.04, y, 0.08, 0.34));
          to(g, "#ffb02e", () => g.ellipse(i * 0.24, y - 0.09, 0.05, 0.1, 0, 0, T), "#fff3b0");
        }
      },
    },
    carrot: {
      m: ["#fff0d0", "#ff9a3c", "#c2571a"],
      ve(g, u) {
        const cao = Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5);
        for (let i = -3; i <= 3; i++) {
          const x = i * 0.26,
            c = (1.1 - Math.abs(i) * 0.2) * cao;
          nhieu(
            g,
            [
              [x - 0.12, 0.4],
              [x + i * 0.1, 0.4 - c],
              [x + 0.12, 0.4],
            ],
            "#ff8a2a",
          );
          to(g, "", () => g.arc(x + i * 0.04, 0.4 - c * 0.4, 0.05, 0, 2.6), "#ffc98a", 0.03);
        }
        vang(g, 5, u, { xa: 0.8, cung: Math.PI, lech: Math.PI }, () => to(g, "#5fb83a", () => g.ellipse(0, 0, 0.16, 0.045, 0, 0, T)));
      },
    },
    cheese: {
      m: ["#fffde0", "#ffdf5a", "#e0a21c"],
      ve(g, u) {
        const e = ra(u);
        to(g, "rgb(255 214 70 / .75)", () => {
          for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * T,
              r = e * (0.95 + Math.sin(a * 7) * 0.13);
            g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
        });
        for (let i = 0; i < 8; i++) {
          const a = i * 2.4;
          tron(g, Math.cos(a) * 0.62 * e, Math.sin(a) * 0.62 * e, 0.17 * e * (0.6 + (i % 3) * 0.3), "#c98a14");
        }
      },
    },
    cookie: {
      m: ["#fff2d8", "#e0a058", "#8a5426"],
      ve(g, u) {
        vang(g, 8, u, { xa: 0.85, xoay: 2 }, (i) => {
          nhieu(
            g,
            [
              [-0.16, -0.12],
              [0.08, -0.17],
              [0.2, 0.05],
              [-0.02, 0.17],
            ],
            "#d9964e",
          );
          tron(g, 0.02, 0, 0.045, "#5a3018", "");
          if (i & 1) tron(g, -0.07, -0.05, 0.03, "#5a3018", "");
        });
      },
    },
    donut: {
      m: ["#fff0fa", "#ff8fce", "#b85a2c"],
      ve(g, u) {
        const r = 0.25 + ra(u) * 0.75,
          d = 0.34 * (1 - u * 0.7);
        for (const [c, k] of [
          [VIEN, d + 0.09],
          ["#d98a4a", d],
          ["#ff8fce", d * 0.68],
        ])
          to(g, "", () => g.arc(0, 0, r, 0, T), c, k);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * T + u * 2;
          g.save();
          g.translate(Math.cos(a) * r, Math.sin(a) * r);
          g.rotate(i * 1.9);
          g.fillStyle = ["#fff", "#ffe04a", "#6fd8ff"][i % 3];
          g.fillRect(-0.05, -0.016, 0.1, 0.032);
          g.restore();
        }
      },
    },
    fish: {
      m: ["#ffffff", "#6fc3ff", "#2a7fd0"],
      ve(g, u) {
        const e = Math.sin(Math.min(1, u * 1.25) * Math.PI);
        for (let i = -3; i <= 3; i++)
          to(g, i & 1 ? "#8fd6ff" : "#4aa8f0", () => {
            const x = i * 0.27,
              c = 0.35 - e * (1.25 - Math.abs(i) * 0.24);
            g.moveTo(x - 0.17, 0.4);
            g.quadraticCurveTo(x - 0.06, c + 0.3, x + i * 0.09, c);
            g.quadraticCurveTo(x + 0.14, c + 0.3, x + 0.17, 0.4);
          });
        vang(g, 9, u, { xa: 1.1, roi: 0.9, cung: Math.PI, lech: Math.PI }, () => tron(g, 0, 0, 0.06, "#dff4ff", "#2a7fd0"));
      },
    },
    fries: {
      m: ["#fff8d0", "#ffcf3a", "#e0482a"],
      ve(g, u) {
        vang(g, 11, u, { xa: 1.1, xoay: 1.4, roi: 0.7, cung: 2.6, lech: -2.87 }, () =>
          to(g, "#ffd04a", () => g.rect(-0.24, -0.045, 0.48, 0.09)),
        );
      },
    },
    grenade: {
      m: ["#fff6cf", "#ff9a2e", "#7a4a34"],
      ve(g, u) {
        const e = ra(u),
          y = 0.35 - e * 1.05;
        to(g, "#b8703c", () => {
          g.moveTo(-0.34, 0.4);
          g.quadraticCurveTo(-0.1, 0.1, -0.16, y);
          g.lineTo(0.16, y);
          g.quadraticCurveTo(0.1, 0.1, 0.34, 0.4);
        });
        for (const [x, dy, r, c] of [
          [-0.36, 0.04, 0.27, "#c8804a"],
          [0.36, 0.04, 0.27, "#c8804a"],
          [0, -0.12, 0.38, "#e8a05a"],
          [-0.1, -0.2, 0.17, "#ffd890"],
        ])
          tron(g, x * e, y + dy, r * (0.4 + e * 0.6), c, c === "#ffd890" ? "" : VIEN);
      },
    },
    ice_cream: {
      m: ["#ffffff", "#a5ecff", "#58b4ea"],
      ve(g, u) {
        g.save();
        g.rotate(u * 0.7);
        g.scale(ra(u), ra(u));
        g.lineCap = "round";
        for (const [c, d] of [
          ["#4a9ad8", 0.15],
          ["#f2fcff", 0.08],
        ])
          for (let i = 0; i < 6; i++) {
            g.save();
            g.rotate((i / 6) * T);
            to(
              g,
              "",
              () => {
                g.moveTo(0, 0);
                g.lineTo(1, 0);
                for (const k of [0.45, 0.72]) {
                  g.moveTo(k + 0.2, -0.2);
                  g.lineTo(k, 0);
                  g.lineTo(k + 0.2, 0.2);
                }
              },
              c,
              d,
            );
            g.restore();
          }
        g.restore();
      },
    },
    pizza: {
      m: ["#fff4c8", "#ffb53a", "#d8402a"],
      ve(g, u) {
        vang(g, 8, u, { xa: 0.72, xoay: 0.6, roi: 0.35 }, () => {
          nhieu(
            g,
            [
              [-0.22, 0],
              [0.24, -0.17],
              [0.24, 0.17],
            ],
            "#ffcf5a",
          );
          to(g, "#c97a34", () => g.roundRect(0.2, -0.19, 0.1, 0.38, 0.05));
          tron(g, 0.09, 0, 0.055, "#d8322a", "");
        });
      },
    },
    pumpkin: {
      m: ["#fff0a0", "#ff8b2b", "#6a2a86"],
      ve(g, u) {
        const e = ra(u);
        g.save();
        g.translate(0, -u * 0.35);
        g.scale(e, e);
        for (let i = -2; i <= 2; i++) luoi(g, i * 0.34, 1.25 - Math.abs(i) * 0.22, 0.24, "#7a34a0");
        for (const x of [-0.42, 0.42, 0]) to(g, "#ff8b2b", () => g.ellipse(x, 0.05, 0.4, 0.55, 0, 0, T));
        for (const x of [-0.32, 0.32])
          nhieu(
            g,
            [
              [x - 0.15, 0],
              [x, -0.24],
              [x + 0.15, 0],
            ],
            "#fff3a0",
            "",
          );
        nhieu(
          g,
          [
            [-0.46, 0.15],
            [-0.2, 0.22],
            [-0.1, 0.12],
            [0.02, 0.23],
            [0.14, 0.12],
            [0.22, 0.22],
            [0.46, 0.15],
            [0.2, 0.43],
            [-0.2, 0.43],
          ],
          "#fff3a0",
          "",
        );
        g.restore();
      },
    },
    rocket: {
      m: ["#ffffff", "#ffb04a", "#e0401c"],
      ve(g, u) {
        const e = ra(u);
        g.save();
        g.rotate(0.4);
        sao(g, 8, 1.25 * e, 0.42 * e * (1 - u * 0.5), "#ff6b2a");
        sao(g, 8, 0.85 * e, 0.3 * e, "#ffe27a", "");
        g.restore();
        to(g, "", () => g.ellipse(0, 0, 1.3 * e, 0.42 * e, -0.25, 0, T), "#e8e0e8", 0.13 * (1 - u) + 0.01);
      },
    },
    sushi: {
      m: ["#fff0ea", "#ff7d6a", "#b8243c"],
      ve(g, u) {
        const e = 1 - u * u;
        g.lineCap = "round";
        for (let i = 0; i < 7; i++)
          to(
            g,
            "",
            () => {
              // xoắn vào tâm: đạn này hút máu về
              for (let k = 0; k < 12; k++) {
                const a = (i / 7) * T + k * 0.17 + u * 5,
                  r = 1.15 * e * (1 - k / 14);
                g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
              }
            },
            i & 1 ? "#ff4d5e" : "#ffd0c0",
            0.09,
          );
        vang(g, 5, u, { xa: 0.8, xoay: 3 }, () => {
          to(g, "#fff", () => g.roundRect(-0.17, -0.06, 0.34, 0.17, 0.07));
          to(g, "#ff8a5a", () => g.roundRect(-0.19, -0.12, 0.38, 0.11, 0.05));
        });
      },
    },
    taco: {
      m: ["#f4ffc0", "#9be04a", "#3f8a1f"],
      ve(g, u) {
        const e = ra(u);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            r = (0.3 + (i % 4) * 0.2) * e;
          tron(
            g,
            Math.cos(a) * r,
            Math.sin(a) * r * 0.75 - u * 0.4 * (i % 3),
            (0.33 - (i % 4) * 0.05) * (1 - u * 0.35),
            i & 1 ? "#7cc832" : "#a8ea58",
          );
        }
        for (let i = 0; i < 6; i++) tron(g, Math.sin(i * 2.7) * 0.7, 0.2 - u * (0.9 + (i % 3) * 0.3), 0.07, "#eaffb0", "#3f8a1f");
      },
    },
    watermelon: {
      m: ["#fff0f0", "#ff6b86", "#2f9a4a"],
      ve(g, u) {
        vang(g, 7, u, { xa: 0.95, xoay: 5 }, () => {
          to(g, "#3fae52", () => g.arc(0, 0, 0.25, 0, Math.PI));
          to(g, "#ff5470", () => g.arc(0, 0, 0.18, 0, Math.PI), "#eaffd8", 0.03);
        });
        vang(g, 12, u, { xa: 1.25, lech: 0.3, roi: 0.8 }, () => to(g, "#2b1a22", () => g.ellipse(0, 0, 0.055, 0.03, 0, 0, T), ""));
      },
    },
    cupcake: {
      m: ["#ffffff", "#ff9ad1", "#c95aa8"],
      ve(g, u) {
        for (let i = 0; i < 8; i++) {
          g.save();
          g.translate(Math.sin(i * 2.2) * 0.85 * ra(u) + Math.sin(u * 6 + i) * 0.06, 0.45 - ra(u) * (0.4 + (i % 4) * 0.34));
          tim(g, 0.14 + (i % 3) * 0.05, i & 1 ? "#ff5c9a" : "#ffc2e2");
          g.restore();
        }
      },
    },
    hot_dog: {
      m: ["#fff3b0", "#ff8b2b", "#c22a14"],
      ve(g, u) {
        const e = Math.sin(Math.min(1, u * 1.3) * Math.PI);
        for (const [k, c] of [
          [1, "#e8401c"],
          [0.7, "#ff9d2e"],
          [0.4, "#ffe98a"],
        ])
          for (let i = -3; i <= 3; i++)
            luoi(g, i * 0.27, k * (1.2 - Math.abs(i) * 0.2) * e * (0.85 + Math.sin(u * 22 + i * 2) * 0.15), 0.18 * k + 0.05, c);
      },
    },
    gem_pink: {
      m: ["#ffffff", "#ff8ae0", "#a02ac0"],
      ve(g, u) {
        const e = ra(u);
        for (let i = 0; i < 8; i++) {
          g.save();
          g.rotate((i / 8) * T + 0.2);
          nhieu(
            g,
            [
              [0.1, -0.05],
              [1.35 * e, 0],
              [0.1, 0.05],
            ],
            "rgb(255 210 250 / .8)",
            "",
          );
          g.restore();
        }
        const r = 0.6 * e * (1 - u * 0.3);
        nhieu(
          g,
          [
            [-r, -r * 0.3],
            [-r * 0.55, -r * 0.85],
            [r * 0.55, -r * 0.85],
            [r, -r * 0.3],
            [0, r],
          ],
          "#ff6fd4",
        );
        nhieu(
          g,
          [
            [-r * 0.4, -r * 0.3],
            [0, -r * 0.85],
            [r * 0.4, -r * 0.3],
            [0, r],
          ],
          "#ffc4f0",
          "#fff",
        );
      },
    },
    meteor: {
      m: ["#ffffff", "#ffd86a", "#6a5aff"],
      ve(g, u) {
        const e = ra(u);
        g.save();
        g.rotate(u * 1.2);
        sao(g, 5, 0.95 * e, 0.42 * e, "#ffd23f");
        sao(g, 5, 0.55 * e, 0.25 * e, "#fff6cf", "");
        g.restore();
        vang(g, 7, u, { xa: 1.25, xoay: 5, lech: 0.3 }, (i) => sao(g, 5, 0.13, 0.06, i & 1 ? "#9a8cff" : "#fff", VIEN));
      },
    },
    coin: {
      m: ["#fffbd8", "#ffd23f", "#c98a14"],
      ve(g, u) {
        for (let i = 0; i < 10; i++) {
          const x = Math.sin(i * 2.4) * 1.05 * u,
            y = 0.3 - Math.sin(u * Math.PI) * (0.7 + (i % 4) * 0.22) + u * 0.25,
            k = Math.abs(Math.cos(u * 11 + i)) * 0.15 + 0.02;
          to(g, "#ffd23f", () => g.ellipse(x, y, k, 0.16, 0, 0, T), "#8a5a0c");
          to(g, "#fff0a0", () => g.ellipse(x, y, k * 0.5, 0.09, 0, 0, T), "");
        }
      },
    },
    crystal: {
      m: ["#ffffff", "#9fe6ff", "#4a7ae8"],
      ve(g, u) {
        const e = Math.min(1, u * 3.2) * (1 - Math.max(0, u - 0.75));
        for (let i = 0; i < 11; i++) {
          const d = (0.75 + ((i * 5) % 4) * 0.17) * e;
          g.save();
          g.rotate((i / 11) * T);
          nhieu(
            g,
            [
              [0, -0.11],
              [d * 0.75, -0.13],
              [d, 0],
              [d * 0.75, 0.13],
              [0, 0.11],
            ],
            i & 1 ? "#7fcdf8" : "#c8f2ff",
          );
          to(
            g,
            "",
            () => {
              g.moveTo(0.1, 0);
              g.lineTo(d, 0);
            },
            "#fff",
            0.03,
          );
          g.restore();
        }
      },
    },
    baguette: {
      m: ["#fff6dc", "#f0b45a", "#a8642a"],
      ve(g, u) {
        vang(g, 7, u, { xa: 1, xoay: 9 }, () => {
          to(g, "#e8a94e", () => g.ellipse(0, 0, 0.24, 0.1, 0, 0, T));
          to(
            g,
            "",
            () => {
              for (const x of [-0.1, 0, 0.1]) {
                g.moveTo(x - 0.03, -0.06);
                g.lineTo(x + 0.03, 0.05);
              }
            },
            "#fff1cc",
            0.035,
          );
        });
        to(g, "", () => g.arc(0, 0, 0.35 + ra(u) * 0.5, u * 9, u * 9 + 4.4), "#fff1cc", 0.07 * (1 - u));
      },
    },
    grape: {
      m: ["#f6e6ff", "#a85ce0", "#5c2391"],
      ve(g, u) {
        vang(g, 9, u, { xa: 0.9, roi: 0.8, lech: 0.3 }, (i) => {
          tron(g, 0, 0, 0.13 + (i % 3) * 0.02, i & 1 ? "#a85ce0" : "#7a35bd");
          tron(g, -0.04, -0.05, 0.035, "#f0dcff", "");
        });
        vang(g, 3, u, { xa: 0.5, xoay: 3, lech: 1 }, () => to(g, "#6fce4a", () => g.ellipse(0, 0, 0.16, 0.09, 0, 0, T)));
      },
    },
    durian: {
      m: ["#fff8c4", "#c8d440", "#6d7a1c"],
      ve(g, u) {
        vang(g, 12, u, { xa: 1.05, roi: 0.2 }, () =>
          nhieu(
            g,
            [
              [-0.1, -0.1],
              [0.2, 0],
              [-0.1, 0.1],
            ],
            "#8fa02c",
          ),
        );
        vang(g, 4, u, { xa: 0.5, xoay: 2, lech: 0.8 }, () => to(g, "#ffe88a", () => g.ellipse(0, 0, 0.2, 0.13, 0, 0, T)));
      },
    },
    rice: {
      m: ["#ffffff", "#f2ecd6", "#c9b98a"],
      ve(g, u) {
        vang(g, 18, u, { xa: 0.95, xoay: 5, roi: 0.7 }, (i) =>
          to(g, i % 4 ? "#fffdf2" : "#e0b25a", () => g.ellipse(0, 0, 0.09, 0.045, 0, 0, T), VIEN, 0.025),
        );
        vang(g, 3, u, { xa: 0.45, xoay: 2, lech: 0.4 }, () => to(g, "#4f9d46", () => g.rect(-0.16, -0.07, 0.32, 0.14)));
      },
    },
    skewer: {
      m: ["#fff0c8", "#ff9a3c", "#a84a1c"],
      ve(g, u) {
        const e = ra(u);
        for (let i = 0; i < 6; i++) {
          g.save();
          g.rotate((i / 6) * T + 0.26);
          to(g, "#e8c48a", () => g.rect(0.15, -0.03, 1.05 * e, 0.06));
          to(g, i & 1 ? "#c2562c" : "#5cb04a", () => g.rect(0.75 * e, -0.11, 0.2, 0.22));
          g.restore();
        }
      },
    },
    popcorn: {
      m: ["#ffffff", "#ffe48a", "#e0a02c"],
      ve(g, u) {
        vang(g, 14, u, { xa: 1.15, roi: 0.7, lech: 0.2 }, (i) => {
          for (const [x, y] of [
            [-0.07, 0],
            [0.07, 0.02],
            [0, -0.08],
          ])
            tron(g, x, y, 0.09, i % 3 ? "#fff8dc" : "#ffdf7a", i % 3 ? "#c9a04a" : VIEN);
        });
      },
    },
    egg: {
      m: ["#ffffff", "#ffc13c", "#ff6b2e"],
      ve(g, u) {
        const e = ra(u);
        to(g, "#fffdf2", () => {
          for (let i = 0; i <= 24; i++) {
            const a = (i / 24) * T,
              r = (0.85 + Math.sin(a * 5) * 0.13) * e;
            g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
          }
        });
        tron(g, 0, 0, 0.36 * e, "#ffb52e");
        tron(g, -0.1, -0.12, 0.08 * e, "#fff3c0", "");
        vang(g, 8, u, { xa: 1.2, xoay: 5, lech: 0.3 }, () =>
          nhieu(
            g,
            [
              [-0.12, 0.08],
              [0, -0.12],
              [0.13, 0.06],
            ],
            "#ffe9d0",
          ),
        );
      },
    },
    gummy: {
      m: ["#f4e6ff", "#b06bff", "#4a1f8f"],
      ve(g, u) {
        // xoáy vào tâm
        for (let i = 0; i < 5; i++) {
          g.save();
          g.rotate((i / 5) * T - u * 5);
          to(g, "", () => g.arc(0.35, 0, 0.75 * (1 - u) + 0.1, 2.2, 4.4), i & 1 ? "#e2c8ff" : "#b06bff", 0.12 * (1 - u) + 0.02);
          g.restore();
        }
        tron(g, 0, 0, 0.3 * Math.sin(Math.min(1, u * 1.2) * Math.PI), "#3a1670");
      },
    },
    squid: {
      m: ["#d8c8ff", "#6a4aa8", "#1d1430"],
      ve(g, u) {
        const e = ra(u);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            d = (0.25 + (i % 3) * 0.28) * e;
          tron(g, Math.cos(a) * d, Math.sin(a) * d, (0.2 + (i % 4) * 0.06) * e, "#2a1d44", "");
        }
        vang(g, 10, u, { xa: 1.25, roi: 0.6, lech: 0.3 }, (i) => tron(g, 0, 0, 0.05 + (i % 3) * 0.025, "#2a1d44", ""));
      },
    },
    noodle: {
      m: ["#fff6d8", "#ffcf5a", "#c98a1e"],
      ve(g, u) {
        const e = ra(u);
        for (let i = 0; i < 7; i++) {
          g.save();
          g.rotate((i / 7) * T + u);
          for (const [m, day] of [
            [VIEN, 0.13],
            ["#ffd76a", 0.075],
          ])
            to(
              g,
              "",
              () => {
                g.moveTo(0, 0);
                g.bezierCurveTo(0.35 * e, -0.4 * e, 0.6 * e, 0.45 * e, 1.05 * e, -0.05);
              },
              m,
              day,
            );
          g.restore();
        }
      },
    },
    cotton: {
      m: ["#ffffff", "#ffb3dc", "#c98ae8"],
      ve(g, u) {
        vang(g, 9, u, { xa: 0.75, roi: -0.3 }, (i) => tron(g, 0, 0, 0.3 * (1 - u * 0.5), i & 1 ? "#ffc8e6" : "#e2d0ff", "#fff"));
      },
    },
    chili: {
      m: ["#fff3b0", "#ff4a24", "#8a0f0a"],
      ve(g, u) {
        sao(g, 9, 1.1 * ra(u) * (1 - u * 0.4), 0.4 * ra(u), "#ff4a24");
        sao(g, 9, 0.6 * ra(u) * (1 - u * 0.4), 0.25 * ra(u), "#ffd23f", "");
        vang(g, 8, u, { xa: 1.2, roi: 0.8, lech: 0.4 }, () => to(g, "#ffe9a0", () => g.ellipse(0, 0, 0.06, 0.045, 0, 0, T)));
      },
    },
    thu: {
      m: ["#fffbe8", "#ffc46a", "#c9743a"],
      ve(g, u) {
        const e = 0.5 + ra(u) * 0.5;
        g.save();
        g.scale(e, e);
        to(g, "#ffb04a", () => g.ellipse(0, 0.25, 0.42, 0.34, 0, 0, T));
        for (const [x, y] of [
          [-0.55, -0.12],
          [-0.2, -0.42],
          [0.2, -0.42],
          [0.55, -0.12],
        ])
          to(g, "#ffb04a", () => g.ellipse(x, y, 0.15, 0.2, x * 0.5, 0, T));
        g.restore();
      },
    },
  };
  // Bạn đồng hành ra đòn thì đạn mang tên "thu:<con thú>", nổ thành dấu chân.
  goc.PMNo = { NO, kieu: (dan) => NO[String(dan).startsWith("thu:") ? "thu" : dan] };
  if (typeof module === "object") module.exports = goc.PMNo;
})(globalThis);
