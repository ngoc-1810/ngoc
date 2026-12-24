// Khu Vườn: hình người, vẽ trong ô 80×110. nguoiVuon(canh) là người làm vườn mặc theo tủ đồ, khach(i) là khách thứ i trong D.KHACH.
(() => {
  const V = VMVe,
    D = VMD,
    { NET, tron, d, la, dam } = V.net,
    net = (p, m, w = 2.2) =>
      `<path d="${p}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    // nét màu có viền ngoài, cho tay, chân, gậy
    ong = (p, m, w = 6) => net(p, NET, w + 4) + net(p, m, w),
    bong5 = (x, y, r, m, nhi = "#ffd23f") =>
      [0, 72, 144, 216, 288]
        .map((g) => tron(x + r * Math.sin((g * Math.PI) / 180), y - r * Math.cos((g * Math.PI) / 180), r * 0.72, m, 0))
        .join("") + tron(x, y, r * 0.5, nhi, 0),
    trang = (x, y, r, m) => d(`M${x} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y}A${r * 0.8} ${r * 0.8} 0 0 1 ${x} ${y - r}Z`, m);
  const TRUOC = "M14 40C10 14 30 8 42 10 62 8 70 24 66 42 60 34 56 28 50 26 44 32 28 34 20 32 18 36 16 38 14 40Z";
  // Tóc: [phần sau đầu, phần trước mặt]
  const TOC = {
    ngan: (t) => ["", d(TRUOC, t)],
    dai: (t) => [d("M17 36C10 58 16 74 23 72L24 44ZM63 36C70 58 64 74 57 72L56 44Z", t), d(TRUOC, t)],
    buoi: (t) => [tron(18, 16, 9, t) + tron(62, 16, 9, t), d(TRUOC, t)],
    duoi: (t) => [d("M58 18C80 14 84 42 72 62 70 48 66 38 56 32Z", t), d(TRUOC, t)],
    xoan: (t) => [
      [14, 26, 38, 52, 64].map((x, i) => tron(x, [32, 17, 11, 16, 31][i], 11, t)).join("") + tron(14, 46, 8, t) + tron(66, 46, 8, t),
      [22, 33, 45, 57].map((x, i) => tron(x, [27, 22, 22, 27][i], 7.5, t)).join(""),
    ],
    dung: (t) => ["", d("M13 40 8 26 19 26 16 9 30 16 38 1 46 15 62 7 60 24 73 25 66 41C60 32 52 28 40 30 28 28 20 33 13 40Z", t)],
    truc: (t) => ["", d("M32 21Q34 6 40 4 46 6 48 21 40 17 32 21Z", t) + tron(16, 30, 5, t) + tron(64, 30, 5, t)], // ba chỏm
  };
  const NON = {
    khong: () => "",
    rom: () =>
      d("M12 24Q40 4 68 24 40 14 12 24Z", "#f2c860") +
      d("M24 18Q26 0 40 0 54 0 56 18 40 11 24 18Z", "#f7d983") +
      net("M25 15Q40 8 55 15", "#ff6f86", 3),
    la: () => d("M4 25 40-10 76 25Q40 13 4 25Z", "#f5e3b4") + net("M22 13Q40 6 58 13M31 3Q40 0 49 3", "#cfae6c", 1.8),
    hoa: () =>
      [14, 25, 40, 55, 66]
        .map((x, i) =>
          bong5(x, [24, 14, 10, 14, 24][i], 5.5, ["#ff86ad", "#ffd84a", "#fff", "#b98cf0", "#ff86ad"][i], i === 1 ? "#ff8a3a" : "#ffd23f"),
        )
        .join(""),
    ech: () =>
      d("M13 30C13 8 26 4 40 4 54 4 67 8 67 30 50 20 30 20 13 30Z", "#6cc04a") +
      [25, 55].map((x) => tron(x, 5, 7.5, "#6cc04a") + tron(x, 4, 4, "#fff", 0) + tron(x, 4, 2, "#3a2030", 0)).join("") +
      net("M33 15Q40 19 47 15", NET, 2),
    mien: () =>
      d("M20 20 17 1 29 10 40-5 51 10 63 1 60 20Q40 13 20 20Z", "#ffd23f") +
      tron(40, 9, 3.4, "#ff5470") +
      tron(27, 13, 2.4, "#5ac8ff", 0) +
      tron(53, 13, 2.4, "#5ac8ff", 0),
    phu: () =>
      d("M26 17C28 4 34-14 56-18 48-8 54 4 56 17Q40 11 26 17Z", "#6b4fc0") +
      d("M6 26Q40 6 74 26 40 16 6 26Z", "#7d60d6") +
      net("M27 13Q40 7 55 13", "#ffd23f", 3.4),
    meo: () => d("M16 27 13 3 32 13ZM64 27 67 3 48 13Z", "#ffb3c7") + d("M19 19 18 10 26 14ZM61 19 62 10 54 14Z", "#ff7a9c", 0),
    nam: () =>
      d("M6 26C6 2 24-12 40-12 56-12 74 2 74 26 54 16 26 16 6 26Z", "#e2453c") +
      [
        [22, 8, 5],
        [40, -2, 5.5],
        [58, 9, 4.5],
        [38, 12, 3.4],
      ]
        .map(([x, y, r]) => tron(x, y, r, "#fff6e6", 0))
        .join(""),
    len: () =>
      d("M14 26C12 4 26-4 40-4 54-4 68 4 66 26 50 17 30 17 14 26Z", "#4f8fe0") +
      net("M13 25Q40 11 67 25", "#ffffff", 6) +
      net("M28 0 25 14M40-3V11M52 0 55 14", "#9cc4f5", 2) +
      tron(40, -9, 6.5, "#ffffff"),
    man: () => d("M9 30Q40-20 71 30 40 10 9 30Z", "#d8322e") + net("M14 24Q40-9 66 24M19 24Q40 0 61 24", "#ffd23f", 1.8),
  };
  // Đồ sau lưng, vẽ dưới cùng
  const LUNG = {
    khong: () => "",
    buom: () =>
      `<g class="canh-vay">${[1, -1].map((s) => `<g transform="translate(40 66) scale(${s} 1)">${d("M4 0C10-34 44-40 44-18 44-2 20 4 4 2Z", "#ff9ac9") + d("M4 2C22 2 38 10 32 24 24 34 8 20 4 6Z", "#ffd84a") + tron(30, -20, 4.5, "#fff", 0)}</g>`).join("")}</g>`,
    long: () =>
      `<g class="canh-vay">${[1, -1].map((s) => `<g transform="translate(40 66) scale(${s} 1)">${d("M4 2C10-26 34-36 46-30 46-20 44-16 38-12 44-10 42 0 34 2 36 8 26 14 4 10Z", "#ffffff") + net("M14-4Q26-16 38-20M14 3Q26-4 34-6", "#bcd4ee", 1.8)}</g>`).join("")}</g>`,
    balo: () => d("M16 60Q14 46 28 48H52Q66 46 64 60V84Q40 92 16 84Z", "#8fd0ff") + tron(17, 70, 7, "#fff") + tron(63, 70, 7, "#fff"),
    choang: () =>
      d("M26 60C14 74 6 90 4 102Q24 94 40 100 56 94 76 102C74 90 66 74 54 60Z", "#d8322e") +
      net("M8 97Q24 90 40 95 56 90 72 97", "#ffd23f", 2.4),
  };
  LUNG.chuon = () =>
    `<g class="canh-vay">${[1, -1].map((s) => `<g transform="translate(40 66) scale(${s} 1)">${d("M3 0C16-22 40-30 48-24 48-14 24-2 3 4Z", "#bff3ff") + d("M3 4C22 0 40 6 42 14 34 20 16 14 3 8Z", "#e3fbff") + net("M8-2 40-20M10 6 34 12", "#6cc0dc", 1.6)}</g>`).join("")}</g>`;
  // Đồ cầm tay phải (bên phải hình), gốc 0,0 là bàn tay
  const TAY = {
    khong: () => "",
    binh: () =>
      d("M-2-6H16V9H-2Z", "#4fb3e8") +
      net("M1-6Q7-17 13-6", NET, 2.6) +
      d("M16 0 27-9 30-6 16 6Z", "#4fb3e8") +
      tron(29, -8, 3.4, "#a8dcf7"),
    gio: () =>
      net("M-6 0Q3-20 12 0", NET, 2.6) +
      bong5(-2, -2, 4, "#ff86ad") +
      bong5(8, -3, 4, "#ffd84a", "#ff8a3a") +
      d("M-8 0H14L11 13H-5Z", "#c98a4a") +
      net("M-6 6H12", "#8a5636", 1.8),
    o: () =>
      ong("M2 6V-46", "#6cb04a", 2) +
      d("M-24-42Q-20-66 4-66 28-66 30-42 20-47 13-42 4-47-4-42-14-47-24-42Z", "#6cc04a") +
      net("M4-64V-46M-12-58-5-46M20-58 13-46", "#a6e07a", 1.8),
    dua: () => ong("M0 6 10-18", "#c98a4a", 2) + d("M12-38 16-28 27-28 18-21 22-10 12-17 2-10 6-21-3-28 8-28Z", "#ffe04a"),
    den: () =>
      ong("M0 6 12-22", "#c98a4a", 2) +
      net("M12-22V-14", NET, 1.6) +
      tron(12, -4, 13, "rgba(255,226,122,.4)", 0) +
      d("M12-16 15-8 24-8 17-3 20 6 12 1 4 6 7-3 0-8 9-8Z", "#ff5a48") +
      tron(12, -4, 3, "#ffe27a", 0),
    bay: () =>
      net("M0 2Q8-20 4-40M0 2Q14-16 18-34", NET, 1.4) +
      d("M4-40 0-37H8Z", "#ff5470") +
      tron(4, -54, 11, "#ff5470", 1, 14) +
      d("M19-32 15-29H23Z", "#4fb3e8") +
      tron(20, -45, 9, "#4fb3e8", 1, 12) +
      tron(1, -60, 2.6, "#fff", 0) +
      tron(17, -50, 2.2, "#fff", 0),
  };
  // Áo: a màu chính, b màu phụ. Vẽ đè lên chân.
  const AO = {
    ao: (a, b) => d("M28 62H52L55 90Q40 95 25 90Z", a) + net("M33 63 40 72 47 63", b, 4),
    vay: (a, b) => d("M29 62H51L62 92Q40 100 18 92Z", a) + net("M33 63 40 71 47 63", b, 4) + net("M21 89Q40 96 59 89", b, 2.6),
    dai: (a, b) =>
      ong("M34 88V100M46 88V100", "#fffaf0", 7) +
      d("M29 62H51L53 78 58 101Q49 105 40 104 31 105 22 101L27 78Z", a) +
      net("M34 61Q40 65 46 61M45 64Q52 70 52 78L56 100", b, 2.2) +
      tron(33, 92, 3, b, 0) +
      tron(39, 96, 2.2, b, 0) +
      tron(32, 98, 1.8, b, 0),
    yem: (a, b) =>
      d("M28 62H52L55 90Q40 95 25 90Z", b) +
      d("M31 72H49V80L55 91Q40 95 25 91L31 80Z", a) +
      net("M32 73 30 63M48 73 50 63", a, 4) +
      tron(34, 75, 1.8, "#ffe27a", 0) +
      tron(46, 75, 1.8, "#ffe27a", 0),
    bong: (a, b) =>
      d("M27 62H53L59 90Q40 98 21 90Z", a) +
      net("M40 64V93", dam(a, 0.2), 2) +
      [26, 35, 45, 54].map((x) => tron(x, 91, 5, b, 0)).join("") +
      [29, 40, 51].map((x) => tron(x, 63, 5.5, b, 0)).join("") +
      [73, 82].map((y) => tron(44, y, 1.9, "#ff8fa8", 0)).join(""),
    mua: (a, b) =>
      d("M27 61H53L62 91Q40 98 18 91Z", a) + net("M40 64V94", dam(a, 0.3), 2) + [70, 78, 86].map((y) => tron(44, y, 1.9, b, 0)).join(""),
  };
  const MAT = {
    mo:
      tron(31, 44, 3.4, "#3a2030", 0, 4.6) +
      tron(49, 44, 3.4, "#3a2030", 0, 4.6) +
      tron(32.3, 42, 1.4, "#fff", 0) +
      tron(50.3, 42, 1.4, "#fff", 0) +
      net("M36 53Q40 57 44 53", "#b5503a"),
    cuoi:
      net("M26 45Q31 38 36 45M44 45Q49 38 54 45", "#3a2030", 2.8) +
      d("M32 50H48Q46 60 40 60 34 60 32 50Z", "#a03a3a") +
      d("M36 57Q40 54 44 57 42 60 40 60 38 60 36 57Z", "#ff8f8f", 0),
    hien: net("M26 44Q31 48 36 44M44 44Q49 48 54 44", "#3a2030", 2.6) + net("M35 53Q40 57 45 53", "#b5503a"),
    nhat:
      tron(31, 45, 3, "#3a2030", 0, 4) +
      tron(49, 45, 3, "#3a2030", 0, 4) +
      net("M26 37 35 39M54 37 45 39", "#3a2030", 2.2) +
      tron(40, 54, 2.6, "#a03a3a", 0),
  };
  // o: { ao, a, b, toc, mau, da, mat, sau, tren, tay, truoc }. sau: sau lưng, tren: trên đầu, truoc: đè lên người.
  function nguoi({ ao, a, b, toc, mau, da = "#ffe2c8", mat = "mo", sau = "", tren = "", tay = "", truoc = "", tayAo = a }) {
    const [sauDau, truocMat] = TOC[toc](mau);
    return V.svg(
      `${tron(40, 106, 20, "rgba(74,42,90,.18)", 0, 4)}${sau}${sauDau}${ong("M33 88V101M47 88V101", "#fff3e4")}${ong("M26 68 16 82M54 68 64 80", tayAo)}${tron(15.5, 83, 4, da)}${AO[ao](a, b)}${tron(40, 40, 25, da, 1, 23)}${MAT[mat]}${tron(24, 51, 4, "rgba(255,143,168,.55)", 0)}${tron(56, 51, 4, "rgba(255,143,168,.55)", 0)}${truocMat}${truoc}${tren}<g transform="translate(65 81)"><g class="tay-cu">${tay}${tron(0, 0, 4, da)}</g></g>`,
      "0 0 80 110",
      "nguoi",
    );
  }
  const chon = (canh, k) => D.CANH[k].ds[canh[k]];
  const nguoiVuon = (canh) => {
    const [, a, b, ao] = chon(canh, "ao"),
      [, toc, mau] = chon(canh, "toc");
    return nguoi({
      ao,
      a,
      b,
      toc,
      mau,
      tren: NON[chon(canh, "non")[1]](),
      sau: LUNG[chon(canh, "lung")[1]](),
      tay: TAY[chon(canh, "tay")[1]](),
    });
  };
  const KHACH = [
    // Tiên Mận
    {
      ao: "vay",
      a: "#8f4fc0",
      b: "#ffd0ea",
      toc: "buoi",
      mau: "#6a2f6a",
      mat: "cuoi",
      sau: LUNG.buom(),
      tren: tron(34, 9, 6, "#7a2f8f") + tron(45, 8, 6, "#a03f9f") + la(40, 5, -60, 0.45),
    },
    // Chú Cuội: khăn vấn, cành đa
    {
      ao: "ao",
      a: "#8a5636",
      b: "#f3dcae",
      toc: "ngan",
      mau: "#2f2a3a",
      mat: "mo",
      truoc: net("M34 50Q37 48 40 50 43 48 46 50", "#2f2a3a", 2.4),
      tren: d("M13 28Q40 8 67 28L66 19Q40 0 14 19Z", "#d8c6a4") + d("M64 22 76 16 73 28Z", "#d8c6a4"),
      tay: ong("M0 6V-26", "#8a5636", 2.4) + la(0, -24, -150, 0.7) + la(0, -24, -30, 0.7) + la(0, -12, -20, 0.6) + la(0, -14, -160, 0.6),
    },
    // Bà Mây: tóc bạc búi cao, khăn choàng mây
    {
      ao: "vay",
      a: "#8fb8e8",
      b: "#ffffff",
      toc: "ngan",
      mau: "#f1eef5",
      mat: "hien",
      sau: tron(40, 4, 10, "#f1eef5"),
      truoc:
        [22, 31, 40, 49, 58].map((x, i) => tron(x, [68, 71, 72, 71, 68][i], 7, "#ffffff")).join("") +
        net("M23 45A8 8 0 1 0 39 45 8 8 0 1 0 23 45M41 45A8 8 0 1 0 57 45 8 8 0 1 0 41 45", "#8a7a5a", 1.6),
      tren: tron(40, 4, 3, "#8fb8e8"),
    },
    // Bé Tễu: ba chỏm tóc, yếm đỏ
    {
      ao: "yem",
      a: "#e2453c",
      b: "#ffd9b0",
      toc: "truc",
      mau: "#2f2a3a",
      da: "#ffd9b0",
      mat: "cuoi",
      tayAo: "#ffd9b0",
      tay: d("M-2-14Q10-20 20-12L12 4Q6-2-2 2Z", "#ffd23f") + net("M5-15 6-2M12-15 10 0", "#e2453c", 1.8),
    },
    // Cô Tấm: khăn mỏ quạ, giỏ
    {
      ao: "dai",
      a: "#6cb04a",
      b: "#ff8fb0",
      toc: "dai",
      mau: "#2f2a3a",
      mat: "mo",
      tren: d("M12 40C8 10 26 4 40 4 54 4 72 10 68 40 62 26 50 18 40 14 30 18 18 26 12 40Z", "#3c3346"),
      tay: TAY.gio(),
    },
    // Ông Bụt: râu dài, áo vàng, gậy
    {
      ao: "dai",
      a: "#ffc94a",
      b: "#d8322e",
      toc: "truc",
      mau: "#ffffff",
      mat: "hien",
      truoc:
        d("M25 50Q30 56 40 52 50 56 55 50 58 74 40 86 22 74 25 50Z", "#ffffff") +
        net("M35 60Q36 70 39 77M45 60Q44 70 41 77", "#d5dbe8", 1.8) +
        net("M36 54Q40 57 44 54", "#b5503a") +
        net("M25 37Q31 33 36 38M44 38Q49 33 55 37", "#ffffff", 4),
      tay: ong("M0 24V-34", "#a87440", 3) + tron(0, -38, 6.5, "#a87440") + la(4, -36, -30, 0.6),
    },
    // Anh Gió: tóc hất, khăn bay
    {
      ao: "ao",
      a: "#2fa39a",
      b: "#eafff8",
      toc: "ngan",
      mau: "#5fd0c0",
      mat: "cuoi",
      sau: d("M44 62C62 52 74 66 94 54 90 66 92 70 98 74 78 82 62 72 44 72Z", "#ffe27a"),
      tren: d("M14 36C8 12 32 0 54 6 66 2 78 6 84-2 86 12 78 22 68 24 56 24 34 14 14 36Z", "#5fd0c0"),
      truoc: net("M28 63Q40 71 52 63", "#ffe27a", 7),
    },
    // Chị Hằng: trăng khuyết, dải lụa
    {
      ao: "vay",
      a: "#dfe9ff",
      b: "#ffd23f",
      toc: "dai",
      mau: "#2f2a4a",
      mat: "hien",
      sau:
        `<circle cx="40" cy="38" r="36" fill="#fff3b0" opacity=".45"/>` +
        d("M10 60C-6 40-4 20 6 12 4 34 14 48 24 62ZM70 60C86 40 84 20 74 12 76 34 66 48 56 62Z", "#ffd0ea"),
      tren: trang(40, 3, 9, "#ffe27a"),
    },
    // Cậu Sấm: tóc dựng, dùi trống
    {
      ao: "yem",
      a: "#3f4fc0",
      b: "#ffe04a",
      toc: "dung",
      mau: "#ffd23f",
      mat: "nhat",
      truoc: d("M42 73 35 83H40L37 91 46 80H41Z", "#ffe04a"),
      tay: ong("M0 4 10-18", "#c98a4a", 2.6) + tron(11, -21, 5.5, "#e2453c"),
    },
    // Mợ Mưa: áo mưa, ô lá sen
    {
      ao: "mua",
      a: "#4fa8e8",
      b: "#ffffff",
      toc: "dai",
      mau: "#3f6fb0",
      mat: "mo",
      tay: TAY.o(),
      truoc: d("M22 14Q17 23 22 26 27 23 22 14Z", "#bfe8ff"),
    },
    // Bác Lái Đò: nón lá, mái chèo
    {
      ao: "ao",
      a: "#4a6b8a",
      b: "#e8dcc0",
      toc: "ngan",
      mau: "#6b6470",
      da: "#f2c9a4",
      mat: "hien",
      truoc: net("M33 50Q40 46 47 50", "#6b6470", 3),
      tren: NON.la(),
      tay: ong("M0 16V-40", "#b5793f", 2.6) + d("M-5-38H5L4-62Q0-68-4-62Z", "#c98a52"),
    },
    // Bé Sao Rơi: tóc vàng có đuôi sao, váy đêm
    {
      ao: "vay",
      a: "#3f4a9e",
      b: "#ffe27a",
      toc: "duoi",
      mau: "#ffe9a0",
      mat: "mo",
      sau: `<circle cx="40" cy="44" r="38" fill="#cfe0ff" opacity=".35"/>`,
      tren: d("M40-14 43-5 53-5 45 1 48 10 40 4 32 10 35 1 27-5 37-5Z", "#ffe04a"),
      tay: TAY.dua(),
    },
  ];
  Object.assign(V, { nguoiVuon, khach: (i) => nguoi(KHACH[i]) });
})();
