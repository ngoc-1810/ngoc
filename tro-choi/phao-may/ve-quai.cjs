// Pháo Mây: vẽ các quái và bia tự nghĩ ra tệp trong thư mục anh. Chỉ chạy khi muốn sửa hình: node ve-quai.cjs (cần gói playwright).
// Mỗi tệp 11 khung như các quái khác: 0-1 đứng, 2-5 đi, 6 bắn, 7 đau, 8-9 vui, 10 gục. Khung vẽ 300 x 300, chân ở y = 277, mặt quay sang phải.
const fs = require("node:fs"),
  path = require("node:path");

function trongTrang() {
  const V = "#2a1d30",
    T = Math.PI * 2;
  const ra = {};
  const hinh = (g, to, ve, vien = V, day = 7) => {
    g.beginPath();
    ve(g);
    if (to) {
      g.fillStyle = to;
      g.fill();
    }
    if (vien) {
      g.lineWidth = day;
      g.lineJoin = g.lineCap = "round";
      g.strokeStyle = vien;
      g.stroke();
    }
  };
  const tron = (g, x, y, r, to, vien, day) => hinh(g, to, () => g.arc(x, y, r, 0, T), vien, day);
  const bau = (g, x, y, a, b, to, vien, day) => hinh(g, to, () => g.ellipse(x, y, a, b, 0, 0, T), vien, day);
  const chuyen = (g, y0, y1, a, b) => {
    const q = g.createLinearGradient(0, y0, 0, y1);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    return q;
  };
  // Hai mắt; kieu: mo, dau (nhắm chặt), vui, can (cau mày)
  const mat = (g, x, y, r, cach, kieu, trong = "#fff") => {
    for (const h of [-1, 1]) {
      const X = x + h * cach;
      if (kieu === "dau")
        hinh(
          g,
          "",
          () => {
            g.moveTo(X - r, y - r * 0.7);
            g.lineTo(X + r * 0.5 * h * -1, y);
            g.lineTo(X - r, y + r * 0.7);
          },
          V,
          r * 0.42,
        );
      else if (kieu === "vui") hinh(g, "", () => g.arc(X, y + r * 0.3, r * 0.8, Math.PI * 1.08, Math.PI * 1.92), V, r * 0.45);
      else {
        tron(g, X, y, r, trong, V, r * 0.3);
        tron(g, X + r * 0.3, y + r * 0.1, r * 0.48, V, "");
        tron(g, X + r * 0.12, y - r * 0.16, r * 0.17, "#fff", "");
        if (kieu === "can")
          hinh(
            g,
            "",
            () => {
              g.moveTo(X + h * r * 1.1, y - r * 1.75);
              g.lineTo(X - h * r * 0.7, y - r * 1.12);
            },
            V,
            r * 0.5,
          );
      }
    }
  };
  const mieng = (g, x, y, r, kieu) => {
    if (kieu === "ha") bau(g, x, y, r * 0.75, r, "#7a1530", V, 5);
    else if (kieu === "meu") hinh(g, "", () => g.arc(x, y + r, r, Math.PI * 1.15, Math.PI * 1.85), V, 6);
    else
      hinh(
        g,
        "#7a1530",
        () => {
          g.arc(x, y - r * 0.2, r, 0, Math.PI);
          g.closePath();
        },
        V,
        5,
      );
  };
  // f → tình trạng: nhún (n), nghiêng (q), nét mặt
  let mem = false; // thân mềm (mây, đèn) gục thì chỉ nghiêng, không lăn quay
  const ts = (f) => ({
    n: [0, 6, 0, 9, 0, 9, -8, 0, 14, 0, 0][f],
    q: [0, 0, 0.05, 0, -0.05, 0, 0.12, -0.16, -0.07, 0.07, 1.45][f] * (f === 10 && mem ? 0.2 : 1),
    m: f === 7 || f === 10 ? "dau" : f > 7 ? "vui" : "can",
    h: f === 6 ? "ha" : f === 7 || f === 10 ? "meu" : "cuoi",
    f,
  });
  const than = (g, f, cx, cy, ve) => {
    const t = ts(f);
    g.save();
    g.translate(cx, cy);
    g.rotate(t.q);
    g.translate(-cx, -cy - (f < 10 ? t.n : 0));
    ve(t);
    g.restore();
  };
  const mayHinh = (g, ds, to) => {
    // viền chung quanh cả đám mây rồi mới tô ruột
    for (const [x, y, r] of ds) tron(g, x, y, r + 4, V, "");
    for (const [x, y, r] of ds) tron(g, x, y, r - 3, to, "");
  };
  const set = (g, x, y, k, to = "#ffe14a") =>
    hinh(
      g,
      to,
      () => {
        g.moveTo(x, y);
        for (const [a, b] of [
          [-16, 32],
          [-2, 30],
          [-14, 62],
          [20, 22],
          [5, 22],
          [16, 0],
        ])
          g.lineTo(x + a * k, y + b * k);
        g.closePath();
      },
      V,
      5,
    );

  const VE = {
    maydong(g, f) {
      than(g, f, 150, 200, (t) => {
        if (f < 10)
          for (const [x, k] of [
            [105, 0.8],
            [150, 1],
            [195, 0.8],
          ])
            set(g, x, 222 + (f % 2) * 6, k * (f === 6 ? 1.25 : 0.85));
        const q = chuyen(g, 90, 245, "#8fa0c8", "#4a5684");
        mayHinh(
          g,
          [
            [88, 196, 42],
            [122, 156, 50],
            [172, 146, 54],
            [214, 190, 44],
            [150, 200, 48],
          ],
          q,
        );
        hinh(g, "", () => g.arc(128, 146, 30, 3.5, 4.8), "rgb(255 255 255 / .5)", 9);
        mat(g, 168, 176, 15, 24, t.m);
        mieng(g, 170, 208, 12, t.h);
      });
    },
    denma(g, f) {
      than(g, f, 150, 190, (t) => {
        hinh(
          g,
          "",
          () => {
            g.moveTo(150, 72);
            g.quadraticCurveTo(160, 50, 146, 40);
          },
          V,
          7,
        );
        const q = g.createRadialGradient(158, 170, 10, 150, 172, 92);
        q.addColorStop(0, f === 6 ? "#fff6b0" : "#ffd86a");
        q.addColorStop(0.55, "#ff8a3c");
        q.addColorStop(1, "#d6322c");
        bau(g, 150, 168, 78, 70, q);
        for (const a of [30, 60]) bau(g, 150, 168, a, 69, "", "rgb(120 20 30 / .45)", 4);
        for (const y of [96, 240]) hinh(g, "#5a2a3a", () => g.roundRect(112, y - 11, 76, 22, 7), V, 6);
        for (let i = 0; i < 5; i++)
          hinh(
            g,
            "",
            () => {
              const x = 122 + i * 14;
              g.moveTo(x, 252);
              g.quadraticCurveTo(x + (f % 2 ? 7 : -7), 268, x, 284);
            },
            "#ffc93c",
            6,
          );
        mat(g, 164, 158, 16, 26, t.m, "#fffbe0");
        mieng(g, 166, 196, 15, t.h);
      });
    },
    thachcon(g, f) {
      const bep = [1, 0.95, 1.06, 0.9, 1.06, 0.9, 1.1, 0.84, 1.1, 0.92, 0.6][f],
        t = ts(f);
      g.save();
      g.translate(150, 277 - (f < 10 ? t.n : 0));
      g.scale(2 - bep, bep);
      const q = chuyen(g, -160, 0, "#ffb8ef", "#d04fc0");
      hinh(g, q, () => {
        g.moveTo(-88, 0);
        g.bezierCurveTo(-92, -70, -70, -150, 0, -150);
        g.bezierCurveTo(70, -150, 92, -70, 88, 0);
        g.quadraticCurveTo(0, 14, -88, 0);
      });
      hinh(g, "rgb(255 255 255 / .55)", () => g.ellipse(-36, -112, 24, 13, -0.5, 0, T), "");
      hinh(g, "rgb(255 255 255 / .3)", () => g.ellipse(-62, -66, 8, 18, 0.1, 0, T), "");
      hinh(g, "#e8343f", () => g.arc(4, -160, 17, 0, T), V, 6);
      hinh(
        g,
        "",
        () => {
          g.moveTo(8, -176);
          g.quadraticCurveTo(14, -196, 30, -196);
        },
        "#4a7a2e",
        6,
      );
      mat(g, 26, -84, 16, 26, t.m);
      mieng(g, 28, -46, 14, t.h);
      g.restore();
    },
    bia(g, f) {
      than(g, f, 150, 270, () => {
        hinh(g, "#9a6236", () => g.rect(140, 180, 20, 97));
        hinh(g, "#7b4a28", () => g.rect(108, 262, 84, 15));
        for (const [r, m] of [
          [78, "#ffffff"],
          [56, "#e8343f"],
          [35, "#ffffff"],
          [15, "#e8343f"],
        ])
          tron(g, 150, 132, r, m, r === 78 ? V : "", 8);
        if (f === 7 || f === 10)
          hinh(
            g,
            "",
            () => {
              g.moveTo(150, 54);
              g.lineTo(138, 100);
              g.lineTo(162, 138);
              g.lineTo(140, 208);
            },
            V,
            6,
          );
      });
    },
    biasat(g, f) {
      than(g, f, 150, 270, () => {
        hinh(g, "#59627e", () => g.rect(136, 190, 28, 87));
        hinh(g, "#444c66", () => g.rect(98, 258, 104, 19));
        hinh(
          g,
          chuyen(g, 50, 220, "#dbe4f4", "#7d89a8"),
          () => {
            g.moveTo(150, 48);
            g.lineTo(226, 74);
            g.quadraticCurveTo(230, 172, 150, 222);
            g.quadraticCurveTo(70, 172, 74, 74);
            g.closePath();
          },
          V,
          9,
        );
        hinh(
          g,
          "",
          () => {
            g.moveTo(150, 66);
            g.lineTo(208, 86);
            g.quadraticCurveTo(210, 160, 150, 200);
            g.quadraticCurveTo(90, 160, 92, 86);
            g.closePath();
          },
          "rgb(40 50 80 / .4)",
          5,
        );
        for (const [x, y] of [
          [98, 88],
          [202, 88],
          [150, 200],
        ])
          tron(g, x, y, 7, "#f4f7ff", V, 4);
        tron(g, 150, 126, 22, "#5c6788", V, 5);
      });
    },
    bong(g, f) {
      if (f === 10) {
        for (let i = 0; i < 9; i++)
          hinh(g, "#ff5c8a", () => g.ellipse(150 + Math.cos(i * 0.7) * 70, 180 + Math.sin(i * 0.7) * 60, 16, 8, i * 0.7, 0, T), V, 5);
        return;
      }
      than(g, f, 150, 260, () => {
        hinh(
          g,
          "",
          () => {
            g.moveTo(150, 206);
            g.bezierCurveTo(170, 230, 130, 250, 150, 277);
          },
          V,
          5,
        );
        hinh(
          g,
          "#d82f63",
          () => {
            g.moveTo(150, 196);
            g.lineTo(136, 212);
            g.lineTo(164, 212);
            g.closePath();
          },
          V,
          6,
        );
        const q = g.createRadialGradient(128, 92, 8, 150, 120, 90);
        q.addColorStop(0, "#ffd0de");
        q.addColorStop(0.4, "#ff6c98");
        q.addColorStop(1, "#e0386e");
        bau(g, 150, 122, 70, 78, q, V, 8);
        hinh(g, "rgb(255 255 255 / .75)", () => g.ellipse(124, 88, 11, 19, 0.6, 0, T), "");
      });
    },
    vuathach(g, f) {
      const bep = [1, 0.96, 1.03, 0.94, 1.03, 0.94, 1.07, 0.88, 1.08, 0.95, 0.55][f],
        t = ts(f);
      g.save();
      g.translate(150, 277 - (f < 10 ? t.n * 0.6 : 0));
      g.scale(2 - bep, bep);
      for (const [y, a, c, m, n] of [
        [0, 122, 74, "#9a4fd8", "#6a2fa8"],
        [-62, 98, 66, "#e85fc8", "#b03a9c"],
        [-118, 72, 64, "#ffb0e8", "#e070c8"],
      ])
        hinh(
          g,
          chuyen(g, y - c, y, m, n),
          () => {
            g.moveTo(-a, y);
            g.bezierCurveTo(-a, y - c, -a * 0.7, y - c, 0, y - c);
            g.bezierCurveTo(a * 0.7, y - c, a, y - c, a, y);
            g.quadraticCurveTo(0, y + 13, -a, y);
          },
          V,
          6,
        );
      for (const [x, y] of [
        [-70, -30],
        [-52, -92],
        [-36, -152],
      ])
        hinh(g, "rgb(255 255 255 / .5)", () => g.ellipse(x, y, 17, 8, -0.5, 0, T), "");
      hinh(
        g,
        "#ffd23f",
        () => {
          g.moveTo(-44, -180);
          g.lineTo(-52, -226);
          g.lineTo(-22, -204);
          g.lineTo(0, -238);
          g.lineTo(22, -204);
          g.lineTo(52, -226);
          g.lineTo(44, -180);
          g.quadraticCurveTo(0, -170, -44, -180);
        },
        V,
        6,
      );
      for (const [x, m] of [
        [-26, "#4ad0ff"],
        [0, "#e8343f"],
        [26, "#4ad0ff"],
      ])
        tron(g, x, -190, 6, m, V, 3);
      mat(g, 20, -138, 13, 23, t.m);
      mieng(g, 24, -84, 22, t.h);
      g.restore();
    },
    vuabao(g, f) {
      than(g, f, 150, 170, (t) => {
        // đuôi lốc
        for (let i = 0; i < 5; i++) {
          const y = 226 + i * 13,
            r = 60 - i * 11;
          bau(g, 150 + Math.sin(f * 1.6 + i) * 9, y, r, 10, i & 1 ? "#8fa4c8" : "#c3d3ec", V, 5);
        }
        const q = chuyen(g, 70, 235, "#6d7fb4", "#2f3860");
        mayHinh(
          g,
          [
            [62, 176, 40],
            [98, 132, 50],
            [150, 116, 60],
            [204, 134, 50],
            [240, 178, 38],
            [104, 186, 46],
            [196, 188, 46],
            [150, 180, 60],
          ],
          q,
        );
        // hai tay mây
        for (const [x, y] of f === 6
          ? [
              [30, 96],
              [270, 96],
            ]
          : f > 7 && f < 10
            ? [
                [36, 84],
                [264, 84],
              ]
            : [
                [28, 208],
                [272, 208],
              ])
          mayHinh(
            g,
            [
              [x, y, 21],
              [x + 14, y - 9, 16],
            ],
            "#4a5890",
          );
        if (f === 6) for (const x of [30, 270]) set(g, x, 108, 1.1);
        // vương miện bằng sét
        hinh(
          g,
          "#ffe14a",
          () => {
            g.moveTo(94, 80);
            for (const [x, y] of [
              [84, 30],
              [116, 54],
              [134, 12],
              [152, 50],
              [174, 10],
              [186, 54],
              [218, 32],
              [206, 80],
            ])
              g.lineTo(x, y);
            g.quadraticCurveTo(150, 66, 94, 80);
          },
          V,
          7,
        );
        hinh(
          g,
          "#f4f8ff",
          () => {
            g.moveTo(118, 188);
            g.bezierCurveTo(122, 220, 150, 236, 166, 238);
            g.bezierCurveTo(176, 224, 208, 216, 214, 186);
            g.quadraticCurveTo(166, 204, 118, 188);
          },
          V,
          6,
        );
        mat(g, 164, 144, 19, 32, t.m, "#fff7b8");
        mieng(g, 166, 184, 17, t.h);
      });
    },
  };
  for (const [ten, ve] of Object.entries(VE)) {
    const s = ten.startsWith("vua") ? 256 : 128,
      c = document.createElement("canvas"),
      g = c.getContext("2d");
    c.width = s * 11;
    c.height = s;
    for (let f = 0; f < 11; f++) {
      g.save();
      g.beginPath();
      g.rect(f * s, 0, s, s);
      g.clip();
      g.translate(f * s, 0);
      g.scale(s / 300, s / 300);
      if (f === 10 && ten.startsWith("bia")) g.translate(-100, 0);
      mem = ["maydong", "denma", "vuabao"].includes(ten);
      ve(g, f);
      g.restore();
    }
    ra[ten] = c.toDataURL("image/webp", 0.9);
  }
  return ra;
}

(async () => {
  const b = await require("playwright").chromium.launch(),
    p = await b.newPage();
  for (const [ten, u] of Object.entries(await p.evaluate(trongTrang)))
    fs.writeFileSync(path.join(__dirname, "anh", ten + ".webp"), Buffer.from(u.split(",")[1], "base64"));
  await b.close();
})();
