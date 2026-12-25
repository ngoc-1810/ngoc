// Di Tích Rồng: thứ bay trong không khí ở đảo và trong trận: cánh hoa, lá, tàn lửa, tuyết, bụi sáng. Vị trí tính thẳng từ giờ, không giữ danh sách hạt.
window.DRKhi = (() => {
  // so: mấy hạt. vx, vy: trôi mấy phần màn mỗi giây. lac: đung đưa. s: cỡ. sang: hạt phát sáng.
  const LOAI = {
      hoa: { so: 16, vx: 0.028, vy: 0.045, lac: 0.02, s: 6, mau: ["#ffc9dc", "#fff0f5", "#ffd98a"], hinh: "la" },
      la: { so: 15, vx: 0.04, vy: 0.05, lac: 0.025, s: 7, mau: ["#8fd05a", "#c6e06a", "#5fa84a"], hinh: "la" },
      dom: { so: 16, vx: 0.008, vy: -0.012, lac: 0.03, s: 3, mau: ["#e2ff8a", "#a8ffcf"], sang: 1 },
      bui: { so: 18, vx: 0.09, vy: 0.012, lac: 0.01, s: 3, mau: ["#f0d8a4", "#d8b478"] },
      mua: { so: 34, vx: -0.12, vy: 0.95, lac: 0, s: 15, mau: ["#c8d4ff"], hinh: "mua" },
      than: { so: 24, vx: 0.012, vy: -0.075, lac: 0.018, s: 3, mau: ["#ffb347", "#ff7a2a", "#ffe27a"], sang: 1 },
      tuyet: { so: 34, vx: 0.022, vy: 0.075, lac: 0.016, s: 3.6, mau: ["#ffffff", "#e4f6ff"] },
      bot: { so: 14, vx: 0.004, vy: -0.05, lac: 0.012, s: 5, mau: ["#dffaff"], hinh: "bot" },
      hon: { so: 16, vx: 0.01, vy: -0.03, lac: 0.03, s: 3.4, mau: ["#7dffd8", "#c49bff"], sang: 1 },
    },
    // Cảnh trận dùng tên ở DRTran, đảo thì thêm chữ "dao-" ở đầu.
    CANH = {
      co: "hoa",
      rung: "dom",
      dat: "bui",
      giong: "mua",
      lua: "than",
      tuyet: "tuyet",
      toi: "hon",
      ham: "hon",
      nuoc: "bot",
      may: "dom",
      "dao-co": "hoa",
      "dao-sanho": "bot",
      "dao-lua": "than",
      "dao-tuyet": "tuyet",
      "dao-may": "dom",
    },
    it = matchMedia("(prefers-reduced-motion: reduce)"),
    le = (x) => x - Math.floor(x);
  function ve(g, canh, w, h, t, q = 1) {
    const L = LOAI[CANH[canh]];
    if (!L || it.matches) return;
    g.save();
    if (L.sang) g.globalCompositeOperation = "lighter";
    const n = Math.round(L.so * Math.min(2, MucHinh.hat));
    for (let i = 0; i < n; i++) {
      const a = le(i * 0.6180339),
        b = le(i * 0.3247179 + 0.13),
        xa = 0.55 + le(i * 0.754877) * 0.75, // gần thì to và nhanh
        x = le(a + t * L.vx * xa + Math.sin(t * 0.9 + i * 2.1) * L.lac) * (w + 40) - 20,
        y = le(b + t * L.vy * xa + Math.cos(t * 0.7 + i) * L.lac * 0.5) * (h + 40) - 20,
        s = L.s * xa * q;
      g.globalAlpha = L.sang ? 0.35 + 0.45 * Math.sin(t * 2.2 + i * 1.7) ** 2 : L.hinh === "mua" ? 0.4 : 0.75;
      g.fillStyle = g.strokeStyle = L.mau[i % L.mau.length];
      g.beginPath();
      if (L.hinh === "la") g.ellipse(x, y, s, s * (0.25 + 0.3 * Math.abs(Math.sin(t * 2 + i))), t * 1.2 + i, 0, 7);
      else if (L.hinh === "mua") {
        g.lineWidth = 1.6 * q;
        g.moveTo(x, y);
        g.lineTo(x - s * 0.13, y + s);
        g.stroke();
        continue;
      } else if (L.hinh === "bot") {
        g.lineWidth = 1.6 * q;
        g.arc(x, y, s, 0, 7);
        g.stroke();
        continue;
      } else g.arc(x, y, s, 0, 7);
      g.fill();
      if (L.sang) {
        g.globalAlpha *= 0.3;
        g.beginPath();
        g.arc(x, y, s * 2.8, 0, 7);
        g.fill();
      }
    }
    g.restore();
  }
  return { ve };
})();
