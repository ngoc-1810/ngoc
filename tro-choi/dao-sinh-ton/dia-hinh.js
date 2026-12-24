// Hình đảo: độ cao, nước ngọt hay mặn, loại vùng tại mỗi điểm. Hàm thuần, chạy được trong Node. Mặt nước ở y = 0. Đơn vị mét.
(function (root, tao) {
  if (typeof module !== "undefined") module.exports = tao();
  else root.DiaHinh = tao();
})(typeof window === "undefined" ? globalThis : window, () => {
  const kep = (x, a, b) => Math.max(a, Math.min(b, x)),
    muot = (a, b, x) => ((x = kep((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
    tron = (a, b, t) => a + (b - a) * t;
  const CO = 1120; // cạnh ô vuông chứa đảo
  const bam = (x, z) => {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const nhieu = (x, z) => {
    const i = Math.floor(x),
      j = Math.floor(z),
      u = x - i,
      v = z - j,
      a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v);
    return tron(tron(bam(i, j), bam(i + 1, j), a), tron(bam(i, j + 1), bam(i + 1, j + 1), a), b) * 2 - 1;
  };
  const nhieuLop = (x, z, n = 4) => {
    let s = 0,
      k = 0.5;
    for (let i = 0; i < n; i++) {
      s += nhieu(x, z) * k;
      x = x * 2.03 + 17;
      z = z * 2.03 - 9;
      k *= 0.5;
    }
    return s;
  };
  // Sông: đường gấp khúc [x, z, nửa bề rộng]. Hồ và vũng: [x, z, bán kính, sâu].
  const SONG = [
    [
      [-95, -120, 5],
      [-40, -70, 7],
      [0, -20, 8],
      [45, 40, 10],
      [70, 120, 10],
      [60, 200, 11],
      [100, 285, 12],
      [120, 380, 15],
      [130, 520, 26],
    ],
    [
      [45, 40, 9],
      [-60, 75, 8],
      [-150, 60, 8],
      [-250, 95, 9],
      [-340, 70, 11],
      [-520, 90, 24],
    ],
  ];
  const HO = [
    [45, 45, 58, 5.5],
    [-250, -60, 17, 2.4],
    [230, -130, 24, 3],
    [-70, -345, 16, 2.4],
    [310, 130, 18, 2.4],
    [-190, 260, 24, 3],
    [120, -300, 17, 2.4],
    [-370, -90, 13, 2],
  ];
  const NUI = [
    [-150, -215, 150, 98],
    [255, 5, 95, 34],
    [-310, 200, 80, 26],
    [170, -330, 75, 30],
  ]; // [x, z, bán kính, cao]
  const DAM = [75, 262, 92],
    DONG = [
      [215, -130, 140],
      [-235, 80, 150],
      [255, 215, 95],
      [0, -330, 85],
    ];
  // Chỗ trú: bụi gai rậm gần nước ngọt, đất bằng. Con chưa trưởng thành nằm trong thì thú dữ không thấy.
  const TRU = [
      [-8, -48],
      [120, 64],
      [-216, -16],
      [112, -248],
      [-168, 320],
      [160, 232],
    ],
    TRU_R = 9;
  const trongTru = (x, z) => TRU.some(([a, b]) => Math.hypot(x - a, z - b) < TRU_R);
  const cachDoan = (x, z, a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      t = kep(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
    return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - tron(a[2], b[2], t);
  };
  const cachSong = (x, z) => {
    const u = x + nhieu(x * 0.021, z * 0.021 + 7) * 16,
      v = z + nhieu(x * 0.021 - 5, z * 0.021) * 16;
    let d = 1e9;
    for (const s of SONG) for (let i = 1; i < s.length; i++) d = Math.min(d, cachDoan(u, v, s[i - 1], s[i]));
    return d;
  }; // âm là giữa dòng
  // Cách bờ biển bao xa, dương là trong đất.
  const bo = (x, z) => {
    const a = Math.atan2(z, x);
    return (
      452 +
      38 * Math.sin(3 * a + 1) +
      22 * Math.sin(5 * a + 2.2) +
      14 * Math.sin(9 * a) +
      nhieuLop(x * 0.012, z * 0.012, 3) * 26 -
      Math.hypot(x, z)
    );
  };
  const dam = (x, z) => 1 - muot(0.62, 1.05, Math.hypot(x - DAM[0], z - DAM[1]) / DAM[2] + nhieu(x * 0.03, z * 0.03) * 0.18);
  const dong = (x, z) => {
    let d = 0;
    for (const [a, b, r] of DONG)
      d = Math.max(d, 1 - muot(0.72, 1.02, Math.hypot(x - a, z - b) / r + nhieu(x * 0.022 + 3, z * 0.022) * 0.2));
    return d;
  };
  function cao(x, z) {
    const e = bo(x, z);
    if (e < 0) return Math.max(-16, e * 0.11);
    let h =
      tron(e * 0.055, 5.5, muot(10, 120, e)) + muot(30, 150, e) * (nhieuLop(x * 0.0085, z * 0.0085) * 9 * (1 - dong(x, z) * 0.6) + 2.5);
    for (const [a, b, r, c] of NUI) {
      const d = Math.hypot(x - a, z - b) / r;
      if (d < 1.25) {
        const k = 1 - muot(0, 1.25, d);
        h += c * k * k * (0.86 + 0.5 * (1 - Math.abs(nhieuLop(x * 0.02, z * 0.02, 4)) * 2.2));
      }
    }
    h = Math.max(h, 0.7 * muot(0, 14, e));
    const q = dam(x, z);
    if (q) h = tron(h, nhieuLop(x * 0.05, z * 0.05, 3) * 2.6 + 0.12, q);
    const s = cachSong(x, z),
      sau = -2.6 + nhieu(x * 0.06, z * 0.06) * 0.7;
    h = tron(Math.min(h, tron(sau, h, muot(-5, 5, s))), h, muot(6, 46, s)); // bờ sông thoai thoải
    if (s < 46) h = Math.min(h, tron(0.9, Math.max(h, 0.9), muot(2, 46, s)) + (s < 2 ? 0 : 0));
    for (const [a, b, r, c] of HO) {
      const d = Math.hypot(x - a, z - b) + nhieu(x * 0.05, z * 0.05) * r * 0.16;
      if (d < r * 2.6) h = tron(Math.min(h, tron(-c, 0.8, muot(r * 0.45, r * 1.12, d))), h, muot(r * 1.1, r * 2.6, d));
    }
    return h;
  }
  // null, "ngot" hoặc "man" ở chỗ có nước.
  const nuoc = (x, z, h = cao(x, z)) => (h > -0.02 ? null : bo(x, z) > 22 ? "ngot" : "man");
  function vung(x, z, h = cao(x, z)) {
    const e = bo(x, z);
    if (e < 0) return "bien";
    if (e < 38 && h < 3.4) return "bai";
    if (dam(x, z) > 0.5) return "dam";
    if (cachSong(x, z) < 12) return "song";
    if (h > 27) return "nui";
    return dong(x, z) > 0.5 ? "dong" : "rung";
  }
  const TEN_VUNG = { bien: "Biển", bai: "Bãi biển", dam: "Đầm lầy", song: "Bờ sông", nui: "Núi đá", dong: "Đồng cỏ", rung: "Rừng già" };
  return { CO, cao, nuoc, vung, bo, dam, dong, cachSong, nhieu, nhieuLop, muot, kep, tron, HO, DONG, TRU, TRU_R, trongTru, TEN_VUNG };
});
