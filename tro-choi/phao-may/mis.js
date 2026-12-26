// Pháo Mây: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
MIS.menu({
  ten: "phao-may",
  mang: () => !demo && phong.net && (phong.net.host ? "chu" : "khach"),
  muc: [
    {
      k: "tuDanh",
      ten: "Tự đánh",
      khach: 1,
      moi: () => luotToi() && !may && !dangGiu && !keo && (may = { t: 0, m: null, n: 0 }),
      lam: (bat) => void (!bat && luotToi() && (may = null)),
    },
    { k: "ngam", khach: 1, ten: "Thấy trọn đường đạn" },
    { k: "gio", ten: "Lặng gió", moi: () => (s.gio = 0) },
    {
      k: "trau",
      ten: "Máu gấp hai mươi",
      moi: () => {
        if (minh.trau || minh.hp <= 0) return;
        minh.trau = 1;
        minh.max *= 20;
        minh.hp *= 20;
        Object.assign(V.get(minh.id), { hp: minh.hp, hien: minh.hp });
      },
    },
    { k: "no", ten: "Nộ luôn đầy", moi: () => (minh.no = 100) },
    {
      ten: "Thêm 3 phát (Thử tài)",
      lam: () => {
        if (s.che !== "thu" || s.win !== null) return "Chỉ dùng lúc đang chơi Thử tài.";
        s.dan += 3;
      },
    },
    {
      khach: 1,
      ten: "Mở mọi chặng, mọi bài",
      lam: () => {
        for (const [k, n] of [
          ["sao", D.CHANG.length],
          ["tai", D.THU_TAI.length],
        ])
          for (let i = 0; i < n; i++) hs[k][i] ||= 1;
        luu();
      },
    },
    { ten: "Thêm 15 giây", lam: () => void (dongHo += 15) },
    {
      ten: "Thắng nhanh",
      lam: () => {
        if (kich) return "Chờ đạn nổ xong đã.";
        s.win = minh.phe;
        s.luot = -1;
        vaoLuot();
      },
    },
  ],
});
