// Pháo Mây: súng, kỹ năng, đạo cụ, bạn đồng hành, bản đồ, quái, chặng phiêu lưu. Sửa số ở đây là đổi cân bằng game.
(function (goc) {
  // Súng. dan: hình viên đạn; st: sát thương trúng giữa; r: bán kính nổ; ho: bán kính hố; goc: [thấp nhất, cao nhất]; toc: hệ số bay xa; gio: hệ số ảnh hưởng gió.
  // Cách bay: n viên toả ra (lech độ), lien viên nối nhau, nay lần nảy, khoan điểm ảnh xuyên đất, phan mảnh tách ở đỉnh, duoi độ bám mục tiêu, manh mảnh văng khi nổ, mua viên rơi từ trời.
  // Hiệu ứng: lua, doc (số lượt), lanh (đẩy lùi lượt), hut (phần máu hút về), day (đẩy lùi điểm ảnh). pow: phần đổi khi tung tuyệt chiêu.
  const SUNG = {
    tao: { ten: "Súng Táo", dan: "apple", sung: "blaster_a", mo: "Cân bằng, dễ bắn trúng.", st: 260, r: 62, ho: 46, goc: [10, 80], pow: { ten: "Vườn táo", n: 5, lech: 5, st: 190 } },
    chuoi: { ten: "Chuối Tách", dan: "banana", sung: "blaster_b", mo: "Lên tới đỉnh thì tách làm ba.", st: 140, r: 48, ho: 32, goc: [25, 82], phan: 3, pow: { ten: "Mưa chuối", phan: 8, st: 130 } },
    burger: { ten: "Burger Nặng", dan: "burger", sung: "blaster_c", mo: "Nặng, bay gần, đau, đẩy lùi đối thủ.", st: 350, r: 70, ho: 56, goc: [15, 75], toc: 0.84, gio: 0.5, day: 60, to: 1.4, pow: { ten: "Burger khổng lồ", st: 560, r: 120, ho: 90, day: 120, to: 2.8 } },
    kem: { ten: "Bánh Kem", dan: "cake", sung: "blaster_d", mo: "Nổ rất rộng, đào đất ít.", st: 230, r: 105, ho: 26, goc: [15, 78], pow: { ten: "Tiệc sinh nhật", st: 330, r: 170, hoiDoi: 200, to: 2 } },
    carot: { ten: "Cà Rốt Khoan", dan: "carrot", sung: "blaster_e", mo: "Khoan xuyên đất rồi mới nổ.", st: 290, r: 60, ho: 40, goc: [5, 85], khoan: 170, pow: { ten: "Ba mũi khoan", n: 3, lech: 6, khoan: 320, st: 250 } },
    phomai: { ten: "Phô Mai Đào Hố", dan: "cheese", sung: "blaster_f", mo: "Hố to nhất, làm đối thủ rơi khỏi bản đồ.", st: 170, r: 78, ho: 88, goc: [12, 80], pow: { ten: "Hố không đáy", st: 280, r: 130, ho: 165, to: 2 } },
    quy: { ten: "Bánh Quy Liên Thanh", dan: "cookie", sung: "blaster_g", mo: "Bắn ba phát nối nhau.", st: 105, r: 42, ho: 30, goc: [10, 78], lien: 3, pow: { ten: "Hộp bánh đầy", lien: 9, st: 80 } },
    donut: { ten: "Donut Nảy", dan: "donut", sung: "blaster_h", mo: "Nảy hai lần, càng nảy càng đau.", st: 210, r: 60, ho: 40, goc: [8, 78], nay: 2, pow: { ten: "Donut điên", nay: 6, noMoiNay: 1, st: 190 } },
    ca: { ten: "Cá Tìm Mồi", dan: "fish", sung: "blaster_i", mo: "Rơi xuống thì tự bẻ lái về phía đối thủ.", st: 215, r: 55, ho: 38, goc: [25, 82], duoi: 1, pow: { ten: "Đàn cá", n: 4, lech: 9, duoi: 2, st: 165 } },
    khoai: { ten: "Khoai Chiên Chùm", dan: "fries", sung: "blaster_j", mo: "Năm que toả ra, đứng gần rất đau.", st: 90, r: 40, ho: 26, goc: [5, 80], n: 5, lech: 3, pow: { ten: "Bão khoai", n: 13, lech: 3.4, st: 85 } },
    luudan: { ten: "Lựu Đạn", dan: "grenade", sung: "blaster_k", mo: "Nảy một lần rồi nổ lớn.", st: 310, r: 92, ho: 72, goc: [15, 82], nay: 1, gio: 0.6, pow: { ten: "Chùm lựu đạn", manh: 7, st: 260 } },
    kemlanh: { ten: "Kem Lạnh", dan: "ice_cream", sung: "blaster_l", mo: "Làm đối thủ lạnh cóng, lâu tới lượt.", st: 205, r: 66, ho: 38, goc: [15, 80], lanh: 260, pow: { ten: "Kỷ băng hà", st: 300, r: 150, lanh: 600, to: 2 } },
    pizza: { ten: "Đĩa Bay Pizza", dan: "pizza", sung: "blaster_m", mo: "Lượn rất xa nhưng gió thổi mạnh.", st: 275, r: 60, ho: 42, goc: [3, 70], toc: 1.12, gio: 1.8, pow: { ten: "Pizza xoay", n: 3, lech: 11, st: 250 } },
    bingo: { ten: "Bí Ngô Lửa", dan: "pumpkin", sung: "blaster_n", mo: "Đốt đối thủ thêm ba lượt.", st: 175, r: 72, ho: 46, goc: [15, 80], lua: 3, pow: { ten: "Đêm hội ma", n: 3, lech: 8, lua: 5, st: 170 } },
    tenlua: { ten: "Tên Lửa", dan: "rocket", sung: "blaster_o", mo: "Bay nhanh, gần như không sợ gió.", st: 265, r: 56, ho: 46, goc: [2, 65], toc: 1.3, gio: 0.15, pow: { ten: "Gọi không kích", mua: 8, st: 150 } },
    sushi: { ten: "Sushi Hút Máu", dan: "sushi", sung: "blaster_p", mo: "Gây đau bao nhiêu, hồi nửa bấy nhiêu.", st: 205, r: 55, ho: 34, goc: [12, 80], hut: 0.5, pow: { ten: "Đại tiệc", n: 3, lech: 6, hut: 0.7, st: 170 } },
    taco: { ten: "Taco Cay Độc", dan: "taco", sung: "blaster_q", mo: "Dính độc, mất máu theo phần trăm mỗi lượt.", st: 165, r: 60, ho: 36, goc: [15, 80], doc: 3, pow: { ten: "Ớt địa ngục", r: 130, doc: 5, st: 260, to: 2 } },
    duahau: { ten: "Dưa Hấu Văng", dan: "watermelon", sung: "blaster_r", mo: "Vỡ ra năm miếng văng khắp nơi.", st: 170, r: 55, ho: 42, goc: [20, 80], manh: 5, pow: { ten: "Vỡ tung", manh: 14, st: 210 } },
    cupcake: { ten: "Cupcake Tiếp Sức", dan: "cupcake", sung: "blaster_a~260", mo: "Nổ gần đồng đội thì họ hồi 110 máu.", st: 215, r: 88, ho: 24, goc: [15, 82], hoiDoi: 110, pow: { ten: "Tiệc bánh ngọt", n: 3, lech: 7, st: 190, r: 120, hoiDoi: 170, to: 1.6 } },
    xucxich: { ten: "Xúc Xích Nướng", dan: "hot_dog", sung: "blaster_c~150", mo: "Hai phát nối nhau, đốt thêm hai lượt.", st: 120, r: 52, ho: 34, goc: [8, 78], lien: 2, lua: 2, pow: { ten: "Bếp than hồng", lien: 6, lua: 4, st: 90 } },
    ngoc: { ten: "Hồng Ngọc", dan: "gem_pink", sung: "blaster_f~120", mo: "Bay thẳng và nhanh, xuyên một lớp đất.", st: 245, r: 50, ho: 40, goc: [2, 70], toc: 1.25, gio: 0.4, khoan: 80, pow: { ten: "Ngọc vỡ trời", khoan: 240, manh: 8, st: 300 } },
    thienthach: { ten: "Sao Băng", dan: "meteor", sung: "blaster_k~200", mo: "Trúng đâu thì ba viên sao rơi xuống đó.", st: 105, r: 58, ho: 38, goc: [15, 82], mua: 3, pow: { ten: "Mưa sao băng", mua: 11, st: 125 } },
    dongxu: { ten: "Đồng Xu Nảy", dan: "coin", sung: "blaster_h~90", mo: "Hai đồng xu nảy ba lần, càng nảy càng đau.", st: 138, r: 50, ho: 28, goc: [8, 78], n: 2, lech: 5, nay: 3, pow: { ten: "Trúng độc đắc", n: 7, lech: 6, nay: 4, st: 105 } },
    phale: { ten: "Pha Lê Băng", dan: "crystal", sung: "blaster_n~180", mo: "Vỡ thành ba mảnh, làm đối thủ chậm lượt.", st: 170, r: 55, ho: 36, goc: [15, 80], manh: 3, lanh: 150, pow: { ten: "Rừng pha lê", manh: 12, lanh: 420, st: 220, r: 80 } },
  };
  // Mỗi lượt làm một việc: bắn (kèm một kỹ năng), dùng đạo cụ, bay hoặc bỏ lượt. gia là điểm hành động: tốn càng nhiều càng lâu tới lượt sau.
  // cho: số điểm phải chờ mới dùng lại được. he: phần sức của mỗi viên; lien: số phát nối nhau; toa: số tia; r, ho: hệ số nổ và hố.
  // cam, troi, yeu, mu: hiệu ứng đặt lên người trúng, tính bằng điểm hành động. lanh: đẩy lùi lượt.
  const KY = {
    thuong: { ten: "Bắn", hinh: "phitieu", gia: 3, cho: 0, he: 1, mo: "Một phát, sức 100%." },
    lien: { ten: "Liên tục", hinh: "x3", gia: 4, cho: 0, he: 0.3, lien: 5, mo: "Năm phát nối nhau, mỗi phát 30%." },
    toa: { ten: "Lan toả", hinh: "muaLua", gia: 4, cho: 0, he: 0.55, toa: 3, mo: "Ba tia toả ra, mỗi tia 55%. Đứng gần trúng cả ba." },
    uyluc: { ten: "Uy lực", hinh: "bom", gia: 5, cho: 7, he: 1.8, r: 1.15, ho: 1.4, mo: "Một phát 180%, hố rất to." },
    hut: { ten: "Hút máu", hinh: "hoiMau", gia: 4, cho: 9, he: 1, hut: 0.8, mo: "Sức 100%, hồi 80% sát thương gây ra." },
    bang: { ten: "Băng giá", hinh: "bang", gia: 5, cho: 14, he: 0.6, lanh: 5, mo: "Sức 60%, đẩy lùi thanh hành động của địch 5 điểm." },
    doc: { ten: "Bom độc", hinh: "doc", gia: 4, cho: 7, he: 0.7, doc: 4, mo: "Sức 70%, trúng độc bốn lượt." },
    cam: { ten: "Câm lặng", hinh: "huy", gia: 4, cho: 12, he: 0.6, cam: 6, mo: "Sức 60%. Địch không dùng được kỹ năng, đạo cụ, POW và bay." },
    troi: { ten: "Trói buộc", hinh: "troi", gia: 4, cho: 9, he: 0.9, troi: 8, mo: "Sức 90%. Địch không đi, không bay được." },
    day: { ten: "Đánh bay", hinh: "gio", gia: 4, cho: 7, he: 0.9, day: 150, mo: "Sức 90%, hất địch văng xa, dễ rơi vực." },
    yeu: { ten: "Phá giáp", hinh: "giap", gia: 4, cho: 9, he: 0.9, yeu: 7, mo: "Sức 90%, địch nhận thêm 30% sát thương." },
    mu: { ten: "Đạn khói", hinh: "mu", gia: 4, cho: 10, he: 0.7, mu: 7, mo: "Sức 70%, địch mù, chỉ thấy quanh mình." },
    duoi: { ten: "Truy đuổi", hinh: "tenlua", gia: 4, cho: 8, he: 0.85, duoi: 1.5, mo: "Sức 85%, đạn tự bẻ lái về phía địch khi rơi." },
    chi: { ten: "Chí mạng", hinh: "no", gia: 3, cho: 12, he: 1.7, mo: "Một phát 170%." },
    giamno: { ten: "Dập nộ", hinh: "amduong", gia: 3, cho: 12, he: 0.8, giamno: 50, mo: "Sức 80%, địch mất 50% nộ." },
  };
  const KY_CHON = ["uyluc", "hut", "bang", "doc", "cam", "troi", "day", "yeu", "mu", "duoi"], KY_MAC = ["uyluc", "hut", "bang"], CHO_THU = 11; // hai ô đầu của súng luôn là lien và toa; CHO_THU: thời gian chờ kỹ năng của thú
  const DO = {
    khien: { ten: "Khiên", hinh: "khien", gia: 1, cho: 8, mo: "Đòn trúng kế tiếp chỉ còn 40%." }, phan: { ten: "Phản đòn", hinh: "docVu", gia: 2, cho: 14, mo: "Dội lại 40% sát thương nhận vào, kéo dài 7 điểm." },
    hoi: { ten: "Trị liệu", hinh: "hoiMau", gia: 2, cho: 12, mo: "Hồi 28% máu." }, hoidoi: { ten: "Trị liệu nhóm", hinh: "hoiDoi", gia: 3, cho: 14, mo: "Cả đội hồi 18% máu." },
    no: { ten: "Cuồng nộ", hinh: "lua", gia: 2, cho: 12, mo: "Thêm 50% nộ." }, an: { ten: "Tàng hình", hinh: "ma", gia: 2, cho: 14, mo: "Địch không thấy bạn và chỉ gây 75% sát thương, kéo dài 7 điểm." },
    ando: { ten: "Tàng hình nhóm", hinh: "nhom", gia: 3, cho: 18, mo: "Cả đội tàng hình, kéo dài 5 điểm." }, lang: { ten: "Định phong", hinh: "loc", gia: 1, cho: 10, mo: "Lặng gió, kéo dài 6 điểm." },
    soi: { ten: "Khai sáng", hinh: "mat", gia: 1, cho: 8, mo: "Xoá hiệu ứng xấu trên mình, làm địch hết tàng hình." },
  };
  const DO_MAC = ["khien", "hoi", "no"], BAY = { ten: "Bay", hinh: "tau", gia: 2, cho: 7, mo: "Kéo thả để bay tới chỗ đạn rơi. Không gây đau." };
  const TT = { bang: ["Băng", "#9fe6ff"], cam: ["Câm", "#d9b3ff"], troi: ["Trói", "#ffc27a"], yeu: ["Vỡ giáp", "#ff9a8f"], mu: ["Mù", "#c9c9d6"], an: ["Ẩn", "#b9f3ff"], phan: ["Phản", "#ffe066"] }; // hiệu ứng tính giờ: tên, màu
  // Thùng tiếp tế thả từ trời. Đi chạm vào hoặc bắn trúng là được.
  // Cột trời: đứng giữa bản đồ vài lượt rồi tan. [tên, việc nó làm, màu]
  const COT = { loc: ["Lốc xoáy", "đạn bay qua bị hất lên", "#d6f3ff"], nang: ["Cột nắng", "đạn bay qua đau gấp rưỡi", "#ffd75e"], set: ["Cột sét", "nổ trong cột thì sét đánh thêm", "#b98bff"] };
  const THUNG = { mau: ["Hồi 300 máu", "#ff6b7d"], no: ["Đầy nộ, sẵn sàng POW", "#ffb52e"], khien: ["Khiên", "#5cc8ff"], manh: ["Phát sau đau gấp rưỡi", "#b06bff"] };
  // Bạn đồng hành (hình lấy từ Linh Thú Phiêu Lưu). Mỗi con một nội tại.
  const BAN = {
    longcon: { ten: "Long Con", kn: "chi", mo: "Sát thương +10%.", st: 1.1 }, meodien: { ten: "Mèo Điện", kn: "giamno", mo: "15% ra đòn chí mạng gấp rưỡi.", chi: 0.15 }, cunvang: { ten: "Cún Vàng", kn: "hut", mo: "Hồi 45 máu đầu mỗi lượt.", hoi: 45 },
    onggiap: { ten: "Ong Giáp", kn: "doc", mo: "Giảm 12% sát thương nhận.", giap: 0.88 }, robobay: { ten: "Robo Bay", kn: "cam", mo: "Kỹ năng và đạo cụ hồi nhanh hơn 25%.", hoiKy: 0.75 }, echphihanh: { ten: "Ếch Phi Hành", kn: "day", mo: "Đi xa gấp đôi.", di: 2 },
    chimgio: { ten: "Chim Gió", kn: "mu", mo: "Tới lượt nhanh hơn 12%.", nhanh: 0.88 }, giotnuoc: { ten: "Giọt Nước", kn: "bang", mo: "Máu tối đa +15%.", mau: 1.15 }, matroi: { ten: "Ma Trơi", kn: "troi", mo: "Nộ đầy nhanh gấp rưỡi.", no: 1.5 },
  };
  const NHAN_VAT = ["mini_male_a", "mini_female_a", "mini_male_b", "mini_female_b", "mini_male_c", "mini_female_c", "mini_male_d", "mini_female_d", "mini_male_e", "mini_female_e", "mini_male_f", "mini_female_f"];
  const TEN_MAY = ["Bơ", "Mít", "Xoài", "Cam", "Đậu", "Kẹo", "Bắp", "Nho", "Dừa", "Mận", "Ổi", "Khế"];
  // Bản đồ. dat: [màu mặt, màu mặt tối, đất, đất sâu, viền]; troi: [trên, dưới]; nui: màu núi xa tới gần; trong: hệ số trọng lực (nhỏ thì đạn bay cao và xa).
  const BAN_DO = {
    doi: { ten: "Đồi Xanh", kieu: "doi", troi: ["#4fb3f6", "#d8f3ff"], nui: ["#a5dbe8", "#79c7b2", "#58ab7a"], dat: ["#8edb45", "#4f9d2e", "#b9814a", "#7c4f2c", "#3d2413"], nhac: "duong", may: 1 },
    dao: { ten: "Đảo Mây", kieu: "dao", troi: ["#5a7df0", "#ffe3f2"], nui: ["#c9cffa", "#b3bdf5", "#98a7ee"], dat: ["#a8e56a", "#5cab48", "#c79a6b", "#8a6040", "#45291c"], nhac: "vui", may: 2 },
    cau: { ten: "Cầu Hoàng Hôn", kieu: "cau", troi: ["#ff7a59", "#ffe1a3"], nui: ["#f3a07b", "#c97775", "#8d5a72"], dat: ["#e0a04a", "#a8672a", "#8d5d43", "#5b3a30", "#2f1a18"], nhac: "duong", may: 1 },
    tuyet: { ten: "Đỉnh Tuyết", kieu: "nui", troi: ["#6ea8e6", "#eef7ff"], nui: ["#cfe2f3", "#acc9e4", "#87acd1"], dat: ["#ffffff", "#c5dcf0", "#8ba3bd", "#5b7391", "#2c3d55"], nhac: "lang", may: 1, tuyet: 1 },
    samac: { ten: "Kim Tự Tháp", kieu: "bac", troi: ["#f3b44e", "#fff0c4"], nui: ["#f0cf8d", "#dfb06a", "#c8924f"], dat: ["#f7d98b", "#d9a851", "#c98f4b", "#8f5d2f", "#4c2e16"], nhac: "tay", may: 0 },
    bien: { ten: "Quần Đảo", kieu: "dao", troi: ["#2fb6e8", "#e6fbff"], nui: ["#9fe0ea", "#5fc6d8", "#2fa8c4"], dat: ["#ffe9a6", "#dcb765", "#c9a15f", "#8d6b41", "#4a3420"], nhac: "vui", may: 1 },
    lua: { ten: "Miệng Núi Lửa", kieu: "lom", troi: ["#3a1530", "#ff7b3d"], nui: ["#7b2f3d", "#5b2036", "#3d1629"], dat: ["#ff8a3c", "#c03f22", "#5d4048", "#35232e", "#170c14"], nhac: "trum", may: 0, tan: 1 },
    keo: { ten: "Vương Quốc Kẹo", kieu: "song", troi: ["#ff9fd0", "#fff2c9"], nui: ["#ffc5de", "#f7a3cf", "#d98bd8"], dat: ["#fff5fb", "#ff9ec9", "#d98a5b", "#9c5636", "#5a2b26"], nhac: "vui", may: 2 },
    dem: { ten: "Thành Phố Đêm", kieu: "thap", troi: ["#121a4a", "#5b4a9c"], nui: ["#3a3a80", "#2b2b66", "#1d1d4c"], dat: ["#6de0c8", "#2f9a92", "#4c5586", "#2d3460", "#12163a"], nhac: "dau", may: 0, sao: 1 },
    anhdao: { ten: "Vườn Anh Đào", kieu: "thung", troi: ["#f79ac0", "#fff1e6"], nui: ["#f8c9da", "#e7a5c4", "#c583ae"], dat: ["#ffc2d9", "#e982ae", "#b07a5c", "#74493a", "#3c211f"], nhac: "lang", may: 1 },
    rung: { ten: "Thung Lũng Cổ Đại", kieu: "hai", troi: ["#2f9d8f", "#e8f7c4"], nui: ["#9fd3a0", "#5fae7c", "#2f8060"], dat: ["#7ccf3f", "#3f8a2e", "#8a6a45", "#58402a", "#2a1c11"], nhac: "duong", may: 1 },
    vutru: { ten: "Trạm Vũ Trụ", kieu: "treo", trong: 0.55, troi: ["#0b0b2a", "#3a2a6e"], nui: ["#3b2f78", "#2a2160", "#1b1545"], dat: ["#b9c2e8", "#7d86bd", "#5a5f8c", "#373a60", "#15162e"], nhac: "trum", may: 0, sao: 1 },
    ma: { ten: "Lâu Đài Ma", kieu: "bac", troi: ["#1c1433", "#7a4a86"], nui: ["#4c3768", "#392852", "#261a3a"], dat: ["#8f7fb8", "#5f4f8a", "#574a63", "#352c40", "#171020"], nhac: "trum", may: 0, sao: 1 },
  };
  // Quái và trùm: R bán kính thân, cao chiều cao hình; bay thì không rơi, không đi. chieu: chiêu riêng của trùm.
  const QUAI = {
    nhot: { ten: "Nhớt Xanh", mo: "slime_green", mau: 320, st: 0.42, vk: "tao", R: 24, cao: 56 }, nhotgai: { ten: "Nhớt Gai", mo: "slime_spiky", mau: 420, st: 0.5, vk: "duahau", R: 26, cao: 62 },
    ong: { ten: "Ong Giáp", mo: "armored_bee", mau: 300, st: 0.45, vk: "quy", R: 24, cao: 60, bay: 1 }, yeu: { ten: "Yêu Tinh", mo: "goblin", mau: 420, st: 0.5, vk: "khoai", R: 26, cao: 70 },
    xuong: { ten: "Lính Xương", mo: "skeleton", mau: 460, st: 0.55, vk: "carot", R: 26, cao: 76 }, cua: { ten: "Cua Đỏ", mo: "crab", mau: 480, st: 0.5, vk: "ca", R: 28, cao: 56 },
    doi: { ten: "Dơi Đêm", mo: "bat", mau: 340, st: 0.5, vk: "sushi", R: 24, cao: 60, bay: 1 }, nguoituyet: { ten: "Tuyết Con", mo: "blob_yeti", mau: 430, st: 0.48, vk: "kemlanh", R: 28, cao: 70 },
    quydo: { ten: "Quỷ Con", mo: "imp", mau: 520, st: 0.55, vk: "bingo", R: 26, cao: 70 }, robo: { ten: "Robo Pháo", mo: "robot_gunner", mau: 560, st: 0.58, vk: "tenlua", R: 28, cao: 78 },
    ninja: { ten: "Ninja Nhí", mo: "blob_ninja", mau: 440, st: 0.55, vk: "ngoc", R: 25, cao: 66 }, phuthuy: { ten: "Phù Thuỷ Nhí", mo: "blob_wizard", mau: 420, st: 0.55, vk: "phale", R: 25, cao: 70 },
    toclong: { ten: "Tốc Long", mo: "raptor", mau: 560, st: 0.55, vk: "xucxich", R: 30, cao: 84 }, maxac: { ten: "Xác Sống", mo: "zombie_grunt", mau: 600, st: 0.5, vk: "taco", R: 26, cao: 76 },
    sao: { ten: "Người Sao", mo: "blob_alien", mau: 480, st: 0.55, vk: "thienthach", R: 26, cao: 68 }, sua: { ten: "Sứa Trời", mo: "jelly_flyer", mau: 420, st: 0.52, vk: "dongxu", R: 26, cao: 66, bay: 1 },
    vuanhot: { ten: "Vua Nhớt", mo: "slime_horned", mau: 2600, st: 0.8, vk: "duahau", R: 62, cao: 150, trum: 1, chieu: ["goi:nhot", "dap"] },
    vuanam: { ten: "Vua Nấm", mo: "mushroom_king", mau: 3000, st: 0.8, vk: "taco", R: 62, cao: 165, trum: 1, chieu: ["mua", "hoi"] },
    cuopbien: { ten: "Thuyền Trưởng", mo: "pirate", mau: 3300, st: 0.75, vk: "luudan", R: 58, cao: 170, trum: 1, chieu: ["mua", "goi:cua"] },
    tuyetvuong: { ten: "Tuyết Vương", mo: "yeti", mau: 3200, st: 0.85, vk: "kemlanh", R: 66, cao: 170, trum: 1, chieu: ["dap", "goi:nguoituyet"] },
    khunglong: { ten: "Bạo Chúa", mo: "trex", mau: 4200, st: 0.9, vk: "burger", R: 74, cao: 235, trum: 1, chieu: ["dap", "mua"] },
    robotrum: { ten: "Cỗ Máy Chiến Tranh", mo: "mech_heavy", mau: 4600, st: 0.9, vk: "tenlua", R: 70, cao: 190, trum: 1, chieu: ["mua", "goi:robo"] },
    quyvuong: { ten: "Quỷ Vương", mo: "demon", mau: 5000, st: 0.95, vk: "bingo", R: 68, cao: 190, trum: 1, chieu: ["goi:quydo", "mua", "hoi"] },
    rong: { ten: "Rồng Lửa", mo: "dragon", mau: 5600, st: 1, vk: "bingo", R: 78, cao: 200, trum: 1, bay: 1, chieu: ["mua", "dap", "hoi"] },
    nhanvuong: { ten: "Nhẫn Vương", mo: "ninja_brute", mau: 5000, st: 0.95, vk: "ngoc", R: 62, cao: 175, trum: 1, chieu: ["goi:ninja", "mua"] },
    tamgiac: { ten: "Tam Giác Long", mo: "triceratops", mau: 6200, st: 0.95, vk: "burger", R: 78, cao: 170, trum: 1, chieu: ["dap", "goi:toclong"] },
    chuasao: { ten: "Chúa Tể Ngân Hà", mo: "alien_big", mau: 5800, st: 1, vk: "thienthach", R: 66, cao: 185, trum: 1, chieu: ["mua", "goi:sua", "hoi"] },
    hacvuong: { ten: "Hắc Vương", mo: "monarch", mau: 6600, st: 1.05, vk: "phale", R: 60, cao: 200, trum: 1, chieu: ["goi:maxac", "mua", "dap", "hoi"] },
  };
  // Phiêu lưu: mỗi chặng ba đợt, đợt cuối có trùm. Chặng nào cũng mở sẵn.
  const CHANG = [
    { ten: "Đồng Cỏ Nhớt", map: "doi", dot: [["nhot", "nhot"], ["nhot", "nhotgai", "nhot"], ["vuanhot"]] },
    { ten: "Rừng Nấm Độc", map: "keo", dot: [["nhotgai", "ong"], ["yeu", "yeu", "ong"], ["vuanam", "ong"]] },
    { ten: "Vịnh Cướp Biển", map: "bien", dot: [["cua", "cua"], ["cua", "ong", "xuong"], ["cuopbien"]] },
    { ten: "Núi Tuyết", map: "tuyet", dot: [["nguoituyet", "nguoituyet"], ["nguoituyet", "doi", "doi"], ["tuyetvuong"]] },
    { ten: "Lăng Mộ Cổ", map: "samac", dot: [["xuong", "xuong"], ["xuong", "yeu", "doi"], ["khunglong"]] },
    { ten: "Nhà Máy Bỏ Hoang", map: "dem", dot: [["robo", "ong"], ["robo", "robo", "ong"], ["robotrum"]] },
    { ten: "Hang Quỷ", map: "lua", dot: [["quydo", "doi"], ["quydo", "quydo", "doi"], ["quyvuong"]] },
    { ten: "Tổ Rồng", map: "dao", dot: [["ong", "doi", "ong"], ["quydo", "robo", "doi"], ["rong"]] },
    { ten: "Vườn Ninja", map: "anhdao", dot: [["ninja", "ninja"], ["ninja", "ong", "ninja"], ["nhanvuong", "ninja"]] },
    { ten: "Thung Lũng Khủng Long", map: "rung", dot: [["toclong", "toclong"], ["toclong", "nhotgai", "toclong"], ["tamgiac", "toclong"]] },
    { ten: "Trạm Vũ Trụ", map: "vutru", dot: [["sao", "sua"], ["sao", "sao", "sua"], ["chuasao", "sao"]] },
    { ten: "Lâu Đài Hắc Vương", map: "ma", dot: [["maxac", "phuthuy"], ["maxac", "phuthuy", "maxac"], ["hacvuong", "phuthuy"]] },
  ];
  // Sinh tồn: đợt thứ n (từ 0). Cứ 5 đợt gặp một trùm, hạ xong thì sang bản đồ mới.
  const NHO = Object.keys(QUAI).filter((k) => !QUAI[k].trum), TRUM = Object.keys(QUAI).filter((k) => QUAI[k].trum), THU_MAP = Object.keys(BAN_DO);
  const dotSinh = (n, rn) => { const con = (k) => Array.from({ length: k }, () => NHO[Math.floor(rn() * Math.min(NHO.length, 3 + n))]); return n % 5 === 4 ? [TRUM[((n - 4) / 5) % TRUM.length], ...con(Math.min(2, Math.floor(n / 10)))] : con(Math.min(5, 2 + Math.floor(n / 4))); };
  const ra = { SUNG, KY, KY_CHON, KY_MAC, CHO_THU, DO, DO_MAC, BAY, TT, COT, THUNG, dotSinh, THU_MAP, BAN, NHAN_VAT, TEN_MAY, BAN_DO, QUAI, CHANG };
  goc.PMD = ra; if (typeof module !== "undefined") module.exports = ra;
})(typeof window === "undefined" ? globalThis : window);
