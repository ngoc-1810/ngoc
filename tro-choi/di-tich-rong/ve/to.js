// Di Tích Rồng: cảnh màn Giữ Tổ Rồng: đất, đường mòn, ụ đá, tổ trứng, đòn bắn. Toạ độ theo khung 1600 × 900.
window.DRTo = (() => {
  const { sang, toi, mo, khung, to, tron2, dai, quang } = DRNet,
    O = DRDao,
    D = DRD;
  const MAU = {
    co: { dat: ["#a9d95e", "#6cae40"], lom: ["#d3f08a", "#4f9238"], duong: ["#8a6a3c", "#e6cc8e"] },
    lua: { dat: ["#a4564c", "#6e2f3a"], lom: ["#d07a58", "#4d1f2e"], duong: ["#3b1a26", "#d99a6a"] },
    tuyet: { dat: ["#f4fbff", "#b9daee"], lom: ["#ffffff", "#8fbcd8"], duong: ["#6d93ad", "#dcc9a4"] },
  };
  function nen(ban, w, h, k, x0, y0, q) {
    const B = D.BAN_TO[ban],
      M = MAU[B.nen],
      c = khung(w * q, h * q),
      g = c.getContext("2d"),
      duong = DR.duongTo[ban];
    let hat = 91 + ban * 17;
    const r = (a = 1, b) => {
      hat = (hat * 16807) % 2147483647;
      const x = hat / 2147483647;
      return b === undefined ? x * a : a + x * (b - a);
    };
    g.scale(q, q);
    g.fillStyle = dai(g, 0, 0, 0, h, ...M.dat);
    g.fillRect(0, 0, w, h);
    g.translate(x0, y0);
    g.scale(k, k);
    // vẽ tràn ra ngoài khung cho kín màn hình
    const [xa, xb, ya, yb] = [-x0 / k, (w - x0) / k, -y0 / k, (h - y0) / k];
    for (let i = 0; i < 130; i++) {
      g.fillStyle = mo(M.lom[i & 1], 0.22);
      g.beginPath();
      g.ellipse(r(xa, xb), r(ya, yb), r(40, 170), r(12, 46), r(-0.2, 0.2), 0, 7);
      g.fill();
    }
    g.lineCap = g.lineJoin = "round";
    for (const [b, m, dy] of [
      [96, toi(M.duong[0], 0.2), 6],
      [92, M.duong[0], 0],
      [78, M.duong[1], 0],
    ]) {
      g.strokeStyle = m;
      g.lineWidth = b;
      g.beginPath();
      g.moveTo(Math.min(xa, -60) - 60, duong[0][1] + dy);
      for (const [x, y] of duong) g.lineTo(x, y + dy);
      g.stroke();
    }
    for (let i = 0; i < 150; i++) {
      const [x, y] = duong[Math.floor(r(duong.length))];
      g.fillStyle = mo(i & 1 ? sang(M.duong[1], 0.4) : M.duong[0], 0.3);
      g.beginPath();
      g.ellipse(x + r(-32, 32), y + r(-30, 30), r(4, 15), r(3, 8), 0, 0, 7);
      g.fill();
    }
    // cây và đá: né đường, ụ đá và tổ
    const trong = [];
    for (let i = 0; i < 900 && trong.length < 95; i++) {
      const x = r(xa, xb),
        y = r(ya, yb);
      if (duong.some((p) => Math.hypot(p[0] - x, p[1] - y) < 92) || B.u.some((p) => Math.hypot(p[0] - x, p[1] - y - 20) < 92)) continue;
      if (Math.hypot(duong.at(-1)[0] - x, duong.at(-1)[1] - y) < 150) continue;
      trong.push([x, y, r()]);
    }
    trong.sort((a, b) => a[1] - b[1]);
    for (const [x, y, n] of trong) {
      const p = 0.7 + n * 0.5;
      if (n < 0.3) O.da(g, x, y, 0.5 + n * 1.6, B.nen === "lua" ? "#7a4150" : B.nen === "tuyet" ? "#c2dcee" : "#b9ad94");
      else if (B.nen === "tuyet") O.thong(g, x, y, p * 0.85, "#4f93a0", true);
      else if (B.nen === "lua") {
        g.save();
        g.translate(x, y);
        n < 0.65 ? DRRong.MANH.lua(g, 34 * p, ["", "", "#ff6a24", "#ffd04a"]) : DRRong.MANH.gai(g, 54 * p, ["", "", "", "#5a2c3c"]);
        g.restore();
      } else if (n < 0.55) O.buiCo(g, x, y, p, "#4f9a38");
      else {
        O.than(g, x, y, p, 26 * p);
        O.tan(g, x, y - 42 * p, p, n < 0.8 ? "#5da33d" : "#86bf45");
      }
    }
    return c;
  }
  // Ụ đá. moi: đang chờ đặt rồng thì sáng lên.
  function u(g, x, y, moi, t) {
    if (moi) {
      g.fillStyle = quang(g, x, y, 84, "rgb(255 240 150 / .75)", "rgb(255 220 90 / 0)");
      g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
      g.fillRect(x - 90, y - 90, 180, 180);
      g.globalAlpha = 1;
    }
    to(g, tron2(x, y + 8, 56, 27), "#7d8a80", { net: 3 });
    to(g, tron2(x, y - 4, 52, 24), "#c3cfbf", { net: 3 });
    to(g, tron2(x, y - 5, 34, 15), moi ? "#ffe9a0" : "#a5b5a4", { net: 2 });
  }
  function to_(g, x, y, trung, t) {
    to(g, tron2(x, y + 10, 104, 42), "#7a5228", { net: 3 });
    for (let i = 0; i < 26; i++) {
      const a = i * 0.2417 * 2;
      g.strokeStyle = i & 1 ? "#b98a48" : "#8f6431";
      g.lineWidth = 7;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 100, y + 8 + Math.sin(a) * 38);
      g.lineTo(x + Math.cos(a + 0.5) * 88, y + 2 + Math.sin(a + 0.5) * 30);
      g.stroke();
    }
    to(g, tron2(x, y, 76, 25), "#5a3a1a", { net: 2 });
    const loai = ["choi", "than", "tuyet", "tia", "domdom"];
    for (let i = 0; i < trung; i++) {
      const hang = i < 4 ? 0 : i < 8 ? 1 : 2,
        cot = i < 8 ? i % 4 : i - 8,
        n = hang < 2 ? 4 : 2;
      DRRong.trung(g, loai[i % 5], x + (cot - (n - 1) / 2) * 34 + (hang === 1 ? 9 : 0), y - 14 + hang * 14, 0.5, {
        lac: Math.sin(t * 2 + i * 1.7) * 0.06,
      });
    }
  }
  function tam(g, x, y, r, mau) {
    g.strokeStyle = mo(mau, 0.85);
    g.fillStyle = mo(mau, 0.12);
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.stroke();
  }
  // Một đòn đang bay: t từ 0 đến 1. Sét thì giật thẳng tới, tộc khác thì ném hạt của tộc mình.
  function dan(g, { x, y, p, q, toc, to: lon, t }) {
    g.save();
    if (toc === "sam") {
      g.globalAlpha = 1 - t;
      for (const [b, m] of [
        [lon ? 16 : 9, "#ffd23d"],
        [lon ? 6 : 3, "#ffffff"],
      ]) {
        g.strokeStyle = m;
        g.lineWidth = b;
        g.lineJoin = "round";
        g.beginPath();
        g.moveTo(x, y);
        for (let i = 1; i < 6; i++) g.lineTo(x + ((p - x) * i) / 6 + (i % 2 ? 18 : -18), y + ((q - y) * i) / 6 + (i % 3) * 9 - 9);
        g.lineTo(p, q);
        g.stroke();
      }
    } else {
      g.translate(x + (p - x) * t, y + (q - y) * t - Math.sin(t * 3.14) * 46);
      g.rotate(t * 7);
      DRTran.HAT[toc](g, lon ? 58 : 30);
    }
    g.restore();
  }
  return { nen, u, to: to_, tam, dan };
})();
