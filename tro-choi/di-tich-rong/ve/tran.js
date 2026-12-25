// Di Tích Rồng: cảnh nền trận đấu, tia chiêu, và bản đồ viễn chinh.
window.DRTran = (() => {
  const { sang, toi, mo, khung, cong, to, tron2, tron, dai, quang } = DRNet,
    O = DRDao;
  let hat = 5;
  const r = (a = 1, b) => {
    hat = (hat * 16807) % 2147483647;
    const x = hat / 2147483647;
    return b === undefined ? x * a : a + x * (b - a);
  };
  // troi: màu trời trên, dưới. nui: ba dãy xa dần gần. dat: mặt đất sáng, tối.
  const NEN = {
    co: { troi: ["#5cb8f2", "#e6f8ff"], nui: ["#a9d3d4", "#7bb894", "#4f9150"], dat: ["#9ccf56", "#5d9c39"], cay: "co" },
    rung: { troi: ["#3f8f8a", "#d5f2c0"], nui: ["#7fb79a", "#4c8a68", "#2f6147"], dat: ["#6fae4c", "#376f38"], cay: "co" },
    dat: { troi: ["#f0a860", "#fff0cf"], nui: ["#dcab7c", "#b57e52", "#83543a"], dat: ["#d3a064", "#94643f"], cay: "da" },
    giong: { troi: ["#3a3f7c", "#a99be0"], nui: ["#7a78b8", "#565499", "#37366b"], dat: ["#7f86b8", "#474a80"], cay: "da" },
    lua: { troi: ["#a92f4e", "#ffb27a"], nui: ["#c25f6b", "#7c3a52", "#472439"], dat: ["#b0504c", "#6a2a3a"], cay: "da" },
    tuyet: { troi: ["#6ab2ea", "#f3fbff"], nui: ["#cbe4f5", "#9cc6e4", "#6ea3cb"], dat: ["#f6fcff", "#b4d6ec"], cay: "thong" },
    toi: { troi: ["#1a1433", "#7a3f7e"], nui: ["#5a3a72", "#3c2756", "#22183a"], dat: ["#5f4570", "#2d2040"], cay: "da" },
    ham: { troi: ["#0f2a33", "#3f8f86"], nui: ["#2f6a68", "#214d50", "#16363c"], dat: ["#5d7f76", "#26433f"], cay: "cot" },
    nuoc: { troi: ["#2f9fc0", "#d8fff2"], nui: ["#8fd0c4", "#4fa698", "#2f7f7c"], dat: ["#58c2bd", "#22808f"], cay: "co" },
    may: { troi: ["#7fb0f2", "#ffe3ee"], nui: ["#ffd9e6", "#e6c4ea", "#c2b4ea"], dat: ["#ffffff", "#c9d6f5"], cay: "may" },
  };
  // Cột đá đổ của di tích, có chữ cổ phát sáng. cao: chiều cao còn lại.
  function cot(g, x, y, k, cao, nua) {
    to(g, (h) => h.roundRect(x - 26 * k, y - 12 * k, 52 * k, 14 * k, 3 * k), "#8fa398", { net: 2 * k });
    to(
      g,
      (h) => {
        h.moveTo(x - 18 * k, y - 10 * k);
        h.lineTo(x - 17 * k, y - cao);
        nua ? (h.lineTo(x - 5 * k, y - cao - 13 * k), h.lineTo(x + 4 * k, y - cao + 5 * k)) : 0;
        h.lineTo(x + 17 * k, y - cao - (nua ? 7 * k : 0));
        h.lineTo(x + 18 * k, y - 10 * k);
        h.closePath();
      },
      "#9db3a6",
      {
        net: 2 * k,
        trong: (h) => {
          h.fillStyle = "rgb(20 50 50 / .3)";
          h.fillRect(x + 5 * k, y - cao - 20 * k, 20 * k, cao + 20 * k);
          h.fillRect(x - 10 * k, y - cao - 20 * k, 3 * k, cao + 20 * k);
        },
      },
    );
    if (!nua) to(g, (h) => h.roundRect(x - 27 * k, y - cao - 14 * k, 54 * k, 16 * k, 3 * k), "#b3c6b8", { net: 2 * k });
    g.fillStyle = quang(g, x, y - cao * 0.55, 34 * k, "rgb(125 255 216 / .55)", "rgb(125 255 216 / 0)");
    g.fillRect(x - 40 * k, y - cao * 0.55 - 40 * k, 80 * k, 80 * k);
    g.strokeStyle = "#9dffe2";
    g.lineWidth = 2.6 * k;
    g.strokeRect(x - 5 * k, y - cao * 0.55 - 6 * k, 10 * k, 12 * k);
  }
  // Cảnh nền cỡ w × h, chân trời ở 0,42 chiều cao.
  function nen(kieu, w, h) {
    const k = NEN[kieu] || NEN.co,
      c = khung(w, h),
      g = c.getContext("2d"),
      y0 = h * 0.42,
      q = Math.max(w / 1600, h / 1100);
    hat = kieu.length * 77 + 5;
    g.fillStyle = dai(g, 0, 0, 0, y0, ...k.troi);
    g.fillRect(0, 0, w, h);
    g.fillStyle = quang(g, w * 0.5, y0, h * 0.5, mo(sang(k.troi[1], 0.5), 0.9), mo(k.troi[1], 0));
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) O.may(g, r(w), r(h * 0.03, y0 * 0.62), r(0.6, 1.5) * q, sang(k.troi[1], 0.4), r(0.25, 0.7));
    k.nui.forEach((m, i) => {
      const day = y0 + (i * h) / 45,
        cao = h * (0.2 - i * 0.045);
      g.fillStyle = dai(g, 0, day - cao, 0, day, m, tron(m, k.troi[1], 0.35));
      for (let x = -80; x < w + 100; x += (130 - i * 18) * q) {
        const b = r(70, 130) * q,
          a = cao * r(0.45, 1.1);
        g.beginPath();
        g.moveTo(x - b, day + 6);
        g.bezierCurveTo(x - b * 0.4, day - a * 0.4, x - b * 0.35, day - a, x, day - a);
        g.bezierCurveTo(x + b * 0.35, day - a, x + b * 0.45, day - a * 0.35, x + b, day + 6);
        g.fill();
      }
    });
    g.fillStyle = dai(g, 0, y0, 0, h, ...k.dat);
    g.fillRect(0, y0 + h * 0.035, w, h);
    for (let i = 0; i < 70; i++) {
      const y = y0 + h * 0.05 + r() ** 1.3 * h * 0.53,
        p = (y - y0) / h;
      g.fillStyle = mo(i & 1 ? sang(k.dat[0], 0.35) : toi(k.dat[1], 0.3), 0.22);
      g.beginPath();
      g.ellipse(r(w), y, r(60, 190) * q * (p + 0.4), r(8, 22) * q * (p + 0.4), 0, 0, 7);
      g.fill();
    }
    if (k.cay === "cot") for (let i = 0; i < 9; i++) cot(g, ((i + 0.5) / 9) * w, y0 + h * 0.055, 1.25 * q, r(70, 210) * q, i % 3 !== 1);
    for (let i = 0; i < (k.cay === "cot" ? 0 : 26); i++) {
      const y = y0 + h * 0.04 + r(0, 0.03) * h,
        x = r(w);
      k.cay === "co"
        ? (O.than(g, x, y + 20 * q, 0.7 * q, 30 * q), O.tan(g, x, y - 24 * q, r(0.6, 1) * q, toi(k.dat[0], r(0.05, 0.3))))
        : k.cay === "thong"
          ? O.thong(g, x, y + 14 * q, r(0.5, 0.9) * q, "#4f93a0", true)
          : k.cay === "may"
            ? O.may(g, x, y + 10 * q, r(0.5, 1) * q, "#ffffff", 0.9)
            : O.da(g, x, y + 16 * q, r(0.8, 2.2) * q, k.nui[i % 3]);
    }
    for (let i = 0; i < 34; i++) {
      const y = r(y0 + h * 0.1, h),
        x = r(w),
        p = ((y - y0) / h) * 2.2 * q;
      k.cay === "co" && i % 3
        ? O.buiCo(g, x, y, p + 0.5, toi(k.dat[1], 0.12))
        : k.cay === "may"
          ? O.may(g, x, y, p * 0.4 + 0.2, "#ffffff", 0.55)
          : O.da(g, x, y, p * 0.5 + 0.1, tron(k.dat[1], k.nui[1], 0.5));
    }
    if (kieu === "lua")
      for (let i = 0; i < 5; i++) {
        const y = r(y0 + h * 0.1, h * 0.96),
          x = r(w);
        g.fillStyle = "#ff7a2a";
        g.beginPath();
        g.ellipse(x, y, 90 * q, 9 * q, 0, 0, 7);
        g.fill();
        g.fillStyle = "#ffe27a";
        g.beginPath();
        g.ellipse(x, y, 58 * q, 4 * q, 0, 0, 7);
        g.fill();
      }
    return c;
  }
  // Chùm tia sáng toả ra lúc tung chiêu.
  function tia(g, x, y, R, mau, t, k) {
    g.save();
    g.translate(x, y);
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = k;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.283 + t * 0.5,
        l = R * (0.6 + 0.4 * Math.sin(i * 7.3 + t * 5));
      g.fillStyle = quang(g, 0, 0, R, "rgb(255 255 240 / .9)", mo(mau, 0.55), mo(mau, 0));
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a - 0.05) * l, Math.sin(a - 0.05) * l);
      g.lineTo(Math.cos(a + 0.05) * l, Math.sin(a + 0.05) * l);
      g.fill();
    }
    g.fillStyle = quang(g, 0, 0, R * 0.62, "rgb(255 255 245 / .95)", mo(mau, 0.6), mo(mau, 0));
    g.beginPath();
    g.arc(0, 0, R * 0.62, 0, 7);
    g.fill();
    g.restore();
  }
  // Hạt chiêu theo tộc; q từ 0 đến 1 là đời của hạt.
  const HAT = {
    cay: (g, s) => DRRong.MANH.la(g, s, ["#5fa83c", "", "#8fdc4a", "#fff"]),
    dat: (g, s) => O.da(g, 0, 0, s / 22, "#a9743f"),
    sam: (g, s) => DRRong.MANH.sam(g, s, ["", "", "", "#ffe640"]),
    lua: (g, s) => DRRong.MANH.lua(g, s, ["", "", "#ff5a1a", "#ffc53a"]),
    bang: (g, s) => DRRong.MANH.tinh(g, s, ["", "", "", "#8fdcff"]),
    sang: (g, s) => {
      g.fillStyle = quang(g, 0, 0, s, "#fffef0", "rgb(255 224 120 / .8)", "rgb(255 210 90 / 0)");
      g.beginPath();
      g.arc(0, 0, s, 0, 7);
      g.fill();
    },
    toi: (g, s) => {
      g.fillStyle = quang(g, 0, 0, s, "#1a0830", "rgb(150 70 230 / .85)", "rgb(120 50 200 / 0)");
      g.beginPath();
      g.arc(0, 0, s, 0, 7);
      g.fill();
    },
  };

  // ---------- Bản đồ viễn chinh, 1600 × 900 ----------
  const MOC = {
    to(g, t) {
      to(g, tron2(0, 2, 66, 25), "#8f6431", { net: 3 });
      to(g, tron2(0, -5, 48, 15), "#5a3a1a", { net: 2 });
      ["choi", "than", "tuyet"].forEach((l, i) =>
        DRRong.trung(g, l, (i - 1) * 32, i === 1 ? 6 : -1, 0.72, { lac: Math.sin(t * 2.4 + i * 2) * 0.09 }),
      );
    },
    ngoc(g, t) {
      to(g, (h) => h.roundRect(-46, -16, 92, 24, 5), "#8fa398", { net: 3 });
      to(g, (h) => h.roundRect(-34, -32, 68, 18, 4), "#a9bdb0", { net: 2.6 });
      ["#f2542d", "#5fc23a", "#4fc3ee", "#f5c21b", "#8a5bd6"].forEach((m, i) => {
        const a = t * 0.9 + i * 1.2566;
        g.save();
        g.translate(Math.cos(a) * 42, -66 + Math.sin(a) * 13);
        DRRong.MANH.tinh(g, 34 + Math.sin(a) * 6, ["", "", "", m]);
        g.restore();
      });
    },
    vumon(g, t) {
      for (const x of [-58, 40]) to(g, (h) => h.roundRect(x, -112, 18, 116, 4), "#d2483a", { net: 3 });
      for (const [y, b] of [
        [-122, 84],
        [-92, 66],
      ])
        to(
          g,
          (h) => {
            h.moveTo(-b, y - 8);
            h.quadraticCurveTo(0, y + 8, b, y - 8);
            h.lineTo(b - 10, y + 12);
            h.quadraticCurveTo(0, y + 20, -b + 10, y + 12);
            h.closePath();
          },
          "#3f8f7a",
          { net: 3 },
        );
      g.fillStyle = dai(g, 0, -76, 0, 8, "rgb(220 255 255 / .95)", "rgb(80 200 235 / .85)");
      g.fillRect(-40, -76, 80, 84);
      g.fillStyle = "rgb(255 255 255 / .75)";
      for (let i = 0; i < 7; i++) g.fillRect(-36 + i * 11, -76 + ((t * 70 + i * 31) % 66), 4, 18);
      O.may(g, 0, 10, 0.6, "#ffffff", 0.95);
    },
    cauvong(g) {
      g.lineWidth = 9;
      ["#ff6b6b", "#ffb04a", "#ffe25a", "#7fdc6a", "#5fc3ff", "#a98bff"].forEach((m, i) => {
        g.strokeStyle = m;
        g.beginPath();
        g.arc(0, 0, 100 - i * 9, Math.PI, 0);
        g.stroke();
      });
      for (const x of [-76, 76]) O.may(g, x, 0, 0.55, "#ffffff", 1);
    },
    hang(g, t) {
      for (const [x, k] of [
        [-52, 1.7],
        [50, 1.9],
        [0, 2.2],
      ])
        O.da(g, x, 6 - k * 9, k * 1.25, "#7a6a96");
      to(g, (h) => h.roundRect(-32, -58, 64, 66, [32, 32, 6, 6]), "#1a1030", { net: 3 });
      g.fillStyle = "#ff5a7a";
      for (const [x, y] of [
        [-14, -30],
        [12, -38],
        [4, -14],
      ])
        for (const d of [-4, 4]) {
          g.beginPath();
          g.arc(x + d, y, Math.sin(t * 1.3 + x) > -0.85 ? 2.8 : 0.5, 0, 7);
          g.fill();
        }
    },
    ham(g, t) {
      // đảo nhỏ ngoài khơi có cửa đền
      to(g, tron2(0, 14, 104, 34), "#e8d39a", { net: 3 });
      to(g, tron2(0, 8, 88, 26), "#7fbf52", { net: 2.4 });
      cot(g, -66, 14, 0.8, 58, true);
      cot(g, 66, 18, 0.8, 40, true);
      for (let i = 0; i < 4; i++)
        to(g, (h) => h.roundRect(-46 + i * 7, -2 - i * 20, 92 - i * 14, 21, 3), i & 1 ? "#a9bdb0" : "#8fa398", { net: 2.4 });
      to(g, (h) => h.roundRect(-15, -30, 30, 48, [15, 15, 0, 0]), "#10262c", { net: 2.6 });
      g.fillStyle = quang(g, 0, -4, 40 + Math.sin(t * 2.2) * 5, "rgb(125 255 216 / .85)", "rgb(125 255 216 / 0)");
      g.fillRect(-46, -50, 92, 92);
    },
    cong(g) {
      for (const x of [-46, 30])
        to(g, (h) => h.roundRect(x, -76, 20, 80, 4), "#b9b09a", {
          trong: (h) => {
            h.fillStyle = "rgb(70 60 50 / .35)";
            h.fillRect(x + 12, -80, 12, 90);
            for (let y = -60; y < 0; y += 18) h.fillRect(x, y, 22, 2);
          },
        });
      to(
        g,
        (h) => {
          h.moveTo(-54, -70);
          h.quadraticCurveTo(-4, -128, 58, -70);
          h.lineTo(44, -62);
          h.quadraticCurveTo(-4, -100, -42, -62);
          h.closePath();
        },
        "#a59c86",
      );
      g.fillStyle = quang(g, 0, -34, 40, "rgb(140 240 255 / .9)", "rgb(90 200 255 / 0)");
      g.fillRect(-26, -80, 56, 82);
      for (const [x, y] of [
        [-46, -76],
        [44, -74],
        [2, -102],
      ]) {
        g.save();
        g.translate(x, y);
        DRRong.MANH.la(g, 22, ["", "", "#6fb547", ""]);
        g.restore();
      }
    },
    nam(g, t) {
      O.doTrang(g, "nam", -10, 0, t, 0.95);
      g.save();
      g.translate(48, 6);
      DRRong.MANH.nam(g, 46, ["", "", "", "#ef4b3c"]);
      g.restore();
    },
    dau(g) {
      O.da(g, -44, 6, 1.1, "#a48a68");
      O.da(g, 48, 8, 1.3, "#94795a");
      to(
        g,
        (h) => {
          h.moveTo(-34, -30);
          h.bezierCurveTo(-44, -88, 44, -88, 36, -30);
          h.lineTo(24, -20);
          h.lineTo(22, 0);
          h.lineTo(-20, 0);
          h.lineTo(-22, -20);
          h.closePath();
        },
        "#f2e9d5",
        {
          net: 3,
          trong: (h) => {
            h.fillStyle = "rgb(130 100 70 / .3)";
            h.fillRect(14, -90, 40, 100);
          },
        },
      );
      for (const x of [-14, 16]) to(g, tron2(x, -42, 10, 12), "#2c1c22", { net: 1.5 });
      to(
        g,
        (h) => {
          h.moveTo(1, -28);
          h.lineTo(-4, -18);
          h.lineTo(6, -18);
          h.closePath();
        },
        "#2c1c22",
        { net: 1 },
      );
      g.strokeStyle = "#7d6a55";
      g.lineWidth = 2.4;
      for (const x of [-10, 0, 10]) {
        g.beginPath();
        g.moveTo(x, -10);
        g.lineTo(x, 0);
        g.stroke();
      }
    },
    thap(g, t) {
      to(
        g,
        (h) => {
          h.moveTo(-28, 0);
          h.lineTo(-19, -104);
          h.lineTo(19, -104);
          h.lineTo(28, 0);
          h.closePath();
        },
        "#c4c9dd",
        {
          trong: (h) => {
            h.fillStyle = "rgb(60 60 110 / .35)";
            h.fillRect(4, -110, 40, 120);
            for (let y = -90; y < 0; y += 16) h.fillRect(-30, y, 60, 2);
          },
        },
      );
      to(g, (h) => h.roundRect(-27, -122, 54, 20, 4), "#9aa2c4");
      to(g, (h) => h.roundRect(-9, -26, 18, 26, 8), "#3b3360");
      g.fillStyle = quang(g, 0, -142, 46, "#ffffff", "rgb(255 236 90 / .85)", "rgb(255 220 60 / 0)");
      g.beginPath();
      g.arc(0, -142, 40 + Math.sin(t * 6) * 6, 0, 7);
      g.fill();
      g.save();
      g.translate(0, -122);
      DRRong.MANH.sam(g, 36, ["", "", "", "#ffe640"]);
      g.restore();
    },
    nui(g) {
      O.nuiLua(g, 0, 0, 0.52);
    },
    bang(g, t) {
      for (const x of [-42, 42]) O.da(g, x, 6, 1.1, "#cfe6f5");
      O.doTrang(g, "phale", 0, 0, t, 0.98);
    },
    vuc(g, t) {
      to(g, tron2(0, -6, 66, 25), "#2a1a40", { net: 4 });
      g.fillStyle = quang(g, 0, -16, 78, "rgb(230 90 255 / .95)", "rgb(120 40 200 / .55)", "rgb(90 20 160 / 0)");
      g.beginPath();
      g.ellipse(0, -24, 58, 58 + Math.sin(t * 2) * 6, 0, 0, 7);
      g.fill();
      for (const [x, a] of [
        [-58, -0.35],
        [56, 0.35],
        [-32, -0.12],
        [32, 0.12],
      ]) {
        g.save();
        g.translate(x, 2);
        g.rotate(a);
        DRRong.MANH.gai(g, 62, ["", "", "", "#4a3360"]);
        g.restore();
      }
    },
    vo(g) {
      for (let i = 0; i < 6; i++) {
        const w = 38 - i * 5,
          y = -i * 25;
        to(g, (h) => h.roundRect(-w, y - 25, w * 2, 25, 2), i & 1 ? "#e8d9b8" : "#d8c69e");
        to(
          g,
          (h) => {
            h.moveTo(-w - 9, y - 22);
            h.lineTo(w + 9, y - 22);
            h.lineTo(w - 2, y - 33);
            h.lineTo(-w + 2, y - 33);
            h.closePath();
          },
          "#4a7fc4",
          { net: 2 },
        );
      }
      to(g, tron2(0, -164, 9), "#ffd23d", { net: 2.4 });
    },
    dautruong(g) {
      to(g, tron2(0, -22, 78, 32), "#d9b382", { net: 3 });
      to(g, tron2(0, -30, 62, 22), "#f4dfb0", { net: 2.6 });
      for (let i = 0; i < 9; i++) {
        const a = 3.3 + i * 0.36;
        to(g, (h) => h.roundRect(Math.cos(a) * 72 - 6, -26 + Math.sin(a) * 30 - 34, 12, 36, 3), "#c08e5c", { net: 2 });
      }
      for (const [x, m] of [
        [-70, "#e2483d"],
        [70, "#3f8fe0"],
      ]) {
        g.strokeStyle = "#6a4422";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x, -20);
        g.lineTo(x, -98);
        g.stroke();
        to(
          g,
          (h) => {
            h.moveTo(x, -98);
            h.lineTo(x + 34, -86);
            h.lineTo(x, -72);
            h.closePath();
          },
          m,
          { net: 2.2 },
        );
      }
    },
  };
  // Bản đồ thứ hai: năm đảo nổi giữa biển mây, nối nhau bằng cầu sáng.
  function banDoTroi() {
    const c = khung(1600, 900),
      g = c.getContext("2d"),
      n = Object.values(DRD.VUNG).filter((v) => v.sau),
      MAU = ["#5fc2a4", "#ffb7d2", "#6f5a96", "#8a90d0", "#a8504a"];
    hat = 777;
    g.fillStyle = dai(g, 0, 0, 0, 900, "#3f6fd0", "#8fc0f5", "#ffd9e4", "#fff3d8");
    g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 60; i++) O.may(g, r(1600), r(20, 890), r(0.7, 2.4), i & 1 ? "#ffffff" : "#ffeaf2", r(0.15, 0.5));
    for (const [b, m] of [
      [30, "rgb(255 255 255 / .35)"],
      [14, "#fff2b0"],
    ]) {
      g.strokeStyle = m;
      g.lineWidth = b;
      g.lineCap = "round";
      g.setLineDash(b < 20 ? [2, 26] : []);
      g.beginPath();
      cong(
        g,
        n.map((v) => [v.x, v.y + 14]),
      );
      g.stroke();
    }
    g.setLineDash([]);
    n.forEach((v, i) => {
      g.save();
      g.translate(v.x, v.y + 10);
      to(
        g,
        (h) => {
          h.moveTo(-170, 0);
          for (const [x, y] of [
            [-120, 70],
            [-70, 62],
            [-34, 140],
            [8, 96],
            [52, 128],
            [92, 60],
            [170, 0],
          ])
            h.lineTo(x, y);
          h.closePath();
        },
        toi(MAU[i], 0.42),
        { net: 4 },
      );
      to(g, tron2(0, 0, 176, 50), MAU[i], {
        net: 4,
        trong: (h) => {
          for (let j = 0; j < 16; j++) {
            h.fillStyle = mo(j & 1 ? "#ffffff" : "#1c1030", 0.13);
            h.beginPath();
            h.ellipse(r(-170, 170), r(-40, 40), r(20, 60), r(5, 12), 0, 0, 7);
            h.fill();
          }
        },
      });
      for (let j = 0; j < 6; j++) {
        const x = (j < 3 ? -1 : 1) * r(98, 158),
          y = r(-14, 14);
        i === 2 || i === 4
          ? O.da(g, x, y, r(0.4, 0.8), toi(MAU[i], 0.1))
          : (O.than(g, x, y, 0.5, 16), O.tan(g, x, y - 26, 0.5, i === 1 ? "#ff9cc4" : i === 3 ? "#b0a8f0" : "#4fae72"));
      }
      g.restore();
    });
    for (let i = 0; i < 26; i++) O.may(g, r(1600), r(800, 900), r(1, 2.4), "#ffffff", 0.75);
    return c;
  }
  function banDo(so) {
    if (so) return banDoTroi();
    const W = 1600,
      H = 900,
      c = khung(W, H),
      g = c.getContext("2d");
    hat = 4242;
    g.fillStyle = dai(g, 0, 0, 0, 230, "#5bb8f0", "#dff4ff");
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) O.may(g, r(W), r(14, 90), r(0.6, 1.3), "#fff", r(0.4, 0.9));
    for (const [y, m, b] of [
      [175, "#8fc4b4", 90],
      [215, "#6fb07a", 80],
      [262, "#5fa84f", 60],
    ]) {
      g.fillStyle = dai(g, 0, y - b, 0, y + 60, sang(m, 0.2), m);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = -60; x <= W + 120; x += 180) {
        const a = r(b * 0.4, b * 1.2);
        g.quadraticCurveTo(x + 30, y - a * 1.4, x + 120, y - r(10, 30));
      }
      g.lineTo(W, H);
      g.fill();
    }
    g.fillStyle = dai(g, 0, 260, 0, H, "#8fcf52", "#5fa836");
    g.fillRect(0, 262, W, H);
    for (let i = 0; i < 90; i++) {
      const y = r(280, 890);
      g.fillStyle = mo(i & 1 ? "#c2ec74" : "#3f8a30", 0.24);
      g.beginPath();
      g.ellipse(r(W), y, r(50, 190), r(10, 40), r(-0.2, 0.2), 0, 7);
      g.fill();
    }
    // vùng tuyết và biển băng phía đông bắc
    to(
      g,
      (h) =>
        cong(
          h,
          [
            [1250, 60],
            [1700, 20],
            [1700, 420],
            [1500, 380],
            [1400, 330],
            [1300, 270],
            [1240, 170],
          ],
          true,
        ),
      "#f3faff",
      {
        net: 0,
        trong: (h) => {
          for (let i = 0; i < 40; i++) {
            h.fillStyle = "rgb(150 195 225 / .35)";
            h.beginPath();
            h.ellipse(r(1240, 1600), r(60, 400), r(30, 90), r(6, 18), 0, 0, 7);
            h.fill();
          }
        },
      },
    );
    // biển đông nam
    const bo = [
      [1700, 480],
      [1480, 470],
      [1330, 560],
      [1280, 660],
      [1160, 720],
      [1080, 810],
      [1090, 960],
      [1700, 960],
    ];
    for (const [d, m] of [
      [-20, "#e9d79a"],
      [0, "#3fc3dc"],
    ]) {
      g.fillStyle = m;
      g.beginPath();
      cong(
        g,
        bo.map(([x, y]) => [x + d, y + d]),
        true,
      );
      g.fill();
    }
    g.save();
    g.beginPath();
    cong(g, bo, true);
    g.clip();
    g.fillStyle = dai(g, 1100, 560, 1600, 900, "#5fdbe2", "#1f8fcd");
    g.fillRect(1000, 400, 700, 600);
    for (let i = 0; i < 110; i++) {
      const x = r(1080, 1600),
        y = r(490, 900);
      g.strokeStyle = "rgb(255 255 255 / .4)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 12, y - 6, x + 26, y);
      g.stroke();
    }
    g.restore();
    // vùng đất tím quanh Vực Phong Ấn, đất cháy quanh núi lửa, sa thạch quanh Hẻm
    for (const [x, y, a, b, m] of [
      [1130, 335, 175, 70, "#7a5a92"],
      [830, 175, 190, 66, "#8a5a48"],
      [730, 460, 150, 56, "#d6b176"],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(1, b / a);
      g.fillStyle = quang(g, 0, 0, a, [0, m], [0.6, mo(m, 0.8)], [1, mo(m, 0)]);
      g.fillRect(-a, -a, a * 2, a * 2);
      g.restore();
    }
    // sông
    for (const [w, m] of [
      [44, "#3f8a4a"],
      [32, "#2f9fd6"],
      [16, "#7fdcf2"],
    ]) {
      g.strokeStyle = m;
      g.lineWidth = w;
      g.lineCap = "round";
      g.beginPath();
      cong(g, [
        [300, 262],
        [330, 340],
        [270, 430],
        [330, 540],
        [300, 640],
        [390, 730],
        [360, 930],
      ]);
      g.stroke();
    }
    // đường mòn nối các nơi
    const V = DRD.VUNG,
      n = Object.values(V)
        .filter((v) => !v.sau)
        .map((v) => [v.x, v.y + 6]);
    for (const [w, m, d] of [
      [17, "#8a6a3c", []],
      [11, "#ecd394", []],
    ]) {
      g.strokeStyle = m;
      g.lineWidth = w;
      g.setLineDash(d);
      g.beginPath();
      cong(g, [n[0], [330, 650], n[1], [590, 470], n[2], [650, 330], n[3], [660, 210], n[4], [980, 260], n[6], [1290, 290], n[5]]);
      g.stroke();
      g.beginPath();
      cong(g, [n[2], [800, 560], [DRD.DAU.x, DRD.DAU.y]]);
      g.stroke();
      g.beginPath();
      cong(g, [
        [800, 560],
        [900, 600],
        [DRD.THAP.x, DRD.THAP.y],
      ]);
      g.stroke();
    }
    // rừng: né các điểm và đường
    const ne = [...n, ...[DRD.DAU, DRD.THAP, DRD.TO, DRD.NGOC_DAU].map((v) => [v.x, v.y])],
      cay = [];
    for (let i = 0; i < 520 && cay.length < 170; i++) {
      const x = r(20, 1580),
        y = r(275, 885);
      if (
        ne.some(([a, b]) => Math.abs(a - x) < 110 && y > b - 130 && y < b + 62) ||
        (x > 1040 && y > 440 + (1600 - x) * 0.42) ||
        Math.abs(x - 320) < 58 ||
        (Math.sin(x / 90) + Math.cos(y / 60) < 0.1 && r() < 0.86)
      )
        continue;
      cay.push([x, y]);
    }
    cay.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of cay) {
      const q = 0.35 + (y / 900) * 0.42;
      x > 1290 && y < 430
        ? O.thong(g, x, y, q, "#4f9a94", true)
        : (x + y) % 3 < 1.4
          ? O.thong(g, x, y, q, "#3f8f45", false)
          : (O.than(g, x, y, q, 20 * q), O.tan(g, x, y - 32 * q, q, (x * 7) % 5 < 2 ? "#7dbb3e" : "#569f3d"));
    }
    return c;
  }
  return { nen, tia, HAT, MOC, banDo };
})();
