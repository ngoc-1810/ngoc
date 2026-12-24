// Khu Vườn: bọ, trang trí, đồ bày trên tầng, khách, việc ngày, danh hiệu.
((D) => {
  const BO = [
    ["Bọ rùa", "#e23b3b"],
    ["Bướm lam", "#4a9bff"],
    ["Ong mật", "#ffb81f"],
    ["Chuồn chuồn", "#35c08a"],
    ["Đom đóm", "#d8ff4a"],
  ];
  // Cảnh: đổi thoải mái, chỉ để ngắm
  const CANH = {
    may: {
      ten: "Màu mây",
      ds: [
        ["Mây trắng", "#ffffff", "#cfe6fb"],
        ["Mây hồng", "#ffe3ee", "#f6b6cf"],
        ["Mây chiều", "#ffe6c4", "#f5b184"],
        ["Mây tím", "#ece0ff", "#bfa3ec"],
        ["Mây ngọc", "#dcfff2", "#93dcc4"],
        ["Mây vàng", "#fff6cf", "#f2d06b"],
        ["Mây khói lam", "#dbe6f5", "#8fa8cc"],
        ["Mây cực quang", "#d8fff0", "#a89af0"],
      ],
    },
    troi: { ten: "Bầu trời", ds: [["Theo giờ thật"], ["Bình minh"], ["Trưa xanh"], ["Hoàng hôn"], ["Đêm sao"]] },
    rao: { ten: "Hàng rào", ds: [["Không"], ["Gỗ trắng", "#fff"], ["Tre", "#b9c95a"], ["Đèn lồng", "#ff5a48"], ["Dây hoa", "#ff8fc0"]] },
    thu: {
      ten: "Bạn nhỏ",
      ds: [
        ["Mèo mây", "#fff3e4", "#ff9d5c", "bắt bọ giúp bạn"],
        ["Thỏ ngọc", "#ffffff", "#ffb8cf", "tưới cây giúp bạn"],
        ["Gà con", "#ffe46a", "#ff9a2e", "gieo hạt bạn đang cầm vào chậu trống"],
        ["Rồng con", "#8fe0b0", "#ffcf4a", "phun hơi ấm, cây lớn nhanh thêm"],
        ["Cáo lửa", "#ff9350", "#fff", "hái quả chín giúp bạn"],
        ["Gấu trúc", "#ffffff", "#3a3440", "lấy món đã xong ở xưởng"],
        ["Heo đất", "#ffb3c1", "#ff7f9a", "đào được vàng"],
      ],
    },
    // Tủ đồ. Tên hình ở nguoi.js: AO, TOC, NON, LUNG, TAY. Thêm món thì thêm vào cuối, bản lưu nhớ theo số thứ tự.
    ao: {
      ten: "Áo",
      ds: [
        ["Áo lam", "#4a90e2", "#ffd23f", "ao"],
        ["Áo đỏ", "#e2504a", "#fff", "ao"],
        ["Áo lục", "#4caf6a", "#ffe9a8", "ao"],
        ["Áo tím", "#9a6be0", "#ffd0ea", "ao"],
        ["Áo hồng", "#ff7fa8", "#fff", "ao"],
        ["Quần yếm", "#4a78c8", "#fff0d0", "yem"],
        ["Yếm bí ngô", "#ff8a2a", "#fff6df", "yem"],
        ["Váy anh đào", "#ff9ac0", "#fff", "vay"],
        ["Váy trời sao", "#3f4a9e", "#ffe27a", "vay"],
        ["Áo dài Tết", "#d8322e", "#ffd23f", "dai"],
        ["Áo dài ngọc", "#e6fff4", "#35b58a", "dai"],
        ["Áo mưa vàng", "#ffd23f", "#fff", "mua"],
        ["Áo bông tuyết", "#bfe3ff", "#ffffff", "bong"],
        ["Áo tứ thân", "#7a4a2a", "#ff8fa0", "dai"],
      ],
    },
    toc: {
      ten: "Tóc",
      ds: [
        ["Tóc ngắn nâu", "ngan", "#5a3524"],
        ["Tóc ngắn bạc", "ngan", "#dfe3ec"],
        ["Tóc dài đen", "dai", "#2f2a3a"],
        ["Tóc dài hồng", "dai", "#ff9ac0"],
        ["Hai búi cam", "buoi", "#d98a3a"],
        ["Hai búi tím", "buoi", "#8a5fd0"],
        ["Đuôi ngựa nâu", "duoi", "#8a4a2a"],
        ["Đuôi ngựa vàng", "duoi", "#ffd36b"],
        ["Tóc xoăn đỏ", "xoan", "#c2452e"],
        ["Tóc xoăn đen", "xoan", "#3a3040"],
        ["Tóc dựng xanh", "dung", "#4fb3e8"],
        ["Hai búi ngọc", "buoi", "#46b89a"],
      ],
    },
    non: {
      ten: "Mũ",
      ds: [
        ["Mũ rơm", "rom"],
        ["Để đầu trần", "khong"],
        ["Nón lá", "la"],
        ["Vòng hoa", "hoa"],
        ["Mũ ếch", "ech"],
        ["Vương miện", "mien"],
        ["Mũ phù thuỷ", "phu"],
        ["Tai mèo", "meo"],
        ["Mấn đỏ", "man"],
        ["Mũ nấm", "nam"],
        ["Mũ len", "len"],
      ],
    },
    lung: {
      ten: "Sau lưng",
      ds: [
        ["Không đeo", "khong"],
        ["Cánh bướm", "buom"],
        ["Cánh lông vũ", "long"],
        ["Ba lô mây", "balo"],
        ["Áo choàng", "choang"],
        ["Cánh chuồn chuồn", "chuon"],
      ],
    },
    tay: {
      ten: "Cầm tay",
      ds: [
        ["Bình tưới", "binh"],
        ["Tay không", "khong"],
        ["Giỏ hoa", "gio"],
        ["Ô lá sen", "o"],
        ["Đũa sao", "dua"],
        ["Bóng bay", "bay"],
        ["Đèn ông sao", "den"],
      ],
    },
  };
  // Đồ bày: mỗi tầng hai món, tác dụng cho cả tầng. [tên, tác dụng, { số liệu }]. Hình ở ve.js (DO_BAY).
  const DO = {
    den: ["Đèn đá", "Cây lớn nhanh hơn 8%", { nhanh: 0.08 }],
    gieng: ["Giếng ước", "Hái được thêm 50% điểm", { diem: 0.5 }],
    coi: ["Cối xay gió", "Xưởng làm nhanh hơn 20%", { xuong: 0.2 }],
    chim: ["Nhà chim", "Bọ luôn ghé cả tầng", { bo: 1 }],
    dai: ["Đài phun nước", "Cây gieo xuống tự được tưới", { tu: 1 }],
    du: ["Xích đu hoa", "Vàng khi hái +15%", { vang: 0.15 }],
    tuong: ["Tượng thỏ ngọc", "Bốn lần hái được thêm 1 quả", { bon: 1 }],
    cong: ["Cổng hoa", "Vàng khi hái +10%, thêm 20% điểm", { vang: 0.1, diem: 0.2 }],
    leu: ["Lều mây", "Xưởng nhanh hơn 10%, cây nhanh hơn 4%", { xuong: 0.1, nhanh: 0.04 }],
    dan: ["Chuông gió", "Tưới bớt thêm 10% thời gian", { tuoi: 0.1 }],
    ong: ["Tổ ong", "Dễ được hoa lai thêm 10%", { lai: 0.1 }],
    trong: ["Trống hội", "Điểm Hội vườn +20%", { hoi: 0.2 }],
    loc: ["Cây tài lộc", "Vàng khi hái +25%", { vang: 0.25 }],
  };
  const KHACH = [
    "Tiên Mận",
    "Chú Cuội",
    "Bà Mây",
    "Bé Tễu",
    "Cô Tấm",
    "Ông Bụt",
    "Anh Gió",
    "Chị Hằng",
    "Cậu Sấm",
    "Mợ Mưa",
    "Bác Lái Đò",
    "Bé Sao Rơi",
  ];
  // Câu khách nói khi nhận hàng, thứ tự như KHACH
  const CAM_ON = [
    "Thơm quá, cảm ơn nhé!",
    "Chú mang về gốc đa ngay.",
    "Khéo tay thật đấy cháu.",
    "Hì hì, em thích lắm!",
    "Chị cảm ơn em nha.",
    "Con ngoan lắm.",
    "Tôi bay đi giao liền!",
    "Đẹp như trăng rằm.",
    "Tuyệt! Đùng đùng!",
    "Mợ quý lắm, cảm ơn cháu.",
    "Để bác chở về bến.",
    "Lấp lánh quá đi!",
  ];
  const VIEC = {
    hai: ["Hái quả", 40],
    tuoi: ["Tưới cây", 25],
    bo: ["Bắt bọ", 10],
    lam: ["Làm món ở xưởng", 8],
    don: ["Giao đơn", 6],
    giup: ["Giúp vườn bạn", 3],
    lai: ["Thu hoa lai", 3],
  };
  const DANH = [
      "Người gieo hạt",
      "Thợ vườn",
      "Bạn của mây",
      "Nghệ nhân hoa",
      "Chủ vườn trời",
      "Tiên vườn",
      "Sứ giả cầu vồng",
      "Huyền thoại Thiên Đường",
    ],
    TANG = 9,
    O = 6,
    CHO = 4;
  Object.assign(D, { BO, CANH, DO, KHACH, CAM_ON, VIEC, DANH, TANG, O, CHO });
})((globalThis.VMD ??= {}));
