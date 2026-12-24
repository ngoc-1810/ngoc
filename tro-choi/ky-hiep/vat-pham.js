// Bắc Nam Truyền Kỳ: hình vẽ từng món trang bị, dựng bằng SVG. Mỗi ô một dáng, mỗi bộ một màu và một hoa văn, phẩm càng cao càng nhiều chi tiết.
((goc) => {
  const D = goc.KHD || require("./du-lieu/tat-ca.js"),
    hex = (n) => "#" + n.toString(16).padStart(6, "0");
  const pha = (n, m, t) => hex([16, 8, 0].reduce((s, d) => s | (Math.round(((n >> d) & 255) * (1 - t) + ((m >> d) & 255) * t) << d), 0)); // pha màu n với m
  const NET = 'stroke="#2a1626" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"',
    KIM = [
      [0xb9a68c, 0x7c6a55],
      [0xcfd6d2, 0x7f8d8a],
      [0xd7e6f5, 0x7d97b8],
      [0xe8d2ff, 0x9a72c4],
      [0xffe28a, 0xcf8a1e],
      [0xfff0b0, 0xe0662a],
    ]; // màu kim loại theo phẩm: [sáng, tối]
  // Hoa văn của từng bộ, vẽ trong ô -8..8
  const HOA = {
    huyetlong: '<path d="M0-8Q7-2 5 4Q3 8 0 8Q-3 8-5 4Q-6 0-2-2Q-1-5 0-8Z"/>',
    huyenvu: '<path d="M0-8L7-4V4L0 8L-7 4V-4ZM0-3.5L-3-1.7V1.7L0 3.5L3 1.7V-1.7Z" fill-rule="evenodd"/>',
    thanhphong: '<path d="M-7-2Q0-8 6-3Q8 1 4 3Q1 3 2 0Q-2-3-7-2ZM-7 4Q-1 1 3 6Q-3 8-7 4Z"/>',
    kimo: '<path d="M0-8L2-3L7-5L4 0L7 5L2 3L0 8L-2 3L-7 5L-4 0L-7-5L-2-3Z"/>',
    phuonghoang: '<path d="M0 8Q-7 2-6-6Q-3-4-2 0Q-1-5 0-8Q1-5 2 0Q3-4 6-6Q7 2 0 8Z"/>',
    bangtam: '<path d="M-1-8H1V-3L5-6L6-4L2-1V1L6 4L5 6L1 3V8H-1V3L-5 6L-6 4L-2 1V-1L-6-4L-5-6L-1-3Z"/>',
    amanh: '<path d="M3-8Q-7-5-6 2Q-4 9 5 7Q-1 5-1-1Q0-6 3-8Z"/>',
    thanhquang: '<path d="M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8Z"/>',
    loithan: '<path d="M2-8L-6 1H-1L-3 8L6-2H1Z"/>',
  };
  // Dáng: f mảng màu bộ, m mảng kim loại, d mảng sẫm; hoa: [x, y, cỡ] của hoa văn
  const f = (d) => `<path class="f" d="${d}"/>`,
    m = (d) => `<path class="m" d="${d}"/>`,
    t = (d) => `<path class="d" d="${d}"/>`,
    lat = (x) => x + `<g transform="matrix(-1 0 0 1 64 0)">${x}</g>`,
    xoay = (g, x) => `<g transform="rotate(${g} 32 32)">${x}</g>`;
  const luoi = (dai = 0) =>
      `<path class="m" d="M27 40V${2 - dai}L32 ${-8 - dai}L37 ${2 - dai}V40Z"/><path class="v" d="M32 38V${-2 - dai}"/>`,
    chuoi =
      '<path class="f" d="M17 38Q32 34 47 38V44Q32 41 17 44Z"/><path class="d" d="M29 44H35V58H29Z"/><path class="f" d="M27 58H37V64H27Z"/>',
    truc = t("M30-6H34V72H30Z");
  const HINH = {
    mu: [
      m("M31 3Q43 6 38 18H27Q22 8 31 3Z") +
        f("M13 42Q9 13 32 13Q55 13 51 42L45 54L40 50L42 38H22L24 50L19 54Z") +
        m("M10 36Q32 23 54 36L52 43Q32 31 12 43Z"),
      [32, 23, 0.75],
    ],
    ao: [
      f("M20 11L27 8Q32 14 37 8L44 11L60 25L51 36L46 31L49 58Q32 63 15 58L18 31L13 36L4 25Z") +
        m("M27 8Q32 14 37 8L41 10L32 27L23 10Z") +
        m("M16 42Q32 46 48 42V49Q32 53 16 49Z"),
      [32, 35, 0.75],
    ],
    quan: [f("M17 12H47L52 58H36L32 30L28 58H12Z") + m("M16 8H48V17H16Z") + m("M13 50H29V58H12ZM35 50H51L52 58H36Z"), [22, 34, 0.55]],
    giay: [
      f("M20 9H39V34Q56 37 58 51V55H18Z") + m("M17 53H59V60H17Z") + m("M18 6H41V15H18Z") + t("M39 34Q46 36 50 40L44 44Z"),
      [29, 28, 0.7],
    ],
    gang: [
      f("M20 50L18 35Q9 28 14 22Q18 20 24 28V11Q27 6 31 11V23V8Q34 3 38 8V23V12Q42 7 45 13V29Q50 26 49 36L44 50Z") + m("M16 46H48V58H16Z"),
      [32, 36, 0.65],
    ],
    dai: [f("M2 25Q32 35 62 25V41Q32 51 2 41Z") + m("M20 23H44L48 37L44 51H20L16 37Z"), [32, 37, 1]],
    choang2: [
      f("M23 8H41Q56 30 59 57Q49 51 43 59Q37 51 32 59Q27 51 21 59Q15 51 5 57Q8 30 23 8Z") +
        t("M27 16Q22 36 23 53L27 50Q26 34 30 16ZM37 16Q42 36 41 53L37 50Q38 34 34 16Z") +
        m("M20 6H44V15H20Z"),
      [32, 32, 0.95],
    ],
    canh: [
      lat(
        f("M31 44Q26 16 3 8Q3 18 10 23Q5 25 9 33Q13 37 18 36Q15 42 22 47Q27 50 31 44Z") +
          '<path class="v" d="M28 40Q22 24 9 15M26 44Q20 34 12 30"/>',
      ) + m("M32 26L38 38L32 54L26 38Z"),
      [32, 39, 0.4],
    ],
    nhan: [
      '<circle cx="32" cy="42" r="15" fill="none" stroke="#2a1626" stroke-width="11.5"/><circle class="s" cx="32" cy="42" r="15"/>' +
        m("M20 25H44L40 32H24Z") +
        f("M32 3L46 15L32 31L18 15Z") +
        '<path class="v" d="M18 15H46M32 3L27 15L32 31L37 15Z"/>',
      null,
    ],
    day: [
      '<path d="M9 5Q10 36 32 39Q54 36 55 5" fill="none" stroke="#2a1626" stroke-width="7.5"/><path class="s" style="stroke-width:3.4;stroke-dasharray:5 2" d="M9 5Q10 36 32 39Q54 36 55 5"/>' +
        m("M32 30L49 46L32 63L15 46Z") +
        f("M32 36L43 46L32 57L21 46Z"),
      [32, 46, 0.6],
    ],
    bongtai: [
      lat(
        '<path class="s" style="stroke-width:3" d="M18 18Q8 10 17 5Q26 7 19 18"/>' +
          m("M12 19H26L23 27H15Z") +
          f("M19 26Q32 44 19 56Q6 44 19 26Z"),
      ),
      null,
    ],
    mat: [
      m("M32 4L37 18H27Z") +
        lat(m("M9 6Q19 8 22 19L12 22Z")) +
        f("M4 20Q18 12 32 20Q46 12 60 20Q61 44 44 50Q36 48 32 39Q28 48 20 50Q3 44 4 20Z") +
        lat('<path d="M12 29Q21 24 28 33Q20 39 12 29Z" fill="#1b1024"/>'),
      [32, 25, 0.5],
    ],
    ngoc: [
      t("M31 0H33V14H31Z") +
        '<path class="f" fill-rule="evenodd" d="M32 9A19 19 0 1 1 31.9 9ZM32 21A7 7 0 1 0 32.1 21Z"/>' +
        m("M27 46H37V52L42 64H22L27 52Z") +
        '<path class="v" d="M19 21Q24 14 32 14"/>',
      null,
    ],
    bua2: [
      '<path d="M15 4H49V58L41 53L32 61L23 53L15 58Z" fill="#fff3cf"/>' +
        f("M15 4H49V14H15Z") +
        f("M22 44H42V48H22Z") +
        '<path class="v" style="stroke:#a5552f;opacity:.7" d="M20 18V42M44 18V42"/>',
      [32, 30, 1.15],
    ],
    thoitrang: [
      f("M24 9L32 14L40 9L49 25L41 29L58 57Q32 65 6 57L23 29L15 25Z") +
        m("M23 9L32 14L41 9L36 24H28Z") +
        m("M22 27H42L44 35H20Z") +
        '<path class="v" d="M27 38L21 57M37 38L43 57"/>',
      [32, 48, 0.75],
    ],
  };
  const VK = {
    kiem: ["Kiếm", xoay(45, luoi() + chuoi), null],
    kiemkhien: [
      "Kiếm Khiên",
      xoay(45, luoi() + chuoi) +
        f("M8 24Q22 23 27 17Q32 23 46 24V39Q43 54 27 62Q11 54 8 39Z") +
        m("M27 17Q32 23 46 24V30H8V24Q22 23 27 17Z"),
      [27, 42, 1.1],
    ],
    dao: ["Song Đao", xoay(38, m("M27 38Q23 14 38 0Q41 20 37 38Z") + chuoi) + xoay(-38, m("M37 38Q41 14 26 0Q23 20 27 38Z") + chuoi), null],
    gay: ["Thiền Trượng", xoay(45, truc + f("M27-8H37V10H27ZM27 54H37V72H27Z") + m("M26 9H38V14H26ZM26 50H38V55H26Z")), null],
    phattran: [
      "Phất Trần",
      xoay(
        40,
        t("M30 24H34V68H30Z") +
          '<path d="M26 22Q17 0 30-8Q48-6 38 22Z" fill="#fffaf0"/><path class="v" style="stroke:#b9a68c" d="M30 18Q27 4 31-4M34 18Q38 4 35-2"/>' +
          f("M25 19H39V29H25Z") +
          m("M28 62H36V70H28Z"),
      ),
      null,
    ],
    quat: [
      "Quạt",
      f("M32 58L4 25Q32-3 60 25Z") +
        '<path class="v" d="M32 56L13 18M32 56L25 13M32 56L39 13M32 56L51 18"/>' +
        m("M32 62L24 48Q32 42 40 48Z"),
      [32, 27, 1],
    ],
    truong: [
      "Pháp Trượng",
      xoay(40, truc + m("M20 6Q18-8 26-14Q24 0 32 4Q40 0 38-14Q46-8 44 6L35 18H29Z") + f("M32-14L40-4L32 8L24-4Z")),
      null,
    ],
    giao: [
      "Trường Thương",
      xoay(45, truc + '<path d="M26 14H38L42 28L32 24L22 28Z" fill="#d8342c"/>' + m("M32-16L40 2L35 14H29L24 2Z") + f("M28 12H36V18H28Z")),
      null,
    ],
    cung: [
      "Cung",
      '<path d="M14 6Q58 8 58 50" fill="none" stroke="#2a1626" stroke-width="10"/><path class="b" d="M14 6Q58 8 58 50"/><path d="M14 6L58 50" fill="none" stroke="#2a1626" stroke-width="1.8"/>' +
        xoay(45, m("M32-6L38 6H26Z") + t("M30.5 6H33.5V58H30.5Z") + f("M26 52H38L36 64H28Z")),
      null,
    ],
    dan: [
      "Cổ Cầm",
      xoay(
        -38,
        f("M-6 20Q32 10 70 20V40Q32 50-6 40Z") +
          m("M-6 20Q0 18 4 18V42Q0 42-6 40ZM60 18Q66 19 70 20V40Q66 41 60 42Z") +
          '<path class="v" style="opacity:.9" d="M4 24H60M4 28H60M4 32H60M4 36H60"/>',
      ),
      [32, 45, 0.55],
    ],
    riu: [
      "Chiến Rìu",
      xoay(38, truc + m("M34-2Q54-10 58 10Q58 24 50 30Q46 20 34 22ZM30 2L16-4V24L30 18Z") + f("M27-2H37V22H27Z")),
      [32, 10, 0.4],
    ],
  };
  let so = 0;
  // o: ô trang bị, mon: { b, p, c }, vk: loại vũ khí của phái đang cầm
  function hinh(o, mon, vk = "kiem") {
    const bo = D.BO[mon.b],
      c = bo.mau,
      id = "vp" + ++so,
      [s, toi] = KIM[mon.p],
      [than, hoa] = o === "vukhi" ? VK[vk].slice(1) : HINH[o],
      sao =
        mon.p >= 5
          ? `<g fill="${pha(c, 0xffffff, 0.45)}" opacity=".55">${[0, 45, 90, 135].map((g) => `<path transform="rotate(${g} 32 32)" d="M32-6L35 32L32 70L29 32Z"/>`).join("")}</g>`
          : "",
      hat =
        mon.p >= 3
          ? [
              [8, 12],
              [56, 50],
              [54, 8],
            ]
              .slice(0, mon.p - 2)
              .map(([x, y]) => `<path transform="translate(${x} ${y})" fill="#fff" d="M0-5Q.6-.6 5 0Q.6.6 0 5Q-.6.6-5 0Q-.6-.6 0-5Z"/>`)
              .join("")
          : "";
    return `<svg class="vp" viewBox="-6 -6 76 76" aria-hidden="true"><defs><linearGradient id="${id}a" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${pha(c, 0xffffff, 0.45)}"/><stop offset=".45" stop-color="${hex(c)}"/><stop offset="1" stop-color="${pha(c, 0x1a0c22, 0.5)}"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="${hex(s)}"/><stop offset="1" stop-color="${hex(toi)}"/></linearGradient></defs>${sao}<g ${NET} style="--a:url(#${id}a);--b:url(#${id}b);--s:${hex(s)};--c:${hex(c)}">${than}</g>${hoa ? `<g transform="translate(${hoa[0]} ${hoa[1]}) scale(${hoa[2]})" fill="${pha(s, 0xffffff, 0.35)}" stroke="#2a1626" stroke-width="1.2" paint-order="stroke">${HOA[mon.b]}</g>` : ""}${hat}</svg>`;
  }
  const ten = (o, mon, vk = "kiem") => `${o === "vukhi" ? VK[vk][0] : D.O[o][0]} ${D.BO[mon.b].ten}`;
  const ra = { hinh, ten, HINH, VK, HOA };
  goc.KHVP = ra;
  if (typeof module !== "undefined") module.exports = ra;
})(typeof window === "undefined" ? globalThis : window);
