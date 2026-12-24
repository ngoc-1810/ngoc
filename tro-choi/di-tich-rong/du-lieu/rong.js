// Di Tích Rồng: bảy tộc, các loài rồng, cặp lai đặc biệt, sách kỹ năng.
((D) => {
  // khac: đánh tộc này đau hơn một nửa. chieu: chiêu riêng của tộc, ra khi đủ nộ.
  const TOC = {
    cay: {
      ten: "Cây",
      mau: "#5fc23a",
      khac: "dat",
      chieu: "Rừng Hồi Sinh",
      ta: "Đánh một địch và hồi máu cho rồng yếu nhất bên mình.",
      bt: "co",
    },
    dat: { ten: "Đất", mau: "#c98a4a", khac: "sam", chieu: "Địa Chấn", ta: "Rung đất trúng hàng trước, cả đội được khiên đá.", bt: "dat" },
    sam: { ten: "Sấm", mau: "#f5c21b", khac: "bang", chieu: "Lôi Liên Kích", ta: "Sét nhảy qua ba địch.", bt: "dien" },
    lua: { ten: "Lửa", mau: "#f2542d", khac: "cay", chieu: "Biển Lửa", ta: "Đốt cả đội địch, cháy thêm hai lượt.", bt: "lua" },
    bang: { ten: "Băng", mau: "#4fc3ee", khac: "lua", chieu: "Bão Tuyết", ta: "Đánh hai địch, có thể đóng băng mất một lượt.", bt: "bang" },
    sang: { ten: "Ánh Sáng", mau: "#ffe9a0", khac: "toi", chieu: "Thánh Quang", ta: "Hồi máu cả đội, giải cháy và băng.", bt: "choang2" },
    toi: {
      ten: "Bóng Tối",
      mau: "#8a5bd6",
      khac: "sang",
      chieu: "Nuốt Hồn",
      ta: "Đánh rất mạnh một địch, hút một nửa thành máu.",
      bt: "ma",
    },
  };
  // Năm tộc khắc theo vòng: Lửa > Cây > Đất > Sấm > Băng > Lửa. Sáng và Tối khắc nhau.

  // dang: bon (bốn chân), ran (thân dài), chim (phượng), rua (mai lớn).  canh: mang, long, la, tinh, khong.
  // lung, duoi, sung: kiểu gai lưng, chót đuôi, sừng. m: [thân, bụng, cánh, điểm nhấn]. cs: [máu, sức đánh, nhanh].
  const loai = (ten, toc, bac, dang, canh, lung, duoi, sung, m, cs) => ({ ten, toc, bac, dang, canh, lung, duoi, sung, m, cs });
  const LOAI = {
    choi: loai("Rồng Chồi Non", "cay", 1, "bon", "la", "la", "la", 1, ["#6cc24a", "#e4f3a6", "#a6dc52", "#ff8fb1"], [105, 20, 10]),
    reu: loai("Rồng Rêu Cổ", "cay", 2, "rua", "khong", "nam", "la", 2, ["#4f8f55", "#d6dca0", "#7cbf5b", "#e2533f"], [150, 18, 7]),
    hoa: loai("Rồng Hoa Anh Đào", "cay", 3, "ran", "la", "hoa", "hoa", 3, ["#f49ac1", "#fff0f5", "#8fd17a", "#ffdb6e"], [120, 26, 13]),
    da: loai("Rồng Đá Cuội", "dat", 1, "bon", "mang", "gai", "gai", 2, ["#b98a5c", "#f0dcb4", "#8d6440", "#e8b04c"], [130, 19, 8]),
    sung: loai("Rồng Ba Sừng", "dat", 2, "rua", "khong", "gai", "bua", 4, ["#c77440", "#f6dfb8", "#80502f", "#fff3d6"], [165, 20, 6]),
    ho: loai("Rồng Hổ Phách", "dat", 3, "bon", "tinh", "tinh", "tinh", 3, ["#d98b2b", "#ffe7a8", "#ffc648", "#fff2b0"], [140, 27, 10]),
    tia: loai("Rồng Tia Chớp", "sam", 1, "bon", "mang", "gai", "sam", 1, ["#f2c230", "#fff6cf", "#4f74d9", "#fff27a"], [95, 23, 15]),
    may: loai("Rồng Mây Giông", "sam", 2, "ran", "khong", "long", "sam", 3, ["#6f86d6", "#e8ecff", "#c5d0ff", "#ffe14d"], [110, 25, 14]),
    loi: loai("Lôi Điểu Long", "sam", 3, "chim", "long", "long", "quat", 3, ["#4a58c9", "#ffe98a", "#ffd23d", "#7ff0ff"], [112, 30, 17]),
    than: loai("Rồng Than Hồng", "lua", 1, "bon", "mang", "gai", "lua", 1, ["#e4572e", "#ffd9a0", "#ffa62b", "#ffe14d"], [100, 24, 11]),
    nham: loai("Rồng Nham Thạch", "lua", 2, "rua", "khong", "lua", "bua", 2, ["#5a3b3b", "#ff9b3d", "#ff5a1f", "#ffd23d"], [145, 24, 7]),
    phuong: loai(
      "Phượng Hoàng Long",
      "lua",
      3,
      "chim",
      "long",
      "lua",
      "quat",
      3,
      ["#ff7a1a", "#ffe08a", "#3f6fe0", "#ffd84d"],
      [118, 32, 14],
    ),
    tuyet: loai("Rồng Bông Tuyết", "bang", 1, "bon", "mang", "vay", "tinh", 1, ["#8fd8f5", "#ffffff", "#5fb1e8", "#d6f6ff"], [108, 21, 11]),
    bien: loai("Rồng Biển Sâu", "bang", 2, "ran", "khong", "vay", "vay", 2, ["#2f8fb8", "#d9f7f0", "#45d0c5", "#ff9d6e"], [122, 24, 12]),
    pha: loai("Rồng Pha Lê", "bang", 3, "bon", "tinh", "tinh", "tinh", 3, ["#b9e6ff", "#ffffff", "#8cc4ff", "#c9a6ff"], [126, 29, 13]),
    // lai hai tộc
    caychay: loai("Rồng Ớt Đỏ", "lua", 2, "bon", "la", "la", "lua", 2, ["#d9412f", "#f8e08c", "#79b83c", "#ffe14d"], [115, 27, 12]),
    dungnham: loai("Rồng Núi Lửa", "dat", 3, "rua", "mang", "lua", "bua", 4, ["#7a4636", "#ffb45c", "#ff6a2b", "#ffe37a"], [175, 26, 7]),
    hoinuoc: loai(
      "Rồng Suối Nóng",
      "bang",
      2,
      "ran",
      "khong",
      "lua",
      "vay",
      3,
      ["#ef8f8f", "#fff3e6", "#7fd6e8", "#ffffff"],
      [128, 26, 12],
    ),
    camap: loai("Rồng Nam Châm", "sam", 2, "bon", "tinh", "gai", "bua", 4, ["#7d8796", "#e3e8ef", "#e2483d", "#ffe14d"], [135, 25, 11]),
    daudo: loai("Rồng Dây Leo Sét", "cay", 2, "ran", "la", "la", "sam", 2, ["#58a84f", "#fbf5b5", "#ffd83d", "#b36be0"], [118, 26, 14]),
    cong: loai("Rồng Chim Công", "cay", 4, "chim", "long", "hoa", "quat", 3, ["#1fa58a", "#c9f7c9", "#4c5fe0", "#ffd447"], [132, 33, 15]),
    cuc: loai("Rồng Cực Quang", "bang", 4, "ran", "tinh", "tinh", "quat", 4, ["#5b7bea", "#e8fff6", "#5df0c0", "#ff9df0"], [135, 34, 16]),
    giap: loai("Rồng Thiết Giáp", "dat", 4, "bon", "tinh", "gai", "bua", 4, ["#8893a5", "#f3e2b3", "#d8a53a", "#ff5548"], [190, 30, 9]),
    // sáng và tối
    maysang: loai(
      "Rồng Mây Trắng",
      "sang",
      2,
      "ran",
      "khong",
      "long",
      "long",
      2,
      ["#fdfdff", "#ffeec2", "#bfe3ff", "#ffd25e"],
      [125, 23, 13],
    ),
    thien: loai("Thiên Sứ Long", "sang", 4, "bon", "long", "long", "quat", 3, ["#fff6df", "#ffffff", "#ffd66b", "#8fd8ff"], [142, 32, 15]),
    dem: loai("Rồng Bóng Đêm", "toi", 2, "bon", "mang", "gai", "gai", 2, ["#4b3b78", "#b9a3e6", "#7a4fd0", "#ff5c8a"], [115, 28, 14]),
    linh: loai("U Linh Long", "toi", 4, "ran", "mang", "lua", "lua", 4, ["#2f2a4d", "#8df0d8", "#46d6b0", "#d8fff2"], [130, 36, 16]),
    // loài của vườn hoa, không ra khi lai
    maudon: loai("Rồng Mẫu Đơn", "cay", 4, "bon", "la", "hoa", "hoa", 4, ["#e2477f", "#fff0c9", "#57b86a", "#ffd84d"], [138, 33, 14]),
    lamngoc: loai(
      "Rồng Lam Ngọc",
      "bang",
      4,
      "chim",
      "tinh",
      "tinh",
      "quat",
      4,
      ["#2455d6", "#dff3ff", "#39c6ff", "#9ff6ff"],
      [134, 35, 15],
    ),
    cot: loai("Rồng Cốt Cổ", "toi", 4, "rua", "mang", "gai", "gai", 4, ["#e9e0c8", "#8b7d68", "#5a4a7c", "#7dffb0"], [175, 29, 9]),
    // sáu tộc còn thiếu loài hiếm thì thêm ở đây
    denlong: loai("Rồng Đèn Lồng", "lua", 4, "ran", "khong", "long", "lua", 4, ["#e8362e", "#ffe9b0", "#ffb52e", "#ffd84d"], [130, 34, 15]),
    trongsam: loai("Rồng Trống Sấm", "sam", 4, "rua", "tinh", "sam", "sam", 4, ["#5a4fcf", "#ffe9a8", "#b8893a", "#ffe640"], [172, 29, 10]),
    binhminh: loai(
      "Rồng Bình Minh",
      "sang",
      3,
      "chim",
      "long",
      "long",
      "quat",
      3,
      ["#ffc48a", "#fff6e0", "#ff9fb0", "#ffe27a"],
      [124, 27, 15],
    ),
    nguyetthuc: loai(
      "Rồng Nguyệt Thực",
      "toi",
      3,
      "chim",
      "long",
      "tinh",
      "quat",
      3,
      ["#3a3560", "#ffd9a0", "#7a63c8", "#ffb45c"],
      [118, 31, 15],
    ),
    cothach: loai("Cổ Thạch Long", "dat", 5, "rua", "mang", "tinh", "bua", 4, ["#7f9488", "#e6dcb8", "#4f6b62", "#5ff0c8"], [225, 34, 9]),
    hac: loai("Hắc Long", "toi", 5, "bon", "mang", "gai", "lua", 4, ["#2a2230", "#a33a4a", "#5c1f3d", "#ff3b3b"], [210, 38, 14]),
  };
  // Hai tộc này ghép với nhau thì có thể ra loài lai. Cặp cùng tộc ra loài của tộc đó.
  const LAI = {
    "cay+lua": ["caychay"],
    "dat+lua": ["dungnham"],
    "bang+lua": ["hoinuoc", "maysang"],
    "dat+sam": ["camap", "giap"],
    "cay+sam": ["daudo"],
    "bang+cay": ["cong"],
    "bang+sam": ["cuc"],
    "lua+sam": ["phuong", "loi"],
    "bang+dat": ["dem", "pha"],
    "cay+dat": ["dem", "ho"],
    "sang+toi": ["thien", "linh"],
    "cay+sang": ["binhminh"],
    "lua+sang": ["denlong"],
    "sam+sang": ["trongsam"],
    "sam+toi": ["nguyetthuc"],
  };
  // Mỗi rồng học một quyển, đổi lúc nào cũng được.
  const SACH = {
    cuong: { ten: "Cuồng Nộ", ta: "Dưới nửa máu thì đánh mạnh thêm 40%.", bt: "danh" },
    dadao: { ten: "Da Đá", ta: "Bớt 18% sát thương phải chịu.", bt: "giap" },
    noitai: { ten: "Nộ Khí", ta: "Vào trận có sẵn một nửa nộ.", bt: "no" },
    phan: { ten: "Phản Đòn", ta: "Trả lại 20% sát thương phải chịu.", bt: "gai" },
    batkhuat: { ten: "Bất Khuất", ta: "Một lần mỗi trận, đáng lẽ gục thì còn 1 máu.", bt: "hoiSinh" },
    lientoc: { ten: "Liên Kích", ta: "25% đánh thêm một đòn nữa.", bt: "kiemkhi" },
    chuyen: { ten: "Khắc Tinh", ta: "Đánh trúng tộc bị khắc thì đau thêm 30%.", bt: "amduong" },
    duong: { ten: "Dưỡng Sinh", ta: "Đầu lượt của mình hồi 6% máu.", bt: "hoiMau" },
  };
  // Lớn tới cấp này thì tiến hoá được.
  const DOAN = [
    { ten: "Rồng Con", cap: 1, he: 1 },
    { ten: "Trưởng Thành", cap: 10, he: 1.35 },
    { ten: "Huyền Thoại", cap: 30, he: 1.8 },
  ];
  Object.assign(D, { TOC, LOAI, LAI, SACH, DOAN });
})((globalThis.DRD ??= {}));
