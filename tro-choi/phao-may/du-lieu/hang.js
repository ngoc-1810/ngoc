// Pháo Mây: bậc của Đấu hạng. Bậc chỉ để khoe, không khoá món đồ nào.
((D) => {
  // [tên, màu, mức máy phải gặp]. Mỗi bậc 4 sao, bậc cuối cộng sao mãi.
  const HANG = [
      ["Đồng", "#c98a56", "de"],
      ["Bạc", "#a9b7c9", "vua"],
      ["Vàng", "#f0b429", "vua"],
      ["Bạch Kim", "#4fc3b0", "kho"],
      ["Kim Cương", "#4aa3ff", "kho"],
      ["Cao Thủ", "#b05cff", "acmong"],
      ["Thách Đấu", "#ff4d5e", "acmong"],
    ],
    SAO_BAC = 4;
  const bacCua = (d) => {
    const i = Math.min(HANG.length - 1, Math.floor(d / SAO_BAC));
    return { i, sao: d - i * SAO_BAC, ten: HANG[i][0], mau: HANG[i][1], may: HANG[i][2] };
  };
  // h: { d: tổng sao, chuoi: số trận thắng liền, cao: sao cao nhất }. Thắng một sao, từ trận thắng liền thứ ba thì hai sao. Thua mất một, trừ khi còn ở Đồng.
  const xongHang = (h, thang) => {
    const chuoi = thang ? h.chuoi + 1 : 0,
      d = thang ? h.d + (chuoi >= 3 ? 2 : 1) : h.d < SAO_BAC ? h.d : h.d - 1;
    return { d, chuoi, cao: Math.max(h.cao, d) };
  };
  Object.assign(D, { HANG, SAO_BAC, bacCua, xongHang });
})((globalThis.PMD ??= {}));
