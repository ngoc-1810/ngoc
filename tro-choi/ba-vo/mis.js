// Bá Vô: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
{
  const dich = () => s.u.filter((u) => u.phe !== minh.phe && BV.song(u) && (u.loai === "xe" || u.loai === "quai"));
  MIS.menu({
    ten: "ba-vo",
    mang: () => !demo && phong.net && (phong.net.host ? "chu" : "khach"),
    muc: [
      { k: "tuDanh", ten: "Tự đánh", khach: 1 },
      { k: "batTu", ten: "Xe không mất máu", moi: () => BV.song(minh) && (minh.hp = minh.max) },
      { k: "ky", ten: "Kỹ năng hồi ngay", moi: () => minh.cd.fill(0) },
      { k: "ban", ten: "Bắn liên tục", moi: () => (minh.nghi = Math.min(minh.nghi, s.t + 0.1)) },
      { k: "dau", ten: "Đạn mạnh gấp đôi", moi: () => (minh.buff = s.t + 1) },
      { k: "nhanh", ten: "Xe chạy nhanh", moi: () => (minh.nhanh = s.t + 1) },
      {
        ten: "Hạ hết địch",
        lam: () => {
          const ds = dich();
          for (const u of ds) BV.guc(s, u, minh);
          return `Đã hạ ${ds.length} địch.`;
        },
      },
      { ten: "Điểm đội bạn", so: () => s.diem[minh.phe], dat: (n) => void (s.diem[minh.phe] = n) },
      { ten: "Điểm đội địch", so: () => s.diem[1 - minh.phe], dat: (n) => void (s.diem[1 - minh.phe] = n) },
      { ten: "Gọi ngọc giữa sân", lam: () => void ((s.rune = null), (s.runeT = 0)) },
      { ten: "Đợt đang đánh (Săn Trùm)", so: () => s.dot, dat: (n) => void (s.dot = Math.max(0, Math.min(9, n))) },
      {
        khach: 1,
        ten: "Điểm thành thạo xe đang lái",
        so: () => hs.tt[hs.xe],
        dat: (n) => void ((hs.tt[hs.xe] = nguyen(n, 0, 1e6, 0)), luu()),
      },
      { ten: "Thắng nhanh", lam: () => void (s.win = minh.phe) },
    ],
  });
}
