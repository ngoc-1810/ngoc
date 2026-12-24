// Khu Vườn Thiên Đường: cây, chậu, máy, món làm ra, bọ, cảnh. Thời gian tính bằng giây.
((goc) => {
  // [tên, lâu, vàng một quả, kiểu vẽ, màu hoa/quả, màu phụ]
  const CAY = {
    hong: ["Hoa hồng", 20, 3, "hoa", "#f0476b", "#ffd0da"], tao: ["Táo", 45, 5, "cayqua", "#e5383b", "#ff9d7a"], bong: ["Bông vải", 70, 7, "bong", "#ffffff", "#dfe9f5"], chanh: ["Chanh", 100, 9, "cayqua", "#f7d21e", "#fff3a0"],
    oaihuong: ["Oải hương", 150, 12, "chum", "#9a6be0", "#d3b8ff"], dau: ["Dâu tây", 210, 15, "bui", "#e8304f", "#ffd9a0"], che: ["Lá chè", 280, 18, "la", "#4fae4a", "#a9e07a"], huongduong: ["Hướng dương", 360, 22, "to", "#ffc21f", "#7a4a1e"],
    cam: ["Cam", 480, 27, "cayqua", "#ff8a1f", "#ffd08a"], cuc: ["Cúc hoạ mi", 600, 32, "hoa", "#ffffff", "#ffd23f"], lua: ["Lúa nếp", 780, 38, "lua", "#e9b949", "#fff0b0"], sen: ["Sen hồng", 1000, 46, "sen", "#ff86ad", "#ffe0ea"],
    dao: ["Đào tiên", 1400, 58, "cayqua", "#ff9aa2", "#ffe3b8"], tulip: ["Tulip", 1900, 72, "tulip", "#ff5f8f", "#ffc1d5"], nho: ["Nho tím", 2700, 92, "nho", "#7a3fb0", "#c08be8"], lan: ["Lan mây", 3600, 118, "chum", "#6fb7ff", "#e2f1ff"],
    saobang: ["Hoa sao", 5400, 165, "sao", "#ffe04a", "#fff8c8"], cauvong: ["Cây cầu vồng", 9000, 260, "cayqua", "#ff6fb5", "#7ce0ff"],
  };
  // Chậu: [tên, tác dụng, màu, màu viền, { nhanh, them, vang, tuoi, bo }]
  const CHAU = {
    dat: ["Chậu Đất Nung", "Vàng khi hái +10%", "#d0713f", "#a34d26", { vang: 0.1 }], gom: ["Chậu Gốm Lam", "Lớn nhanh hơn 12%", "#4c86d6", "#dcecff", { nhanh: 0.12 }], go: ["Thùng Gỗ Sồi", "3 lần hái được thêm 1 quả", "#a87440", "#6e4622", { them: 0.33 }], bi: ["Chậu Bí Ngô", "Vàng khi hái +25%", "#ff9a2e", "#5d9a3a", { vang: 0.25 }],
    may: ["Chậu Mây", "Lớn nhanh hơn 20%", "#ffffff", "#a8d8ff", { nhanh: 0.2 }], lan: ["Chậu Long Lân", "Lúc nào cũng thêm 1 quả", "#e2453c", "#ffd35a", { them: 1 }], ngoc: ["Bình Ngọc Bích", "Tưới một lần bớt 30% thời gian", "#35b58a", "#c9ffe6", { tuoi: 0.15 }], meo: ["Chậu Mèo", "Bọ luôn ghé, bắt được 2 con", "#ffb3c7", "#ff7a9c", { bo: 1 }],
  };
  // Máy và món: [tên máy, màu mái, màu tường, món]. Món: [tên, nguyên liệu, lâu, vàng, kiểu vẽ, màu]
  const MAY = {
    dau: ["Lò Tinh Dầu", "#e0588a", "#ffe6ee", { ddhong: ["Dầu hoa hồng", { hong: 3 }, 40, 22, "chai", "#f0476b"], ddoai: ["Dầu oải hương", { oaihuong: 3 }, 120, 78, "chai", "#9a6be0"], ddtulip: ["Dầu tulip", { tulip: 2, chanh: 2 }, 600, 270, "chai", "#ff5f8f"] }],
    ep: ["Máy Ép Trái Cây", "#ff8f2e", "#fff0d6", { neptao: ["Nước táo", { tao: 3 }, 50, 32, "coc", "#ffc04a"], nepcam: ["Nước cam", { cam: 2, chanh: 1 }, 200, 105, "coc", "#ff8a1f"], nepnho: ["Nước nho", { nho: 2, dau: 2 }, 700, 335, "coc", "#7a3fb0"] }],
    vai: ["Khung Dệt", "#4f8fe0", "#e4f0ff", { vaitrang: ["Vải bông", { bong: 4 }, 70, 55, "vai", "#f4f7ff"], vaitim: ["Lụa tím", { bong: 3, oaihuong: 2 }, 220, 95, "vai", "#b48cf0"], vaimay: ["Lụa mây", { bong: 4, lan: 1 }, 900, 290, "vai", "#8fd0ff"] }],
    banh: ["Lò Bánh", "#b5633a", "#fff1dc", { banhdau: ["Bánh dâu", { dau: 2, tao: 1 }, 110, 68, "banh", "#ff6f86"], banhchanh: ["Bánh chanh", { chanh: 3, lua: 1 }, 260, 130, "banh", "#ffe04a"], banhtao: ["Bánh đào tiên", { dao: 2, lua: 2 }, 800, 370, "banh", "#ffb0a0"] }],
    tra: ["Nhà Trà", "#3f9a5a", "#ecfbe6", { trache: ["Trà xanh", { che: 3 }, 90, 100, "tra", "#6fbf4a"], tracuc: ["Trà hoa cúc", { cuc: 2, che: 1 }, 240, 155, "tra", "#ffd23f"], trasen: ["Trà sen", { sen: 2, che: 2 }, 700, 270, "tra", "#ff86ad"] }],
    nen: ["Xưởng Nến", "#8a5fd0", "#f3eaff", { nenhd: ["Nến hướng dương", { huongduong: 2 }, 130, 85, "nen", "#ffc21f"], nenhong: ["Nến hồng cúc", { hong: 4, cuc: 1 }, 280, 90, "nen", "#ff8fb0"], nensao: ["Nến ánh sao", { saobang: 1, huongduong: 2 }, 900, 400, "nen", "#ffe04a"] }],
    keo: ["Tiệm Kẹo", "#ff6fa8", "#fff0f7", { keodau: ["Kẹo dâu", { dau: 3 }, 100, 85, "keo", "#ff5470"], keocam: ["Kẹo cam chanh", { cam: 2, chanh: 2 }, 260, 130, "keo", "#ffa52e"], keocv: ["Kẹo cầu vồng", { cauvong: 1, dau: 2 }, 1200, 540, "keo", "#c58bff"] }],
    hoa: ["Tiệm Hoa", "#ffb52e", "#fffbe3", { bohong: ["Bó hồng", { hong: 5 }, 60, 35, "bo", "#f0476b"], bohd: ["Bó hướng dương", { huongduong: 2, cuc: 1 }, 260, 140, "bo", "#ffc21f"], botien: ["Bó hoa tiên", { sen: 1, tulip: 2, lan: 1 }, 1000, 560, "bo", "#8fb8ff"] }],
  };
  const MON = {}; for (const m in MAY) for (const k in MAY[m][3]) MON[k] = [...MAY[m][3][k], m];
  const BO = [["Bọ rùa", "#e23b3b"], ["Bướm lam", "#4a9bff"], ["Ong mật", "#ffb81f"], ["Chuồn chuồn", "#35c08a"], ["Đom đóm", "#d8ff4a"]];
  // Cảnh: đổi thoải mái, chỉ để ngắm
  const CANH = { may: { ten: "Màu mây", ds: [["Mây trắng", "#ffffff", "#cfe6fb"], ["Mây hồng", "#ffe3ee", "#f6b6cf"], ["Mây chiều", "#ffe6c4", "#f5b184"], ["Mây tím", "#ece0ff", "#bfa3ec"], ["Mây ngọc", "#dcfff2", "#93dcc4"]] }, troi: { ten: "Bầu trời", ds: [["Theo giờ thật"], ["Bình minh"], ["Trưa xanh"], ["Hoàng hôn"], ["Đêm sao"]] }, rao: { ten: "Hàng rào", ds: [["Không"], ["Gỗ trắng", "#fff"], ["Tre", "#b9c95a"], ["Đèn lồng", "#ff5a48"], ["Dây hoa", "#ff8fc0"]] }, thu: { ten: "Bạn nhỏ", ds: [["Mèo mây", "#fff3e4", "#ff9d5c"], ["Thỏ ngọc", "#ffffff", "#ffb8cf"], ["Gà con", "#ffe46a", "#ff9a2e"], ["Rồng con", "#8fe0b0", "#ffcf4a"], ["Cáo lửa", "#ff9350", "#fff"]] }, ao: { ten: "Áo người làm vườn", ds: [["Lam", "#4a90e2", "#ffd23f"], ["Đỏ", "#e2504a", "#fff"], ["Lục", "#4caf6a", "#ffe9a8"], ["Tím", "#9a6be0", "#ffd0ea"], ["Hồng", "#ff7fa8", "#fff"]] } };
  const KHACH = ["Tiên Mận", "Chú Cuội", "Bà Mây", "Bé Tễu", "Cô Tấm", "Ông Bụt", "Anh Gió", "Chị Hằng", "Cậu Sấm", "Mợ Mưa"];
  const VIEC = { hai: ["Hái quả", 40], tuoi: ["Tưới cây", 25], bo: ["Bắt bọ", 10], lam: ["Làm món ở xưởng", 8], don: ["Giao đơn", 6], giup: ["Giúp vườn bạn", 3] };
  const DANH = ["Người gieo hạt", "Thợ vườn", "Bạn của mây", "Nghệ nhân hoa", "Chủ vườn trời", "Tiên vườn", "Sứ giả cầu vồng", "Huyền thoại Thiên Đường"], TANG = 9, O = 6, CHO = 4;
  const ra = { CAY, CHAU, MAY, MON, BO, CANH, KHACH, VIEC, DANH, TANG, O, CHO }; if (typeof module !== "undefined") module.exports = ra; else goc.VMD = ra;
})(globalThis);
