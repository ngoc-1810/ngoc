// Đua xe: các lệnh trong menu MIS (khung bảng ở tro-choi/mis.js).
MIS.menu({
  ten: "dua-xe",
  mang: () => globalThis.phongDua?.dangChoi() && "khach", // xe mình do máy mình tính nên gần như mục nào cũng dùng được khi đua phòng
  muc: [
    { k: "tuDanh", ten: "Tự lái", khach: 1, lam: (bat) => (bat && pho && !pho.lo.length && !GIAO.bat ? "Chỗ này không có đường đua. Bấm Giao hàng để máy tự chạy đơn." : "") },
    { k: "nhanh", khach: 1, ten: "Tăng tốc nhanh hơn" },
    { k: "vung", khach: 1, ten: "Không bao giờ té xe" },
    { k: "cham", ten: "Đối thủ chạy chậm" },
    { k: "xang", khach: 1, ten: "Xăng, ắc quy luôn đầy", moi: () => Object.assign(toi, { fuel: 100, pin: 1 }) },
    { k: "gio", ten: "Giao hàng không trễ giờ", moi: () => GIAO.don && (GIAO.don.con = GIAO.don.gio) },
    {
      ten: "Tới ngay chỗ khách",
      lam: () => {
        if (!GIAO.don) return "Bấm Giao hàng để nhận đơn trước đã.";
        const { x, z } = GIAO.don;
        toi.s.v = 0;
        Object.assign(toi, { x, z, y: caoPho(x, z, toi.huong) });
      },
    },
    {
      khach: 1,
      ten: "Về đích ngay",
      lam: () => {
        if (trangThai !== "dua" || !pho.lo.length) return "Đang đua mới dùng được.";
        toi.qd = pho.dai;
      },
    },
  ],
});
