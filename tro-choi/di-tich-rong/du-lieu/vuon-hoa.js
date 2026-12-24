// Di Tích Rồng: vườn hoa (20 ô đất, 9 chậu mỗi vườn) và Rồng Hoa ai cũng cùng đánh.
((D) => {
  // Hai mươi ô, xếp 5 cột × 4 hàng. cap: cấp vườn mới xới được. free: ô vàng, không tốn xẻng.
  // qua: các món được chọn, xới xong chỉ lấy một. Món viết như ở vòng quay, thêm loai: trứng của đúng loài đó.
  const O_DAT = [
    { cap: 1, free: 1, qua: [{ vang: 1500 }] },
    { cap: 1, qua: [{ ngoc: 2 }] },
    { cap: 1, qua: [{ kim: 15 }, { vang: 2500 }] },
    { cap: 1, qua: [{ trung: [1, 2] }] },
    { cap: 1, qua: [{ ngoc: 2 }, { kn: 300 }] },
    { cap: 1, qua: [{ vang: 3000 }] },
    { cap: 2, qua: [{ ngoc: 3 }] },
    { cap: 2, free: 1, qua: [{ loai: "maudon" }] },
    { cap: 2, qua: [{ kim: 25 }, { ngoc: 3 }] },
    { cap: 2, qua: [{ trung: [2, 3] }] },
    { cap: 3, qua: [{ kn: 900 }, { vang: 6000 }] },
    { cap: 3, qua: [{ ngoc: 4 }] },
    { cap: 3, qua: [{ loai: "loi" }, { loai: "phuong" }] },
    { cap: 3, qua: [{ kim: 40 }] },
    { cap: 4, qua: [{ ngoc: 4 }, { kim: 50 }] },
    { cap: 4, qua: [{ trung: [3, 4] }] },
    { cap: 4, free: 1, qua: [{ loai: "cot" }] },
    { cap: 5, qua: [{ ngoc: 5 }] },
    { cap: 5, qua: [{ loai: "thien" }, { loai: "linh" }] },
    { cap: 5, free: 1, qua: [{ loai: "lamngoc" }] },
  ];
  // Cần bao nhiêu kinh nghiệm để vườn lên cấp 2, 3, 4, 5.
  const CAP_VUON = [0, 60, 200, 450, 850];
  // Mỗi vườn chín chậu, một chậu giấu món đặc biệt.
  const SO_CHAU = 9,
    GIA_CHAU = 3, // bông hoa
    CHAU_THUONG = [{ vang: 800 }, { ngoc: 1 }, { ngoc: 2 }, { kim: 6 }, { trung: [1, 2] }, { kn: 200 }],
    CHAU_QUY = [{ loai: "maudon" }, { loai: "lamngoc" }, { loai: "cot" }, { ngoc: 5 }, { kim: 80 }, { trung: [4, 4] }];
  // Rồng Hoa: mỗi ngày một con, năm lượt đánh. Tính phần trăm máu bạn và cả phòng đánh được trong ngày.
  const RONG_HOA = ["maudon", "lamngoc", "cong", "cot", "hoa"],
    LUOT_HOA = 5,
    HE_HOA = 1.2, // sức Rồng Hoa so với rồng thường
    MOC_HOA = [
      { p: 10, qua: { vang: 1500, xeng: 2 } },
      { p: 25, qua: { kim: 15, phan: 2 } },
      { p: 50, qua: { ngoc: 3, xeng: 3 } },
      { p: 75, qua: { trung: [2, 3], phan: 2 } },
      { p: 100, qua: { trung: [4, 4], ngoc: 4 } },
    ];
  Object.assign(D, { O_DAT, CAP_VUON, SO_CHAU, GIA_CHAU, CHAU_THUONG, CHAU_QUY, RONG_HOA, LUOT_HOA, HE_HOA, MOC_HOA });
})((globalThis.DRD ??= {}));
