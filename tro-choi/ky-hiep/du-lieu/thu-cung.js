// Bắc Nam Truyền Kỳ: thú cưng, thú cưỡi, tư chất.
((D) => {
  // Thú cưng: đi theo ngoài bản đồ, vào trận đứng trước mặt chủ và nghe lệnh riêng. viec: danh, hoi, khien, no
  const PET = {
    cao: ["Cáo Lửa", "fox", 0.75, "danh", "lua"],
    cho: ["Cún Vàng", "shiba", 0.75, "hoi", "sang"],
    meo: ["Mèo Điện", "cat", 0.7, "danh", "dien"],
    ech: ["Ếch Cốm", "frog", 0.6, "hoi", "nuoc"],
    rongcon: ["Rồng Con", "dragon_whelp", 0.95, "danh", "rong"],
    nai: ["Nai Ngọc", "deer", 1, "hoi", "co"],
    ong: ["Ong Giáp", "armored_bee", 0.8, "khien", "dat"],
    robo: ["Robo Bay", "robot_flyer", 0.8, "danh", "dien"],
    tuyet: ["Tuyết Con", "blob_yeti", 0.85, "khien", "bang"],
    doi: ["Dơi Tím", "bat", 0.75, "danh", "ma"],
    nam: ["Nấm Nhỏ", "mushroom_imp", 0.75, "hoi", "doc"],
    long: ["Khủng Long Nhí", "dino", 0.9, "no", "dau"],
  };
  const THU = {
    soi: ["Sói Xám", "wolf", 1.45],
    huou: ["Hươu Thần", "stag", 1.7],
    raptor: ["Khủng Long Chạy", "raptor", 1.6],
    samsung: ["Tam Giác Long", "triceratops", 1.6],
    husky: ["Husky Khổng Lồ", "husky", 1.4],
    rong: ["Phi Long", "wyvern", 1.9],
    mech: ["Cỗ Máy", "mech", 1.9],
    cao9: ["Cáo Khổng Lồ", "fox", 1.4],
  };
  // Chiêu thú học được (mang tối đa ba) và tư chất: [tên, lời tả, nhân máu, công, thủ, nhanh, cộng chí mạng]
  const HOC_THU = ["thuVo", "thuCao", "thuDoc", "thuHat", "thuHu", "thuDung", "thuHoi", "thuChe", "thuCo", "thuRu", "thuGoi"],
    TU_CHAT = {
      deu: ["Đều Đặn", "Không thêm, không bớt", 1, 1, 1, 1, 0],
      hung: ["Hung Hăng", "Công +20%, máu −12%", 0.88, 1.2, 1, 1, 0],
      lilom: ["Lì Lợm", "Máu +20%, thủ +15%, công −15%", 1.2, 0.85, 1.15, 1, 0],
      lanh: ["Lanh Lẹ", "Nhanh +15%, thủ −15%", 1, 1, 0.85, 1.15, 0],
      tinh: ["Tinh Ranh", "Chí mạng +15%, máu −8%", 0.92, 1, 1, 1, 15],
    };
  Object.assign(D, { PET, THU, HOC_THU, TU_CHAT });
})((globalThis.KHD ??= {}));
