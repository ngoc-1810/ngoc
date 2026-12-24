// Bá Vô: phụ kiện, màu sơn, ngọc giữa sân.
((D) => {
  // Phụ kiện: chọn ba. Số là phần cộng vào xe.
  const PHU = {
    giap: ["Giáp Dày", "Máu +15%", "giap", { hp: 0.15 }],
    dan: ["Đạn Nặng", "Sát thương +10%", "bom", { cong: 0.1 }],
    xich: ["Xích Nhẹ", "Tốc độ +9%", "gio", { toc: 0.09 }],
    nap: ["Khoá Nòng Nhanh", "Bắn nhanh +11%", "song", { nap: 0.11 }],
    hut: ["Bình Hút", "Hút máu 9%", "huViet", { hut: 0.09 }],
    dong: ["Đồng Hồ Cát", "Kỹ năng hồi nhanh +18%", "dongho", { cho: 0.18 }],
    ong: ["Ống Ngắm", "Tầm bắn +14%", "mat", { tam: 0.14 }],
    sua: ["Hộp Sửa Xe", "Mỗi giây hồi 1,2% máu", "hoiMau", { hoi: 0.012 }],
    gai: ["Vỏ Gai", "Phản lại 14% sát thương", "gai", { phan: 0.14 }],
  };
  const SON = [
    ["Nguyên bản", null],
    ["Đỏ Son", "#d8322e"],
    ["Xanh Ngọc", "#1fa89a"],
    ["Lam Đêm", "#2b4a9e"],
    ["Tím Huế", "#8a49b8"],
    ["Vàng Mơ", "#eebc2b"],
    ["Hồng Sen", "#ee6fa0"],
    ["Trắng Sứ", "#e9edf2"],
    ["Đen Than", "#3c4048"],
  ];
  const RUNE = { mau: ["Hồi máu", "#63d471"], dau: ["Đau gấp rưỡi", "#ff6b4a"], nhanh: ["Chạy nhanh", "#5ac8ff"] };
  Object.assign(D, { PHU, SON, RUNE });
})((globalThis.BVD ??= {}));
