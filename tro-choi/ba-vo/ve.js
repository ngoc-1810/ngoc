// Bá Vô Chiến Xa: vẽ. Xe dựng bằng mã: chồng nhiều lớp hình phẳng lệch dần lên trên nên xoay hướng nào cũng thấy khối dày.
window.BVVe = (() => {
  const D = BVD,
    { W, H } = D,
    C = Math.cos,
    S = Math.sin,
    HET = Math.PI * 2,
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
  function hop(g, x, y, w, h, r, mau, net = 3) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = mau;
    g.fill();
    if (net) {
      g.lineWidth = net;
      g.strokeStyle = NET;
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
      g.lineWidth = net;
      g.lineJoin = "round";
      g.strokeStyle = NET;
      g.stroke();
    }
  }
  const tron = (g, x, y, r, mau, net = 3, ry = r) => {
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, HET);
    g.fillStyle = mau;
    g.fill();
    if (net) {
      g.lineWidth = net;
      g.strokeStyle = NET;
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
    else if (h === "ten") {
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
    if (h === "voi") doi(g, () => tron(g, -4, 24, 16, sang(m, 0.15), 3, 12));
    if (h === "cau") {
      hop(g, -44, -5, 40, 10, 3, m2);
      tron(g, -44, 0, 7, "#ffcf4a");
    }
    tron(g, 0, 0, 23, bong(g, -16, -20, 14, 20, sang(m, 0.45), m), 3.5);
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
    if (h === "canh") {
      g.fillStyle = m2;
      g.fillRect(-15, -15, 5, 30);
      g.fillRect(-5, -21, 5, 42);
    }
    if (h === "cau") hop(g, -9, -14, 20, 28, 9, "#ffdf5a");
    doi(g, () => {
      tron(g, 10, 8.5, 7, "#fff", 2.5);
      tron(g, 12.5, 8, 3.6, h === "tai" ? "#c98a00" : "#201520", 0);
      tron(g, 13.8, 6.8, 1.3, "#fff", 0);
    });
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

  // Mỗi hình chụp sẵn hai bản: mặt trên và lớp hông tối.
  const KHO = new Map();
  function hinhXe(khoa, f) {
    let h = KHO.get(khoa);
    if (h) return h;
    const moi = () => {
        const c = document.createElement("canvas");
        c.width = c.height = 192;
        const g = c.getContext("2d");
        g.translate(96, 96);
        g.scale(1.35, 1.35);
        return [c, g];
      },
      [a, ga] = moi(),
      [b, gb] = moi();
    f(ga);
    gb.setTransform(1, 0, 0, 1, 0, 0);
    gb.drawImage(a, 0, 0);
    gb.globalCompositeOperation = "source-atop";
    gb.fillStyle = "rgba(32,16,34,.62)";
    gb.fillRect(0, 0, 192, 192);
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
  function xe(g, X, son, x, y, h, n, T, giat = 0) {
    const m = D.SON[son]?.[1] || X.mau,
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
  }

  function tao(cv) {
    const g = cv.getContext("2d");
    let nen = null,
      dat = "",
      w = 0,
      h = 0,
      dpr = 1,
      T = 48,
      lac = 0,
      t = 0;
    const cam = { x: W / 2, y: H / 2 },
      ht = [],
      vet = [];
    function co() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      T = w > h ? Math.max(w / 21, h / 11.5) : Math.max(w / 10, h / 20.5);
    }
    addEventListener("resize", co);
    co();
    const ngau = (i) => {
      const v = S(i * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    function dungNen(ma) {
      // sân: phiến đá, viền, vết xước
      const B = D.BAN_DO[ma],
        k = 48,
        c = document.createElement("canvas");
      c.width = (W + 4) * k;
      c.height = (H + 4) * k;
      const a = c.getContext("2d");
      a.fillStyle = dam(B.co, 0.35);
      a.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 260; i++) {
        tron(a, ngau(i) * c.width, ngau(i + 900) * c.height, 10 + ngau(i + 50) * 22, i & 1 ? dam(B.co, 0.2) : dam(B.co, 0.48), 0);
      }
      a.translate(2 * k, 2 * k);
      hop(a, -14, -14, W * k + 28, H * k + 28, 12, dam(B.nen[1], 0.45), 5);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const q = ngau(y * W + x);
          a.fillStyle = pha(B.nen[(x + y) & 1], q > 0.5 ? "#ffffff" : "#3a2a20", q * 0.07);
          a.fillRect(x * k, y * k, k, k);
          a.strokeStyle = "rgba(60,35,30,.13)";
          a.lineWidth = 2;
          a.strokeRect(x * k + 1, y * k + 1, k - 2, k - 2);
          if (q > 0.86) {
            a.beginPath();
            a.moveTo(x * k + 8, y * k + 30 * q);
            a.lineTo(x * k + 22, y * k + 18);
            a.lineTo(x * k + 36, y * k + 32);
            a.stroke();
          }
        }
      for (const p of [0, 1]) {
        const n = BV.NHA(p);
        a.globalAlpha = 0.5;
        tron(a, n.x * k, n.y * k, 3.3 * k, DOI[p], 0);
        a.globalAlpha = 1;
        a.lineWidth = 5;
        a.strokeStyle = sang(DOI[p], 0.4);
        a.setLineDash([22, 14]);
        a.beginPath();
        a.arc(n.x * k, n.y * k, 3.3 * k, 0, HET);
        a.stroke();
        a.setLineDash([]);
      }
      a.strokeStyle = "rgba(255,255,255,.35)";
      a.lineWidth = 5;
      a.beginPath();
      a.arc((W * k) / 2, (H * k) / 2, 2.6 * k, 0, HET);
      a.moveTo((W * k) / 2, 0);
      a.lineTo((W * k) / 2, (H / 2 - 2.6) * k);
      a.moveTo((W * k) / 2, H * k);
      a.lineTo((W * k) / 2, (H / 2 + 2.6) * k);
      a.stroke();
      nen = c;
      dat = ma;
    }
    const X = (x) => (x - cam.x) * T + w / 2,
      Y = (y) => (y - cam.y) * T + h / 2,
      trongMan = (x, y, r = 2) => X(x) > -r * T && X(x) < w + r * T && Y(y) > -r * T && Y(y) < h + r * T;
    const hat = (x, y, n, mau, v = 4, to = 0.12, lau = 0.5) => {
      for (let i = 0; i < n && ht.length < 420; i++) {
        const a = Math.random() * HET,
          q = v * (0.3 + Math.random() * 0.7);
        ht.push({
          k: "h",
          x,
          y,
          vx: C(a) * q,
          vy: S(a) * q,
          mau: Array.isArray(mau) ? mau[i % mau.length] : mau,
          r: to * (0.6 + Math.random() * 0.8),
          t: lau * (0.6 + Math.random() * 0.6),
          t0: lau,
        });
      }
    };
    function suKien(ds, s, toi) {
      // đổi sự kiện của luật thành hiệu ứng, trả về tiếng cần phát
      const tieng = new Set();
      for (const e of ds) {
        const [k, x, y, a, b, c] = e;
        if (k === "bao") continue;
        const gan = trongMan(x, y, 1);
        if (k === "so") {
          const cua = b === toi?.id;
          if (gan)
            ht.push({
              k: "s",
              x: x + (Math.random() - 0.5) * 0.5,
              y: y - 0.5,
              chu: a,
              mau: cua ? "#ff8b7a" : "#fff2a8",
              t: 0.8,
              t0: 0.8,
              to: a >= 200 ? 1.35 : 1,
            });
          if (cua) {
            lac = Math.max(lac, Math.min(0.2, a / 1500));
            tieng.add("trung");
          }
        } else if (k === "hoi") ht.push({ k: "s", x, y: y - 0.6, chu: "+" + a, mau: "#9dff9a", t: 0.9, t0: 0.9, to: 1 });
        else if (k === "cham") hat(x, y, 5, ["#ffd86b", "#fff"], 4, 0.07, 0.25);
        else if (k === "gach") {
          hat(x, y, 12, ["#c96f45", "#e39263", "#8f4a30"], 4, 0.15, 0.55);
          if (gan) tieng.add("dat");
        } else if (k === "ban") {
          const u = s.u.find((v) => v.id === a);
          if (u) {
            const m = [x + C(u.n) * 0.85, y + S(u.n) * 0.85];
            ht.push({ k: "l", x: m[0], y: m[1] - 0.2, r: b ? 0.34 : 0.2, t: 0.08, t0: 0.08 });
            u.giat = 1;
          }
          if (gan) tieng.add(b ? "ban" : "bay2");
        } else if (k === "no") {
          const M = {
            lua: ["#ffcf4a", "#ff7a2f", "#fff3b0", "#7a4a3a"],
            bang: ["#dff6ff", "#8fd8ff", "#fff"],
            doc: ["#c8ff5a", "#7fc92f", "#8a49b8"],
          }[b];
          ht.push({ k: "v", x, y, r: a, mau: M[0], t: 0.4, t0: 0.4 });
          ht.push({ k: "l", x, y, r: a * 0.75, t: 0.14, t0: 0.14 });
          hat(x, y, 10 + a * 8, M, a * 3.4, 0.2, 0.6);
          if (gan) {
            tieng.add(b === "bang" ? "bang" : "no");
            lac = Math.max(lac, 0.1 + a * 0.03);
          }
        } else if (k === "guc") {
          hat(x, y, 30, ["#ffcf4a", "#ff7a2f", "#5a4a55", "#fff"], 6, 0.2, 0.8);
          ht.push({ k: "v", x, y, r: 1.6, mau: "#ffd36b", t: 0.5, t0: 0.5 });
          vet.push([x, y, c || 0.42]);
          if (vet.length > 24) vet.shift();
          if (gan) {
            tieng.add("noTo");
            lac = 0.25;
          }
        } else if (k === "vong") {
          ht.push({ k: "v", x, y, r: a, mau: "#8dffb0", t: 0.6, t0: 0.6 });
          if (gan) tieng.add("hoi");
        } else if (k === "keo") ht.push({ k: "d", x, y, x1: a, y1: b, t: 0.25, t0: 0.25 });
        else if (k === "ve") {
          ht.push({ k: "v", x, y, r: 1.2, mau: "#bfe4ff", t: 0.5, t0: 0.5 });
        } else if (k === "rune") {
          hat(x, y, 16, D.RUNE[a][1], 4, 0.14, 0.6);
          if (b === toi?.id) tieng.add("len");
        } else if (k === "khien" || k === "bat") ht.push({ k: "v", x, y, r: 0.8, mau: "#9fd8ff", t: 0.2, t0: 0.2 });
        else if (k === "ky" && gan) tieng.add("nem");
      }
      return tieng;
    }
    function khoiGach(x, y, k, B, s) {
      // tường: mặt trên và hông
      const a = X(x),
        b = Y(y),
        cao = T * 0.34,
        q = ngau(y * W + x);
      if (k === "t") {
        g.fillStyle = "#565264";
        g.fillRect(a, b + T - cao, T + 0.6, cao);
        g.fillStyle = bong(g, a, b - cao, a + T, b + T - cao, "#c3c0d0", "#8d899d");
        g.fillRect(a, b - cao, T + 0.6, T + 0.6);
        g.strokeStyle = "#4a4658";
        g.lineWidth = T * 0.05;
        g.strokeRect(a + T * 0.05, b - cao + T * 0.05, T * 0.9, T * 0.9);
        g.fillStyle = "#6a667a";
        for (const [i, j] of [
          [0.2, 0.2],
          [0.8, 0.2],
          [0.2, 0.8],
          [0.8, 0.8],
        ]) {
          g.beginPath();
          g.arc(a + i * T, b - cao + j * T, T * 0.06, 0, HET);
          g.fill();
        }
      } else {
        g.fillStyle = "#8a4028";
        g.fillRect(a, b + T - cao, T + 0.6, cao);
        g.fillStyle = q > 0.5 ? "#d9794a" : "#d1703f";
        g.fillRect(a, b - cao, T + 0.6, T + 0.6);
        g.strokeStyle = "#f0b48a";
        g.lineWidth = T * 0.045;
        g.beginPath();
        for (let j = 0; j <= 3; j++) {
          const yy = b - cao + (j * T) / 3;
          g.moveTo(a, yy);
          g.lineTo(a + T, yy);
          if (j < 3) {
            const xx = a + T * (j & 1 ? 0.28 : 0.68);
            g.moveTo(xx, yy);
            g.lineTo(xx, yy + T / 3);
          }
        }
        g.stroke();
        g.strokeStyle = "#6e2f1c";
        g.beginPath();
        g.moveTo(a, b + T - cao * 0.5);
        g.lineTo(a + T, b + T - cao * 0.5);
        g.stroke();
        const mau = s.hpg?.[y * W + x];
        if (mau < 170) {
          g.strokeStyle = "#5a2415";
          g.lineWidth = T * 0.06;
          g.beginPath();
          g.moveTo(a + T * 0.2, b - cao + T * 0.1);
          g.lineTo(a + T * 0.5, b - cao + T * 0.45);
          g.lineTo(a + T * 0.35, b - cao + T * 0.85);
          g.stroke();
        }
      }
    }
    function bui(x, y, B, mo) {
      const a = X(x),
        b = Y(y),
        l = S(t * 1.6 + x * 1.3 + y) * T * 0.03;
      g.globalAlpha = mo;
      for (const [i, j, r, m] of [
        [0.5, 0.72, 0.5, dam(B.co, 0.42)],
        [0.24, 0.5, 0.36, dam(B.co, 0.16)],
        [0.76, 0.48, 0.36, B.co],
        [0.5, 0.28, 0.38, sang(B.co, 0.12)],
      ]) {
        g.fillStyle = m;
        g.beginPath();
        g.arc(a + i * T + l, b + j * T - T * 0.12, r * T, 0, HET);
        g.fill();
      }
      g.fillStyle = sang(B.co, 0.4);
      for (const [i, j] of [
        [0.34, 0.2],
        [0.68, 0.36],
        [0.2, 0.5],
      ]) {
        g.beginPath();
        g.ellipse(a + i * T + l, b + j * T - T * 0.12, T * 0.09, T * 0.045, -0.6, 0, HET);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    function thanhMau(u, toi, x, y, r) {
      const d = r * 2.1,
        k = u.phe !== toi?.phe ? "#ff5a4d" : u === toi ? "#72e05a" : "#58a8ff",
        cao = T * 0.13,
        a = x - d / 2;
      g.fillStyle = "rgba(25,12,28,.8)";
      g.beginPath();
      g.roundRect(a - 2, y - 2, d + 4, cao + 4, 4);
      g.fill();
      u.hien = Math.max(u.hp, (u.hien ?? u.hp) - u.max * 0.012);
      g.fillStyle = "#fff";
      g.fillRect(a, y, (d * u.hien) / u.max, cao);
      g.fillStyle = k;
      g.fillRect(a, y, (d * Math.max(0, u.hp)) / u.max, cao);
      if (u.kh > 0 && u.tt.kh > 0) {
        g.fillStyle = "#e8f6ff";
        g.fillRect(a, y, d * Math.min(1, u.kh / u.max), cao * 0.45);
      }
      g.fillStyle = "rgba(25,12,28,.4)";
      for (let m = 250; m < u.max && u.max < 2000; m += 250) g.fillRect(a + (d * m) / u.max, y, 1.5, cao);
    }
    // toi: xe của mình (null là xem). ngam: { n, xa, k } đang kéo ngắm kỹ năng nào
    function ve(s, toi, dt, { ngam = null, lechX = 0 } = {}) {
      t += dt;
      if (dat !== s.map) {
        dungNen(s.map);
        vet.length = 0;
      }
      const B = D.BAN_DO[s.map],
        dx = w / 2 / T,
        dy = h / 2 / T,
        kep = (v, d, m) => (d * 2 > m + 3 ? m / 2 : Math.max(d - 1.5, Math.min(m - d + 1.5, v)));
      const muc = toi ? [toi.x + C(toi.n) * 1.1, toi.y + S(toi.n) * 1.1] : [W / 2 + C(t * 0.12) * 6, H / 2 + S(t * 0.17) * 3],
        m = 1 - Math.exp(-dt * 6);
      cam.x += (kep(muc[0], dx, W) - cam.x) * m;
      cam.y += (kep(muc[1], dy, H) - cam.y) * m;
      if (toi && Math.hypot(cam.x - toi.x, cam.y - toi.y) > 26) Object.assign(cam, { x: toi.x, y: toi.y });
      lac *= Math.exp(-dt * 7);
      const rx = (Math.random() - 0.5) * lac * T,
        ry = (Math.random() - 0.5) * lac * T;
      g.setTransform(dpr, 0, 0, dpr, rx * dpr + lechX * dpr, ry * dpr);
      g.fillStyle = dam(B.co, 0.55);
      g.fillRect(-60, -60, w + 120, h + 120);
      g.drawImage(nen, X(-2), Y(-2), (W + 4) * T, (H + 4) * T);
      for (const [x, y, r] of vet) {
        g.fillStyle = "rgba(35,20,25,.28)";
        g.beginPath();
        g.ellipse(X(x), Y(y), r * T * 1.7, r * T * 1.4, 0, 0, HET);
        g.fill();
      }
      const x0 = Math.max(0, Math.floor(cam.x - dx - 1)),
        x1 = Math.min(W - 1, Math.ceil(cam.x + dx + 1)),
        y0 = Math.max(0, Math.floor(cam.y - dy - 1)),
        y1 = Math.min(H - 1, Math.ceil(cam.y + dy + 2));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++)
          if (s.o[y * W + x] === "n") {
            const a = X(x),
              b = Y(y);
            g.fillStyle = "#3f9fd0";
            g.fillRect(a, b, T + 0.6, T + 0.6);
            if (s.o[(y - 1) * W + x] !== "n") {
              g.fillStyle = "#6b5240";
              g.fillRect(a, b, T + 0.6, T * 0.2);
            }
            g.strokeStyle = "rgba(255,255,255,.5)";
            g.lineWidth = T * 0.05;
            g.beginPath();
            const q = S(t * 1.5 + x * 2 + y) * T * 0.12;
            g.moveTo(a + T * 0.25 + q, b + T * 0.5);
            g.quadraticCurveTo(a + T * 0.42 + q, b + T * 0.38, a + T * 0.6 + q, b + T * 0.5);
            g.moveTo(a + T * 0.5 - q, b + T * 0.78);
            g.quadraticCurveTo(a + T * 0.65 - q, b + T * 0.68, a + T * 0.8 - q, b + T * 0.78);
            g.stroke();
          }
      for (const v of s.vung) {
        if (v.ban) continue;
        const a = X(v.x),
          b = Y(v.y),
          k = Math.max(0, 1 - (v.t - s.t) / v.tre),
          mau = v.phe === toi?.phe ? "90,190,255" : "255,70,60";
        if (v.no) {
          g.fillStyle = "rgba(130,220,60,.35)";
          g.beginPath();
          g.arc(a, b, v.r * T, 0, HET);
          g.fill();
          if (Math.random() < 0.4)
            hat(v.x + (Math.random() - 0.5) * v.r * 1.4, v.y + (Math.random() - 0.5) * v.r * 1.4, 1, "#b6ff5a", 0.6, 0.14, 0.8);
          continue;
        }
        g.fillStyle = `rgba(${mau},.2)`;
        g.beginPath();
        g.arc(a, b, v.r * T, 0, HET);
        g.fill();
        g.fillStyle = `rgba(${mau},.35)`;
        g.beginPath();
        g.arc(a, b, v.r * T * k, 0, HET);
        g.fill();
        g.strokeStyle = `rgb(${mau})`;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(a, b, v.r * T, 0, HET);
        g.stroke();
        tron(g, a, b - (1 - k) * T * 6, T * 0.2, "#3b3540", 2);
      }
      for (const v of s.min)
        if (!toi || v.phe === toi.phe || Math.hypot(v.x - toi.x, v.y - toi.y) < 2.5) {
          tron(g, X(v.x), Y(v.y), T * 0.24, "#c23f8a", 2);
          tron(g, X(v.x), Y(v.y) - 2, T * 0.1, Math.floor(t * 4) & 1 ? "#ff5a4d" : "#ffe04a", 0);
        }
      if (s.co)
        for (const p of [0, 1]) {
          const n = BV.NHA(p);
          g.lineWidth = 3;
          tron(g, X(n.x), Y(n.y), T * 0.8, pha(DOI[p], "#ffffff", 0.2), 4, T * 0.6);
          tron(g, X(n.x), Y(n.y) - 5, T * 0.55, dam(DOI[p], 0.1), 2, T * 0.4);
        }
      if (s.rune) {
        const [, m2] = D.RUNE[s.rune.k],
          a = X(s.rune.x),
          b = Y(s.rune.y) - T * 0.25 + S(t * 3) * T * 0.08;
        g.fillStyle = m2 + "44";
        g.beginPath();
        g.arc(a, b, T * 0.7, 0, HET);
        g.fill();
        g.save();
        g.translate(a, b);
        g.rotate(t);
        hinh(
          g,
          [0, 1, 2, 3, 4, 5].map((i) => [C((i * HET) / 6) * T * 0.36, S((i * HET) / 6) * T * 0.36]),
          m2,
        );
        g.restore();
        tron(g, a - T * 0.08, b - T * 0.1, T * 0.08, "#ffffffcc", 0);
      }
      if (toi && ngam) {
        const K = ngam.k ? D.XE[toi.xe].ky[ngam.k - 1] : null,
          tam = K ? K.xa || K.tam || 0 : toi.tam,
          a = X(toi.x),
          b = Y(toi.y);
        if (tam) {
          g.save();
          g.translate(a, b);
          g.rotate(ngam.n);
          if (K?.kieu === "vung") {
            const d = K.xa * ngam.xa * T;
            g.fillStyle = "rgba(255,255,255,.18)";
            g.strokeStyle = "rgba(255,255,255,.8)";
            g.lineWidth = 3;
            g.beginPath();
            g.arc(d, 0, (K.r + (K.toa || 0)) * T, 0, HET);
            g.fill();
            g.stroke();
          } else {
            const r = K?.toa ? K.toa / 2 : 0;
            g.fillStyle = "rgba(255,255,255,.2)";
            g.beginPath();
            if (r > 0.1) {
              g.moveTo(0, 0);
              g.arc(0, 0, tam * T, -r, r);
            } else g.roundRect(T * 0.5, -T * 0.16, (tam - 0.5) * T, T * 0.32, 8);
            g.fill();
          }
          g.restore();
        } else if (K?.r) {
          g.strokeStyle = "rgba(255,255,255,.7)";
          g.lineWidth = 3;
          g.beginPath();
          g.arc(a, b, K.r * T, 0, HET);
          g.stroke();
        }
      }
      // Mọi thứ đứng trên sân, vẽ từ xa tới gần
      const ds = [];
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const k = s.o[y * W + x];
          if (k === "t" || k === "g") ds.push([y + 0.75, () => khoiGach(x, y, k, B, s)]);
          else if (k === "b") {
            const gan = toi && s.o[(toi.y | 0) * W + (toi.x | 0)] === "b" && Math.hypot(toi.x - x - 0.5, toi.y - y - 0.5) < 2.2;
            ds.push([y + 1.05, () => bui(x, y, B, gan ? 0.5 : 0.96)]);
          }
        }
      for (const u of s.u) {
        u.giat = Math.max(0, (u.giat || 0) - dt * 7);
        if (!BV.song(u) && u.loai !== "tru" && u.loai !== "nha") continue;
        if (!trongMan(u.x, u.y, 3) || (toi && !BV.pheThay(s, toi.phe, u))) continue;
        ds.push([u.y + (u.loai === "nha" ? 0.9 : 0.35), () => veU(s, u, toi)]);
      }
      if (s.co) for (const c of s.co) ds.push([c.y + 0.4, () => veCo(c)]);
      ds.sort((a, b) => a[0] - b[0]);
      for (const [, f] of ds) f();
      for (const b of s.dan) veDan(b);
      for (let i = ht.length - 1; i >= 0; i--) {
        const p = ht[i];
        p.t -= dt;
        if (p.t <= 0) {
          ht.splice(i, 1);
          continue;
        }
        const k = p.t / p.t0,
          a = X(p.x),
          b = Y(p.y);
        if (p.k === "h") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 1 - dt * 3;
          p.vy *= 1 - dt * 3;
          g.globalAlpha = Math.min(1, k * 2);
          g.fillStyle = p.mau;
          g.beginPath();
          g.arc(a, b, p.r * T * (0.4 + k * 0.6), 0, HET);
          g.fill();
        } else if (p.k === "v") {
          g.globalAlpha = k;
          g.strokeStyle = p.mau;
          g.lineWidth = T * 0.16 * k + 1;
          g.beginPath();
          g.arc(a, b, p.r * T * (1 - k * k * 0.7), 0, HET);
          g.stroke();
        } else if (p.k === "l") {
          g.globalAlpha = k;
          const q = g.createRadialGradient(a, b, 0, a, b, p.r * T);
          q.addColorStop(0, "#fffbe0");
          q.addColorStop(0.5, "#ffd05a");
          q.addColorStop(1, "rgba(255,120,40,0)");
          g.fillStyle = q;
          g.beginPath();
          g.arc(a, b, p.r * T, 0, HET);
          g.fill();
        } else if (p.k === "d") {
          g.globalAlpha = k;
          g.strokeStyle = "#7bb32e";
          g.lineWidth = T * 0.12;
          g.beginPath();
          g.moveTo(a, b);
          g.lineTo(X(p.x1), Y(p.y1));
          g.stroke();
        } else {
          g.globalAlpha = Math.min(1, k * 2);
          g.font = `700 ${T * 0.36 * p.to}px "Be Vietnam Pro", system-ui, sans-serif`;
          g.textAlign = "center";
          g.lineWidth = 4;
          g.strokeStyle = "#2a1524";
          g.lineJoin = "round";
          const yy = b - (1 - k) * T * 0.8;
          g.strokeText(p.chu, a, yy);
          g.fillStyle = p.mau;
          g.fillText(p.chu, a, yy);
        }
        g.globalAlpha = 1;
      }
    }
    function veU(s, u, toi) {
      const x = X(u.x),
        y = Y(u.y),
        con = BV.song(u),
        mau = DOI[u.phe];
      if (u.loai === "nha") {
        // nhà chính: bệ tròn và pháo đài
        const r = T * 1.15;
        tron(g, x, y + T * 0.12, r, dam(mau, 0.5), 4, r * 0.8);
        tron(g, x, y - T * 0.08, r * 0.94, con ? "#d8d2c6" : "#6b6470", 3, r * 0.74);
        if (!con) {
          tron(g, x, y - T * 0.1, r * 0.5, "#3b3540");
          return;
        }
        hop(g, x - T * 0.62, y - T * 1.1, T * 1.24, T * 1.05, 8, bong(g, x - T, y, x + T, y, sang(mau, 0.2), dam(mau, 0.2)), 4);
        for (const i of [-0.62, -0.2, 0.22]) hop(g, x + i * T, y - T * 1.32, T * 0.38, T * 0.32, 3, mau, 3);
        hinh(
          g,
          [
            [x - T * 0.5, y - T * 1.3],
            [x, y - T * 1.95],
            [x + T * 0.5, y - T * 1.3],
          ],
          sang(mau, 0.3),
          4,
        );
        tron(g, x, y - T * 0.6, T * 0.25, "#fff3b0", 3);
        tron(g, x, y - T * 0.6, T * 0.13, mau, 2);
        if (BV.batTu(s, u)) {
          g.strokeStyle = "rgba(190,230,255,.75)";
          g.lineWidth = 4;
          g.beginPath();
          g.ellipse(x, y - T * 0.5, T * 1.35, T * 1.4, 0, 0, HET);
          g.stroke();
        }
        thanhMau(u, toi, x, y - T * 2.3, T * 1.1);
        return;
      }
      if (u.loai === "tru") {
        const to = u.con ? 0.75 : 1.35;
        if (!con) {
          tron(g, x, y, T * 0.55, "#4a4450", 3, T * 0.4);
          hat(u.x, u.y - 0.3, Math.random() < 0.08 ? 1 : 0, "#6b6470", 0.5, 0.2, 1.2);
          return;
        }
        if (!u.con) {
          tron(g, x, y + T * 0.1, T * 0.72, "#6f6878", 4, T * 0.56);
          tron(g, x, y - T * 0.14, T * 0.62, "#a49dad", 3, T * 0.48);
        }
        chong(
          g,
          hinhXe("tru" + u.phe, (c) => truPhao(c, mau)),
          x,
          y - (u.con ? 0 : T * 0.2),
          u.n,
          T * 1.5 * to,
          T * 0.22 * to,
          0,
        );
        thanhMau(u, toi, x, y - T * (u.con ? 0.8 : 1.2), T * (u.con ? 0.35 : 0.6));
        return;
      }
      const an_ = u.tt.an > s.t,
        trong = s.o[(u.y | 0) * W + (u.x | 0)] === "b";
      if (an_ || trong) g.globalAlpha = 0.55;
      g.strokeStyle = mau;
      g.lineWidth = u === toi ? 4 : 2.5;
      g.beginPath();
      g.ellipse(x, y + T * 0.06, u.r * T * 1.45, u.r * T * 1.2, 0, 0, HET);
      g.stroke();
      if (u.loai === "quai")
        chong(
          g,
          u.trum ? hinhXe("cua", (c) => cua(c, "#d8442f")) : hinhXe("bo", boSat),
          x,
          y,
          u.n,
          T * (u.trum ? 3.1 : 1.5),
          T * (u.trum ? 0.42 : 0.2),
          0,
        );
      else xe(g, D.XE[u.xe], u.son, x, y, u.h, u.n, T, u.giat);
      g.globalAlpha = 1;
      if (u.di > s.t - 0.1 || Math.hypot((u.x1 ?? u.x) - u.x, (u.y1 ?? u.y) - u.y) > 0.03) {
        if (Math.random() < 0.25) hat(u.x - C(u.h) * 0.5, u.y - S(u.h) * 0.5 + 0.15, 1, "#e9dcc4", 0.5, 0.13, 0.5);
      }
      if (u.kh > 0 && u.tt.kh > s.t) {
        g.fillStyle = "rgba(150,215,255,.25)";
        g.strokeStyle = "rgba(200,240,255,.9)";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y - T * 0.12, T * 0.85, 0, HET);
        g.fill();
        g.stroke();
      }
      if (u.tt.choang > s.t)
        for (let i = 0; i < 3; i++) {
          const a = t * 5 + (i * HET) / 3;
          tron(g, x + C(a) * T * 0.42, y - T * 0.75 + S(a) * T * 0.13, T * 0.09, "#ffe04a", 1.5);
        }
      if (u.tt.cham > s.t) {
        g.strokeStyle = "#a8e4ff";
        g.lineWidth = 3;
        g.setLineDash([5, 5]);
        g.beginPath();
        g.arc(x, y, T * 0.66, 0, HET);
        g.stroke();
        g.setLineDash([]);
      }
      if (u.tt.doc > s.t && Math.random() < 0.2) hat(u.x, u.y - 0.3, 1, "#b6ff5a", 0.8, 0.1, 0.6);
      if (u.buff > s.t && Math.random() < 0.35) hat(u.x, u.y - 0.2, 1, "#ff8a4a", 0.9, 0.12, 0.5);
      if (u.tt.moi > s.t) {
        g.strokeStyle = "rgba(255,255,255,.8)";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y, T * (0.7 + S(t * 10) * 0.05), 0, HET);
        g.stroke();
      }
      const cao = y - T * (u.trum ? 1.9 : 1.02);
      thanhMau(u, toi, x, cao, T * (u.trum ? 1.2 : 0.5));
      if (u.loai === "xe" || u.trum) {
        g.font = `600 ${Math.max(10, T * 0.23)}px "Be Vietnam Pro", system-ui, sans-serif`;
        g.textAlign = "center";
        g.lineWidth = 3;
        g.strokeStyle = "rgba(25,12,28,.85)";
        g.lineJoin = "round";
        g.strokeText(u.ten, x, cao - 5);
        g.fillStyle = u === toi ? "#fff2a8" : "#fff";
        g.fillText(u.ten, x, cao - 5);
      }
    }
    function veCo(c) {
      const x = X(c.x),
        y = Y(c.y) - (c.ai !== null ? T * 0.35 : 0),
        m = DOI[c.phe],
        l = S(t * 5) * T * 0.06;
      g.strokeStyle = NET;
      g.lineWidth = T * 0.1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - T * 1.35);
      g.stroke();
      g.strokeStyle = "#f2d9a0";
      g.lineWidth = T * 0.05;
      g.stroke();
      hinh(
        g,
        [
          [x, y - T * 1.35],
          [x + T * 0.7, y - T * 1.15 + l],
          [x + T * 0.55, y - T * 0.95],
          [x + T * 0.7, y - T * 0.75 + l],
          [x, y - T * 0.65],
        ],
        m,
      );
    }
    function veDan(b) {
      if (!trongMan(b.x, b.y, 1)) return;
      const x = X(b.x),
        y = Y(b.y) - T * 0.2,
        k = b.k.xe,
        to = (b.k.to ? 2 : 1) * (b.k.ky ? 1.25 : 1),
        mau = D.XE[k]?.mau2 || (b.phe ? "#ff8a6a" : "#8ac4ff"),
        vien = DOI[b.phe];
      g.save();
      g.translate(x, y);
      g.rotate(b.n);
      const q = g.createLinearGradient(-T * 0.9, 0, 0, 0);
      q.addColorStop(0, vien + "00");
      q.addColorStop(1, vien + "cc");
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(0, -T * 0.1 * to);
      g.lineTo(-T * 0.9, 0);
      g.lineTo(0, T * 0.1 * to);
      g.fill();
      if (k === "sao") {
        hop(g, -T * 0.22, -T * 0.08, T * 0.36, T * 0.16, 4, "#fff", 2);
        hinh(
          g,
          [
            [T * 0.14, -T * 0.08],
            [T * 0.3, 0],
            [T * 0.14, T * 0.08],
          ],
          "#e4574c",
          2,
        );
      } else if (k === "voi") tron(g, 0, 0, T * 0.19 * to, "#4a4450", 2.5);
      else if (k === "nhim" || k === "ong" || k === "cu")
        hinh(
          g,
          [
            [T * 0.24 * to, 0],
            [-T * 0.12, -T * 0.09 * to],
            [-T * 0.05, 0],
            [-T * 0.12, T * 0.09 * to],
          ],
          mau,
          2,
        );
      else if (k === "ngua" || k === "kiem") {
        g.beginPath();
        g.moveTo(T * 0.1, -T * 0.26 * to);
        g.quadraticCurveTo(T * 0.42, 0, T * 0.1, T * 0.26 * to);
        g.quadraticCurveTo(T * 0.18, 0, T * 0.1, -T * 0.26 * to);
        g.fillStyle = mau;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = vien;
        g.stroke();
      } else tron(g, 0, 0, T * 0.13 * to, mau, 2.5);
      g.restore();
    }
    function banNho(c, s, toi) {
      const a = c.getContext("2d"),
        k = c.width / W;
      a.fillStyle = "rgba(30,18,34,.82)";
      a.fillRect(0, 0, c.width, c.height);
      const M = { t: "#a9a5b8", g: "#c56a40", n: "#3f9fd0", b: "#5b9a45" };
      for (let i = 0; i < s.o.length; i++)
        if (M[s.o[i]]) {
          a.fillStyle = M[s.o[i]];
          a.fillRect((i % W) * k, ((i / W) | 0) * k, k, k);
        }
      if (s.rune) {
        a.fillStyle = D.RUNE[s.rune.k][1];
        a.beginPath();
        a.arc(s.rune.x * k, s.rune.y * k, k, 0, HET);
        a.fill();
      }
      for (const u of s.u) {
        if (!BV.song(u) || (toi && !BV.pheThay(s, toi.phe, u))) continue;
        a.fillStyle = u === toi ? "#fff" : DOI[u.phe];
        const r = (u.loai === "xe" ? 0.75 : u.loai === "quai" ? (u.trum ? 1.2 : 0.5) : 1.1) * k;
        if (u.loai === "xe" || u.loai === "quai") {
          a.beginPath();
          a.arc(u.x * k, u.y * k, r, 0, HET);
          a.fill();
        } else a.fillRect(u.x * k - r, u.y * k - r, r * 2, r * 2);
      }
      if (s.co)
        for (const o of s.co) {
          a.fillStyle = DOI[o.phe];
          a.fillRect(o.x * k - 1, o.y * k - k * 2, k * 1.6, k * 1.2);
        }
    }
    return {
      ve,
      suKien,
      banNho,
      xoa() {
        ht.length = vet.length = 0;
      },
      veO: (x, y) => [cam.x + (x - w / 2) / T, cam.y + (y - h / 2) / T],
      raMan: (x, y) => [X(x), Y(y)],
      cam,
    };
  }
  // Ảnh xe đứng yên cho các bảng chọn.
  const ANH = new Map();
  function anh(ma, son = 0, co = 160) {
    const k = ma + son + co;
    if (!ANH.has(k)) {
      const c = document.createElement("canvas");
      c.width = c.height = co;
      xe(c.getContext("2d"), D.XE[ma], son, co * 0.47, co * 0.58, 0.45, 0.45, co * 0.58);
      ANH.set(k, c.toDataURL("image/webp", 0.92));
    }
    return ANH.get(k);
  }
  return { tao, anh, xe };
})();
