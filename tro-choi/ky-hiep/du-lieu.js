// Bắc Nam Truyền Kỳ: toàn bộ số liệu. Phái, chiêu, trang bị, quái, phụ bản. Không có hàm vẽ nào ở đây, chạy được trong Node.
((goc) => {
  // Ngũ hành: đánh hành mình khắc thì đau thêm 30%, đánh ngược lại thì giảm 20%.
  const HANH = { kim: "Kim", moc: "Mộc", thuy: "Thuỷ", hoa: "Hoả", tho: "Thổ" }, KHAC = { kim: "moc", moc: "tho", tho: "thuy", thuy: "hoa", hoa: "kim" };
  // Trạng thái. xau: có hại, hoá giải được. ket: mất lượt.
  const TT = {
    choang: { ten: "Choáng", xau: 1, ket: 1, bt: "choang" }, bang: { ten: "Đóng băng", xau: 1, ket: 1, bt: "bang" }, doc: { ten: "Trúng độc", xau: 1, bt: "doc" }, chay: { ten: "Cháy", xau: 1, bt: "lua" },
    cham: { ten: "Chậm", xau: 1, bt: "dongho" }, cam: { ten: "Câm lặng", xau: 1, bt: "canh" }, phagiap: { ten: "Vỡ giáp", xau: 1, bt: "giap" }, yeu: { ten: "Yếu sức", xau: 1, bt: "x2" }, khieu: { ten: "Bị khiêu khích", xau: 1, bt: "thet" },
    cong: { ten: "Tăng công", bt: "no" }, thu: { ten: "Tăng thủ", bt: "khien" }, nhanh: { ten: "Nhanh", bt: "tocBien" }, hoidan: { ten: "Hồi dần", bt: "hoiMau" }, ne: { ten: "Né đòn", bt: "gio" }, phan: { ten: "Phản đòn", bt: "gai" }, ho: { ten: "Hộ chủ", bt: "khienDoi" },
  };
  // Chiêu. h: kiểu hình ở san-dau.js, muc: 1 một địch, hang cả hàng, het cả đám, ngau ngẫu nhiên từng đòn, ta một đồng đội, caTa cả đội, minh bản thân.
  // he: sức mỗi đòn, lan: số đòn, nl: nội lực, cho: số lượt chờ. hq: hiệu ứng kèm theo (đọc ở luat.js, hàm ra).
  const c = (ten, h, bt, muc, he, nl, cho, hq = {}, lan = 1) => ({ ten, h, bt, muc, he, nl, cho, hq, lan });
  const CHIEU = {
    // Đánh thường, đan dược: ai cũng có
    thuong: c("Đánh thường", "thuong", "kiem", "1", 1, 0, 0, { no: 12 }), dan: c("Hồi Thiên Đan", "sang", "thuoc", "ta", 0, 0, 4, { hoi: 0.45 }), thu: c("Phòng thủ", "sang", "khien", "minh", 0, 0, 0, { minh: [["thu", 1]], khien: 0.1, no: 18 }),
    // Thú cưng
    hochu: c("Hộ Chủ", "sang", "khienDoi", "minh", 0, 0, 0, { minh: [["ho", 1], ["thu", 1]] }), thuVo: c("Vồ Mồi", "dau", "gai", "1", 1.7, 0, 2, { chi: 15 }), thuHoi: c("Liếm Lành", "co", "hoiMau", "ta", 0, 0, 2, { hoi: 0.2 }), thuChe: c("Che Chở", "sang", "khienDoi", "caTa", 0, 0, 3, { khien: 0.25 }), thuCo: c("Cổ Vũ", "lua", "thet", "caTa", 0, 0, 4, { minh: [["cong", 2]] }),
    thuCao: c("Cào Loạn", "dau", "gai", "ngau", 0.6, 0, 3, {}, 4), thuDoc: c("Nanh Độc", "doc", "doc", "1", 1, 0, 2, { tt: [["doc", 90, 3]] }), thuHat: c("Hất Bụi", "dat", "diaChan", "hang", 0.8, 0, 3, { tt: [["cham", 80, 2]] }), thuHu: c("Hú Dài", "ma", "thet", "het", 0.4, 0, 4, { tt: [["yeu", 75, 2]] }), thuDung: c("Húc Đầu", "dau", "choang", "1", 0.9, 0, 4, { tt: [["choang", 60, 1]] }), thuRu: c("Rũ Lông", "nuoc", "loc", "caTa", 0, 0, 4, { giai: 1, hoi: 0.06 }), thuGoi: c("Lay Gọi", "co", "hoiSinh", "ta", 0, 0, 6, { song: 0.35 }),
    // Kiếm Khách
    kiem1: c("Lưu Tinh Kiếm", "bay", "kiemkhi", "1", 0.75, 18, 0, {}, 3), kiem2: c("Hoành Tảo Thiên Quân", "dau", "kiemvu", "hang", 1.15, 30, 1), kiem3: c("Phá Giáp Kiếm", "thuong", "giap", "1", 1.5, 24, 2, { tt: [["phagiap", 100, 3]] }), kiem4: c("Kiếm Tâm", "sang", "no", "minh", 0, 20, 4, { minh: [["cong", 3], ["nhanh", 3]] }), kiem5: c("Nhất Kiếm Đoạn Hồn", "dau", "vukhi", "1", 2.3, 40, 3, { chi: 40, ket: 1 }), kiemX: c("Vạn Kiếm Quy Tông", "bay", "kiemvu", "het", 0.75, 0, 0, { chi: 20 }, 3),
    // Võ Tăng
    tang1: c("La Hán Quyền", "dau", "quyen", "1", 1.45, 16, 0, { tt: [["choang", 25, 1]] }), tang2: c("Sư Tử Hống", "dat", "thet", "het", 0.5, 26, 3, { tt: [["khieu", 100, 2], ["yeu", 60, 2]] }), tang3: c("Kim Chung Tráo", "sang", "khien", "minh", 0, 24, 4, { khien: 0.35, minh: [["thu", 3], ["phan", 3]] }), tang4: c("Kim Cương Chưởng", "dat", "chuong", "hang", 1.1, 28, 1, { tt: [["cham", 60, 2]] }), tang5: c("Thiết Bố Sam", "sang", "khienDoi", "caTa", 0, 36, 4, { khien: 0.18, minh: [["thu", 2]] }), tangX: c("Như Lai Thần Chưởng", "sang", "chuong", "het", 2, 0, 0, { tt: [["choang", 45, 1]] }),
    // Đạo Sĩ
    dao1: c("Chưởng Tâm Lôi", "dien", "set", "1", 1.7, 20, 0, { tt: [["choang", 18, 1]] }), dao2: c("Ngũ Lôi Chú", "dien", "setChuoi", "ngau", 0.8, 34, 1, {}, 5), dao3: c("Định Thân Phù", "ma", "bua2", "1", 0.6, 26, 3, { tt: [["choang", 85, 1], ["cam", 100, 2]] }), dao4: c("Bát Quái Trận", "sang", "amduong", "caTa", 0, 34, 4, { minh: [["ne", 2], ["nhanh", 2]] }), dao5: c("Thiên La Địa Võng", "dien", "loc", "het", 0.95, 44, 3, { tt: [["cham", 70, 2]] }), daoX: c("Cửu Thiên Huyền Lôi", "dien", "set", "het", 2.3, 0, 0, { tt: [["choang", 30, 1]] }),
    // Y Sư
    y1: c("Ngân Châm Độ Huyệt", "co", "phitieu", "1", 1.3, 14, 0, { tt: [["cam", 40, 1]] }), y2: c("Diệu Thủ Hồi Xuân", "co", "hoiMau", "ta", 0, 24, 0, { hoi: 0.38 }), y3: c("Phổ Độ Chúng Sinh", "co", "hoiDoi", "caTa", 0, 44, 2, { hoi: 0.24, minh: [["hoidan", 2]] }), y4: c("Giải Độc Tán", "nuoc", "loc", "caTa", 0, 26, 3, { giai: 1, hoi: 0.08 }), y5: c("Hoàn Hồn Đan", "sang", "hoiSinh", "ta", 0, 50, 5, { song: 0.55 }), yX: c("Vạn Vật Sinh Sôi", "co", "hoiSinh", "caTa", 0, 0, 0, { song: 0.4, hoi: 0.55, giai: 1, khien: 0.12 }),
    // Thích Khách
    thich1: c("Ảnh Sát", "ma", "phitieu", "1", 1.35, 18, 0, { chi: 45 }), thich2: c("Tẩm Độc Phi Đao", "doc", "doc", "hang", 0.8, 24, 1, { tt: [["doc", 85, 3]] }), thich3: c("Đoạt Mệnh", "ma", "boss", "1", 1.9, 34, 2, { ket: 1.2, xuyen: 0.4 }), thich4: c("Ẩn Thân", "ma", "gio", "minh", 0, 18, 4, { minh: [["ne", 3], ["cong", 2]], no: 20 }), thich5: c("Loạn Vũ Phi Tiêu", "bay", "muaten", "ngau", 0.62, 34, 2, { tt: [["doc", 25, 2]] }, 7), thichX: c("Thập Diện Mai Phục", "ma", "phitieu", "1", 0.95, 0, 0, { chi: 35, xuyen: 0.5 }, 7),
    // Hiệp Sĩ
    hiep1: c("Chém Thánh", "sang", "kiem", "1", 1.4, 16, 0, { hoiMinh: 0.08 }), hiep2: c("Khiên Đập", "dau", "khien", "1", 1.1, 22, 2, { tt: [["choang", 70, 1]] }), hiep3: c("Thách Đấu", "lua", "thet", "het", 0.35, 22, 3, { tt: [["khieu", 100, 2]], khien: 0.22 }), hiep4: c("Lời Thề Hộ Vệ", "sang", "khienDoi", "caTa", 0, 38, 4, { minh: [["thu", 3]], khien: 0.14 }), hiep5: c("Xung Phong", "dau", "cuoi", "hang", 1.25, 30, 2, { tt: [["phagiap", 55, 2]] }), hiepX: c("Phán Quyết", "sang", "vukhi", "het", 1.8, 0, 0, { tt: [["yeu", 80, 3]], khienCa: 0.15 }),
    // Pháp Sư
    phap1: c("Cầu Lửa", "lua", "cauLua", "1", 1.65, 20, 0, { tt: [["chay", 60, 2]] }), phap2: c("Bão Tuyết", "bang", "bangTran", "het", 0.85, 40, 2, { tt: [["bang", 24, 1], ["cham", 50, 2]] }), phap3: c("Mũi Tên Băng", "bang", "bangTien", "1", 1.3, 24, 1, { tt: [["bang", 50, 1]] }), phap4: c("Mưa Thiên Thạch", "lua", "muaLua", "ngau", 0.95, 42, 2, { tt: [["chay", 35, 2]] }, 5), phap5: c("Khiên Phép", "nuoc", "khien", "caTa", 0, 32, 4, { khien: 0.2 }), phapX: c("Tận Thế", "lua", "muaLua", "het", 2.5, 0, 0, { tt: [["chay", 100, 3]] }),
    // Cung Thủ
    cung1: c("Bắn Kép", "bay", "cung", "1", 0.85, 16, 0, { chi: 10 }, 2), cung2: c("Mưa Tên", "bay", "muaten", "het", 0.8, 32, 1), cung3: c("Tên Lửa", "lua", "tenlua", "hang", 1.05, 26, 1, { tt: [["chay", 80, 2]] }), cung4: c("Mắt Đại Bàng", "bay", "mat", "caTa", 0, 26, 4, { minh: [["cong", 3]] }), cung5: c("Xuyên Tâm Tiễn", "dau", "cung", "1", 2, 36, 2, { xuyen: 0.8 }), cungX: c("Vũ Điệu Mũi Tên", "bay", "muaten", "ngau", 0.95, 0, 0, { chi: 30 }, 9),
    // Cuồng Chiến
    cuong1: c("Bổ Rìu", "dau", "riu", "1", 1.6, 16, 0, { hut: 0.2 }), cuong2: c("Lốc Xoáy", "bay", "loc", "hang", 1.2, 28, 1, { hut: 0.12 }), cuong3: c("Khát Máu", "lua", "huViet", "minh", 0, 20, 4, { minh: [["cong", 4], ["nhanh", 3]], no: 25 }), cuong4: c("Địa Chấn", "dat", "diaChan", "het", 0.85, 36, 2, { tt: [["choang", 28, 1]] }), cuong5: c("Liều Mạng", "lua", "no", "1", 2.6, 24, 3, { hy: 0.12, hut: 0.25 }), cuongX: c("Cuồng Phong Tử Chiến", "dau", "riu", "ngau", 1.05, 0, 0, { hut: 0.3 }, 8),
    // Thương Khách
    giao1: c("Nhất Điểm Hàn Mang", "dau", "giao", "1", 1.5, 16, 0, { tt: [["phagiap", 35, 2]] }), giao2: c("Hoành Thương Quét Trận", "bay", "loc", "hang", 1.15, 28, 1), giao3: c("Hồi Mã Thương", "dau", "cuoi", "1", 1.75, 28, 2, { minh: [["phan", 2]], hoiMinh: 0.06 }), giao4: c("Thiết Kỵ Trận", "sang", "cuoi", "caTa", 0, 34, 4, { minh: [["nhanh", 2], ["phan", 2]], khien: 0.12 }), giao5: c("Bách Điểu Triều Phượng", "lua", "giao", "ngau", 0.7, 36, 2, { chi: 15 }, 6), giaoX: c("Long Đảm Phá Trận", "rong", "giao", "het", 1.05, 0, 0, { tt: [["phagiap", 70, 3]], xuyen: 0.2 }, 2),
    // Chiêu của quái và trùm
    can: c("Cắn", "dau", "gai", "1", 1.3, 0, 2), nhotdoc: c("Phun Độc", "doc", "doc", "1", 0.8, 0, 3, { tt: [["doc", 70, 2]] }), tru: c("Lời Nguyền", "ma", "ma", "1", 0.9, 0, 3, { tt: [["yeu", 75, 2]] }), thoLua: c("Thở Lửa", "lua", "lua", "hang", 1, 0, 3, { tt: [["chay", 55, 2]] }), hoiQuai: c("Liếm Vết Thương", "co", "hoiMau", "ta", 0, 0, 4, { hoi: 0.25 }), damDat: c("Dậm Đất", "dat", "diaChan", "het", 0.75, 0, 4, { tt: [["choang", 22, 1]] }), gamThet: c("Gầm Thét", "rong", "thet", "caTa", 0, 0, 5, { minh: [["cong", 3]] }), hutMau: c("Hút Máu", "doc", "huViet", "1", 1.4, 0, 3, { hut: 0.6 }), laser: c("Tia Laze", "dien", "set", "hang", 1.25, 0, 3, { tt: [["phagiap", 50, 2]] }), bangGia: c("Hơi Thở Băng", "bang", "bang", "hang", 0.9, 0, 3, { tt: [["bang", 35, 1]] }), giap: c("Vỏ Cứng", "sang", "khien", "minh", 0, 0, 5, { khien: 0.12, minh: [["thu", 3], ["phan", 2]] }), diet: c("Huỷ Diệt", "ma", "boss", "het", 1.5, 0, 6, { tt: [["phagiap", 60, 2]] }), goiLinh: c("Gọi Lính", "ma", "doi", "minh", 0, 0, 7, { goi: 2 }),
  };
  // Phái: cs là chỉ số gốc cấp 1 [máu, công, thủ, nhanh, chí mạng %, né %]. vk: vũ khí cầm tay. hang: 0 đứng trước, 1 đứng sau.
  const PHAI = {
    kiem: { ten: "Kiếm Khách", phe: "nam", hanh: "kim", hang: 0, vk: "kiem", nv: "mini_male_c", cs: [510, 115, 60, 108, 14, 6], ta: "Nhiều đòn, đánh một người rất đau.", ch: ["kiem1", "kiem2", "kiem3", "kiem4", "kiem5"], x: "kiemX" },
    tang: { ten: "Võ Tăng", phe: "nam", hanh: "tho", hang: 0, vk: "gay", nv: "mini_male_b", cs: [700, 88, 92, 90, 5, 3], ta: "Đỡ đòn cho cả đội, khiêu khích, làm choáng.", ch: ["tang1", "tang2", "tang3", "tang4", "tang5"], x: "tangX" },
    dao: { ten: "Đạo Sĩ", phe: "nam", hanh: "moc", hang: 1, vk: "phattran", nv: "mini_male_e", cs: [430, 115, 50, 104, 8, 6], ta: "Gọi sấm sét, khoá chân địch.", ch: ["dao1", "dao2", "dao3", "dao4", "dao5"], x: "daoX" },
    y: { ten: "Y Sư", phe: "nam", hanh: "thuy", hang: 1, vk: "quat", nv: "mini_female_d", cs: [460, 88, 55, 106, 5, 6], ta: "Hồi máu, giải độc, cứu người ngã.", ch: ["y1", "y2", "y3", "y4", "y5"], x: "yX" },
    thich: { ten: "Thích Khách", phe: "nam", hanh: "moc", hang: 0, vk: "dao", nv: "mini_female_a", cs: [430, 120, 48, 122, 24, 14], ta: "Nhanh nhất, chí mạng cao, tẩm độc.", ch: ["thich1", "thich2", "thich3", "thich4", "thich5"], x: "thichX" },
    hiep: { ten: "Hiệp Sĩ", phe: "bac", hanh: "kim", hang: 0, vk: "kiemkhien", nv: "mini_male_d", cs: [660, 94, 90, 92, 7, 3], ta: "Giáp dày, che chở đồng đội.", ch: ["hiep1", "hiep2", "hiep3", "hiep4", "hiep5"], x: "hiepX" },
    phap: { ten: "Pháp Sư", phe: "bac", hanh: "hoa", hang: 1, vk: "truong", nv: "mini_female_b", cs: [440, 134, 48, 98, 10, 4], ta: "Lửa và băng, đánh cả đám rất mạnh.", ch: ["phap1", "phap2", "phap3", "phap4", "phap5"], x: "phapX" },
    cung: { ten: "Cung Thủ", phe: "bac", hanh: "thuy", hang: 1, vk: "cung", nv: "mini_female_f", cs: [450, 114, 52, 114, 18, 8], ta: "Bắn xa, xuyên giáp, tăng công cả đội.", ch: ["cung1", "cung2", "cung3", "cung4", "cung5"], x: "cungX" },
    cuong: { ten: "Cuồng Chiến", phe: "bac", hanh: "hoa", hang: 0, vk: "riu", nv: "mini_male_f", cs: [580, 118, 58, 100, 12, 4], ta: "Càng đánh càng hút máu, liều mạng.", ch: ["cuong1", "cuong2", "cuong3", "cuong4", "cuong5"], x: "cuongX" },
    giao: { ten: "Thương Khách", phe: "bac", hanh: "tho", hang: 0, vk: "giao", nv: "mini_male_a", cs: [580, 102, 72, 103, 10, 5], ta: "Thương dài đâm vỡ giáp, vừa đánh vừa phản đòn.", ch: ["giao1", "giao2", "giao3", "giao4", "giao5"], x: "giaoX" },
  };
  for (const [p, o] of Object.entries(PHAI)) for (const k of [...o.ch, o.x]) CHIEU[k].p = p;

  // ---------- Trang bị: 18 ô × 9 bộ × 6 phẩm, món nào cũng lấy được ngay. Mỗi ô góp bao nhiêu phần chỉ số khi đạt tối đa. ----------
  const O = {
    vukhi: ["Vũ khí", { cong: 1.2 }], mu: ["Mũ", { mau: 0.45, thu: 0.25 }], ao: ["Áo", { mau: 0.45, thu: 0.6 }], quan: ["Quần", { mau: 0.5, thu: 0.2 }], giay: ["Giày", { nhanh: 0.18 }], gang: ["Găng", { cong: 0.5 }], dai: ["Đai", { mau: 0.4, thu: 0.25 }], choang2: ["Áo choàng", { thu: 0.45 }], canh: ["Cánh", { cong: 0.35, nhanh: 0.1 }],
    nhan: ["Nhẫn", { chi: 14 }], day: ["Dây chuyền", { cong: 0.35, nl: 0.4 }], bongtai: ["Bông tai", { chi: 8, ne: 4 }], mat: ["Mặt nạ", { ne: 8 }], ngoc: ["Ngọc bội", { mau: 0.4, cong: 0.25 }], bua2: ["Bùa hộ mệnh", { mau: 0.3, thu: 0.45, nl: 0.3 }], thoitrang: ["Thời trang", { mau: 0.2, cong: 0.15, thu: 0.2 }], pet: ["Thú cưng", { cong: 0.1, mau: 0.1 }], thu: ["Thú cưỡi", { nhanh: 0.12, mau: 0.1 }],
  };
  const PHAM = [["Thường", "#8d8d8d"], ["Tốt", "#4a9d3f"], ["Hiếm", "#2f7fe0"], ["Sử thi", "#9b46dc"], ["Huyền thoại", "#ee8a1c"], ["Vô song", "#e0342c"]], CUONG = 16;
  // Bộ: mặc đủ 6 món được dòng đầu, đủ 12 món được dòng sau. mau: màu áo choàng, cánh, hào quang.
  const BO = {
    huyetlong: { ten: "Huyết Long", mau: 0xe0342c, b1: ["Công +25%", { cong: 0.25 }], b2: ["Hút máu 18%", { hut: 0.18 }] },
    huyenvu: { ten: "Huyền Vũ", mau: 0x3a8f7a, b1: ["Thủ +60%, máu +15%", { thu: 0.6, mau: 0.15 }], b2: ["Phản lại 35% sát thương", { phan: 0.35 }] },
    thanhphong: { ten: "Thanh Phong", mau: 0x4fc3f7, b1: ["Nhanh +8%", { nhanh: 0.08 }], b2: ["Né +10%", { ne: 10 }] },
    kimo: { ten: "Kim Ô", mau: 0xffc21f, b1: ["Chí mạng +12%", { chi: 12 }], b2: ["Chí mạng đau thêm 50%", { chiHe: 0.5 }] },
    phuonghoang: { ten: "Phượng Hoàng", mau: 0xff7a2f, b1: ["Máu +20%", { mau: 0.2 }], b2: ["Mỗi trận sống lại một lần với 25% máu", { hoisinh: 0.25 }] },
    bangtam: { ten: "Băng Tâm", mau: 0x9fe8ff, b1: ["Công +15%, nội lực +50%", { cong: 0.15, nl: 0.5 }], b2: ["Kháng 75% trạng thái xấu", { khang: 75 }] },
    amanh: { ten: "Ám Ảnh", mau: 0x6a45c9, b1: ["Công +12%, nhanh +6%", { cong: 0.12, nhanh: 0.06 }], b2: ["Bỏ qua 25% thủ của địch", { xuyen: 0.25 }] },
    thanhquang: { ten: "Thánh Quang", mau: 0xfff2a8, b1: ["Máu +15%, hồi máu mạnh thêm 50%", { mau: 0.15, hoiHe: 0.5 }], b2: ["Mỗi lượt hồi 8% máu", { hoiLuot: 0.08 }] },
    loithan: { ten: "Lôi Thần", mau: 0x5b7bff, b1: ["Nộ tăng nhanh thêm 40%", { noHe: 0.4 }], b2: ["25% đánh thêm một tia sét", { set: 0.25 }] },
  };
  // Tiềm năng: mỗi cấp được 4 điểm. Số bên phải là phần cộng cho mỗi điểm. suc chỉ có ích cho phái đánh vật lý, tri chỉ có ích cho phái phép.
  const TIEM = {
    suc: ["Sức mạnh", "Tăng công cho phái đánh vật lý.", { cong: 0.001 }], the: ["Thể lực", "Tăng máu và thủ.", { mau: 0.0011, thu: 0.0005 }], nhanh: ["Nhanh nhẹn", "Ra tay sớm, dễ được đánh hai lần trong một hiệp, né tốt hơn.", { nhanh: 0.0007, ne: 0.015 }],
    tri: ["Trí lực", "Tăng công cho phái phép: Đạo Sĩ, Y Sư, Pháp Sư.", { cong: 0.001 }], cam: ["Cảm trí", "Kháng trạng thái xấu, thêm nội lực, hồi máu mạnh hơn.", { khang: 0.12, nl: 0.0015, hoiHe: 0.001 }],
  }, PHEP = ["dao", "y", "phap"];
  // Chiêu bị động: học tới cấp 10, luôn có tác dụng. Số bên phải là phần cộng cho mỗi cấp.
  const BI_DONG = {
    binhkhi: ["Thành Thạo Binh Khí", "Công +1,2%", "vukhi", { cong: 0.012 }], cuongthan: ["Cường Thân", "Máu +1,2%", "hoiMau", { mau: 0.012 }], thietgiap: ["Thiết Giáp Công", "Thủ +2%", "giap", { thu: 0.02 }], nhanluc: ["Nhãn Lực", "Chí mạng +0,8%", "mat", { chi: 0.8 }], khinhthan: ["Khinh Thân Pháp", "Né +0,6%", "gio", { ne: 0.6 }],
    phagiap: ["Xuyên Tâm Kình", "Bỏ qua 1% thủ", "kiem", { xuyen: 0.01 }], noicong: ["Nội Công Tâm Pháp", "Nội lực +4%", "no", { nl: 0.04 }], haptinh: ["Hấp Tinh Quyết", "Hút máu 0,6%", "huViet", { hut: 0.006 }], duongsinh: ["Dưỡng Sinh Quyết", "Mỗi hiệp hồi 0,25% máu", "hoiDoi", { hoiLuot: 0.0025 }], sathu: ["Sát Thủ Kinh", "Chí mạng đau thêm 3%", "boss", { chiHe: 0.03 }],
  };
  // Ngọc: mỗi món đồ (trừ thú cưng, thú cưỡi) có hai lỗ, tất cả 32 lỗ. [tên, lời tả mỗi viên, màu, phần cộng]
  const NGOC = {
    hong: ["Hồng Ngọc", "Công +1,6%", "#ff5a4d", { cong: 0.016 }], luc: ["Lục Ngọc", "Máu +2%", "#4fd06a", { mau: 0.02 }], lam: ["Lam Ngọc", "Thủ +5%", "#4aa3ff", { thu: 0.05 }],
    hoang: ["Hoàng Ngọc", "Nhanh +0,3%", "#ffd23f", { nhanh: 0.003 }], tu: ["Tử Ngọc", "Chí mạng +0,6%", "#b46bff", { chi: 0.6 }], bach: ["Bạch Ngọc", "Né +0,3%", "#eef6ff", { ne: 0.3 }],
  };
  // Chỉ số riêng: mỗi món (trừ thú cưng, thú cưỡi) có ba dòng. Số là phần cộng khi món đạt Vô Song +16, món yếu hơn thì ít hơn. [tên, phần cộng]
  const DONG = { cong: ["Công", { cong: 0.008 }], mau: ["Máu", { mau: 0.01 }], thu: ["Thủ", { thu: 0.032 }], nhanh: ["Nhanh", { nhanh: 0.0017 }], chi: ["Chí mạng", { chi: 0.36 }], ne: ["Né", { ne: 0.15 }], xuyen: ["Xuyên giáp", { xuyen: 0.0045 }], hut: ["Hút máu", { hut: 0.0035 }], khang: ["Kháng xấu", { khang: 1.5 }], chiHe: ["Sát thương chí mạng", { chiHe: 0.007 }] };
  // Phù ma: mỗi món vẽ một lá phù, vũ khí toả sáng theo màu phù. [tên, lời tả, màu, phần cộng]
  const PHU_MA = {
    liethoa: ["Liệt Hoả Phù", "Chí mạng đau thêm 2%", "#ff6a2a", { chiHe: 0.02 }], huyet: ["Huyết Ảnh Phù", "Hút máu 0,9%", "#e0245e", { hut: 0.009 }], loi: ["Lôi Quang Phù", "1,8% đánh thêm tia sét", "#6f8bff", { set: 0.018 }], kimcuong: ["Kim Cương Phù", "Phản lại 1,8% sát thương", "#ffc93c", { phan: 0.018 }],
    phagiap: ["Phá Giáp Phù", "Bỏ qua 1,3% thủ", "#b06bff", { xuyen: 0.013 }], sinh: ["Trường Sinh Phù", "Mỗi hiệp hồi 0,3% máu", "#4fd06a", { hoiLuot: 0.003 }], no: ["Cuồng Nộ Phù", "Nộ tăng nhanh thêm 2%", "#ff4b3a", { noHe: 0.02 }], tam: ["Thanh Tâm Phù", "Kháng xấu 2,5%, hồi máu mạnh thêm 1,5%", "#7fe8ff", { khang: 2.5, hoiHe: 0.015 }],
  };
  // Đồng đội tự lo đồ: phái nào chuộng bộ, ngọc, phù nào.
  const DO_PHAI = { kiem: ["huyetlong", "hong", "liethoa"], tang: ["huyenvu", "luc", "kimcuong"], hiep: ["phuonghoang", "lam", "sinh"], y: ["thanhquang", "luc", "tam"], phap: ["loithan", "hong", "loi"], dao: ["bangtam", "hong", "loi"], cung: ["kimo", "tu", "phagiap"] }, DO_CHUNG = ["amanh", "hong", "huyet"];
  // Ép chiêu: năm ô này ép được một chiêu, món đạt tối đa thì chiêu đó thêm EP cấp cho cả đội.
  const O_EP = ["vukhi", "mu", "ao", "nhan", "day"], EP = 3;
  // Thú cưng: đi theo ngoài bản đồ, vào trận đứng trước mặt chủ và nghe lệnh riêng. viec: danh, hoi, khien, no
  const PET = {
    cao: ["Cáo Lửa", "fox", 0.75, "danh", "lua"], cho: ["Cún Vàng", "shiba", 0.75, "hoi", "sang"], meo: ["Mèo Điện", "cat", 0.7, "danh", "dien"], ech: ["Ếch Cốm", "frog", 0.6, "hoi", "nuoc"], rongcon: ["Rồng Con", "dragon_whelp", 0.95, "danh", "rong"], nai: ["Nai Ngọc", "deer", 1, "hoi", "co"],
    ong: ["Ong Giáp", "armored_bee", 0.8, "khien", "dat"], robo: ["Robo Bay", "robot_flyer", 0.8, "danh", "dien"], tuyet: ["Tuyết Con", "blob_yeti", 0.85, "khien", "bang"], doi: ["Dơi Tím", "bat", 0.75, "danh", "ma"], nam: ["Nấm Nhỏ", "mushroom_imp", 0.75, "hoi", "doc"], long: ["Khủng Long Nhí", "dino", 0.9, "no", "dau"],
  };
  const THU = { soi: ["Sói Xám", "wolf", 1.45], huou: ["Hươu Thần", "stag", 1.7], raptor: ["Khủng Long Chạy", "raptor", 1.6], samsung: ["Tam Giác Long", "triceratops", 1.6], husky: ["Husky Khổng Lồ", "husky", 1.4], rong: ["Phi Long", "wyvern", 1.9], mech: ["Cỗ Máy", "mech", 1.9], cao9: ["Cáo Khổng Lồ", "fox", 1.4] };

  // ---------- Quái: [tên, mô hình, cao, hành, máu, công, thủ, nhanh, chiêu, màu nhuộm] (máu, công, thủ so với một người chơi cùng cấp) ----------
  const q = (ten, mo, cao, hanh, mau, cong, thu, nhanh, ch, sac) => ({ ten, mo, cao, hanh, mau, cong, thu, nhanh, ch, sac });
  const QUAI = {
    nhot: q("Nhớt Cỏ", "slime_green", 0.9, "moc", 0.55, 0.6, 0.6, 85, ["nhotdoc"]), nhothong: q("Nhớt Hồng", "slime_pink", 0.9, "thuy", 0.55, 0.6, 0.6, 88, ["hoiQuai"]), nam: q("Nấm Quậy", "mushroom_imp", 1, "moc", 0.6, 0.65, 0.7, 90, ["nhotdoc"]), chimda: q("Chim Đá", "pebble_flyer", 1, "tho", 0.5, 0.7, 0.8, 104, ["can"]),
    soi: q("Sói Đêm", "wolf", 1.1, "kim", 0.65, 0.8, 0.6, 116, ["can"]), ninja: q("Ninja Áo Đen", "blob_ninja", 1.15, "kim", 0.6, 0.85, 0.6, 122, ["thich1", "thich2"]), quyrung: q("Quỷ Rừng", "orc_brute", 1.5, "moc", 0.9, 0.85, 0.8, 84, ["can", "gamThet"]), mamat: q("Ma Mặt Nạ", "ghost_skull", 1.2, "thuy", 0.6, 0.85, 0.6, 104, ["tru", "hutMau"]),
    bocap: q("Yêu Tinh Cát", "goblin", 1.1, "tho", 0.65, 0.8, 0.7, 100, ["can"]), xacuop: q("Xác Ướp", "zombie", 1.35, "tho", 0.95, 0.8, 0.8, 74, ["hutMau"]), xuong: q("Lính Xương", "skeleton", 1.3, "kim", 0.75, 0.85, 0.7, 98, ["kiem3"]), xuongdao: q("Đao Phủ Xương", "skeleton_crew", 1.35, "kim", 0.75, 0.95, 0.7, 102, ["kiem2"]),
    ongbay: q("Ong Vò Vẽ", "bee", 0.95, "moc", 0.45, 0.75, 0.5, 120, ["nhotdoc"]), orc: q("Lính Sơn Tặc", "blob_orc", 1.25, "hoa", 0.85, 0.85, 0.8, 90, ["can"]), phuthuy: q("Vu Sư Lùn", "blob_wizard", 1.2, "hoa", 0.55, 1, 0.5, 100, ["phap1", "phap3"]), cuop: q("Cướp Biển", "pirate", 1.4, "thuy", 0.85, 0.95, 0.7, 102, ["kiem2"]),
    daquai: q("Khối Đá Bay", "robot_walker", 1.3, "tho", 1, 0.8, 1.1, 78, ["damDat", "giap"]), khungnho: q("Khủng Long Săn", "raptor", 1.35, "hoa", 0.75, 1, 0.7, 118, ["can"]), nguoituyet: q("Tuyết Tinh", "blob_yeti", 1.25, "thuy", 0.9, 0.85, 0.8, 88, ["bangGia"]), doibang: q("Dơi Băng", "bat", 1, "thuy", 0.55, 0.9, 0.5, 122, ["hutMau"], [200, 1.2, 1.5]),
    soibang: q("Sói Tuyết", "wolf_cartoon", 1.2, "thuy", 0.75, 0.95, 0.7, 118, ["can", "bangGia"]), quycon: q("Quỷ Con", "imp", 1.1, "hoa", 0.65, 1, 0.6, 114, ["phap1"]), quyxanh: q("Quỷ Xanh", "demon_blue", 1.45, "thuy", 0.9, 1, 0.8, 100, ["bangGia", "tru"]), robo: q("Cơ Quan Nhân", "robot_gunner", 1.4, "kim", 0.85, 1.05, 0.9, 96, ["laser"]), robolon: q("Cơ Quan Hộ Pháp", "robot_large", 1.7, "kim", 1.3, 0.95, 1.1, 78, ["laser", "giap"]), xacsong: q("Xác Sống", "zombie_grunt", 1.35, "tho", 0.9, 0.95, 0.7, 86, ["hutMau"]),
    cua: q("Cua Giáp", "crab", 1, "thuy", 0.85, 0.85, 1.2, 84, ["can", "giap"]), sua: q("Sứa Lồng Đèn", "jelly_flyer", 1.1, "thuy", 0.6, 1, 0.6, 108, ["bangGia", "laser"], [195, 1.3, 1.9]), solan: q("Sọ Lặn", "skull_hopper", 1.05, "kim", 0.75, 1, 0.8, 100, ["tru", "hutMau"], [190, 1.3, 1.3]),
    saoquai: q("Sao Quái", "blob_alien", 1.15, "moc", 0.8, 1.05, 0.7, 106, ["laser", "tru"]), dudanh: q("Kẻ Du Hành Lạc", "astronaut", 1.4, "kim", 0.95, 1, 0.9, 96, ["laser", "giap"]),
    // trùm
    vuanhot: q("Vua Nhớt", "slime_horned", 2.4, "moc", 6, 0.95, 1, 92, ["nhotdoc", "damDat", "goiLinh"]), samurai: q("Nhẫn Vương", "ninja_brute", 2.4, "kim", 6.5, 1.05, 1, 112, ["kiem2", "thich5", "kiem5"]), phoxuong: q("Cổ Vương Xương", "skeleton_crew", 2.7, "tho", 7, 1.05, 1.1, 96, ["tru", "hutMau", "goiLinh", "diet"], [45, 1.2, 1.1]), vuacuop: q("Đại Hải Tặc", "pirate", 2.6, "thuy", 7.5, 1.1, 1, 104, ["kiem2", "cung5", "gamThet", "goiLinh"]),
    rongdat: q("Bạo Chúa Núi", "trex", 3, "tho", 8, 1.15, 1.1, 90, ["can", "damDat", "gamThet"]), tuyetvuong: q("Tuyết Vương", "yeti", 2.8, "thuy", 8.5, 1.1, 1.1, 94, ["bangGia", "damDat", "phap2"]), cohoc: q("Cơ Quan Cự Thần", "mech_heavy", 2.9, "kim", 9, 1.15, 1.2, 92, ["laser", "giap", "damDat", "diet"]), hacvuong: q("Hắc Vương", "monarch", 2.5, "kim", 9, 1.2, 1.1, 108, ["hiep2", "kiem5", "tru", "goiLinh", "diet"], [280, 0.7, 0.6]),
    quyvuong: q("Quỷ Vương", "demon", 2.9, "hoa", 9.5, 1.2, 1.1, 106, ["phap4", "hutMau", "thoLua", "diet"]), hoalong: q("Hoả Long", "dragon", 3, "hoa", 10, 1.25, 1.1, 104, ["thoLua", "phap4", "gamThet", "diet"]),
    namde: q("Nấm Đế", "mushroom_king", 2.5, "moc", 6.5, 1, 1, 90, ["nhotdoc", "damDat", "hoiQuai", "goiLinh"]), giacvuong: q("Giác Vương", "triceratops", 2.6, "tho", 8, 1.1, 1.3, 88, ["can", "damDat", "giap", "gamThet"]),
    haivuong: q("Hải Long Vương", "dragon", 3, "thuy", 10, 1.25, 1.1, 106, ["bangGia", "phap2", "gamThet", "diet"], [205, 1.4, 1.5]), thienma: q("Thiên Ma", "alien_big", 2.8, "moc", 10.5, 1.3, 1.1, 110, ["laser", "hutMau", "goiLinh", "diet"]),
  };

  // Phụ bản: vùng nền, cấp, ba đợt quái, đợt cuối có trùm. Độ khó thứ hai, thứ ba tự lên theo sức đội.
  const PHUBAN = [
    { ten: "Ao Nhớt", nen: "co", cap: 6, dot: [["nhot", "nhot", "nhothong"], ["nhot", "nam", "nhothong", "nhot"], ["vuanhot", "nhothong"]] },
    { ten: "Nhẫn Đường", nen: "rung", cap: 14, dot: [["soi", "ninja", "soi"], ["ninja", "ninja", "quyrung"], ["samurai", "ninja", "ninja"]] },
    { ten: "Lăng Cổ Vương", nen: "cat", cap: 22, dot: [["bocap", "bocap", "xacuop"], ["xuong", "xacuop", "xuong", "bocap"], ["phoxuong", "xacuop"]] },
    { ten: "Hang Hải Tặc", nen: "dao", cap: 30, dot: [["cuop", "ongbay", "cuop"], ["cuop", "cuop", "phuthuy", "ongbay"], ["vuacuop", "cuop", "cuop"]] },
    { ten: "Núi Bạo Chúa", nen: "nui", cap: 40, dot: [["khungnho", "chimda", "khungnho"], ["daquai", "khungnho", "khungnho", "orc"], ["rongdat", "khungnho", "khungnho"]] },
    { ten: "Cung Băng", nen: "tuyet", cap: 50, dot: [["doibang", "nguoituyet", "doibang"], ["soibang", "soibang", "nguoituyet", "quyxanh"], ["tuyetvuong", "soibang", "soibang"]] },
    { ten: "Xưởng Cự Thần", nen: "nui", cap: 60, dot: [["robo", "robo", "daquai"], ["robolon", "robo", "robo", "daquai"], ["cohoc", "robo", "robo"]] },
    { ten: "Hắc Thành", nen: "ma", cap: 70, dot: [["xacsong", "xacsong", "mamat"], ["xuongdao", "xuongdao", "phuthuy", "mamat"], ["hacvuong", "xuongdao", "xuongdao"]] },
    { ten: "Cổng Địa Ngục", nen: "lua", cap: 82, dot: [["quycon", "quycon", "quyxanh"], ["quyxanh", "quycon", "orc", "quycon"], ["quyvuong", "quycon", "quyxanh"]] },
    { ten: "Sào Huyệt Hoả Long", nen: "lua", cap: 95, dot: [["khungnho", "quycon", "khungnho"], ["quyxanh", "robolon", "quyxanh", "phuthuy"], ["hoalong", "quycon", "quycon"]] },
    // Bản lưu ghi số sao theo thứ tự ở đây: phụ bản mới chỉ nối vào cuối.
    { ten: "Vương Quốc Nấm", nen: "thu", cap: 18, dot: [["nam", "nam", "ongbay"], ["nam", "quyrung", "nam", "nhot"], ["namde", "nam", "nam"]] },
    { ten: "Cấm Địa Khủng Long", nen: "rung", cap: 46, dot: [["khungnho", "khungnho", "chimda"], ["khungnho", "daquai", "khungnho", "quyrung"], ["giacvuong", "khungnho", "khungnho"]] },
    { ten: "Long Cung", nen: "bien", cap: 97, dot: [["cua", "sua", "cua"], ["solan", "sua", "cua", "cuop"], ["haivuong", "sua", "solan"]] },
    { ten: "Thiên Ngoại Điện", nen: "tinh", cap: 100, dot: [["saoquai", "dudanh", "saoquai"], ["dudanh", "saoquai", "robolon", "saoquai"], ["thienma", "saoquai", "dudanh"]] },
  ];
  // Phước lành chọn giữa các tầng Hầm Mộ, cộng dồn tới hết chuyến.
  const PHUOC = [["Công +25%", { cong: 0.25 }, "no"], ["Máu +30%", { mau: 0.3 }, "hoiMau"], ["Thủ +40%", { thu: 0.4 }, "khien"], ["Nhanh +12%", { nhanh: 0.12 }, "tocBien"], ["Chí mạng +15%", { chi: 15 }, "mat"], ["Né +10%", { ne: 10 }, "gio"], ["Hút máu 10%", { hut: 0.1 }, "huViet"], ["Bỏ qua 20% thủ", { xuyen: 0.2 }, "giap"], ["Mỗi lượt hồi 5% máu", { hoiLuot: 0.05 }, "hoiDoi"], ["Chí mạng đau thêm 50%", { chiHe: 0.5 }, "boss"], ["20% đánh thêm tia sét", { set: 0.2 }, "set"], ["Nộ nhanh thêm 50%", { noHe: 0.5 }, "lua"]];
  const CHIEU_THU = { danh: ["thuVo"], hoi: ["thuVo", "thuHoi"], khien: ["thuVo", "thuChe"], no: ["thuVo", "thuCo"] };
  // Chiêu thú học được (mang tối đa ba) và tư chất: [tên, lời tả, nhân máu, công, thủ, nhanh, cộng chí mạng]
  const HOC_THU = ["thuVo", "thuCao", "thuDoc", "thuHat", "thuHu", "thuDung", "thuHoi", "thuChe", "thuCo", "thuRu", "thuGoi"], TU_CHAT = {
    deu: ["Đều Đặn", "Không thêm, không bớt", 1, 1, 1, 1, 0], hung: ["Hung Hăng", "Công +20%, máu −12%", 0.88, 1.2, 1, 1, 0], lilom: ["Lì Lợm", "Máu +20%, thủ +15%, công −15%", 1.2, 0.85, 1.15, 1, 0], lanh: ["Lanh Lẹ", "Nhanh +15%, thủ −15%", 1, 1, 0.85, 1.15, 0], tinh: ["Tinh Ranh", "Chí mạng +15%, máu −8%", 0.92, 1, 1, 1, 15],
  };
  // ---------- Bang hội ----------
  // Tâm pháp: chọn ba, cả đội được cộng khi đánh quái, phụ bản, công thành; tỷ thí và săn trùm ngày thì không tính.
  const TAM_PHAP = {
    khi: ["Khí Huyết Trường Lưu", "Máu +8%", "hoiMau", { mau: 0.3 }], luc: ["Đồng Lòng Phá Trận", "Công +8%", "no", { cong: 0.3 }], thanh2: ["Tường Người Chắn Gió", "Thủ +14%", "khien", { thu: 0.5 }], buoc: ["Bước Theo Trống", "Nhanh +4%", "tocBien", { nhanh: 0.05 }], mat: ["Trăm Mắt Cùng Nhìn", "Chí mạng +6%", "mat", { chi: 6 }],
    hut: ["Lấy Chiến Nuôi Chiến", "Hút máu 4%", "huViet", { hut: 0.04 }], lua2: ["Lửa Trại Đêm Dài", "Mỗi hiệp hồi 1,5% máu", "hoiDoi", { hoiLuot: 0.015 }], hung: ["Hò Reo Dậy Đất", "Nộ nhanh thêm 25%", "thet", { noHe: 0.25 }], ghe: ["Tìm Khe Đá Nứt", "Bỏ qua 8% thủ", "giap", { xuyen: 0.08 }], ben: ["Tâm Bền Như Sắt", "Kháng 25% trạng thái xấu", "amduong", { khang: 25 }],
  };
  // Mười thành, mỗi vùng một thành: [bang đang giữ, chủ tướng, năm phái (người đầu là chủ tướng), hai bộ đồ, trận pháp, luật thành, phần cộng cho cả hai bên, sức]
  const THANH = {
    nguyen: ["Trại Lạc Nhạn", "Đỗ Hoành", ["cuong", "kiem", "cung", "y", "tang"], ["huyetlong", "thanhphong"], "tudo", "Đồng trống gió lộng: hai bên nhanh +10%.", { nhanh: 0.12 }, 0.7],
    truc: ["Trúc Ảnh Môn", "Vi Lam", ["thich", "dao", "cung", "y", "thich"], ["thanhphong", "amanh"], "batquai", "Bóng trúc chập chờn: hai bên né +10%.", { ne: 10 }, 0.76],
    dao: ["Hoa Đăng Hội", "Hạnh Nương", ["y", "phap", "dao", "hiep", "kiem"], ["thanhquang", "bangtam"], "thietbich", "Đèn hoa đăng: mỗi hiệp hai bên hồi 4% máu.", { hoiLuot: 0.04 }, 0.88],
    sa: ["Sa Hành Đoàn", "Mạc Kha", ["cung", "cuong", "giao", "phap", "y"], ["kimo", "huyetlong"], "hacduc", "Nắng gắt lộ sơ hở: hai bên chí mạng +15%.", { chi: 15 }, 0.84],
    nui: ["Thiết Lò Bang", "Tạ Cương", ["hiep", "tang", "giao", "y", "cung"], ["huyenvu", "kimo"], "thietbich", "Ai cũng mặc giáp sắt: hai bên thủ +25%.", { thu: 0.95 }, 0.95],
    tuyet: ["Bạch Sương Cốc", "Tuyết Kỳ", ["phap", "phap", "hiep", "y", "dao"], ["bangtam", "phuonghoang"], "nonuong", "Tuyết làm tỉnh người: hai bên kháng 40% trạng thái xấu.", { khang: 40 }, 1],
    ma: ["Dạ Hành Giáo", "Ô Dạ", ["thich", "cuong", "dao", "phap", "tang"], ["amanh", "loithan"], "huyetchien", "Đất hút máu: hai bên hút máu 12%.", { hut: 0.12 }, 0.96],
    lua: ["Xích Viêm Đường", "Liệt Sơn", ["cuong", "phap", "giao", "kiem", "y"], ["huyetlong", "phuonghoang"], "muinhon", "Hơi nóng bốc lên đầu: hai bên công +20%.", { cong: 0.78 }, 1],
    long: ["Triều Âm Phái", "Hải Vân", ["dao", "y", "hiep", "cung", "giao"], ["thanhquang", "huyenvu"], "phongvan", "Triều lên dồi dào sinh khí: hai bên máu +20%.", { mau: 0.74 }, 1.04],
    thien: ["Quan Tinh Các", "Tinh Hà", ["kiem", "thich", "phap", "tang", "y"], ["loithan", "kimo"], "nonuong", "Sao sáng dồn khí: hai bên nộ nhanh thêm 60%.", { noHe: 0.6 }, 1.08],
  };
  // Việc bang mỗi ngày bốc ba việc trong số này: [lời tả, số lần]
  const VIEC_BANG = { quai: ["Hạ nhóm quái ngoài đồng", 5], trum: ["Hạ trùm vùng", 2], pb: ["Qua phụ bản", 2], thap: ["Lên tầng Tháp Thông Thiên", 3], ham: ["Qua tầng Hầm Mộ", 3], ty: ["Thắng tỷ thí", 2], ngay: ["Đánh Săn trùm ngày", 1], thanh: ["Thắng trận công thành hoặc giữ thành", 1] };
  const CO_BANG = { mau: ["#d8342c", "#e58a1f", "#c9a514", "#2f9a52", "#1f8fb5", "#3b5bd6", "#8a43c9", "#3a3440"], hinh: ["kiem", "khien", "lua", "set", "amduong", "gio", "thet", "boss"], hieu: [[0, "Bang mới lập"], [100, "Bang có tiếng"], [300, "Đại bang"], [800, "Bang trấn một phương"], [2000, "Minh chủ Bắc Nam"]] };
  const TEN_BAN = ["Tiểu Vân", "Hắc Phong", "Mộ Dung", "Nguyệt Nhi", "A Tú", "Lục Bình", "Bạch Hổ", "Tuyết Nhạn", "Thiết Đầu", "Vô Danh"], NV = ["male", "female"].flatMap((g) => [..."abcdef"].map((k) => `mini_${g}_${k}`));
  // Trận pháp: [tên, lời tả, biểu tượng, cộng cho hàng trước, cộng cho hàng sau]. mau, cong, thu, nhanh nhân thẳng vào chỉ số cuối; còn lại cộng thêm.
  const cung = (x) => [x, x], TRAN = {
    tudo: ["Tự Do", "Không được gì, không mất gì.", "chay", ...cung({})],
    thietbich: ["Thiết Bích", "Hàng trước thủ +35%, máu +12%. Hàng sau công −6%.", "khien", { thu: 0.35, mau: 0.12 }, { cong: -0.06 }],
    muinhon: ["Mũi Nhọn", "Hàng trước công +15%, thủ −20%.", "no", { cong: 0.15, thu: -0.2 }, {}],
    hacduc: ["Hạc Dực", "Hàng sau công +22%. Hàng trước nhanh −6%.", "tocBien", { nhanh: -0.06 }, { cong: 0.22 }],
    phongvan: ["Phong Vân", "Cả đội nhanh +10%, máu −12%.", "gio", ...cung({ nhanh: 0.1, mau: -0.12 })],
    batquai: ["Bát Quái", "Cả đội né +9%, công −4%.", "mat", ...cung({ ne: 9, cong: -0.04 })],
    huyetchien: ["Huyết Chiến", "Cả đội hút máu 10%, thủ −12%.", "huViet", ...cung({ hut: 0.1, thu: -0.12 })],
    nonuong: ["Nộ Dương", "Cả đội tăng nộ nhanh thêm 40%, máu −8%.", "lua", ...cung({ noHe: 0.4, mau: -0.08 })],
    truongsinh: ["Trường Sinh", "Mỗi lượt hồi 4% máu, công −5%.", "hoiDoi", ...cung({ hoiLuot: 0.04, cong: -0.05 })],
  };
  const ra = { HANH, KHAC, TT, CHIEU, PHAI, O, PHAM, CUONG, BO, PET, THU, QUAI, PHUBAN, PHUOC, TRAN, TEN_BAN, NV, TIEM, PHEP, BI_DONG, CHIEU_THU, HOC_THU, TU_CHAT, NGOC, DONG, PHU_MA, DO_PHAI, DO_CHUNG, O_EP, EP, TAM_PHAP, THANH, VIEC_BANG, CO_BANG };
  goc.KHD = ra; if (typeof module !== "undefined") module.exports = ra;
})(typeof window === "undefined" ? globalThis : window);
