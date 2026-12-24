// Pháo Mây: bạn đồng hành và nhân vật.
((D) => {
  // Bạn đồng hành (hình lấy từ Linh Thú Phiêu Lưu). Mỗi con một nội tại.
  const BAN = {
    longcon: { ten: "Long Con", kn: "chi", mo: "Sát thương +10%.", st: 1.1 },
    meodien: { ten: "Mèo Điện", kn: "giamno", mo: "15% ra đòn chí mạng gấp rưỡi.", chi: 0.15 },
    cunvang: { ten: "Cún Vàng", kn: "hut", mo: "Hồi 45 máu đầu mỗi lượt.", hoi: 45 },
    onggiap: { ten: "Ong Giáp", kn: "doc", mo: "Giảm 12% sát thương nhận.", giap: 0.88 },
    robobay: { ten: "Robo Bay", kn: "cam", mo: "Kỹ năng và đạo cụ hồi nhanh hơn 25%.", hoiKy: 0.75 },
    echphihanh: { ten: "Ếch Phi Hành", kn: "day", mo: "Đi xa gấp đôi.", di: 2 },
    chimgio: { ten: "Chim Gió", kn: "mu", mo: "Tới lượt nhanh hơn 12%.", nhanh: 0.88 },
    giotnuoc: { ten: "Giọt Nước", kn: "bang", mo: "Máu tối đa +15%.", mau: 1.15 },
    matroi: { ten: "Ma Trơi", kn: "troi", mo: "Nộ đầy nhanh gấp rưỡi.", no: 1.5 },
    namcon: { ten: "Nấm Con", kn: "yeu", mo: "Máu +8%, cháy và độc chỉ còn 40%.", mau: 1.08, dot: 0.4 },
    saonhi: { ten: "Sao Nhí", kn: "duoi", mo: "Nộ nhanh hơn 20%, tới lượt nhanh hơn 6%.", no: 1.2, nhanh: 0.94 },
  };
  const NHAN_VAT = [
    "mini_male_a",
    "mini_female_a",
    "mini_male_b",
    "mini_female_b",
    "mini_male_c",
    "mini_female_c",
    "mini_male_d",
    "mini_female_d",
    "mini_male_e",
    "mini_female_e",
    "mini_male_f",
    "mini_female_f",
  ];
  const TEN_MAY = ["Bơ", "Mít", "Xoài", "Cam", "Đậu", "Kẹo", "Bắp", "Nho", "Dừa", "Mận", "Ổi", "Khế"];
  Object.assign(D, { BAN, NHAN_VAT, TEN_MAY });
})((globalThis.PMD ??= {}));
