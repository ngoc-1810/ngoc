// Bá Vô: phụ kiện, đạo cụ, màu sơn, đồ gắn xe, vệt chạy, ngọc giữa sân.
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
    loc: ["Bộ Lọc", "Choáng, chậm, độc ngắn đi 45%", "giai", { ben: 0.45 }],
    san: ["Huy Hiệu Thợ Săn", "Hạ một địch hồi 25% máu", "cup", { san: 0.25 }],
    cuuho: ["Đội Cứu Hộ", "Sửa xe nhanh hơn 40% khi gục", "hoiSinh", { cuuho: 0.4 }],
    du: ["Dù Cứu Sinh", "Máu dưới 30% thì bung khiên 260, mỗi mạng một lần", "khienDoi", { du: 260 }],
    pha: ["Đầu Nổ Công Phá", "Nhà, trụ và trùm mất thêm 25% máu", "bua", { pha: 0.25 }],
  };
  // Đạo cụ: mang một món vào trận, bấm nút thứ tư. Cùng kiểu số liệu với kỹ năng trong chien-xa.js.
  const DAO = {
    cuu: { ten: "Hộp Cứu Thương", ta: "Hồi ngay 340 máu cho mình", bt: "hoiMau", cho: 28, kieu: "hoi", r: 0.1, luong: 340 },
    khien: { ten: "Khiên Khẩn Cấp", ta: "Chặn 320 sát thương trong 4 giây", bt: "khien", cho: 26, kieu: "khien", luong: 320, lau: 4 },
    nitro: { ten: "Bình Khí Nén", ta: "Chạy nhanh hơn 35% trong 5 giây", bt: "gio", cho: 20, kieu: "nhanh", lau: 5 },
    phao: {
      ten: "Gọi Pháo Kích",
      ta: "Ba quả pháo rơi xuống chỗ đã ngắm",
      bt: "bom",
      cho: 26,
      kieu: "vung",
      xa: 8,
      r: 1.3,
      tre: 0.8,
      cong: 130,
      n: 3,
      toa: 1.4,
    },
    khoi: { ten: "Đạn Khói", ta: "Tàng hình 3 giây, bắn thì lộ", bt: "ma", cho: 26, kieu: "an", lau: 3 },
    coi: {
      ten: "Còi Giải Vây",
      ta: "Xoá choáng, chậm, độc và bất tử 1 giây. Bị choáng vẫn bấm được",
      bt: "giai",
      cho: 30,
      kieu: "giai",
      lau: 1,
    },
    namcham: {
      ten: "Nam Châm",
      ta: "Hút địch trong 2,4 ô về một chỗ trong 2 giây",
      bt: "troi",
      cho: 28,
      kieu: "vung",
      xa: 7,
      r: 2.4,
      tre: 0.5,
      cong: 60,
      lau: 2,
      xoay: 1,
    },
  };
  // Đồ gắn xe và vệt chạy chỉ để đẹp. Hình ở ve/xe.js (DO_GAN) và ve/tran.js (rắc hạt theo màu).
  const DO = {
    khong: "Không gắn",
    co: "Cờ Đuôi Nheo",
    non: "Nón Lá",
    vuong: "Vương Miện",
    kinh: "Kính Phi Công",
    chong: "Chong Chóng",
    no: "Nơ Hồng",
    sen: "Bông Sen",
    long: "Đèn Lồng",
    trang: "Trăng Khuyết",
    tre: "Búp Tre",
    phao: "Pháo Hoa",
  };
  const VET = {
    bui: ["Bụi đất", ["#e9dcc4", "#d8c6a4"]],
    lua: ["Lửa", ["#ffcf4a", "#ff7a2f", "#ff4f2a"]],
    hoa: ["Cánh đào", ["#ffb3cc", "#ff86ad", "#fff0f5"]],
    bang: ["Tuyết", ["#ffffff", "#bfeaff", "#8fd8ff"]],
    vong: ["Cầu vồng", ["#ff5a5a", "#ffb84a", "#ffe94a", "#6ee06a", "#5ab4ff", "#b57aff"]],
    ngoc: ["Bụi ngọc", ["#8dffc8", "#3fe0a0", "#e8fff5"]],
    tre: ["Lá tre", ["#a9d65a", "#6fae3a", "#dff0a0"]],
    dem: ["Mực đêm", ["#2b2340", "#5a4690", "#8f7fd0"]],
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
    ["Cam Cháy", "#f0752b"],
    ["Lá Chuối", "#6fbf3a"],
    ["Nâu Gụ", "#8a5636"],
    ["Xanh Rêu", "#5f7a3c"],
    ["Bạc Hà", "#8fdcc0"],
  ];
  const RUNE = {
    mau: ["Hồi máu", "#63d471"],
    dau: ["Đau gấp rưỡi", "#ff6b4a"],
    nhanh: ["Chạy nhanh", "#5ac8ff"],
    khien: ["Khiên 350", "#e8f0ff"],
    nap: ["Hồi hết kỹ năng", "#c99bff"],
  };
  Object.assign(D, { PHU, DAO, SON, DO, VET, RUNE });
})((globalThis.BVD ??= {}));
