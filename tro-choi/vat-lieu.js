// Vật liệu thật dùng chung cho các trò vẽ canvas 2D ở mức Trung và Cao: ảnh đất, đá, gỗ, gạch, lá, nước, khói trong tro-choi/do-hoa.
// Nạp sau muc-hinh.js. Gọi VatLieu.nap() rồi hỏi VatLieu.co: false (mức Thấp, chưa tải xong, tải hỏng) thì trò tự vẽ kiểu hình khối.
window.VatLieu = (() => {
  const HET = Math.PI * 2,
    KHO = "../do-hoa/",
    TAM = ["co", "co-kho", "la", "dat", "soi", "cat", "da", "tuyet"];
  const bat = () => MucHinh.muc !== "thap";
  let kho = null,
    dang = null;
  const giay = (w, h = w) => {
    const c = document.createElement("canvas");
    c.width = Math.round(w);
    c.height = Math.round(h);
    return [c, c.getContext("2d")];
  };
  const tai = (ten) =>
    new Promise((ok, hong) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = hong;
      i.src = KHO + ten + ".webp";
    });
  // cắt một ô trong ảnh dải (mỗi ô 512 điểm xếp dọc)
  const o = (anh, i, co) => {
    const [c, g] = giay(co);
    g.drawImage(anh, 0, i * 512, 512, 512, 0, 0, co, co);
    return c;
  };
  // cành lá: màu ở cay.webp, hình cắt ở cay-a.webp (trắng là lá)
  function canh(mau, cat, i) {
    const [c, g] = giay(256),
      a = o(cat, i, 256),
      d = a.getContext("2d").getImageData(0, 0, 256, 256);
    g.drawImage(o(mau, i, 256), 0, 0);
    const m = g.getImageData(0, 0, 256, 256);
    for (let k = 0; k < m.data.length; k += 4) m.data[k + 3] = d.data[k];
    g.putImageData(m, 0, 0);
    return c;
  }
  // mặt nước: đổi ảnh hướng sóng thành ảnh sáng tối, nắng từ góc trên trái
  function song(anh) {
    const [c, g] = giay(256);
    g.drawImage(anh, 0, 0, 256, 256);
    const m = g.getImageData(0, 0, 256, 256),
      p = m.data;
    for (let k = 0; k < p.length; k += 4) {
      const v = (128 - p[k]) * 0.8 + (p[k + 1] - 128) * 0.8;
      p[k] = p[k + 1] = p[k + 2] = v > 0 ? 255 : 0;
      p[k + 3] = Math.min(255, v > 0 ? v * v * 0.09 : -v * 2.2);
    }
    g.putImageData(m, 0, 0);
    return c;
  }
  const nap = () =>
    (dang ??= Promise.all([...TAM, "xay", "cay", "cay-a", "nuoc", "khoi"].map(tai))
      .then((a) => {
        const k = Object.fromEntries(TAM.map((t, i) => [t, a[i]])),
          [xay, cay, cat, nuoc, khoi] = a.slice(TAM.length);
        ["tam", "ton", "van", "xi", "gach", "vua", "thep"].forEach((t, i) => (k[t] = o(xay, i, 512)));
        k.canh = [4, 5, 7].map((i) => canh(cay, cat, i));
        k.thong = canh(cay, cat, 8);
        k.song = song(nuoc);
        k.khoi = khoi;
        kho = k;
      })
      .catch(() => {
        dang = null; // lần mở trận sau thử tải lại
      }));

  // Phủ ảnh `ten` lên một vùng. co: cạnh một viên ảnh, mau + do: ngả màu, toi: làm tối (0..1)
  function phu(a, ten, x, y, w, h, { co = 256, mau = null, do_ = 0.5, toi = 0, lx = 0, ly = 0 } = {}) {
    const im = kho[ten],
      p = a.createPattern(im, "repeat");
    p.setTransform(new DOMMatrix().translate(x + lx, y + ly).scale(co / im.width));
    a.save();
    a.beginPath();
    a.rect(x, y, w, h);
    a.clip();
    a.fillStyle = p;
    a.fillRect(x, y, w, h);
    if (mau) {
      a.globalAlpha = do_;
      a.globalCompositeOperation = "color";
      a.fillStyle = mau;
      a.fillRect(x, y, w, h);
      a.globalAlpha = do_ * 0.55;
      a.globalCompositeOperation = "soft-light";
      a.fillRect(x, y, w, h);
    }
    if (toi) {
      a.globalAlpha = Math.abs(toi);
      a.globalCompositeOperation = toi > 0 ? "multiply" : "screen";
      a.fillStyle = toi > 0 ? "#1c1820" : "#fff4e0";
      a.fillRect(x, y, w, h);
    }
    a.restore();
  }
  const ng = (i) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  // Mặt nạ loang lổ: `luong` càng lớn thì mảng càng nhiều
  function loang(w, h, o_, luong, hat) {
    const cw = Math.ceil(w / 14),
      ch = Math.ceil(h / 14),
      [c, g] = giay(cw, ch),
      m = g.createImageData(cw, ch),
      em = (x) => x * x * (3 - 2 * x),
      nh = (x, y) => {
        const i = Math.floor(x),
          j = Math.floor(y),
          u = em(x - i),
          v = em(y - j),
          q = (a, b) => ng(a + b * 57 + hat);
        return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
      };
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const X = (x * 14) / o_,
          Y = (y * 14) / o_,
          v = nh(X, Y) * 0.6 + nh(X * 2.3, Y * 2.3) * 0.27 + nh(X * 6, Y * 6) * 0.13;
        m.data[(y * cw + x) * 4 + 3] = Math.max(0, Math.min(255, (v - 1 + luong) * 1500));
      }
    g.putImageData(m, 0, 0);
    return c;
  }
  // Trải thêm một lớp đất khác lên trên theo mảng loang lổ
  function lop(a, ten, w, h, luong, hat, tu = {}) {
    const [c, g] = giay(w, h);
    phu(g, ten, 0, 0, w, h, tu);
    g.globalCompositeOperation = "destination-in";
    g.imageSmoothingQuality = "high";
    g.drawImage(loang(w, h, tu.o ?? 190, luong, hat), 0, 0, w, h);
    a.globalAlpha = tu.mo ?? 1;
    a.drawImage(c, 0, 0);
    a.globalAlpha = 1;
  }

  // Tán lá nhìn từ trên xuống: cành xếp nhiều tầng, tầng dưới tối, ngọn sáng. Gốc toạ độ ở tâm.
  function tan(a, R, i, { mau = null, thong = false, tuyet = false } = {}) {
    const tang = [
      [15, 0.62, 0.8, 0.62],
      [13, 0.42, 0.74, 0.38],
      [10, 0.22, 0.64, 0.16],
      [7, 0.06, 0.5, 0],
    ];
    const [c, g] = giay(R * 2.6);
    tang.forEach(([n, xa, dai, toi], k) => {
      const [c1, g1] = giay(c.width);
      g1.translate(c.width / 2, c.width / 2);
      for (let j = 0; j < n; j++) {
        const goc = ((j + ng(i * 7 + j + k * 13) * 0.7) / n) * HET,
          d = R * dai * (0.85 + ng(j + i * 11) * 0.3);
        g1.save();
        g1.rotate(goc);
        g1.translate(0, R * (xa - 0.22));
        g1.drawImage(thong ? kho.thong : kho.canh[(i + (j % 3 === 0)) % 3], -d / 2, 0, d, d);
        g1.restore();
      }
      g1.setTransform(1, 0, 0, 1, 0, 0);
      const [goc_, gg] = giay(c.width); // hình lá gốc, để cắt lại sau khi nhuộm màu
      gg.drawImage(c1, 0, 0);
      g1.globalCompositeOperation = "source-atop";
      if (mau) {
        g1.globalCompositeOperation = "color";
        g1.globalAlpha = 0.45;
        g1.fillStyle = mau;
        g1.fillRect(0, 0, c.width, c.width);
        g1.globalAlpha = 1;
        g1.globalCompositeOperation = "destination-in";
        g1.drawImage(goc_, 0, 0);
        g1.globalCompositeOperation = "source-atop";
      }
      g1.fillStyle = toi ? `rgba(8,14,10,${toi})` : tuyet ? "rgba(240,248,255,.62)" : "rgba(255,246,170,.16)";
      g1.fillRect(0, 0, c.width, c.width);
      g.shadowColor = "rgba(4,8,4,.6)";
      g.shadowBlur = R * 0.1;
      g.shadowOffsetY = R * 0.05;
      g.drawImage(c1, 0, 0);
    });
    a.drawImage(c, -c.width / 2, -c.height / 2);
  }

  // Bản xám, sáng trung bình đúng giữa: phủ bằng phép "overlay" thì thêm vân mà giữ nguyên màu gốc
  const xamKho = new Map();
  function xam(ten) {
    if (!xamKho.has(ten)) {
      const [c, g] = giay(256);
      g.drawImage(kho[ten], 0, 0, 256, 256);
      const m = g.getImageData(0, 0, 256, 256),
        p = m.data;
      let tb = 0;
      for (let k = 0; k < p.length; k += 4) tb += p[k] = p[k] * 0.3 + p[k + 1] * 0.59 + p[k + 2] * 0.11;
      tb /= p.length / 4;
      for (let k = 0; k < p.length; k += 4) p[k] = p[k + 1] = p[k + 2] = 128 + (p[k] - tb) * 1.5;
      g.putImageData(m, 0, 0);
      xamKho.set(ten, c);
    }
    return xamKho.get(ten);
  }
  return {
    nap,
    bat,
    phu,
    lop,
    loang,
    tan,
    xam,
    giay,
    ng,
    get kho() {
      return kho;
    },
    get co() {
      return !!kho && bat();
    },
  };
})();
