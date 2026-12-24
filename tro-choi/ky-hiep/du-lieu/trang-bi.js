// Bắc Nam Truyền Kỳ: 18 ô trang bị, 9 bộ, phẩm chất, ngọc, dòng chỉ số, phù ma, ép chiêu.
((D) => {
  // ---------- Trang bị: 18 ô × 9 bộ × 6 phẩm, món nào cũng lấy được ngay. Mỗi ô góp bao nhiêu phần chỉ số khi đạt tối đa. ----------
  const O = {
    vukhi: ["Vũ khí", { cong: 1.2 }],
    mu: ["Mũ", { mau: 0.45, thu: 0.25 }],
    ao: ["Áo", { mau: 0.45, thu: 0.6 }],
    quan: ["Quần", { mau: 0.5, thu: 0.2 }],
    giay: ["Giày", { nhanh: 0.18 }],
    gang: ["Găng", { cong: 0.5 }],
    dai: ["Đai", { mau: 0.4, thu: 0.25 }],
    choang2: ["Áo choàng", { thu: 0.45 }],
    canh: ["Cánh", { cong: 0.35, nhanh: 0.1 }],
    nhan: ["Nhẫn", { chi: 14 }],
    day: ["Dây chuyền", { cong: 0.35, nl: 0.4 }],
    bongtai: ["Bông tai", { chi: 8, ne: 4 }],
    mat: ["Mặt nạ", { ne: 8 }],
    ngoc: ["Ngọc bội", { mau: 0.4, cong: 0.25 }],
    bua2: ["Bùa hộ mệnh", { mau: 0.3, thu: 0.45, nl: 0.3 }],
    thoitrang: ["Thời trang", { mau: 0.2, cong: 0.15, thu: 0.2 }],
    pet: ["Thú cưng", { cong: 0.1, mau: 0.1 }],
    thu: ["Thú cưỡi", { nhanh: 0.12, mau: 0.1 }],
  };
  const PHAM = [
      ["Thường", "#8d8d8d"],
      ["Tốt", "#4a9d3f"],
      ["Hiếm", "#2f7fe0"],
      ["Sử thi", "#9b46dc"],
      ["Huyền thoại", "#ee8a1c"],
      ["Vô song", "#e0342c"],
    ],
    CUONG = 16;
  // Bộ: mặc đủ 6 món được dòng đầu, đủ 12 món được dòng sau. mau: màu áo choàng, cánh, hào quang.
  const BO = {
    huyetlong: { ten: "Huyết Long", mau: 0xe0342c, b1: ["Công +25%", { cong: 0.25 }], b2: ["Hút máu 18%", { hut: 0.18 }] },
    huyenvu: {
      ten: "Huyền Vũ",
      mau: 0x3a8f7a,
      b1: ["Thủ +60%, máu +15%", { thu: 0.6, mau: 0.15 }],
      b2: ["Phản lại 35% sát thương", { phan: 0.35 }],
    },
    thanhphong: { ten: "Thanh Phong", mau: 0x4fc3f7, b1: ["Nhanh +8%", { nhanh: 0.08 }], b2: ["Né +10%", { ne: 10 }] },
    kimo: { ten: "Kim Ô", mau: 0xffc21f, b1: ["Chí mạng +12%", { chi: 12 }], b2: ["Chí mạng đau thêm 50%", { chiHe: 0.5 }] },
    phuonghoang: {
      ten: "Phượng Hoàng",
      mau: 0xff7a2f,
      b1: ["Máu +20%", { mau: 0.2 }],
      b2: ["Mỗi trận sống lại một lần với 25% máu", { hoisinh: 0.25 }],
    },
    bangtam: {
      ten: "Băng Tâm",
      mau: 0x9fe8ff,
      b1: ["Công +15%, nội lực +50%", { cong: 0.15, nl: 0.5 }],
      b2: ["Kháng 75% trạng thái xấu", { khang: 75 }],
    },
    amanh: {
      ten: "Ám Ảnh",
      mau: 0x6a45c9,
      b1: ["Công +12%, nhanh +6%", { cong: 0.12, nhanh: 0.06 }],
      b2: ["Bỏ qua 25% thủ của địch", { xuyen: 0.25 }],
    },
    thanhquang: {
      ten: "Thánh Quang",
      mau: 0xfff2a8,
      b1: ["Máu +15%, hồi máu mạnh thêm 50%", { mau: 0.15, hoiHe: 0.5 }],
      b2: ["Mỗi lượt hồi 8% máu", { hoiLuot: 0.08 }],
    },
    loithan: {
      ten: "Lôi Thần",
      mau: 0x5b7bff,
      b1: ["Nộ tăng nhanh thêm 40%", { noHe: 0.4 }],
      b2: ["25% đánh thêm một tia sét", { set: 0.25 }],
    },
  };
  // Ngọc: mỗi món đồ (trừ thú cưng, thú cưỡi) có hai lỗ, tất cả 32 lỗ. [tên, lời tả mỗi viên, màu, phần cộng]
  const NGOC = {
    hong: ["Hồng Ngọc", "Công +1,6%", "#ff5a4d", { cong: 0.016 }],
    luc: ["Lục Ngọc", "Máu +2%", "#4fd06a", { mau: 0.02 }],
    lam: ["Lam Ngọc", "Thủ +5%", "#4aa3ff", { thu: 0.05 }],
    hoang: ["Hoàng Ngọc", "Nhanh +0,3%", "#ffd23f", { nhanh: 0.003 }],
    tu: ["Tử Ngọc", "Chí mạng +0,6%", "#b46bff", { chi: 0.6 }],
    bach: ["Bạch Ngọc", "Né +0,3%", "#eef6ff", { ne: 0.3 }],
  };
  // Chỉ số riêng: mỗi món (trừ thú cưng, thú cưỡi) có ba dòng. Số là phần cộng khi món đạt Vô Song +16, món yếu hơn thì ít hơn. [tên, phần cộng]
  const DONG = {
    cong: ["Công", { cong: 0.008 }],
    mau: ["Máu", { mau: 0.01 }],
    thu: ["Thủ", { thu: 0.032 }],
    nhanh: ["Nhanh", { nhanh: 0.0017 }],
    chi: ["Chí mạng", { chi: 0.36 }],
    ne: ["Né", { ne: 0.15 }],
    xuyen: ["Xuyên giáp", { xuyen: 0.0045 }],
    hut: ["Hút máu", { hut: 0.0035 }],
    khang: ["Kháng xấu", { khang: 1.5 }],
    chiHe: ["Sát thương chí mạng", { chiHe: 0.007 }],
  };
  // Phù ma: mỗi món vẽ một lá phù, vũ khí toả sáng theo màu phù. [tên, lời tả, màu, phần cộng]
  const PHU_MA = {
    liethoa: ["Liệt Hoả Phù", "Chí mạng đau thêm 2%", "#ff6a2a", { chiHe: 0.02 }],
    huyet: ["Huyết Ảnh Phù", "Hút máu 0,9%", "#e0245e", { hut: 0.009 }],
    loi: ["Lôi Quang Phù", "1,8% đánh thêm tia sét", "#6f8bff", { set: 0.018 }],
    kimcuong: ["Kim Cương Phù", "Phản lại 1,8% sát thương", "#ffc93c", { phan: 0.018 }],
    phagiap: ["Phá Giáp Phù", "Bỏ qua 1,3% thủ", "#b06bff", { xuyen: 0.013 }],
    sinh: ["Trường Sinh Phù", "Mỗi hiệp hồi 0,3% máu", "#4fd06a", { hoiLuot: 0.003 }],
    no: ["Cuồng Nộ Phù", "Nộ tăng nhanh thêm 2%", "#ff4b3a", { noHe: 0.02 }],
    tam: ["Thanh Tâm Phù", "Kháng xấu 2,5%, hồi máu mạnh thêm 1,5%", "#7fe8ff", { khang: 2.5, hoiHe: 0.015 }],
  };
  // Đồng đội tự lo đồ: phái nào chuộng bộ, ngọc, phù nào.
  const DO_PHAI = {
      kiem: ["huyetlong", "hong", "liethoa"],
      tang: ["huyenvu", "luc", "kimcuong"],
      hiep: ["phuonghoang", "lam", "sinh"],
      y: ["thanhquang", "luc", "tam"],
      phap: ["loithan", "hong", "loi"],
      dao: ["bangtam", "hong", "loi"],
      cung: ["kimo", "tu", "phagiap"],
      tien: ["thanhphong", "hong", "tam"],
    },
    DO_CHUNG = ["amanh", "hong", "huyet"];
  // Ép chiêu: năm ô này ép được một chiêu, món đạt tối đa thì chiêu đó thêm EP cấp cho cả đội.
  const O_EP = ["vukhi", "mu", "ao", "nhan", "day"],
    EP = 3;
  // Thời trang: dáng y phục (mã trong AO của ../nhan-vat.js) và màu nhuộm. Chỉ đổi hình, không đổi chỉ số.
  const TRANG = {
    longbao: "Long bào",
    phuongbao: "Phượng bào",
    aodai: "Áo dài",
    holy: "Hồ ly",
    tuhiep: "Tử y hiệp",
    tien: "Tiên y",
    aoLong: "Áo lông tuyết",
    thuLinh: "Thủ lĩnh",
    kiem: "Kiếm khách",
    tang: "Tăng nhân",
    dao: "Đạo sĩ",
    y: "Y tiên",
    thich: "Thích khách",
    hiep: "Giáp bạc",
    phap: "Pháp sư",
    cung: "Cung thủ",
    cuong: "Chiến man",
    giao: "Giáp vàng",
    tiem: "Áo hoa",
    baba: "Áo bà ba",
    lao: "Khăn đóng",
    nong: "Nón lá",
    thuySi: "Thuỷ sĩ",
  };
  const NHUOM = {
    do: ["Đỏ son", 0xc4302a],
    hong: ["Hồng đào", 0xf58fb5],
    cam: ["Cam", 0xf0902c],
    vang: ["Hoàng kim", 0xf2c232],
    luc: ["Lục trúc", 0x4f9f4a],
    ngoc: ["Ngọc bích", 0x3fb8a0],
    lam: ["Lam", 0x3f7fd6],
    tim: ["Tử đằng", 0x8a5ad0],
    trang: ["Bạch tuyết", 0xf6f8fc],
    den: ["Hắc", 0x2b2834],
  };

  Object.assign(D, { TRANG, NHUOM, O, PHAM, CUONG, BO, NGOC, DONG, PHU_MA, DO_PHAI, DO_CHUNG, O_EP, EP });
})((globalThis.KHD ??= {}));
