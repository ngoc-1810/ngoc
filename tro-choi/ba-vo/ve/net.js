// Bá Vô: nét vẽ căn bản (màu, hộp, hình, vòng tròn) cho các tệp trong thư mục ve. Phải nạp trước chúng.
window.BVNet = (() => {
  const HET = Math.PI * 2,
    DOI = ["#3f8cff", "#ff4f45"];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    pha = (a, b, t) =>
      "#" +
      hex(a)
        .map((v, i) =>
          Math.round(v + (hex(b)[i] - v) * t)
            .toString(16)
            .padStart(2, "0"),
        )
        .join(""),
    dam = (a, t) => pha(a, "#1a0f1c", t),
    sang = (a, t) => pha(a, "#ffffff", t);
  const NET = "#2a1a24";
  // vật liệu thật: viền mảnh và trong hơn nét hoạt hình
  const vienNet = (g, net) => {
    const that = window.BVThat?.co;
    g.lineWidth = that ? net * 0.42 : net;
    g.strokeStyle = that ? "rgba(18,12,18,.7)" : NET;
  };
  function hop(g, x, y, w, h, r, mau, net = 3) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = mau;
    g.fill();
    if (net) {
      vienNet(g, net);
      g.stroke();
    }
  }
  function hinh(g, d, mau, net = 3) {
    g.beginPath();
    d.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = mau;
    g.fill();
    if (net) {
      g.lineJoin = "round";
      vienNet(g, net);
      g.stroke();
    }
  }
  const tron = (g, x, y, r, mau, net = 3, ry = r) => {
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, HET);
    g.fillStyle = mau;
    g.fill();
    if (net) {
      vienNet(g, net);
      g.stroke();
    }
  };
  const doi = (g, f) => {
    f(1);
    g.save();
    g.scale(1, -1);
    f(-1);
    g.restore();
  };
  const bong = (g, x, y, x1, y1, a, b) => {
    const q = g.createLinearGradient(x, y, x1, y1);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    return q;
  };
  return { HET, DOI, NET, hex, pha, dam, sang, hop, hinh, tron, doi, bong };
})();
