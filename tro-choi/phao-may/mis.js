// Pháo Mây: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
MIS.menu({
  ten: "phao-may",
  mang: () => !demo && !!phong.net,
  muc: [
    { k: "ngam", ten: "Thấy trọn đường đạn" },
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
