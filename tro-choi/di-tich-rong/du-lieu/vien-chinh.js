// Di Tích Rồng: bản đồ viễn chinh, việc mỗi ngày, vòng quay, đối thủ đấu trường.
((D) => {
  // x, y: chỗ trên bản đồ 1600 × 900. nen: cảnh trận. quai: loài gặp ở các ải. trum: con giữ mảnh phong ấn ở ải cuối. cap: cấp quái ở ải đầu. bo: trùm mặc bộ nào. he: sức quái so với bình thường.
  const VUNG = {
    langco: { ten: "Đồng Cỏ Di Tích", x: 215, y: 700, nen: "co", quai: ["choi", "da"], trum: "reu", cap: 2, he: 0.7, hinh: "cong" },
    rungnam: {
      ten: "Rừng Nấm Cổ",
      x: 440,
      y: 555,
      nen: "rung",
      quai: ["choi", "reu", "daudo"],
      trum: "hoa",
      cap: 8,
      he: 0.85,
      hinh: "nam",
    },
    hemdat: { ten: "Hẻm Đầu Lâu", bo: "da", x: 730, y: 455, nen: "dat", quai: ["da", "sung", "camap"], trum: "ho", cap: 15, hinh: "dau" },
    thapset: {
      ten: "Tháp Sấm",
      bo: "sam",
      x: 480,
      y: 235,
      nen: "giong",
      quai: ["tia", "may", "camap"],
      trum: "loi",
      cap: 23,
      hinh: "thap",
    },
    honui: {
      ten: "Miệng Núi Lửa",
      bo: "lua",
      x: 830,
      y: 170,
      nen: "lua",
      quai: ["than", "nham", "caychay"],
      trum: "phuong",
      cap: 32,
      hinh: "nui",
    },
    vinhbang: {
      ten: "Vịnh Băng",
      bo: "bang",
      x: 1440,
      y: 190,
      nen: "tuyet",
      quai: ["tuyet", "bien", "hoinuoc"],
      trum: "pha",
      cap: 42,
      hinh: "bang",
    },
    vucden: {
      ten: "Vực Phong Ấn",
      bo: "huyet",
      x: 1130,
      y: 330,
      nen: "toi",
      quai: ["dem", "linh", "dungnham"],
      trum: "hac",
      cap: 55,
      hinh: "vuc",
      manh: 6,
    },
  };
  const SO_AI = 5;
  const THAP = { ten: "Tháp Vô Tận", x: 1000, y: 640, nen: "giong" },
    DAU = { ten: "Đấu Trường Rồng", x: 700, y: 760, nen: "co" };
  // Đếm bằng v.ngay.d[k]
  const VIEC = [
    { k: "an", n: 5, ten: "Cho rồng ăn 5 lần" },
    { k: "thu", n: 5, ten: "Thu vàng từ 5 rồng" },
    { k: "thang", n: 3, ten: "Thắng 3 trận" },
    { k: "no", n: 1, ten: "Ấp nở 1 trứng" },
    { k: "lai", n: 1, ten: "Lai tạo 1 lần" },
    { k: "quay", n: 1, ten: "Quay may mắn 1 lần" },
    { k: "bay", n: 1, ten: "Đua bay 1 chuyến" },
    { k: "ham", n: 3, ten: "Qua 3 tầng Hầm Di Tích" },
  ];
  // Tám ô của vòng quay, đi theo chiều kim đồng hồ.
  const QUAY = [
    { ten: "500 vàng", vang: 500 },
    { ten: "Ngọc cấp 2", ngoc: 2 },
    { ten: "10 kim cương", kim: 10 },
    { ten: "Trứng thường", trung: [1, 2] },
    { ten: "1.500 vàng", vang: 1500 },
    { ten: "Ngọc cấp 3", ngoc: 3 },
    { ten: "30 kim cương", kim: 30 },
    { ten: "Trứng hiếm", trung: [3, 4] },
  ];
  const DOI_THU = [
    "Đảo Chủ Minh",
    "Bé Na",
    "Rồng Con Tập Bay",
    "Chú Tư Nuôi Rồng",
    "Hội Săn Trứng",
    "Đảo Kẹo",
    "Cô Mây",
    "Thuyền Trưởng Bin",
    "Đảo Hoang",
    "Hai Lúa",
    "Vua Ấp Trứng",
    "Sóng Biển",
  ];
  Object.assign(D, { VUNG, SO_AI, THAP, DAU, VIEC, QUAY, DOI_THU });
})((globalThis.DRD ??= {}));
