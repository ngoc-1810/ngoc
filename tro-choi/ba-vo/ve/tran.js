// Bá Vô: vẽ cả trận: sân, xe, đạn, nổ, bản đồ nhỏ. Hình từng thứ ở xe.js và san.js cạnh tệp này.
window.BVVe = (() => {
  const D = BVD,
    { W, H } = D,
    { HET, DOI, NET, pha, dam, sang, hop, hinh, tron, bong } = BVNet,
    { xe, xac, anh, hinhXe, chong, cua, ret, boSat, boNo, boPhao, truPhao } = BVXe,
    { DAN, ROI, NO, CHIEU } = BVChieu,
    cua_ = (bang, xe) => (Object.hasOwn(bang, xe) ? bang[xe] : null), // tên xe có thể đến từ mạng
    C = Math.cos,
    S = Math.sin;
  const nhuomKhoi = (mau) => {
    const [c, g] = BVThat.giay(128);
    g.drawImage(BVThat.kho.khoi, 0, 0, 128, 128);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = mau;
    g.fillRect(0, 0, 128, 128);
    return c;
  };
  function tao(cv) {
    const g = cv.getContext("2d");
    let khoiDen = null,
      khoiLua = null,
      san = null,
      dat = "",
      w = 0,
      h = 0,
      dpr = 1,
      T = 48,
      lac = 0,
      t = 0;
    const cam = { x: W / 2, y: H / 2, rung: 1 }, // rung: 0 là tắt rung màn
      ht = [],
      vet = [], // vết cháy, mảnh gạch vụn trên đất
      xich = [], // vệt bánh xích
      xacXe = [], // xác xe vừa gục, cháy rồi mờ dần
      cuXich = new Map();
    function co() {
      dpr = MucHinh.net();
      w = innerWidth;
      h = innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      T = w > h ? Math.max(w / 21, h / 11.5) : Math.max(w / 10, h / 20.5);
    }
    addEventListener("resize", co);
    co();
    const X = (x) => (x - cam.x) * T + w / 2,
      Y = (y) => (y - cam.y) * T + h / 2,
      trongMan = (x, y, r = 2) => X(x) > -r * T && X(x) < w + r * T && Y(y) > -r * T && Y(y) < h + r * T;
    const hat = (x, y, n, mau, v = 4, to = 0.12, lau = 0.5) => {
      n = Math.ceil(n * MucHinh.hat);
      for (let i = 0; i < n && ht.length < 420 * MucHinh.hat; i++) {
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
    // cụm khói đen bốc lên sau vụ nổ
    const khoi = (x, y, r) => {
      if (ht.length < 420 * MucHinh.hat)
        ht.push({
          k: "k",
          x: x + (Math.random() - 0.5) * r,
          y: y + (Math.random() - 0.5) * r,
          r: 0.3 + Math.random() * 0.3,
          t: 0.7 + Math.random() * 0.6,
          t0: 1.3,
        });
    };
    function suKien(ds, s, toi) {
      // đổi sự kiện của luật thành hiệu ứng, trả về tiếng cần phát: tên → cao độ
      const tieng = new Map(),
        keu = (ten, toc = 1) => tieng.set(ten, toc);
      for (const e of ds) {
        const [k, x, y, a, b, c] = e,
          xeNo = k === "no" ? cua_(NO, c) : null;
        if (k === "bao") continue;
        const gan = trongMan(x, y, 1);
        if (k === "so") {
          const cua = b === toi?.id,
            trungAi = s.u.find((v) => v.id === b),
            tuAi = c === null || c === undefined ? null : s.u.find((v) => v.id === c);
          if (trungAi) trungAi.chop = 1;
          // vạch đỏ chỉ hướng kẻ vừa bắn mình
          if (cua && tuAi && !ht.some((p) => p.k === "m" && p.tu === c && p.t > 0.6))
            ht.push({ k: "m", x, y, u: toi, tu: c, n: Math.atan2(tuAi.y - y, tuAi.x - x), t: 0.9, t0: 0.9 });
          if (c === toi?.id && toi && !cua) keu("bay2", 1.5);
          if (gan)
            ht.push({
              k: "s",
              x: x + (Math.random() - 0.5) * 0.5,
              y: y - 0.5,
              chu: a,
              mau: cua ? "#ff8b7a" : c === toi?.id || !toi ? "#fff2a8" : "#e9e4ee",
              t: 0.8,
              t0: 0.8,
              to: a >= 200 ? 1.35 : 1,
            });
          if (cua) {
            lac = Math.max(lac, Math.min(0.2, a / 1500));
            keu("trung");
          }
        } else if (k === "hoi") ht.push({ k: "s", x, y: y - 0.6, chu: "+" + a, mau: "#9dff9a", t: 0.9, t0: 0.9, to: 1 });
        else if (k === "cham") hat(x, y, 5, ["#ffd86b", "#fff"], 4, 0.07, 0.25);
        else if (k === "gach") {
          hat(x, y, 14, san?.vun || "#c96f45", 4, 0.15, 0.55);
          vet.push([x, y, 0, Math.random() * 6]);
          if (gan) keu("dat");
        } else if (k === "ban") {
          const u = s.u.find((v) => v.id === a);
          if (u) {
            const m = [x + C(u.n) * 0.85, y + S(u.n) * 0.85];
            ht.push({ k: "l", x: m[0], y: m[1] - 0.2, r: b ? 0.34 : 0.2, t: 0.08, t0: 0.08 });
            u.giat = 1;
          }
          // xe súng to kêu trầm, súng nhỏ kêu cao
          if (gan) keu(b ? "ban" : "bay2", u?.xe ? Math.max(0.62, Math.min(1.5, 1.55 - D.XE[u.xe].cong / 160)) : 0.8);
        } else if (k === "no") {
          const M = {
            lua: ["#ffcf4a", "#ff7a2f", "#fff3b0", "#7a4a3a"],
            bang: ["#dff6ff", "#8fd8ff", "#fff"],
            doc: ["#c8ff5a", "#7fc92f", "#8a49b8"],
          }[b];
          ht.push({ k: "v", x, y, r: a, mau: xeNo?.mau[0] || M[0], t: 0.4, t0: 0.4 });
          ht.push({ k: "l", x, y, r: a * 0.75, t: 0.14, t0: 0.14 });
          hat(x, y, 10 + a * 8, xeNo?.mau || M, a * 3.4, 0.2, 0.6);
          if (xeNo) ht.push({ k: "c", x, y, r: a, f: xeNo, t: 0.6, t0: 0.6 });
          if (b === "lua" && !xeNo?.lanh) {
            vet.push([x, y, a * 0.45]);
            for (let i = 0; i < 2 + a * 2; i++) khoi(x, y, a * 0.6);
          }
          while (vet.length > 60) vet.shift();
          if (gan) {
            keu(b === "bang" ? "bang" : c === "thung" ? "noTo" : "no", c === "thung" ? 1.2 : 1);
            lac = Math.max(lac, 0.1 + a * (c === "thung" ? 0.06 : 0.03));
          }
        } else if (k === "guc") {
          hat(x, y, 30, ["#ffcf4a", "#ff7a2f", "#5a4a55", "#fff"], 6, 0.2, 0.8);
          ht.push({ k: "v", x, y, r: 1.6, mau: "#ffd36b", t: 0.5, t0: 0.5 });
          vet.push([x, y, c || 0.42]);
          for (let i = 0; i < 5; i++) khoi(x, y, 0.5);
          const chet = s.u.find((v) => v.id === a);
          if (chet?.xe) {
            xacXe.push({ xe: chet.xe, son: chet.son, x, y, h: chet.h, n: chet.n, t: 6 });
            if (xacXe.length > 8) xacXe.shift();
          }
          if (gan) {
            keu("noTo");
            lac = 0.25;
          }
        } else if (k === "vong") {
          ht.push({ k: "v", x, y, r: a, mau: "#8dffb0", t: 0.6, t0: 0.6 });
          if (gan) keu("hoi");
        } else if (k === "xoay") {
          ht.push({ k: "v", x, y, r: a, mau: "#8fc8ff", t: 0.5, t0: 0.5, vao: 1 });
        } else if (k === "trong") {
          for (const r of [1.4, 2.4]) ht.push({ k: "v", x, y, r, mau: "#ffd36b", t: 0.5, t0: 0.5 });
          if (gan) keu("no");
        } else if (k === "keo") ht.push({ k: "d", x, y, x1: a, y1: b, dien: c, t: 0.25, t0: 0.25 });
        else if (k === "ve") {
          ht.push({ k: "v", x, y, r: 1.2, mau: "#bfe4ff", t: 0.5, t0: 0.5 });
        } else if (k === "rune") {
          hat(x, y, 16, D.RUNE[a][1], 4, 0.14, 0.6);
          ht.push({ k: "s", x, y: y - 1.1, chu: D.RUNE[a][0], mau: D.RUNE[a][1], t: 1.2, t0: 1.2, to: 1.1 });
          if (b === toi?.id) keu("len");
        } else if (k === "khien" || k === "bat") ht.push({ k: "v", x, y, r: 0.8, mau: "#9fd8ff", t: 0.2, t0: 0.2 });
        else if (k === "ky") {
          if (gan) keu(b === 2 ? "manh" : "nem");
          const u = b === 2 && s.u.find((v) => v.id === a);
          if (!u || (toi && !BV.pheThay(s, toi.phe, u))) continue;
          const X_ = D.XE[u.xe],
            f = cua_(CHIEU, u.xe);
          ht.push({ k: "s", x, y: y - 1.5, chu: X_.ky[2].ten, mau: u.phe === toi?.phe ? "#bfe0ff" : "#ffb3a8", t: 1.3, t0: 1.3, to: 1.15 });
          for (const r of [1, 1.7]) ht.push({ k: "v", x, y, r, mau: X_.mau2, t: 0.45, t0: 0.45 });
          if (f) ht.push({ k: "c", x, y, n: u.n, u, f, t: f.lau, t0: f.lau });
        }
      }
      return tieng;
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
    // Thời tiết từng sân. Không nhớ hạt nào: chỗ của hạt i tính thẳng từ giờ và chỗ máy quay, nên hạt trôi theo sân.
    const TROI = {
      lang: { m: ["#8fae4a", "#c9a23c"], vx: 0.9, vy: 0.55, r: 0.085, la: 1 },
      cang: { m: ["#ffffff"], vx: 1.6, vy: 0.1, r: 0.03, mo: 0.45 },
      tuyet: { m: ["#ffffff"], vx: 0.5, vy: 1.5, r: 0.06, mo: 0.9, n: 2 },
      phe: { m: ["#e8dcc0", "#c9b795"], vx: 1.3, vy: 0.25, r: 0.035, mo: 0.5 },
      ruong: { m: ["#fff3b0", "#ffffff"], vx: 0.6, vy: -0.25, r: 0.04, mo: 0.75 },
      gom: { m: ["#ffb050", "#ff7a3a"], vx: 0.35, vy: -0.9, r: 0.04, mo: 0.8, sang: 1 },
      dem: { m: ["#f4ff8a", "#ffd86b"], vx: 0.25, vy: -0.2, r: 0.05, mo: 0.9, sang: 1, nhay: 1 },
      kho: { m: ["#c9ced8", "#ffb050"], vx: 0.8, vy: -0.3, r: 0.035, mo: 0.55 },
      sen: { m: ["#ffb3cc", "#ffe0ec"], vx: 0.6, vy: 0.45, r: 0.085, la: 1 },
    };
    const so1 = (i) => {
        const v = S(i * 91.7 + 13.3) * 43758.5453;
        return v - Math.floor(v);
      },
      vongLai = (v, m) => ((v % m) + m) % m;
    function thoiTiet(ma) {
      const Q = TROI[ma];
      if (!Q) return;
      const n = Math.min(90, Math.ceil(22 * MucHinh.hat * (Q.n || 1))),
        dw = w / T + 2,
        dh = h / T + 2;
      for (let i = 0; i < n; i++) {
        const q = 0.6 + so1(i + 50) * 0.8,
          x = (vongLai(so1(i) * dw + t * Q.vx * q - cam.x + S(t * 0.9 + i) * 0.3, dw) - 1) * T,
          y = (vongLai(so1(i + 200) * dh + t * Q.vy * q - cam.y, dh) - 1) * T,
          r = Q.r * T * q;
        g.globalAlpha = (Q.mo || 0.85) * (Q.nhay ? 0.5 + 0.5 * S(t * 2.4 + i * 1.7) : 1);
        g.fillStyle = Q.m[i % Q.m.length];
        g.beginPath();
        if (Q.la) g.ellipse(x, y, r, r * (0.25 + 0.3 * Math.abs(S(t * 2 + i))), t * q + i, 0, HET);
        else g.arc(x, y, r, 0, HET);
        g.fill();
        if (Q.sang) {
          g.globalAlpha *= 0.22;
          g.beginPath();
          g.arc(x, y, r * 3.4, 0, HET);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    }
    // bóng mây trôi ngang sân, từ mức Trung trở lên
    let may = null; // ảnh một cụm bóng, vẽ sẵn một lần rồi phóng to
    function bongMay() {
      if (MucHinh.muc === "thap") return;
      if (!may) {
        const [c, a] = BVThat.giay(64),
          q = a.createRadialGradient(32, 32, 0, 32, 32, 32);
        q.addColorStop(0, "rgba(20,16,40,.2)");
        q.addColorStop(0.6, "rgba(20,16,40,.13)");
        q.addColorStop(1, "rgba(20,16,40,0)");
        a.fillStyle = q;
        a.fillRect(0, 0, 64, 64);
        may = c;
      }
      for (let i = 0; i < 2; i++) {
        const x = X(vongLai(i * 17 + t * 0.5, W + 16) - 8),
          y = Y(5 + i * 9 + S(t * 0.05 + i) * 2),
          r = T * (4 + i);
        if (x < -r || x > w + r || y < -r || y > h + r) continue;
        g.drawImage(may, x - r, y - r, r * 2, r * 2);
      }
    }
    // Sinh Tử: khói độc phủ mọi chỗ ngoài vòng
    function veBo(b) {
      if (b.r > 19.5) return;
      const x = X(b.x),
        y = Y(b.y),
        r = Math.max(0, b.r * T);
      g.fillStyle = "rgba(92,28,120,.36)";
      g.beginPath();
      g.rect(-60, -60, w + 120, h + 120);
      g.arc(x, y, r, 0, HET, true);
      g.fill();
      if (r < 1) return;
      const n = Math.ceil(b.r * 5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * HET + t * 0.06,
          px = x + C(a) * (r + T * 0.35),
          py = y + S(a) * (r + T * 0.35);
        if (px < -T || px > w + T || py < -T || py > h + T) continue;
        g.fillStyle = i & 1 ? "rgba(150,70,190,.3)" : "rgba(80,30,110,.34)";
        g.beginPath();
        g.arc(px, py, T * (0.5 + 0.16 * S(t * 1.7 + i * 2)), 0, HET);
        g.fill();
      }
      g.strokeStyle = `rgba(255,150,255,${0.75 + 0.2 * S(t * 4)})`;
      g.lineWidth = T * 0.07;
      g.beginPath();
      g.arc(x, y, r, 0, HET);
      g.stroke();
    }
    const veThung = (x, y, i) => {
      const a = X(x + 0.5),
        b = Y(y + 0.5);
      g.fillStyle = "rgba(26,15,28,.32)";
      g.beginPath();
      g.ellipse(a + T * 0.14, b + T * 0.24, T * 0.46, T * 0.27, 0, 0, HET);
      g.fill();
      hop(g, a - T * 0.35, b - T * 0.42, T * 0.7, T * 0.78, T * 0.12, bong(g, a - T * 0.35, b, a + T * 0.35, b, "#ff7a55", "#a3261c"), 3);
      for (const d of [-0.14, 0.14]) {
        g.fillStyle = "rgba(60,10,14,.55)";
        g.fillRect(a - T * 0.34, b + d * T, T * 0.68, T * 0.045);
      }
      tron(g, a, b - T * 0.42, T * 0.35, "#e2563c", 3, T * 0.17);
      tron(g, a + T * 0.12, b - T * 0.44, T * 0.06, "#3a1218", 0, T * 0.035);
      // dấu lửa vàng nhấp nháy để ai cũng biết là đừng đứng gần
      const q = 1 + 0.08 * S(t * 4 + i);
      hinh(
        g,
        [
          [a, b - T * 0.17 * q],
          [a + T * 0.15 * q, b + T * 0.13],
          [a - T * 0.15 * q, b + T * 0.13],
        ],
        "#ffd84a",
        2,
      );
      g.fillStyle = "#3a1218";
      g.fillRect(a - T * 0.02, b - T * 0.05, T * 0.04, T * 0.09);
      g.fillRect(a - T * 0.02, b + T * 0.065, T * 0.04, T * 0.035);
    };
    // Mũi tên ở mép màn chỉ tới mục tiêu nằm ngoài tầm nhìn
    function veChi(s, toi) {
      const ds = [];
      if (s.co) {
        const minh = s.co[toi.phe],
          dich = s.co[1 - toi.phe];
        if (dich.ai === toi.id) ds.push([BV.NHA(toi.phe), "#72e05a"]);
        else ds.push([dich, DOI[dich.phe]]);
        const n = BV.NHA(toi.phe);
        if (minh.ai !== null || minh.x !== n.x) ds.push([minh, DOI[toi.phe]]);
      }
      if (s.trong) ds.push([s.trong, "#ffd24a"]);
      if (s.bo && s.bo.r < 19 && Math.hypot(toi.x - s.bo.x, toi.y - s.bo.y) > s.bo.r) ds.push([s.bo, "#ff9aff"]);
      for (const u of s.u) {
        if (u.phe !== toi.phe && BV.song(u) && (u.trum || (u.loai === "nha" && !BV.batTu(s, u)))) ds.push([u, DOI[u.phe]]);
        if (u.loai === "nha" && u.phe === toi.phe && u.chop > 0) ds.push([u, "#ff5a4d"]);
      }
      if (s.rune) ds.push([s.rune, D.RUNE[s.rune.k][1]]);
      for (const [o, mau] of ds) {
        const x = X(o.x),
          y = Y(o.y);
        if (x > 0 && x < w && y > 0 && y < h) continue;
        const a = Math.atan2(y - h / 2, x - w / 2),
          k = Math.min((w / 2 - 34) / Math.abs(C(a) || 1e-6), (h / 2 - 34) / Math.abs(S(a) || 1e-6));
        g.save();
        g.translate(w / 2 + C(a) * k, h / 2 + S(a) * k);
        g.rotate(a);
        g.globalAlpha = 0.75 + 0.25 * S(t * 5);
        hinh(
          g,
          [
            [15, 0],
            [-9, -11],
            [-3, 0],
            [-9, 11],
          ],
          mau,
          3,
        );
        g.restore();
      }
      g.globalAlpha = 1;
    }
    // Hồng tâm thay con trỏ chuột: quá tầm bắn thì hoá xám
    function veTam(toi, [x, y]) {
      const [ox, oy] = [cam.x + (x - w / 2) / T, cam.y + (y - h / 2) / T],
        trong = Math.hypot(ox - toi.x, oy - toi.y) <= toi.tam + 0.3,
        r = 11 + 5 * (toi.giat || 0);
      for (const [day, m] of [
        [5, "rgba(25,12,28,.75)"],
        [2.4, trong ? "#ffe27a" : "#b9b3c0"],
      ]) {
        g.strokeStyle = m;
        g.lineWidth = day;
        g.lineCap = "round";
        g.beginPath();
        g.arc(x, y, r, 0, HET);
        for (let i = 0; i < 4; i++) {
          const a = (i * HET) / 4;
          g.moveTo(x + C(a) * (r - 4), y + S(a) * (r - 4));
          g.lineTo(x + C(a) * (r + 6), y + S(a) * (r + 6));
        }
        g.stroke();
      }
      tron(g, x, y, 1.8, "#fff", 0);
    }
    // toi: xe của mình (null là xem). theo: xe đang xem nhờ lúc mình gục. tam: chỗ con trỏ chuột. ngam: { n, xa, k } đang kéo ngắm kỹ năng nào
    function ve(s, toi, dt, { ngam = null, lechX = 0, theo = null, tam = null } = {}) {
      t += dt;
      const khoaSan = s.map + MucHinh.muc + BVThat.co;
      if (BVThat.bat()) BVThat.nap();
      if (dat !== khoaSan) {
        BVXe.xoaKho();
        if (BVThat.co) [khoiDen, khoiLua] = ["#4a433e", "#ff8a30"].map(nhuomKhoi);
        san = BVSan.tao(s.map);
        dat = khoaSan;
        vet.length = xich.length = xacXe.length = 0;
      }
      const B = D.BAN_DO[s.map],
        dx = w / 2 / T,
        dy = h / 2 / T,
        kep = (v, d, m) => (d * 2 > m + 3 ? m / 2 : Math.max(d - 1.5, Math.min(m - d + 1.5, v)));
      const goc = theo || toi,
        muc = theo
          ? [theo.x, theo.y]
          : toi
            ? [toi.x + C(toi.n) * 1.1, toi.y + S(toi.n) * 1.1]
            : [W / 2 + C(t * 0.12) * 6, H / 2 + S(t * 0.17) * 3],
        m = 1 - Math.exp(-dt * 6);
      cam.x += (kep(muc[0], dx, W) - cam.x) * m;
      cam.y += (kep(muc[1], dy, H) - cam.y) * m;
      if (goc && Math.hypot(cam.x - goc.x, cam.y - goc.y) > 26) Object.assign(cam, { x: goc.x, y: goc.y });
      lac *= Math.exp(-dt * 7);
      const rx = (Math.random() - 0.5) * lac * T * cam.rung,
        ry = (Math.random() - 0.5) * lac * T * cam.rung;
      g.setTransform(dpr, 0, 0, dpr, rx * dpr + lechX * dpr, ry * dpr);
      g.fillStyle = dam(B.co, 0.55);
      g.fillRect(-60, -60, w + 120, h + 120);
      g.drawImage(san.nen, X(-BVSan.LE), Y(-BVSan.LE), (W + BVSan.LE * 2) * T, (H + BVSan.LE * 2) * T);
      // vệt bánh xích, cũ dần thì mờ dần
      while (xich.length && (xich[0][3] < t - 5 || xich.length > 320)) xich.shift();
      for (const [x, y, n, luc] of xich) {
        if (!trongMan(x, y, 1)) continue;
        g.setTransform(dpr * C(n), dpr * S(n), -dpr * S(n), dpr * C(n), (X(x) + rx) * dpr, (Y(y) + ry) * dpr);
        g.fillStyle = `rgba(40,25,25,${0.2 * (1 - (t - luc) / 5)})`;
        for (const d of [-0.36, 0.22]) g.fillRect(-T * 0.1, d * T, T * 0.09, T * 0.14);
      }
      g.setTransform(dpr, 0, 0, dpr, (rx + lechX) * dpr, ry * dpr);
      for (const [x, y, r, q] of vet) {
        if (q !== undefined) {
          // gạch vụn
          for (let i = 0; i < 6; i++) {
            const a = q + i * 2.4,
              d = 0.12 + ((i * 7) % 5) * 0.07;
            g.fillStyle = san.vun[i % 3];
            g.fillRect(X(x + C(a) * d), Y(y + S(a) * d), T * 0.13, T * 0.09);
          }
          continue;
        }
        g.fillStyle = "rgba(35,20,25,.15)";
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
            san.nuoc(g, X(x), Y(y), T, x, y, s.o, t);
            san.la(g, X(x), Y(y), T, x, y, t);
          } else if (s.o[y * W + x] === "s") san.bun(g, X(x), Y(y), T, x, y, s.o, t);
      if (s.trong) veDuongTrong(s);
      for (const v of s.vung) {
        if (v.ban) continue;
        const a = X(v.x),
          b = Y(v.y),
          k = Math.max(0, 1 - (v.t - s.t) / v.tre),
          mau = v.phe === toi?.phe ? "90,190,255" : "255,70,60";
        if (v.no) {
          if (v.to === 2) {
            // màn mực: cuộn khói tím than, mép viền màu đội
            for (let i = 0; i < 12; i++) {
              const c = i * 2.4 + t * 0.3 * (i & 1 ? 1 : -1),
                d = v.r * 0.74 * Math.sqrt((i + 0.5) / 12);
              g.fillStyle = i % 3 ? "rgba(43,32,80,.34)" : "rgba(106,79,168,.3)";
              g.beginPath();
              g.arc(a + C(c) * d * T, b + S(c) * d * T, T * v.r * (0.36 + 0.05 * S(t * 1.6 + i)), 0, HET);
              g.fill();
            }
            g.strokeStyle = `rgba(${mau},.75)`;
            g.lineWidth = 3;
            g.setLineDash([9, 8]);
            g.beginPath();
            g.arc(a, b, v.r * T, 0, HET);
            g.stroke();
            g.setLineDash([]);
            continue;
          }
          if (v.to === 3) {
            // xoáy: sáu cánh xoắn quay vào tâm
            const q = g.createRadialGradient(a, b, 0, a, b, v.r * T);
            q.addColorStop(0, "rgba(16,24,70,.8)");
            q.addColorStop(0.6, "rgba(40,90,170,.42)");
            q.addColorStop(1, "rgba(90,170,230,.12)");
            g.fillStyle = q;
            g.beginPath();
            g.arc(a, b, v.r * T, 0, HET);
            g.fill();
            g.lineCap = "round";
            for (let i = 0; i < 6; i++) {
              g.strokeStyle = i & 1 ? "rgba(190,230,255,.75)" : `rgba(${mau},.7)`;
              g.lineWidth = T * 0.07;
              g.beginPath();
              for (let j = 0; j <= 9; j++) {
                const k2 = j / 9,
                  c = (i * HET) / 6 - t * 4 + k2 * 2.6;
                g[j ? "lineTo" : "moveTo"](a + C(c) * v.r * T * k2, b + S(c) * v.r * T * k2);
              }
              g.stroke();
            }
            continue;
          }
          if (v.to === 4) {
            // lửa cháy trên đất: mấy ngọn liếm lên, cao thấp không đều
            tron(g, a, b, v.r * T, "rgba(255,110,40,.28)", 0, v.r * T * 0.8);
            for (let i = 0; i < 5; i++) {
              const c = i * 2.4 + v.id,
                x = a + C(c) * v.r * T * 0.5,
                y = b + S(c) * v.r * T * 0.4,
                cao = T * (0.45 + 0.2 * S(t * 11 + i * 2));
              for (const [m, q] of [
                ["#ff6a2f", 1],
                ["#ffd84a", 0.55],
              ])
                hinh(
                  g,
                  [
                    [x - T * 0.17 * q, y],
                    [x + T * 0.06 * S(t * 9 + i), y - cao * q],
                    [x + T * 0.17 * q, y],
                  ],
                  m,
                  0,
                );
            }
            continue;
          }
          if (v.to === 5) {
            // nhiễm điện: nền xanh, tia ngoằn ngoèo nhảy chỗ liên tục
            tron(g, a, b, v.r * T, "rgba(70,110,230,.3)", 0);
            g.lineWidth = T * 0.05;
            for (let i = 0; i < 7; i++) {
              const n = i * 7 + Math.floor(t * 9),
                c = so1(n) * HET;
              g.strokeStyle = i & 1 ? "#ffe45c" : "#e6f0ff";
              g.beginPath();
              for (let j = 0; j < 5; j++) {
                const c2 = c + (so1(n + j * 31) - 0.5) * 0.9,
                  d = (v.r * T * (j + 0.5)) / 5;
                g[j ? "lineTo" : "moveTo"](a + C(c2) * d, b + S(c2) * d);
              }
              g.stroke();
            }
            g.strokeStyle = `rgba(${mau},.75)`;
            g.lineWidth = 3;
            g.beginPath();
            g.arc(a, b, v.r * T, 0, HET);
            g.stroke();
            continue;
          }
          if (v.to) {
            // lưới tơ
            g.strokeStyle = "rgba(240,246,255,.8)";
            g.lineWidth = 1.6;
            g.beginPath();
            for (let i = 0; i < 8; i++) {
              const c = (i * HET) / 8;
              g.moveTo(a, b);
              g.lineTo(a + C(c) * v.r * T, b + S(c) * v.r * T);
            }
            for (const q of [0.35, 0.68, 1])
              for (let i = 0; i <= 8; i++)
                g[i ? "lineTo" : "moveTo"](a + C((i * HET) / 8) * v.r * T * q, b + S((i * HET) / 8) * v.r * T * q);
            g.stroke();
            continue;
          }
          g.fillStyle = "rgba(130,220,60,.35)";
          g.beginPath();
          g.arc(a, b, v.r * T, 0, HET);
          g.fill();
          for (let i = 0; i < 9; i++) {
            // bọt sủi: phồng lên rồi vỡ
            const q = (t * 0.8 + i * 0.37) % 1,
              c = i * 2.4 + Math.floor(t * 0.8 + i * 0.37),
              d = v.r * 0.85 * Math.sqrt((i + 0.5) / 9);
            g.globalAlpha = 1 - q * 0.6;
            tron(g, a + C(c) * d * T, b + S(c) * d * T, (0.08 + q * 0.2) * T, "#b6ff5a", 2);
          }
          g.globalAlpha = 1;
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
        const roi = cua_(ROI, v.xe);
        g.save();
        g.translate(a, b - (1 - k) * T * 6);
        if (roi) {
          g.scale(T, T);
          roi(g, t);
        } else tron(g, 0, 0, T * 0.2, "#3b3540", 2);
        g.restore();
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
        const K = ngam.k ? BV.kyCua(toi, ngam.k - 1) : null,
          tam = K ? K.xa || K.tam || 0 : toi.tam,
          a = X(toi.x),
          b = Y(toi.y);
        if (tam) {
          g.save();
          g.translate(a, b);
          g.rotate(ngam.n);
          if (K?.kieu === "vung" || K?.kieu === "nhay") {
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
          if (k === "t" || k === "g") ds.push([y + 0.75, () => san.khoi(g, X(x), Y(y), T, k, x, y, s.hpg?.[y * W + x])]);
          else if (k === "p") ds.push([y + 0.8, () => veThung(x, y, x * 3 + y)]);
          else if (k === "b") {
            const gan = toi && s.o[(toi.y | 0) * W + (toi.x | 0)] === "b" && Math.hypot(toi.x - x - 0.5, toi.y - y - 0.5) < 2.2;
            ds.push([y + 1.05, () => san.bui(g, X(x), Y(y), T, x, y, gan ? 0.45 : 1, t)]);
          }
        }
      for (const u of s.u) {
        u.giat = Math.max(0, (u.giat || 0) - dt * 7);
        u.chop = Math.max(0, (u.chop || 0) - dt * 7);
        if (!BV.song(u) && u.loai !== "tru" && u.loai !== "nha") continue;
        if (!trongMan(u.x, u.y, 3) || (toi && !BV.pheThay(s, toi.phe, u))) continue;
        ds.push([u.y + (u.loai === "nha" ? 0.9 : 0.35), () => veU(s, u, toi, dt)]);
      }
      for (let i = xacXe.length - 1; i >= 0; i--) {
        const p = xacXe[i];
        if ((p.t -= dt) <= 0) {
          xacXe.splice(i, 1);
          continue;
        }
        if (!trongMan(p.x, p.y, 2) || !D.XE[p.xe]) continue;
        ds.push([
          p.y + 0.1,
          () => {
            g.globalAlpha = Math.min(1, p.t / 1.5) * 0.9;
            xac(g, D.XE[p.xe], p.son, X(p.x), Y(p.y), p.h, p.n, T);
            g.globalAlpha = 1;
          },
        ]);
        if (dt && Math.random() < 0.12) khoi(p.x, p.y - 0.2, 0.4);
        if (dt && p.t > 3 && Math.random() < 0.25) hat(p.x, p.y - 0.2, 1, ["#ffcf4a", "#ff7a2f"], 0.7, 0.12, 0.6);
      }
      if (s.co) for (const c of s.co) ds.push([c.y + 0.4, () => veCo(c)]);
      if (s.trong) ds.push([s.trong.y + 0.6, () => veTrong(s.trong)]);
      if (s.map === "dem")
        for (const u of s.u) {
          // đèn pha
          if (u.loai !== "xe" || !BV.song(u) || !trongMan(u.x, u.y, 3) || (toi && !BV.pheThay(s, toi.phe, u))) continue;
          const a = X(u.x),
            b = Y(u.y),
            q = g.createRadialGradient(a, b, T * 0.4, a, b, T * 3.4);
          q.addColorStop(0, "rgba(255,236,170,.34)");
          q.addColorStop(1, "rgba(255,236,170,0)");
          g.fillStyle = q;
          g.beginPath();
          g.moveTo(a, b);
          g.arc(a, b, T * 3.4, u.h - 0.42, u.h + 0.42);
          g.fill();
        }
      ds.sort((a, b) => a[0] - b[0]);
      for (const [, f] of ds) f();
      for (const b of s.dan) veDan(b);
      bongMay();
      for (let i = ht.length - 1; i >= 0; i--) {
        const p = ht[i];
        p.t -= dt;
        if (p.t <= 0 || (p.f?.theo && !BV.song(p.u))) {
          ht.splice(i, 1);
          continue;
        }
        const k = p.t / p.t0,
          a = X(p.x),
          b = Y(p.y);
        if (p.k === "k") {
          if (BVThat.co) {
            const r = p.r * T * (2.5 - k) * 1.25;
            g.save();
            g.translate(a, b - (1 - k) * T * 0.9);
            g.rotate(p.r * 40 + (1 - k) * 0.6);
            g.globalAlpha = Math.min(1, k * 1.6) * 0.55;
            g.drawImage(khoiDen, -r, -r, r * 2, r * 2);
            if (k > 0.72) {
              g.globalCompositeOperation = "lighter";
              g.globalAlpha = (k - 0.72) * 3.2;
              g.drawImage(khoiLua, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
            }
            g.restore();
            g.globalAlpha = 1;
            continue;
          }
          g.globalAlpha = Math.min(1, k * 1.6) * 0.42;
          g.fillStyle = k > 0.6 ? "#5a4038" : "#3a333c";
          g.beginPath();
          g.arc(a, b - (1 - k) * T * 0.9, p.r * T * (1.7 - k), 0, HET);
          g.fill();
        } else if (p.k === "h") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 1 - dt * 3;
          p.vy *= 1 - dt * 3;
          g.globalAlpha = Math.min(1, k * 2);
          if (BVThat.co) {
            // tàn lửa, tia: vệt sáng kéo theo hướng bay thay cho chấm tròn
            const v = Math.hypot(p.vx, p.vy) || 1,
              d = Math.min(p.r * 2.4, v * 0.07) * T;
            g.strokeStyle = p.mau;
            g.lineCap = "round";
            for (const [r, mo] of [
              [1.5, 0.28],
              [0.6, 1],
            ]) {
              g.globalAlpha = Math.min(1, k * 2) * mo;
              g.lineWidth = Math.max(1, p.r * T * r * (0.4 + k * 0.6));
              g.beginPath();
              g.moveTo(a, b);
              g.lineTo(a - (p.vx / v) * d, b - (p.vy / v) * d);
              g.stroke();
            }
            g.globalAlpha = 1;
            continue;
          }
          g.fillStyle = p.mau;
          g.beginPath();
          g.arc(a, b, p.r * T * (0.4 + k * 0.6), 0, HET);
          g.fill();
        } else if (p.k === "v") {
          g.globalAlpha = k;
          g.strokeStyle = p.mau;
          g.lineWidth = T * 0.16 * k + 1;
          g.beginPath();
          g.arc(a, b, p.r * T * (p.vao ? k : 1 - k * k * 0.7), 0, HET);
          g.stroke();
        } else if (p.k === "m") {
          g.globalAlpha = k;
          g.strokeStyle = "#ff3b30";
          g.lineWidth = T * 0.13;
          g.lineCap = "round";
          g.beginPath();
          g.arc(X(p.u.x), Y(p.u.y), T * 1.35, p.n - 0.36, p.n + 0.36);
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
        } else if (p.k === "c") {
          const o = p.f.theo ? p.u : p;
          g.save();
          g.translate(X(o.x), Y(o.y));
          g.scale(T, T);
          if (p.f.xoay) g.rotate(p.n);
          if (p.r) g.globalAlpha = Math.min(1, k * 2.2);
          p.f.ve(g, 1 - k, p.r ?? t, t);
          g.restore();
        } else if (p.k === "d") {
          g.globalAlpha = k;
          g.strokeStyle = p.dien ? "#ffe45c" : "#7bb32e";
          g.lineWidth = T * 0.12;
          g.beginPath();
          g.moveTo(a, b);
          if (p.dien)
            for (const q of [0.25, 0.5, 0.75])
              g.lineTo(a + (X(p.x1) - a) * q + (Math.random() - 0.5) * T * 0.5, b + (Y(p.y1) - b) * q + (Math.random() - 0.5) * T * 0.5);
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
      if (s.bo) veBo(s.bo);
      thoiTiet(s.map);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (toi && s.win === null) veChi(s, goc);
      if (toi && tam && BV.song(toi) && s.win === null) veTam(toi, tam);
      MucHinh.hau(g);
    }
    function veU(s, u, toi, dt) {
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
      // đang nhảy: thân bay lên, bóng ở lại dưới đất và thu nhỏ
      const bay = u.tt.bay > s.t ? S(Math.PI * Math.max(0, Math.min(1, 1 - (u.tt.bay - s.t) / BV.BAY))) : 0,
        yB = y - bay * T * 1.7,
        TB = T * (1 + bay * 0.28);
      if (bay) {
        g.fillStyle = "rgba(25,12,28,.35)";
        g.beginPath();
        g.ellipse(x, y + T * 0.1, T * (0.6 - bay * 0.2), T * (0.42 - bay * 0.14), 0, 0, HET);
        g.fill();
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
          u.trum === 2
            ? hinhXe("ret", (c) => ret(c, "#7a2f8a"))
            : u.trum
              ? hinhXe("cua", (c) => cua(c, "#d8442f"))
              : u.kq === 1
                ? hinhXe("boNo", boNo)
                : u.kq === 2
                  ? hinhXe("boPhao", boPhao)
                  : hinhXe("bo", boSat),
          x,
          y,
          u.n,
          T * (u.trum ? 3.1 : 1.5),
          T * (u.trum ? 0.42 : 0.2),
          0,
        );
      else xe(g, D.XE[u.xe], u.son, x, yB, u.h, u.n, TB, u.giat, u.do, t);
      if (u.chop > 0.05 && u.loai === "xe") {
        // trúng đạn thì loé trắng
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = u.chop * 0.3;
        xe(g, D.XE[u.xe], u.son, x, yB, u.h, u.n, TB, u.giat);
        g.globalCompositeOperation = "source-over";
      }
      g.globalAlpha = 1;
      if (u.di > s.t - 0.1 || Math.hypot((u.x1 ?? u.x) - u.x, (u.y1 ?? u.y) - u.y) > 0.03) {
        const cu = cuXich.get(u.id);
        if (!cu || Math.hypot(cu[0] - u.x, cu[1] - u.y) > 0.2) {
          cuXich.set(u.id, [u.x, u.y]);
          if (dt) xich.push([u.x, u.y, u.h, t]);
          if (Math.random() < (u.vet && u.vet !== "bui" ? 0.9 : 0.35)) {
            const m = D.VET[u.vet || "bui"][1];
            hat(u.x - C(u.h) * 0.5, u.y - S(u.h) * 0.5 + 0.15, 1, m[Math.floor(t * 8) % m.length], 0.5, 0.15, 0.7);
          }
        }
        if (u.nhanh > s.t && dt)
          hat(u.x - C(u.h) * 0.6, u.y - S(u.h) * 0.6, 1, Math.random() < 0.5 ? "#7fe0ff" : "#ffffff", 0.7, 0.13, 0.3);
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
      if (u.tt.cuon > s.t) {
        g.strokeStyle = "#ffe2a0";
        g.lineWidth = T * 0.09;
        for (let i = 0; i < 4; i++) {
          const a = t * 11 + (i * HET) / 4;
          g.beginPath();
          g.arc(x, y - T * 0.1, T * 0.74, a, a + 0.95);
          g.stroke();
        }
      }
      if (u.tt.sang > s.t) {
        const q = g.createRadialGradient(x, y, 0, x, y, T * 1.1);
        q.addColorStop(0, "rgba(240,255,120,.5)");
        q.addColorStop(1, "rgba(240,255,120,0)");
        g.fillStyle = q;
        g.fillRect(x - T * 1.1, y - T * 1.1, T * 2.2, T * 2.2);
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
    // Lối của xe trống và vạch thắng hai đầu
    function veDuongTrong(s) {
      const { xa, r } = D.TRONG,
        y = Y(H / 2);
      g.strokeStyle = "rgba(255,240,200,.55)";
      g.lineWidth = T * 0.07;
      g.setLineDash([T * 0.3, T * 0.22]);
      g.beginPath();
      for (const d of [-0.42, 0.42]) {
        g.moveTo(X(W / 2 - xa), y + d * T);
        g.lineTo(X(W / 2 + xa), y + d * T);
      }
      g.stroke();
      g.setLineDash([]);
      for (const p of [0, 1]) {
        const x = X(W / 2 + (p ? xa : -xa));
        for (let i = 0; i < 6; i++) {
          g.fillStyle = i & 1 ? "#fff6dc" : DOI[p];
          g.fillRect(x - T * 0.12, y + (i - 3) * T * 0.4, T * 0.24, T * 0.4);
        }
      }
      g.strokeStyle = s.trong.phe === null ? "rgba(255,255,255,.5)" : DOI[s.trong.phe];
      g.lineWidth = 3;
      g.beginPath();
      g.arc(X(s.trong.x), y, r * T, 0, HET);
      g.stroke();
    }
    function veTrong(o) {
      const x = X(o.x),
        y = Y(o.y),
        m = o.phe === null ? "#c8452f" : DOI[o.phe];
      g.fillStyle = "rgba(25,12,28,.3)";
      g.beginPath();
      g.ellipse(x, y + T * 0.32, T * 0.95, T * 0.5, 0, 0, HET);
      g.fill();
      hop(g, x - T * 0.85, y - T * 0.12, T * 1.7, T * 0.42, 5, "#8a5636", 3);
      for (const d of [-0.58, 0.58]) {
        g.save();
        g.translate(x + d * T, y + T * 0.32);
        g.rotate(o.x / 0.27);
        tron(g, 0, 0, T * 0.27, "#6b3f24", 3);
        for (let i = 0; i < 2; i++) {
          g.rotate(HET / 4);
          g.fillStyle = "#d9a860";
          g.fillRect(-T * 0.22, -T * 0.03, T * 0.44, T * 0.06);
        }
        g.restore();
      }
      // thân trống bầu, mặt trống nghiêng về người xem
      tron(g, x, y - T * 0.42, T * 0.68, bong(g, x - T * 0.7, y, x + T * 0.7, y, sang(m, 0.25), dam(m, 0.3)), 4, T * 0.6);
      tron(g, x, y - T * 0.7, T * 0.56, "#f6e3bd", 3, T * 0.34);
      tron(g, x, y - T * 0.7, T * 0.34, "#e0b878", 0, T * 0.2);
      tron(g, x, y - T * 0.7, T * 0.17, m, 0, T * 0.1);
      for (let i = -3; i <= 3; i++) tron(g, x + i * T * 0.17, y - T * (0.28 - Math.abs(i) * 0.045), T * 0.04, "#ffd24a", 0);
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
        mau = b.phe ? "#ff8a6a" : "#8ac4ff",
        hinhDan = cua_(DAN, k),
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
      if (hinhDan) {
        g.scale(T * to, T * to);
        hinhDan(g, t + (b.id % 7), vien);
      } else tron(g, 0, 0, T * 0.13 * to, mau, 2.5);
      g.restore();
    }
    function banNho(c, s, toi) {
      const a = c.getContext("2d"),
        k = c.width / W;
      a.fillStyle = "rgba(30,18,34,.82)";
      a.fillRect(0, 0, c.width, c.height);
      const M = { t: "#a9a5b8", g: "#c56a40", n: "#3f9fd0", b: "#5b9a45", s: "#8a6a48", p: "#ff4a32" };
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
      if (s.bo && s.bo.r < 20) {
        a.fillStyle = "rgba(190,80,230,.4)";
        a.beginPath();
        a.rect(0, 0, c.width, c.height);
        a.arc(s.bo.x * k, s.bo.y * k, s.bo.r * k, 0, HET, true);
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
      if (s.trong) {
        a.fillStyle = "#ffd24a";
        a.beginPath();
        a.arc(s.trong.x * k, s.trong.y * k, k * 1.3, 0, HET);
        a.fill();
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
        ht.length = vet.length = xich.length = xacXe.length = 0;
        cuXich.clear();
      },
      // giấy màu tung quanh chỗ máy quay lúc thắng
      mung() {
        for (let i = 0; i < 5; i++)
          hat(
            cam.x + (Math.random() - 0.5) * 12,
            cam.y + (Math.random() - 0.5) * 6,
            9,
            ["#ffd24a", "#ff5a7a", "#5ab4ff", "#6ee06a", "#ffffff"],
            5,
            0.16,
            1.2,
          );
      },
      veO: (x, y) => [cam.x + (x - w / 2) / T, cam.y + (y - h / 2) / T],
      raMan: (x, y) => [X(x), Y(y)],
      cam,
    };
  }
  return { tao, anh, xe };
})();
