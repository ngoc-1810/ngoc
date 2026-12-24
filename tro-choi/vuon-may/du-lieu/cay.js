// Khu Vườn: cây trồng và chậu.
((D) => {
  // [tên, lâu, vàng một quả, kiểu vẽ, màu hoa/quả, màu phụ]
  const CAY = {
    hong: ["Hoa hồng", 20, 3, "hoa", "#f0476b", "#ffd0da"],
    tao: ["Táo", 45, 5, "cayqua", "#e5383b", "#ff9d7a"],
    bong: ["Bông vải", 70, 7, "bong", "#ffffff", "#dfe9f5"],
    chanh: ["Chanh", 100, 9, "cayqua", "#f7d21e", "#fff3a0"],
    ot: ["Ớt chuông", 125, 11, "ot", "#ff4a2e", "#ffb13a"],
    oaihuong: ["Oải hương", 150, 12, "chum", "#9a6be0", "#d3b8ff"],
    dau: ["Dâu tây", 210, 15, "bui", "#e8304f", "#ffd9a0"],
    che: ["Lá chè", 280, 18, "la", "#4fae4a", "#a9e07a"],
    bap: ["Bắp ngọt", 320, 20, "bap", "#ffd23a", "#fff0a0"],
    huongduong: ["Hướng dương", 360, 22, "to", "#ffc21f", "#7a4a1e"],
    cam: ["Cam", 480, 27, "cayqua", "#ff8a1f", "#ffd08a"],
    cuc: ["Cúc hoạ mi", 600, 32, "hoa", "#ffffff", "#ffd23f"],
    lua: ["Lúa nếp", 780, 38, "lua", "#e9b949", "#fff0b0"],
    mai: ["Hoa mai", 890, 42, "hoa", "#ffd21f", "#ff9a2e"],
    sen: ["Sen hồng", 1000, 46, "sen", "#ff86ad", "#ffe0ea"],
    duahau: ["Dưa hấu", 1200, 52, "duahau", "#3f9a4a", "#ff5a63"],
    dao: ["Đào tiên", 1400, 58, "cayqua", "#ff9aa2", "#ffe3b8"],
    tulip: ["Tulip", 1900, 72, "tulip", "#ff5f8f", "#ffc1d5"],
    bido: ["Bí đỏ", 2300, 82, "bido", "#ff8a2a", "#ffd08a"],
    nho: ["Nho tím", 2700, 92, "nho", "#7a3fb0", "#c08be8"],
    thanhlong: ["Thanh long", 3100, 104, "tl", "#f0468f", "#8edb5a"],
    lan: ["Lan mây", 3600, 118, "chum", "#6fb7ff", "#e2f1ff"],
    saobang: ["Hoa sao", 5400, 165, "sao", "#ffe04a", "#fff8c8"],
    cauvong: ["Cây cầu vồng", 9000, 260, "cayqua", "#ff6fb5", "#7ce0ff"],
    // Hạt phải mở bằng vàng (giá ở gia.js), lời hơn cây cùng thời gian một chút
    carot: ["Cà rốt", 60, 8, "carot", "#ff8a2e", "#6cc04a"],
    catim: ["Cà tím", 240, 19, "catim", "#7b45b5", "#c79bf0"],
    nam: ["Nấm đèn", 420, 28, "nam", "#46cfc0", "#eafff4"],
    xoai: ["Xoài cát", 1700, 76, "xoai", "#ffb92e", "#ff8a4a"],
    dua: ["Dứa mật", 2100, 90, "dua", "#f6b52e", "#5aa83f"],
    tuyet: ["Tuyết liên", 7200, 240, "tuyet", "#dff3ff", "#8fc8ff"],
  };
  // Chậu: [tên, tác dụng, màu, màu viền, { nhanh, them, vang, tuoi, bo, lai, diem }]
  const CHAU = {
    dat: ["Chậu Đất Nung", "Vàng khi hái +10%", "#d0713f", "#a34d26", { vang: 0.1 }],
    gom: ["Chậu Gốm Lam", "Lớn nhanh hơn 12%", "#4c86d6", "#dcecff", { nhanh: 0.12 }],
    go: ["Thùng Gỗ Sồi", "3 lần hái được thêm 1 quả", "#a87440", "#6e4622", { them: 0.33 }],
    bi: ["Chậu Bí Ngô", "Vàng khi hái +25%", "#ff9a2e", "#5d9a3a", { vang: 0.25 }],
    may: ["Chậu Mây", "Lớn nhanh hơn 20%", "#ffffff", "#a8d8ff", { nhanh: 0.2 }],
    lan: ["Chậu Long Lân", "Lúc nào cũng thêm 1 quả", "#e2453c", "#ffd35a", { them: 1 }],
    ngoc: ["Bình Ngọc Bích", "Tưới một lần bớt 30% thời gian", "#35b58a", "#c9ffe6", { tuoi: 0.15 }],
    meo: ["Chậu Mèo", "Bọ luôn ghé, bắt được 2 con", "#ffb3c7", "#ff7a9c", { bo: 1 }],
    vong: ["Chậu Cầu Vồng", "Điểm khi hái +60%", "#8fd8ff", "#ff8fc0", { diem: 0.6 }],
    sen: ["Chậu Đài Sen", "Dễ được hoa lai thêm 15%", "#ff9ac0", "#ffe3ee", { lai: 0.15 }],
    rong: ["Chậu Rồng Con", "Lớn nhanh hơn 15%, vàng +15%", "#57c08a", "#ffd35a", { nhanh: 0.15, vang: 0.15 }],
  };
  Object.assign(D, { CAY, CHAU });
})((globalThis.VMD ??= {}));
