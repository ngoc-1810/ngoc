// Di Tích Rồng: thành tựu. so(v): đang có bao nhiêu, đủ n thì nhận quà một lần. v.tong đếm cả đời, khác với v.ngay.d đếm trong ngày.
((D) => {
  const dem = (k) => (v) => v.tong[k] || 0,
    cao = (k) => (v) => Math.max(0, ...v.rong.map((r) => r[k]));
  D.THANH_TUU = [
    { k: "an1", ten: "Cho rồng ăn 50 lần", n: 50, so: dem("an"), qua: { vang: 1500, kim: 10 } },
    { k: "no1", ten: "Ấp nở 8 trứng", n: 8, so: dem("no"), qua: { kim: 20 } },
    { k: "no2", ten: "Ấp nở 30 trứng", n: 30, so: dem("no"), qua: { kim: 60 } },
    { k: "lai1", ten: "Lai tạo 10 lần", n: 10, so: dem("lai"), qua: { kim: 20, trung: [2, 3] } },
    { k: "bst1", ten: "Gặp 10 loài rồng", n: 10, so: (v) => Object.keys(v.bst).length, qua: { kim: 30 } },
    { k: "bst2", ten: "Gặp 22 loài rồng", n: 22, so: (v) => Object.keys(v.bst).length, qua: { kim: 80, trung: [3, 4] } },
    { k: "bst4", ten: "Gặp 40 loài rồng", n: 40, so: (v) => Object.keys(v.bst).length, qua: { kim: 150, trung: [4, 4] } },
    { k: "bst3", ten: "Gặp đủ mọi loài rồng", n: Object.keys(D.LOAI).length, so: (v) => Object.keys(v.bst).length, qua: { kim: 300 } },
    { k: "thang1", ten: "Thắng 25 trận", n: 25, so: dem("thang"), qua: { vang: 2500, ngoc: 2 } },
    { k: "thang2", ten: "Thắng 150 trận", n: 150, so: dem("thang"), qua: { kim: 60, ngoc: 4 } },
    { k: "cap1", ten: "Một rồng đạt cấp 30", n: 30, so: cao("cap"), qua: { vang: 3000, ngoc: 3 } },
    { k: "cap2", ten: "Một rồng đạt cấp 60", n: 60, so: cao("cap"), qua: { kim: 80, ngoc: 4 } },
    { k: "ts1", ten: "Trùng sinh một rồng", n: 1, so: cao("ts"), qua: { kim: 50 } },
    { k: "thap1", ten: "Leo tới tầng 10 của tháp", n: 10, so: (v) => v.thap, qua: { kim: 30, ngoc: 3 } },
    { k: "thap2", ten: "Leo tới tầng 30 của tháp", n: 30, so: (v) => v.thap, qua: { kim: 120, ngoc: 5 } },
    { k: "cup1", ten: "Có 300 cúp đấu trường", n: 300, so: (v) => v.cup, qua: { kim: 60 } },
    { k: "bay1", ten: "Đua bay đạt 350 điểm", n: 350, so: (v) => v.klBay, qua: { kim: 30 } },
    { k: "ham1", ten: "Phá Hầm Di Tích độ khó 1", n: 1, so: (v) => v.hamCap, qua: { kim: 40, ngoc: 3 } },
    { k: "ham2", ten: "Phá Hầm Di Tích độ khó 5", n: 5, so: (v) => v.hamCap, qua: { kim: 150, ngoc: 5 } },
    { k: "troi1", ten: "Hạ Tam Đầu Hoả Long ở Quần Đảo Trời", n: D.SO_AI, so: (v) => v.ai.ngailua || 0, qua: { kim: 200, ngoc: 5 } },
    { k: "to1", ten: "Giữ tổ rồng qua màn 5", n: 5, so: (v) => v.to, qua: { kim: 30, ngoc: 3 } },
    { k: "to2", ten: "Giữ tổ rồng qua màn 20", n: 20, so: (v) => v.to, qua: { kim: 120, ngoc: 5 } },
    { k: "dn1", ten: "Đấu Ngọc tới tầng 5", n: 5, so: (v) => v.dn, qua: { kim: 30, ngoc: 3 } },
    { k: "dn2", ten: "Đấu Ngọc tới tầng 20", n: 20, so: (v) => v.dn, qua: { kim: 120, ngoc: 5 } },
  ];
})((globalThis.DRD ??= {}));
