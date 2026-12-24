// Linh Thú: vẽ thời tiết (mưa, tuyết, cát, nắng). Dùng cho cả ngoài đồng lẫn trong trận.
window.LTTroi = (() => {
  const T = window.Pho3D;
  // Vệt: [số vệt, dài, màu, độ đậm, vận tốc x y z]. Nắng thì là bụi sáng bay lên.
  const KIEU = {
    mua: [520, 0.62, 0xcfe6ff, 0.62, -2.5, -17, 1.5],
    cat: [320, 0.75, 0xe9c583, 0.75, -15, -0.8, 3],
    tuyet: [560, 0, 0xffffff, 0.95, -0.9, -1.7, 0.4],
    nang: [60, 0, 0xfff0a0, 0.8, 0.3, 0.45, 0.1],
  };
  let hatTron = null;
  function anhHat() {
    if (hatTron) return hatTron;
    const c = document.createElement("canvas"),
      g = c.getContext("2d");
    c.width = c.height = 32;
    g.fillStyle = "#fff";
    g.arc(16, 16, 14, 0, 7);
    g.fill();
    return (hatTron = new T.CanvasTexture(c));
  }
  // rong, cao: khối không gian quanh người xem có hạt rơi.
  function tao(canh, rong, cao) {
    let nay = "",
      vat = null,
      p = null,
      t = 0;
    const lop = document.getElementById("troi-mau");
    function dat(k) {
      k ||= "";
      lop.dataset.k = k;
      if (k === nay) return;
      nay = k;
      if (vat) {
        vat.removeFromParent();
        vat.geometry.dispose();
        vat.material.dispose();
        vat = null;
      }
      if (!k) return;
      const [so, dai, mau, dam] = KIEU[k],
        n = Math.round(so * (0.5 + MucHinh.hat / 2));
      p = Array.from({ length: n }, () => [Math.random() * rong, Math.random() * cao, Math.random() * rong, 0.75 + Math.random() * 0.5]);
      const g = new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(new Float32Array(n * (dai ? 6 : 3)), 3)),
        o = { color: mau, transparent: true, opacity: dam, depthWrite: false, fog: false };
      vat = dai
        ? new T.LineSegments(g, new T.LineBasicMaterial(o))
        : new T.Points(g, new T.PointsMaterial({ ...o, map: anhHat(), size: k === "nang" ? 0.09 : 0.19 }));
      vat.frustumCulled = false;
      canh.add(vat);
    }
    const quanh = (a, m) => ((a % m) + m) % m;
    function buoc(dt, x = 0, z = 0) {
      if (!vat) return;
      t += dt;
      const [, dai, , , vx, vy, vz] = KIEU[nay],
        l = Math.hypot(vx, vy, vz),
        a = vat.geometry.attributes.position,
        lac = dai ? 0 : 0.5;
      p.forEach((h, i) => {
        h[0] += (vx * h[3] + Math.sin(t * 1.3 + i) * lac) * dt;
        h[1] = quanh(h[1] + vy * h[3] * dt, cao);
        h[2] += vz * h[3] * dt;
        // khối hạt đi theo người xem nhưng từng hạt đứng yên trong thế giới, nên chạy thì thấy mưa tạt ngược
        const px = x - rong / 2 + quanh(h[0] - x, rong),
          pz = z - rong / 2 + quanh(h[2] - z, rong);
        if (dai) {
          a.setXYZ(i * 2, px, h[1], pz);
          a.setXYZ(i * 2 + 1, px - (vx / l) * dai, h[1] - (vy / l) * dai, pz - (vz / l) * dai);
        } else a.setXYZ(i, px, h[1], pz);
      });
      a.needsUpdate = true;
    }
    return { dat, buoc };
  }
  return { tao };
})();
