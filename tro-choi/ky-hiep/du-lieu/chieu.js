// Bắc Nam Truyền Kỳ: ngũ hành, trạng thái và mọi chiêu (cả chiêu thú cưng).
((D) => {
  // Ngũ hành: đánh hành mình khắc thì đau thêm 30%, đánh ngược lại thì giảm 20%.
  const HANH = { kim: "Kim", moc: "Mộc", thuy: "Thuỷ", hoa: "Hoả", tho: "Thổ" },
    KHAC = { kim: "moc", moc: "tho", tho: "thuy", thuy: "hoa", hoa: "kim" },
    SINH = { moc: "hoa", hoa: "tho", tho: "kim", kim: "thuy", thuy: "moc" }; // tương sinh: Mộc sinh Hoả, Hoả sinh Thổ…
  // Trạng thái. xau: có hại, hoá giải được. ket: mất lượt.
  const TT = {
    choang: { ten: "Choáng", xau: 1, ket: 1, bt: "choang" },
    bang: { ten: "Đóng băng", xau: 1, ket: 1, bt: "bang" },
    doc: { ten: "Trúng độc", xau: 1, bt: "doc" },
    chay: { ten: "Cháy", xau: 1, bt: "lua" },
    cham: { ten: "Chậm", xau: 1, bt: "dongho" },
    cam: { ten: "Câm lặng", xau: 1, bt: "canh" },
    phagiap: { ten: "Vỡ giáp", xau: 1, bt: "giap" },
    yeu: { ten: "Yếu sức", xau: 1, bt: "x2" },
    khieu: { ten: "Bị khiêu khích", xau: 1, bt: "thet" },
    cong: { ten: "Tăng công", bt: "no" },
    thu: { ten: "Tăng thủ", bt: "khien" },
    nhanh: { ten: "Nhanh", bt: "tocBien" },
    hoidan: { ten: "Hồi dần", bt: "hoiMau" },
    ne: { ten: "Né đòn", bt: "gio" },
    phan: { ten: "Phản đòn", bt: "gai" },
    ho: { ten: "Hộ chủ", bt: "khienDoi" },
  };
  // Chiêu. h: kiểu hình ở san-dau.js, muc: 1 một địch, hang cả hàng, het cả đám, ngau ngẫu nhiên từng đòn, ta một đồng đội, caTa cả đội, minh bản thân.
  // he: sức mỗi đòn, lan: số đòn, nl: nội lực, cho: số lượt chờ. hq: hiệu ứng kèm theo (đọc ở luat.js, hàm ra).
  const c = (ten, h, bt, muc, he, nl, cho, hq = {}, lan = 1) => ({ ten, h, bt, muc, he, nl, cho, hq, lan });
  const CHIEU = {
    // Đánh thường, đan dược: ai cũng có
    thuong: c("Đánh thường", "thuong", "kiem", "1", 1, 0, 0, { no: 12 }),
    dan: c("Hồi Thiên Đan", "sang", "thuoc", "ta", 0, 0, 4, { hoi: 0.45 }),
    thu: c("Phòng thủ", "sang", "khien", "minh", 0, 0, 0, { minh: [["thu", 1]], khien: 0.1, no: 18 }),
    // Thú cưng
    hochu: c("Hộ Chủ", "sang", "khienDoi", "minh", 0, 0, 0, {
      minh: [
        ["ho", 1],
        ["thu", 1],
      ],
    }),
    thuVo: c("Vồ Mồi", "dau", "gai", "1", 1.7, 0, 2, { chi: 15 }),
    thuHoi: c("Liếm Lành", "co", "hoiMau", "ta", 0, 0, 2, { hoi: 0.2 }),
    thuChe: c("Che Chở", "sang", "khienDoi", "caTa", 0, 0, 3, { khien: 0.25 }),
    thuCo: c("Cổ Vũ", "lua", "thet", "caTa", 0, 0, 4, { minh: [["cong", 2]] }),
    thuCao: c("Cào Loạn", "dau", "gai", "ngau", 0.6, 0, 3, {}, 4),
    thuDoc: c("Nanh Độc", "doc", "doc", "1", 1, 0, 2, { tt: [["doc", 90, 3]] }),
    thuHat: c("Hất Bụi", "dat", "diaChan", "hang", 0.8, 0, 3, { tt: [["cham", 80, 2]] }),
    thuHu: c("Hú Dài", "ma", "thet", "het", 0.4, 0, 4, { tt: [["yeu", 75, 2]] }),
    thuDung: c("Húc Đầu", "dau", "choang", "1", 0.9, 0, 4, { tt: [["choang", 60, 1]] }),
    thuRu: c("Rũ Lông", "nuoc", "loc", "caTa", 0, 0, 4, { giai: 1, hoi: 0.06 }),
    thuGoi: c("Lay Gọi", "co", "hoiSinh", "ta", 0, 0, 6, { song: 0.35 }),
    // Kiếm Khách
    kiem1: c("Lưu Tinh Kiếm", "bay", "kiemkhi", "1", 0.75, 18, 0, {}, 3),
    kiem2: c("Hoành Tảo Thiên Quân", "dau", "kiemvu", "hang", 1.15, 30, 1),
    kiem3: c("Phá Giáp Kiếm", "thuong", "giap", "1", 1.5, 24, 2, { tt: [["phagiap", 100, 3]] }),
    kiem4: c("Kiếm Tâm", "sang", "no", "minh", 0, 20, 4, {
      minh: [
        ["cong", 3],
        ["nhanh", 3],
      ],
    }),
    kiem5: c("Nhất Kiếm Đoạn Hồn", "dau", "vukhi", "1", 2.3, 40, 3, { chi: 40, ket: 1 }),
    kiemX: c("Vạn Kiếm Quy Tông", "bay", "kiemvu", "het", 0.75, 0, 0, { chi: 20 }, 3),
    // Võ Tăng
    tang1: c("La Hán Quyền", "dau", "quyen", "1", 1.45, 16, 0, { tt: [["choang", 25, 1]] }),
    tang2: c("Sư Tử Hống", "dat", "thet", "het", 0.5, 26, 3, {
      tt: [
        ["khieu", 100, 2],
        ["yeu", 60, 2],
      ],
    }),
    tang3: c("Kim Chung Tráo", "sang", "khien", "minh", 0, 24, 4, {
      khien: 0.35,
      minh: [
        ["thu", 3],
        ["phan", 3],
      ],
    }),
    tang4: c("Kim Cương Chưởng", "dat", "chuong", "hang", 1.1, 28, 1, { tt: [["cham", 60, 2]] }),
    tang5: c("Thiết Bố Sam", "sang", "khienDoi", "caTa", 0, 36, 4, { khien: 0.18, minh: [["thu", 2]] }),
    tangX: c("Như Lai Thần Chưởng", "sang", "chuong", "het", 2, 0, 0, { tt: [["choang", 45, 1]] }),
    // Đạo Sĩ
    dao1: c("Chưởng Tâm Lôi", "dien", "set", "1", 1.7, 20, 0, { tt: [["choang", 18, 1]] }),
    dao2: c("Ngũ Lôi Chú", "dien", "setChuoi", "ngau", 0.8, 34, 1, {}, 5),
    dao3: c("Định Thân Phù", "ma", "bua2", "1", 0.6, 26, 3, {
      tt: [
        ["choang", 85, 1],
        ["cam", 100, 2],
      ],
    }),
    dao4: c("Bát Quái Trận", "sang", "amduong", "caTa", 0, 34, 4, {
      minh: [
        ["ne", 2],
        ["nhanh", 2],
      ],
    }),
    dao5: c("Thiên La Địa Võng", "dien", "loc", "het", 0.95, 44, 3, { tt: [["cham", 70, 2]] }),
    daoX: c("Cửu Thiên Huyền Lôi", "dien", "set", "het", 2.3, 0, 0, { tt: [["choang", 30, 1]] }),
    // Y Sư
    y1: c("Ngân Châm Độ Huyệt", "co", "phitieu", "1", 1.3, 14, 0, { tt: [["cam", 40, 1]] }),
    y2: c("Diệu Thủ Hồi Xuân", "co", "hoiMau", "ta", 0, 24, 0, { hoi: 0.38 }),
    y3: c("Phổ Độ Chúng Sinh", "co", "hoiDoi", "caTa", 0, 44, 2, { hoi: 0.24, minh: [["hoidan", 2]] }),
    y4: c("Giải Độc Tán", "nuoc", "loc", "caTa", 0, 26, 3, { giai: 1, hoi: 0.08 }),
    y5: c("Hoàn Hồn Đan", "sang", "hoiSinh", "ta", 0, 50, 5, { song: 0.55 }),
    yX: c("Vạn Vật Sinh Sôi", "co", "hoiSinh", "caTa", 0, 0, 0, { song: 0.4, hoi: 0.55, giai: 1, khien: 0.12 }),
    // Thích Khách
    thich1: c("Ảnh Sát", "ma", "phitieu", "1", 1.35, 18, 0, { chi: 45 }),
    thich2: c("Tẩm Độc Phi Đao", "doc", "doc", "hang", 0.8, 24, 1, { tt: [["doc", 85, 3]] }),
    thich3: c("Đoạt Mệnh", "ma", "boss", "1", 1.9, 34, 2, { ket: 1.2, xuyen: 0.4 }),
    thich4: c("Ẩn Thân", "ma", "gio", "minh", 0, 18, 4, {
      minh: [
        ["ne", 3],
        ["cong", 2],
      ],
      no: 20,
    }),
    thich5: c("Loạn Vũ Phi Tiêu", "bay", "muaten", "ngau", 0.62, 34, 2, { tt: [["doc", 25, 2]] }, 7),
    thichX: c("Thập Diện Mai Phục", "ma", "phitieu", "1", 0.95, 0, 0, { chi: 35, xuyen: 0.5 }, 7),
    // Hiệp Sĩ
    hiep1: c("Chém Thánh", "sang", "kiem", "1", 1.4, 16, 0, { hoiMinh: 0.08 }),
    hiep2: c("Khiên Đập", "dau", "khien", "1", 1.1, 22, 2, { tt: [["choang", 70, 1]] }),
    hiep3: c("Thách Đấu", "lua", "thet", "het", 0.35, 22, 3, { tt: [["khieu", 100, 2]], khien: 0.22 }),
    hiep4: c("Lời Thề Hộ Vệ", "sang", "khienDoi", "caTa", 0, 38, 4, { minh: [["thu", 3]], khien: 0.14 }),
    hiep5: c("Xung Phong", "dau", "cuoi", "hang", 1.25, 30, 2, { tt: [["phagiap", 55, 2]] }),
    hiepX: c("Phán Quyết", "sang", "vukhi", "het", 1.8, 0, 0, { tt: [["yeu", 80, 3]], khienCa: 0.15 }),
    // Pháp Sư
    phap1: c("Cầu Lửa", "lua", "cauLua", "1", 1.65, 20, 0, { tt: [["chay", 60, 2]] }),
    phap2: c("Bão Tuyết", "bang", "bangTran", "het", 0.85, 40, 2, {
      tt: [
        ["bang", 24, 1],
        ["cham", 50, 2],
      ],
    }),
    phap3: c("Mũi Tên Băng", "bang", "bangTien", "1", 1.3, 24, 1, { tt: [["bang", 50, 1]] }),
    phap4: c("Mưa Thiên Thạch", "lua", "muaLua", "ngau", 0.95, 42, 2, { tt: [["chay", 35, 2]] }, 5),
    phap5: c("Khiên Phép", "nuoc", "khien", "caTa", 0, 32, 4, { khien: 0.2 }),
    phapX: c("Tận Thế", "lua", "muaLua", "het", 2.5, 0, 0, { tt: [["chay", 100, 3]] }),
    // Cung Thủ
    cung1: c("Bắn Kép", "bay", "cung", "1", 0.85, 16, 0, { chi: 10 }, 2),
    cung2: c("Mưa Tên", "bay", "muaten", "het", 0.8, 32, 1),
    cung3: c("Tên Lửa", "lua", "tenlua", "hang", 1.05, 26, 1, { tt: [["chay", 80, 2]] }),
    cung4: c("Mắt Đại Bàng", "bay", "mat", "caTa", 0, 26, 4, { minh: [["cong", 3]] }),
    cung5: c("Xuyên Tâm Tiễn", "dau", "cung", "1", 2, 36, 2, { xuyen: 0.8 }),
    cungX: c("Vũ Điệu Mũi Tên", "bay", "muaten", "ngau", 0.95, 0, 0, { chi: 30 }, 9),
    // Cuồng Chiến
    cuong1: c("Bổ Rìu", "dau", "riu", "1", 1.6, 16, 0, { hut: 0.2 }),
    cuong2: c("Lốc Xoáy", "bay", "loc", "hang", 1.2, 28, 1, { hut: 0.12 }),
    cuong3: c("Khát Máu", "lua", "huViet", "minh", 0, 20, 4, {
      minh: [
        ["cong", 4],
        ["nhanh", 3],
      ],
      no: 25,
    }),
    cuong4: c("Địa Chấn", "dat", "diaChan", "het", 0.85, 36, 2, { tt: [["choang", 28, 1]] }),
    cuong5: c("Liều Mạng", "lua", "no", "1", 2.6, 24, 3, { hy: 0.12, hut: 0.25 }),
    cuongX: c("Cuồng Phong Tử Chiến", "dau", "riu", "ngau", 1.05, 0, 0, { hut: 0.3 }, 8),
    // Thương Khách
    giao1: c("Nhất Điểm Hàn Mang", "dau", "giao", "1", 1.5, 16, 0, { tt: [["phagiap", 35, 2]] }),
    giao2: c("Hoành Thương Quét Trận", "bay", "loc", "hang", 1.15, 28, 1),
    giao3: c("Hồi Mã Thương", "dau", "cuoi", "1", 1.75, 28, 2, { minh: [["phan", 2]], hoiMinh: 0.06 }),
    giao4: c("Thiết Kỵ Trận", "sang", "cuoi", "caTa", 0, 34, 4, {
      minh: [
        ["nhanh", 2],
        ["phan", 2],
      ],
      khien: 0.12,
    }),
    giao5: c("Bách Điểu Triều Phượng", "lua", "giao", "ngau", 0.7, 36, 2, { chi: 15 }, 6),
    giaoX: c("Long Đảm Phá Trận", "rong", "giao", "het", 1.05, 0, 0, { tt: [["phagiap", 70, 3]], xuyen: 0.2 }, 2),
    // Cầm Sư
    tien1: c("Cung Thương Chỉ", "ma", "gio", "1", 0.78, 16, 0, { tt: [["yeu", 40, 2]] }, 2),
    tien2: c("Thất Huyền Loạn Vũ", "bay", "song", "ngau", 0.72, 32, 1, {}, 5),
    tien3: c("Nhiếp Hồn Khúc", "ma", "ngu", "het", 0.6, 34, 3, {
      tt: [
        ["cam", 50, 2],
        ["cham", 60, 2],
      ],
    }),
    tien4: c("Phá Trận Nhạc", "sang", "thet", "caTa", 0, 38, 4, {
      minh: [
        ["cong", 2],
        ["nhanh", 2],
      ],
    }),
    tien5: c("Thanh Tâm Khúc", "co", "hoiDoi", "caTa", 0, 36, 3, { giai: 1, hoi: 0.12, minh: [["hoidan", 2]] }),
    tienX: c("Thiên Âm Bát Khúc", "ma", "song", "het", 0.68, 0, 0, { tt: [["yeu", 70, 3]], khienCa: 0.12 }, 3),
    // Chiêu của quái và trùm
    can: c("Cắn", "dau", "gai", "1", 1.3, 0, 2),
    nhotdoc: c("Phun Độc", "doc", "doc", "1", 0.8, 0, 3, { tt: [["doc", 70, 2]] }),
    tru: c("Lời Nguyền", "ma", "ma", "1", 0.9, 0, 3, { tt: [["yeu", 75, 2]] }),
    thoLua: c("Thở Lửa", "lua", "lua", "hang", 1, 0, 3, { tt: [["chay", 55, 2]] }),
    hoiQuai: c("Liếm Vết Thương", "co", "hoiMau", "ta", 0, 0, 4, { hoi: 0.25 }),
    damDat: c("Dậm Đất", "dat", "diaChan", "het", 0.75, 0, 4, { tt: [["choang", 22, 1]] }),
    gamThet: c("Gầm Thét", "rong", "thet", "caTa", 0, 0, 5, { minh: [["cong", 3]] }),
    hutMau: c("Hút Máu", "doc", "huViet", "1", 1.4, 0, 3, { hut: 0.6 }),
    laser: c("Tia Laze", "dien", "set", "hang", 1.25, 0, 3, { tt: [["phagiap", 50, 2]] }),
    bangGia: c("Hơi Thở Băng", "bang", "bang", "hang", 0.9, 0, 3, { tt: [["bang", 35, 1]] }),
    giap: c("Vỏ Cứng", "sang", "khien", "minh", 0, 0, 5, {
      khien: 0.12,
      minh: [
        ["thu", 3],
        ["phan", 2],
      ],
    }),
    diet: c("Huỷ Diệt", "ma", "boss", "het", 1.5, 0, 6, { tt: [["phagiap", 60, 2]] }),
    vanCong: c("Thiên Địa Chấn", "rong", "boss", "het", 1.3, 0, 0, { don: 1 }), // trùm vận công xong thì bung ra. don: đang Phòng thủ thì chịu nửa
    // Thế vận công riêng của từng trùm (VAN_TRUM ở che-do.js). Mỗi đòn nhẹ hơn Thiên Địa Chấn vì có kèm trạng thái.
    vanDoc: c("Vạn Độc Triều Dâng", "doc", "doc", "het", 1.05, 0, 0, { don: 1, tt: [["doc", 100, 3]] }),
    vanBang: c("Tuyết Táng", "bang", "bangTran", "het", 1.1, 0, 0, {
      don: 1,
      tt: [
        ["bang", 25, 1],
        ["cham", 80, 2],
      ],
    }),
    vanLua: c("Phần Thiên Hoả Hải", "lua", "muaLua", "het", 1.05, 0, 0, { don: 1, tt: [["chay", 100, 3]] }),
    vanHon: c("Nhiếp Hồn Đại Pháp", "ma", "huViet", "het", 1.1, 0, 0, { don: 1, hut: 0.25, tt: [["yeu", 60, 2]] }),
    vanLoi: c("Thiên Lôi Liên Kích", "dien", "setChuoi", "ngau", 0.85, 0, 0, { don: 1, tt: [["phagiap", 40, 2]] }, 10),
    vanTram: c("Nhất Đao Lưỡng Đoạn", "dau", "vukhi", "hang", 1.75, 0, 0, { don: 1 }),
    goiLinh: c("Gọi Lính", "ma", "doi", "minh", 0, 0, 7, { goi: 2 }),
  };
  const CHIEU_THU = { danh: ["thuVo"], hoi: ["thuVo", "thuHoi"], khien: ["thuVo", "thuChe"], no: ["thuVo", "thuCo"] };
  Object.assign(D, { HANH, KHAC, SINH, TT, CHIEU, CHIEU_THU });
})((globalThis.KHD ??= {}));
