// Di Tích Rồng: đồ nghề vẽ dùng chung. Mọi hình đều vẽ bằng mã, không có tệp ảnh.
window.DRNet = (() => {
  const so = (m) => [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
  // Trộn hai màu; p = 0 là màu a, 1 là màu b.
  const tron = (a, b, p) => {
    const x = so(a),
      y = so(b);
    return (
      "#" +
      x
        .map((v, i) =>
          Math.round(v + (y[i] - v) * p)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  };
  const sang = (m, p) => tron(m, "#ffffff", p),
    toi = (m, p) => tron(m, "#1c1030", p),
    mo = (m, p) => `rgb(${so(m).join(" ")} / ${p})`;
  const khung = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    return c;
  };
  // Đường cong mượt đi qua các điểm. kin: khép lại.
  function cong(g, ds, kin) {
    const n = ds.length,
      p = (i) => (kin ? ds[(i + n) % n] : ds[Math.max(0, Math.min(n - 1, i))]);
    g.moveTo(...ds[0]);
    for (let i = 0; i < (kin ? n : n - 1); i++) {
      const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (kin) g.closePath();
  }
  // Tô một hình có viền đậm, trên sáng dưới tối. trong: vẽ thêm hoa văn, bị cắt gọn trong hình.
  function to(g, ve, mau, { net = 2.4, trong = null, tren = 0.28, duoi = 0.3 } = {}) {
    g.beginPath();
    ve(g);
    g.fillStyle = mau;
    g.fill();
    g.save();
    g.clip();
    trong?.(g);
    g.restore();
    if (net) {
      g.beginPath();
      ve(g);
      g.lineWidth = net;
      g.lineJoin = g.lineCap = "round";
      g.strokeStyle = toi(typeof mau === "string" && mau[0] === "#" ? mau : "#554433", 0.68);
      g.stroke();
    }
  }
  const tron2 =
    (x, y, a, b = a, n = 0) =>
    (g) =>
      g.ellipse(x, y, a, b, n, 0, 7);
  const dai = (g, x0, y0, x1, y1, ...m) => {
    const d = g.createLinearGradient(x0, y0, x1, y1);
    m.forEach((c, i) => (Array.isArray(c) ? d.addColorStop(c[0], c[1]) : d.addColorStop(i / (m.length - 1), c)));
    return d;
  };
  const quang = (g, x, y, r, ...m) => {
    const d = g.createRadialGradient(x, y, 0, x, y, r);
    m.forEach((c, i) => (Array.isArray(c) ? d.addColorStop(c[0], c[1]) : d.addColorStop(i / (m.length - 1), c)));
    return d;
  };
  return { tron, sang, toi, mo, khung, cong, to, tron2, dai, quang };
})();
