// Khu Vườn Thiên Đường: hình SVG tự vẽ. Mỗi hàm trả về một chuỗi SVG.
window.VMVe = (() => {
  const D = VMD,
    NET = "#6b4430",
    hex = (h) => {
      const x = h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h;
      return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
    },
    pha = (a, b, t) =>
      "#" +
      hex(a)
        .map((v, i) =>
          Math.round(v + (hex(b)[i] - v) * t)
            .toString(16)
            .padStart(2, "0"),
        )
        .join(""),
    dam = (a, t = 0.25) => pha(a, "#4a2038", t),
    sang = (a, t = 0.4) => pha(a, "#ffffff", t);
  const n = `stroke="${NET}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`,
    tron = (x, y, r, m, v = 1, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${m}"${v ? " " + n : ""}/>`,
    d = (p, m, v = 1) => `<path d="${p}" fill="${m}"${v ? " " + n : ""}/>`,
    bong = (x, y, r) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#fff" opacity=".6" transform="rotate(-35 ${x} ${y})"/>`,
    xoay = (s, g, x, y) => `<g transform="rotate(${g} ${x} ${y})">${s}</g>`,
    la = (x, y, g, c = 1, m = "#6cc04a") =>
      `<g transform="translate(${x} ${y}) rotate(${g}) scale(${c})"><path d="M0 0C6-10 18-11 24-2 17 6 6 7 0 0Z" fill="${m}" ${n}/><path d="M3-1 18-3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/></g>`,
    svg = (s, vb = "0 0 64 64", l = "") => `<svg viewBox="${vb}"${l ? ` class="${l}"` : ""} aria-hidden="true">${s}</svg>`;
  // Một bông hoặc một quả, vẽ quanh gốc 0,0, bán kính chừng 12
  const HOA = {
    hoa: (m, p) =>
      [0, 72, 144, 216, 288].map((g) => xoay(tron(0, -8, 6.5, m), g, 0, 0)).join("") + tron(0, 0, 4.5, m === "#ffffff" ? p : "#ffd23f"),
    to: (m, p) =>
      Array.from({ length: 12 }, (_, i) => xoay(tron(0, -11, 3.8, m, 1, 6), i * 30, 0, 0)).join("") +
      tron(0, 0, 7.5, p) +
      `<circle r="2.6" cx="-2" cy="-2" fill="#fff" opacity=".3"/>`,
    cayqua: (m, p) =>
      tron(0, 1, 9.5, m) +
      d("M0-8C1-13 5-14 9-13 8-9 4-7 0-8Z", "#6cc04a") +
      bong(-3.5, -2.5, 3) +
      (m === "#ff6fb5"
        ? `<path d="M-9 2A9.500 9.500 0 0 0 9 2L9-1A12 9 0 0 1-9-1Z" fill="${p}"/><path d="M-7.500 6.500A9.500 9.500 0 0 0 7.500 6.500L9 3A12 9 0 0 1-9 3Z" fill="#ffe04a"/>`
        : ""),
    bong: (m, p) =>
      d("M-10 5 0 12 10 5 6 1-6 1Z", "#a87440") +
      tron(-6, -1, 6.5, m) +
      tron(6, -1, 6.5, m) +
      tron(0, -6, 7, m) +
      tron(0, 1, 6, m, 0) +
      `<circle cx="3" cy="2" r="3" fill="${p}"/>`,
    chum: (m, p) =>
      d("M0 14V0", "none") +
      [
        [0, -13, 3.6],
        [-4, -8, 4],
        [4, -7, 4],
        [-5, -1, 4.6],
        [5, 0, 4.6],
        [0, -4, 4.4],
        [0, 4, 4.6],
      ]
        .map(([x, y, r]) => tron(x, y, r, x ? m : p))
        .join(""),
    bui: (m, p) =>
      d("M-9-4C-10 5-4 11 0 12 4 11 10 5 9-4 5-8-5-8-9-4Z", m) +
      [
        [-4, 0],
        [3, -1],
        [0, 5],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.200" fill="${p}"/>`)
        .join("") +
      d("M-8-5-3-3 0-6 3-3 8-5 4-10-4-10Z", "#6cc04a"),
    la: (m) => la(-1, 3, -20, 0.62, m) + la(0, 3, -90, 0.62, sang(m, 0.3)) + la(1, 3, -160, 0.62, m),
    lua: (m) =>
      d("M0 14C0 4 2-4 6-10", "none") +
      [
        [6, -11, 30],
        [1, -7, -10],
        [8, -4, 60],
        [0, 0, -20],
        [6, 2, 50],
      ]
        .map(([x, y, g]) => xoay(tron(x, y, 3.2, m, 1, 5), g, x, y))
        .join(""),
    sen: (m, p) =>
      [-52, 52, -28, 28].map((g) => xoay(d("M0 6C-6 0-5-9 0-14 5-9 6 0 0 6Z", Math.abs(g) > 40 ? m : sang(m, 0.25)), g, 0, 6)).join("") +
      d("M0 6C-6 0-5-9 0-14 5-9 6 0 0 6Z", p),
    tulip: (m, p) => d("M-8-6C-9 3-5 8 0 8 5 8 9 3 8-6L4-2 0-10-4-2Z", m) + d("M0-10C-4-3-4 4 0 8 4 4 4-3 0-10Z", p),
    nho: (m, p) =>
      [
        [-6, -4],
        [0, -5],
        [6, -4],
        [-3, 1],
        [3, 1],
        [0, 7],
      ]
        .map(([x, y]) => tron(x, y, 4.4, m) + `<circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.300" fill="${p}"/>`)
        .join("") + d("M0-9-2-14", "none"),
    ot: (m, p) =>
      d("M-7-6C-10 4-4 13 3 13 1 8 3 0 1-6Z", m) +
      d("M2-6C2 2 6 9 12 10 11 4 11-3 7-7Z", p) +
      d("M-8-6Q-3-12 2-7 5-12 9-6L1-4Z", "#4f9a3a") +
      bong(-4, 1, 2.4),
    bap: (m, p) =>
      d("M0-14C7-10 8 4 0 11-8 4-7-10 0-14Z", m) +
      `<path d="M-5-6H5M-6-1H6M-5 4H5M-2-11V9M2-11V9" stroke="#d99a1e" stroke-width="1.200"/>` +
      d("M-1 12C-11 9-12-1-9-6-4-2-1 4-1 12ZM1 12C11 9 12-1 9-6 4-2 1 4 1 12Z", "#6cc04a") +
      `<circle cx="-2.500" cy="-9" r="1.500" fill="${p}"/>`,
    duahau: (m, p) =>
      tron(0, 1, 12, m, 1, 10) +
      `<path d="M-6-7Q-9 1-6 9M0-9V11M6-7Q9 1 6 9" fill="none" stroke="#1f6a35" stroke-width="2.400"/>` +
      d("M-4 2 9 1Q8 11-1 11Z", "#eaffd8") +
      d("M-2 3 7 2.500Q6 9 0 9Z", p, 0) +
      `<circle cx="1" cy="5" r=".9" fill="#3a1a20"/><circle cx="4" cy="4.500" r=".9" fill="#3a1a20"/>`,
    bido: (m, p) =>
      tron(-7, 2, 6, m, 1, 8.5) +
      tron(7, 2, 6, m, 1, 8.5) +
      tron(0, 2, 6.5, m, 1, 9.5) +
      d("M-2-7Q-1-13 4-13L3-7Z", "#5d9a3a") +
      `<ellipse cx="-3" cy="-2" rx="2" ry="3.500" fill="${p}" opacity=".8"/>`,
    tl: (m, p) =>
      d("M0-12C8-10 11-2 9 5 6 12-6 12-9 5-11-2-8-10 0-12Z", m) +
      d("M-9 0-13-5-7-5ZM9 0 13-5 7-5ZM-5-9-7-15-1-11ZM5-9 7-15 1-11ZM0-1-3 4 3 4ZM-6 8-11 9-7 4ZM6 8 11 9 7 4Z", p) +
      bong(-4, -4, 2),
    carot: (m, p) =>
      d("M-2-6Q-8-15-3-17 0-13 0-7 1-15 6-17 8-12 2-6Z", p) +
      d("M-7-5Q0-10 7-5 6 6 0 14-6 6-7-5Z", m) +
      `<path d="M-6 0H-2M6 3H2M-3 7H0" stroke="${dam(m)}" stroke-width="1.500" stroke-linecap="round"/>`,
    catim: (m, p) =>
      d("M-2-6C-11 0-10 13 0 13 10 13 10 2 3-6Z", m) +
      d("M-6-4Q-5-11 0-10L2-15 5-14 3-9Q8-8 6-2L2-5-1-1Z", "#5aa83f") +
      `<ellipse cx="-4.500" cy="5" rx="1.800" ry="4" fill="${p}" opacity=".8"/>`,
    nam: (m, p) =>
      `<ellipse cx="0" cy="-2" rx="15" ry="13" fill="${m}" opacity=".22"/>` +
      d("M-4 0Q-5 8-6 12H6Q5 8 4 0Z", "#fff6e6") +
      d("M-13 1C-13-10-6-14 0-14 6-14 13-10 13 1 6 4-6 4-13 1Z", m) +
      [
        [-6, -5, 2.4],
        [3, -9, 2],
        [7, -3, 2.2],
        [0, -3, 1.5],
      ]
        .map(([x, y, r]) => tron(x, y, r, p, 0))
        .join(""),
    xoai: (m, p) =>
      d("M-3-9C7-12 13-1 8 7 3 14-9 12-10 3-11-4-8-7-3-9Z", m) +
      `<path d="M8 6C4 12-5 11-8 6-3 9 3 9 8 6Z" fill="${p}" opacity=".75"/>` +
      d("M-3-9C0-15 6-16 9-14 7-10 2-8-3-9Z", "#6cc04a") +
      bong(-4, -1, 2.6),
    dua: (m, p) =>
      d("M0-5-7-13-2-12 0-19 2-12 7-13Z", p) +
      tron(0, 4, 8, m, 1, 9.5) +
      `<path d="M-6-1 5 10M-7.500 5 1 13M-1-5 7.500 4M6-1-5 10M7.500 5-1 13M1-5-7.500 4" stroke="${dam(m, 0.3)}" stroke-width="1.200"/>`,
    tuyet: (m, p) =>
      [0, 60, 120, 180, 240, 300].map((g) => xoay(d("M0 0C-6-5-4-12 0-15 4-12 6-5 0 0Z", m), g, 0, 0)).join("") +
      [30, 90, 150, 210, 270, 330].map((g) => xoay(d("M0 0C-3-4-2-7 0-9 2-7 3-4 0 0Z", p), g, 0, 0)).join("") +
      tron(0, 0, 3, "#ffe27a"),
    sao: (m, p) => d("M0-13 3.500-4 13-4 5.500 2 8 11 0 6-8 11-5.500 2-13-4-3.500-4Z", m) + `<circle r="3" fill="${p}"/>`,
  };
  // Hoa lai: dáng riêng, quanh có đốm phấn lấp lánh
  const LAP =
      '<path d="M-13-9v5M-15.500-6.500h5M13 5v5M10.500 7.500h5M11-13v3M9.500-11.500h3" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/>',
    HOA_LAI = {
      buom: (m, p) =>
        d("M0 0C-4-14-15-13-13-4-12 1-5 2 0 0ZM0 0C4-14 15-13 13-4 12 1 5 2 0 0Z", m) +
        d("M0 0C-9 1-12 9-6 11-2 12 0 6 0 0ZM0 0C9 1 12 9 6 11 2 12 0 6 0 0Z", p) +
        tron(-8, -6, 2, p, 0) +
        tron(8, -6, 2, p, 0) +
        `<path d="M0-3Q-2-10-5-13M0-3Q2-10 5-13" fill="none" stroke="${NET}" stroke-width="1.500" stroke-linecap="round"/>` +
        tron(0, 1, 2.2, "#ffd23f", 1, 5),
      phao: (m, p) =>
        Array.from({ length: 10 }, (_, i) =>
          xoay(d("M-1.500-3-2.600-12Q0-15 2.600-12L1.500-3Z", i & 1 ? sang(m, 0.45) : m), i * 36, 0, 0),
        ).join("") +
        tron(0, 0, 5, p) +
        tron(-1.4, -1.4, 1.5, "#fff", 0),
      long: (m, p) =>
        d("M0-13V-9", "none") +
        d("M-9-1C-9-8-4-10 0-10 4-10 9-8 9-1 9 5 4 8 0 8-4 8-9 5-9-1Z", m) +
        `<path d="M-3.500-9Q-7-1-3.500 7M3.500-9Q7-1 3.500 7" fill="none" stroke="${dam(m)}" stroke-width="1.500"/>` +
        tron(0, -1, 3.2, p, 0, 4.4) +
        d("M-5-10Q0-14 5-10L3-7.500H-3Z", "#6cc04a") +
        `<path d="M-3 8v5M0 8v6M3 8v5" stroke="${p}" stroke-width="1.800" stroke-linecap="round"/>`,
      chuong: (m, p) =>
        `<path d="M-8-3Q-7-13 2-13 9-12 8-4" fill="none" stroke="#4f9a3a" stroke-width="2.600" stroke-linecap="round"/>` +
        [
          [-7, 0, 1],
          [7, -1, 1],
          [0, 3, 1.15],
        ]
          .map(
            ([x, y, c]) =>
              `<g transform="translate(${x} ${y}) scale(${c})">${d("M0-5C4-5 4 0 6 4L3 3 0 5-3 3-6 4C-4 0-4-5 0-5Z", m)}${tron(0, 5, 1.6, p)}</g>`,
          )
          .join(""),
      xoay: (m, p) =>
        Array.from({ length: 6 }, (_, i) => xoay(d("M0 0C-5-5-3-13 5-13 2-9 4-4 0 0Z", i & 1 ? p : m), i * 60, 0, 0)).join("") +
        tron(0, 0, 3.4, "#fff6cf"),
      trang: (m, p) =>
        [0, 60, 120, 180, 240, 300].map((g) => xoay(tron(0, -8.5, 5, m), g, 0, 0)).join("") +
        tron(0, 0, 7.5, dam(m, 0.35)) +
        d("M2-5A5.500 5.500 0 1 0 5 3 4.600 4.600 0 0 1 2-5Z", p, 0) +
        `<circle cx="3.500" cy="-1.500" r="1" fill="#fff"/>`,
    };
  const qua = (k) => {
    const [, , , kieu, m, p] = D.CAY[k] || D.LAI[k];
    return D.CAY[k] ? HOA[kieu](m, p) : HOA_LAI[kieu](m, p) + LAP;
  };
  // Cây trên chậu, gốc ở 0,0, cao tới -62. g: 1 mầm, 2 lớn, 3 nụ, 4 chín
  function cay(k, g) {
    const kieu = D.CAY[k][3],
      X = "#5aa83f",
      than = (h, r = 3.4, m = X) =>
        `<path d="M0 2V${-h}" stroke="${NET}" stroke-width="${r + 3}" stroke-linecap="round"/><path d="M0 2V${-h}" stroke="${m}" stroke-width="${r}" stroke-linecap="round"/>`,
      dat = (x, y, c, s = qua(k)) => `<g transform="translate(${x} ${y}) scale(${c})">${s}</g>`;
    if (g === 1) return than(9) + la(0, -8, -25, 0.55) + la(0, -8, -155, 0.55);
    const c = g === 4 ? 1 : g === 3 ? 0.55 : 0;
    if (["cayqua", "nho", "tl", "xoai"].includes(kieu)) {
      const s = g === 2 ? 0.66 : g === 3 ? 0.9 : 1,
        tan =
          `<g transform="translate(0 ${-14 * s}) scale(${s})">` +
          tron(-13, -14, 13, X) +
          tron(13, -14, 13, X) +
          tron(0, -28, 15, "#6cc04a") +
          tron(0, -14, 13, "#6cc04a", 0) +
          `<path d="M-9-34q5-5 11-3M-20-18q3-4 8-4" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.500" stroke-linecap="round"/></g>`;
      return (
        than(16 * s, 6, "#a87440") +
        tan +
        (c ? dat(-14, -26, 0.78 * c) + dat(13, -24, 0.78 * c) + dat(0, -43, 0.78 * c) + dat(1, -20, 0.7 * c) : "")
      );
    }
    if (["bui", "la", "ot", "duahau", "bido", "carot", "catim", "nam", "dua"].includes(kieu)) {
      const s = g === 2 ? 0.7 : 1;
      return (
        `<g transform="scale(${s})">` +
        than(12) +
        tron(-12, -14, 12, X) +
        tron(12, -14, 12, X) +
        tron(0, -24, 13, "#6cc04a") +
        "</g>" +
        (kieu === "la"
          ? c
            ? dat(-13, -22, 0.9 * c) + dat(12, -20, 0.9 * c) + dat(0, -36, 1.05 * c)
            : ""
          : c
            ? dat(-13, -13, 0.85 * c) + dat(12, -11, 0.85 * c) + dat(1, -25, 0.95 * c)
            : "")
      );
    }
    const cao = g === 2 ? 22 : 34,
      ba = kieu !== "to" && kieu !== "sao" && kieu !== "sen" && kieu !== "tuyet";
    return (
      (ba ? `<g transform="rotate(-24)">${than(cao - 6)}</g><g transform="rotate(24)">${than(cao - 6)}</g>` : "") +
      than(ba ? cao : cao + 4) +
      la(0, -8, -18, 0.8) +
      la(0, -9, -162, 0.8) +
      (c
        ? ba
          ? dat(-14, -30, c * 0.95) + dat(14, -30, c * 0.95) + dat(0, -40, c * 1.05)
          : dat(0, -42, c * 1.5)
        : [0, ...(ba ? [-24, 24] : [])].map((a) => xoay(tron(0, -cao, 4, "#8ed66a"), a, 0, 0)).join(""))
    );
  }
  function chau(c) {
    const [, , m, v] = D.CHAU[c],
      than = d("M-20-2H20L15 20Q14 23 10 23H-10Q-14 23-15 20Z", m),
      vanh = `<rect x="-23" y="-7" width="46" height="9" rx="4.500" fill="${sang(m, 0.22)}" ${n}/>`,
      bo = `<path d="M-14 4-11 18" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`;
    const rieng = {
      dat: `<path d="M-17 9H17" stroke="${v}" stroke-width="2.500"/>`,
      gom: `<path d="M-15 8q5-5 10 0t10 0 10 0M-13 15q4-4 8 0t9 0 9 0" fill="none" stroke="${v}" stroke-width="2.500"/>`,
      go: `<path d="M-9-1V22M0-1V22M9-1V22" stroke="${v}" stroke-width="1.800"/><path d="M-18 6H18M-16 17H16" stroke="#d9d3c8" stroke-width="3"/>`,
      bi: `<path d="M-8-1Q-12 10-7 22M8-1Q12 10 7 22M0-1V22" fill="none" stroke="#d96a12" stroke-width="2"/><path d="M-8 8-4 11-10 12ZM8 8 4 11 10 12ZM-6 16Q0 21 6 16" fill="#5a2c08"/>`,
      may: `<path d="M-14 12q4-7 8-1 4-7 9 0 5-5 9 1" fill="none" stroke="${v}" stroke-width="3" stroke-linecap="round"/>`,
      lan: `<circle cx="-6" cy="8" r="3.500" fill="#fff"/><circle cx="6" cy="8" r="3.500" fill="#fff"/><circle cx="-5.500" cy="8" r="1.600"/><circle cx="5.500" cy="8" r="1.600"/><path d="M-9 15Q0 21 9 15" fill="none" stroke="${v}" stroke-width="3" stroke-linecap="round"/><path d="M-12 3-3 5M12 3 3 5" stroke="${v}" stroke-width="2.500"/>`,
      ngoc: `<path d="M0 3 6 10 0 18-6 10Z" fill="${v}"/>`,
      meo: `<circle cx="-6" cy="9" r="1.900" fill="#4a2030"/><circle cx="6" cy="9" r="1.900" fill="#4a2030"/><path d="M-3 13Q-1.500 16 0 13 1.500 16 3 13" fill="none" stroke="#4a2030" stroke-width="1.800"/><circle cx="-10" cy="13" r="2.500" fill="${v}"/><circle cx="10" cy="13" r="2.500" fill="${v}"/>`,
      vong: `<path d="M-15 17A15 15 0 0 1 15 17" fill="none" stroke="${v}" stroke-width="3"/><path d="M-11 18A11 11 0 0 1 11 18" fill="none" stroke="#ffe04a" stroke-width="3"/><path d="M-7 19A7 7 0 0 1 7 19" fill="none" stroke="#8ee68a" stroke-width="3"/>`,
      sen: [-13, 0, 13]
        .map(
          (x) =>
            `<path d="M${x} 21Q${x - 8} 10 ${x} 1 ${x + 8} 10 ${x} 21Z" fill="${x ? v : "#fff"}" stroke="${NET}" stroke-width="1.400"/>`,
        )
        .join(""),
      rong: `<circle cx="-7" cy="7" r="3.200" fill="#fff"/><circle cx="7" cy="7" r="3.200" fill="#fff"/><circle cx="-6.500" cy="7" r="1.500"/><circle cx="6.500" cy="7" r="1.500"/><path d="M-7 14Q0 20 7 14" fill="none" stroke="#2f7a55" stroke-width="2.200" stroke-linecap="round"/><path d="M-3 11h.1M3 11h.1" stroke="#2f7a55" stroke-width="2.400" stroke-linecap="round"/><path d="M-4 23 0 17 4 23Z" fill="${v}"/>`,
    }[c];
    return (
      (c === "rong" ? d("M-20-4-24-16-11-7ZM20-4 24-16 11-7Z", v) : "") +
      (c === "meo" ? d("M-20-4-18-17-8-6ZM20-4 18-17 8-6Z", m) : "") +
      than +
      rieng +
      bo +
      vanh +
      `<ellipse cx="0" cy="-5.500" rx="17" ry="2.600" fill="#7a4a30"/>`
    );
  }
  // Món làm ra, vẽ trong ô 64
  const MON_VE = {
    chai: (m) =>
      d("M26 10H38V20C48 24 52 32 52 40 52 52 44 57 32 57 20 57 12 52 12 40 12 32 16 24 26 20Z", "#eaf6ff") +
      d("M14 38C20 34 44 42 50 38 51 50 44 55 32 55 20 55 13 50 14 38Z", m, 0) +
      `<rect x="24" y="5" width="16" height="8" rx="3" fill="#c98a52" ${n}/>` +
      bong(21, 32, 4),
    coc: (m) =>
      d("M15 16H49L44 56H20Z", "#f3fbff") +
      d("M17.500 26H46.500L43 54H21Z", m, 0) +
      `<path d="M36 22 44 4 52 6" fill="none" stroke="#ff5a7a" stroke-width="4" stroke-linecap="round"/>` +
      tron(18, 17, 9, m) +
      bong(25, 36, 3),
    vai: (m) =>
      d("M8 24Q32 14 56 24V48Q32 58 8 48Z", m) +
      `<path d="M8 32Q32 22 56 32M8 40Q32 50 56 40" fill="none" stroke="${dam(m, 0.18)}" stroke-width="2.500"/>` +
      tron(12, 36, 6, sang(m, 0.4), 1, 12) +
      tron(12, 36, 2.5, "#c98a52", 1, 5),
    banh: (m) =>
      d("M8 34H56V48Q56 54 50 54H14Q8 54 8 48Z", "#f2c27a") +
      d("M8 34C8 20 56 20 56 34 52 42 48 34 44 40 40 44 36 34 32 40 28 44 24 34 20 40 16 42 12 36 8 34Z", m) +
      tron(32, 18, 7, "#ff4b5c") +
      bong(29, 16, 2.5),
    tra: (m) =>
      d("M10 26H48V38C48 50 40 55 29 55 18 55 10 50 10 38Z", "#fff") +
      `<path d="M48 30C60 28 60 44 47 43" fill="none" ${n} stroke-width="4"/>` +
      tron(29, 26, 19, m, 1, 6) +
      `<path d="M22 16q-4-5 0-10M34 16q-4-5 0-10" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".85"/><path d="M20 40q9 8 18 0" fill="none" stroke="${m}" stroke-width="3"/>`,
    che: (m) =>
      d("M12 20H52L46 48Q44 52 38 52H26Q20 52 18 48Z", "#f3fbff") +
      d("M15 28H49L45 46Q44 49 38 49H26Q20 49 19 46Z", m, 0) +
      `<path d="M17 38Q24 33 32 38T47 38" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>` +
      [22, 32, 42].map((x, i) => tron(x, 19 - (i & 1) * 4, 6, i & 1 ? "#fff" : sang(m, 0.35))).join("") +
      `<rect x="26" y="52" width="12" height="6" rx="2" fill="#dcecf5" ${n}/><path d="M44 18 54 5" stroke="${NET}" stroke-width="5" stroke-linecap="round"/><path d="M44 18 54 5" stroke="#d9dfe8" stroke-width="2.500" stroke-linecap="round"/>`,
    to: (m) =>
      d("M7 30H57C57 46 46 56 32 56 18 56 7 46 7 30Z", "#4a7fc8") +
      `<path d="M12 40q5-5 10 0t10 0 10 0 10 0" fill="none" stroke="#dcecff" stroke-width="2.500"/>` +
      tron(32, 30, 25, m, 1, 7) +
      tron(24, 28, 3.6, "#ff5a4a") +
      tron(36, 31, 3, "#6cc04a") +
      tron(43, 28, 2.6, "#fff") +
      `<path d="M22 18q-4-5 0-10M34 16q-4-5 0-10M45 18q-4-5 0-10" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".85"/>`,
    kem: (m) =>
      d("M20 32H44L32 60Z", "#e9b070") +
      `<path d="M25 34 36 51M39 34 28 51" stroke="#b5793f" stroke-width="1.800"/>` +
      tron(23, 27, 9, sang(m, 0.45)) +
      tron(41, 27, 9, m) +
      tron(32, 17, 10.5, sang(m, 0.2)) +
      tron(34, 6, 4, "#ff4b5c") +
      bong(28, 13, 2.8) +
      `<path d="M26 22l3-2M37 20l2 2M43 29l2-2" stroke="#ff6f91" stroke-width="2" stroke-linecap="round"/>`,
    den: (m) =>
      `<path d="M32 4V14" ${n}/><ellipse cx="32" cy="32" rx="25" ry="22" fill="${m}" opacity=".25"/>` +
      tron(32, 32, 19, m, 1, 17) +
      `<path d="M24 17Q14 32 24 47M40 17Q50 32 40 47M32 15V49" fill="none" stroke="${dam(m, 0.2)}" stroke-width="2"/>` +
      tron(32, 32, 6, "#fff3a0", 0) +
      `<rect x="23" y="12" width="18" height="5" rx="2" fill="#ffd35a" ${n}/><rect x="23" y="47" width="18" height="5" rx="2" fill="#ffd35a" ${n}/><path d="M27 53V61M32 53V63M37 53V61" stroke="#ff5a48" stroke-width="2.500" stroke-linecap="round"/>`,
    nen: (m) =>
      `<rect x="19" y="26" width="26" height="30" rx="5" fill="${m}" ${n}/><path d="M19 32q6 9 9 0t8 0 9 0V30q0-4-5-4H24q-5 0-5 4Z" fill="${sang(m, 0.5)}"/>` +
      d("M32 6C40 15 37 23 32 23 27 23 24 15 32 6Z", "#ffb52e") +
      tron(32, 18, 2.6, "#fff6c2", 0),
    keo: (m) =>
      d("M18 32 5 21V43ZM46 32 59 21V43Z", sang(m, 0.35)) +
      tron(32, 32, 16, m) +
      `<path d="M22 22q12 4 8 24M34 17q12 8 6 28" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/>`,
    bo: (m) =>
      d("M18 30H46L36 58H28Z", "#fff3dc") +
      `<g transform="translate(20 22) scale(.95)">${HOA.hoa(m, "#ffd23f")}</g><g transform="translate(44 22) scale(.95)">${HOA.hoa(m, "#ffd23f")}</g><g transform="translate(32 16) scale(1.100)">${HOA.hoa(sang(m, 0.3), "#ffd23f")}</g>` +
      d("M24 42 32 46 40 42 38 50 32 46 26 50Z", "#ff6f91"),
  };
  const nho = new Map(),
    mon = (k) => {
      if (!nho.has(k))
        nho.set(
          k,
          D.CAY[k] || D.LAI[k] ? svg(`<g transform="translate(32 33) scale(1.900)">${qua(k)}</g>`) : svg(MON_VE[D.MON[k][4]](D.MON[k][5])),
        );
      return nho.get(k);
    };
  function bo(i, to = 1) {
    const m = D.BO[i][1],
      than = `<g transform="scale(${to})">`;
    return (
      than +
      (i === 1 || i === 3
        ? tron(-7, -5, 7, sang(m, 0.4)) +
          tron(7, -5, 7, sang(m, 0.4)) +
          tron(-5, 4, 5, m) +
          tron(5, 4, 5, m) +
          tron(0, 0, 2.6, "#4a2a3a", 1, 8)
        : tron(0, 0, 9, m, 1, 8) +
          tron(0, -7, 5, "#4a2a3a") +
          `<path d="M0-3V8" stroke="#4a2a3a" stroke-width="2"/>` +
          (i === 2
            ? `<path d="M-8-1H8M-7 4H7" stroke="#4a2a3a" stroke-width="2.600"/>`
            : `<circle cx="-4" cy="0" r="1.900" fill="#4a2a3a"/><circle cx="4" cy="2" r="1.900" fill="#4a2a3a"/>`)) +
      `<circle cx="-2" cy="-8" r="1.200" fill="#fff"/><circle cx="2" cy="-8" r="1.200" fill="#fff"/></g>`
    );
  }
  function may(m, chay) {
    // nhà xưởng, ô 120 x 110
    const [, mai, tuong] = D.MAY[m],
      k = Object.keys(D.MAY[m][3])[0];
    return svg(
      `<ellipse cx="60" cy="105" rx="50" ry="6" fill="#4a2a5a" opacity=".16"/>${chay ? '<g class="khoi"><circle cx="89" cy="14" r="7" fill="#fff"/><circle cx="95" cy="6" r="5" fill="#fff"/></g>' : ""}<rect x="80" y="14" width="16" height="30" rx="3" fill="${dam(mai, 0.12)}" ${n}/><rect x="76" y="11" width="24" height="7" rx="3.500" fill="${sang(mai, 0.3)}" ${n}/><rect x="18" y="48" width="84" height="56" rx="9" fill="${tuong}" ${n}/><path d="M8 53C24 47 40 22 60 20 80 22 96 47 112 53 107 61 98 60 94 55 89 62 78 62 74 55 70 62 56 62 50 55 45 62 32 62 28 55 22 61 13 60 8 53Z" fill="${mai}" ${n}/><path d="M34 42Q46 28 60 26" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><path d="M28 104V82Q28 70 39 70 50 70 50 82V104Z" fill="${dam(mai, 0.3)}" ${n}/><circle cx="45" cy="89" r="2" fill="#ffd23f"/><circle cx="77" cy="82" r="17" fill="${chay ? "#ffe9a0" : "#fff"}" ${n}/><g transform="translate(64 69) scale(.41)">${D.MAY[m] ? MON_VE[D.MON[k][4]](D.MON[k][5]) : ""}</g>`,
      "0 0 120 110",
      "may",
    );
  }
  function thu(i) {
    const [, m, p] = D.CANH.thu.ds[i],
      tai = [
        d("M-15-16-13-32-3-22ZM15-16 13-32 3-22Z", m),
        tron(-7, -34, 5, m, 1, 13) + tron(7, -34, 5, m, 1, 13) + tron(-7, -34, 2, p, 0, 9) + tron(7, -34, 2, p, 0, 9),
        d("M-4-28Q0-38 4-28Z", "#ff6a4a"),
        d("M-12-24-14-36-5-28ZM12-24 14-36 5-28Z", p),
        d("M-17-14-15-34-3-23ZM17-14 15-34 3-23Z", m),
        tron(-13, -28, 6.5, p) + tron(13, -28, 6.5, p),
        d("M-15-18-16-31-5-26ZM15-18 16-31 5-26Z", p),
      ][i];
    return svg(
      `<g transform="translate(32 46)">${i === 3 ? d("M-14 2-30-8-24 6-32 10-14 12ZM14 2 30-8 24 6 32 10 14 12Z", p) : ""}${i === 0 || i === 4 ? `<path d="M12 10Q28 10 24-6" fill="none" stroke="${NET}" stroke-width="9" stroke-linecap="round"/><path d="M12 10Q28 10 24-6" fill="none" stroke="${m}" stroke-width="5" stroke-linecap="round"/>` : ""}${tron(0, 6, 13, m, 1, 11)}${tai}${tron(0, -14, 17, m, 1, 14)}${tron(-7, -14, 2.6, "#3a2030", 0, 3.4)}${tron(7, -14, 2.6, "#3a2030", 0, 3.4)}<circle cx="-6" cy="-15.500" r="1" fill="#fff"/><circle cx="8" cy="-15.500" r="1" fill="#fff"/><circle cx="-11" cy="-8" r="3" fill="#ff8fa8" opacity=".6"/><circle cx="11" cy="-8" r="3" fill="#ff8fa8" opacity=".6"/>${i === 2 ? d("M-4-11H4L0-6Z", p) : '<path d="M-3-9Q-1.500-6.500 0-9 1.500-6.500 3-9" fill="none" stroke="#3a2030" stroke-width="1.800" stroke-linecap="round"/>'}${tron(-6, 16, 4.5, m, 1, 3.4)}${tron(6, 16, 4.5, m, 1, 3.4)}</g>`,
    );
  }
  // Người làm vườn và khách: đầu to, thân nhỏ
  // Đồ bày trên tầng, chân ở (40, 100), ô 80 x 104
  const DO_BAY = {
    den: () =>
      d("M28 100H52L49 92H31Z", "#a9a4b0") +
      d("M35 92V62H45V92Z", "#c4bfca") +
      d("M26 62H54L50 55H30Z", "#a9a4b0") +
      `<rect x="29" y="36" width="22" height="19" rx="3" fill="#c4bfca" ${n}/><rect class="sang" x="34" y="40" width="12" height="12" rx="2" fill="#ffe27a"/>` +
      d("M20 36Q40 30 60 36L46 22H34Z", "#8d8798") +
      tron(40, 19, 4, "#c4bfca"),
    gieng: () =>
      `<path d="M22 72V34M58 72V34" stroke="${NET}" stroke-width="8"/><path d="M22 72V34M58 72V34" stroke="#b5793f" stroke-width="4.500"/><path d="M40 34V58" stroke="#e8d3a0" stroke-width="2.500"/>` +
      d("M33 57H47L45 68H35Z", "#c98a52") +
      d("M10 38 40 12 70 38Z", "#e0705a") +
      d("M14 74H66V94Q66 100 40 100 14 100 14 94Z", "#b8b3bf") +
      tron(40, 74, 26, "#d6d2dc", 1, 6) +
      tron(40, 74, 20, "#4ab4e8", 0, 4) +
      `<path d="M22 84H34M42 84H56M30 92H46" stroke="#8d8798" stroke-width="2.500"/>`,
    coi: () =>
      d("M26 100 32 46H48L54 100Z", "#fff3dc") +
      d("M28 48 40 30 52 48Z", "#e0588a") +
      d("M35 100V84Q40 78 45 84V100Z", "#8a5a3a") +
      tron(40, 66, 4, "#8fd8ff") +
      `<g class="quay" style="transform-origin:40px 46px">${[0, 90, 180, 270].map((g) => xoay(d("M38 46 34 12H46L42 46Z", "#fff") + `<path d="M36 22H45M36 32H44" stroke="#c9a6b5" stroke-width="1.500"/>`, g, 40, 46)).join("")}</g>` +
      tron(40, 46, 4, "#ffcf4a"),
    chim: () =>
      `<path d="M40 100V56" stroke="${NET}" stroke-width="9"/><path d="M40 100V56" stroke="#b5793f" stroke-width="5"/>` +
      `<rect x="22" y="32" width="36" height="28" rx="4" fill="#8fd0ff" ${n}/>` +
      d("M14 36 40 12 66 36Z", "#ff8a5a") +
      tron(40, 45, 7, "#5a3426") +
      `<g class="bay-nhe">${tron(58, 22, 6, "#ffd23f") + tron(55, 15, 4.5, "#ffd23f") + d("M50 15 45 17 51 18Z", "#ff8a2e", 0)}<circle cx="54" cy="14" r="1" fill="#3a2030"/></g>`,
    dai: () =>
      tron(40, 92, 34, "#d6d2dc", 1, 9) +
      tron(40, 90, 27, "#4ab4e8", 0, 6) +
      d("M35 90 37 62H43L45 90Z", "#d6d2dc") +
      tron(40, 62, 17, "#d6d2dc", 1, 5) +
      tron(40, 61, 12, "#6cc8f0", 0, 3) +
      `<g class="phun" fill="none" stroke="#bfe9ff" stroke-width="3.500" stroke-linecap="round"><path d="M40 58V34M40 40Q28 34 25 56M40 40Q52 34 55 56M28 66Q18 66 16 86M52 66Q62 66 64 86"/></g>` +
      tron(40, 32, 3.5, "#e8f8ff", 0),
    du: () =>
      `<path d="M12 100 22 22H58L68 100" fill="none" stroke="${NET}" stroke-width="8" stroke-linejoin="round"/><path d="M12 100 22 22H58L68 100" fill="none" stroke="#b5793f" stroke-width="4.500" stroke-linejoin="round"/><g class="dua" style="transform-origin:40px 22px"><path d="M30 24V72M50 24V72" stroke="#f2d9a0" stroke-width="2.500"/><rect x="25" y="71" width="30" height="7" rx="3" fill="#ff8fb0" ${n}/></g>` +
      [20, 31, 42, 53, 61]
        .map((x, i) => `<g transform="translate(${x} 22) scale(.5)">${HOA.hoa(i & 1 ? "#ffffff" : "#ff8fc0", "#ffd23f")}</g>`)
        .join(""),
    tuong: () =>
      d("M20 100H60L56 86H24Z", "#a9a4b0") +
      tron(33, 34, 5.5, "#bff0dc", 1, 16) +
      tron(47, 34, 5.5, "#bff0dc", 1, 16) +
      tron(40, 74, 16, "#a6e6cc", 1, 14) +
      tron(40, 54, 15, "#bff0dc", 1, 13) +
      tron(34, 54, 2, "#2f6a58", 0) +
      tron(46, 54, 2, "#2f6a58", 0) +
      `<path d="M37 59q3 3 6 0" fill="none" stroke="#2f6a58" stroke-width="1.800"/>` +
      tron(40, 76, 6, "#ffd23f"),
    cong: () =>
      `<path d="M14 100V48Q14 16 40 16T66 48V100" fill="none" stroke="${NET}" stroke-width="13"/><path d="M14 100V48Q14 16 40 16T66 48V100" fill="none" stroke="#5aa83f" stroke-width="8.500"/>` +
      [
        [14, 90],
        [14, 70],
        [14, 50],
        [21, 30],
        [40, 17],
        [59, 30],
        [66, 50],
        [66, 70],
        [66, 90],
      ]
        .map(
          ([x, y], i) =>
            `<g transform="translate(${x} ${y}) scale(.62)">${HOA.hoa(["#ff8fc0", "#ffffff", "#ffb84a"][i % 3], "#ffd23f")}</g>`,
        )
        .join(""),
    leu: () =>
      d("M8 100 40 26 72 100Z", "#fff6e6") +
      d("M40 26 24 100H8ZM40 26 56 100H72Z", "#9ad4ff") +
      d("M40 52 50 100H30Z", "#6b4a8a") +
      `<path d="M40 26V14" ${n}/>` +
      d("M40 13 54 18 40 23Z", "#ff6f91") +
      tron(16, 100, 7, "#fff") +
      tron(64, 100, 7, "#fff"),
    ong: () =>
      `<path d="M18 100V20H50" fill="none" stroke="${NET}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 100V20H50" fill="none" stroke="#b5793f" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>` +
      d("M46 20V28", "none") +
      tron(46, 34, 9, "#ffd35a", 1, 6) +
      tron(46, 43, 14, "#ffc23a", 1, 7) +
      tron(46, 53, 15, "#ffb52e", 1, 7) +
      tron(46, 62, 10, "#f5a324", 1, 6) +
      tron(46, 53, 4.5, "#5a3426") +
      `<g class="bay-nhe">${tron(66, 36, 5, "#ffd23f", 1, 4)}<path d="M64 33V39M68 33V39" stroke="#4a2a3a" stroke-width="1.800"/>${tron(66, 30, 3.5, "#fff", 1, 2.4)}</g>`,
    trong: () =>
      d("M18 100 30 82H50L62 100", "none") +
      d("M18 46Q8 66 18 86H62Q72 66 62 46Z", "#d8322e") +
      `<path d="M13 60H67M13 72H67" stroke="#ffd35a" stroke-width="2.500"/>` +
      tron(40, 46, 23, "#fff3dc", 1, 7) +
      tron(40, 46, 8, "#ffd35a", 0, 2.6) +
      `<g class="dua" style="transform-origin:62px 24px"><path d="M66 18 48 42" stroke="${NET}" stroke-width="6" stroke-linecap="round"/><path d="M66 18 48 42" stroke="#e0a860" stroke-width="3" stroke-linecap="round"/>${tron(48, 42, 4, "#ff8a5a")}</g>`,
    loc: () =>
      d("M26 100 22 82H58L54 100Z", "#d8322e") +
      `<path d="M30 91H50" stroke="#ffd35a" stroke-width="3"/><path d="M40 82V44M40 66 26 54M40 60 55 48" fill="none" stroke="${NET}" stroke-width="7" stroke-linecap="round"/><path d="M40 82V44M40 66 26 54M40 60 55 48" fill="none" stroke="#a87440" stroke-width="3.500" stroke-linecap="round"/>` +
      tron(24, 46, 13, "#5aa83f") +
      tron(56, 42, 14, "#5aa83f") +
      tron(40, 30, 16, "#6cc04a") +
      [
        [24, 46],
        [57, 38],
        [40, 24],
        [48, 52],
        [32, 36],
      ]
        .map(([x, y]) => tron(x, y, 4.6, "#ffd23f") + `<rect x="${x - 1.4}" y="${y - 1.4}" width="2.800" height="2.800" fill="#c98a1e"/>`)
        .join("") +
      `<path d="M18 58V66M62 54V62" stroke="#e2453c" stroke-width="3.500"/>`,
    dan: () =>
      `<path d="M24 100V26Q24 16 40 16H48" fill="none" stroke="${NET}" stroke-width="8" stroke-linecap="round"/><path d="M24 100V26Q24 16 40 16H48" fill="none" stroke="#b5793f" stroke-width="4.500" stroke-linecap="round"/><g class="dua" style="transform-origin:48px 18px">${tron(48, 30, 14, "#ffcf4a", 1, 5)}<path d="M38 34V56M45 35V66M52 35V60M59 34V52" stroke="${NET}" stroke-width="5.500" stroke-linecap="round"/><path d="M38 34V56M45 35V66M52 35V60M59 34V52" stroke="#bfeaff" stroke-width="3" stroke-linecap="round"/>${tron(48, 76, 4.5, "#ff8fb0")}</g>`,
  };
  const doBay = (k) =>
    svg(`<ellipse cx="40" cy="100" rx="30" ry="4.500" fill="#4a2a5a" opacity=".16"/>${DO_BAY[k]()}`, "0 0 80 106", "do-bay");
  const hopQua = () =>
    svg(
      `<path d="M8 22Q4 6 20 10 24 0 32 8 42 0 46 10 60 6 56 22Z" fill="#fff" ${n}/><path d="M18 22 24 36M46 22 40 36" stroke="#c98a52" stroke-width="2"/><rect x="16" y="36" width="32" height="24" rx="4" fill="#ff6f91" ${n}/><rect x="13" y="32" width="38" height="9" rx="3" fill="#ff9ab5" ${n}/><path d="M32 32V60" stroke="#ffe27a" stroke-width="6"/><path d="M32 32Q20 20 22 32ZM32 32Q44 20 42 32Z" fill="#ffe27a" ${n}/>`,
    );
  // Tầng mây: nền phồng, cỏ, hàng rào
  // Bụi cỏ, hoa dại trên mặt và dây leo rủ dưới mép mây; mỗi tầng rải một kiểu
  const coMoc = (i) => {
    const q = (x) => {
      const v = Math.sin((i + 1) * 91.7 + x * 47.3) * 9301;
      return v - Math.floor(v);
    };
    let s = "";
    for (let j = 0; j < 17; j++) {
      const x = 22 + j * 22 + q(j) * 10,
        y = 79 + q(j + 40) * 12;
      s += `<path d="M${x} ${y}l-2-6M${x + 1.5} ${y}v-8M${x + 3} ${y}l2-6" stroke="#4f9f35" stroke-width="1.300" stroke-linecap="round"/>`;
      if (j % 3 === 0)
        s += `<ellipse cx="${x + 9}" cy="${y - 2}" rx="1.700" ry="2.900" fill="${["#ff9ac0", "#ffffff", "#ffd84a", "#b9a0ff"][(j + i) % 4]}"/><ellipse cx="${x + 9}" cy="${y - 2}" rx=".7" ry="1.200" fill="#ff9a2e"/>`;
    }
    for (let j = 0; j < 7; j++) {
      const x = 36 + j * 52 + q(j + 9) * 20,
        l = 14 + q(j + 70) * 20;
      s += `<path d="M${x} 94q${j & 1 ? 4 : -4} ${l / 2} 0 ${l}" fill="none" stroke="#5aa83f" stroke-width="1.500"/>`;
      for (let v = 6; v < l; v += 6)
        s += `<ellipse cx="${x + (v % 12 ? 2 : -2)}" cy="${94 + v}" rx="2" ry="2.700" fill="${v % 12 ? "#8ed66a" : "#6cc04a"}"/>`;
      if (j % 2) s += `<ellipse cx="${x}" cy="${95 + l}" rx="1.900" ry="3.200" fill="#ff9ac0"/>`;
    }
    return s;
  };
  function tang(canh, i) {
    const [, m, v] = D.CANH.may.ds[canh.may],
      r = canh.rao,
      mr = D.CANH.rao.ds[r][1],
      X = Array.from({ length: 11 }, (_, x) => x * 40),
      rao = [
        () => "",
        () =>
          X.map((x) => `<path d="M${x + 6} 74V50l6-6 6 6V74Z" fill="#fff" stroke="#b9a7a0" stroke-width="1.500"/>`).join("") +
          '<path d="M0 58H400" stroke="#fff" stroke-width="4"/>',
        () =>
          X.map(
            (x) =>
              `<path d="M${x + 10} 76V40M${x + 30} 76V46" stroke="#6f8a2c" stroke-width="8" stroke-linecap="round"/><path d="M${x + 10} 76V40M${x + 30} 76V46" stroke="${mr}" stroke-width="5" stroke-linecap="round"/>`,
          ).join("") + `<path d="M0 60H400" stroke="${mr}" stroke-width="4"/>`,
        () =>
          `<path d="${X.map((x) => `M${x} 22Q${x + 20} 38 ${x + 40} 22`).join("")}" fill="none" stroke="#8a5a3a" stroke-width="2"/>` +
          X.map(
            (x) =>
              `<g transform="translate(${x + 20} 38)"><ellipse rx="8" ry="9" fill="${mr}" stroke="#8a2a20" stroke-width="1.500"/><path d="M-4-8Q-7 0-4 8M4-8Q7 0 4 8" fill="none" stroke="#ffd35a" stroke-width="1.300"/><path d="M0 9V17" stroke="#ffd35a" stroke-width="2.500"/></g>`,
          ).join(""),
        () =>
          `<path d="${X.map((x) => `M${x} 24Q${x + 20} 44 ${x + 40} 24`).join("")}" fill="none" stroke="#5aa83f" stroke-width="4"/>` +
          X.map(
            (x) =>
              `<g transform="translate(${x + 20} 33) scale(.7)">${HOA.hoa(x % 80 ? "#ffffff" : mr, "#ffd23f")}</g><g transform="translate(${x} 25) scale(.5)">${HOA.hoa(x % 80 ? mr : "#fff", "#ffd23f")}</g>`,
          ).join(""),
      ][r]();
    return `<svg class="nen" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">${rao}<g fill="${v}"><ellipse cx="200" cy="108" rx="196" ry="26"/><circle cx="58" cy="116" r="24"/><circle cx="128" cy="124" r="25"/><circle cx="205" cy="126" r="24"/><circle cx="282" cy="124" r="25"/><circle cx="346" cy="114" r="24"/></g><g fill="${m}"><ellipse cx="200" cy="96" rx="198" ry="24"/><circle cx="40" cy="104" r="20"/><circle cx="96" cy="110" r="23"/><circle cx="166" cy="113" r="22"/><circle cx="240" cy="113" r="23"/><circle cx="312" cy="109" r="22"/><circle cx="364" cy="102" r="18"/></g><path d="M8 84Q200 62 392 84 380 97 350 93 330 101 300 94 270 102 240 95 200 103 165 95 130 102 100 94 70 101 45 93 20 97 8 84Z" fill="#7fcf56"/><path d="M8 84Q200 62 392 84 300 74 200 74 100 74 8 84Z" fill="#a6e46f"/>${coMoc(i)}</svg>`;
  }
  const khi = () =>
    svg(
      `<path d="M34 78 46 104M86 78 74 104M60 80V104" stroke="#8a5a3a" stroke-width="2.500"/><path d="M60 4C92 4 108 28 104 50 100 68 80 78 74 84H46C40 78 20 68 16 50 12 28 28 4 60 4Z" fill="#ff7f9f" ${n}/><path d="M60 4C74 20 78 60 68 84H52C42 60 46 20 60 4Z" fill="#fff3d6" ${n}/><path d="M36 12C24 34 32 66 46 84M84 12C96 34 88 66 74 84" fill="none" stroke="#ffd35a" stroke-width="5"/><path d="M24 26Q30 14 40 10" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/><path d="M42 102H78L74 126H46Z" fill="#c98a52" ${n}/><path d="M43 110H77M45 118H75" stroke="#8a5a3a" stroke-width="2"/>`,
      "0 0 120 130",
    );
  const tuoi = () =>
      svg(
        `<path d="M46 24C60 20 60 44 46 42" fill="none" stroke="${NET}" stroke-width="7"/><path d="M46 24C60 20 60 44 46 42" fill="none" stroke="#8ad0ff" stroke-width="3.500"/><path d="M20 34 4 18 9 13 24 26Z" fill="#8ad0ff" ${n}/><rect x="18" y="20" width="30" height="30" rx="6" fill="#4aa8f0" ${n}/><ellipse cx="33" cy="20" rx="15" ry="4" fill="#2f7fc0" ${n}/>`,
      ),
    vang =
      '<svg viewBox="0 0 24 24" class="vang" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc62e" stroke="#b5721a" stroke-width="2"/><path d="M12 6.500 13.700 10.300 17.700 10.700 14.700 13.400 15.500 17.300 12 15.300 8.500 17.300 9.300 13.400 6.300 10.700 10.300 10.300Z" fill="#fff3b8"/></svg>';
  // Biểu tượng thời tiết, ô 64
  const MAY_NHO = (m) => d("M16 42C6 42 6 28 17 28 18 16 36 14 39 25 52 22 56 42 45 42Z", m),
    mat = (x, y, r) =>
      Array.from({ length: 8 }, (_, i) =>
        xoay(`<path d="M${x} ${y - r - 4}v-5" stroke="#ff9a2e" stroke-width="4" stroke-linecap="round"/>`, i * 45, x, y),
      ).join("") + tron(x, y, r, "#ffd23f");
  const TROI_VE = {
      nang: () => mat(32, 32, 14),
      mua: () =>
        MAY_NHO("#b9cfe6") + `<path d="M20 48l-3 8M32 48l-3 8M44 48l-3 8" stroke="#3f9af0" stroke-width="4.500" stroke-linecap="round"/>`,
      gio: () =>
        `<path d="M6 24H38C48 24 48 10 39 12M6 36H50C60 36 58 52 48 49M6 48H30" fill="none" stroke="#4aa6b8" stroke-width="5" stroke-linecap="round"/>` +
        tron(52, 22, 3.5, "#ffd23f") +
        tron(20, 14, 3, "#ff9ac0"),
      suong: () => MAY_NHO("#fff") + `<path d="M10 50H42M20 58H54" stroke="#9fb8c8" stroke-width="5" stroke-linecap="round"/>`,
      cau: () =>
        [
          ["#ff6a6a", 26],
          ["#ffd23f", 20],
          ["#5ac46a", 14],
          ["#5a9bff", 8],
        ]
          .map(([m, r]) => `<path d="M${32 - r} 46A${r} ${r} 0 0 1 ${32 + r} 46" fill="none" stroke="${m}" stroke-width="6"/>`)
          .join("") +
        tron(8, 48, 7, "#fff", 1, 5) +
        tron(56, 48, 7, "#fff", 1, 5),
    },
    troi = (k) => svg(TROI_VE[k]());
  // Sạp ở gian hàng
  const sap = () =>
    svg(
      `<path d="M12 26V56M52 26V56" stroke="${NET}" stroke-width="6"/><path d="M12 26V56M52 26V56" stroke="#b5793f" stroke-width="3"/><rect x="8" y="40" width="48" height="17" rx="3" fill="#e0a860" ${n}/><path d="M8 47H56" stroke="#b5793f" stroke-width="2"/>${d("M6 24 14 8H50L58 24Z", "#fff")}${d("M14 8H23L20 24H6ZM32 8H41L45 24H32Z", "#ff6f91")}${[12, 25, 38, 51].map((x, i) => tron(x, 25, 6.5, i & 1 ? "#fff" : "#ff6f91", 1, 4.5)).join("")}`,
    );
  return { sap, troi, cay, chau, mon, bo, may, thu, doBay, hopQua, tang, khi, tuoi, vang, svg, net: { NET, tron, d, la, dam } }; // người ở nguoi.js
})();
