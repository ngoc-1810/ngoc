// Bảy sàn đấu, vẽ sẵn ra ảnh một lần rồi chỉ dán lại. Gốc toạ độ ở giữa sàn, sát mặt đất, trục y chỉ xuống.
((root) => {
  const { MUC, mang, da, tron, net } = VeNguoi;
  const gieo = (h) => () => (h = (h * 16807) % 2147483647) / 2147483647;
  const doi = (c, ds, mau) =>
    mang(
      c,
      (k) => {
        k.moveTo(-1000, 20);
        ds.forEach(([x, y, r]) => k.quadraticCurveTo(x - r, y, x, y + 14));
        k.lineTo(1000, 20);
        k.closePath();
      },
      mau,
      3,
    );
  function mai(c, x, y, r, mau) {
    mang(
      c,
      (k) => {
        k.moveTo(x - r, y);
        k.quadraticCurveTo(x - r * 0.82, y - 10, x - r * 0.62, y - 70);
        k.lineTo(x + r * 0.62, y - 70);
        k.quadraticCurveTo(x + r * 0.82, y - 10, x + r, y);
        k.quadraticCurveTo(x, y + 16, x - r, y);
      },
      mau,
      4,
    );
    for (let i = -5; i <= 5; i++) net(c, 2, [x + i * r * 0.115, y - 68], [x + i * r * 0.165, y + 2]);
    for (const h of [-1, 1])
      mang(
        c,
        (k) => {
          k.moveTo(x + h * r, y);
          k.quadraticCurveTo(x + h * (r + 26), y - 4, x + h * (r + 22), y - 28);
          k.quadraticCurveTo(x + h * (r + 8), y - 12, x + h * (r - 16), y - 8);
          k.closePath();
        },
        "#e5a823",
      );
    mang(c, da([x - r * 0.66, y - 78], [x + r * 0.66, y - 78], [x + r * 0.64, y - 66], [x - r * 0.64, y - 66]), "#e5a823");
  }
  // Tán lá thật: cành xếp từ sau ra trước, càng lên cao và ra trước càng sáng
  function tanLa(c, x, y, r, q, mau, hat = 1) {
    const [o, g] = VatLieu.giay(Math.ceil(r * 2.8), Math.ceil(q * 2.8)),
      R = gieo(Math.round(Math.abs(x * 13 + y * 7)) + hat),
      n = 150;
    for (let i = 0; i < n; i++) {
      const a = R() * 6.3,
        d = Math.sqrt(R()) * (1 - (i / n) * 0.25),
        z = r * (0.34 + R() * 0.24);
      g.save();
      g.translate(o.width / 2 + Math.cos(a) * d * r, o.height / 2 + Math.sin(a) * d * q);
      g.rotate((R() - 0.5) * 2.6 + Math.cos(a) * -0.8);
      g.drawImage(VatLieu.kho.canh[i % 5 ? 0 : 2], -z / 2, -z * 0.3, z, z);
      g.restore();
      if (i % 30 === 29 && i < n - 1) {
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = "rgb(6 14 14 / .3)";
        g.fillRect(0, 0, o.width, o.height);
        g.globalCompositeOperation = "source-over";
      }
    }
    const [p, h] = VatLieu.giay(o.width, o.height); // nhuộm theo màu cây rồi cắt lại theo hình lá
    h.drawImage(o, 0, 0);
    h.globalCompositeOperation = "color";
    h.globalAlpha = 0.55;
    h.fillStyle = mau;
    h.fillRect(0, 0, o.width, o.height);
    h.globalAlpha = 1;
    const s = h.createLinearGradient(0, 0, o.width * 0.4, o.height);
    s.addColorStop(0, "rgb(255 240 180 / .55)");
    s.addColorStop(0.5, "rgb(255 240 180 / 0)");
    s.addColorStop(1, "rgb(8 10 30 / .55)");
    h.globalCompositeOperation = "soft-light";
    h.fillStyle = s;
    h.fillRect(0, 0, o.width, o.height);
    h.globalCompositeOperation = "destination-in";
    h.drawImage(o, 0, 0);
    c.drawImage(p, x - o.width / 2, y - o.height / 2);
  }
  // Vân theo màu mảng: nâu đỏ là gỗ, lục là cỏ lá, vàng là cát rơm, còn lại là đá vữa
  const SO = new Map();
  function vanTheoMau(m) {
    if (!SO.has(m)) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
      SO.set(m, g > r && g > b ? ["co", 0.5] : r > b * 1.35 ? (g > r * 0.68 ? ["cat", 0.45] : ["van", 0.75]) : ["vua", 0.6]);
    }
    return SO.get(m);
  }
  let sanVe = "";
  const phuVan = (c, p, mau, day) => {
    if (!day || mau[0] !== "#") return;
    const [van, luc] = vanTheoMau(mau),
      ten = van === "van" && sanVe === "lo" ? "vua" : van, // lò gốm và khói: vữa đất, không phải gỗ
      q = c.createPattern(VatLieu.xam(ten), "repeat");
    q.setTransform(new DOMMatrix().scale(ten === "van" ? 0.42 : 0.6));
    c.save();
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = luc;
    c.fillStyle = q;
    c.fill(p);
    c.restore();
  };
  // Mặt sàn theo phối cảnh: từng dải ngang, càng gần càng to
  const SAN_THAT = {
    dinh: ["gach", 300, "#b9754c", 0.7, 0.1],
    ruong: ["dat", 420, "#a08040", 0.6, -0.1],
    ao: ["van", 300, "#8a5f38", 0.6, 0.35],
    lo: ["soi", 380, "#a8593c", 0.7, 0.12],
    pho: ["da", 330, "#6a6380", 0.6, 0.25],
    ben: ["van", 300, "#c0935a", 0.55, 0.08],
    chai: ["cat", 420, "#8f8468", 0.6, 0.2],
  };
  function sanThat(c, k) {
    const [ten, co, mau, do_, toi] = SAN_THAT[k],
      [t, g] = VatLieu.giay(512);
    VatLieu.phu(g, ten, 0, 0, 512, 512, { co: 512, mau, do_, toi });
    const q = c.createPattern(t, "repeat");
    let v = 0;
    for (let y = 0; y < 170; y += 2) {
      const s = (0.62 + (y / 170) * 0.95) * (co / 512),
        dv = 2 / (s * (0.3 + (y / 170) * 0.32));
      q.setTransform(new DOMMatrix([s, 0, 0, 2 / dv, 0, y - (v * 2) / dv]));
      c.fillStyle = q;
      c.fillRect(-1100, y, 2200, 2.4);
      v += dv;
    }
    const b = c.createLinearGradient(0, 0, 0, 170);
    b.addColorStop(0, "rgb(16 8 20 / .5)");
    b.addColorStop(0.14, "rgb(16 8 20 / .06)");
    b.addColorStop(0.5, "rgb(255 240 200 / .08)");
    b.addColorStop(1, "rgb(16 8 20 / .5)");
    c.fillStyle = b;
    c.fillRect(-1100, 0, 2200, 170);
  }
  function may(c, r, mau) {
    const [o, g] = VatLieu.giay(256);
    g.drawImage(VatLieu.kho.khoi, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = mau;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 30; i++) {
      const w = 130 + r() * 260;
      c.save();
      c.globalAlpha = 0.1 + r() * 0.2;
      c.translate(-1000 + r() * 2000, -370 + r() * 190);
      c.scale(1, 0.34);
      c.rotate(r() * 6);
      c.drawImage(o, -w / 2, -w / 2, w, w);
      c.restore();
    }
  }
  function cay(c, x, y, k, la, than = "#6b4a2e") {
    if (VeNguoi.that()) {
      mang(
        c,
        da(
          [x - 18 * k, y],
          [x - 8 * k, y - 60 * k],
          [x - 10 * k, y - 150 * k],
          [x + 9 * k, y - 150 * k],
          [x + 9 * k, y - 50 * k],
          [x + 22 * k, y],
        ),
        than,
        4,
      );
      return tanLa(c, x, y - 172 * k, 104 * k, 74 * k, la);
    }
    mang(c, da([x - 16 * k, y], [x - 9 * k, y - 120 * k], [x + 9 * k, y - 120 * k], [x + 20 * k, y]), than, 4);
    for (const [a, b, r] of [
      [-54, -140, 46],
      [52, -146, 48],
      [0, -190, 60],
      [-20, -128, 40],
      [28, -122, 38],
    ])
      mang(c, tron(x + a * k, y + b * k, r * k, r * 0.8 * k), la, 4);
  }
  const SAN = {
    dinh: {
      ten: "Sân Đình",
      troi: ["#f6e7bd", "#f0cf8e"],
      dat: "#c98a5c",
      tron: [240, -330, 62, "#d9512f"],
      hat: "la",
      xa(c) {
        doi(
          c,
          [
            [-700, -110, 160],
            [-350, -170, 170],
            [60, -120, 190],
            [450, -190, 200],
            [1000, -100, 260],
          ],
          "#a9b98f",
        );
        cay(c, -420, 0, 1.2, "#7f9a5c");
        cay(c, 520, 0, 1, "#7f9a5c");
      },
      gan(c) {
        mang(c, da([-330, 0], [330, 0], [330, -26], [-330, -26]), "#b9a68a", 4);
        mang(c, da([-270, -26], [270, -26], [270, -170], [-270, -170]), "#7a3d2a", 4);
        for (const x of [-250, -130, 110, 230]) mang(c, da([x, -26], [x + 20, -26], [x + 20, -170], [x, -170]), "#b5402c", 3.5);
        mang(c, da([-100, -26], [100, -26], [100, -140], [-100, -140]), "#2f211b", 3);
        mang(c, tron(0, -84, 40), "#e9cf9c", 4);
        mang(c, tron(0, -84, 22), "#c8402f", 3);
        mang(c, tron(0, -84, 8), "#e5a823", 2);
        mai(c, 0, -166, 350, "#9c4a34");
        cay(c, -720, 0, 1.9, "#4d7a4a");
        for (const x of [-450, 450, 800]) {
          net(c, 7, [x, 0], [x, -240]);
          for (let i = 0; i < 3; i++)
            mang(c, da([x, -238 + i * 12], [x + 74 - i * 16, -204 + i * 4], [x, -168 - i * 10]), ["#c8402f", "#e5a823", "#4d7a4a"][i], 2.5);
        }
      },
      nen(c, r) {
        for (let y = 0; y < 5; y++)
          for (let x = -18; x < 18; x++)
            if (r() < 0.75)
              mang(
                c,
                da(
                  [x * 64 + (y % 2) * 32, 6 + y * 30],
                  [x * 64 + 58 + (y % 2) * 32, 6 + y * 30],
                  [x * 64 + 58 + (y % 2) * 32, 32 + y * 30],
                  [x * 64 + (y % 2) * 32, 32 + y * 30],
                ),
                ["#d39a6c", "#bf7f52", "#cf9163"][Math.floor(r() * 3)],
                1.6,
              );
      },
    },
    ruong: {
      ten: "Ruộng Chiều",
      troi: ["#ffd98a", "#f49a5b"],
      dat: "#a98a3a",
      tron: [-260, -210, 80, "#e2452e"],
      hat: "lua",
      xa(c) {
        doi(
          c,
          [
            [-600, -190, 230],
            [-150, -250, 200],
            [330, -170, 210],
            [1000, -240, 330],
          ],
          "#8a6a86",
        );
        doi(
          c,
          [
            [-500, -80, 250],
            [100, -110, 280],
            [1000, -70, 420],
          ],
          "#b98452",
        );
      },
      gan(c, r) {
        for (const [x, k] of [
          [-520, 1.2],
          [600, 1],
        ]) {
          mang(
            c,
            (q) => {
              q.moveTo(x - 80 * k, 0);
              q.quadraticCurveTo(x - 86 * k, -110 * k, x, -170 * k);
              q.quadraticCurveTo(x + 86 * k, -110 * k, x + 80 * k, 0);
              q.closePath();
            },
            "#e0b04a",
            4,
          );
          net(c, 6, [x, -165 * k], [x, -200 * k]);
          for (let i = 0; i < 16; i++) {
            const a = x + (r() - 0.5) * 110 * k,
              b = -r() * 100 * k;
            net(c, 2, [a, b], [a + 4, b - 18]);
          }
        }
        for (const x of [-870, 160, 880])
          for (let i = 0; i < 6; i++) {
            const a = x + i * 13,
              h = 230 + r() * 90,
              n = (r() - 0.5) * 70;
            c.beginPath();
            c.moveTo(a, 0);
            c.quadraticCurveTo(a, -h * 0.7, a + n, -h);
            c.lineWidth = 9;
            c.strokeStyle = MUC;
            c.stroke();
            c.lineWidth = 5;
            c.strokeStyle = "#6f8f45";
            c.stroke();
            for (let j = 0; j < 4; j++)
              mang(c, tron(a + n * (0.5 + j * 0.16) + (j % 2 ? 16 : -16), -h * (0.72 + j * 0.09), 18, 5), "#7fa04e", 2);
          }
        for (let i = 0; i < 230; i++) {
          const x = -1000 + i * 8.8,
            h = 34 + r() * 26;
          net(c, 2.4, [x, 4], [x + 6, -h]);
          mang(c, tron(x + 9, -h, 3.4, 8), "#eebc3f", 1.4);
        }
      },
      nen(c, r) {
        for (let i = 0; i < 70; i++) {
          const x = -1100 + r() * 2200,
            y = 12 + r() * 130;
          net(c, 2.4, [x, y], [x + 30 + r() * 50, y + 2]);
        }
        for (let i = 0; i < 26; i++) mang(c, tron(-1100 + r() * 2200, 14 + r() * 120, 10, 4), "#c9a748", 1.5);
      },
    },
    ao: {
      ten: "Ao Rối",
      troi: ["#1d2f55", "#3f6486"],
      dat: "#8a6038",
      tron: [180, -330, 50, "#fff0c2"],
      hat: "dom",
      xa(c) {
        doi(
          c,
          [
            [-500, -140, 240],
            [50, -190, 260],
            [1000, -130, 440],
          ],
          "#26456a",
        );
        for (let i = 0; i < 9; i++) mang(c, tron(-800 + i * 200, -26 - (i % 3) * 10, 5), "#ffcf5a", 1);
      },
      gan(c, r) {
        mang(c, da([-1100, 2], [1100, 2], [1100, -58], [-1100, -58]), "#2f6f86", 4);
        for (let i = 0; i < 50; i++) {
          const x = -1050 + r() * 2100,
            y = -50 + r() * 42;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + 14, y - 6, x + 28, y);
          c.lineWidth = 2;
          c.strokeStyle = "#8ccbd2";
          c.stroke();
        }
        for (const x of [-170, 150]) mang(c, da([x, -40], [x + 20, -40], [x + 20, -180], [x, -180]), "#b5402c", 3.5);
        mang(c, da([-150, -52], [150, -52], [150, -150], [-150, -150]), "#5e7f3c", 3);
        for (let i = -6; i < 7; i++) net(c, 2, [i * 23, -150], [i * 23, -54]);
        mai(c, 0, -176, 220, "#a34a35");
        mai(c, 0, -246, 130, "#a34a35");
        for (let i = 0; i < 14; i++) {
          const x = -960 + i * 142 + r() * 40;
          if (Math.abs(x) < 190) continue;
          mang(c, tron(x, -22, 34, 9), "#4f8f55", 2.5);
          if (i % 2)
            for (const a of [-14, 0, 14])
              mang(
                c,
                (k) => {
                  k.moveTo(x, -24);
                  k.quadraticCurveTo(x + a - 8, -44, x + a, -58);
                  k.quadraticCurveTo(x + a + 8, -44, x, -24);
                },
                "#f08fae",
                2,
              );
        }
        for (const h of [-1, 1]) {
          c.beginPath();
          c.moveTo(h * 230, -200);
          c.quadraticCurveTo(h * 520, -120, h * 860, -260);
          c.lineWidth = 3;
          c.strokeStyle = MUC;
          c.stroke();
          for (let i = 1; i < 6; i++) {
            const t = i / 6,
              x = (1 - t) ** 2 * 230 + 2 * t * (1 - t) * 520 + t * t * 860,
              y = (1 - t) ** 2 * -200 + 2 * t * (1 - t) * -120 + t * t * -260;
            c.save();
            c.translate(h * x, y);
            VeNguoi.denVe(c, 0.8, i);
            c.restore();
          }
        }
      },
      nen(c) {
        for (let i = -20; i < 20; i++)
          mang(c, da([i * 58, 2], [i * 58 + 56, 2], [i * 66 + 62, 170], [i * 66, 170]), i % 2 ? "#96683e" : "#865b34", 2.4);
      },
    },
    lo: {
      ten: "Lò Gốm",
      troi: ["#5b2b2a", "#c65a35"],
      dat: "#7b4a35",
      tron: [-200, -340, 34, "#ffd98a"],
      hat: "tan",
      xa(c) {
        doi(
          c,
          [
            [-520, -200, 260],
            [0, -130, 230],
            [420, -230, 220],
            [1000, -120, 330],
          ],
          "#6d3431",
        );
        for (const x of [-300, 340]) {
          mang(c, da([x - 18, 0], [x - 12, -230], [x + 12, -230], [x + 18, 0]), "#4d2826", 3);
          for (let i = 0; i < 4; i++) mang(c, tron(x + i * 22, -250 - i * 34, 18 + i * 9, 14 + i * 6), "#9a5a4c", 2);
        }
      },
      gan(c, r) {
        for (const [x, k] of [
          [-480, 1],
          [0, 1.25],
          [500, 1],
        ]) {
          mang(
            c,
            (q) => {
              q.moveTo(x - 160 * k, 0);
              q.quadraticCurveTo(x - 150 * k, -190 * k, x, -196 * k);
              q.quadraticCurveTo(x + 150 * k, -190 * k, x + 160 * k, 0);
              q.closePath();
            },
            "#a35c40",
            4.5,
          );
          for (let i = 0; i < 16; i++) {
            const a = x + (r() - 0.5) * 220 * k,
              b = -20 - r() * 110 * k;
            mang(c, da([a, b], [a + 26, b], [a + 26, b - 12], [a, b - 12]), "#b86e4c", 1.8);
          }
          mang(
            c,
            (q) => {
              q.moveTo(x - 52 * k, 0);
              q.lineTo(x - 52 * k, -60 * k);
              q.arc(x, -60 * k, 52 * k, Math.PI, 0);
              q.lineTo(x + 52 * k, 0);
              q.closePath();
            },
            "#2a1512",
            4,
          );
          for (const [m, s] of [
            ["#e2552b", 1],
            ["#f7a73a", 0.68],
            ["#ffe08a", 0.36],
          ])
            mang(
              c,
              (q) => {
                q.moveTo(x - 42 * k * s, 0);
                q.quadraticCurveTo(x - 46 * k * s, -46 * k * s, x - 12 * k * s, -92 * k * s);
                q.quadraticCurveTo(x - 6 * k * s, -60 * k * s, x + 14 * k * s, -76 * k * s);
                q.quadraticCurveTo(x + 48 * k * s, -30 * k * s, x + 40 * k * s, 0);
                q.closePath();
              },
              m,
              0,
            );
        }
        for (const x of [-250, -212, 232, 270, -760, -720, 760, 802])
          for (let i = 0; i < (Math.abs(x) % 4 ? 2 : 3); i++) {
            const y = -i * 46;
            mang(
              c,
              (q) => {
                q.moveTo(x - 12, y);
                q.quadraticCurveTo(x - 30, y - 26, x - 10, y - 46);
                q.lineTo(x + 10, y - 46);
                q.quadraticCurveTo(x + 30, y - 26, x + 12, y);
                q.closePath();
              },
              i % 2 ? "#3d78b8" : "#f1e8d2",
              3,
            );
            net(c, 2, [x - 19, y - 24], [x + 19, y - 24]);
          }
      },
      nen(c, r) {
        for (let i = 0; i < 80; i++) {
          const x = -1100 + r() * 2200,
            y = 10 + r() * 140;
          mang(c, da([x, y], [x + 8 + r() * 16, y - 4], [x + 14 + r() * 14, y + 6]), r() < 0.3 ? "#e9dfc8" : "#92593f", 1.5);
        }
      },
    },
    pho: {
      ten: "Phố Đèn",
      troi: ["#20264f", "#7a4a78"],
      dat: "#5d5668",
      tron: [300, -350, 40, "#fff0c2"],
      hat: "dom",
      xa(c) {
        doi(
          c,
          [
            [-600, -170, 200],
            [-100, -110, 220],
            [420, -190, 230],
            [1000, -120, 300],
          ],
          "#33305c",
        );
        for (let i = 0; i < 9; i++) {
          const x = -880 + i * 210,
            y = -150 - ((i * 37) % 60);
          mang(c, da([x, 0], [x + 150, 0], [x + 150, y], [x, y]), "#443c6a", 3);
          mang(c, da([x - 14, y], [x + 164, y], [x + 140, y - 40], [x + 10, y - 40]), "#2c2850", 3);
          for (const a of [28, 88])
            mang(c, da([x + a, y + 30], [x + a + 32, y + 30], [x + a + 32, y + 72], [x + a, y + 72]), i % 3 ? "#ffcf5a" : "#6c5f8f", 2);
        }
      },
      gan(c) {
        // dãy nhà cổ hai tầng, hiên treo đèn
        [
          ["#e5a83a", -1040],
          ["#d98f3a", -640],
          ["#edc060", -240],
          ["#d98f3a", 160],
          ["#e5a83a", 560],
          ["#edc060", 960],
        ].forEach(([m, x], j) => {
          const cao = j % 2 ? 300 : 260;
          mang(c, da([x, 0], [x + 380, 0], [x + 380, -cao], [x, -cao]), m, 4);
          mai(c, x + 190, -cao + 6, 214, "#6f3a35");
          mang(c, da([x - 8, -140], [x + 388, -140], [x + 372, -172], [x + 8, -172]), "#7c4038", 3.5);
          for (let i = 1; i < 12; i++) net(c, 1.8, [x + i * 32, -170], [x + i * 33 - 6, -142]);
          mang(c, da([x + 132, 0], [x + 248, 0], [x + 248, -118], [x + 132, -118]), "#3a2230", 3.5);
          for (const a of [132, 220]) mang(c, da([x + a, 0], [x + a + 28, 0], [x + a + 28, -118], [x + a, -118]), "#7a4a34", 2.5);
          for (const a of [36, 284]) {
            mang(c, da([x + a, -40], [x + a + 60, -40], [x + a + 60, -112], [x + a, -112]), "#ffe08a", 3);
            net(c, 2.5, [x + a + 30, -40], [x + a + 30, -112]);
            net(c, 2.5, [x + a, -76], [x + a + 60, -76]);
          }
          for (const a of [70, 170, 270])
            mang(c, da([x + a, -186], [x + a + 40, -186], [x + a + 40, -224], [x + a, -224]), (a + j) % 3 ? "#4d7a5e" : "#ffcf5a", 2.5);
        });
        for (let j = 0; j < 5; j++) {
          const a = -1040 + j * 420;
          c.beginPath();
          c.moveTo(a, -250);
          c.quadraticCurveTo(a + 210, -170, a + 420, -250);
          c.lineWidth = 3;
          c.strokeStyle = MUC;
          c.stroke();
          for (let i = 1; i < 6; i++) {
            const t = i / 6;
            c.save();
            c.translate(a + 420 * t, -250 + 160 * t * (1 - t));
            VeNguoi.denVe(c, 0.85, i + j);
            c.restore();
          }
        }
      },
      nen(c, r) {
        for (let y = 0; y < 6; y++)
          for (let x = -24; x < 24; x++)
            mang(c, tron(x * 48 + (y % 2) * 24, 16 + y * 26, 23, 12), ["#6d667a", "#645d70", "#787087"][Math.floor(r() * 3)], 1.8);
      },
    },
    ben: {
      ten: "Bến Đua Ghe",
      troi: ["#aee0ee", "#f3efc9"],
      dat: "#b98a52",
      tron: [-300, -330, 52, "#ffd257"],
      hat: "la",
      xa(c) {
        doi(
          c,
          [
            [-700, -120, 200],
            [-250, -90, 200],
            [260, -140, 220],
            [1000, -90, 300],
          ],
          "#86b48c",
        );
        mang(c, da([-1000, -46], [1000, -46], [1000, 20], [-1000, 20]), "#58aebf", 3);
        for (const x of [-560, 60, 620]) {
          // ghe ngo dài, mũi cong, hàng tay chèo
          mang(
            c,
            (k) => {
              k.moveTo(x - 170, -58);
              k.quadraticCurveTo(x, -8, x + 170, -58);
              k.quadraticCurveTo(x + 110, -4, x, -2);
              k.quadraticCurveTo(x - 110, -4, x - 170, -58);
            },
            "#c8402f",
            3,
          );
          for (let i = -4; i < 5; i++) {
            mang(c, tron(x + i * 26, -44, 8), "#e3ad83", 2);
            mang(
              c,
              da([x + i * 26 - 8, -36], [x + i * 26 + 8, -36], [x + i * 26 + 9, -20], [x + i * 26 - 9, -20]),
              i % 2 ? "#e5a823" : "#fbf3e0",
              2,
            );
            net(c, 3, [x + i * 26 + 4, -30], [x + i * 26 + 18, 0]);
          }
        }
      },
      gan(c, r) {
        for (const [x, k] of [
          [-900, 1.3],
          [-560, 1],
          [600, 1.05],
          [930, 1.35],
        ]) {
          c.beginPath();
          c.moveTo(x, 0);
          c.quadraticCurveTo(x + 26 * k, -120 * k, x + 8 * k, -230 * k);
          for (const [w, m] of [
            [25 * k, MUC],
            [18 * k, "#9a7048"],
          ]) {
            c.lineWidth = w;
            c.strokeStyle = m;
            c.stroke();
          }
          for (let i = 0; i < 8; i++) {
            const g = -2.9 + i * 0.37,
              l = 118 * k,
              X = x + 8 * k,
              Y = -230 * k,
              tx = X + Math.cos(g) * l,
              ty = Y + Math.sin(g) * l * 0.6 + 34 * k;
            mang(
              c,
              (q) => {
                q.moveTo(X, Y);
                q.quadraticCurveTo((X + tx) / 2, Y - 46 * k, tx, ty);
                q.quadraticCurveTo((X + tx) / 2, Y - 12 * k, X, Y);
              },
              i % 2 ? "#4d8a4a" : "#6aa552",
              3,
            );
          }
          for (const a of [-10, 12]) mang(c, tron(x + 8 * k + a * k, -218 * k, 11 * k), "#8a5a34", 2.5);
        }
        // cổng tre hội đua
        for (const x of [-250, 250])
          for (const a of [0, 20]) {
            mang(c, da([x + a, 0], [x + a + 14, 0], [x + a + 14, -270], [x + a, -270]), "#c9b25a", 3);
            for (let i = 1; i < 6; i++) net(c, 2, [x + a, -i * 46], [x + a + 14, -i * 46]);
          }
        mang(c, da([-290, -270], [310, -270], [310, -214], [-290, -214]), "#c8402f", 4);
        mang(c, da([-276, -260], [296, -260], [296, -224], [-276, -224]), "#ffe08a", 2);
        c.fillStyle = MUC;
        c.font = '700 34px "Saira Condensed", sans-serif';
        c.textAlign = "center";
        c.fillText("HỘI ĐUA GHE", 10, -231);
        for (let i = 0; i < 15; i++)
          mang(c, da([-290 + i * 40, -214], [-258 + i * 40, -214], [-274 + i * 40, -186]), ["#e5a823", "#4d8a4a", "#3f9fc4"][i % 3], 2.5);
        for (let i = 0; i < 40; i++) {
          const x = -1080 + r() * 2160;
          mang(c, da([x, 0], [x + 5, -16 - r() * 16], [x + 10, 0]), "#5f9a52", 1.8);
        }
      },
      nen(c) {
        for (let i = -20; i < 20; i++) {
          mang(c, da([i * 58, 2], [i * 58 + 56, 2], [i * 66 + 62, 170], [i * 66, 170]), i % 2 ? "#c99a5e" : "#b98a50", 2.4);
          net(c, 1.6, [i * 60 + 20, 40], [i * 62 + 22, 90]);
        }
      },
    },
    chai: {
      ten: "Bến Lưới Đêm",
      troi: ["#101c3f", "#3f6f8f"],
      dat: "#8f8468",
      tron: [260, -330, 46, "#f4f0d2"],
      hat: "dom",
      xa(c, r) {
        for (let i = 0; i < 46; i++) mang(c, tron(-1000 + r() * 2000, -376 + r() * 210, 0.8 + r() * 1.5), "#f4f0d2", 0);
        doi(
          c,
          [
            [-620, -130, 230],
            [-120, -84, 210],
            [380, -150, 240],
            [1000, -90, 320],
          ],
          "#1f3a4f",
        );
        mang(c, da([-1000, -58], [1000, -58], [1000, 20], [-1000, 20]), "#2f5f7d", 3);
        // vệt trăng trên sông
        for (let i = 0; i < 9; i++) mang(c, tron(250 + (r() - 0.5) * 60, -52 + i * 7, 46 - i * 2, 2), "#cfe3d8", 0);
        for (const x of [-700, -260, 520]) {
          // xuồng chài có mui, đèn treo mũi
          mang(
            c,
            (k) => {
              k.moveTo(x - 86, -50);
              k.quadraticCurveTo(x, -14, x + 92, -54);
              k.quadraticCurveTo(x + 60, -12, x, -10);
              k.quadraticCurveTo(x - 58, -12, x - 86, -50);
            },
            "#4a3426",
            3,
          );
          mang(
            c,
            (k) => {
              k.moveTo(x - 40, -34);
              k.quadraticCurveTo(x - 4, -86, x + 34, -34);
              k.closePath();
            },
            "#8a6a42",
            3,
          );
          net(c, 3, [x + 76, -48], [x + 80, -92]);
          mang(c, tron(x + 80, -84, 7, 9), "#ffcf5a", 2);
        }
      },
      gan(c, r) {
        // giàn phơi lưới: cọc tre, lưới võng, phao
        for (const [x, w] of [
          [-540, 380],
          [270, 400],
        ]) {
          for (const h of [0, w]) {
            mang(c, da([x + h - 8, 0], [x + h - 5, -232], [x + h + 6, -232], [x + h + 9, 0]), "#8f7a45", 3.5);
            for (let i = 1; i < 5; i++) net(c, 2, [x + h - 7, -i * 46], [x + h + 8, -i * 46]);
          }
          const vong = (p, k) => -214 + Math.sin(p * Math.PI) * 26 * k;
          for (let i = 0; i <= 22; i++) {
            const p = i / 22;
            net(c, 1.5, [x + p * w, vong(p, 1)], [x + Math.min(1, p + 0.1) * w, -72 + Math.sin(p * 9) * 9]);
            net(c, 1.5, [x + p * w, vong(p, 1)], [x + Math.max(0, p - 0.1) * w, -72 + Math.sin(p * 9) * 9]);
          }
          for (let j = 0; j < 5; j++)
            for (let i = 0; i < 12; i++)
              net(c, 1.2, [x + (i / 12) * w, vong(i / 12, 1) + j * 28], [x + ((i + 1) / 12) * w, vong((i + 1) / 12, 1) + j * 28]);
          net(c, 5, ...Array.from({ length: 13 }, (_, i) => [x + (i / 12) * w, vong(i / 12, 1)]));
          for (let i = 0; i <= 12; i++)
            mang(c, tron(x + (i / 12) * w, -70 + Math.sin((i / 12) * 9) * 9, 6, 5), i % 2 ? "#e5a823" : "#c8402f", 2);
        }
        // đèn bão treo trên cọc
        for (const [x, y] of [
          [-640, 150],
          [-150, 172],
          [420, 172],
          [860, 150],
        ]) {
          net(c, 3, [x, -y - 60], [x, -y - 20]);
          mang(c, da([x - 9, -y - 20], [x + 9, -y - 20], [x + 13, -y + 14], [x - 13, -y + 14]), "#ffcf5a", 3);
          mang(c, da([x - 13, -y - 26], [x + 13, -y - 26], [x + 9, -y - 18], [x - 9, -y - 18]), "#3a3438", 2.5);
          mang(c, da([x - 14, -y + 13], [x + 14, -y + 13], [x + 14, -y + 20], [x - 14, -y + 20]), "#3a3438", 2.5);
        }
        for (const x of [-640, 860]) {
          mang(c, da([x - 9, 0], [x - 6, -222], [x + 5, -222], [x + 8, 0]), "#6b4a2e", 3.5);
          net(c, 5, [x, -210], [x + 2, -212]);
        }
        // xuồng kéo lên bãi, giỏ cá
        for (const [x, h] of [
          [-860, 1],
          [40, -1],
        ]) {
          mang(
            c,
            (k) => {
              k.moveTo(x - 130 * h, -58);
              k.quadraticCurveTo(x, -16, x + 136 * h, -66);
              k.quadraticCurveTo(x + 96 * h, 4, x, 4);
              k.quadraticCurveTo(x - 92 * h, 4, x - 130 * h, -58);
            },
            "#7a4a2c",
            4,
          );
          net(c, 2.4, [x - 104 * h, -30], [x, -10], [x + 110 * h, -36]);
          mang(c, tron(x + 104 * h, -46, 6), "#fbf3e0", 2);
        }
        for (const x of [-420, 700, 742]) {
          mang(c, da([x - 20, -34], [x + 20, -34], [x + 15, 0], [x - 15, 0]), "#c9a66b", 3);
          for (let i = -1; i < 2; i++) net(c, 1.8, [x + i * 11, -34], [x + i * 8, 0]);
          mang(c, da([x - 14, -36], [x - 2, -52], [x + 6, -36]), "#8fb7c9", 2.5);
          mang(c, da([x, -36], [x + 12, -48], [x + 17, -36]), "#5fa3b8", 2.5);
        }
        for (let i = 0; i < 34; i++) {
          const x = -1080 + r() * 2160;
          mang(c, da([x, 0], [x + 4, -14 - r() * 20], [x + 9, 0]), "#4f7a5a", 1.8);
        }
      },
      nen(c, r) {
        for (let i = 0; i < 70; i++) {
          const x = -1100 + r() * 2200,
            y = 8 + r() * 150;
          mang(c, tron(x, y, 5 + r() * 16, 2 + r() * 2), r() < 0.25 ? "#d9cfae" : "#7b7158", 0);
        }
      },
    },
  };
  const kho = {};
  // Vẽ sẵn ra hai ảnh: lớp xa trôi chậm, lớp gần dính với mặt đất. net: số điểm ảnh trên một đơn vị.
  function lay(k, doNet) {
    const th = VeNguoi.that(),
      ma = k + doNet + th;
    if (kho.ma === ma) return kho;
    const s = SAN[k],
      lop = (rong, cao, duoi, ve, doNet) => {
        const o = document.createElement("canvas");
        o.width = rong * 2 * doNet;
        o.height = (cao + duoi) * doNet;
        const c = o.getContext("2d");
        c.scale(doNet, doNet);
        c.translate(rong, cao);
        c.lineCap = c.lineJoin = "round";
        sanVe = k;
        VeNguoi.datVan(th ? phuVan : null);
        ve(c, gieo(7));
        VeNguoi.datVan(null);
        return { o, rong, cao, h: cao + duoi };
      };
    return Object.assign(kho, {
      ma,
      s,
      // lớp xa vẽ ít điểm rồi kéo to: mờ nhẹ như ở xa thật
      xa: lop(
        1000,
        380,
        20,
        (c, r) => {
          if (th) may(c, r, s.troi[1]);
          s.xa(c, r);
          if (!th) return;
          c.globalCompositeOperation = "source-atop"; // hơi sương: càng thấp càng ngả màu trời
          const g = c.createLinearGradient(0, -260, 0, 0);
          g.addColorStop(0, s.troi[1] + "30");
          g.addColorStop(1, s.troi[1] + "a0");
          c.fillStyle = g;
          c.fillRect(-1000, -380, 2000, 400);
        },
        th ? doNet * 0.5 : doNet,
      ),
      gan: lop(
        1100,
        520,
        170,
        (c, r) => {
          c.fillStyle = s.dat;
          c.fillRect(-1100, 0, 2200, 170);
          if (th) sanThat(c, k);
          else s.nen(c, r);
          if (!th) net(c, 4, [-1100, 0], [1100, 0]);
          s.gan(c, r);
          if (!th) return;
          const g = c.createLinearGradient(0, -420, 0, 0); // chân nhà tối dần, sát đất bị khuất sáng
          g.addColorStop(0, "rgb(255 236 190 / .1)");
          g.addColorStop(0.6, "rgb(20 10 30 / .1)");
          g.addColorStop(1, "rgb(20 10 30 / .38)");
          c.globalCompositeOperation = "source-atop";
          c.fillStyle = g;
          c.fillRect(-1100, -520, 2200, 520);
        },
        doNet,
      ),
    });
  }
  // cam: { x, tl: phóng to, dat: mặt đất ở điểm ảnh nào }
  function ve(c, k, cam, w, h, doNet) {
    const L = lay(k, doNet),
      s = L.s,
      g = c.createLinearGradient(0, 0, 0, cam.dat);
    s.troi.forEach((m, i) => g.addColorStop(i, m));
    c.fillStyle = g;
    c.fillRect(-20, -20, w + 40, h + 40); // dư mép cho lúc rung màn
    const mx = w / 2 + (s.tron[0] - cam.x * 0.1) * cam.tl,
      my = cam.dat + s.tron[1] * cam.tl,
      mr = s.tron[2] * cam.tl;
    if (VeNguoi.that()) {
      const q = c.createRadialGradient(mx, my, 0, mx, my, mr * 5);
      for (const [d, m] of [
        [0, "#fffdf0"],
        [0.13, "#fff2cc"],
        [0.19, s.tron[3] + "b0"],
        [0.4, s.tron[3] + "40"],
        [1, s.tron[3] + "00"],
      ])
        q.addColorStop(d, m);
      c.fillStyle = q;
      c.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
    } else mang(c, tron(mx, my, mr), s.tron[3], 3);
    for (const [l, he] of [
      [L.xa, 0.35],
      [L.gan, 1],
    ]) {
      const x = w / 2 - (l.rong + cam.x * he) * cam.tl,
        rong = l.rong * 2 * cam.tl;
      c.drawImage(l.o, x, cam.dat - l.cao * cam.tl, rong, l.h * cam.tl);
      if (x + rong > w) continue;
      // máy quay lệch sang phải để tránh cụm nút: nối thêm một bản lật ngược cho hết màn
      c.save();
      c.translate(x + rong * 2 - 1, 0);
      c.scale(-1, 1);
      c.drawImage(l.o, 0, cam.dat - l.cao * cam.tl, rong, l.h * cam.tl);
      c.restore();
    }
    const day = cam.dat + 168 * cam.tl;
    if (day < h) {
      c.fillStyle = "#2a1f18";
      c.fillRect(-20, day, w + 40, h - day + 20);
    }
  }
  // Ánh sáng hắt lên người ở mỗi sàn: [sáng từ trên, tối từ dưới], và các đốm đèn, lửa trên sàn [x, y, tầm, màu].
  const SANG = {
    dinh: { tren: "rgb(255 238 190 / .2)", duoi: "rgb(120 40 50 / .24)", den: [] },
    ruong: { tren: "rgb(255 190 110 / .26)", duoi: "rgb(110 30 80 / .28)", den: [[-260, 210, 330, "255 170 90"]] },
    ao: {
      tren: "rgb(170 200 255 / .2)",
      duoi: "rgb(20 26 90 / .36)",
      den: [328, 428, 533, 640, 748].flatMap((x, i) => [-1, 1].map((h) => [h * x, [165, 165, 172, 186, 210][i], 95, "255 200 90"])),
    },
    lo: {
      tren: "rgb(255 170 100 / .2)",
      duoi: "rgb(90 8 20 / .36)",
      den: [
        [-480, 60, 220, "255 130 50"],
        [0, 70, 270, "255 130 50"],
        [500, 60, 220, "255 130 50"],
      ],
    },
    pho: {
      tren: "rgb(255 205 130 / .22)",
      duoi: "rgb(30 16 90 / .38)",
      den: [0, 1, 2, 3, 4].flatMap((j) => [1, 3, 5].map((i) => [-1040 + j * 420 + i * 70, 212, 120, "255 180 80"])),
    },
    ben: { tren: "rgb(255 250 210 / .22)", duoi: "rgb(40 90 110 / .2)", den: [] },
    chai: {
      tren: "rgb(180 220 255 / .22)",
      duoi: "rgb(12 24 70 / .36)",
      den: [
        [-640, 150, 190, "255 180 80"],
        [-150, 172, 150, "255 180 80"],
        [420, 172, 150, "255 180 80"],
        [860, 150, 190, "255 180 80"],
      ],
    },
  };
  const hat = [];
  // Lớp trước mặt: đèn và lửa bập bùng, lá rơi, bụi lúa, đom đóm, tàn lửa. Mức Thấp thì bỏ quầng sáng.
  function khongKhi(c, k, cam, w, h, t) {
    if (MucHinh.muc !== "thap") {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const [x, y, r, m] of SANG[k].den) {
        const px = w / 2 + (x - cam.x) * cam.tl,
          py = cam.dat - y * cam.tl,
          b = r * cam.tl * (1 + 0.06 * Math.sin(t / 130 + x) + 0.04 * Math.sin(t / 47 + x));
        if (px < -b || px > w + b) continue;
        const g = c.createRadialGradient(px, py, 0, px, py, b);
        g.addColorStop(0, `rgb(${m} / .34)`);
        g.addColorStop(1, `rgb(${m} / 0)`);
        c.fillStyle = g;
        c.fillRect(px - b, py - b, b * 2, b * 2);
      }
      c.restore();
    }
    const so = Math.round(18 * MucHinh.hat),
      kieu = SAN[k].hat;
    while (hat.length < so) hat.push({ x: Math.random(), y: Math.random(), p: Math.random() * 6.3, v: 0.5 + Math.random() });
    hat.length = so;
    for (const o of hat) {
      const s = t / 1000,
        len = kieu === "tan" || kieu === "dom",
        y = (((o.y + (len ? -1 : 1) * s * 0.07 * o.v) % 1) + 1) % 1,
        x =
          (((o.x - cam.x * 0.0009 + (kieu === "la" || kieu === "lua" ? s * 0.035 * o.v : 0) + Math.sin(s * o.v + o.p) * 0.025) % 1) + 1) %
          1;
      c.save();
      c.translate(x * w, y * cam.dat);
      if (kieu === "la" || kieu === "lua") {
        c.rotate(Math.sin(s * 2 * o.v + o.p) * 1.4);
        mang(c, tron(0, 0, kieu === "la" ? 7 : 4, 2.8), kieu === "la" ? (o.v > 1 ? "#e5a823" : "#7f9a5c") : "#ffe08a", 1.4);
      } else {
        c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s * 1.7 * o.v + o.p));
        mang(c, tron(0, 0, 1.6 + o.v * 1.6), kieu === "dom" ? "#d9ff8a" : "#ffb54a", 0);
      }
      c.restore();
    }
  }
  root.VeSan = { SAN, SANG, ve, khongKhi, tanLa };
})(globalThis);
