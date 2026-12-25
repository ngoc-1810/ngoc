// Pháo Mây: vẽ nền trời, địa hình khoét được, nhân vật, đạn, hiệu ứng lên một canvas.
window.PMVe = (() => {
  const { W, H } = PM,
    D = PMD,
    anh = new Map(),
    goc = new URL("anh/", document.currentScript.src).href,
    thu = new URL("../linh-thu/anh/", document.currentScript.src).href;
  const lay = (ten, o = goc) => {
      let a = anh.get(ten);
      if (!a) {
        a = new Image();
        a.src = o + ten + ".webp";
        anh.set(ten, a);
      }
      return a;
    },
    xong = (a) => a.complete && a.naturalWidth > 0;
  // Hình trong tấm do.webp: 24 súng đầu rồi 24 viên đạn, 6 ô mỗi hàng. Súng thêm sau thì đạn vẽ bằng DAN_VE, thân súng là "tên súng có sẵn~độ xoay màu".
  const SG = Object.values(D.SUNG).slice(0, 24),
    O_SUNG = Object.fromEntries(SG.map((x, i) => [x.sung, i])),
    O_DAN = Object.fromEntries(SG.map((x, i) => [x.dan, i + SG.length]));
  for (const x of Object.values(D.SUNG).slice(24)) {
    const [ten, xoay] = x.sung.split("~");
    O_SUNG[x.sung] = { o: O_SUNG[ten], xoay, c: null };
    O_DAN[x.dan] = x.dan;
  }
  const doiMau = (o, a) => {
    // xoay màu thân súng một lần rồi giữ lại; trình duyệt không có bộ lọc thì giữ màu gốc
    if (o.c) return o.c;
    o.c = document.createElement("canvas");
    o.c.width = o.c.height = 96;
    const k = o.c.getContext("2d");
    k.filter = `hue-rotate(${o.xoay}deg)`;
    k.drawImage(a, (o.o % 6) * 96, ((o.o / 6) | 0) * 96, 96, 96, 0, 0, 96, 96);
    return o.c;
  };
  const manh = (g, o, x, y, co, quay = 0, lat = 1) => {
    const a = lay("do");
    if (!DAN_VE[o] && !xong(a)) return;
    g.save();
    g.translate(x, y);
    g.rotate(quay);
    g.scale(1, lat);
    if (DAN_VE[o]) {
      g.scale(co / 100, co / 100);
      DAN_VE[o](g);
    } else if (typeof o === "object") g.drawImage(doiMau(o, a), -co / 2, -co / 2, co, co);
    else g.drawImage(a, (o % 6) * 96, ((o / 6) | 0) * 96, 96, 96, -co / 2, -co / 2, co, co);
    g.restore();
  };
  // Đạn vẽ bằng mã, khung 100 x 100, tâm ở (0, 0).
  const DAN_VE = {
    baguette(g) {
      hinh(g, "M-40 8C-44-6-34-14-20-13C0-14 24-13 36-8C46-3 45 9 35 12C14 17-14 17-30 14C-36 13-39 12-40 8Z", "#d98a34", "#4a2a12", 5);
      hinh(g, "M-24-8L-16 8M-6-10L2 9M12-9L20 8", "", "#fff1cc", 5);
    },
    grape(g) {
      hinh(g, "M0-26C2-36 8-42 16-42", "", "#5a7a2c", 5);
      hinh(g, "M4-28C18-42 34-34 36-24C24-16 12-18 4-28Z", "#6fce4a", "#2c4a1a", 4);
      for (const [x, y] of [
        [-20, -14],
        [0, -18],
        [20, -12],
        [-11, 4],
        [11, 5],
        [0, 22],
      ]) {
        hinh(g, `M${x - 13} ${y}a13 13 0 1 0 26 0a13 13 0 1 0-26 0Z`, "#8a3fce", "#3a1458", 4);
        hinh(g, `M${x - 7} ${y - 4}a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z`, "#e6c8ff", "");
      }
    },
    durian(g) {
      let d = "";
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * 6.283,
          r = i & 1 ? 32 : 43;
        d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
      }
      hinh(g, d + "Z", "#9fb02e", "#38400e", 5);
      hinh(
        g,
        "M-14-14L-8-24L-2-14ZM6-12L12-22L18-12ZM-22 6L-16-4L-10 6ZM-2 8L4-2L10 8ZM16 10L22 0L27 10ZM-10 24L-4 14L2 24ZM10 25L15 16L20 24Z",
        "#cfdc5c",
        "#56621a",
        2.5,
      );
    },
    skewer(g) {
      hinh(g, "M-46 0H40M40-5L50 0L40 5Z", "#e8c48a", "#5a3a1c", 5);
      for (const [x, c] of [
        [-28, "#c2562c"],
        [-10, "#5cb04a"],
        [8, "#c2562c"],
        [26, "#ffb52e"],
      ])
        hinh(g, `M${x - 8}-13H${x + 8}V13H${x - 8}Z`, c, "#4a2314", 4);
    },
    popcorn(g) {
      hinh(
        g,
        "M-30 8C-44 0-38-22-22-20C-20-38 6-42 12-26C30-32 42-12 30 0C40 14 24 30 10 22C2 34-20 32-20 18C-28 20-34 14-30 8Z",
        "#fff8dc",
        "#6a4a1c",
        5,
      );
      hinh(g, "M-12-8C-6-14 6-12 8-4M-14 8C-6 2 4 6 6 12", "", "#e8b84a", 5);
    },
    egg(g) {
      hinh(g, "M0-38C20-38 32-6 32 10C32 28 18 38 0 38C-18 38-32 28-32 10C-32-6-20-38 0-38Z", "#fff6e6", "#5a3a2c", 5);
      hinh(g, "M-31 2L-20-8L-8 4L4-8L16 4L31-6L32 12L18 20L6 10L-6 20L-18 10L-32 16Z", "#ff6b4a", "#8a2a1a", 3);
    },
    gummy(g) {
      hinh(
        g,
        "M-22-20A11 11 0 1 1-8-32H8A11 11 0 1 1 22-20C26-10 22-2 18 2C36 0 36 18 20 16V26C32 28 28 42 14 40H-14C-28 42-32 28-20 26V16C-36 18-36 0-18 2C-22-2-26-10-22-20Z",
        "#b06bff",
        "#3f1a78",
        5,
      );
      hinh(g, "M-10-14v.1M10-14v.1M-5-4Q0 0 5-4", "", "#3f1a78", 7);
      hinh(g, "M-14 10Q-14 26-6 32", "", "#e2c8ff", 5);
    },
    squid(g) {
      hinh(
        g,
        "M-28 4C-36-50 36-50 28 4C40 14 36 30 26 32C26 22 20 18 16 18C18 30 14 40 6 40C6 30 4 24 0 22C-4 24-6 30-6 40C-14 40-18 30-16 18C-20 18-26 22-26 32C-36 30-40 14-28 4Z",
        "#ff7f8e",
        "#5a1a30",
        5,
      );
      hinh(g, "M-11-10v.1M11-10v.1", "", "#2a1020", 10);
      hinh(g, "M-5 4a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z", "#8a2a44", "");
    },
    noodle(g) {
      hinh(g, "M-36 0A36 34 0 1 0 36 0A36 34 0 1 0-36 0Z", "#ffcf5a", "#7a4a10", 5);
      hinh(
        g,
        "M-28-8C-10-30 14-28 28-10M-30 6C-12-14 16-14 30 6M-22 20C-8 4 12 4 22 20M-10-30C-22-6-18 16-6 30M12-28C22-6 20 14 8 30",
        "",
        "#c98a1e",
        4,
      );
    },
    cotton(g) {
      hinh(g, "M-6 14L0 48L6 14Z", "#ffffff", "#7a4a6a", 4);
      hinh(g, "M-24 16C-44 12-42-12-26-14C-26-36 4-44 14-28C34-32 44-8 30 2C34 18 14 26 4 18C-4 26-18 26-24 16Z", "#ffb3dc", "#a04a86", 5);
      hinh(g, "M-16-8C-8-20 8-18 10-8C10 2-4 4-4-4", "", "#ffe6f4", 5);
    },
    chili(g) {
      hinh(g, "M-34-12C-20-22-2-16 12-6C26 2 38 6 48 4C40 18 16 22-6 14C-26 8-40 0-34-12Z", "#e8301c", "#5c0f0a", 5);
      hinh(g, "M-34-10C-36-20-44-24-50-22M-38-14C-32-22-22-20-20-14C-26-8-34-6-38-14Z", "#4fae46", "#1f4a1c", 5);
      hinh(g, "M-14-6C0-6 10 2 20 6", "", "#ff9a7a", 4);
    },
    rice(g) {
      hinh(g, "M-36 22C-44-8-22-32 0-32C22-32 44-8 36 22C30 32-30 32-36 22Z", "#fffdf2", "#5a4a2c", 5);
      hinh(g, "M-20 30V6H20V30C10 33-10 33-20 30Z", "#3f7a3c", "#1f3a1c", 4);
      hinh(g, "M-22-8l7-4M-6-20l8 1M12-14l6 5M-12 0l7 1M8-2l7-4M24 4l3 7M-28 8l3 7", "", "#d8c48c", 4);
    },
  };
  const BAY_THEO = { rocket: 0, carrot: -Math.PI / 2, skewer: 0, chili: 0 }; // đạn quay mũi theo hướng bay, đạn khác thì tự xoay
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // ---------- Thú cưỡi, thời trang ----------
  // Đầu nằm đâu trong 11 khung hình: [x, y, độ nghiêng], tính theo khung 300 x 300. Mọi nhân vật chung một bộ xương nên dùng chung bảng này.
  const DAU = [
    [152, 97, 0],
    [153, 97, 0],
    [152, 95, 0],
    [152, 97, 0],
    [152, 95, 0],
    [152, 97, 0],
    [138, 98, -0.08],
    [115, 113, -0.55],
    [141, 81, -0.12],
    [145, 78, -0.02],
    [110, 234, -1.57],
  ];
  // Từ giữa đầu lên tới đỉnh tóc hay mũ sẵn có của nhân vật; mũ nhọn của phù thuỷ thì đội ngang thân mũ.
  const DINH = {
    mini_female_a: 47,
    mini_female_b: 62,
    mini_female_c: 47,
    mini_female_d: 56,
    mini_female_e: 47,
    mini_female_f: 62,
    mini_male_a: 62,
    mini_male_b: 41,
    mini_male_c: 56,
    mini_male_d: 56,
    mini_male_e: 62,
    mini_male_f: 48,
  };
  const hinh = (g, d, to, vien = "#3a2a4a", day = 3) => {
    const p = new Path2D(d);
    if (to) {
      g.fillStyle = to;
      g.fill(p);
    }
    if (vien) {
      g.strokeStyle = vien;
      g.lineWidth = day;
      g.stroke(p);
    }
  };
  // Một bên cánh, gốc ở (0, 0), xoè sang trái.
  const CANH = {
    thien(g) {
      const d = "M4 6C-14-34-44-58-84-60C-78-50-80-44-88-40C-76-34-76-28-82-20C-68-18-66-12-70-2C-52-4-50 4-52 12C-34 6-14 12 4 6Z";
      hinh(g, d, "#ffffff", "#8fb4dc");
      hinh(g, "M-10-6C-26-22-46-34-68-40M-12 2C-28-8-46-14-62-14", "", "#c3d9f0", 4);
    },
    doi(g) {
      hinh(g, "M4 6C-8-34-34-60-78-64L-92-22C-78-28-68-24-64-8C-54-16-44-12-40 4C-28-4-14 0 4 6Z", "#4a2a6e", "#1f1033");
      hinh(g, "M0 2C-14-30-40-54-78-64M-6-8L-64-8M-3-2L-40 4", "", "#8a5cc0", 3);
    },
    buom(g) {
      hinh(g, "M2 2C-20-60-78-70-84-40C-88-14-40 0 2 2Z", "#ff8fd0", "#a03c86");
      hinh(g, "M2 2C-30 0-62 12-54 34C-44 50-10 34 2 2Z", "#8fd8ff", "#3c7ca0");
      hinh(g, "M-62-46a9 9 0 1 0 .1 0ZM-42 16a6 6 0 1 0 .1 0Z", "#fff3a8", "");
    },
    lua(g) {
      hinh(
        g,
        "M4 6C-8-40-46-66-92-70C-82-60-76-54-76-48L-96-38C-80-34-70-28-66-22L-84-8C-64-10-52-6-48 2L-58 20C-36 8-14 14 4 6Z",
        "#ff6a2a",
        "#a02a10",
      );
      hinh(g, "M2 4C-8-26-34-46-64-52C-54-36-46-24-36-14C-26-4-12 4 2 4Z", "#ffd23f", "");
    },
    bang(g) {
      for (const [d, m] of [
        ["M2 4L-34-66L-52-58Z", "#dff6ff"],
        ["M2 4L-74-50L-82-30Z", "#a8e4ff"],
        ["M2 4L-84-14L-78 6Z", "#7fcdf5"],
        ["M2 4L-60 22L-46 32Z", "#a8e4ff"],
      ])
        hinh(g, d, m, "#3f8fc0");
    },
  };
  // Kính: gốc ở giữa đầu, hai mắt ở (8, 4) và (33, 3).
  const KINH = {
    ram(g) {
      hinh(g, "M-38-2L-4-3M-5-5H19V6C19 15-3 15-5 6ZM23-5H43V5C43 13 24 14 23 5ZM19-2H23", "#1d1b2e", "#0b0a14");
      hinh(g, "M0 0L7 0M27 0L33 0", "", "#8fa8ff", 3);
    },
    tim(g) {
      hinh(g, "M-38-2L-4-1", "", "#c2255c", 4);
      const t = "M8 15C-14 2-6-12 8-3C22-12 28 2 8 15Z";
      hinh(g, t, "#ff5c8a", "#c2255c");
      g.save();
      g.translate(26, 0);
      g.scale(0.9, 1);
      hinh(g, t, "#ff5c8a", "#c2255c");
      g.restore();
    },
    motmat(g) {
      hinh(g, "M-41 4L24-9M38-2L43-8", "", "#241a18", 4);
      hinh(g, "M22-8H42C43 6 38 14 31 14C24 14 21 4 22-8Z", "#2b2020", "#120c0c");
    },
    bay(g) {
      hinh(g, "M-42-8L-6-10M-42 2L-6 6", "", "#7a4a24", 5);
      hinh(g, "M8-11a13 13 0 1 0 .1 0ZM34-9a11 11 0 1 0 .1 0Z", "#9fe6ff", "#c98a2c", 5);
      hinh(g, "M2-3L8-7M29-2L34-6", "", "#ffffff", 3);
    },
    cao(g) {
      hinh(g, "M-12-6L-20-32L0-18C12-22 26-22 34-16L46-30L45-2C44 10 36 18 24 20C8 20-8 12-12-6Z", "#ffffff", "#b03a2a");
      hinh(g, "M-15-24L-4-14L-10-8ZM42-22L34-12L42-6ZM2 0C8-4 13-3 16 3ZM26 3C30-3 35-3 40 0ZM18 12H26L22 17Z", "#e0452f", "");
    },
  };
  // Đồ đội đầu: gốc ở đỉnh đầu.
  const DOI = {
    vuong(g) {
      hinh(g, "M-27 8L-31-22L-14-8L0-30L14-8L31-22L27 8Z", "#ffd23f", "#a8641a");
      hinh(g, "M0-6a5 5 0 1 0 .1 0ZM-17-2a4 4 0 1 0 .1 0ZM17-2a4 4 0 1 0 .1 0Z", "#ff4d5e", "");
    },
    vang(g) {
      hinh(g, "M-32-18A32 9 0 1 0 32-18A32 9 0 1 0-32-18Z", "", "#fff6c2", 11);
      hinh(g, "M-32-18A32 9 0 1 0 32-18A32 9 0 1 0-32-18Z", "", "#ffc93a", 5);
    },
    tho(g) {
      hinh(g, "M-22 10C-40-30-34-62-22-60C-8-58-6-24-6 6ZM6 6C8-26 18-58 30-54C40-48 34-16 22 10Z", "#ffffff", "#a08aa8");
      hinh(g, "M-19 0C-29-26-27-48-22-48C-14-46-13-22-12 0ZM12 0C14-24 22-46 27-44C31-38 26-16 19 0Z", "#ffb3cf", "");
    },
    no(g) {
      hinh(g, "M-12 2C-24-22-50-26-48-4C-48 18-26 20-12 6C-2 20 22 20 22-2C22-24 0-20-12 2Z", "#ff6fae", "#b02a6a");
      hinh(g, "M-13-5a9 9 0 1 0 .1 0Z", "#ff9ccb", "#b02a6a");
    },
    sung(g) {
      hinh(g, "M-34 16C-52-2-50-28-34-38C-36-20-28-6-14 4ZM14 4C28-6 36-20 34-38C50-28 52-2 34 16Z", "#d8323f", "#5c0f1c");
    },
    noel(g) {
      hinh(g, "M-38 14C-34-24-10-42 16-38C36-34 46-14 50 4C36-8 34-8 38 14Z", "#e0302f", "#7c1016");
      hinh(g, "M-46 10C-46 2 46 2 46 10C48 22 44 24 40 24H-40C-46 24-48 20-46 10ZM50 0a10 10 0 1 0 .1 0Z", "#ffffff", "#a8b8c8");
    },
  };
  // Vẽ một người quay sang phải, chân ở (0, 0). c: cạnh khung hình; f: khung thứ mấy; tg: giờ để vẫy cánh.
  function veNguoi(g, a, nv, mac, f, c, tg, di) {
    const s = a.naturalHeight,
      k = c / 300,
      [x, y, q] = DAU[f],
      thuC = D.MAC.cuoi[mac?.cuoi],
      m = thuC && lay(mac.cuoi, thu),
      nhip = thuC ? Math.abs(Math.sin(tg * (di ? 0.22 : 0.05))) * (di ? 4 : 1.2) : 0,
      px = c / 115.4; // một điểm ảnh của bản đồ
    g.save();
    if (thuC) g.translate(0, -(thuC.ngoi + nhip) * px);
    g.save();
    g.scale(k, k);
    g.translate(-150, -276.9);
    if (CANH[mac?.canh] && f < 10) {
      const v = 1 + Math.sin(tg * 0.09) * 0.14;
      g.save();
      g.translate(x - 18, y + 68);
      g.save();
      g.translate(26, 0);
      g.scale(-0.72, v * 0.95);
      CANH[mac.canh](g);
      g.restore();
      g.scale(v, 1);
      CANH[mac.canh](g);
      g.restore();
    }
    g.drawImage(a, f * s, 0, s, s, 0, 0, 300, 300);
    g.translate(x, y);
    g.rotate(q);
    if (f < 10) KINH[mac?.kinh]?.(g);
    g.translate(0, 4 - (DINH[nv] || 47));
    DOI[mac?.dau]?.(g);
    g.restore();
    g.restore();
    if (m && xong(m)) {
      const r = 82 * px;
      g.drawImage(m, -r * 0.55, -r * thuC.day - nhip * 0.5 * px, r, r);
    }
  }
  function tao(cv) {
    const gMan = cv.getContext("2d"),
      nenCv = document.createElement("canvas"); // nền trời vẽ sẵn, dùng lại khi máy quay đứng yên
    let g = gMan,
      nenGiu = null;
    const dat = document.createElement("canvas"),
      gd = dat.getContext("2d");
    dat.width = W;
    dat.height = H;
    let b = D.BAN_DO.doi,
      ten = "doi",
      tl = 1,
      w = 0,
      h = 0,
      dpr = 1,
      t = 0,
      nhipVe = 1,
      rungMan = 0;
    const cam = { x: W / 2, y: 500, dx: W / 2, dy: 500, phong: 1, le: 0 }; // le: phần dưới màn hình bị bảng điều khiển che
    const hat = [],
      chu = [],
      vong = [],
      hoa = [], // hình nổ riêng của từng loại đạn
      thoiTiet = Array.from({ length: 46 }, () => [Math.random(), Math.random(), 0.4 + Math.random()]);
    let goQuay = 0; // góc cánh cối xay
    const la = Array.from({ length: 75 }, (_, i) => [Math.random(), Math.random(), 0.6 + Math.random() * 0.8, i % 3]); // vệt gió và lá bay: 22 × MucHinh.hat, cao nhất 3,4
    let canh = null; // dải chân dung đang chiếu
    const doCo = () => {
      dpr = MucHinh.net();
      w = innerWidth;
      h = innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      tl = Math.max(0.4, Math.min(1.15, Math.max(Math.min(w / 900, h / 560), Math.min(w / 640, h / 1300)))) * cam.phong;
    };
    addEventListener("resize", doCo);
    doCo();

    // ---------- Địa hình ----------
    function dungDat(map, m, hatSo) {
      nenGiu = null;
      canh = null;
      hoa.length = 0;
      ten = map;
      b = D.BAN_DO[map];
      const im = gd.createImageData(W, H),
        d = im.data,
        [m1, m2, m3, m4, m5] = b.dat.map(rgb),
        rn = PM.rung(hatSo * 7 + 3),
        nh = new Float32Array(64 * 64).map(() => rn());
      const on = (x, y) => {
        const i = x | 0,
          j = y | 0,
          u = x - i,
          v = y - j,
          q = (a, c) => nh[(c & 63) * 64 + (a & 63)];
        return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
      };
      for (let x = 0; x < W; x++) {
        let sau = 0,
          day = 0;
        for (let y = 0; y < H; y++) {
          const i = y * W + x;
          if (!m[i]) {
            sau = 0;
            continue;
          }
          if (!sau++) for (day = y; day < H && m[day * W + x];) day++;
          const vien = x < 2 || x > W - 3 || !m[i - 2] || !m[i + 2] || (y > 1 && !m[i - 2 * W]) || (y < H - 2 && !m[i + 2 * W]);
          const n1 = on(x / 22, y / 22),
            n2 = on(x / 7, y / 5),
            mep = 9 + n1 * 11;
          let c;
          if (vien) c = m5;
          else if (sau < mep) c = sau < mep * 0.55 ? m1 : n2 > 0.55 ? m1 : m2;
          else if (sau < mep + 4) c = m2;
          else {
            const k = Math.min(1, (sau - mep) / 230),
              s = n1 > 0.74 ? 1.16 : n2 > 0.86 ? 0.84 : 0.95 + n1 * 0.08;
            c = [0, 1, 2].map((j) => (m3[j] + (m4[j] - m3[j]) * k) * s);
          }
          const bong = vien || day >= H ? 1 : 0.62 + 0.38 * Math.min(1, (day - y) / 46),
            sang = sau < 5 && !vien ? 1.16 : 1; // bụng đảo tối dần, mép trên bắt nắng
          const o = i * 4;
          for (let j = 0; j < 3; j++) d[o + j] = c[j] * bong * sang;
          d[o + 3] = 255;
        }
      }
      gd.globalCompositeOperation = "source-over";
      gd.clearRect(0, 0, W, H);
      gd.putImageData(im, 0, 0);
      trangTri(m, rn);
    }
    let cay = []; // [{ x, y, c: hình đã vẽ sẵn }]
    function trangTri(m, rn) {
      // cỏ hoa, kẹo, xương rồng… chỉ để ngắm; đất dưới gốc bị đào thì mất
      cay = [];
      let gd;
      const ve = {
        co(x, y) {
          gd.strokeStyle = b.dat[1];
          gd.lineWidth = 2.4;
          gd.beginPath();
          for (const k of [-5, -1, 4]) {
            gd.moveTo(x + k, y + 2);
            gd.quadraticCurveTo(x + k, y - 7, x + k * 1.8, y - 11 - rn() * 4);
          }
          gd.stroke();
        },
        hoa(x, y) {
          const c = ["#ff6f91", "#ffd23f", "#ffffff", "#c77dff"][(rn() * 4) | 0];
          gd.strokeStyle = "#3f8a2e";
          gd.lineWidth = 2;
          gd.beginPath();
          gd.moveTo(x, y + 2);
          gd.lineTo(x, y - 13);
          gd.stroke();
          gd.fillStyle = c;
          for (let i = 0; i < 5; i++) {
            gd.beginPath();
            gd.arc(x + Math.cos(i * 1.257) * 3.6, y - 14 + Math.sin(i * 1.257) * 3.6, 2.9, 0, 7);
            gd.fill();
          }
          gd.fillStyle = "#ffb000";
          gd.beginPath();
          gd.arc(x, y - 14, 2.4, 0, 7);
          gd.fill();
        },
        cay(x, y, m1 = "#4fae46", m2 = "#2f7f3a") {
          const s = 0.8 + rn() * 0.5;
          gd.fillStyle = "#7b4f2e";
          gd.fillRect(x - 5 * s, y - 34 * s, 10 * s, 38 * s);
          for (const [dx, dy, r, c] of [
            [-15, -48, 20, m2],
            [15, -46, 19, m2],
            [0, -62, 25, m1],
            [-6, -68, 12, "rgb(255 255 255 / .16)"],
          ]) {
            gd.fillStyle = c;
            gd.beginPath();
            gd.arc(x + dx * s, y + dy * s, r * s, 0, 7);
            gd.fill();
          }
        },
        thong(x, y) {
          const s = 0.8 + rn() * 0.5;
          gd.fillStyle = "#6b4a35";
          gd.fillRect(x - 4, y - 14 * s, 8, 18 * s);
          for (let i = 0; i < 3; i++) {
            const r = (26 - i * 6) * s,
              yy = y - (12 + i * 17) * s;
            gd.fillStyle = "#3b7f6b";
            gd.beginPath();
            gd.moveTo(x - r, yy);
            gd.lineTo(x, yy - 28 * s);
            gd.lineTo(x + r, yy);
            gd.fill();
            gd.fillStyle = "#fff";
            gd.beginPath();
            gd.moveTo(x - r * 0.45, yy - 15 * s);
            gd.lineTo(x, yy - 28 * s);
            gd.lineTo(x + r * 0.45, yy - 15 * s);
            gd.fill();
          }
        },
        duaCan(x, y) {
          gd.lineCap = "round";
          gd.strokeStyle = "#8a5a33";
          gd.lineWidth = 8;
          gd.beginPath();
          gd.moveTo(x, y + 3);
          gd.quadraticCurveTo(x + 4, y - 34, x + 16, y - 62);
          gd.stroke();
          gd.strokeStyle = "#3f9d46";
          gd.lineWidth = 6;
          for (const a of [-2.9, -2.3, -1.2, -0.5, 0.1]) {
            gd.beginPath();
            gd.moveTo(x + 16, y - 62);
            gd.quadraticCurveTo(x + 16 + Math.cos(a) * 24, y - 78 + Math.sin(a) * 10, x + 16 + Math.cos(a) * 40, y - 54 + Math.sin(a) * 12);
            gd.stroke();
          }
          gd.lineCap = "butt";
        },
        xuong(x, y) {
          gd.lineCap = "round";
          gd.strokeStyle = "#4d9a55";
          gd.lineWidth = 13;
          gd.beginPath();
          gd.moveTo(x, y);
          gd.lineTo(x, y - 48);
          gd.stroke();
          gd.lineWidth = 9;
          gd.beginPath();
          gd.moveTo(x, y - 20);
          gd.lineTo(x + 16, y - 20);
          gd.lineTo(x + 16, y - 36);
          gd.moveTo(x, y - 28);
          gd.lineTo(x - 15, y - 28);
          gd.lineTo(x - 15, y - 42);
          gd.stroke();
          gd.lineCap = "butt";
        },
        gay(x, y) {
          gd.lineCap = "round";
          for (const [c, dash] of [
            ["#fff", []],
            ["#ff4d6d", [8, 9]],
          ]) {
            gd.strokeStyle = c;
            gd.lineWidth = 9;
            gd.setLineDash(dash);
            gd.beginPath();
            gd.moveTo(x, y + 3);
            gd.lineTo(x, y - 40);
            gd.arc(x + 11, y - 40, 11, Math.PI, Math.PI * 2.05);
            gd.stroke();
          }
          gd.setLineDash([]);
          gd.lineCap = "butt";
        },
        mut(x, y) {
          gd.strokeStyle = "#fff";
          gd.lineWidth = 4;
          gd.beginPath();
          gd.moveTo(x, y + 3);
          gd.lineTo(x, y - 34);
          gd.stroke();
          const c = ["#ff7ab8", "#7ad7ff", "#ffd35c"][(rn() * 3) | 0];
          gd.fillStyle = c;
          gd.beginPath();
          gd.arc(x, y - 44, 16, 0, 7);
          gd.fill();
          gd.strokeStyle = "#fff";
          gd.lineWidth = 3;
          gd.beginPath();
          for (let a = 0; a < 12; a += 0.3) gd.lineTo(x + Math.cos(a) * a * 1.15, y - 44 + Math.sin(a) * a * 1.15);
          gd.stroke();
        },
        nha(x, y) {
          const r = 44 + rn() * 26,
            c = 70 + rn() * 90;
          gd.fillStyle = "#232a5c";
          gd.fillRect(x - r / 2, y - c, r, c + 4);
          gd.fillStyle = "#38407c";
          gd.fillRect(x - r / 2, y - c, r, 5);
          for (let j = 12; j < c - 10; j += 15)
            for (let i = -r / 2 + 8; i < r / 2 - 8; i += 13)
              if (rn() < 0.6) {
                gd.fillStyle = rn() < 0.7 ? "#ffd76a" : "#7fe9ff";
                gd.fillRect(x + i, y - c + j, 7, 8);
              }
        },
        da(x, y) {
          gd.fillStyle = b.dat[3];
          gd.beginPath();
          gd.moveTo(x - 16, y + 3);
          gd.lineTo(x - 9, y - 16);
          gd.lineTo(x + 5, y - 22);
          gd.lineTo(x + 17, y + 3);
          gd.fill();
          gd.fillStyle = b.dat[0];
          gd.globalAlpha = 0.55;
          gd.beginPath();
          gd.moveTo(x - 9, y - 16);
          gd.lineTo(x + 5, y - 22);
          gd.lineTo(x + 1, y - 8);
          gd.fill();
          gd.globalAlpha = 1;
        },
      };
      Object.assign(ve, {
        anhDao: (x, y) => ve.cay(x, y, "#ffa9c9", "#ef7fab"),
        duongXi(x, y) {
          gd.lineCap = "round";
          gd.strokeStyle = "#2f8f4a";
          gd.lineWidth = 5;
          const n = 7,
            r = 30 + rn() * 26;
          for (let i = 0; i < n; i++) {
            const a = -2.8 + (i / (n - 1)) * 2.46;
            gd.beginPath();
            gd.moveTo(x, y + 2);
            gd.quadraticCurveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7);
            gd.stroke();
          }
          gd.lineCap = "butt";
        },
        phaLe(x, y) {
          for (const [d, c, r] of [
            [-11, 26, 7],
            [10, 34, 8],
            [0, 52, 10],
          ]) {
            const k = 0.8 + rn() * 0.4;
            gd.fillStyle = "#7f6bff";
            gd.beginPath();
            gd.moveTo(x + d - r, y + 3);
            gd.lineTo(x + d * 1.6 - r * 0.5, y - c * k * 0.8);
            gd.lineTo(x + d * 1.8, y - c * k);
            gd.lineTo(x + d + r, y + 3);
            gd.fill();
            gd.fillStyle = "#bdb2ff";
            gd.beginPath();
            gd.moveTo(x + d, y + 3);
            gd.lineTo(x + d * 1.8, y - c * k);
            gd.lineTo(x + d + r, y + 3);
            gd.fill();
          }
        },
        angTen(x, y) {
          gd.fillStyle = "#8d95c4";
          gd.fillRect(x - 3, y - 40, 6, 43);
          gd.fillRect(x - 13, y - 4, 26, 8);
          gd.save();
          gd.translate(x, y - 46);
          gd.rotate(-0.6);
          gd.fillStyle = "#e6eaff";
          gd.beginPath();
          gd.arc(0, -10, 24, 0.25, Math.PI - 0.25);
          gd.fill();
          gd.fillStyle = "#ff6b7d";
          gd.beginPath();
          gd.arc(0, -16, 4, 0, 7);
          gd.fill();
          gd.restore();
        },
        mo(x, y) {
          gd.fillStyle = "#6f6684";
          gd.beginPath();
          gd.moveTo(x - 15, y + 3);
          gd.lineTo(x - 15, y - 22);
          gd.arc(x, y - 22, 15, Math.PI, 0);
          gd.lineTo(x + 15, y + 3);
          gd.fill();
          gd.fillStyle = "#4b4460";
          gd.fillRect(x - 2, y - 28, 4, 18);
          gd.fillRect(x - 7, y - 23, 14, 4);
        },
        cayKho(x, y) {
          gd.lineCap = "round";
          gd.strokeStyle = "#2b2036";
          const nhanh = (a, b, r, d, n) => {
            const p = a + Math.cos(r) * d,
              q = b + Math.sin(r) * d;
            gd.lineWidth = n * 2.4;
            gd.beginPath();
            gd.moveTo(a, b);
            gd.lineTo(p, q);
            gd.stroke();
            if (n > 1) for (const k of [-0.55, 0.5]) nhanh(p, q, r + k + (rn() - 0.5) * 0.4, d * 0.72, n - 1);
          };
          nhanh(x, y + 3, -1.57, 34, 4);
          gd.lineCap = "butt";
        },
      });
      Object.assign(ve, {
        lua(x, y) {
          // bụi lúa chín
          for (const k of [-12, -4, 5, 13]) {
            const c = 26 + rn() * 14,
              n = k * 0.4 + 4;
            gd.strokeStyle = "#b98a1e";
            gd.lineWidth = 2.4;
            gd.beginPath();
            gd.moveTo(x + k * 0.5, y + 2);
            gd.quadraticCurveTo(x + k * 0.6, y - c * 0.6, x + k + n, y - c);
            gd.stroke();
            gd.fillStyle = "#ffdf6a";
            for (let i = 0; i < 4; i++) {
              gd.beginPath();
              gd.ellipse(x + k + n - i * 0.8 + (i & 1 ? 2 : -2), y - c + i * 4, 2.4, 3.6, 0.3, 0, 7);
              gd.fill();
            }
          }
        },
        coiXay(x, y) {
          // thân cối; cánh quay vẽ riêng theo gió
          gd.fillStyle = "#fff4dc";
          gd.beginPath();
          gd.moveTo(x - 25, y + 4);
          gd.lineTo(x - 15, y - 78);
          gd.lineTo(x + 15, y - 78);
          gd.lineTo(x + 25, y + 4);
          gd.fill();
          gd.fillStyle = "rgb(120 80 40 / .22)";
          gd.fillRect(x + 6, y - 76, 9, 78);
          gd.fillStyle = "#d8503c";
          gd.beginPath();
          gd.moveTo(x - 21, y - 76);
          gd.lineTo(x, y - 108);
          gd.lineTo(x + 21, y - 76);
          gd.fill();
          gd.fillStyle = "#7a4a2a";
          gd.beginPath();
          gd.roundRect(x - 8, y - 22, 16, 26, [8, 8, 0, 0]);
          gd.fill();
          gd.fillStyle = "#6ab8e0";
          gd.fillRect(x - 6, y - 52, 12, 13);
        },
        thachLy(x, y) {
          const c = ["#8ff0c8", "#ffe27a", "#9fd8ff", "#ff9f9f"][(rn() * 4) | 0],
            r = 17 + rn() * 9;
          gd.globalAlpha = 0.92;
          gd.fillStyle = c;
          gd.beginPath();
          gd.moveTo(x - r, y + 3);
          gd.bezierCurveTo(x - r, y - r * 2, x + r, y - r * 2, x + r, y + 3);
          gd.fill();
          gd.globalAlpha = 1;
          gd.fillStyle = "rgb(255 255 255 / .65)";
          gd.beginPath();
          gd.ellipse(x - r * 0.4, y - r * 0.95, r * 0.28, r * 0.15, -0.5, 0, 7);
          gd.fill();
        },
        cotDen(x, y) {
          gd.strokeStyle = "#5a2f28";
          gd.lineWidth = 6;
          gd.beginPath();
          gd.moveTo(x, y + 3);
          gd.lineTo(x, y - 84);
          gd.moveTo(x - 27, y - 78);
          gd.lineTo(x + 27, y - 78);
          gd.stroke();
          for (const [d, c] of [
            [-22, "#ff6a3c"],
            [22, rn() < 0.5 ? "#ffd23f" : "#ff8fb0"],
          ]) {
            gd.fillStyle = "rgb(255 220 130 / .3)";
            gd.beginPath();
            gd.arc(x + d, y - 56, 21, 0, 7);
            gd.fill();
            gd.fillStyle = c;
            gd.beginPath();
            gd.ellipse(x + d, y - 56, 12, 14, 0, 0, 7);
            gd.fill();
            gd.fillStyle = "#fff3b0";
            gd.beginPath();
            gd.ellipse(x + d, y - 55, 5, 8, 0, 0, 7);
            gd.fill();
            gd.fillStyle = "#5a2f28";
            gd.fillRect(x + d - 7, y - 73, 14, 4);
            gd.fillRect(x + d - 7, y - 43, 14, 4);
          }
        },
        nhaNgoi(x, y) {
          const r = 34 + rn() * 14;
          gd.fillStyle = "#5c3540";
          gd.fillRect(x - r, y - 44, r * 2, 48);
          gd.fillStyle = "#ffd36a";
          for (const d of [-r * 0.55, r * 0.55]) gd.fillRect(x + d - 8, y - 32, 16, 18);
          gd.fillStyle = "#3a1f28";
          gd.fillRect(x - 8, y - 30, 16, 34);
          gd.fillStyle = "#d8503c";
          gd.beginPath();
          gd.moveTo(x - r - 14, y - 40);
          gd.quadraticCurveTo(x - r + 4, y - 50, x - r + 10, y - 72);
          gd.lineTo(x + r - 10, y - 72);
          gd.quadraticCurveTo(x + r - 4, y - 50, x + r + 14, y - 40);
          gd.fill();
        },
        cotThu(x, y) {
          // cột thu lôi
          gd.fillStyle = "#4a5674";
          gd.fillRect(x - 12, y - 6, 24, 10);
          gd.fillStyle = "#8c9cc0";
          gd.fillRect(x - 3, y - 74, 6, 70);
          gd.fillStyle = "#ffe14a";
          gd.beginPath();
          gd.arc(x, y - 78, 8, 0, 7);
          gd.fill();
          gd.fillStyle = "#c6d2ec";
          for (const k of [-24, -38, -52]) gd.fillRect(x - 9, y + k, 18, 5);
        },
      });
      const bo = {
          coixay: ["lua", "lua", "coiXay", "lua", "hoa"],
          thach: ["thachLy", "mut", "thachLy", "gay"],
          longden: ["cotDen", "nhaNgoi", "cotDen"],
          matbao: ["da", "cotThu", "cayKho"],
          anhdao: ["anhDao", "co", "hoa", "anhDao"],
          rung: ["duongXi", "cay", "duongXi", "co"],
          vutru: ["phaLe", "angTen"],
          ma: ["mo", "cayKho", "mo"],
          doi: ["co", "hoa", "co", "cay"],
          dao: ["co", "hoa", "cay", "co"],
          cau: ["co", "co", "cay", "da"],
          tuyet: ["thong", "da", "thong"],
          samac: ["xuong", "da"],
          bien: ["duaCan", "da", "co"],
          lua: ["da", "da"],
          keo: ["gay", "mut", "hoa"],
          dem: ["nha", "nha"],
        }[ten],
        thua =
          {
            tuyet: 74,
            samac: 170,
            lua: 130,
            keo: 96,
            dem: 92,
            bien: 110,
            anhdao: 62,
            vutru: 105,
            ma: 88,
            coixay: 46,
            thach: 84,
            longden: 112,
            matbao: 100,
          }[ten] || 34;
      for (let x = 24; x < W - 20; x += thua * (0.55 + rn() * 0.9)) {
        const y = matDat(m, x | 0);
        if (y < 60) continue;
        const loai = bo[(rn() * bo.length) | 0];
        if (loai !== "co" && loai !== "hoa" && Math.abs(matDat(m, Math.min(W - 1, (x | 0) + 14)) - y) > 26) continue;
        const c = document.createElement("canvas");
        c.width = 150;
        c.height = 190;
        gd = c.getContext("2d");
        ve[loai](75, 180);
        cay.push({ x, y, c: coVien(c), quay: loai === "coiXay" });
      }
    }
    function coVien(c) {
      // tô bóng hình thành màu đậm rồi đặt lệch tám phía bên dưới, cho cùng nét với nhân vật
      const v = document.createElement("canvas"),
        a = v.getContext("2d"),
        ra = document.createElement("canvas"),
        k = ra.getContext("2d");
      v.width = ra.width = c.width;
      v.height = ra.height = c.height;
      a.drawImage(c, 0, 0);
      a.globalCompositeOperation = "source-in";
      a.fillStyle = "#2a1d30";
      a.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 8; i++) k.drawImage(v, Math.cos(i * 0.785) * 1.8, Math.sin(i * 0.785) * 1.8);
      k.drawImage(c, 0, 0);
      return ra;
    }
    const matDat = (m, x) => {
      for (let y = 0; y < H; y++) if (m[y * W + x]) return y;
      return -1;
    };
    function khoet(x, y, r) {
      cay = cay.filter((k) => {
        const mat = (k.x - x) ** 2 + (k.y + 3 - y) ** 2 < r * r;
        if (mat) tia(k.x, k.y - 14, b.dat[1], 9, 3.5);
        return !mat;
      });
      if (r <= 0) return;
      gd.globalCompositeOperation = "destination-out";
      gd.beginPath();
      gd.arc(x, y, r, 0, 7);
      gd.fill();
      gd.globalCompositeOperation = "source-atop";
      for (const [k, c] of [
        [r + 7, "rgb(0 0 0 / .22)"],
        [r + 1.5, b.dat[4]],
      ]) {
        gd.strokeStyle = c;
        gd.lineWidth = k === r + 7 ? 13 : 5;
        gd.beginPath();
        gd.arc(x, y, k, 0, 7);
        gd.stroke();
      }
      gd.globalCompositeOperation = "source-over";
    }

    // Đắp thêm một khối xôi: chỉ tô vào chỗ đang trống.
    function dapDat(x, y, r) {
      gd.save();
      gd.globalCompositeOperation = "destination-over";
      const tr = (k, c) => {
        gd.fillStyle = c;
        gd.beginPath();
        gd.arc(x, y, k, 0, 7);
        gd.fill();
      };
      gd.fillStyle = "#cdbb8c";
      for (let i = 0; i < r * 1.1; i++) {
        const a = i * 2.4,
          k = Math.sqrt(i / (r * 1.1)) * (r - 9);
        gd.beginPath();
        gd.ellipse(x + Math.cos(a) * k, y + Math.sin(a) * k, 4, 1.8, a, 0, 7);
        gd.fill();
      }
      tr(r - 4, "#f7f0dc");
      tr(r, b.dat[4]);
      gd.restore();
      tia(x, y, "#fffdf2", 26, 4);
    }

    // ---------- Hiệu ứng ----------
    const mauDan = (h) => PMNo.kieu(h)?.m[1] || "#ffd98a";
    const MAU_NO = {
      lua: ["#fff3b0", "#ff9d2e", "#e2401b"],
      doc: ["#eaffb0", "#8fdc3a", "#4a8f1f"],
      bang: ["#ffffff", "#9fe6ff", "#4aa8e8"],
      "": ["#fff6cf", "#ffc93c", "#ff7b2e"],
    };
    const DOM = new Map(),
      dom = (c) => {
        let k = DOM.get(c);
        if (!k) {
          k = document.createElement("canvas");
          k.width = k.height = 64;
          const a = k.getContext("2d"),
            q = a.createRadialGradient(32, 32, 0, 32, 32, 32);
          q.addColorStop(0, c);
          q.addColorStop(0.45, c);
          q.addColorStop(1, "rgb(0 0 0 / 0)");
          a.fillStyle = q;
          a.fillRect(0, 0, 64, 64);
          DOM.set(c, k);
        }
        return k;
      }; // đốm mờ vẽ sẵn, dùng cho khói, lửa, quầng sáng
    const quang = (c, x, y, r, a) => {
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = a;
      g.drawImage(dom(c), x - r, y - r, r * 2, r * 2);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
    };
    let chop = 0;
    const them = (o) => {
      if (hat.length < 420 * MucHinh.hat && Math.random() < MucHinh.hat) hat.push(o);
    };
    function no(x, y, r, loai = "", dan = "") {
      const k = PMNo.kieu(dan),
        m = (loai && MAU_NO[loai]) || k?.m || MAU_NO[""];
      if (k) hoa.push({ x, y, r, t: 0, k });
      vong.push({ x, y, r, t: 0, m });
      rungMan = Math.min(16, rungMan + r * 0.11);
      for (let i = 0; i < Math.min(34, r * 0.32); i++) {
        const a = Math.random() * 6.28,
          v = 1 + Math.random() * r * 0.07;
        them({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.5,
          g: 0.16,
          s: 3 + Math.random() * 5,
          c: i % 3 ? b.dat[2 + (i & 1)] : m[1],
          t: 0,
          d: 34 + Math.random() * 24,
          vuong: i % 3,
        });
      }
      if (r > 95) chop = Math.max(chop, Math.min(0.5, r / 330)); // nổ lớn thì loá màn hình
      for (let i = 0; i < Math.min(16, r * 0.16); i++) {
        const a = Math.random() * 6.28,
          v = r * (0.02 + Math.random() * 0.05);
        them({
          x: x + Math.cos(a) * r * 0.2,
          y: y + Math.sin(a) * r * 0.2,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 0.7,
          g: -0.02,
          can: 0.9,
          s: r * (0.16 + Math.random() * 0.2),
          c: m[1 + (i & 1)],
          t: 0,
          d: 15 + Math.random() * 15,
          lua: 1,
        });
      }
      for (let i = 0; i < Math.min(22, r * 0.2); i++) {
        const a = -Math.random() * 3.14,
          v = 2 + Math.random() * r * 0.09;
        them({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          g: 0.14,
          s: 2 + Math.random() * 2.5,
          c: m[i & 1],
          t: 0,
          d: 36 + Math.random() * 30,
          tan: 1,
        });
      }
      for (let i = 0; i < 11; i++) {
        const a = Math.random() * 6.28,
          v = Math.random() * r * 0.026;
        them({
          x: x + Math.cos(a) * r * 0.3,
          y: y + Math.sin(a) * r * 0.3,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 0.5,
          g: -0.008,
          s: r * (0.2 + Math.random() * 0.22),
          c: "rgb(90 80 84)",
          t: 0,
          d: 34 + Math.random() * 28,
          khoi: 1,
        });
      }
    }
    const bay = (x, y, c, lop = "") => chu.push({ x: x + (Math.random() - 0.5) * 18, y, c, lop, t: 0 });
    const tia = (x, y, c, n = 10, v = 2) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28;
        them({
          x,
          y,
          vx: Math.cos(a) * v * Math.random(),
          vy: Math.sin(a) * v * Math.random() - 1,
          g: 0.02,
          s: 2 + Math.random() * 4,
          c,
          t: 0,
          d: 26 + Math.random() * 20,
        });
      }
    };

    // ---------- Một khung hình ----------
    const sx = (x) => (x - cam.x) * tl + w / 2,
      sy = (y) => (y - cam.y) * tl + (h - cam.le) / 2;
    function nenNhanh() {
      const { x, y } = cam,
        c = nenGiu;
      if (!c || c.tl !== tl || nenCv.width !== cv.width || nenCv.height !== cv.height || Math.abs(c.x - x) + Math.abs(c.y - y) > 1) {
        nenGiu = { x, y, tl, t: -99 };
        if (nenCv.width !== cv.width || nenCv.height !== cv.height) Object.assign(nenCv, { width: cv.width, height: cv.height });
        return nen(); // máy quay đang chạy: vẽ thẳng, cất cũng không dùng lại được
      }
      if (t - c.t > 8) {
        // mây trôi rất chậm, sao nháy chậm: 8 nhịp vẽ lại một lần là đủ
        c.t = t;
        g = nenCv.getContext("2d", { alpha: false });
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        nen();
        g = gMan;
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(nenCv, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nen() {
      const q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, b.troi[0]);
      q.addColorStop(1, b.troi[1]);
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
      if (b.sao) {
        g.fillStyle = "#fff";
        for (const [x, y, s] of thoiTiet) {
          g.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 0.02 * s + x * 9));
          g.fillRect(x * w, y * h * 0.7, 2 * s, 2 * s);
        }
        g.globalAlpha = 1;
      }
      const mx = w * 0.76 - (cam.x - W / 2) * 0.05 * tl,
        my = h * 0.2;
      g.fillStyle = b.sao ? "#f4f0ff" : "rgb(255 250 214 / .95)";
      g.beginPath();
      g.arc(mx, my, Math.min(w, h) * 0.075, 0, 7);
      g.fill();
      quang(b.sao ? "#b9b4ff" : "#fff0b8", mx, my, Math.min(w, h) * (0.5 + Math.sin(t * 0.01) * 0.02), b.sao ? 0.16 : 0.17);
      if (b.may)
        for (let i = 0; i < 6; i++) {
          const s = 0.5 + ((i * 37) % 10) / 14,
            r = 26 * s * (0.6 + tl),
            x = ((((i * 331 + t * 0.12 * s - cam.x * 0.12) % (w + 320)) + w + 320) % (w + 320)) - 160,
            y = h * (0.07 + ((i * 53) % 34) / 100) - (cam.y - 450) * 0.05,
            q = g.createLinearGradient(0, y - r * 1.3, 0, y + r);
          q.addColorStop(0, "#fff");
          q.addColorStop(0.55, "#fff");
          q.addColorStop(1, b.troi[1]);
          g.fillStyle = q;
          g.globalAlpha = Math.min(1, 0.55 + b.may * 0.25);
          g.beginPath();
          for (const [a, c, k] of [
            [-1.5, 0.2, 0.8],
            [-0.5, -0.35, 1.1],
            [0.7, -0.15, 1],
            [1.7, 0.25, 0.75],
          ]) {
            g.moveTo(x + a * r + r * k, y + c * r);
            g.arc(x + a * r, y + c * r, r * k, 0, 7);
          }
          g.fill();
          g.globalAlpha = 1;
        }
      b.nui.forEach((c, i) => {
        const p = 0.14 + i * 0.13,
          cao = h * (0.62 + i * 0.085) - (cam.y - 450) * p * tl * 0.7,
          q = g.createLinearGradient(0, cao - h * 0.14, 0, cao + h * 0.2);
        q.addColorStop(0, c);
        q.addColorStop(1, b.troi[1]);
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w + 14; x += 14) {
          const u = (x + cam.x * p * tl) / (190 + i * 40) / (0.55 + tl * 0.6) + i * 2.3;
          g.lineTo(x, cao - (Math.sin(u) * 0.55 + Math.sin(u * 2.3 + i) * 0.28 + Math.abs(Math.sin(u * 0.7 + i)) * 0.5) * h * 0.13);
        }
        g.lineTo(w, h);
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = "rgb(255 255 255 / .22)";
        g.stroke();
      });
    }
    // Vệt gió và lá bay: nhìn là biết gió về bên nào, mạnh hay nhẹ.
    function veGio(v, n) {
      goQuay += (0.004 + Math.abs(v) * 0.006) * (v < 0 ? -1 : 1) * n;
      const m = Math.min(8, Math.abs(v));
      if (m < 0.3) return;
      g.lineCap = "round";
      const so = Math.ceil(22 * MucHinh.hat * Math.min(1, 0.3 + m / 6)),
        h_ = Math.sign(v),
        roi = [];
      g.globalAlpha = 0.42;
      g.strokeStyle = "#fff";
      g.lineWidth = 1.6;
      g.beginPath(); // gộp mọi vệt vào một nét vẽ cho nhẹ
      for (let i = 0; i < so; i++) {
        const l = la[i];
        l[0] += (h_ * (0.6 + m * 1.1) * l[2] * n) / w;
        l[1] += Math.sin(t * 0.03 + l[2] * 9) * 0.0008 * n;
        if (l[0] > 1.1 || l[0] < -0.1) {
          l[0] = v > 0 ? -0.1 : 1.1;
          l[1] = Math.random() * 0.75;
        }
        const x = l[0] * w,
          y = l[1] * h;
        if (l[3]) {
          g.moveTo(x, y);
          g.quadraticCurveTo(x - h_ * (6 + m * 5), y - 4, x - h_ * (14 + m * 11), y + 2);
        } else roi.push([x, y, l[2]]);
      }
      g.stroke();
      g.globalAlpha = 0.85;
      g.fillStyle = b.dat[0];
      g.beginPath();
      for (const [x, y, c] of roi) {
        const q = t * 0.05 * c + c * 7;
        g.moveTo(x + Math.cos(q) * 5.5 * c, y + Math.sin(q) * 5.5 * c);
        g.ellipse(x, y, 5.5 * c, 2.6 * c, q, 0, 7);
      }
      g.fill();
      g.globalAlpha = 1;
      g.lineCap = "butt";
    }
    const set = [],
      danhSet = (x, y) => {
        const p = [[x, y - 900]];
        for (let k = y - 840; k < y; k += 46) p.push([x + (Math.random() - 0.5) * 70, k]);
        p.push([x, y]);
        set.push({ p, t: 0 });
        chop = 0.45;
        rungMan = 14;
        tia(x, y, "#d9c2ff", 26, 6);
      };
    function veCot(c) {
      // cột trời: luồng sáng mờ hai mép, bên trong là vòng xoáy, bụi nắng hoặc tia sét nhỏ
      const X = sx(c.x),
        r = PM.COT_RONG * tl,
        y1 = sy(H),
        y0 = Math.min(0, sy(-400)),
        m = D.COT[c.l][2];
      if (X < -r * 2 || X > w + r * 2) return;
      const q = g.createLinearGradient(X - r, 0, X + r, 0);
      q.addColorStop(0, m + "00");
      q.addColorStop(0.18, m + "66");
      q.addColorStop(0.5, m + "2e");
      q.addColorStop(0.82, m + "66");
      q.addColorStop(1, m + "00");
      g.fillStyle = q;
      g.fillRect(X - r, y0, r * 2, y1 - y0);
      if (c.l === "loc") {
        g.strokeStyle = "rgb(255 255 255 / .75)";
        g.lineWidth = Math.max(2, 4 * tl);
        g.lineCap = "round";
        for (let i = 0; i < 30; i++) {
          const u = ((((i / 30) * 1300 - t * 3.2) % 1300) + 1300) % 1300,
            y = sy(u - 380),
            k = r * (0.62 + 0.3 * Math.sin(u * 0.011 + 1)),
            a = t * 0.16 + i * 1.7;
          g.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(i * 2.1));
          g.strokeStyle = i % 3 ? "#fff" : "#7fb9d8";
          g.beginPath();
          g.ellipse(X + Math.sin(u * 0.012 + t * 0.03) * r * 0.16, y, k, k * 0.24, 0, a, a + 3.7);
          g.stroke();
        }
        g.globalAlpha = 1;
        g.lineCap = "butt";
      } else if (c.l === "nang")
        for (let i = 0; i < 16; i++) {
          const u = (t * (1 + (i % 4) * 0.4) + i * 137) % 1200;
          quang("#fff2b0", X + Math.sin(i * 5.3 + t * 0.012) * r * 0.75, sy(H - u), (7 + (i % 3) * 4) * tl, 0.75);
        }
      else {
        g.strokeStyle = "#efe2ff";
        g.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const nh = Math.floor(t / 6 + i * 3),
            R = (k) => {
              const v = Math.sin(nh * 12.9 + k * 78.2 + i * 37.7) * 43758.5;
              return v - Math.floor(v);
            };
          if (R(1) > 0.55) continue;
          let y = sy(R(2) * 760 - 60);
          g.beginPath();
          for (let k = 0; k < 6; k++) {
            g.lineTo(X + (R(k + 5) - 0.5) * r * 1.5, y);
            y += 26 * tl;
          }
          g.stroke();
        }
      }
    }
    const KHUNG = { dung: [0, 1], di: [2, 3, 4, 5], ban: [6], dau: [7], vui: [8, 9], chet: [10] };
    function nguoi(o, v, tt) {
      const q = D.QUAI[o.quai],
        a = lay(q ? q.mo : o.nv || D.NHAN_VAT[0]),
        cao = (q ? q.cao : 74) * 1.56,
        k = KHUNG[v.pose] || KHUNG.dung,
        nhip = v.pose === "di" ? 7 : 26,
        f = k[((t / nhip) | 0) % k.length];
      if (v.an > 0 && o.phe !== tt.phe && v.hp > 0) return;
      const X = sx(v.x),
        nhun = q?.bay || v.lo ? Math.sin(t * 0.06 + o.id) * 7 : 0,
        Y = sy(v.y + nhun),
        c = cao * tl,
        ngoi = q || v.hp <= 0 ? 0 : D.MAC.cuoi[o.mac?.cuoi]?.ngoi || 0; // ngồi trên thú cưỡi thì người cao lên chừng này
      if (X < -c || X > w + c) return;
      g.save();
      g.translate(X, Y);
      if (!q?.bay) {
        g.fillStyle = "rgb(0 0 0 / .2)";
        g.beginPath();
        g.ellipse(0, 1, o.R * 0.95 * tl, 5 * tl, 0, 0, 7);
        g.fill();
      }
      if (v.hp <= 0) g.globalAlpha = Math.max(0, 1 - (v.mat || 0) / 50);
      else if (v.an > 0) g.globalAlpha = 0.45;
      if (v.ne) g.translate((Math.random() - 0.5) * 7 * tl, 0);
      g.save();
      g.rotate((v.nghieng || 0) * 0.8);
      g.scale(v.huong, 1);
      if (xong(a)) {
        const s = a.naturalHeight;
        if (q) g.drawImage(a, f * s, 0, s, s, -c / 2, -c * 0.923, c, c);
        else veNguoi(g, a, o.nv, v.hp > 0 ? o.mac : { ...o.mac, cuoi: "" }, f, c, t + o.id * 40, v.pose === "di");
        if (v.ne > 0) {
          g.translate(0, -ngoi * tl);
          g.globalCompositeOperation = "lighter";
          g.globalAlpha *= 0.45;
          g.drawImage(a, f * s, 0, s, s, -c / 2, -c * 0.923, c, c);
          g.globalCompositeOperation = "source-over";
          g.globalAlpha = 1;
        }
      }
      g.restore();
      if (!q && v.hp > 0 && v.pose !== "vui") {
        const goc_ = ((-v.goc * Math.PI) / 180) * v.huong;
        g.save();
        g.translate(v.huong * 10 * tl, (-25 - ngoi * 0.6) * tl);
        g.rotate(goc_);
        g.scale(v.huong, 1);
        manh(g, O_SUNG[D.SUNG[v.vk].sung], (10 - (v.giat || 0)) * tl, 0, 50 * tl);
        g.restore();
      }
      if (v.khien) {
        g.strokeStyle = "rgb(140 225 255 / .9)";
        g.lineWidth = 3;
        g.fillStyle = "rgb(140 225 255 / .2)";
        g.beginPath();
        g.arc(0, -o.R * tl, (o.R + 17 + Math.sin(t * 0.1) * 2) * tl, 0, 7);
        g.fill();
        g.stroke();
      }
      g.restore();
      if (v.hp <= 0) return;
      if (o.ban && !q) {
        const p = lay(o.ban, thu);
        if (xong(p)) {
          const s = 40 * tl,
            px = X - v.huong * 54 * tl,
            py = Y - (62 + ngoi) * tl + Math.sin(t * 0.07 + o.id * 2) * 5;
          g.save();
          g.translate(px, py);
          g.scale(-v.huong, 1);
          g.drawImage(p, -s / 2, -s / 2, s, s);
          g.restore();
        }
      }
      if (v.lua && Math.random() < nhipVe / 7)
        them({
          x: v.x + (Math.random() - 0.5) * o.R * 1.4,
          y: v.y - Math.random() * o.R * 1.6,
          vx: 0,
          vy: -1.2,
          g: -0.01,
          s: 5,
          c: "#ff8b2b",
          t: 0,
          d: 24,
        });
      if (v.doc && Math.random() < nhipVe / 10)
        them({
          x: v.x + (Math.random() - 0.5) * o.R * 1.4,
          y: v.y - Math.random() * o.R * 1.6,
          vx: 0,
          vy: -0.7,
          g: 0,
          s: 5,
          c: "#84cc2f",
          t: 0,
          d: 30,
        });
      // tên và máu nằm dưới chân, hiệu ứng nằm trên đầu
      const y1 = Y + (q?.bay ? 26 * tl : 0) + 12,
        r = Math.max(28, (q?.trum ? 66 : 34) * Math.max(0.75, tl)),
        ta = o.phe === tt.phe,
        y0 = Y - (q ? q.cao + 6 : 84 + ngoi) * tl - 8;
      g.textAlign = "center";
      if (q?.im) return;
      g.fillStyle = "rgb(20 18 40 / .8)";
      g.fillRect(X - r - 2, y1 - 2, r * 2 + 4, 10);
      g.fillStyle = "#fff";
      g.fillRect(X - r, y1, r * 2 * Math.max(0, v.hien / o.max), 6);
      g.fillStyle = ta ? "#4fd46a" : "#ff5a48";
      g.fillRect(X - r, y1, (r * 2 * v.hp) / o.max, 6);
      g.font = `700 ${q?.trum ? 14 : 12}px "Be Vietnam Pro", system-ui, sans-serif`;
      g.lineWidth = 3.5;
      g.strokeStyle = "rgb(20 18 40 / .8)";
      g.strokeText(o.ten, X, y1 + 21);
      g.fillStyle = o.id === tt.toi ? "#ffe066" : ta ? "#b9f3ff" : "#ffc2b8";
      g.fillText(o.ten, X, y1 + 21);
      const hu = Object.keys(D.TT).filter((k) => v[k] > 0);
      if (hu.length) {
        g.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
        const rong = hu.map((k) => g.measureText(D.TT[k][0]).width + 10);
        let x = X - rong.reduce((a, b) => a + b + 2, -2) / 2;
        hu.forEach((k, i) => {
          g.fillStyle = D.TT[k][1];
          g.beginPath();
          g.roundRect(x, y0 - 8, rong[i], 14, 7);
          g.fill();
          g.fillStyle = "#1c163a";
          g.fillText(D.TT[k][0], x + rong[i] / 2, y0 + 3);
          x += rong[i] + 2;
        });
      }
      if (o.id === tt.luot) {
        const n = Math.sin(t * 0.13) * 4;
        g.fillStyle = "#ffd23f";
        g.strokeStyle = "#7a4300";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(X - 11, y0 - 36 + n);
        g.lineTo(X + 11, y0 - 36 + n);
        g.lineTo(X, y0 - 23 + n);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }
    // Địch ở ngoài màn hình: một bong bóng nhỏ ở mép, có mặt và mũi tên chỉ hướng.
    function veChi(tt) {
      const R = 17,
        da = [];
      for (const o of tt.ng) {
        const v = tt.V.get(o.id);
        if (!v || v.hp <= 0 || o.phe === tt.phe || v.an > 0) continue;
        const X = sx(v.x),
          h_ = X < -10 ? -1 : X > w + 10 ? 1 : 0;
        if (!h_) continue;
        const x = h_ < 0 ? R + 14 : w - R - 14,
          q = D.QUAI[o.quai],
          a = lay(q ? q.mo : o.nv || D.NHAN_VAT[0]);
        let y = Math.max(118, Math.min(h - cam.le - 34, sy(v.y - o.R)));
        while (da.some(([k, z]) => k === h_ && Math.abs(z - y) < R * 2 + 2)) y += 6; // nhiều địch cùng phía thì xếp so le
        da.push([h_, y]);
        g.fillStyle = "#ff5a48";
        g.strokeStyle = "#fff";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + h_ * (R + 10), y);
        g.lineTo(x + h_ * (R - 3), y - 9);
        g.lineTo(x + h_ * (R - 3), y + 9);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = "#ffeae6";
        g.strokeStyle = "#ff5a48";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y, R, 0, 7);
        g.fill();
        g.save();
        g.clip();
        if (xong(a)) {
          const s = a.naturalHeight,
            [u, k, c] = q ? [0.12, 0.2, 0.76] : [0.27, 0.06, 0.48];
          g.drawImage(a, s * u, s * k, s * c, s * c, x - R, y - R, R * 2, R * 2);
        }
        g.restore();
        g.beginPath();
        g.arc(x, y, R, 0, 7);
        g.stroke();
      }
    }
    // Vệt màu sau viên đạn: lấy lại các điểm vừa bay qua trong đường đạn.
    function veVet(d) {
      const p = d.e.p,
        j = d.j * 2,
        dau = Math.max(0, j - 16);
      g.lineCap = "round";
      g.strokeStyle = mauDan(d.h);
      for (let i = dau; i <= j; i += 2) {
        const u = (i - dau + 2) / (j - dau + 2),
          cuoi = i === j;
        g.globalAlpha = u * 0.6;
        g.lineWidth = Math.max(1, 15 * d.to * u * tl);
        g.beginPath();
        g.moveTo(sx(p[i]), sy(p[i + 1]));
        g.lineTo(sx(cuoi ? d.x : p[i + 2]), sy(cuoi ? d.y : p[i + 3]));
        g.stroke();
      }
      g.lineCap = "butt";
      g.globalAlpha = 1;
    }
    // Dải chân dung lúc tung tuyệt chiêu: màn tối lại, người bên trái, súng bên phải, tên chiêu do #bang-ron viết ở giữa.
    function veCanh(n) {
      const c = canh;
      c.t += n;
      if (c.t > 62) return (canh = null);
      const mo = Math.min(1, c.t / 7, (62 - c.t) / 10),
        y = h * 0.27,
        cao = Math.min(150, h * 0.3) * mo,
        lech = cao * 0.28,
        truot = (1 - (1 - Math.min(1, c.t / 14)) ** 3) * 1 + c.t * 0.0012,
        kh = Math.min(cao * 1.75, w * 0.26);
      g.fillStyle = `rgb(18 10 40 / ${0.5 * mo})`;
      g.fillRect(0, 0, w, h);
      g.save();
      g.beginPath();
      g.moveTo(0, y - cao / 2 + lech);
      g.lineTo(w, y - cao / 2 - lech);
      g.lineTo(w, y + cao / 2 - lech);
      g.lineTo(0, y + cao / 2 + lech);
      g.closePath();
      const q = g.createLinearGradient(0, 0, w, 0);
      q.addColorStop(0, c.m[1]);
      q.addColorStop(0.5, c.m[2]);
      q.addColorStop(1, c.m[1]);
      g.fillStyle = q;
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = "#fff";
      g.stroke();
      g.clip();
      g.fillStyle = "rgb(255 255 255 / .22)";
      for (let i = 0; i < 16; i++) {
        const x = w - ((c.t * (16 + (i % 5) * 5) + i * 131) % (w + 260));
        g.fillRect(x, y - cao / 2 - lech + ((i * 47) % 100) * 0.01 * (cao + lech * 2), 120 + (i % 4) * 40, 2 + (i % 3));
      }
      const a = lay(c.anh);
      if (xong(a)) {
        const s = a.naturalHeight,
          [x0, y0, z] = c.quai ? [0.05, 0.1, 0.85] : [0.2, 0.04, 0.62];
        g.drawImage(a, s * x0, s * y0, s * z, s * z, w * (c.quai ? 0.1 : 0.14) * truot - kh * 0.35, y - kh * 0.45 + lech * 0.5, kh, kh);
      }
      if (!c.quai) manh(g, c.sung, w - w * 0.13 * truot, y - lech * 0.5, kh * 0.95, -0.25, 1);
      g.restore();
    }
    // tt: { ng, V (id → hình đang hiện), dan (đạn đang bay), ngam, luot, toi, phe }
    function ve(tt, dt) {
      const n = (nhipVe = Math.min(3, dt * 60));
      t += n;
      const giua = (a, z, lo, hi) => (hi - lo < z ? (lo + hi) / 2 : Math.max(lo + z / 2, Math.min(hi - z / 2, a)));
      const zw = w / tl;
      cam.le += ((tt.le || 0) - cam.le) * (1 - 0.8 ** n);
      const zh = (h - cam.le) / tl;
      const ta = tt.V.get(tt.toi),
        cho = ta && tt.tam ? (tt.tam + 24) / tl : 0; // đứng sát mép bản đồ thì chừa đủ chỗ để kéo ná ra sau lưng
      cam.dx = giua(cam.dx, zw, cho ? Math.min(-60, ta.x - cho) : -60, cho ? Math.max(W + 60, ta.x + cho) : W + 60);
      cam.dy = Math.max(-420 + zh / 2, Math.min(H + 40 - zh / 2, cam.dy));
      const k = 1 - 0.88 ** n;
      cam.x += (cam.dx - cam.x) * k;
      cam.y += (cam.dy - cam.y) * k;
      rungMan *= 0.86 ** n;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      nenNhanh();
      const cx = cam.x,
        cy = cam.y;
      if (rungMan > 0.4) {
        cam.x += (Math.random() - 0.5) * rungMan;
        cam.y += (Math.random() - 0.5) * rungMan;
      }
      for (const k of cay) {
        const X = sx(k.x - 75);
        if (X >= w || X <= -150 * tl) continue;
        g.drawImage(k.c, X, sy(k.y - 180), 150 * tl, 190 * tl);
        if (k.quay) {
          g.save();
          g.translate(sx(k.x), sy(k.y - 78));
          g.scale(tl, tl);
          g.rotate(goQuay);
          for (let i = 0; i < 4; i++) {
            g.rotate(Math.PI / 2);
            hinh(g, "M-3 0L-3-52H12V-12H3V0Z", "#fffdf5", "#2a1d30", 3);
            hinh(g, "M-3-24H12M-3-38H12", "", "#c9a878", 2);
          }
          hinh(g, "M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z", "#d8503c", "#2a1d30", 3);
          g.restore();
        }
      }
      g.drawImage(dat, sx(0), sy(0), W * tl, H * tl);
      if (["lua", "bien"].includes(ten) || b.kieu === "cau") {
        const y = sy(H - 34);
        g.fillStyle = ten === "lua" ? "rgb(255 90 20 / .85)" : "rgb(40 150 220 / .7)";
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, y + Math.sin(x / 40 + t * 0.04) * 4 * tl + Math.sin(x / 17 - t * 0.03) * 2);
        g.lineTo(w, h);
        g.fill();
      } else {
        const y = sy(H - 6),
          r = Math.max(16, 34 * tl);
        g.fillStyle = b.sao ? "#4a4590" : ten === "keo" ? "#fff0f8" : "#fff";
        for (const [k, a] of [
          [0.5, 0.55],
          [0, 1],
        ]) {
          g.globalAlpha = a;
          g.beginPath();
          const lui = (((cam.x * tl * (1 - k * 0.3) + t * (0.2 + k * 0.3)) % (r * 1.5)) + r * 1.5) % (r * 1.5);
          for (
            let x = -lui - r * 1.5, i = Math.floor((cam.x * tl * (1 - k * 0.3) + t * (0.2 + k * 0.3)) / (r * 1.5));
            x < w + r * 2;
            x += r * 1.5, i++
          ) {
            const q = r * (0.85 + ((((i * 7919) % 5) + 5) % 5) / 9);
            g.moveTo(x + q, y - k * r * 0.9 + r * 0.5);
            g.arc(x, y - k * r * 0.9 + r * 0.5, q, 0, 7);
          }
          g.rect(0, y - k * r * 0.9 + r * 0.5, w, h);
          g.fill();
        }
        g.globalAlpha = 1;
      } // biển mây
      veGio(tt.gio || 0, n);
      if (tt.cot) veCot(tt.cot);
      for (const o of tt.ng) {
        const v = tt.V.get(o.id);
        if (v) {
          v.hien += (v.hp - v.hien) * 0.05 * n;
          if (v.hien < v.hp) v.hien = v.hp;
          if (v.hp <= 0) v.mat = (v.mat || 0) + n;
          if (v.ne > 0) v.ne -= n;
          if (v.giat > 0) v.giat = Math.max(0, v.giat - n * 0.8);
          if (v.hp > 0 || v.mat < 50) nguoi(o, v, tt);
        }
      }
      for (const c of tt.thung?.values() || []) {
        // thùng tiếp tế, đang rơi thì có dù
        const X = sx(c.x),
          Y = sy(c.y),
          z = 34 * tl,
          m = D.THUNG[c.l][1];
        if (c.y < c.yd) {
          g.fillStyle = m;
          g.strokeStyle = "#fff";
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(X, Y - z * 1.9, z * 0.95, Math.PI, 0);
          g.closePath();
          g.fill();
          for (const k of [-0.95, 0, 0.95]) {
            g.moveTo(X + k * z, Y - z * 1.9);
            g.lineTo(X, Y - z);
          }
          g.stroke();
        }
        g.fillStyle = m;
        g.strokeStyle = "#3a2350";
        g.lineWidth = Math.max(1.5, 2.5 * tl);
        g.beginPath();
        g.roundRect(X - z / 2, Y - z, z, z, 6 * tl);
        g.fill();
        g.stroke();
        g.fillStyle = "#fff";
        g.fillRect(X - z * 0.09, Y - z, z * 0.18, z);
        g.fillRect(X - z / 2, Y - z * 0.62, z, z * 0.18);
        if (Math.random() < nhipVe / 26) tia(c.x, c.y - 20, m, 1, 1.4);
      }
      for (const e of tt.hen?.values() || []) {
        // trứng hẹn giờ: vòng tròn là tầm nổ, số là còn mấy lượt
        const X = sx(e.x),
          Y = sy(e.y),
          z = 40 * tl,
          gap = e.con < 2;
        g.globalAlpha = gap ? 0.4 + 0.3 * Math.sin(t * 0.25) : 0.3;
        g.strokeStyle = "#ff5a48";
        g.lineWidth = 2.5;
        g.setLineDash([9, 7]);
        g.beginPath();
        g.arc(X, Y, e.r * tl, 0, 7);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
        manh(g, O_DAN[e.dan], X, Y - z * 0.36, z * (gap ? 1 + 0.08 * Math.sin(t * 0.4) : 1));
        g.textAlign = "center";
        g.font = '800 15px "Be Vietnam Pro", system-ui, sans-serif';
        g.lineWidth = 4;
        g.strokeStyle = "rgb(35 16 30 / .9)";
        g.strokeText(e.con, X, Y - z * 0.95);
        g.fillStyle = "#ffe066";
        g.fillText(e.con, X, Y - z * 0.95);
      }
      if (tt.vet) {
        g.fillStyle = "#ff4d4d";
        g.globalAlpha = 0.5;
        for (let i = 0; i < tt.vet.length; i += 4) {
          g.beginPath();
          g.arc(sx(tt.vet[i]), sy(tt.vet[i + 1]), Math.max(1.5, 3 * tl), 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      if (tt.ngam) {
        g.fillStyle = "#fff";
        tt.ngam.forEach(([x, y], i, m) => {
          g.globalAlpha = 0.95 - (i / m.length) * 0.7;
          g.beginPath();
          g.arc(sx(x), sy(y), Math.max(1.6, 3.6 * tl), 0, 7);
          g.fill();
        });
        g.globalAlpha = 1;
      }
      if (ta && tt.luot === tt.toi) {
        // bong bóng quanh mình: chỗ đặt tay để kéo, đang kéo thì nở ra bằng tầm kéo hết cỡ
        const X = sx(ta.x),
          Y = sy(ta.y - 30),
          r = tt.keo ? tt.keo.dai : 62 + Math.sin(t * 0.07) * 4,
          q = g.createRadialGradient(X, Y, r * 0.5, X, Y, r);
        q.addColorStop(0, "rgb(255 255 255 / 0)");
        q.addColorStop(0.85, "rgb(255 255 255 / .13)");
        q.addColorStop(1, "rgb(255 255 255 / .42)");
        g.fillStyle = q;
        g.beginPath();
        g.arc(X, Y, r, 0, 7);
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = "rgb(255 255 255 / .75)";
        g.stroke();
        if (tt.truoc) {
          // chỗ thả tay lần trước
          const a = (tt.truoc.goc * Math.PI) / 180,
            l = (tt.tam * tt.truoc.luc) / 100;
          g.setLineDash([5, 5]);
          g.beginPath();
          g.arc(X - tt.truoc.huong * Math.cos(a) * l, Y + Math.sin(a) * l, 13, 0, 7);
          g.stroke();
          g.setLineDash([]);
        }
      }
      const vk = tt.keo && ta;
      if (vk) {
        // dây ná: đầu dây ở phía ngược hướng bắn, vòng cung là lực, vạch trắng là lực lần trước
        const X = sx(vk.x),
          Y = sy(vk.y - 30),
          a = (vk.goc * Math.PI) / 180,
          l = (tt.keo.dai * tt.keo.luc) / 100,
          px = X - vk.huong * Math.cos(a) * l,
          py = Y + Math.sin(a) * l,
          mau = tt.keo.luc > 80 ? "#ff5a48" : tt.keo.luc > 45 ? "#ffd23f" : "#7fe07a",
          R = 52,
          dau = -Math.PI / 2;
        g.lineCap = "round";
        for (const [c, r] of [
          ["rgb(28 22 58 / .7)", 11],
          [mau, 6],
        ]) {
          g.strokeStyle = g.fillStyle = c;
          g.lineWidth = r;
          g.beginPath();
          g.moveTo(X, Y);
          g.lineTo(px, py);
          g.stroke();
          g.beginPath();
          g.arc(px, py, r + 5, 0, 7);
          g.fill();
        }
        g.lineCap = "butt";
        g.lineWidth = 8;
        g.strokeStyle = "rgb(28 22 58 / .55)";
        g.beginPath();
        g.arc(X, Y, R, 0, 7);
        g.stroke();
        g.strokeStyle = mau;
        g.beginPath();
        g.arc(X, Y, R, dau, dau + (tt.keo.luc / 100) * 6.283);
        g.stroke();
        if (tt.keo.truoc) {
          const u = dau + (tt.keo.truoc / 100) * 6.283;
          g.strokeStyle = "#fff";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(X + Math.cos(u) * (R - 8), Y + Math.sin(u) * (R - 8));
          g.lineTo(X + Math.cos(u) * (R + 8), Y + Math.sin(u) * (R + 8));
          g.stroke();
        }
      }
      for (const d of tt.dan) {
        if (d.h !== "bay") veVet(d);
        if (d.h !== "bay") quang(mauDan(d.h), sx(d.x), sy(d.y), 34 * d.to * tl, 0.55);
        if (d.h === "bay") {
          g.save();
          g.translate(sx(d.x), sy(d.y));
          g.rotate(d.a);
          g.fillStyle = "#fff";
          g.strokeStyle = "#4a6a9a";
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(20 * tl, 0);
          g.lineTo(-16 * tl, -12 * tl);
          g.lineTo(-8 * tl, 0);
          g.lineTo(-16 * tl, 12 * tl);
          g.closePath();
          g.fill();
          g.stroke();
          g.restore();
        } else if (String(d.h).startsWith("thu:")) {
          const p = lay(d.h.slice(4), thu),
            s = 52 * d.to * tl;
          if (xong(p)) {
            g.save();
            g.translate(sx(d.x), sy(d.y));
            g.rotate(t * 0.2);
            g.drawImage(p, -s / 2, -s / 2, s, s);
            g.restore();
          }
        } else manh(g, O_DAN[d.h], sx(d.x), sy(d.y), 36 * d.to * tl, d.h in BAY_THEO ? d.a + BAY_THEO[d.h] : t * 0.22);
        if (t % 2 < n) them({ x: d.x, y: d.y, vx: 0, vy: 0, g: 0, s: 5 * d.to, c: "rgb(255 255 255)", t: 0, d: 20, khoi: 1 });
        if (d.h !== "bay") them({ x: d.x, y: d.y, vx: 0, vy: 0, g: 0, s: 9 * d.to, c: mauDan(d.h), t: 0, d: 13, lua: 1 });
      }
      for (let i = vong.length - 1; i >= 0; i--) {
        const v = vong[i];
        v.t += n;
        const u = v.t / 22;
        if (u >= 1) {
          vong.splice(i, 1);
          continue;
        }
        const r = v.r * (0.35 + 0.8 * (1 - (1 - u) ** 3)) * tl,
          X = sx(v.x),
          Y = sy(v.y);
        g.globalAlpha = 1 - u;
        const q = g.createRadialGradient(X, Y, 0, X, Y, r);
        q.addColorStop(0, v.m[0]);
        q.addColorStop(0.55, v.m[1]);
        q.addColorStop(1, v.m[2]);
        g.fillStyle = q;
        g.beginPath();
        g.arc(X, Y, r * (1 - u * 0.35), 0, 7);
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 5 * (1 - u);
        g.beginPath();
        g.arc(X, Y, r * 1.2, 0, 7);
        g.stroke();
        g.globalAlpha = 1;
      }
      for (let i = hat.length - 1; i >= 0; i--) {
        const p = hat[i];
        p.t += n;
        if (p.t >= p.d) {
          hat.splice(i, 1);
          continue;
        }
        p.x += p.vx * n;
        p.y += p.vy * n;
        p.vy += p.g * n;
        const u = 1 - p.t / p.d;
        g.globalAlpha = p.khoi ? u * 0.42 : Math.min(1, u * 2);
        g.fillStyle = p.c;
        const s = p.s * tl * (p.khoi ? 1.5 - u * 0.5 : 1);
        if (p.can) {
          p.vx *= p.can ** n;
          p.vy *= p.can ** n;
        }
        if (p.khoi) g.drawImage(dom(p.c), sx(p.x) - s * 1.3, sy(p.y) - s * 1.3, s * 2.6, s * 2.6);
        else if (p.lua) quang(p.c, sx(p.x), sy(p.y), s * (1.7 - u * 0.5), u);
        else if (p.tan) {
          g.globalCompositeOperation = "lighter";
          g.strokeStyle = p.c;
          g.lineWidth = s;
          g.beginPath();
          g.moveTo(sx(p.x), sy(p.y));
          g.lineTo(sx(p.x - p.vx * 2.6), sy(p.y - p.vy * 2.6));
          g.stroke();
          g.globalCompositeOperation = "source-over";
        } else if (p.vuong) g.fillRect(sx(p.x) - s / 2, sy(p.y) - s / 2, s, s);
        else {
          g.beginPath();
          g.arc(sx(p.x), sy(p.y), s, 0, 7);
          g.fill();
        }
      }
      g.globalAlpha = 1;
      for (let i = hoa.length - 1; i >= 0; i--) {
        const o = hoa[i],
          u = (o.t += n) / 36;
        if (u >= 1) {
          hoa.splice(i, 1);
          continue;
        }
        g.save();
        g.translate(sx(o.x), sy(o.y));
        g.scale(o.r * tl * 1.25, o.r * tl * 1.25); // to hơn vùng trúng đạn một chút cho dễ nhìn
        g.globalAlpha = Math.min(1, (1 - u) * 2.6);
        g.lineJoin = "round";
        o.k.ve(g, u);
        g.restore();
      }
      for (let i = set.length - 1; i >= 0; i--) {
        const e = set[i];
        e.t += n;
        if (e.t > 18) {
          set.splice(i, 1);
          continue;
        }
        g.globalAlpha = 1 - e.t / 18;
        g.lineJoin = "round";
        for (const [c, k] of [
          ["#a26bff", 13],
          ["#fff", 5],
        ]) {
          g.strokeStyle = c;
          g.lineWidth = k * tl;
          g.beginPath();
          for (const [x, y] of e.p) g.lineTo(sx(x), sy(y));
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      if (chop > 0.01) {
        g.globalAlpha = chop;
        g.fillStyle = "#fff6dc";
        g.fillRect(0, 0, w, h);
        g.globalAlpha = 1;
        chop *= 0.8 ** n;
      }
      if (b.mua) {
        const v = (tt.gio || 0) * 2.2;
        g.strokeStyle = "rgb(214 232 255 / .5)";
        g.lineWidth = 1.4;
        g.beginPath();
        for (const p of thoiTiet) {
          p[1] += 0.026 * p[2] * n;
          if (p[1] > 1.05) {
            p[1] = -0.05;
            p[0] = Math.random();
          }
          const x = (((p[0] * w + v * p[1] * 12) % w) + w) % w;
          g.moveTo(x, p[1] * h);
          g.lineTo(x - v, p[1] * h - 17 * p[2]);
        }
        g.stroke();
      }
      if (b.tuyet || b.tan) {
        g.fillStyle = b.tuyet ? "#fff" : "#ffb35c";
        for (const p of thoiTiet) {
          p[1] += (b.tuyet ? 0.0014 : -0.0016) * p[2] * n;
          p[0] += (tt.gio || 0) * 0.0002 * n + Math.sin(t * 0.02 + p[2] * 9) * 0.0004;
          if (p[1] > 1) p[1] = 0;
          if (p[1] < 0) p[1] = 1;
          p[0] = (p[0] + 1) % 1;
          g.globalAlpha = 0.8;
          g.beginPath();
          g.arc(p[0] * w, p[1] * h, 2.1 * p[2], 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      if (tt.luot === tt.toi && !tt.mu && tt.toi !== undefined) veChi(tt);
      if (canh) veCanh(n);
      if (tt.mu && ta) {
        const X = sx(ta.x),
          Y = sy(ta.y - 30),
          r = 260 * tl,
          q = g.createRadialGradient(X, Y, r * 0.45, X, Y, r);
        q.addColorStop(0, "rgb(30 28 40 / 0)");
        q.addColorStop(1, "rgb(30 28 40 / .97)");
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
      } // bị mù: khói che hết, chỉ chừa quanh mình
      g.textAlign = "center";
      for (let i = chu.length - 1; i >= 0; i--) {
        const c = chu[i];
        c.t += n;
        if (c.t > 66) {
          chu.splice(i, 1);
          continue;
        }
        const to = (c.lop === "chi" || c.lop === "dep" ? 27 : c.lop === "to" ? 30 : 21) * Math.min(1, 0.5 + c.t / 9);
        g.globalAlpha = Math.min(1, (66 - c.t) / 20);
        g.font = `800 ${to}px "Be Vietnam Pro", system-ui, sans-serif`;
        g.lineWidth = 5;
        g.lineJoin = "round";
        g.strokeStyle = "rgb(35 16 30 / .9)";
        const X = sx(c.x),
          Y = sy(c.y) - c.t * 0.75;
        g.strokeText(c.c, X, Y);
        g.fillStyle =
          { dep: "#ffb0f0", hoi: "#8df08a", chi: "#ffdf3f", lua: "#ffa64a", doc: "#bdf05a", khien: "#a9ecff", to: "#ffe066" }[c.lop] ||
          "#fff";
        g.fillText(c.c, X, Y);
      }
      g.globalAlpha = 1;
      cam.x = cx;
      cam.y = cy;
      MucHinh.hau(g);
    }
    return {
      cam,
      ve,
      dungDat,
      khoet,
      dapDat,
      no,
      bay,
      tia,
      set: danhSet,
      canh: (o) => {
        const q = D.QUAI[o.quai],
          v = D.SUNG[o.vk];
        canh = { t: 0, m: PMNo.kieu(v.dan).m, quai: !!q, anh: q ? q.mo : o.nv || D.NHAN_VAT[0], sung: O_SUNG[v.sung] };
      },
      doCo,
      rung: (v) => {
        rungMan = v;
      },
      get tl() {
        return tl;
      },
      get w() {
        return w;
      },
      get h() {
        return h;
      },
      raMan: (x, y) => [sx(x), sy(y)],
      toi: (px, py) => [(px - w / 2) / tl + cam.x, (py - (h - cam.le) / 2) / tl + cam.y],
    };
  }
  // Cả người đang mặc đồ, cưỡi thú, để xem trước.
  function hinhNguoi(nv, mac, co) {
    const cv = document.createElement("canvas"),
      g = cv.getContext("2d"),
      a = lay(nv),
      thuC = D.MAC.cuoi[mac.cuoi] ? lay(mac.cuoi, thu) : a,
      ve = () => {
        if (!xong(a) || !xong(thuC)) return;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, co * 2, co * 2);
        g.translate(co, co * 1.94);
        veNguoi(g, a, nv, mac, 0, co * 1.5, 0);
      };
    cv.width = cv.height = co * 2;
    ve();
    for (const x of new Set([a, thuC])) if (!xong(x)) x.addEventListener("load", ve, { once: true });
    return cv;
  }
  // Hình trong bảng chọn: nhân vật (khung đầu), súng, đạn, bạn đồng hành.
  function oHinh(loai, k, co = 64) {
    const c = document.createElement("canvas"),
      g = c.getContext("2d"),
      laThu = loai === "ban" || loai === "cuoi";
    c.width = c.height = co * 2;
    const mon = { canh: CANH, kinh: KINH, dau: DOI }[loai]?.[k];
    if (mon) {
      const [x, y, l] = { canh: [1.62, 1.18, 1.6], kinh: [0.98, 1, 1.9], dau: [0.97, 1.3, 1.6] }[loai];
      g.translate(co * x, co * y);
      g.scale((co * l) / 100, (co * l) / 100);
      mon(g);
      return c;
    }
    const a = lay(loai === "nv" || laThu ? k : "do", laThu ? thu : goc),
      ve = () => {
        g.clearRect(0, 0, co * 2, co * 2);
        if (loai === "nv") {
          const s = a.naturalHeight,
            [x, y, c] = k.startsWith("mini_") ? [0.27, 0.06, 0.48] : [0.12, 0.2, 0.76];
          g.drawImage(a, s * x, s * y, s * c, s * c, 0, 0, co * 2, co * 2);
        } else if (laThu) g.drawImage(a, 0, 0, co * 2, co * 2);
        else {
          const o = loai === "sung" ? O_SUNG[D.SUNG[k].sung] : O_DAN[D.SUNG[k].dan];
          manh(g, o, co, co, co * 2);
        }
      };
    xong(a) ? ve() : a.addEventListener("load", ve, { once: true });
    return c;
  }
  return { tao, oHinh, hinhNguoi, lay };
})();
